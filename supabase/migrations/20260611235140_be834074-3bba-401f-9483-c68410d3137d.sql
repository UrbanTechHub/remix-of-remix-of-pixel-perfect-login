
-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  phone text,
  account_last4 text NOT NULL,
  transfer_pin text NOT NULL,
  checking_balance numeric(14,2) NOT NULL DEFAULT 0,
  savings_balance numeric(14,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- TRANSACTIONS
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account text NOT NULL CHECK (account IN ('checking','savings')),
  description text NOT NULL,
  amount numeric(14,2) NOT NULL,
  memo text,
  type text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX transactions_user_account_idx ON public.transactions (user_id, account, created_at DESC);

GRANT SELECT, INSERT ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own transactions" ON public.transactions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Auto-create profile on signup using metadata from sign-up form
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  meta jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  INSERT INTO public.profiles (
    id, email, phone, account_last4, transfer_pin, checking_balance, savings_balance
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(meta->>'phone', NEW.phone, ''),
    COALESCE(meta->>'account_last4', '0000'),
    COALESCE(meta->>'transfer_pin', '0000'),
    COALESCE((meta->>'checking_balance')::numeric, 0),
    COALESCE((meta->>'savings_balance')::numeric, 0)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Transfer RPC — verifies PIN, deducts balance atomically, records transaction
CREATE OR REPLACE FUNCTION public.create_transfer(
  p_account text,
  p_amount numeric,
  p_description text,
  p_memo text,
  p_type text,
  p_pin text
)
RETURNS public.transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  prof public.profiles;
  new_tx public.transactions;
  current_balance numeric(14,2);
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;
  IF p_account NOT IN ('checking','savings') THEN
    RAISE EXCEPTION 'Invalid account' USING ERRCODE = '22023';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Invalid amount' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO prof FROM public.profiles WHERE id = uid FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found' USING ERRCODE = 'P0002';
  END IF;
  IF prof.transfer_pin <> p_pin THEN
    RAISE EXCEPTION 'Incorrect transfer PIN' USING ERRCODE = '28P01';
  END IF;

  current_balance := CASE WHEN p_account = 'checking' THEN prof.checking_balance ELSE prof.savings_balance END;
  IF current_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient funds' USING ERRCODE = '22023';
  END IF;

  IF p_account = 'checking' THEN
    UPDATE public.profiles SET checking_balance = checking_balance - p_amount WHERE id = uid;
  ELSE
    UPDATE public.profiles SET savings_balance = savings_balance - p_amount WHERE id = uid;
  END IF;

  INSERT INTO public.transactions (user_id, account, description, amount, memo, type)
  VALUES (uid, p_account, p_description, -p_amount, p_memo, p_type)
  RETURNING * INTO new_tx;

  RETURN new_tx;
END;
$$;

REVOKE ALL ON FUNCTION public.create_transfer(text, numeric, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_transfer(text, numeric, text, text, text, text) TO authenticated;
