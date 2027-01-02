-- Daily deletion of personal data that had no time limit, as the privacy policy
-- says. Questions and saved answers already have their own jobs (12 months).

-- Ratings hold the start of an answer; access requests hold a name and email.
select cron.schedule('cleanup_feedback', '10 0 * * *',
  $$delete from public.feedback where created_at < now() - interval '12 months'$$);
select cron.schedule('cleanup_access_requests', '15 0 * * *',
  $$delete from public.admin_access_requests where created_at < now() - interval '12 months'$$);

-- Holds the text of recent questions; the admin page builds it again when needed.
select cron.schedule('cleanup_analytics_cache', '20 0 * * *',
  $$delete from public.analytics_cache where updated_at < now() - interval '30 days'$$);

-- Sign-ins hold an IP address. One that was not used for 90 days is signed out.
select cron.schedule('cleanup_unused_sessions', '25 0 * * *',
  $$delete from auth.sessions where coalesce(refreshed_at, updated_at, created_at) < now() - interval '90 days'$$);
