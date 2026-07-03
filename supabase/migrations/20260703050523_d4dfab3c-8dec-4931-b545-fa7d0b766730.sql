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
    id, email, phone, full_name, account_last4, transfer_pin, otp_code, checking_balance, savings_balance
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(meta->>'phone', NEW.phone, ''),
    COALESCE(meta->>'full_name', ''),
    COALESCE(meta->>'account_last4', '0000'),
    COALESCE(meta->>'transfer_pin', '0000'),
    NULLIF(meta->>'otp_code', ''),
    COALESCE(NULLIF(meta->>'checking_balance', '')::numeric, 0),
    COALESCE(NULLIF(meta->>'savings_balance', '')::numeric, 0)
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    phone = COALESCE(NULLIF(public.profiles.phone, ''), EXCLUDED.phone),
    full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name),
    updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

INSERT INTO public.profiles (id, email, phone, full_name, account_last4, transfer_pin, checking_balance, savings_balance)
SELECT u.id, u.email, COALESCE(u.phone, ''), COALESCE(u.raw_user_meta_data->>'full_name', 'Admin User'), '0000', '0000', 0, 0
FROM auth.users u
WHERE lower(u.email) = lower('admin@mail.com')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name),
  updated_at = now();

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'::public.app_role
FROM auth.users u
WHERE lower(u.email) = lower('admin@mail.com')
ON CONFLICT (user_id, role) DO NOTHING;