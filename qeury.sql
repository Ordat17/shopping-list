create table items (
  id bigint generated always as identity primary key,
  name text not null,
  bought boolean not null default false,
  created_at timestamptz not null default now()
);

alter table items enable row level security;

create policy "public read" on items for select using (true);
create policy "public insert" on items for insert with check (true);
create policy "public update" on items for update using (true);
create policy "public delete" on items for delete using (true);