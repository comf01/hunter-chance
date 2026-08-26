-- 0002_harden_trigger_functions
-- Trigger functions are not part of the API surface: remove EXECUTE from API roles.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
