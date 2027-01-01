-- Limit writes and private reads to admins.
-- Before this, any signed-in account could change documents and the calendar
-- and read visitors' questions, and anyone at all could write to search_cache.
-- API routes use the service role key, which is not affected by these policies.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Same rule as checkIsAdmin() in lib/auth.ts. Keep the email list in step with it.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = (select auth.uid())
      and (
        u.raw_app_meta_data ->> 'role' = 'admin'
        or (u.email = 'osongfivestar@gmail.com' and u.email_confirmed_at is not null)
      )
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- documents: visitors read indexed ones, admins do everything
drop policy if exists "Authenticated users can do all" on public.documents;
create policy "Admins can do all" on public.documents
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Written only by API routes; the public read policies stay
drop policy if exists "Authenticated users can do all" on public.document_chunks;
drop policy if exists "Authenticated users can do all" on public.document_sections;
drop policy if exists "Authenticated users can managed calendar events" on public.calendar_events;

-- Used only by API routes
drop policy if exists "Allow all access to service role on search_cache" on public.search_cache;
drop policy if exists "Allow public read access to search_cache" on public.search_cache;
alter table public.analytics_cache enable row level security;

-- Written by API routes, read by the admin dashboard
drop policy if exists "Public can insert search queries" on public.search_queries;
drop policy if exists "Authenticated users can read queries" on public.search_queries;
create policy "Admins can read queries" on public.search_queries
  for select to authenticated using ((select private.is_admin()));

drop policy if exists "Anyone can submit access requests" on public.admin_access_requests;
drop policy if exists "Admins can see access requests" on public.admin_access_requests;
create policy "Admins can see access requests" on public.admin_access_requests
  for select to authenticated using ((select private.is_admin()));

-- Uploaded files: public read stays, changes are for admins
drop policy if exists "Authenticated users can upload" on storage.objects;
drop policy if exists "Authenticated users can update" on storage.objects;
drop policy if exists "Authenticated users can delete" on storage.objects;
create policy "Admins can upload documents" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents' and (select private.is_admin()));
create policy "Admins can update documents" on storage.objects
  for update to authenticated
  using (bucket_id = 'documents' and (select private.is_admin()))
  with check (bucket_id = 'documents' and (select private.is_admin()));
create policy "Admins can delete documents" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents' and (select private.is_admin()));
