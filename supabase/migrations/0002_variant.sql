-- Ad message variant (wish | habits), pinned per visitor like the price.

alter table challenge_drafts add column variant text;
alter table waitlist add column variant text;

drop function public.join_waitlist(text, uuid, uuid, text, jsonb, text);

-- Joining twice keeps the first price, variant, consent time and sign-up date; only the latest draft link updates.
create or replace function public.join_waitlist(
  p_email text, p_draft_id uuid, p_session_id uuid, p_price_id text, p_utm jsonb, p_country text, p_variant text
)
returns void
language sql
security invoker
set search_path = public
as $$
  insert into waitlist (email, draft_id, session_id, price_id, utm, country, variant)
  values (lower(btrim(p_email)), p_draft_id, p_session_id, p_price_id, p_utm, p_country, p_variant)
  on conflict (email) do update
    set draft_id = coalesce(excluded.draft_id, waitlist.draft_id),
        session_id = excluded.session_id;
$$;

revoke execute on function public.join_waitlist(text, uuid, uuid, text, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.join_waitlist(text, uuid, uuid, text, jsonb, text, text) to service_role;
