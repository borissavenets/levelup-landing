-- LEVEL UP landing: challenge drafts and the early access list.
-- Browser never touches these tables: RLS on, no policies; the server writes with the service role.

create table challenge_drafts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique,
  challenge jsonb not null,
  scenario text check (scenario in ('goal', 'wish')),
  template_id text,
  price_id text not null,
  status text not null default 'draft'
    check (status in ('draft', 'checkout_viewed', 'checkout_started', 'waitlisted')),
  utm jsonb,
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email))),
  draft_id uuid references challenge_drafts (id) on delete set null,
  price_id text not null,
  session_id uuid,
  utm jsonb,
  country text,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table challenge_drafts enable row level security;
alter table waitlist enable row level security;
revoke all on challenge_drafts, waitlist from anon, authenticated;

-- Status only moves forward: draft -> checkout_viewed -> checkout_started -> waitlisted.
create or replace function public.advance_draft_status(p_session_id uuid, p_status text)
returns void
language sql
security invoker
set search_path = public
as $$
  update challenge_drafts
     set status = p_status, updated_at = now()
   where session_id = p_session_id
     and array_position(array['draft','checkout_viewed','checkout_started','waitlisted'], p_status)
       > array_position(array['draft','checkout_viewed','checkout_started','waitlisted'], status);
$$;

-- Joining twice keeps the first price, consent time and sign-up date; only the latest draft link updates.
create or replace function public.join_waitlist(
  p_email text, p_draft_id uuid, p_session_id uuid, p_price_id text, p_utm jsonb, p_country text
)
returns void
language sql
security invoker
set search_path = public
as $$
  insert into waitlist (email, draft_id, session_id, price_id, utm, country)
  values (lower(btrim(p_email)), p_draft_id, p_session_id, p_price_id, p_utm, p_country)
  on conflict (email) do update
    set draft_id = coalesce(excluded.draft_id, waitlist.draft_id),
        session_id = excluded.session_id;
$$;

revoke execute on function public.advance_draft_status(uuid, text) from public, anon, authenticated;
revoke execute on function public.join_waitlist(text, uuid, uuid, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.advance_draft_status(uuid, text) to service_role;
grant execute on function public.join_waitlist(text, uuid, uuid, text, jsonb, text) to service_role;
