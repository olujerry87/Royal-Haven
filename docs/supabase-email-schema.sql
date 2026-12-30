-- Royal Haven Free-Forever Email & Consent Schema (Run in Supabase SQL Editor)

create table if not exists public.email_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  first_name text,
  consent_marketing boolean not null default false,
  consent_source text, -- 'footer_newsletter' | 'checkout' | 'restock'
  consent_at timestamptz,
  unsubscribed_at timestamptz,
  welcome_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_email_subscribers_email on public.email_subscribers (email);

create table if not exists public.email_automations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  event_type text not null, -- 'abandoned_cart' | 'browse_abandonment' | 'restock_request'
  status text not null default 'pending', -- 'pending' | 'sent' | 'cancelled'
  payload jsonb not null default '{}'::jsonb,
  scheduled_for timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_email_automations_pending
  on public.email_automations (status, event_type, scheduled_for);

create index if not exists idx_email_automations_email
  on public.email_automations (email, event_type);

create table if not exists public.email_campaigns (
  id uuid primary key default gen_random_uuid(),
  campaign_key text not null unique, -- e.g. 'digest:2026-W52' or 'post:slug'
  campaign_type text not null, -- 'blog_digest' | 'offer' | 'featured_post'
  subject text not null,
  recipients_count integer not null default 0,
  sent_at timestamptz not null default now()
);
