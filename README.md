# VendFlow Research

VendFlow Research is a voluntary study of how Nigerian online vendors manage products, orders and payments. It explores a possible storefront concept without offering the commercial product. Participants can submit anonymously; contact details are optional and saved only with follow-up consent.

## Stack and structure

- `index.html`, `assets/css/style.css`, `assets/js/survey.js`: static, mobile-first participant experience and guided survey.
- `assets/js/config.js`: public Supabase project URL and publishable/anon key. These values are visible to visitors. Never put a service-role or secret key here.
- `admin/login.html`, `admin/index.html`, `admin/assets/js/`: Supabase Auth sign-in, protected research summaries, filters, response details and CSV export.
- `supabase/schema.sql`: fresh PostgreSQL schema; `supabase/policies.sql`: grants and RLS; `supabase/migration_001_survey_clarity.sql`: upgrade for an existing installation.

The site uses HTML, CSS, vanilla JavaScript and the Supabase JavaScript client from jsDelivr. There is no build step or application server. Asset links are relative for GitHub Pages repository subpaths.

## Learning the codebase

- [`docs/LEARNING_GUIDE.md`](docs/LEARNING_GUIDE.md) explains the architecture, participant and admin data flows, security model, and file reading route.
- [`docs/LEARNING_ROADMAP.md`](docs/LEARNING_ROADMAP.md) provides a staged curriculum, exercises, interview questions, and a practical assessment.

## Supabase setup

1. Create a Supabase project. Put only its project URL and publishable key (or legacy anon key) in `assets/js/config.js`.
2. For a **new database**, run `supabase/schema.sql`, then `supabase/policies.sql` in the SQL Editor.
3. For an **existing database using the original schema**, back it up and review `supabase/migration_001_survey_clarity.sql`, then run it in the SQL Editor. Run `supabase/policies.sql` afterward. Do not run the fresh schema as a substitute for the migration.
4. Create an administrator through Supabase Authentication's controlled user creation/invite workflow. In the SQL Editor, allowlist that user's UUID:

   ```sql
   insert into public.research_admins (user_id)
   values ('REPLACE-WITH-AUTH-USER-UUID');
   ```

   Remove the UUID from `public.research_admins` in the SQL Editor to revoke access. There is no public registration page. Set the deployed site and admin login URLs in Supabase Auth URL configuration as appropriate.

### Why the migration is needed

The original schema cannot store write-ins or the separately chosen most impactful challenge. The additive migration adds `other_answers` and `most_impactful_challenge`, expands allowed non-disclosure/none options, and checks that the selected challenge matches the selected list. Existing rows are preserved; the new cross-field check is `NOT VALID` so legacy rows without a most-impactful choice remain valid, while new writes are checked. Review the migration against any locally customized constraints before running it.

The updated policy script limits anonymous INSERT to the columns the form uses, preventing participants from overriding `created_at`. It does not grant anonymous SELECT, UPDATE or DELETE. Authenticated SELECT is filtered by the protected administrator allowlist through `is_research_admin()`. The allowlist itself has RLS enabled and no public grants. Keep RLS enabled. Client-side validation and the honeypot are usability/basic spam measures, not security boundaries.

## Submission and privacy

The public client does not reuse an administrator session. It inserts a random response ID without requesting a returned row. An ambiguous network failure locks the review to the same response for retry; a primary-key conflict on retry confirms the earlier insert. A known validation failure allows editing. A slow request shows feedback and is aborted after 30 seconds; its outcome is treated as uncertain.

Contact values are saved only when the participant checks consent. They are stored with the response, but shown separately from research details in the administrator interface. The standard CSV omits structured contact fields; the explicit contact export includes them. Free text can still contain identifying information, so handle all exports carefully. Establish the research contact, retention period and privacy notice before launch; these have not been supplied.

## Dashboard scope

The dashboard loads up to the 1,000 most recent responses. The all-time total and today's count use exact database counts; today's boundaries and date filters use West Africa Time. Filters, comparisons, breakdowns and exports operate on the loaded set and show their scope. Multi-select groups overlap. Counts and percentages are descriptive and do not establish statistical significance.

## Local verification

Serve the repository root through WAMP at `http://localhost/vendflowresearch/` or another static server. Check the welcome, section transitions, single/multiple selections, Other write-ins, no-challenge and price branches, review edits, anonymous contact flow and keyboard focus. Test narrow and desktop widths and reduced motion. In a test Supabase project, verify insertion, denied anonymous reads/updates/deletes, denied non-admin reads, authorized admin login/session/logout, filters, details and CSV export. Do not use real participant information for tests.

### Phase 1 live verification record

The configured public key was accepted by the Auth settings endpoint. Anonymous table reads, updates and deletes returned HTTP 401 / PostgreSQL `42501`; the anonymous administrator check returned false. The original upsert failed with `42501`, so the client now uses plain INSERT and handles a primary-key conflict on an identical retry.

One synthetic legacy-schema record was inserted successfully (HTTP 201): ID `ad1e39bd-5ac7-48e2-99d5-f9b1176db2c6`, marker `VENDFLOW_TEST_RECORD - synthetic Phase 1 permission verification` in `biggest_challenge`, no contact details or consent. Retrying the same ID returned HTTP 409 / `23505`.

The configured project initially rejected Phase 1 inserts with HTTP 400 / `PGRST204` because the new columns were absent. The migration and updated policies were subsequently applied in the Supabase SQL Editor. A synthetic Phase 1 INSERT then returned HTTP 201, and an anonymous read returned HTTP 401 / `42501`. The new test record is `5d4edac6-b42e-4533-970f-e09c08e5abac`, with marker `VENDFLOW_TEST_RECORD - Phase 1 migration verification` in `biggest_challenge` and no contact details or consent. Both test records remain for authorized review or removal. Authorized administrator testing is still pending.

## GitHub Pages

Commit the files to a GitHub repository, then enable Pages from the branch and root folder in repository settings. Visit the repository subpath and `/admin/login.html`. Configure the Supabase Auth URLs for the published site. Do not publish until the migration, access checks and privacy decisions are complete.

## Known limitations

- No administrator test credentials were provided; authenticated admin/non-admin access and live dashboard actions still require verification.
- The survey keeps answers in memory only. Closing or refreshing the page loses them; no save-and-return feature is included.
- The 5–8 minute duration is an estimate pending testing with vendors.
- The client honeypot does not replace server-side rate limiting if spam becomes a problem.
- Dashboard summaries cover the loaded recent set; use database aggregates or pagination when volume requires complete analysis.
