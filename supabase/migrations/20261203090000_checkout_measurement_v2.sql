-- Keep historical counters on their original definition. Version 1 includes
-- legacy checkout_click rows that may actually be tagged store navigation.
-- Version 2 separates store navigation from a HighLevel checkout handoff.
-- Apply this migration before deploying clients that explicitly send version 2.
-- This migration does not rewrite historical events or add buyer identifiers.

begin;

alter table public.funnel_events
  add column if not exists measurement_version smallint not null default 1;

alter table public.funnel_events
  drop constraint if exists funnel_events_event_check,
  drop constraint if exists funnel_events_page_check;

alter table public.funnel_events
  add constraint funnel_events_event_check
    check (event in ('view', 'checkout_click', 'store_product_click')),
  add constraint funnel_events_page_check
    check (page in ('created-to-serve', 'toolkit', 'audit', 'resource', 'access',
      'purchase-support', 'community', 'home', 'store-toolkit')),
  add constraint funnel_events_measurement_version_check
    check (measurement_version in (1, 2)),
  add constraint funnel_events_versioned_definition_check
    check (measurement_version = 2 or
      (event <> 'store_product_click' and page not in ('home', 'store-toolkit'))),
  add constraint funnel_events_toolkit_only_check
    check ((event <> 'store_product_click' and page <> 'store-toolkit') or
      (product is not null and product = 'toolkit'));

-- Enforce valid products for all new action rows. NOT VALID avoids rejecting or
-- rewriting any historical row that predates this server-side requirement;
-- PostgreSQL still checks all future inserts and updates against the constraint.
alter table public.funnel_events
  add constraint funnel_events_action_product_check
    check (event = 'view' or
      (product is not null and product in ('toolkit', 'audit'))) not valid;

comment on column public.funnel_events.measurement_version is
  '1: legacy definition (including ambiguous store/checkout clicks); 2: product navigation and HighLevel checkout handoff counted separately. Action counts only, never unique buyers.';

-- Existing RLS, service-role-only grants, and data-minimization fields remain.
commit;
