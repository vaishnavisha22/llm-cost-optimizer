create table reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,
  current_monthly numeric not null,
  optimized_monthly numeric not null,
  annual_savings numeric not null
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports(id),
  email text not null,
  company text,
  role text,
  spend_band text,
    kind text not null default 'report',
  created_at timestamptz not null default now()
);

create table api_usage (
  bucket text primary key,
  hits integer not null default 0,
  created_at timestamptz not null default now()
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table api_usage enable row level security;

create or replace function bump_usage(p_bucket text, p_limit integer)
returns boolean
language plpgsql
as $$
declare
  new_hits integer;
begin
  insert into api_usage (bucket, hits) values (p_bucket, 1)
  on conflict (bucket) do update set hits = api_usage.hits + 1
  returning hits into new_hits;
  return new_hits <= p_limit;
end;
$$;

revoke all on function bump_usage(text, integer) from public;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.reports to service_role;
grant select, insert, update, delete on public.leads to service_role;
grant select, insert, update, delete on public.api_usage to service_role;
grant execute on function bump_usage(text, integer) to service_role;