-- Prefab Homes database: website form submissions, phone calls, phone assistant settings and
-- the activity log shown in the admin panel. Applied automatically when the API starts.

-- Website forms -------------------------------------------------------------------------------

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- A customer review is stored as form_type 'contact' with context 'review'.
  form_type text not null check (form_type in ('contact', 'design_request', 'quote', 'floor_plan')),

  name text not null,
  email text not null,
  phone text,
  message text,

  project_type text,
  budget text,

  source_slug text,
  context text,

  payload jsonb,

  -- Notification email
  email_sent_at timestamptz,
  email_error text
);

create index if not exists idx_submissions_created_at on submissions (created_at desc);

-- Phone calls ---------------------------------------------------------------------------------

create table if not exists calls (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- From ElevenLabs
  conversation_id text not null unique,
  agent_id text,
  started_at timestamptz,
  duration_secs integer,
  direction text,
  caller_number text,
  agent_number text,
  call_sid text,
  status text,
  termination_reason text,
  transferred boolean not null default false,
  call_successful text,
  title text,
  summary text,
  transcript jsonb not null default '[]'::jsonb,
  evaluation jsonb not null default '{}'::jsonb,
  cost_credits double precision,
  has_audio boolean not null default false,

  -- What the assistant collected
  outcome text not null default 'enquiry',
  caller_name text,
  caller_email text,
  callback_number text,
  lead jsonb not null default '{}'::jsonb,
  unanswered text,

  -- Notification email. email_claimed_at stops two deliveries of one call (the webhook and the
  -- missed-call catch-up) from both sending it.
  email_sent_at timestamptz,
  email_error text,
  email_claimed_at timestamptz,

  -- Set by the team in the admin panel
  lead_status text not null default 'new'
    check (lead_status in ('new', 'contacted', 'qualified', 'won', 'lost', 'not_a_lead')),
  notes text,

  -- Full ElevenLabs record, kept for troubleshooting
  raw jsonb
);

create index if not exists idx_calls_started_at on calls (started_at desc);
create index if not exists idx_calls_created_at on calls (created_at desc);

-- Calls deleted in the admin panel, so a late delivery or the catch-up does not bring them back.
create table if not exists deleted_calls (
  conversation_id text primary key,
  deleted_at timestamptz not null default now()
);

-- Phone assistant settings (one row) ----------------------------------------------------------

create table if not exists voice_settings (
  id integer primary key default 1 check (id = 1),
  updated_at timestamptz not null default now(),

  transfers_enabled boolean not null default false,
  transfer_number text,

  -- UK time. Keys mon..sun, each null (closed) or {"open":"08:00","close":"18:00"}.
  hours jsonb not null default '{
    "mon": {"open": "08:00", "close": "18:00"},
    "tue": {"open": "08:00", "close": "18:00"},
    "wed": {"open": "08:00", "close": "18:00"},
    "thu": {"open": "08:00", "close": "18:00"},
    "fri": {"open": "08:00", "close": "18:00"},
    "sat": null,
    "sun": null
  }'::jsonb,

  team_notes text not null default '',

  -- Where call emails go. Empty = NOTIFY_EMAIL, the same inbox as the website forms.
  notify_email text not null default '',
  notify_on text not null default 'all' check (notify_on in ('all', 'leads', 'none')),

  synced_at timestamptz,
  sync_error text
);

insert into voice_settings (id) values (1) on conflict (id) do nothing;

-- Activity log --------------------------------------------------------------------------------

create table if not exists events (
  id integer generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  ok boolean not null default true,
  conversation_id text,
  detail text
);

create index if not exists idx_events_created_at on events (created_at desc);
