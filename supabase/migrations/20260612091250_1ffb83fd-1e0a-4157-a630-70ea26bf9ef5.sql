
-- Attach handle_new_user trigger to auth.users (was missing)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for existing auth users that have no profile row yet
INSERT INTO public.profiles (
  id, email, phone, full_name, account_last4, transfer_pin, otp_code, checking_balance, savings_balance
)
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'phone', u.phone, ''),
  COALESCE(u.raw_user_meta_data->>'full_name', ''),
  COALESCE(u.raw_user_meta_data->>'account_last4', '0000'),
  COALESCE(u.raw_user_meta_data->>'transfer_pin', '0000'),
  NULLIF(u.raw_user_meta_data->>'otp_code', ''),
  COALESCE((u.raw_user_meta_data->>'checking_balance')::numeric, 0),
  COALESCE((u.raw_user_meta_data->>'savings_balance')::numeric, 0)
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL;
