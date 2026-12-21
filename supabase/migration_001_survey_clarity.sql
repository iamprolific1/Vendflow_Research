-- Additive migration: clearer challenge selection, optional write-ins, and
-- non-disclosure choices. This does not delete or rewrite existing responses.
begin;
alter table public.vendor_research_responses
  add column if not exists most_impactful_challenge text,
  add column if not exists other_answers jsonb not null default '{}'::jsonb;

alter table public.vendor_research_responses
  drop constraint if exists vendor_research_responses_selling_duration_check,
  drop constraint if exists vendor_research_responses_business_type_check,
  drop constraint if exists vendor_research_responses_business_challenges_check,
  drop constraint if exists vendor_research_responses_desired_features_check,
  drop constraint if exists vendor_research_responses_willingness_to_pay_check;

alter table public.vendor_research_responses
  add constraint vendor_research_responses_selling_duration_check
    check (selling_duration in ('Less than 6 months','6–12 months','1–3 years','More than 3 years','Prefer not to say')),
  add constraint vendor_research_responses_business_type_check
    check (business_type in ('My main business','A side business','Prefer not to say')),
  add constraint vendor_research_responses_business_challenges_check
    check (cardinality(business_challenges)>0 and business_challenges <@ array['Missing or forgetting customer orders','Losing track of customer conversations','Repeatedly answering questions about prices and products','Difficulty tracking payments','Difficulty communicating product availability','Managing multiple customers simultaneously','Forgetting to follow up with customers','Keeping customer information organized','Coordinating delivery or fulfilment','Other','None of these','Prefer not to say']::text[]),
  add constraint vendor_research_responses_desired_features_check
    check (cardinality(desired_features)>0 and desired_features <@ array['A shareable online store','Product images, descriptions and prices','A customer ordering system','An order management dashboard','Order status updates','Customer information management','Payment status tracking','WhatsApp integration','Product availability management','Other','None of these','Not sure']::text[] and not (cardinality(desired_features)>1 and desired_features && array['None of these','Not sure']::text[])),
  add constraint vendor_research_responses_willingness_to_pay_check
    check (willingness_to_pay in ('Yes','Maybe','No','Prefer not to say'));

alter table public.vendor_research_responses
  drop constraint if exists vendor_research_most_impactful_challenge_check,
  drop constraint if exists vendor_research_other_answers_check;

alter table public.vendor_research_responses
  add constraint vendor_research_most_impactful_challenge_check
    check ((business_challenges && array['None of these','Prefer not to say']::text[] and cardinality(business_challenges)=1 and most_impactful_challenge is null) or (not (business_challenges && array['None of these','Prefer not to say']::text[]) and most_impactful_challenge is not null and most_impactful_challenge = any(business_challenges))) not valid,
  add constraint vendor_research_other_answers_check
    check (jsonb_typeof(other_answers) = 'object' and octet_length(other_answers::text) <= 8000) not valid;

commit;
