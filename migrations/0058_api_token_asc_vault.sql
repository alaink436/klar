-- One App Store Connect vault entry per agent token.
-- Nullable: an empty binding keeps the old lookup (ASC_VAULT_SECRET_ID, then a single match).
-- The id points at vault_secrets. No foreign key: that table is created outside this folder.
-- Lives in the Klar Inbox Supabase (exiuwektrqxvycclqfdd), same database as api_tokens.

alter table public.api_tokens
  add column if not exists asc_vault_secret_id uuid;

comment on column public.api_tokens.asc_vault_secret_id is
  'Optional vault_secrets id (provider apple) used by this token''s App Store Connect tools.';
