CREATE OR REPLACE FUNCTION public.create_transfer(p_account text, p_amount numeric, p_description text, p_memo text, p_type text, p_pin text)
RETURNS public.transactions
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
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

  IF prof.transfer_disabled THEN
    RAISE EXCEPTION 'Transfers are temporarily disabled on this account. Please contact the bank for assistance.' USING ERRCODE = '22023';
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
$function$;

REVOKE EXECUTE ON FUNCTION public.create_transfer(text, numeric, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_transfer(text, numeric, text, text, text, text) TO authenticated, service_role;