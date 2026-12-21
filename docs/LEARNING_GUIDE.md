# VendFlow Research: Product and Codebase Learning Guide

This guide explains the current VendFlow Research codebase as it exists in this repository. It is intended for a developer who wants to understand the product, trace a participant response from screen to database, and build confidence making small, reviewable changes.

## 1. What this application does

VendFlow Research is a voluntary, anonymous-capable study for people in Nigeria who sell products online. A participant answers a guided survey about their business and current workflow, sees a short concept description, answers product-interest questions, optionally consents to follow-up, reviews their responses, and submits. Provisioned research administrators sign in separately to review summaries and individual responses.

The app is a static site: HTML, CSS and browser JavaScript are served directly. Supabase provides PostgreSQL storage, row-level security (RLS), and administrator authentication. There is no application server, bundler, package manifest, or test runner in the repository. The Supabase JavaScript client is loaded from jsDelivr at runtime.

## 2. Repository map

| Path | Responsibility |
| --- | --- |
| `index.html` | Participant page shell and ordered script loading. |
| `assets/css/style.css` | Shared participant and admin styling, responsive rules, reduced-motion behavior. |
| `assets/js/config.js` | Browser-visible Supabase URL and publishable key. Never put a service-role or secret key here. |
| `assets/js/survey.js` | Survey question definitions, state, rendering, navigation, validation, payload preparation, and submission. |
| `admin/login.html` | Admin sign-in page structure. |
| `admin/assets/js/admin-auth.js` | Password sign-in, admin allowlist check, and redirect behavior. |
| `admin/index.html` | Dashboard structure, filters, summary areas, tables, and detail dialog. |
| `admin/assets/js/dashboard.js` | Session and authorization checks, data loading, filtering, summaries, detail reveal, CSV exports. |
| `supabase/schema.sql` | Fresh-install table definitions, constraints, and indexes. |
| `supabase/policies.sql` | RLS configuration, SQL grants, authorization helper, and policies. |
| `supabase/migration_001_survey_clarity.sql` | Additive upgrade for a database created with the earlier schema. |
| `README.md` | Setup, deployment, privacy, verification notes, and known limitations. |

There are no separate source and build directories: the files under `assets/` are the files the browser runs. `config.js` contains a Supabase publishable key, which is expected to be visible to visitors. Database grants and RLS, not secrecy of this key, must protect response data.

## 3. Architecture at a glance

```mermaid
flowchart LR
  P[Participant browser] -->|HTML, CSS, JS| S[Static site]
  S -->|Supabase JS client and publishable key| DB[(Supabase Postgres)]
  A[Admin browser] -->|Email and password| AUTH[Supabase Auth]
  AUTH -->|Session / JWT| A
  A -->|RPC is_research_admin + SELECT| DB
  P -->|INSERT response| DB
  DB -->|RLS and grants| P
  DB -->|Admin allowlist policy| A
```

The participant and administrator interfaces run in browsers. The database is the access-control boundary. The admin UI hides data until checks pass, but UI checks alone do not secure the table; the authenticated SELECT grant and RLS policy do that work in PostgreSQL.

## 4. Participant data flow

1. `index.html` creates `#app`, loads the hosted Supabase client, loads `config.js`, then runs `survey.js`.
2. `survey.js` defines the survey as a `questions` array. Each item describes an ID, section, prompt, answer type, options, and optional condition.
3. One in-memory `state` object holds the current screen, answers, Other write-ins, contact choices, validation state, and retry information. A refresh discards this state.
4. `render()` selects a screen renderer. The renderers construct the current panel from state, install event listeners through `bind()`, and move focus to the new heading.
5. `action()` and `toggleOption()` handle navigation and answer changes. `activeQuestions()` applies branch conditions. The challenge follow-up appears only when a substantive challenge was selected; price appears only for Yes/Maybe subscription answers.
6. Review displays active answers and permits edits. Before submit, contact fields are copied into the payload only when follow-up consent is checked; otherwise the contact columns are null and consent is false.
7. The client creates a response UUID and sends a plain INSERT to `vendor_research_responses`. It does not request the inserted row back. The same pending payload and ID are retained for uncertain retries, so a duplicate-primary-key response can signal that the first attempt succeeded.
8. PostgreSQL checks column grants, constraints, and RLS. The anon role can insert permitted response columns but cannot read, update, or delete responses.

Submission is not equivalent to a local form save: the in-memory answers are lost if the tab is closed or refreshed before a confirmed success. A slow request shows a status message, and the request is aborted after 30 seconds; because a client timeout cannot prove whether the server committed, the app treats that outcome as uncertain.

## 5. Admin data flow

1. `admin/login.html` loads the shared stylesheet, Supabase client, config, and `admin-auth.js`.
2. The form calls `signInWithPassword()`. It then calls `is_research_admin()`; an authenticated account that is not allowlisted is signed out.
3. `admin/index.html` loads `dashboard.js`. It checks for a session and repeats the allowlist RPC before selecting response rows.
4. The dashboard loads the most recent 1,000 rows and separately requests exact counts for all-time total and today's WAT count. Filters, summaries, comparisons, and exports operate on the loaded rows only.
5. Individual details are escaped before rendering. Contact values are not in the initial detail list; an administrator must choose “Show consented contact details.” The default CSV omits contact fields; “Export with contact” explicitly includes them.
6. `policies.sql` grants authenticated SELECT and adds an RLS policy requiring `is_research_admin()`. The function checks the `research_admins` allowlist using a fixed empty search path. The allowlist table itself has RLS enabled and no browser-role grants.

The dashboard includes free-text answers in research search, details, and CSV. Free text can contain identifying information even when structured contact fields are excluded. Handle all exports as potentially sensitive.

## 6. Important concepts to learn from this code

### Browser rendering and state

The survey is not a collection of static question pages. It renders a panel from state after each navigation or selection. To understand a screen change, follow the control's `data-action` to `action()`, observe state mutations, then follow the `render()` call. The question model in `survey.js` is the central source for prompts and branching.

### Conditional questions and payload shape

Question conditions affect both presentation and the active answer set. The selected challenge list and most-impactful challenge must agree. The SQL constraint mirrors that relationship. “Other” text is stored separately in the `other_answers` JSON object, keyed by question ID. Database constraints are the final validation layer for the stored shape.

### Authentication, grants, and RLS

Supabase Auth establishes identity. SQL grants determine which operations and columns a role can attempt. RLS policies restrict which rows those operations may access. The `is_research_admin()` RPC is a boolean gate; the response-table SELECT policy independently applies it to rows. A hidden dashboard, a publishable key, or client-side validation is not a substitute for those controls.

### Migration versus fresh schema

`schema.sql` describes a fresh database. The migration changes an existing table in a transaction, adds the new fields and constraints, and marks two new checks `NOT VALID` so old records are not rejected merely for lacking the new answers. New writes still have to satisfy those checks. The README records that the migration and policies were applied to the configured project and that a synthetic insert/read-denial check was performed. Authorized admin testing is still pending.

### Time and loaded-data scope

The dashboard formats dates in `Africa/Lagos` (WAT). Exact all-time and today counts come from database count requests, but client-side filters, summaries and CSV only see the latest 1,000 loaded rows. Multi-select categories can overlap, so breakdown counts may exceed the number of responses. These summaries are descriptive, not statistical tests.

## 7. File-by-file reading route

Read these files in order, tracing each concept across the boundary:

1. `README.md` for setup assumptions, deployment, privacy notes, and known limits.
2. `index.html` and `assets/js/config.js` for document structure, dependency order, and runtime configuration.
3. The constants and `questions` array near the top of `assets/js/survey.js` for the survey model.
4. `state`, `activeQuestions()`, `render()`, and the screen renderers in `survey.js` for state and UI.
5. `bind()`, `toggleOption()`, `action()`, validation, and `submit()` in `survey.js` for interaction and network behavior.
6. `supabase/schema.sql` for stored columns, checks, and indexes. Compare the challenge and Other fields with the client payload.
7. `supabase/migration_001_survey_clarity.sql` for how an existing database is upgraded.
8. `supabase/policies.sql` for role grants, RLS, and allowlist evaluation.
9. `admin/login.html` and `admin/assets/js/admin-auth.js` for administrator login.
10. `admin/index.html` and `admin/assets/js/dashboard.js` for loading, scoping, filtering, detail rendering, and export.
11. `assets/css/style.css` for design tokens, component rules, mobile layout, and reduced motion.

When reading minified or compressed sections, use editor formatting for viewing only; do not reformat the whole application as a learning exercise. Keep the change under study narrow.

## 8. Practical safety and quality habits

- Do not copy a service-role key into browser code, screenshots, commits, or learning notes. The configured publishable key is intentionally public.
- Use a test Supabase project and synthetic values for experiments. The live project already contains synthetic verification records documented in `README.md`.
- Treat SQL changes as data changes: inspect the current schema, constraints, and migration path before proposing a change.
- Trace a field through question ID, answer state, payload key, SQL column, dashboard detail, and export before changing its name or type.
- Escape user-controlled text in HTML contexts. In the dashboard, `esc()` is used before interpolating response values into markup. For plain text status, use `textContent`.
- Treat contact exports and free-text answers as sensitive. Export only the filtered set and only when the work requires it.
- A honeypot and browser validation are basic abuse/usability measures, not security boundaries. Server-side constraints and access policies still matter.
- There is no repository test runner. Do not assume a check has run because the code looks plausible; use the manual checks documented in the README when verification is requested.

## 9. Suggested first code changes

Start with a small change that stays within one layer, such as improving help text or adding a clear empty-state message. Then try a coordinated change that crosses the UI and database, such as a new answer field, only after mapping all affected layers and migration requirements. Prefer a focused diff that can be reviewed and reverted easily.

For every change, write down: the user behavior it alters, the state or data shape it touches, which files enforce the same rule, what manual scenario would demonstrate it, and any data migration needed for deployed databases.

## 10. Suggested learning resources

Use the official documentation as a reference while exploring the corresponding local file:

- [MDN: HTML](https://developer.mozilla.org/en-US/docs/Web/HTML), [CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), and [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [MDN: DOM scripting](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model)
- [Supabase JavaScript client](https://supabase.com/docs/reference/javascript/introduction)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) and [indexes](https://www.postgresql.org/docs/current/indexes.html)
- [W3C WAI: Forms and labels](https://www.w3.org/WAI/tutorials/forms/)
- [OWASP: Cross Site Scripting Prevention](https://owasp.org/www-community/attacks/xss/)

Use these to answer a specific question raised by the code rather than reading them all before opening the project.
