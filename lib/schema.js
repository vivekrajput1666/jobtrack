// Runs on every cold start, so each statement must be safe to repeat.
export const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  name text not null,
  password_hash text,
  is_guest boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists resumes (
  user_id uuid primary key references users(id) on delete cascade,
  body text not null,
  updated_at timestamptz not null default now()
);
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  company text not null,
  title text not null,
  location text not null default '',
  salary text not null default '',
  url text not null default '',
  description text not null default '',
  notes text not null default '',
  status text not null default 'saved' check (status in ('saved','applied','interview','offer')),
  closed boolean not null default false,
  applied_on date,
  follow_up_on date,
  match jsonb,
  cover_letter text not null default '',
  questions jsonb,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists jobs_user on jobs(user_id, updated_at desc);
create table if not exists events (
  id bigint generated always as identity primary key,
  job_id uuid not null references jobs(id) on delete cascade,
  kind text not null,
  created_at timestamptz not null default now()
);
create index if not exists events_job on events(job_id, id);
alter table events add column if not exists detail text not null default '';
alter table jobs add column if not exists post_changed_at timestamptz;
alter table jobs add column if not exists match_at timestamptz;
alter table jobs add column if not exists letter_at timestamptz;
alter table jobs add column if not exists questions_at timestamptz;
alter table users add column if not exists email_verified_at timestamptz;
create table if not exists email_tokens (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  kind text not null,
  expires_at timestamptz not null
);
create index if not exists email_tokens_user on email_tokens(user_id);
create table if not exists activity (
  user_id uuid not null references users(id) on delete cascade,
  day date not null,
  name text not null,
  uses int not null default 0,
  primary key (user_id, day, name)
);
create table if not exists daily_counts (
  day date not null,
  name text not null,
  total int not null default 0,
  primary key (day, name)
);
create table if not exists feedback (
  id bigint generated always as identity primary key,
  user_id uuid references users(id) on delete cascade,
  message text not null,
  reply_to text not null default '',
  page text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  job_id uuid not null references jobs(id) on delete cascade,
  questions jsonb not null,
  answers jsonb not null default '[]',
  result jsonb,
  created_at timestamptz not null default now()
);
create index if not exists interviews_job on interviews(job_id, created_at desc);
create table if not exists gmail (
  user_id uuid primary key references users(id) on delete cascade,
  address text not null,
  token text not null,
  checked_at timestamptz,
  busy_until timestamptz
);
create table if not exists seen_emails (
  user_id uuid not null references users(id) on delete cascade,
  message_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, message_id)
);
create table if not exists ai_usage (
  user_id uuid not null references users(id) on delete cascade,
  day date not null,
  used int not null default 0,
  primary key (user_id, day)
);
create table if not exists rate_limits (
  key text primary key,
  hits int not null,
  resets_at timestamptz not null
);
`;
