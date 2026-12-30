-- Newer Supabase projects no longer auto-grant table privileges to the API roles, so the server's
-- service role must be granted explicitly. anon and authenticated stay without access (see 0001).

grant usage on schema public to service_role;
grant select, insert, update, delete on table challenge_drafts, waitlist to service_role;
