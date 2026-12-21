-- RLS and grants for all research-sensitive tables.
alter table public.vendor_research_responses enable row level security;
alter table public.research_admins enable row level security;

-- The function reveals only whether the current signed-in identity is authorized.
-- Its fixed search_path and fully qualified table reference prevent object shadowing.
create or replace function public.is_research_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.research_admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_research_admin() from public;
grant execute on function public.is_research_admin() to anon, authenticated;

revoke all on public.vendor_research_responses from anon, authenticated;
-- Participants may supply a random response ID for retry safety, but cannot
-- override created_at or any future administrative columns.
grant insert (
  id, business_category, sales_channels, selling_duration, business_type,
  order_method, product_display_method, order_tracking_method, payment_tracking_method,
  availability_method, business_challenges, most_impactful_challenge, biggest_challenge,
  other_answers, product_interest, desired_features, concerns, willingness_to_pay,
  expected_monthly_price, contact_name, business_name, contact_details, contact_consent
) on public.vendor_research_responses to anon;
grant select on public.vendor_research_responses to authenticated;
revoke all on public.research_admins from anon, authenticated;

drop policy if exists "Anyone can submit a response" on public.vendor_research_responses;
create policy "Anyone can submit a response"
  on public.vendor_research_responses for insert to anon
  with check (true);

drop policy if exists "Only approved research administrators can read responses" on public.vendor_research_responses;
create policy "Only approved research administrators can read responses"
  on public.vendor_research_responses for select to authenticated
  using ((select public.is_research_admin()));

-- No policies are created for UPDATE or DELETE, so those operations remain denied.
-- The admin allowlist has RLS enabled and is changed only through the SQL editor.
