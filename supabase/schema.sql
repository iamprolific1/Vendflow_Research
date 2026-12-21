-- VendFlow Research response storage. Run policies.sql after this file.
create extension if not exists pgcrypto;

create table if not exists public.vendor_research_responses (
  id uuid primary key default gen_random_uuid(),
  business_category text[] not null check (cardinality(business_category) > 0 and business_category <@ array['Fashion and clothing','Beauty and skincare','Food and beverages','Electronics and gadgets','Shoes and accessories','Home and lifestyle products','Other']::text[]),
  sales_channels text[] not null check (cardinality(sales_channels) > 0 and sales_channels <@ array['WhatsApp','Instagram','Facebook','TikTok','My website','Online marketplaces','Other']::text[]),
  selling_duration text not null check (selling_duration in ('Less than 6 months','6–12 months','1–3 years','More than 3 years','Prefer not to say')),
  business_type text not null check (business_type in ('My main business','A side business','Prefer not to say')),
  order_method text[] not null check (cardinality(order_method) > 0 and order_method <@ array['WhatsApp messages','Instagram direct messages','Website or online store','Phone calls','Other']::text[]),
  product_display_method text[] not null check (cardinality(product_display_method) > 0 and product_display_method <@ array['WhatsApp status','Instagram posts or stories','Product catalogue','Website or online store','I send product images individually','Other']::text[]),
  order_tracking_method text not null check (order_tracking_method in ('WhatsApp conversations','Notebook','Spreadsheet','Dedicated business application', E'I don''t have a consistent system','Other')),
  payment_tracking_method text[] not null check (cardinality(payment_tracking_method) > 0 and payment_tracking_method <@ array['Bank transaction notifications','Manual records','Spreadsheet','Business application','Other']::text[]),
  availability_method text[] not null check (cardinality(availability_method) > 0 and availability_method <@ array['Update customers manually','Update social media posts or statuses','Maintain a product list','Use a website or catalogue','Other']::text[]),
  business_challenges text[] not null check (cardinality(business_challenges) > 0 and business_challenges <@ array['Missing or forgetting customer orders','Losing track of customer conversations','Repeatedly answering questions about prices and products','Difficulty tracking payments','Difficulty communicating product availability','Managing multiple customers simultaneously','Forgetting to follow up with customers','Keeping customer information organized','Coordinating delivery or fulfilment','Other','None of these','Prefer not to say']::text[]),
  most_impactful_challenge text,
  constraint challenge_selection_consistent check ((business_challenges && array['None of these','Prefer not to say']::text[] and cardinality(business_challenges)=1 and most_impactful_challenge is null) or (not (business_challenges && array['None of these','Prefer not to say']::text[]) and most_impactful_challenge is not null and most_impactful_challenge = any(business_challenges))),
  biggest_challenge text check (char_length(biggest_challenge) <= 2000),
  other_answers jsonb not null default '{}'::jsonb check (jsonb_typeof(other_answers) = 'object' and octet_length(other_answers::text) <= 8000),
  product_interest text not null check (product_interest in ('Very useful','Somewhat useful','Not sure','Not very useful','Not useful at all')),
  desired_features text[] not null check (cardinality(desired_features) > 0 and desired_features <@ array['A shareable online store','Product images, descriptions and prices','A customer ordering system','An order management dashboard','Order status updates','Customer information management','Payment status tracking','WhatsApp integration','Product availability management','Other','None of these','Not sure']::text[] and not (cardinality(desired_features)>1 and desired_features && array['None of these','Not sure']::text[])),
  concerns text check (char_length(concerns) <= 2000),
  willingness_to_pay text not null check (willingness_to_pay in ('Yes','Maybe','No','Prefer not to say')),
  expected_monthly_price text check (expected_monthly_price is null or expected_monthly_price in ('Less than ₦2,000','₦2,000–₦3,000','₦3,001–₦5,000','₦5,001–₦10,000','More than ₦10,000','Not sure')),
  contact_name text check (char_length(contact_name) <= 120),
  business_name text check (char_length(business_name) <= 160),
  contact_details text check (char_length(contact_details) <= 200),
  contact_consent boolean not null default false,
  created_at timestamptz not null default now(),
  constraint price_only_if_interested check (expected_monthly_price is null or willingness_to_pay in ('Yes','Maybe')),
  constraint consent_required_for_contact check (contact_consent or (contact_name is null and business_name is null and contact_details is null))
);

create index if not exists vendor_research_created_at_idx on public.vendor_research_responses (created_at desc);
create index if not exists vendor_research_business_category_idx on public.vendor_research_responses using gin (business_category);
create index if not exists vendor_research_sales_channels_idx on public.vendor_research_responses using gin (sales_channels);
create index if not exists vendor_research_product_interest_idx on public.vendor_research_responses (product_interest);

create table if not exists public.research_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
