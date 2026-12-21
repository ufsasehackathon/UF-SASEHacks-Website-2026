# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Registration and information website for UF SASE Hacks, a hackathon. Next.js 15 (App Router) + TypeScript, Supabase (Postgres/Auth/Storage), Tailwind CSS 4, Google Sheets (FAQ content, via public CSV export), Resend (transactional email).

The application/acceptance design is in `docs/superpowers/specs/2026-10-29-applications-acceptance-design.md`; the staff/owner/judge dashboards design is in `docs/superpowers/specs/2026-11-12-staff-judge-dashboards-design.md`.

## Rule: keep WIP.md current

`WIP.md` (repo root) tracks in-progress work and next steps. **After every code change, update `WIP.md` in the same change:**
- Check off finished items.
- Add new follow-ups, known gaps, or setup steps the change introduced.
- Remove items that no longer apply.

Commit it together with the code it describes.

## Rule: keep CLAUDE.md current

**After every code change, also update this file if the change affects anything documented here**, in the same commit as the code. That includes:
- architecture, data model, schema/RPCs/guards
- routes and flows
- env vars, constants/flags
- conventions, commands, roadmap

Fix or remove anything the change made out of date. Nothing here should describe code that no longer exists.

## Commands

```bash
npm run dev      # start dev server (Turbopack), http://localhost:3000
npm run build    # production build (Turbopack)
npm run start    # run a production build
npm run lint     # eslint (flat config extending next/core-web-vitals, next/typescript)

npm run test:unit   # Vitest unit tests, no database (runs anywhere)
npm run db:start    # start local Supabase in Docker (npx supabase start); db:stop to stop it
npm run test:db     # Vitest DB + server action tests against local Supabase
npm run test:e2e    # Playwright browser tests (starts its own next dev servers on 3100/3101)
npm test            # unit + DB/action tests
npm run test:coverage
```

**Rule: don't run `npm run build` while `npm run dev` is running.** Both write to `.next/`, so a build overwrites the dev server's files and it starts throwing `ENOENT ... _buildManifest.js.tmp...` errors. Check first (`pgrep -fl "next dev"`). If a dev server is up, verify with `npm run lint` and `npx tsc --noEmit` instead, or ask before building. To recover: stop the dev server, `rm -rf .next`, then `npm run dev`.

### Testing

Four layers, all in `tests/`. CI (`.github/workflows/test.yml`) runs them on every PR and on pushes to `dev`/`main`: a `static` job (lint, `tsc`, unit tests) then an `integration` job (local Supabase in Docker, DB/action tests, Playwright). CI needs no secrets.

- `tests/unit/` — pure logic in `src/lib/` (validation, the login gate's paths, FAQ sheet parser, email templates/sending with mocked `fetch`, `saveResume` with a fake client, `safeNextPath`, cabinet pages (`screens`), flags/deadline, search helpers, applicant state/filters, check-in state/search filter/ET time formatters, Devpost CSV parser, judge assignment planner).
- `tests/db/` — guards, RLS per table × role, storage policies, every RPC. Each test signs in real users with JWTs (anon key), so RLS and guards apply.
- `tests/actions/` — server actions called directly, with `@/lib/supabase/server`, `next/cache` and `next/navigation` mocked (`tests/helpers/next.ts`; `actAs(user)` picks the caller). `session.test.ts` covers `requireRole` the same way, and `authCallback.test.ts` the `/auth/callback` route handler (role-based landing). Resend is mocked by `mockResend()` (also in `tests/helpers/next.ts`), which routes `api.resend.com` calls to a `vi.fn`.
- `tests/e2e/` — Playwright against two `next dev` servers: port 3100 with both flags on, 3101 with both off (`flags-off.spec.ts`). They build into `.next-e2e*` (`NEXT_DIST_DIR`, read by `next.config.ts`) so they don't clobber `npm run dev`. Sessions are injected as Supabase auth cookies (`signIn` in `tests/e2e/support.ts`); one test does the real magic link via Mailpit. Files they upload live in `tests/fixtures/`. "Assign judges" spreads work over every judge in the database, so specs that create judges remove their judge roles in `afterEach` (`judging.spec.ts` waits until only its own judges exist).

How the test database works:
- Local Supabase is configured by `supabase/config.toml` (tests only: manual identity linking on, email confirmations off, high auth rate limits, site URL `localhost:3100`). There are no `supabase/migrations`; the test setup (`tests/setup/schema.ts`) applies `supabase/schema.sql` itself, so the tests always run the real schema file.
- Connection details come from `supabase status -o env` (`tests/setup/env.ts`), never from `.env`/`.env.local`, and the setup refuses non-localhost URLs. Tests truncate tables, so they must never point at the hosted project.
- App data is wiped before each test file (`RESET_SQL`). Tests make users with unique emails via `createUser({ role })` in `tests/helpers/users.ts`.
- Real Discord OAuth can't run in tests: `linkDiscord(userId)` inserts an `auth.identities` row, which is all `rsvp()` and `sync_discord_profile()` read. Tests that need an already-decided applicant set it with `accept()`/`setRegistration()` through the service role, like the SQL editor; the review UI itself is covered by `tests/e2e/review.spec.ts`.
- E2E servers get explicit empty `RESEND_API_KEY`/`GOOGLE_FAQ_SHEET_ID` and local Supabase keys. Next only fills env keys that aren't already set, so the real values in `.env` never load.

When you change the schema, an RPC, a guard or an action, add or update the matching tests. Without Docker locally, run `npm run test:unit`, lint and `tsc`, and let CI run the rest.

### Environment variables (`.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GOOGLE_FAQ_SHEET_ID= # ID from docs.google.com/spreadsheets/d/<ID>/edit; sheet must be "Anyone with the link can view"
RESEND_API_KEY=
EMAIL_FROM=          # e.g. "SASEHacks <team@sasehacks.com>", on a domain verified in Resend
EMAIL_REPLY_TO=      # an inbox organizers read
NEXT_PUBLIC_LOGIN_ENABLED=          # "true" shows login; anything else hides it
NEXT_PUBLIC_REGISTRATIONS_ENABLED=  # "true" opens applications (until APPLICATIONS_CLOSE)
```

The two `NEXT_PUBLIC_*_ENABLED` flags are set per environment: on in local `.env` and Vercel Preview (`dev`), off in Production until launch. They're inlined at build time, so redeploy after changing them in Vercel.

Without `RESEND_API_KEY`/`EMAIL_FROM`, hacker-triggered emails are skipped (logged) and "Send decisions" refuses ("Email is not configured"), leaving decisions queued; nothing else breaks.

The full database schema (tables, functions, triggers, RLS, storage bucket + policies, indexes) is in `supabase/schema.sql`. It is applied by hand in the Supabase SQL editor (no migration tooling) and is written to be safe to re-run. The test suite also applies it to the local test database on every run (see Testing). Keep it in sync with any DB change you make in the dashboard. The bottom of the file has commented-out snippets for giving someone a role (needed only for the first owner; after that, owners use the People tab), assigning a judge to a project by hand (the Judging tab does this), and testing the guards.

## Architecture

### Auth & session refresh

Login is Discord-first: `SignInForm` offers "Continue with Discord" (Supabase OAuth) plus a secondary email magic link (for applicants without Discord, and staff/judges). Google/GitHub were removed. Discord is required later, at RSVP: an accepted hacker who signed in by email links Discord from the portal via `supabase.auth.linkIdentity` (requires manual identity linking enabled in Supabase Auth settings). `ensureRows()` calls the `sync_discord_profile()` RPC on every portal visit to copy the linked identity onto `profiles.discord_id`/`discord_username`. `/auth/callback` only redirects to same-site `next` paths (`safeNextPath` in `src/lib/safeNext.ts`); with no usable `next` it sends the user to their role's dashboard (`ROLE_HOME`, looked up with the new session), so owners/staff land on `/staff` and judges on `/judge`. `/login` and `SignInForm` pass `next` through only when the URL has one (no `/portal` default), and the portal layout sends signed-out visitors to plain `/login` for the same reason.

Supabase dashboard config (not in code): Discord provider enabled, Site URL/redirect URLs, and Resend as custom SMTP so magic-link emails aren't limited by Supabase's built-in mailer (these count against the Resend quota).

`src/middleware.ts` (it must be in `src/`, next to `app/`; at the repo root Next ignores it) runs on every request except `_next/static`, `_next/image`, the site icons (`favicon.ico`, `icon.png`, `apple-icon.png`), and `api/faq`, and calls `supabase.auth.getUser()` purely to refresh the session cookie. It also redirects old `/?screen=<id>` links to that cabinet's page (`screenHref`), and while `LOGIN_ENABLED` is off it sends every login-only path home (`isLoginOnlyPath` in `src/lib/loginGate.ts`: `/login`, `/auth`, `/portal`, `/staff`, `/judge` and everything under them, server-action POSTs included), even for someone with an old session; `Header.tsx` then shows no Dashboard/Sign Out either. So in Production before launch nobody can sign in, staff and owners included: use Preview. Actual route protection is NOT done in middleware — it's done per-layout:

- `src/app/portal/layout.tsx` — redirects to `/login` (no `next`) if unauthenticated.
- `src/app/staff/layout.tsx` — owner or staff (signed out → `/login?next=/staff`), else the role's own dashboard (`ROLE_HOME`). `/staff/people` also redirects non-owners to `/staff/applications`.
- `src/app/judge/layout.tsx` — judge or owner (signed out → `/login?next=/judge`), else the role's own dashboard.

Every server action must re-check the caller's role itself (defense in depth): staff/owner actions start with `requireRole(STAFF_ROLES)` or `requireRole(OWNER_ROLES)` from `src/lib/session.ts` and return its `error` on `ok: false`. Don't assume the layout check is sufficient when adding new actions/routes.

### Roles

Four roles: **owner** (`/staff` dashboard, including sending decisions, capacity and the People tab), **staff** (`/staff` dashboard: reviews applications, runs check-in, sets up judging), **judge** (`/judge` dashboard), **hacker** (no `user_roles` row; the default, gets `/portal`). One role per user. `/staff` is a tabbed shell (Applications, Check-in, Judging, owner-only People), all built; `/judge` lists the judge's assigned projects (see below).
- `src/lib/roles.ts` — constants only (`roles`, `ROLE_HOME`: owner/staff → `/staff`, judge → `/judge`, hacker → `/portal`; `STAFF_ROLES` = owner + staff, `OWNER_ROLES` = owner), safe for client components.
- `src/lib/session.ts` — server-only: `getCurrentRole()` (user + role via the `user_role` RPC) and `requireRole(allowed)`, which returns `{ ok: true, supabase, user, role }` or `{ ok: false, error: "Not authenticated" | "Not allowed" }`.
- The header has a single "Dashboard" link (outlined, like Login/Sign Out) to `ROLE_HOME[role]`.
- Owners set roles on the People tab (`/staff/people`, see "People" below), which calls the `set_user_role` RPC (owner-only, protects the last owner). The first owner still needs the SQL snippet at the bottom of `schema.sql`; after that the snippet is optional. Someone must sign in once (so they have a `profiles` row) before they can be given a role.

### Data model (source of truth: `supabase/schema.sql`)

Tables (all in `public`, all with RLS enabled):
- `profiles` — keyed by `id` → `auth.users(id)` (cascade). Personal/demographic info: `full_name`, `first_name`, `last_name`, `email` (unique; where status emails go, editable on the form), `phone_number`, `date_of_birth`, `age`, `school`, `major`, `grad_year`, `level_of_study`, `engineering_skill`, `hackathon_experience`, `linkedin_url`, `country`, `tshirt`, `dietary text[]`, `accessibility`, `gender`, `race text[]`, `discord_id` (unique)/`discord_username` (set only by `sync_discord_profile`), `created_at`/`updated_at`.
- `registrations` — keyed by `user_id` → `profiles(id)` (cascade). `status` (check-constrained, default `draft`, see lifecycle below), `editing_locked`, admin-only `notes`/`review_score` (1–5)/`reviewed_by`, lifecycle timestamps (`submitted_at`, `accepted_at`, `rsvp_deadline`, `rsvp_at`, `waitlisted_at` = when staff added them to the on-site waitlist, orders the line), `last_emailed_status` (email queue marker), `responses jsonb` (free-response answers keyed by question id), consent flags (`accuracy_agreement`, `terms_and_conditions`, `code_of_conduct`, `can_photograph`, `share_resume_with_companies`, `mlh_code_of_conduct`, `mlh_data_sharing`, `mlh_communications`), resume fields (`resume_url`, `resume_updated_at`), timestamps.
- `settings` — single row (`id = true`). `applications_close`, enforced by `submit_application()`. Keep it in sync with `APPLICATIONS_CLOSE` in `src/lib/constants.ts`. `capacity integer` (null = not set; check `capacity > 0`), the event capacity for the day-of check-in counter. `last_keep_alive timestamptz`, stamped by `keep_alive()` (when the keep-alive cron last reached the database). Readable by signed-in users, writable by admins (owners).
- `user_roles` — `(user_id, role)` PK plus a unique index on `user_id` (one role per user); `role` is constrained to `'owner'`, `'staff'` or `'judge'` (no row = hacker). Re-running `schema.sql` migrates old `admin` rows to `owner` and deletes `sponsor` rows. Users can read their own row, staff and owners can read all; there are no write policies (writes go through `set_user_role` or the SQL editor).
- `events` — `event_name` (unique), `self_checkin_open`, `checkin_code` (random, embedded in a QR for self check-in). A `Check-in` event (main event check-in) is seeded. Owners have full access; staff can read.
- `attendance` — one row per `(user_id, event_id)` (unique) = "this person attended this event"; `checked_in_by` defaults to `auth.uid()`. Users can read their own rows; staff can read all; owners have full access. Staff check-in writes go through `staff_check_in` and `admit_from_waitlist` (called by the check-in actions in `src/app/staff/checkin/actions.ts`).
- `projects` — `title`, `devpost_url` (unique, the import upsert key), `track`, `table_number integer` (re-running `schema.sql` converts an old text column once, keeping only its digits), `description`, `team`. Written by the judging actions in `src/app/staff/judging/actions.ts` (Judging tab). Owners and staff have full access (`projects_owner_all`, `projects_staff_all`); judges can read only projects assigned to them.
- `judge_assignments` — `(judge_id, project_id)` PK. Written by the judging actions (`assignJudges`, `addJudge`, `removeJudge`) from the Judging tab. Owners and staff have full access (`judge_assignments_owner_all`, `judge_assignments_staff_all`), judges read their own. `set_user_role` deletes a user's assignments when they stop being a judge.
- `judge_scores` — `(judge_id, project_id)` PK, `scores jsonb` keyed by criterion id (no app code yet), `comments`, `updated_at`. Judges read/write only their own sheets for assigned projects; owners full access.
- `mailing_list` — `email` (unique on `lower(email)`), `created_at`. Nothing on the site writes to it anymore (the hero signup was removed); kept for the rows already in it and because `keep_alive()` counts it. RLS: anyone (`anon`/`authenticated`) can insert, only admins can read/modify.
- `pending_decisions` — `user_id` PK → `registrations(user_id)` (cascade), `decision` (`accepted`/`rejected`), `decided_by` → `auth.users` (set null), `decided_at`. Review decisions staff have made that an owner hasn't sent yet: `registrations.status` stays `pending` until `apply_decisions` runs, so the portal can't show a decision before its email goes out. RLS: staff/owners read; hackers and judges see nothing; no write policies (writes only via `set_decisions`/`clear_decisions`/`apply_decisions`).

#### Application lifecycle (`registrations.status`)

| status | meaning | set by |
|---|---|---|
| `draft` | clicked Apply, not submitted ("Started, not submitted") | `ensureRows({ withRegistration: true })` on `/portal/onboarding` (insert guard forces it) |
| `pending` | submitted, awaiting review (always has `submitted_at`; `schema.sql` resets `pending` rows without one, left over from the old `pending` default, to `draft`) | `submit_application()` RPC |
| `accepted` | offered a spot, must RSVP by `rsvp_deadline` | owner's Send decisions (`apply_decisions`) |
| `confirmed` | RSVP'd yes (attending) | `rsvp(true)` RPC (needs a linked Discord identity), staff admitting from the waitlist (`admit_from_waitlist`), or owner |
| `declined` | RSVP'd no, dropped out, RSVP expired, or removed from the on-site waitlist | `rsvp(false)` / `remove_from_waitlist` / owner |
| `waitlist` | on-site waitlist, set by staff on event day (`add_to_waitlist`) | staff (`add_to_waitlist`) |
| `rejected` | rejected | owner's Send decisions (`apply_decisions`) |

`confirmed` means attending, which is what `self_check_in` requires. Accept/reject decisions are queued in `pending_decisions` (`set_decisions`) and only reach `registrations.status` when an owner sends them (`apply_decisions`). Staff/owners queue them on the Applications tab (see "Application review" below); the server actions are in `src/app/staff/applications/actions.ts` (see Email below). Review only accepts/rejects; `waitlist` is the event-day waitlist (`add_to_waitlist`). Status labels and the ordered list live in `src/lib/validation.ts` (`registrationStatuses`, `registrationStatusLabels`).

#### Email (`src/lib/email.ts`)

Sent through Resend's batch HTTP API with `fetch` (no SDK). `statusEmail(status, { firstName, rsvpDeadline? })` holds the templates. Hacker-triggered (application received, RSVP confirm/decline) are sent immediately by `emailOwnStatus` in `src/app/portal/actions.ts`, then marked via the `mark_own_status_emailed` RPC. A failed send is logged and not retried (`sendEmailBatch`'s error is `Resend error {status}: {Resend's JSON message, or the raw body cut to 200 chars}`); `last_emailed_status` stays behind, so a future queue can find it. Decision templates exist for `accepted` (includes the RSVP deadline, an ISO `rsvpDeadline` formatted like the portal's, in ET, when given) and `rejected` (no links); waitlist has no email. Decision emails are sent by the owner-only `sendDecisions` action in `src/app/staff/applications/actions.ts`: it loads the whole `pending_decisions` queue with each applicant's current status, clears (via `clear_decisions`, without emailing, counted as `stale`) queued rows whose applicant is no longer `pending`, skips (leaves queued, counts as `noEmail`) applicants with no profile email, then per batch of up to 100 emails the batch with an RSVP deadline of `rsvpDeadlineFrom(now)` and, only if Resend accepted it, calls `apply_decisions` with exactly those items and that deadline. A failed batch stays queued and stops later batches. If `apply_decisions` returns fewer ids than it was given (status changed after the email went out), the missing ones are logged and counted in `failed`, so `ok` is false. It refuses ("Email is not configured") and changes nothing without `RESEND_API_KEY`/`EMAIL_FROM`. Returns `{ ok, error?, sent, failed, noEmail, stale }`.

Main-event check-in (`staff_check_in`/`staff_undo_check_in`), the on-site waitlist RPCs and `settings.capacity` are used by the server actions in `src/app/staff/checkin/actions.ts`, which the Check-in tab calls (see "Day-of check-in"). Workshop events and QR `self_check_in` exist in the DB but are **not used by the app code yet** (see Roadmap).

Functions (RPCs):
- `user_role(p_uid)` — returns `'owner'`/`'staff'`/`'judge'`, or `'hacker'` when there's no row.
- `is_owner(p_uid)`, `is_staff(p_uid)` (owner or staff), `is_judge(p_uid)` — `security definer` role checks used by RLS.
- `is_admin(p_uid)` — **legacy name for `is_owner`**. Kept because the guards and most RLS policies call it; "admin" in the schema means owner.
- `set_user_role(p_user_id, p_role)` — owner-only. `'hacker'` deletes the row. Refuses to remove the last owner. Any role other than `'judge'` also deletes that user's `judge_assignments`.
- `staff_check_in(p_user_id)` / `staff_undo_check_in(p_user_id)` — staff/owner only, on the seeded `Check-in` event. Check-in requires `status = 'confirmed'`; idempotent.
- `add_to_waitlist(p_user_id)` — staff/owner only (`42501`). On-site waitlist for event day: works for any registration (accepted no-RSVP, draft walk-in, pending, declined, rejected) that has a linked Discord identity and the required consents. Errors, in order (exact text, shown in the UI): "No application or walk-in agreements found", "Link Discord first", "Agreements not accepted", "Already confirmed", "Already on the waitlist". Sets `status = 'waitlist'`, `waitlisted_at = now()` and deletes any `pending_decisions` row. The Discord + consents check lives in `waitlist_eligibility_error(p_user_id)` (returns the error text or null; internal, not executable by `anon`/`authenticated`).
- `admit_from_waitlist(p_user_id)` — staff/owner only. "Not on the waitlist" unless `waitlist`, then re-checks eligibility ("Link Discord first" / "Agreements not accepted"), since a waitlist row can lack them (older rows, SQL edits, consents changed after joining). Sets `confirmed` and inserts the `Check-in` attendance row like `staff_check_in` (`checked_in_by` = caller).
- `remove_from_waitlist(p_user_id)` — staff/owner only. "Not on the waitlist" unless `waitlist`. Sets `declined`, `waitlisted_at = null`.
- `self_check_in(p_code)` — lets an authenticated user check themselves into an event whose `self_checkin_open` is true and whose `checkin_code` matches. Requires `registrations.status = 'confirmed'`. Idempotent. Returns the event name. Attendees have no direct insert access to `attendance`, so this is the only path for them.
- `submit_application()` — `draft` → `pending`, sets `submitted_at`. Checks `settings.applications_close`, the required consents and that a resume is on file (resume is required). Profile field validation is app-side.
- `rsvp(p_attending)` — `accepted` → `confirmed`/`declined` before `rsvp_deadline`; `confirmed` → `declined` any time. Confirming requires an `auth.identities` row with provider `discord`. Returns the new status.
- `sync_discord_profile()` — copies the caller's Discord identity onto their profile. Returns the username or null.
- `mark_own_status_emailed(p_status)` — sets the caller's `last_emailed_status` (only if it matches their current status).
- `set_decisions(p_user_ids uuid[], p_decision text)` — staff/owner only (`42501` otherwise). `p_decision` must be `accepted`/`rejected` ("Unknown decision" otherwise). Upserts `pending_decisions` (`decided_by = auth.uid()`) for applicants whose status is `pending`; others are skipped. Returns how many were queued.
- `clear_decisions(p_user_ids uuid[])` — staff/owner only. Deletes those queued decisions; returns the count.
- `apply_decisions(p_items jsonb, p_rsvp_deadline timestamptz)` — owner only (`42501` "Only owners can send decisions"). `p_items` = `[{"user_id", "decision"}]`, i.e. exactly what was emailed: the decision passed in wins over the queued one. For each registration still `pending`: `status`/`last_emailed_status := decision`, `reviewed_by :=` the queued `decided_by` (null if gone), and for `accepted` also `accepted_at := now()`, `rsvp_deadline := p_rsvp_deadline`. Deletes every item's queue row (applied or skipped). Returns the applied ids.
- `keep_alive()` — `security definer`, callable by `anon`. Writes `settings.last_keep_alive = now()` and returns `count(*)` of `mailing_list` (never the emails). Called twice a day by `.github/workflows/supabase-keepalive.yml` (with retries; fails unless the response is a bare number, and logs the `sb-project-ref` it reached) so the free-tier project doesn't pause. The write is deliberate: a read every 3 days didn't stop the project from pausing.

DB-enforced guards (triggers). These apply only to non-admin callers with a JWT. The SQL editor and service role (`auth.uid()` null) bypass them:
- Non-admins can't change `registrations.status`, `editing_locked`, `notes`, `user_id`, `review_score`, `reviewed_by`, the lifecycle timestamps, `waitlisted_at`, or `last_emailed_status` (raises `42501`). They also can't change `responses` once the row is out of `draft`.
- Registrations inserted by non-admins are forced to `draft`/unlocked with all admin fields null. This forces values rather than raising, so `ensureRows()` keeps working.
- Profile updates raise `42501` when the user's registration has `editing_locked = true`. RLS also blocks owner updates to a locked registration.
- Non-admins can't set `profiles.discord_id`/`discord_username` directly.
- The hacker-facing RPCs above and the staff waitlist RPCs still run with the caller's JWT, so they set the transaction-local GUC `sasehacks.bypass_guard = 'on'` around their own update (checked by `guard_bypassed()`). Use the same pattern for any new hacker- or staff-facing RPC that writes guarded columns.
- `updated_at` is auto-touched on `profiles`, `registrations` and `judge_scores`.
- Staff have **read-only** RLS on `profiles`/`registrations` (including admin notes/scores) and are still "non-admin" for every guard above.

So the app-side checks are not the only line of defense, but don't rely on the DB alone either — keep the server-action checks.

Resumes are required to submit. Upload validation (4 MB, `MAX_RESUME_BYTES`, matching the 4 MB server action body limit in `next.config.ts` and also checked client-side by `ResumeUploader` and `OnboardingForm`; PDF signature check) and storage live in one helper, `saveResume()` in `src/lib/resume.ts`, used by both the onboarding form and `/portal/resume`. They are stored in the private `resumes` Supabase Storage bucket at the fixed path `{user_id}/resume.pdf` (always this exact filename — uploads use `upsert: true` to overwrite). Storage policies only let a user write `.pdf` files under their own `{user_id}/` prefix, and only the resume's owner, staff or owners can read them (staff open resumes while reviewing; judges can't). Hackers download their own resume through a short-lived signed URL rather than a public URL. General images (landing page assets) are served locally from `public/images/`, referenced via `getPublicImageUrl()` in `src/lib/images.ts`.

`ensureRows()` in `src/app/portal/actions.ts` lazily creates a user's `profiles` row on portal visits. The `registrations` row is only created when they start an application (`ensureRows({ withRegistration: true })`, called by `/portal/onboarding` while applications are open), so portal visits, staff and judges don't count as applicants. No registration row = "Not started". `/portal/profile` and `/portal/resume` redirect to `/portal` until a registration exists.

### Hacker portal flow

- The header (`Header.tsx` → `HeaderClient.tsx`) is `fixed` (stays on screen while scrolling; the `<header>` is `pointer-events-none` so its padding doesn't block clicks, the pill and phone menu turn them back on) and shows a "Dashboard" link for any signed-in user (desktop button + mobile menu), to `ROLE_HOME[role]`, so `/portal` for hackers. Its nav links and buttons use the heading font (Jersey 20), and its menu/close/Instagram icons come from `pixelarticons` (`pixelarticons/react`, drawn on a 24 px grid, so keep them at 24 px or multiples to stay crisp). Its home link is the horizontal logo (`public/images/home/logo-horizontal.svg`, alt "SASEHacks"), taller than the pill's row with negative margins so it spills over the pill without changing its height, and moved down 6.2% of its height so the letters (not the whole SVG, whose wolf head and arrow stick out unevenly) are centered in the pill; it's smaller on phones (so Login and the menu fit beside the MLH badge) and at `lg` (1024–1279 px, where the centered nav starts close to it).
- `/portal` always renders for a logged-in user (no redirect home). One main card is driven by `registrations.status`: with no registration row it shows time left and an "Apply" link; a draft (they clicked Apply) shows "Continue application" plus a Profile/Agreements/Resume checklist (`isProfileComplete`/`hasRequiredConsents` in `validation.ts`) (or "Applications are closed"); pending shows submission date and `DECISIONS_BY`; accepted shows `RsvpButtons` (Step 1 Connect Discord, Step 2 confirm/decline); confirmed shows event info plus a drop-out link; waitlist ("You're on the waitlist": stay nearby, staff call names in order once check-in closes)/declined/rejected show a message (no mailing list link; the signup was removed). Edit Profile/Resume cards are hidden while in draft.
- During the event (`walkInsOpen()`), anyone whose status isn't `confirmed` or `waitlist` (including no registration row) gets `WalkInCard` in place of the status card's contents: "At the event? Join the waitlist", Step 1 Connect Discord, Step 2 agreements (first/last name only when the profile lacks one, plus the eight consent checkboxes worded like `ProfileForm`) → `joinWalkIn`, Step 3 "You're ready. Show this screen to a staff member at check-in." `joinWalkIn` (in `src/app/portal/actions.ts`) refuses outside the window ("Walk-ins aren't open"), creates the registration via `ensureRows({ withRegistration: true })` (a `draft` for walk-ins), fills only empty name fields, and saves the consents (parsed by the shared `consentsFromForm` + `registrationFlagsSchema`, like `saveRegistrationFlags`); if the update matches no row (locked registration, or no registration) it returns "Couldn't save your agreements. Ask a staff member for help." It doesn't change the status: staff then add them with `add_to_waitlist` on the Check-in tab. `ConnectDiscordButton` (`src/components/portal/`) is the Discord linking button shared by `RsvpButtons` and `WalkInCard`.
- `/portal/profile` edits the profile + consents (`ProfileForm`), read-only once `editing_locked`. Free-response answers are **not** editable after submitting: `saveResponses` only works in `draft`, and the DB guard blocks non-admin changes to `responses` once status leaves `draft`.
- `/portal/onboarding` is the application form. It's only reachable in `draft` (otherwise it redirects to `/portal`). "Submit Application" saves profile → consents → resume (optional if one is already on file) → free-response answers, then calls `submitApplication()`.

### Owner / staff / judge dashboards

`/staff` (owner + staff): `src/app/staff/layout.tsx` renders `PageShell` (`src/components/PageShell.tsx`) titled "Owner Dashboard" or "Staff Dashboard" by role, with `StaffTabs` (`src/components/staff/StaffTabs.tsx`, client; active tab from `usePathname()`) above the page. `src/app/staff/loading.tsx` is a skeleton rendered inside the layout, so a tab click switches the active tab immediately and shows placeholders until the page's data arrives. Trade-off: React keeps a Suspense fallback up for at least ~300 ms, so a page whose data comes back faster than that still waits for it. Tabs: Applications `/staff/applications`, Check-in `/staff/checkin`, Judging `/staff/judging`, and People `/staff/people` (owner only; the page redirects non-owners to `/staff/applications`). `/staff` itself redirects to `/staff/applications`, so the header's "Dashboard" link lands there. All four tabs are built (see "Application review", "Day-of check-in", "Judging" and "People" below).

### Application review (`/staff/applications`)

`src/app/staff/applications/page.tsx` (server) loads every registration with `status <> 'draft'` embedded with its `profiles(...)` row, plus all `pending_decisions`, and maps them to `ApplicantRow[]` (major/level of study as labels from `validation.ts`). Pure helpers in `src/lib/applications.ts` (unit-tested): `applicantState(row)` (an unsent decision only counts while `status = 'pending'`, giving `accepted_unsent`/`rejected_unsent`), `APPLICANT_FILTERS` (Pending, Accepted · not sent, Rejected · not sent, Accepted, Confirmed, Declined, Rejected, Waitlist, All), `filterApplicants(rows, filter, query)` (query matches name/email/school, case-insensitive) and `unsentCounts(rows)`.
- `ApplicationsTable` (`src/components/staff/`, client): filter (default Pending) + search, columns checkbox/name/school/grad year/submitted (Eastern date via `etDate`, e.g. "Nov 14, 2026")/state/actions. Only `pending` rows have checkboxes; the header checkbox selects the visible ones. Bulk bar "N selected · Accept N · Reject N · Clear" (Clear only deselects). Row actions: Accept/Reject for Pending, Undo (`clearDecisions`) for unsent decisions, none once sent. Reject (single or bulk) asks `window.confirm` naming the applicants. Clicking a name expands the details (email, major, level, grad year, hackathon experience, skill, each `APPLICATION_QUESTIONS` answer, LinkedIn as a link only when it's http(s), and a Resume button that opens a `getResumeUrl` signed link in a new tab).
- `SendDecisionsBar` (client, owners only, hidden when nothing is queued): "**X accepted, Y rejected** not yet sent" + "Send decisions" (`window.confirm`, then `sendDecisions()`; disabled while sending). Shows "Sent N." plus failed / no-email / no-longer-pending counts and any error.

### Day-of check-in (`/staff/checkin`)

Server actions in `src/app/staff/checkin/actions.ts` (staff/owner unless noted): `searchPeople` (up to 25 profiles by name/email/Discord username, with registration and `Check-in` attendance), `checkIn`/`undoCheckIn`, `addToWaitlist`/`admitFromWaitlist`/`removeFromWaitlist` (RPC errors passed through as-is), owner-only `setCapacity`, `listAccepted` (everyone `accepted` or `confirmed` with their check-in time, sorted by name; at most 1000 rows, PostgREST's default limit), and `getCheckinSummary` returning `{ checkedIn, capacity, waitlist, error? }` (`waitlist` ordered by `waitlisted_at`; `error` is the first failed query, logged). `searchPeople`, `listAccepted` and `getCheckinSummary` are reads and don't revalidate. Pure helpers in `src/lib/checkin.ts`: `CheckinPerson`, `checkinState`, `profileSearchFilter` (the PostgREST `.or()` profile search, also used by the People tab) and the `etTime`/`etDateTime`/`etDate` ET formatters (client-safe). Covered by `tests/actions/checkin.test.ts` and `tests/e2e/checkin.spec.ts`.

`src/app/staff/checkin/page.tsx` (server) loads `getCheckinSummary()` and the caller's role. If the summary has an `error`, a red banner above the counter says "Couldn't load all check-in numbers: {error}. Refresh before admitting anyone." Counter: "**checked in** / **capacity** capacity · **n** on waitlist · **spots open** spots open" (spots open = capacity − checked in, never negative); with no capacity only "checked in · on waitlist". Owners also get `CapacityEditor` (number input + Save → `setCapacity`; blank clears it). Sub-views by query string: Search (default) and Waitlist (`?view=waitlist`, link "Waitlist (n)").
- `CheckinSearch` (`src/components/staff/`, client): input debounced 250 ms → `searchPeople` (queries under 2 characters skip the call; only the newest response is shown). Each result shows name, email, Discord username or "Discord not linked", and per `checkinState`: Check in / "Checked in {time}" + Undo / "Waitlist #n" (position in the summary's waitlist, passed in as `waitlistIds`) / Add to waitlist (for `accepted` or `pending` people it first asks `window.confirm`: accepted → "Move {name} to the waitlist? They were accepted but haven't RSVP'd, so they'll lose their RSVP and wait in line like a walk-in.", pending → "Move {name} to the waitlist? Their application hasn't been decided yet, so it will be taken out of review."; other statuses add straight away) / disabled "Link Discord first" / disabled "Agreements not accepted". Below the results, an "Accepted (n) · m checked in" table (loaded by the page with `listAccepted`, Search view only) lists everyone accepted: name + email, Discord, RSVP ("Yes" for `confirmed`, "Not yet" for `accepted`) and the same per-person actions (`PersonActions`, shared with the search results). After any action it re-runs the search (`searchPeople` doesn't revalidate) and calls `router.refresh()` for the counter and the table. Action errors (RPC text) show under that row. Times (check-in, waitlist added) are in Eastern time with " ET" via `etTime`/`etDateTime` in `src/lib/checkin.ts`, so the server render matches the browser.
- `WaitlistTable` (client): the summary's waitlist in order, columns #, name, added time, "Admit & check in" (`admitFromWaitlist`) and a small "Remove" (`window.confirm`, then `removeFromWaitlist`, which marks them declined). Errors show in a row under the person.

### Judging (`/staff/judging`, `/judge`)

Projects come from Devpost's submissions export (Devpost → Manage hackathon → Metrics → Export submissions). `parseDevpostCsv(text)` in `src/lib/devpost.ts` (papaparse) turns it into `ImportedProject[]`: `Project Title` → `title`, `Submission Url` → `devpost_url`, `Project Status` matching /draft/i skipped and counted, plus `Opt-In Prizes` → `track`, `About The Project` → `description`, submitter + `Team Member N First/Last Name` → `team` (stored, not shown). Rows without title/URL are dropped, the first of duplicate URLs kept, and `error` is set when nothing is usable. `rowErrors` counts rows papaparse couldn't read (e.g. an unclosed quote; field-count mismatches are still read and don't count). `MAX_CSV_BYTES` (4 MB) and its message `CSV_TOO_LARGE` ("CSV is too large (4 MB max)") live here too, shared by the action and `ProjectImport`. Column names come from the old importer, not a fresh export. In `src/lib/judging.ts`: `planAssignments({ projectIds, judgeIds, existing, perProject? })` (default 3 judges per project, capped at the judge count; least-loaded judge first, ties by `judgeIds` order; only returns new rows, never reshuffles existing ones; existing rows for non-judges are ignored) and `nextTableNumbers(currentMax, count)`.

Server actions in `src/app/staff/judging/actions.ts` (staff/owner; each mutation revalidates `/staff/judging` and `/judge`): `importDevpostCsv` (form field `file`, 4 MB max, the server action body limit; existing projects by `devpost_url` get title/track/description/team updated but never `table_number`; new ones get `nextTableNumbers(max, n)` in CSV order; returns `created`/`updated`/`skippedDrafts`/`rowErrors`), `assignJudges` (judges = `user_roles.role = 'judge'`; projects by table number, nulls last, then `created_at`; inserts only `planAssignments` output, so existing rows never move; returns `added` and `minPerJudge`/`maxPerJudge`, each current judge's total after the run), `addJudge` (refuses non-judges: "That person isn't a judge"; RLS doesn't check), `removeJudge`, `setTableNumber` (positive integer or null) and `deleteProject`. Covered by `tests/actions/judging.test.ts`.

`src/app/staff/judging/page.tsx` (server) loads projects (by table number, nulls last), all `judge_assignments`, the judges (`user_roles`) and their `profiles` names, and renders:
- `ProjectImport` (`src/components/staff/`, client): the export hint, a file input ("Devpost CSV") and "Import CSV" → "Imported N new, M updated, K drafts skipped." plus " K rows couldn't be read." when `rowErrors` > 0. Files over `MAX_CSV_BYTES` are refused before the call (same message as the action); a thrown action error shows "Import failed: {message}".
- `ProjectsTable` (client): "Assign judges" → "Added N assignments. Each judge has {min}–{max} projects." (just the number when equal); with no judges, the hint "No judges yet. Give people the Judge role in People (owners)." Rows: table number (inline number input, saves on blur/Enter; blank clears; rows sharing a number are highlighted with "Duplicate table"), title, "Devpost" link (new tab, http(s) only), judge chips with × (`removeJudge`; leftover assignments of people who are no longer judges show "(not a judge)"), a "+ judge" select of judges not on the project (`addJudge`), and Delete (`window.confirm`). Moving a judge = remove + add. Errors show in a row under the project.

`/judge` (judge + owner; the layout checks the role): `PageShell` "Judge Dashboard" with the caller's own assignments (`judge_assignments` for `judge_id = user.id`, embedded `projects`), so owners see only projects they're assigned to. Table: table number, title, "Open on Devpost" (new tab), sorted by table number; empty state "No projects assigned yet." No scoring yet. E2E: `tests/e2e/judging.spec.ts` (fixture `tests/fixtures/devpost-submissions.csv`). For trying the flow by hand, `tests/fixtures/mock-devpost-submissions.csv` is a bigger made-up export (18 projects, 2 of them drafts); no test uses it.

### People (`/staff/people`, owners)

`src/app/staff/people/page.tsx` (server) redirects non-owners to `/staff/applications`, then renders `RoleManager` with `listRoleHolders()`. Server actions in `src/app/staff/people/actions.ts`, all owner-only (`requireRole(OWNER_ROLES)`), with `PersonWithRole = { userId, name, email, role }`: `searchProfilesWithRoles(query)` (up to 25 profiles via `profileSearchFilter`, with their role, `hacker` for no row; a read, no revalidate), `listRoleHolders()` (everyone with a `user_roles` row, owner → staff → judge, then name; `[]` for non-owners) and `setRole(userId, role)` (`set_user_role`; its errors pass through, e.g. "Can't remove the last owner"; revalidates `/staff/people`). Covered by `tests/actions/people.test.ts`.
- `RoleManager` (`src/components/staff/`, client): "People must sign in once before they appear here.", the "Current roles" table (name, email, role `<select>`), then a debounced (250 ms) search whose results use the same row format ("Search results"). Changing a select calls `setRole`; on error the select reverts and the message shows under it; on success it re-runs the search and `router.refresh()`es the holders. E2E: `tests/e2e/people.spec.ts`.

### Server actions pattern

Mutations live in colocated `actions.ts` files (`src/app/portal/actions.ts`, `src/app/portal/resume/actions.ts`, `src/app/staff/applications/actions.ts`, `src/app/staff/checkin/actions.ts`, `src/app/staff/judging/actions.ts`, `src/app/staff/people/actions.ts`) marked `"use server"` (these files may only export async functions and types). Each action independently re-fetches the authenticated user via `createSupabaseServerClient()` (staff actions do it through `requireRole(STAFF_ROLES)` / `requireRole(OWNER_ROLES)`) and re-checks authorization — there is no shared middleware-level guard for mutations. Actions return `{ ok: boolean, error?: string, ... }` rather than throwing, and call `revalidatePath(...)` on the affected route(s) after a successful mutation instead of relying on client-side refresh.

Two Supabase client constructors exist and are not interchangeable:
- `src/lib/supabase/server.ts` (`createSupabaseServerClient`) — for server components/actions, cookie-based, async.
- `src/lib/supabase/client.ts` (`createSupabaseBrowserClient`) — for client components (`"use client"`).

### Validation

`src/lib/validation.ts` is the single source of truth for profile/registration form shape: Zod schemas (`profileSchema`, `registrationFlagsSchema`, `responsesSchema`) plus the option lists + human-readable label maps (t-shirt sizes, dietary, gender, race, major, level of study, etc.) that the forms rely on. When adding a new profile field, it typically needs to be threaded through: the schema in `validation.ts`, the form component in `src/components/forms/`, and the `upsertProfile` field mapping in `src/app/portal/actions.ts`.

Form selects start blank when the answer isn't known (only `email` is prefilled, from the auth email): the page components pass `ProfileFormDefaults` (enum fields may be `""`), so a required select fails validation until the applicant picks something. Don't add guessed defaults back.

**Free-response questions are different and much cheaper to change:** edit only the `APPLICATION_QUESTIONS` array (`id`, `label`, `placeholder?`, `required`, `maxLength`). Answers go in `registrations.responses` keyed by `id`. The onboarding form and `responsesSchema` loop over the array, so no schema/action changes are needed. Removing a question hides old answers but keeps them (`saveResponses` merges). Never reuse an old `id` for a different question.

### Landing page sections

`src/app/page.tsx` renders only `HeroSection` (the arcade room). Each cabinet has its own page, `src/app/{about,tracks,schedule,sponsors,team,faq}/page.tsx`, built from the section's `XContent` (`src/components/sections/`) inside `ScreenPage` (`src/components/arcade/ScreenPage.tsx`: "Back to arcade" button, marquee `h1`, the content on a `.crt` screen, `.screen-enter` fade-in). Meet the Team is `/team` (the phone art's cabinet and the phone menu's Team link); the desktop art has no Team cabinet, so from `lg` up `/about` also shows the team below About (`<section id="team">`, `hidden lg:block`), and the desktop nav has no Team link (`mobileOnly` in `HeaderClient`). `/faq` fetches the FAQ sheet (revalidate 600s). Cabinet ids, labels and pages are in `src/lib/screens.ts` (`MACHINE_IDS`, `MACHINES`, `isMachineId`, `screenHref`), safe for middleware and client code. The scrolling section versions below the hero were dropped; their default `XSection` exports and `ArcadeSection` still exist but aren't rendered, and `PartnersSections.tsx` isn't either. Each section is intentionally kept in its own file so multiple people can work on different sections without merge conflicts — follow that convention when touching the landing page rather than inlining sections back into `page.tsx`.

There's no site footer. The base `html, body` background (`--background` in `globals.css`) is the arcade navy, so overscroll never shows white; each page still paints its own background.

Theme ("arcade"): the official palette comes from the machine-room and cabinet-logo art and lives as Tailwind tokens in `src/app/globals.css` (`bg-arcade-bg` #000040, `arcade-indigo`, `arcade-indigo-deep`, `arcade-violet`, `arcade-electric`, `arcade-mint`, `arcade-pink`, `arcade-yellow`), along with the `.crt` screen effect, the cabinet glow, and a cabinet page's fade-in (`.screen-enter`). Use these for anything new. Shapes: buttons and button-like links are pills (`rounded-full`, like the header), panels and cards `rounded-2xl`, photos and logo tiles `rounded-xl`. No small all-caps labels in the body font; all caps is only the pixel-font headings, nav and buttons. Fonts: Jersey 20 (`--font-heading`) and Inconsolata (`--font-body`). Keep the arcade flavor visual: no fake game UI (coins, scores, credits); anything that looks clickable must work.

- Each section file exports an `XContent` (the content, what its cabinet's page shows) and a default `XSection` that wraps it in `ArcadeSection` (`src/components/sections/ArcadeSection.tsx`: a `<section id>` + marquee heading; currently unused).
- `HeroSection` (server): has a visually hidden `h1` ("SASEHacks: dates, venue, city"), the home page's only heading, since the logo and art are images. Exactly one screen tall (`h-dvh`, at least 560 px) so everything shows without scrolling. Below `lg` (1024 px, the same width where the header switches to its menu, so the Team cabinet and the menu's Team link always go together): the horizontal logo (`public/images/home/logo-horizontal.svg`, from `horizontal_logo.svg` in the repo root, `min(340px, 85vw)` wide; the hero's `pt-28` keeps it below the MLH badge hanging from the header), dates/venue, then an "Apply now" link to `/portal` while applications are open (`LOGIN_ENABLED && registrationsOpen()`, decided in `page.tsx`; nothing there otherwise, no email signup), then `MachineRoom`, which takes the leftover height (a `container-type: size` box; `sceneLayout()` in `machines.ts` sizes the art as wide as fits while the scene's `keepRows` band stays visible, centered when it all fits; the hero's `overflow-hidden` clips the rest). `DESKTOP_SCENE.keepRows` crops empty wall above the title (it goes behind the header) and some floor, so the art fills more of a wide screen. The hero also passes `sceneLayout()` the MLH badge's box (`avoid`: `MLH_BADGE_RIGHT`/`MLH_BADGE_HEIGHT`); when the badge would cover the art's title (`DESKTOP_SCENE.title`), the art shrinks/moves so the title starts below it. Attached to the nav pill, the badge covers the title at every desktop width, so the art's top always sits just under the badge (chosen over letting the badge overlap the title). From `lg` up the desktop art already has the title, dates/venue and an "Apply now" sign drawn in, so the logo/dates/Apply link are hidden and only `MachineRoom` shows (its space starts `lg:pt-[4.5rem]` down, right under the nav bar).
- `MachineRoom` (`src/components/arcade/`, client): one component that draws two scenes from `machines.ts`, `MOBILE_SCENE` below `lg` and `DESKTOP_SCENE` from `lg` up (hidden one is `display: none`; its lazy images never load). Both scenes' art is preloaded at high priority with `preload()` from `react-dom`, each limited by `media` to its own widths (React sends these as HTTP `Link` headers), so only the visible scene's art loads, early; the `<img>`s stay `loading="lazy"` so the hidden one never loads. Each scene is an image with one link per cabinet (`aria-label="Open About"` etc., `href` = the cabinet's page, so new tabs and no-JS visitors work), each sized to its cabinet's bounding box and clipped to its outline, followed by that cabinet's cutout (cut from the art along its real edges, placed exactly over it). Hover/focus lights the cutout up with a mint/pink glow, so the highlight follows the drawing. The cutouts are the artist's layers, always drawn, so a lit-up cabinet stays behind whatever is in front of it (`.cabinet-layer` only adds the filter on hover). Each link + cutout pair is in `MACHINES` order (so Tab goes left to right) in its own layer whose `z-index` is the cabinet's depth (`scene.cabinets` is back to front), so the cabinet in front wins clicks where they overlap; the Apply sign is on top. Both scenes are generated from the artist's layered PNGs by `scripts/arcade-assets.py desktop|mobile` (numpy, Pillow, scikit-image; sources `Desktop ver/`, `mobile ver/` + `machines_home.PNG`), which writes the images and prints each cabinet's cutout box and click outline (the layer's silhouette, simplified) to paste into the scene in `machines.ts`. Re-run it if the art changes.
  - `MOBILE_SCENE`: `machines.webp` (`machines_home.PNG` minus 100 px top and the empty bottom) with six cabinets, including Meet the Team; About's and FAQ's layers include the characters playing at them, and Sponsors is in front of About. Cutouts in `public/images/home/cabinets/<id>.webp`.
  - `DESKTOP_SCENE`: `public/images/home/desktop/room.webp` (title, dates/venue, five cabinets: no Meet the Team, which is on the About page there), cabinets back to front: Schedule, Sponsors, Tracks with the character, FAQ, About. The "Apply now" sign (with its posts) is a separate layer, erased from `room.webp`, shown only while applications are open (`applyOpen` prop) as a link to `/portal` (`aria-label="Apply now"`). 
  - Each cabinet in `machines.ts` also has `screen`, its screen's rectangle in the art (measured by hand from the layers, not printed by the script; re-measure if the art changes). A plain click (modified clicks just follow the link) zooms into that screen: `zoomTransform()` scales the visible scene's box around the screen's center until the screen covers the window and moves it to the window's center (700 ms), a fixed `bg-arcade-bg` overlay fades in over the last 250 ms, then `router.push` opens the page (all pages are prefetched on mount). The header's nav links (`HeaderClient`) link to the pages; on `/` a plain click calls `requestZoom(id)` (`src/components/arcade/screenEvents.ts`, a window event MachineRoom listens for) so it zooms first. "Back to arcade" (`BackToArcade`) stores the cabinet in `sessionStorage` (`ZOOM_OUT_KEY`); MachineRoom reads it on mount, starts zoomed in with the overlay up, and zooms out. The browser's Back just shows the room. With `prefers-reduced-motion` there's no zoom. Covered by `tests/e2e/landing.spec.ts` (desktop viewport, so the desktop scene and its Apply sign) and `tests/unit/screens.test.ts`; `flags-off.spec.ts` checks the closed state has neither Apply nor an email signup.
- MLH trust badge: `MlhTrustBadge` (`src/components/`, MLH's 2027 embed: their link and S3 image, their width `clamp(60px, 10vw, 100px)`). Rendered by `HeaderClient` on `/` only (via `usePathname`), inside the nav pill at its left padding and hanging from the top of the page (`-top-[18px]`), so it stays with the header (MLH's embed is fixed at the top right; moved on purpose). It stays while the phone menu is open: the menu (`relative z-20`) is drawn over the part of the badge that hangs below the pill. The logo link then starts `MLH_LOGO_OFFSET` further right; the nav is absolutely centered in the pill on every page.
- `src/app/not-found.tsx`: the 404 page, in the arcade look with "Back to arcade".
- Site icons (the gator-with-controller art) are Next's file conventions in `src/app/`: `favicon.ico` (16/32/48), `icon.png` (512) and `apple-icon.png` (180), all made from `favicon_source.png` in the repo root.
- `FaqList` can be on the page twice (section + FAQ screen), so its ids come from `useId()`.

### FAQ via Google Sheets

`src/lib/faq.ts` fetches the FAQ Google Sheet's public CSV export (`/export?format=csv`, first tab, no API key; the sheet must be shared as "Anyone with the link can view") and `parseFaqCsv` (papaparse) turns it into `{ id, question, answer, order }`. Columns are found by header name (`Question(s)`, `Answer`; `Category` and anything else is ignored). A row with a question starts an item; a row with only an answer continues the previous item, and an answer spread over several rows is shown as a "• " list; a blank row ends the current item; questions without an answer are skipped; a row whose question is `Hidden` stops parsing, so drafts can sit below it. Answers may contain `[text](url)` links (`FaqList` renders them). `src/app/faq/page.tsx` fetches it server-side (revalidate 600s) and renders `FaqContent`, which always adds a last question, "Is there a code of conduct?", linking the MLH Code of Conduct (`MLH_CODE_OF_CONDUCT_URL`; skipped when the sheet already has a code-of-conduct question, and shown even if the sheet fails to load; the site has no footer, so this is where visitors find it); it's also exposed via `src/app/api/faq/route.ts` (excluded from the auth-refresh middleware matcher). Failures are swallowed (returns `[]` with a console error), so a missing/private sheet degrades gracefully rather than breaking the page. Covered by `tests/unit/faq.test.ts`.

### Feature flags & event constants

All in `src/lib/constants.ts`:
- `REGISTRATIONS_ENABLED` / `LOGIN_ENABLED`: master switches (`LOGIN_ENABLED` off also blocks `/login` and the dashboards in middleware, see "Auth & session refresh") read from `NEXT_PUBLIC_REGISTRATIONS_ENABLED` / `NEXT_PUBLIC_LOGIN_ENABLED` (true only when the value is exactly `"true"`). Toggle them per environment, not in code.
- `registrationsOpen()` = `REGISTRATIONS_ENABLED && now < APPLICATIONS_CLOSE`. It's a function, not a constant, so the deadline takes effect without a redeploy. The DB enforces the deadline separately via `settings.applications_close`.
- `APPLICATIONS_CLOSE`, `DECISIONS_BY`, `RSVP_WINDOW_DAYS` (7), `EVENT_START`/`EVENT_END` are **placeholders** to confirm with organizers.
- `rsvpDeadlineFrom(sentAt)` = `sentAt + RSVP_WINDOW_DAYS` days (the RSVP deadline for a decision sent then).
- `walkInsOpen(now?)` = `EVENT_START <= now <= EVENT_END` (inclusive; not gated on `REGISTRATIONS_ENABLED`): when walk-ins can join the on-site waitlist.
- Event info (dates, venue, city, `SITE_URL`) is also here. There's no Discord invite or Devpost link yet (the new Discord server and Devpost page aren't made); add them here when they exist.

## Roadmap / WIP

Planned modules that do not exist yet. Treat these as intended direction, not implemented features — check the code before assuming any of this is built. What's already built is described in the sections above.

### Hacker dashboard (extends `/portal`)

- Event schedule in a calendar-style view
- Open ideas (not yet decided):
  - Check-in status
  - Event-day info: venue, wifi, parking, hacker guide, Discord/Devpost links (once they exist)
  - Team management (create/join team, list teammates)
  - Announcements feed
  - QR self check-in for workshops/events (backend ready: `self_check_in(p_code)` RPC + `events.checkin_code`)
  - Show the hacker their own check-ins (`attendance` is readable by its owner)
  - Project submission status / link to Devpost

### Judging

- To build: rubric scoring on `/judge` (`judge_scores`), owner results.
- **Open question / WIP:** the rubric. (Distribution is decided and built: 3 judges per project, balanced, via "Assign judges", with manual add/remove.)

### Staff dashboard

- To build (format still being decided): stats, workshop events + open/close QR self check-in via `events`, a full list of all hackers for staff, run-of-show schedule (internal staff timeline).
