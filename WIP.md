# Work in Progress: Applications, Acceptance & Dashboards

Branch: `dev`. Design docs: `docs/superpowers/specs/2026-10-29-applications-acceptance-design.md` and `docs/superpowers/specs/2026-11-12-staff-judge-dashboards-design.md`.
Architecture notes are in `CLAUDE.md`. This file tracks what's left before launch.

## Status

The code is built and `npm run lint` / `npx tsc --noEmit` pass. An automated test suite covers most of the checklist below (see "Testing" in `CLAUDE.md`). The whole suite (unit, DB/action and Playwright) passes locally against local Supabase in Docker; it still needs its first green run in CI.

## 0. Get the test suite green
- [ ] Push this branch and open a PR to `dev` so the `Tests` workflow runs; fix whatever the first `integration` run turns up
  - [x] The two onboarding e2e tests (blank submit, full application) failed on `dev` too: the free-response textarea's native `required` blocked submit (the form is now `noValidate`), and the test filled the wrong textarea and checkbox
- [ ] GitHub → Settings → Branches: require the `static` and `integration` checks on `main` (and `dev` if wanted)
- [ ] Optional, for running DB/E2E tests locally: install Docker Desktop or OrbStack, then `npm run db:start`
- [ ] Confirm the hosted project's Postgres major version and set `[db] major_version` in `supabase/config.toml` to match (CLI default is 17)

## 1. Set up a test environment
- [ ] Supabase keeps pausing: restore the project in the dashboard, then re-run `supabase/schema.sql` there (adds `settings.last_keep_alive`; `keep_alive()` now writes it). Then run "Supabase keep-alive" by hand (Actions → Run workflow) and check the log's `project ref` matches the project in `.env`. To check it's working, `select last_keep_alive from settings` should be under ~12 hours old.
- [ ] Use a separate Supabase project for testing (recommended), or the real one before launch
- [ ] Run `supabase/schema.sql` in the SQL editor
  - Re-run the updated file in every hosted project (test and production) before launch: the staff/owner/judge dashboards add `pending_decisions` and the decision RPCs, staff resume read, `registrations.waitlisted_at`, `settings.capacity`, the waitlist RPCs, staff access to `projects`/`judge_assignments`, integer `projects.table_number`, and `set_user_role` dropping judge assignments
  - Optionally run the commented "one-time cleanup" at the bottom to delete empty drafts created by plain portal visits before this change
  - Re-running it also drops the old shipping-address columns (`address_line1/2`, `city`, `state`, `zip_code`) from `profiles`
  - It also resets never-submitted `pending` rows (`submitted_at` null, from the old `pending` default) to `draft`
- [ ] Make yourself owner (role snippet at the bottom of `schema.sql`; the People tab can only be used by an owner, so the first one needs SQL). After that, give other roles on `/staff/people`. If you were already `admin`, re-running the schema migrates you to `owner`
- [ ] Supabase Auth → Providers: enable **Discord**. Create an app at discord.com/developers and use the redirect `https://<project>.supabase.co/auth/v1/callback`
- [ ] Supabase Auth: enable **manual identity linking** (needed for "Connect Discord")
- [ ] Supabase Auth → URL config: add `http://localhost:3000` and the dev/preview URLs to the redirect allow list
- [x] Login/registration switches are env vars now (`NEXT_PUBLIC_LOGIN_ENABLED`, `NEXT_PUBLIC_REGISTRATIONS_ENABLED`). Both are set to `true` in local `.env`.
- [ ] Vercel: set both to `true` for **Preview** (dev branch) and leave them unset/`false` for **Production**. Redeploy after changing them.
- [ ] FAQ moved from a Google Doc to a Google Sheet: in Vercel (Preview and Production) replace `GOOGLE_FAQ_DOC_ID` with `GOOGLE_FAQ_SHEET_ID` = `1rhrh3bVm7JoUVPPwf7mC1gfOzn0B6Sz0Nn56PIHs7fk` (already set in local `.env`), then redeploy. The sheet must stay "Anyone with the link can view".
- [ ] FAQ sheet: "How does judging work?" still says "WAITING ON MORE DETAILS" and shows on the site as is. Fill it in, or move the row below a `Hidden` row until it's ready.
- [ ] FAQ sheet: write lists with the Oxford comma ("a, b, and c") to match the site's copy (the sheet isn't in the repo, so this can't be checked in code).

## 2. Test checklist
**Covered by the automated suite** (tick once CI is green): every DB guard (`status`, `review_score`, `discord_id`, `responses` after submit, locked profile, staff as non-admin), RLS for every table and role, resume storage policies, every RPC (`submit_application` deadline/consents/resume, `rsvp` Discord/deadline/statuses, `set_user_role`, check-in, decisions, waitlist), all portal and staff server actions (review/Send decisions with mocked Resend, check-in, judging, people, `joinWalkIn`), and in the browser: the Applications, Check-in (including the accepted table under the search), Judging and People tabs, the judge's project list, magic-link login → Dashboard → Apply card, login with no `?next=` landing on each role's dashboard (`/auth/callback`), blank-form errors, full application with resume upload, "Continue application" checklist, status cards, RSVP with Discord linked → confirm → drop out, overdue RSVP, locked profile, role-based routing and Dashboard links, flags-off state, signed-out redirects.
- [ ] All of the above green in CI

**Still manual** (can't be automated against the local stack):
- [ ] Real Discord OAuth: Discord-login user can confirm straight away and `discord_username` is set; email user can "Connect Discord" (needs manual identity linking enabled in the hosted project)
- [ ] Log in as an owner/staff and a judge from the header's Login link: you should land on `/staff/applications` / `/judge`, not `/portal`
- [ ] Magic-link login works through Resend SMTP, and the "application received" / RSVP emails arrive from Resend
- [ ] Account created before the schema update → portal shows Apply, not "Application received" (depends on hosted data)
- [ ] Vercel Preview and Production flag values behave as expected
- [ ] Walk-in card: view it in a browser once with `EVENT_START`/`EVENT_END` temporarily moved to include now (it never renders outside the event dates, so no e2e test sees it); connect Discord, accept agreements, then add the person from the Check-in tab
- [ ] Verify the Devpost CSV column names (`Project Title`, `Submission Url`, `Project Status`, `Opt-In Prizes`, `About The Project`, submitter/team member names) against a real Devpost export; the parser and the fixture use the old importer's names
- [ ] Decision emails through real Resend: queue a few accept/reject decisions, press "Send decisions", check the emails and the RSVP deadline in them

## 3. Decisions still needed from organizers
- [x] **How application review/acceptance should work** (the old `/admin` was removed to be redone; it's in git history at `fa3e197`). Decided and built: staff/owners queue accept/reject on `/staff/applications`, owners send them with "Send decisions". The Resend 100/day limit is still a setup question (section 4)
- [x] **How to format the owner, staff and judge dashboards.** Decided and built: `/staff` has tabs Applications, Check-in, Judging and People (owners); `/judge` lists the judge's assigned projects (no scoring yet). Stats, workshop QR check-in and run-of-show are still open (see Roadmap in `CLAUDE.md`)
- [x] **How to distribute projects to judges**: 3 judges per project, balanced by "Assign judges" on the Judging tab, with manual add/remove per project
- [ ] Judging rubric criteria
- [ ] `APPLICATIONS_CLOSE` (and the same value in `public.settings.applications_close`)
- [ ] `DECISIONS_BY`, `RSVP_WINDOW_DAYS` (7 days) and `EVENT_START`/`EVENT_END` (walk-in window); all placeholders in `src/lib/constants.ts`
- [ ] Event capacity: set it before the event (owners, Check-in tab; stored in `public.settings.capacity`)
- [ ] Sending domain: `sasehacks.com` vs `ufsasehacks.com` (`DOMAIN` in constants is used for email links)
- [ ] Final wording of the free-response question(s) (`APPLICATION_QUESTIONS` in `src/lib/validation.ts`)
- [ ] Email copy review (`src/lib/email.ts`), including the draft accepted/rejected decision emails

## 4. Email / Resend setup
- [ ] Add and verify the sending domain in Resend (SPF, DKIM, DMARC records at the registrar)
- [ ] Set `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` in `.env.local` and Vercel
- [ ] Supabase Auth → SMTP: `smtp.resend.com`, port 465, user `resend`, password = API key
- [ ] Plan the decision-day sends: the free plan allows 100/day, which includes magic-link emails. Either upgrade to Pro ($20/mo) for decision weeks or spread sends over several days

## 5. Launch
- [ ] Merge `dev` → `main`
- [ ] Set `NEXT_PUBLIC_LOGIN_ENABLED` and `NEXT_PUBLIC_REGISTRATIONS_ENABLED` to `true` in Vercel **Production**, then redeploy (no code change)
- [ ] Production Supabase: run `schema.sql`, set up providers, SMTP and redirect URLs

## Known gaps / follow-ups

- Staff tab switches take ~0.5–0.9 s on localhost against hosted Supabase: ~4 sequential round trips (middleware `getUser`, page `getUser`, `user_role` RPC, queries) at ~150 ms each from a laptop. On Vercel, set the function region to the Supabase project's region so each trip is a few ms. If it's still slow there, run the role lookup in parallel with the page queries (RLS already guards the data), or switch to `getClaims()` (local JWT check, needs the project's asymmetric signing keys).
Found while writing the tests (not fixed; the tests check what the DB ends up with rather than locking these in):
- `submit_application()` only checks `resume_url is not null`, and hackers can write `resume_url` directly through the API. Someone could submit without uploading a resume. Fix: guard `resume_url` (only `saveResume`'s path) or check `storage.objects` in the RPC.
- Resumes are limited to 4 MB (was 10 MB): uploads go through server actions, whose body limit is now 4 MB (`next.config.ts`; Vercel caps bodies at ~4.5 MB, and the default 1 MB limit meant larger resumes never reached the server). `MAX_RESUME_BYTES` in `src/lib/resume.ts` is checked by `saveResume`, `ResumeUploader` and the onboarding form. Uploading straight to Storage from the browser would allow bigger files if needed.
- `saveRegistrationFlags` returns `ok: true` when nothing was saved (locked or missing registration: RLS matches 0 rows silently). Same pattern in `saveResume`'s registration update.
- `saveResume` uploads before updating the registration, so a hacker whose editing is locked can still overwrite their resume file.
- `user_role()` / `is_*()` are executable by anyone (including anon), so a caller who knows a user's UUID can learn their role. Low risk; revoke from `anon` if it matters.
- No "Save draft" button. Applicants fill out the form in one go. Adding one needs a looser validation schema.
- No RSVP expiry right now. Hacker-triggered emails that fail aren't retried.
- Decisions DB is in: `pending_decisions` table, `set_decisions`/`clear_decisions`/`apply_decisions` RPCs, and staff can read resumes (`resumes_staff_read`). The actions and the review UI that use them are in (below).
- Check-in & waitlist DB is in: `registrations.waitlisted_at`, `settings.capacity`, and `add_to_waitlist`/`admit_from_waitlist`/`remove_from_waitlist` RPCs. The check-in actions and the Check-in tab that use them are in (below).
- Check-in actions are in: `src/app/staff/checkin/actions.ts` has `searchPeople` (up to 25 profiles by name/email/Discord username, with registration and `Check-in` attendance), `checkIn`/`undoCheckIn`, `addToWaitlist`/`admitFromWaitlist`/`removeFromWaitlist` (RPC errors passed through as-is), owner-only `setCapacity`, and `getCheckinSummary` (check-in count, capacity, waitlist by time added; for the page, so it doesn't revalidate; returns `error` with the first failed query and logs each failure, so the Check-in tab shows it instead of trusting a 0 count). Helpers (`checkinState`, `profileSearchFilter`) in `src/lib/checkin.ts`. The Check-in tab calls them (below).
  - The search strips `,()%*\"` but not `_`, so an underscore in a query matches any single character.
- Application review actions are in: `src/app/staff/applications/actions.ts` has `setDecisions`/`clearDecisions`/`getResumeUrl` (staff/owner) and the owner-only `sendDecisions` (emails each queued decision in batches of 100, then applies the batch with `apply_decisions`; a failed batch stays queued and stops the run; applicants with no profile email stay queued; queued decisions for applicants no longer `pending` are cleared without emailing and reported as `stale`). The Applications tab calls them (below).
  - Two owners pressing "Send decisions" at the same moment can email the same batch twice: the button is disabled while sending, but there's no server-side lock.
  - If `apply_decisions` fails after Resend accepted a batch, those emails went out but the decisions stay queued, so the next Send would email them again. The action reports it ("Emails were sent but the decisions weren't saved") and logs it; nothing retries or dedupes.
  - `sendDecisions` loads the queue with one PostgREST select, which returns at most 1000 rows by default; anything past that waits for the next Send.
- Staff dashboard shell is in: `/staff` redirects to `/staff/applications`, with tabs Applications / Check-in / Judging / People (owner only). All four are built (below). `requireRole()` in `src/lib/session.ts` is the role check for the staff actions.
- Applications tab is in: `/staff/applications` lists submitted applications (filter, search, expandable details, resume link), per-row and bulk Accept/Reject/Undo, and for owners the Send decisions bar. Helpers in `src/lib/applications.ts`.
  - The page loads `registrations` and `pending_decisions` with plain PostgREST selects, so like `sendDecisions` it sees at most 1000 rows each (Supabase's default max rows). Fine at the expected scale; page through them if applications go past that.
- Check-in tab is in: `/staff/checkin` has the counter (checked in / capacity · on waitlist · spots open, with a warning banner when `getCheckinSummary` reports an error), owner-only capacity editor, debounced search with Check in / Undo / Add to waitlist per person (Add to waitlist asks `window.confirm` first for `accepted` people, who lose their RSVP, and `pending` ones, who leave review), and the Waitlist view (`?view=waitlist`) with Admit & check in and Remove. Components `CheckinSearch`, `WaitlistTable`, `CapacityEditor` in `src/components/staff/`. Check-in and waitlist times are shown in Eastern time (" ET"). E2E: `tests/e2e/checkin.spec.ts`.
  - The waitlist count and "Waitlist #n" count every `waitlist` row, including ones left from before the on-site meaning (no `waitlisted_at`, sorted last). Clear old `waitlist` rows before event day if any exist.
  - Capacity is a soft number: nothing stops staff admitting past it.
- Portal walk-in card is in: during the event window (`walkInsOpen()`), anyone not `confirmed`/`waitlist` sees "At the event? Join the waitlist" (connect Discord, accept agreements via `joinWalkIn`, then show the screen to staff). The waitlist status card now explains the on-site waitlist. `joinWalkIn` is covered by action tests; e2e servers run outside the event window, so the card itself has no browser test.
  - `joinWalkIn` checks that the consent update saved a row: a locked registration (RLS matches 0 rows) or a failed `ensureRows` insert returns "Couldn't save your agreements. Ask a staff member for help."
- Judging DB is in: staff have full access to `projects`/`judge_assignments`, `projects.table_number` is an integer (re-running `schema.sql` converts old text values, keeping only digits; non-numeric values become null), and `set_user_role` drops a user's judge assignments when they stop being a judge. The Judging tab uses them (below).
- Judging helpers are in: `parseDevpostCsv` (`src/lib/devpost.ts`, re-adds `papaparse`), `planAssignments` and `nextTableNumbers` (`src/lib/judging.ts`), unit-tested. The actions and the Judging tab use them (below).
  - `planAssignments` ignores existing rows for people who are no longer judges (they don't fill a slot or count toward load) and leaves them in place. Changing a role with hand SQL on `user_roles` doesn't run `set_user_role`'s cleanup, so such rows can exist; delete them by hand if they shouldn't show up anywhere.
- Judging actions are in: `src/app/staff/judging/actions.ts` has `importDevpostCsv` (upsert by `devpost_url`, never touches `table_number`; new projects numbered after the max in CSV order), `assignJudges` (fills every project to 3 judges, only adding rows), `addJudge` (refuses non-judges), `removeJudge`, `setTableNumber` and `deleteProject`, all staff/owner. Action tests in `tests/actions/judging.test.ts`. The Judging tab calls them (below).
  - `importDevpostCsv` and `assignJudges` load `projects`/`judge_assignments` with plain PostgREST selects (at most 1000 rows each by default). Fine at hackathon scale.
  - Two imports at the same moment could both number new projects from the same max (duplicate table numbers, which the tab flags) or hit the `devpost_url` unique error on insert.
- Judging tab and judge page are in: `/staff/judging` has the Devpost CSV import (`ProjectImport`) and the projects table (`ProjectsTable`: inline table numbers with duplicates flagged, judge chips with ×, "+ judge" select, Delete, and "Assign judges"). `/judge` lists the signed-in user's assigned projects by table number with "Open on Devpost" links. E2E: `tests/e2e/judging.spec.ts` with `tests/fixtures/devpost-submissions.csv`.
  - `tests/fixtures/mock-devpost-submissions.csv` is a bigger fake export for trying the flow by hand (18 projects, 2 drafts, teams of 1–4, multi-prize cells, extra columns the parser ignores): import it on the Judging tab, expect "Imported 16 new, 0 updated, 2 drafts skipped." No test uses it. It's made up, not a real Devpost export.
  - CSV column names still need checking against a real export (section 2).
  - Uploads are limited to 4 MB (`MAX_CSV_BYTES` in `src/lib/devpost.ts`, checked in `ProjectImport` and the action) to match the 4 MB server action body limit in `next.config.ts`. The import result adds " K rows couldn't be read." when papaparse hit broken rows (e.g. an unclosed quote); a thrown action error shows "Import failed: {message}".
  - No judge scoring yet (`judge_scores` is unused); rubric still to decide.
  - `judging.spec.ts`'s first test needs its three judges to be the only ones in the database, so it waits (up to ~60 s) for other specs' judges to be removed. Any new spec that creates judges must delete their roles in `afterEach` like `roles.spec.ts` does.
- People tab is in: `/staff/people` (owners) lists role holders and searches profiles, with a role select per person (`setRole` → `set_user_role`; errors like "Can't remove the last owner" revert the select and show). Actions in `src/app/staff/people/actions.ts`, component `RoleManager`. Tests: `tests/actions/people.test.ts`, `tests/e2e/people.spec.ts`.
- Discord bot to give confirmed hackers a role using `profiles.discord_id`: future work.
- Decision emails: when Resend rejects a batch, the error now includes Resend's message (e.g. which address was invalid), shown on the Send decisions bar.
- Staff can read admin notes/review scores (RLS is row-level). The check-in search and Applications tab don't select them, but a staff user could query them directly; put staff lookups behind an RPC if that matters.
- Unused landing section `PartnersSections.tsx` (and `FallingMascot.tsx`, which only it uses) is kept but not rendered on `/`, still in last year's pink theme; delete them if they're not coming back.
- Arcade home redesign is in (official palette from the machine-room art, `arcade-*` tokens in `globals.css`): cabinet logo hero, Apply while applications are open, the whole hero fits on one screen without scrolling, the clickable machine room (hover glows along each cabinet's real outline; click opens a modal, `?screen=<id>`), and all six sections below restyled. E2E: new tests in `tests/e2e/landing.spec.ts`, and the mailing list test moved to `flags-off.spec.ts` (not yet run in CI; checked by hand against a dev server).
  - [ ] Each section's content is a first, simple pass in the palette; give each its own redesign (one section per change). Done: About (pixel-font statement + lecture-hall photo, facts in a ruled strip, "Who can come" from the FAQ answers beside the other two photos).
  - [x] Phone cabinets: hit areas and cutouts now come from the artist's layers in `mobile ver/` (`scripts/arcade-assets.py mobile`) instead of hand-drawn outlines. Checked by hand: each cabinet (and the characters at About and FAQ) opens the right screen. The 3×2 button grid under the phone art was removed (the cabinets and the header menu already link to the same places).
  - [x] Phone hero uses the new horizontal logo (`horizontal_logo.svg`). The old cabinet logo files `public/images/home/logo.webp`/`logo.png` aren't used anymore; delete them if nothing else needs them.
  - [x] MLH 2027 trust badge on the home page, hanging from the left end of the nav bar (scrolls with the header). The header's home link is now the horizontal SVG logo, the nav stays centered, and the desktop art's title stays below the badge (kept on purpose, even though it leaves some empty space under the nav bar). Checked at 360–2560 px wide. Confirm with MLH that this placement is fine (their embed puts it fixed at the top right).
  - [x] Email signup removed: no mailing list form when applications are closed, and the portal's "Join the mailing list" links and the rejection email's button are gone (`MailingListForm`, `src/app/actions.ts`/`joinMailingList` and its test deleted). The `mailing_list` table stays (existing rows; `keep_alive()` counts it).
  - [ ] Trying out: the home page is only the arcade room. Cabinets and nav links zoom into the cabinet's screen and open its page (`/about`, `/tracks`, `/schedule`, `/sponsors`, `/team`, `/faq`), each with "Back to arcade". Meet the Team is its own page on phones; on desktop it's part of About and the nav has no Team link. Decide whether to keep this; if yes, delete the unused `XSection` exports and `ArcadeSection`.
  - [ ] Zoom: the screen rectangles in `machines.ts` (`screen`) were measured by hand; nudge any cabinet whose zoom doesn't land squarely on its screen.
  - [x] Design-skill audit fixes: header icons from a library (below), home art preloaded per width, one button shape (pills), no small all-caps labels (schedule tags, track sponsor line, phone hero dates). The MLH badge now stays when the phone menu opens, under the menu.
  - [ ] Trying out: pixel-art header icons (menu, close, Instagram) from `pixelarticons` instead of hand-drawn SVGs; nav and header buttons in the heading font. Keep or revert.
  - [x] About photos replaced: 1600 px WebP in `public/images/about/` (made from 6000×4000 originals, which aren't in the repo). `public/images/sase1.png`/`sase2.png` are no longer used.
  - [ ] Team roster updated (Director, Website, Marketing, Logistics, External). Photos are in `public/images/teams/2027/` as 400 px WebP (originals not in the repo); Winnie Lin, Karen Liang, Taran Raj and Alex Ngov reuse last year's. Still missing: photos for Sophia Wu and Ojas Mishra (initials for now) and Sophia's LinkedIn; everyone else has a LinkedIn link. Last year's photos for people no longer listed are still in `public/images/teams/` (unused).
  - [x] With `NEXT_PUBLIC_LOGIN_ENABLED` off, the middleware sends `/login`, `/auth`, `/portal`, `/staff` and `/judge` home (old sessions too), and the header shows no Dashboard/Sign Out. Staff and owners can't sign in on Production until launch; they use Preview.
  - [ ] `/login` still has the old maroon/cream look; restyle it in the arcade theme before launch.
  - [ ] The flags-off E2E server can no longer reach the portal, so the portal's "Applications are closed" state (login on, applications closed or past the deadline) has no browser test now. Add one if it matters (e.g. a third server with login on and registrations off).
  - [ ] Discord invite and Devpost link removed (the new server and Devpost page don't exist yet): the FAQ page's buttons, the portal's Community card (removed; a draft's status card now spans both columns) and the Discord button in the "confirmed" email. When they exist, add `DISCORD_INVITE`/`DEVPOST_URL` back to `src/lib/constants.ts` and put the links back.
  - [x] `middleware.ts` moved to `src/middleware.ts`: at the repo root Next ignored it, so the Supabase session refresh never ran. It runs now (on every request but static files/icons/`api/faq`); watch for login/session or speed changes.
  - [x] Desktop (`md` and up) uses the new art from `Desktop ver/`: title, dates and venue drawn in, five layered cabinets (Tracks includes the character), and the "Apply now" sign as the Apply link while applications are open; before that, the sign isn't shown. Assets come from `scripts/arcade-assets.py desktop`. Checked by hand in a browser at 1440×900 and 800×1100 with flags on and off; the e2e landing/flags-off tests run at a desktop viewport and should still pass, but haven't run yet (no Docker here).
  - [ ] Desktop art has no Meet the Team cabinet (Team is still in the header nav, the section below and `?screen=team`). Ask the artist whether that's intended.
  - [ ] Decide whether to commit the art sources (`Desktop ver/` ~20 MB, `mobile ver/`, `machines_home.PNG`, `horizontal_logo.svg`) or keep them outside the repo; `scripts/arcade-assets.py` reads them.
  - [ ] Desktop art fills the width at 16:10 (1440×900: 10 px bars) and nearly at 1920×1080 (~70 px). Short, wide screens still get bars (1280×720: ~110 px; 1366×768: ~100 px), because the art's title must stay below the MLH badge and the floor down to the cabinets' feet must show (`DESKTOP_SCENE.keepRows`/`titleRow`). Wider art from the artist, or a smaller badge on short screens, would close them.
  - [ ] Sponsor email: the old section showed `ufsase.hackathon@gmail.com` but copied/mailed `ufsase.evp@gmail.com`. It now uses `ufsase.hackathon@gmail.com` everywhere (`SPONSOR_EMAIL` in `SponsorsSection.tsx`); confirm which is right.
  - [ ] Sponsors and Team still show last year's sponsors/organizers; update for 2027. Tracks show "Coming soon" until `TRACKS` in `TracksSection.tsx` is filled.
  - [ ] The portal, login and staff pages still use last year's pink/maroon colors (the header is already in the new palette; there is no footer anymore).
  - [ ] Trying out: subtle flicker on the home page (cabinet screens get CRT scanlines with a rolling band and the odd stutter; the desktop art's SASEHACKS title dims for a few frames every 7 s; the phone logo doesn't flicker; off with reduced motion). Masks come from `scripts/arcade-flicker-masks.py`. Checked by screenshots at 1440×900 and 390×844; tune the strength/timing in `globals.css` if it's too much or too little.
  - [x] New favicon (gator with controller): `src/app/favicon.ico`, `icon.png`, `apple-icon.png`.
  - [ ] Old section art in `public/images/{about,track,schedule,sponsor,faq}` and `public/images/teams/elements` is no longer used; delete it once nobody wants it back.
- Roadmap items (judge scoring + results, staff stats, full hacker list, schedule view, workshop events + QR self check-in, teams, run-of-show): see CLAUDE.md.
