
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_locked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS transfer_disabled boolean NOT NULL DEFAULT false;
