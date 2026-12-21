# VendFlow Research: Developer Learning Roadmap

This roadmap turns the codebase into a sequence of short, practical study sessions. Work in a local copy and use synthetic data for any database exercise. The durations are suggestions, not requirements. Do not deploy a database or application change as part of an exercise.

## Learning goals

By the end, you should be able to:

- Explain how a static HTML page becomes an interactive survey.
- Trace a participant answer from a button click into the database payload and dashboard.
- Make a focused UI or logic change without breaking branching or review behavior.
- Describe how Supabase Auth, SQL grants, and RLS work together.
- Read a SQL migration and identify its effect on existing and future rows.
- Explain the limits of dashboard counts, filters, and exports.
- Plan a safe manual verification pass and communicate what was and was not verified.

## Roadmap

| Stage | Focus | Suggested time | Completion evidence |
| --- | --- | ---: | --- |
| 1. Orientation | Product, files, static delivery | 30–45 min | Draw the request/data path in your own words. |
| 2. Browser foundations | HTML, CSS, DOM, events | 45–60 min | Explain how a `data-action` becomes a screen change. |
| 3. Survey model | State, questions, branching, validation | 60–90 min | Trace one conditional question and its validation. |
| 4. Persistence | Payload, SQL schema, constraints, migration | 60–90 min | Map one field across browser and database. |
| 5. Access control | Auth, grants, RLS, admin allowlist | 60–90 min | Explain why a hidden admin page is not access control. |
| 6. Dashboard | Query scope, filters, details, CSV | 45–75 min | State which metrics cover all rows and which cover loaded rows. |
| 7. Accessibility and design | Focus, labels, responsive styling, reduced motion | 45–60 min | Identify one keyboard-only path and one narrow-screen rule. |
| 8. Change and review | Small implementation, manual verification, diff review | 60–120 min | Complete a small exercise and document its verification. |

## Stage 1: Orientation

Read `README.md`, then scan the repository map in `LEARNING_GUIDE.md`. Open `index.html` and identify the order in which the external client, configuration, and survey script load. Locate the corresponding admin entry pages.

Exercises:

- Sketch the participant request path from a browser URL to the survey JavaScript.
- List which files execute in a participant browser and which define database behavior.
- Find where the Supabase project URL is configured. Explain why a publishable key may appear in client code and which key must never appear there.

## Stage 2: Browser foundations

Read the page shell and a single renderer in `survey.js`; then inspect the matching CSS selectors. Follow one `data-action` from generated markup through `bind()` to the handler in `action()`.

Exercises:

- Explain the role of `#app`, `innerHTML`, `data-action`, and event listeners in a rendered screen.
- Find an example where `textContent` is used and one where HTML is generated. Explain why `esc()` matters for generated response content.
- In a local branch, change one piece of static explanatory copy. Describe which file controls its visual style and how you would check it on mobile and desktop.

## Stage 3: Survey model and state

Study the `questions` array, `state`, `activeQuestions()`, `toggleOption()`, navigation logic, and review renderer. Compare a required question, an optional textarea, a multi-select, and a conditional question.

Exercises:

- Trace the “Other” selection: where the write-in field appears, where its text is held, and how it is represented at submission.
- Trace the challenge branch from selected challenge values to the most-impactful question and optional detail question.
- Trace the price branch from subscription willingness to expected price.
- Explain what happens to a hidden conditional answer when its controlling answer changes. Verify the behavior from code before suggesting a change.
- Draw the survey screen states and the navigation actions that connect them.

## Stage 4: Payload and database

Compare the final payload in `submit()` with the columns and checks in `schema.sql`. Then read the migration from start to commit and compare it with the fresh schema. The migration is for existing deployments; it is not interchangeable with the fresh schema.

Exercises:

- Select a field such as `business_challenges` and map: question ID → state value → payload key → SQL column → dashboard presentation.
- Explain what the `challenge_selection_consistent` rule permits for substantive selections versus “None of these” or “Prefer not to say.”
- Explain what `NOT VALID` means for existing rows and new writes in the migration.
- Identify the purpose of one B-tree index and one GIN index in the fresh schema.
- Draft (on paper) a safe migration plan for a hypothetical new optional field, including how old rows would be handled. Do not run it against the live project.

## Stage 5: Authentication and access control

Read `admin-auth.js`, the dashboard `init()` flow, and all of `policies.sql`. Keep the three layers distinct: Supabase Auth identifies a user; SQL grants allow or disallow operation types and columns; RLS policies filter rows.

Exercises:

- Describe what happens after a password sign-in succeeds but the allowlist RPC returns false.
- Explain why anonymous INSERT can be allowed while anonymous SELECT remains denied.
- Find the exact grant that prevents anonymous callers from setting `created_at`.
- Explain how the admin policy uses `is_research_admin()` and why the function uses a fixed `search_path`.
- Write a verification checklist for a test project covering anonymous insert/read/update/delete, authenticated non-admin read, admin read, and logout. Do not use real participant data.

## Stage 6: Dashboard scope and exports

Read the `init()`, `applyFilters()`, `summary()`, `showDetail()`, and `exportCsv()` functions in `dashboard.js`. Compare the displayed scope note with the query limit and count requests.

Exercises:

- Mark each displayed number as database-wide or loaded-set-only.
- Explain why a participant in multiple sales channels can contribute to multiple comparison groups.
- Describe how date filtering interprets dates and how timestamps are displayed.
- Compare the default CSV columns with the explicit contact export. Explain why free text still needs careful handling.
- Identify how the CSV helper reduces spreadsheet formula execution risk for values beginning with formula-like characters.

## Stage 7: Accessibility and layout

Inspect page landmarks, form labels, button semantics, live status messages, focus movement after rendering, color/focus rules, media queries, and reduced-motion CSS.

Exercises:

- Without a mouse, outline how a participant starts, chooses an answer, returns, reviews, and submits.
- Find where the current screen heading receives focus after rendering and explain its `tabIndex` use.
- Check that input controls have an associated label or accessible name.
- Identify one responsive breakpoint and explain which layout changes there.
- Propose a manual reduced-motion check without changing system settings permanently.

## Stage 8: Make one small change

Choose a contained improvement, such as clearer helper text, a missing empty state, or a small style adjustment. Before editing, write the expected behavior and affected file. After editing, inspect the diff and follow the applicable manual checks in `README.md`. Avoid changing multiple layers at once until you can explain the dependency between them.

For a change involving stored data, first create a field map and migration plan. Do not use the configured live project for exploratory writes. Do not include participant or contact information in screenshots, logs, or examples.

## Practice exercises (no solutions)

These are intentionally left open-ended so you can practice investigating the code rather than copying an implementation.

1. Add a clear visual indicator to a selected multi-choice option while preserving its `aria-pressed` state.
2. Improve the review screen so the participant can tell which question section an edit belongs to.
3. Add a survey answer counter or progress explanation that remains accurate when conditional questions appear and disappear.
4. Propose how a long free-text answer should be summarized in the admin table while remaining readable in detail view.
5. Design a pagination approach that keeps dashboard scope accurate beyond 1,000 responses.
6. Propose a server-side spam mitigation that complements, rather than relies on, the browser honeypot.
7. Write a migration review checklist for the new answer field described in Stage 4.
8. Identify a privacy improvement for contact details and explain its trade-offs across table design, admin workflow, and export.

For each exercise, record: files inspected, behavior before, behavior after (or proposed), manual scenario, data/security implications, and open questions.

## Interview and self-check questions

Use these to check whether you can explain the system without reading code aloud. Strong answers should name the relevant file or database layer and describe a limitation.

1. Why is this application called static if it stores responses and authenticates administrators?
2. What does the survey state object hold, and what happens to it on refresh?
3. How does the app decide which questions are active?
4. Why does the client use a stable response ID when retrying an uncertain submission?
5. What does a primary-key conflict mean in the retry flow, and under what assumption is it treated as success?
6. Why are database constraints necessary when the browser validates answers?
7. Explain the difference between a SQL grant and an RLS policy.
8. Why can an anon role be permitted to insert while being unable to select?
9. How is an administrator added and how does the database check their authorization?
10. What data does the dashboard load, and which outputs are calculated only from that loaded subset?
11. Why can multi-select breakdown counts add up to more than the number of responses?
12. How does the app avoid saving structured contact data without consent, and what privacy risk remains?
13. What is the difference between the fresh schema and the migration?
14. What does an `NOT VALID` constraint mean in this migration context?
15. Why should the client bundle never contain a Supabase service-role key?
16. How is user-provided text safely represented in generated dashboard markup and CSV?
17. What would you inspect before adding a new answer field?
18. Which access and submission scenarios remain unverified according to the repository's README?

Expected points for discussion: distinguish browser state from database persistence; discuss network ambiguity and idempotency assumptions; name both grants and RLS; mention admin allowlisting; explain the 1,000-row scope and exact count exceptions; note that free text can identify someone; describe migration compatibility; and be explicit about verification gaps rather than claiming more than was checked.

## Technical assessment

Complete this in a local copy using synthetic data. Do not deploy the change.

### Task

Add a hypothetical optional, single-choice survey question to the end of the “Current workflow” section. It must appear in review, be included in the payload, have a compatible database column and constraint, appear in the admin detail view and research CSV, and remain absent from the contact export columns unless explicitly part of the research schema.

### Deliverables

- A short field map from question definition through SQL and admin output.
- A list of files that would change for a fresh installation and an existing installation.
- A migration outline that preserves historical responses.
- A focused code diff in a local branch (or pseudocode if database work is not available).
- A manual verification plan covering answer selection, navigation, review/edit, anonymous insert, RLS, admin detail, and CSV.
- A note explaining what you could not verify and why.

### Review rubric

Score each from 0–2: correctness of field mapping; behavior and accessibility; database constraints and migration safety; access-control reasoning; dashboard/export coverage; verification quality and honest scope. A strong result scores 10–12 and has no unresolved access-control or data-loss issue. Any change to authorization, contact handling, or an existing constraint needs review before deployment.

## Working with AI while learning

Use AI to explain code you have already opened, generate questions to investigate, or review a small diff. Ask it to name files and code paths so you can confirm the explanation. For database and security suggestions, verify them against the actual SQL and official documentation. Do not paste credentials, service-role keys, participant responses, or contact exports into a prompt. Ask for a proposed migration to be reviewed against both fresh and existing installations before using it.

## Finish line

You are ready to make routine changes when you can explain the participant and admin flows, trace one field end to end, distinguish UI checks from database enforcement, state the dashboard's scope, and produce a small diff with a concrete manual verification record.
