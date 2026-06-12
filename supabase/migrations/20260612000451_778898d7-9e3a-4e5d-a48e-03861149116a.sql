
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS otp_code text;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    COALESCE((meta->>'checking_balance')::numeric, 0),
    COALESCE((meta->>'savings_balance')::numeric, 0)
  );
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
