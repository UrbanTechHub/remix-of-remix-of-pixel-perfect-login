UPDATE auth.users
SET encrypted_password = crypt('Admin3344@@', gen_salt('bf')),
    email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE email = 'admin@mail.com';

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users WHERE email = 'admin@mail.com'
ON CONFLICT (user_id, role) DO NOTHING;