# BuildSpec — Bike Repair Request Tracker (Demo)

> **For the AI agent reading this:** This file is the complete specification. You have no other context. Read the whole file before building anything. Build **only** the phase you are asked to build (e.g. "Build phase 3"), follow the Agent Rules in §12, and stop when that phase is done.

---

## 1. Overview

A browser-only demo of a bike repair shop's request system, hosted on GitHub Pages. There is **no backend**: all data lives in the browser's `localStorage`.

Two roles:

| Role | What they do |
|---|---|
| **Customer** | Submits repair requests, sees their own requests and statuses, and edits a request while it is still "Requested". |
| **Employee / owner** | Sees every request in status tabs, moves requests through the stages, and views earnings. |

This is a demo/simulation. Email notifications, photo storage and real security are **not** implemented (see §10).

---

## 2. Tech Stack

| Concern | Choice |
|---|---|
| Framework | **SvelteKit** (Svelte 5, runes) with **`@sveltejs/adapter-static`** |
| Language | **TypeScript**, `strict: true` |
| Build tool | Vite (bundled with SvelteKit) |
| Styling | Svelte scoped CSS, plus one global stylesheet for CSS variables. No CSS framework or UI library. |
| Icons | `lucide-svelte` (pencil icon etc.) |
| Storage | `window.localStorage`, accessed only through the storage layer (§3) |
| Lint | ESLint (flat config) + `eslint-plugin-svelte` + `typescript-eslint` |
| Type check | `svelte-check` (type-checks `.ts` and `.svelte` with the strict tsconfig) |
| Unit tests | Vitest |
| E2E tests | Playwright (Chromium only) |
| Accessibility tests | `@axe-core/playwright` |
| Git hooks | `simple-git-hooks` |
| CI/CD | GitHub Actions + `actions/upload-pages-artifact` + `actions/deploy-pages` |
| Node | 22 LTS |

### SvelteKit / GitHub Pages configuration
- **SPA mode:** the root `src/routes/+layout.ts` exports `export const ssr = false;`. Configure `adapter-static` with `fallback: '404.html'` so deep links and refreshes work on GitHub Pages.
- **Base path:** in `svelte.config.js`, set `paths.base` to `process.env.BASE_PATH ?? ''`. CI sets `BASE_PATH=/<repo-name>`. Every internal link uses `base` from `$app/paths` (or `resolve()`), so links are never hard-coded as `/...`.
- Add an empty file at **`static/.nojekyll`**. With the Actions deploy method Jekyll doesn't run anyway, so this is only a safeguard in case someone later switches Pages to "Deploy from a branch".

---

## 3. Architecture

Follow OOP and SOLID. Domain logic is plain TypeScript with **no Svelte or browser imports**, so it can be unit-tested in Node. Svelte components stay thin: they call services and render the results.

### Folder layout
```
src/
  lib/
    domain/
      types.ts                 # Role, RequestStatus, PaymentType, RepairTypeId, RepairRequest, etc.
      RepairCatalog.ts         # The 13 repair types, labels and prices (§7); total calculation
      StatusWorkflow.ts        # Allowed transitions; canTransition / assertTransition
      RequestValidator.ts      # Intake-form validation
      sorting.ts               # byPriority (oldest first), byNewest (newest first)
    storage/
      KeyValueStore.ts         # interface { getItem; setItem; removeItem }
      BrowserKeyValueStore.ts  # wraps window.localStorage
      MemoryKeyValueStore.ts   # in-memory version for tests
      RequestRepository.ts     # interface: list, getById, save, nextTrackingNumber
      LocalRequestRepository.ts# JSON persistence on top of a KeyValueStore
      SessionStore.ts          # current signed-in user
    services/
      AuthService.ts           # signIn / signOut / currentUser; role decided by password
      RequestService.ts        # create, update (customer edit), changeStatus, list for customer/employee
      EarningsService.ts       # totals from completed requests only
      Clock.ts                 # interface { now(): Date } + SystemClock (injected for testability)
    config.ts                  # Passwords, storage keys, timezone
    container.ts               # Composition root: builds and wires the concrete classes once
    components/
      Modal.svelte             # Accessible pop-up dialog used for ALL pop-ups
      StatusBadge.svelte
      RequestCard.svelte
      RequestForm.svelte       # Used for both new and edit
      RepairTypePicker.svelte
      Tabs.svelte
      AppHeader.svelte         # Shows username, role, nav links, Sign out
  routes/                      # see §6
scripts/
  verify.mjs                   # Runs checks and appends to TEST-RESULTS.md (§8)
tests/
  e2e/                         # Playwright functional tests
  a11y/                        # Playwright + Axe tests
```
Unit tests sit next to the code they test as `*.test.ts`.

### How SOLID applies
- **S:** each class has one job (the workflow only knows transitions, the catalog only knows prices, and so on).
- **O:** a new repair type means one new catalog entry, and a new status rule means one change in `StatusWorkflow`. Nothing else changes.
- **L:** `MemoryKeyValueStore` and `BrowserKeyValueStore` are interchangeable everywhere.
- **I:** interfaces stay small (`KeyValueStore`, `RequestRepository`, `Clock`).
- **D:** services receive their dependencies through constructors, and only `container.ts` creates the concrete classes. Components get services from the container.

---

## 4. Data Model & Storage

```ts
type Role = 'customer' | 'employee';
type RequestStatus = 'requested' | 'in_progress' | 'complete' | 'overdue';
type PaymentType = 'card' | 'cash';

interface RepairRequest {
  id: string;                 // crypto.randomUUID()
  trackingNumber: string;     // 6-digit, zero-padded, sequential: "000001", "000002", ...
  username: string;           // owner (customer), normalized
  dateRequested: string;      // ISO timestamp, set automatically on first submit, never edited
  phone: string;
  email: string;
  repairItem: string;         // e.g. "Trek FX 2 hybrid bike"
  repairTypes: RepairTypeId[];// at least one
  description: string;
  paymentType: PaymentType;
  photoFileName: string | null;          // optional; store the FILE NAME only, never image data
  totalCents: number;                    // sum of catalog prices, recomputed on every save
  status: RequestStatus;
  statusHistory: { status: RequestStatus; at: string }[];
  completionPhotoFileName: string | null;// optional, set when marked complete
  completedAt: string | null;
  updatedAt: string;
}
```

- **Money is stored as integer cents** and formatted as `$27.50` with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.
- **Usernames** are trimmed and lowercased before being stored or compared.
- **localStorage keys** (defined in `config.ts`):
  - `bikeRepair.v1.requests`: a JSON array of every `RepairRequest`
  - `bikeRepair.v1.trackingCounter`: the last number used (starts at 0, so the first request is `000001`, the second `000002`, and so on). Format with `String(n).padStart(6, '0')`. Tracking numbers are never reused or changed, including when a request is edited.
  - `bikeRepair.v1.session`: `{ username, role }` or absent
- **Visibility:** customers only see requests where `username` matches their own, so a new username starts with an empty history. Employees see every request.
- **Persistence:** closing the tab and reopening the link keeps the session and all requests. Data is per-browser: the customer and employee must use the same browser to see each other's changes. This is accepted for the demo.
- Corrupt or missing JSON in storage is treated as empty and must not crash the app.

---

## 5. Business Rules

### Photos are always optional (applies to the whole project)
- **A photo is never required anywhere.** This covers the customer intake form (new and edit) and the employee's completion pop-up.
- A missing photo must never block a submit, a save, an edit or a status change, and must never show an error or warning.
- Photo inputs are labelled "(optional)", don't carry the `required` attribute, and are never checked by `RequestValidator` or any service.
- Unit and E2E tests must confirm that every flow succeeds with no photo.

### Sign-in
- The user enters a **username** (required) and a **password**.
- Password `customer123` signs them in as a **customer**, and `employee123` as an **employee/owner**. Both are in `config.ts`.
- Any other password shows the error "Incorrect password." An empty username shows "Please enter a username."
- After signing in, customers go to `/customer` and employees to `/employee`.
- The session persists in localStorage. A **Sign out** button in the header clears it and returns to `/`.
- Route guards: a signed-out user on any protected route is sent to `/`, and a user on the other role's routes is sent to their own dashboard.

### Intake form (create and edit)
- **Required fields:** phone, email, repair item, at least one repair type, description, payment type (card or cash; pick exactly one).
- **Optional:** photo, labelled "Upload photo (optional)". Leaving it empty must never cause an error.
- **Set automatically, not shown as inputs:** the date requested (the submit time), the tracking number, and the status (`requested`).
- If any required field is empty, show the pop-up **"All fields must be completed."** and don't save.
- Light format checks: an email must look like `x@y.z`, and a phone must contain 10 digits (formatting characters allowed). If either is invalid, show an inline message next to the field ("Enter a valid email address." / "Enter a valid 10-digit phone number.") and don't save.
- **Total:** the sum of the selected types' prices (§7), shown live as the user ticks options, labelled "Total cost".

### Customer editing
- Every request card shows a **pencil (edit) button**.
- While the status is `requested`, the pencil opens the edit form pre-filled. The same validation applies, and the total is recalculated. The tracking number and date requested don't change.
- In any other status, the pencil looks disabled (`aria-disabled="true"`, dimmed). Clicking it shows the pop-up **"Change request no longer possible as the repair order is being processed. Please contact the store for assistance."**
- The service layer enforces this too: `RequestService.update` rejects edits unless the status is `requested`.

### Status workflow
- Allowed transitions **only**: `requested → in_progress` and `in_progress → complete`.
- `complete` is final. Nothing moves backwards or skips a step.
- **Overdue is UI only.** The tab exists but nothing ever moves a request into or out of `overdue` in this build. The tab shows an empty state: "No overdue requests."
- **Attempting a skip:** cards in the Requested tab show both **"Mark In Progress"** and **"Mark Complete"**. Clicking "Mark Complete" on a Requested item shows the pop-up **"Invalid action: please move this request to In Progress first."** and changes nothing.
- **Completing:** "Mark Complete" on an In Progress item opens a confirmation pop-up: **"Are you sure that this is a fully complete order? You cannot undo this action."**, with **Cancel** and **Confirm** buttons. The pop-up also has an **optional** photo input ("Upload photo of repair (optional)"). Confirming without a photo is allowed.
- After Confirm, the status becomes `complete`, `completedAt` is set, and a second pop-up says **"Customer has been notified of repair completion."** (In the real product this would be an email from the employee to the customer. Here it is only a pop-up.)
- Every status change is added to `statusHistory`. Status changes show up on the customer's view right away (same storage).

### Sorting
- **Employee tabs:** priority order, **oldest `dateRequested` first** (received first = high priority = top). Ties are broken by tracking number, ascending.
- **Customer list:** **newest first**, so the current request is on top.

### Earnings
- Count **completed requests only**.
- Show the total earned, the number of completed jobs, earnings by repair type (count and amount per type), and earnings by payment method (card vs cash).

---

## 6. Screens & Routes

| Route | Role | Content |
|---|---|---|
| `/` | public | Sign-in form |
| `/customer` | customer | "New repair request" button; list of the user's requests, newest first. Each card shows tracking number, date requested, repair item, repair types, total, status badge and the pencil button. Empty state: "You have no repair requests yet." |
| `/customer/new` | customer | Intake form |
| `/customer/requests/[id]/edit` | customer | Intake form pre-filled (only reachable for the user's own requests) |
| `/employee` | employee | Tabs **Requested / In Progress / Complete / Overdue**, each showing a count. Cards show tracking number, customer username, date requested, repair item, total, status, a "View details" link and the action buttons for that status. Each tab has an empty state. The selected tab is kept in the URL (`?tab=in_progress`). |
| `/employee/requests/[id]` | employee | Every field of the request, its status history, and the same action buttons |
| `/employee/earnings` | employee | Earnings overview (§5) |

The header (`AppHeader`) shows the username and role. For employees it links to Dashboard and Earnings. It always has Sign out.

### Pop-ups
All pop-ups use the single `Modal.svelte` component, built on the native `<dialog>`:
- It has a visible title and an `aria-labelledby` link to it.
- Focus moves into the pop-up when it opens and returns to the trigger when it closes.
- Esc and the OK/Cancel buttons close it.

### Exact UI copy (use word for word)
| Situation | Text |
|---|---|
| Missing required intake field | All fields must be completed. |
| Customer edits a non-Requested request | Change request no longer possible as the repair order is being processed. Please contact the store for assistance. |
| Employee tries to skip a stage | Invalid action: please move this request to In Progress first. |
| Confirm completion | Are you sure that this is a fully complete order? You cannot undo this action. |
| After completion | Customer has been notified of repair completion. |
| Wrong password | Incorrect password. |
| Empty username | Please enter a username. |
| Overdue tab empty | No overdue requests. |

Status labels: **Requested**, **In Progress**, **Complete**, **Overdue**.

---

## 7. Repair Types & Prices

Mock prices (the midpoints of the shop's price ranges). Store them in `RepairCatalog` as cents.

| Id | Label | Price |
|---|---|---:|
| `flat_tire` | Flat tire / tire issue | $27.50 |
| `gears_shifting` | Gears / shifting | $42.50 |
| `brakes` | Brakes | $47.50 |
| `chain_drivetrain` | Chain / drivetrain | $50.00 |
| `wheel_spoke` | Wheel / spoke | $50.00 |
| `pedals_crank_bb` | Pedals / crank / bottom bracket | $65.00 |
| `seat_seatpost` | Seat / seat post | $25.00 |
| `handlebars_steering` | Handlebars / steering | $40.00 |
| `lights_electrical` | Lights / electrical | $32.50 |
| `tune_up` | Tune-up / general maintenance | $90.00 |
| `loose_broken_part` | Loose or broken part | $45.00 |
| `bike_assembly` | Bike assembly | $100.00 |
| `inspection_diagnosis` | Inspection / diagnosis | $30.00 |

Show each option's price next to its label in the picker.

---

## 8. Testing, CI/CD & Results Log

### Test philosophy
Keep tests **minimal and concise** but cover **every exported function and public method**.
- **Unit tests (Vitest):**
  - catalog totals
  - every valid and invalid status transition
  - validator (each required field, email and phone format, and that a form with no photo passes)
  - tracking numbers (first is `000001`, then sequential, 6 digits, unchanged on edit)
  - both sort orders
  - repository (save/list/get, tracking counter, corrupt JSON)
  - auth (both passwords, wrong password, empty username, normalization, sign-out)
  - request service (create, edit allowed and blocked, per-user filtering, status changes)
  - earnings (completed only, breakdowns)
- **E2E tests (Playwright):** the key flows in §11 (Phase 7 lists them).
- **Accessibility tests (Axe):** every route and every pop-up has **zero** violations for the `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa` tags.
- Playwright starts the app with `vite preview` after a build, and its `baseURL` includes `BASE_PATH` so tests pass with or without a base path. Each test starts with cleared localStorage.

### npm scripts (exact names)
| Script | Runs |
|---|---|
| `lint` | `eslint .` |
| `check` | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --fail-on-warnings` |
| `test:unit` | `vitest run` |
| `build` | `vite build` |
| `test:e2e` | `playwright test tests/e2e` |
| `test:a11y` | `playwright test tests/a11y` |
| `verify:fast` | `node scripts/verify.mjs --fast` (lint → check → unit → build) |
| `verify` | `node scripts/verify.mjs` (lint → check → unit → build → e2e → a11y) |

`scripts/verify.mjs` runs the checks **in order**:
- It stops at the first failure and marks every later check as "Not run".
- It always appends an entry to `TEST-RESULTS.md`.
- It exits non-zero if anything failed.

### `TEST-RESULTS.md` format
- One entry per run, **added at the bottom of the file**. Never edit or delete old entries.
- Timestamps use the `America/New_York` timezone.
- The entry title says where the run happened: `Local run (npm run verify)`, `Local run (pre-commit hook)`, or `CI: <workflow name> (<event>, <short SHA>)`.

```markdown
## 2026-12-02 14:32 EST — Local run (`npm run verify`)

| Check | Result | Expected | Observed |
|---|---|---|---|
| ESLint | ✅ Pass | 0 errors | 0 errors |
| TypeScript + svelte-check | ✅ Pass | 0 errors | 0 errors |
| Vitest unit tests | ❌ Fail | All tests pass | 41/42 passed; StatusWorkflow skip test failed |
| Production build | ⏭️ Not run | — | Skipped because an earlier check failed |
| Playwright E2E | ⏭️ Not run | — | Skipped because an earlier check failed |
| Axe accessibility | ⏭️ Not run | — | Skipped because an earlier check failed |

**Overall: ❌ Fail**
```
- Overall is **Fail** if any check failed. Checks that didn't run are always listed.
- A run of `verify:fast` lists E2E and Axe as "Not run (fast mode)".
- **In CI**, the runner appends the entry to its copy of the file, writes the same entry to the GitHub job summary (`$GITHUB_STEP_SUMMARY`), and uploads `TEST-RESULTS.md` as a workflow artifact. **CI does not commit back to the repo**, which avoids bot commits and loops.
- Locally, a failed run's entry is still written. It gets committed together with the next commit whose checks pass, so failures stay in the history.

### Git hooks (`simple-git-hooks`, set up in Phase 1)
- **pre-commit:** `npm run verify:fast`. If any check fails, the commit is blocked.
- **pre-push:** `npm run verify`. If any check fails, the push is blocked.
- A `prepare` script installs the hooks on `npm install`. Never bypass them (no `--no-verify`).

### GitHub Actions
**`.github/workflows/ci.yml`** runs on `pull_request`:
- checkout → setup-node 22 (npm cache) → `npm ci` → `npx playwright install --with-deps chromium` → `npm run verify`.
- The job is named `verify` so it can be made a required check.
- **It never deploys.**

**`.github/workflows/deploy.yml`** runs on `push` to `main` and on `workflow_dispatch`:
- Permissions: `contents: read`, `pages: write`, `id-token: write`. Concurrency group: `pages`, with `cancel-in-progress: false`.
- **Job `verify`:** the same steps as CI, with `BASE_PATH=/${{ github.event.repository.name }}`. It then uploads `build/` with `actions/upload-pages-artifact`.
- **Job `deploy`:** has `needs: verify`, uses `actions/deploy-pages`, and runs in the `github-pages` environment. Deploy only runs if every check passed.

### Manual repo setup (the agent can't do this; it prints these steps for the user at the end of Phase 1)
1. In Settings → Pages, set the source to **GitHub Actions**.
2. In Settings → Branches (or Rulesets), protect `main`: require a pull request and require the status check **`verify`** to pass before merging.

---

## 9. Accessibility & UX Baseline

- Use semantic HTML: one `<h1>` per page, `<main>`, `<nav>`, and real `<button>` and `<label>` elements.
- Make every control usable with the keyboard, with a visible focus outline.
- Meet WCAG AA color contrast. Never use color alone to show status; the badge includes the text.
- Give each group of form inputs a `<fieldset>`/`<legend>`: repair types and payment type.
- Layout must work from 360px mobile width up to desktop.

---

## 10. Out of Scope (do not build)

- Real email or SMS notifications (the pop-up stands in for them)
- Storing or displaying photo image data (only the file name is kept)
- Anything that moves requests into Overdue (the tab is UI only)
- A backend, a database, sync between browsers/devices, or real authentication. **The passwords sit in the front-end code. The README must state this.**
- Payments processing

---

## 11. Build Phases

Each phase is built only when the user says **"Build phase N"**.

**A phase is done when:**
1. Its acceptance criteria are met.
2. `npm run verify` passes (from Phase 1 onward), and the entry is logged in `TEST-RESULTS.md`.
3. Its work is committed with the message `Phase N: <title>` (the hooks must pass).
4. The agent has posted a short summary and stopped.

🖼️ **= mockup gate.** Before writing any UI code in these phases, follow §12 rule 4.

### Phase 1 — Project setup & CI
- Create the SvelteKit project (TypeScript, Svelte 5) with the static adapter in SPA mode, the base path config and `static/.nojekyll`.
- Set up ESLint, the strict tsconfig, svelte-check, Vitest, Playwright and `@axe-core/playwright`, each with **one placeholder test**.
- Add `scripts/verify.mjs`, every npm script from §8, `TEST-RESULTS.md` with a heading, the git hooks, and both workflows.
- The home page is a placeholder: an `<h1>` with "Bike Repair Tracker".
- **Accepted when:**
  - `npm run verify` passes locally and writes a correct entry.
  - A failing check blocks a commit (demonstrate this, then revert it).
  - The placeholder page builds with a base path.
  - The manual repo setup steps (§8) are printed for the user.

### Phase 2 — Core logic (no UI)
- Build everything in `src/lib/domain`, `src/lib/storage`, `src/lib/services`, `config.ts` and `container.ts`, exactly as described in §3–§5 and §7.
- **Accepted when:**
  - Unit tests cover every public function and method listed in §8.
  - Domain code imports nothing from Svelte or the browser.
  - There are no UI changes.

### Phase 3 — Sign-in & navigation 🖼️
**Mockups to request:** the sign-in page, the header/nav, and any overall style guide (colors, fonts).
- Build the sign-in page, session persistence, route guards, `AppHeader` with Sign out, `Modal.svelte`, and empty placeholder dashboards for both roles.
- **Accepted when:**
  - Both passwords route correctly.
  - The wrong-password and empty-username errors show.
  - Reopening the page keeps the user signed in, and Sign out works.
  - The guards redirect correctly.
  - There are E2E and Axe tests for these flows.

### Phase 4 — Customer side 🖼️
**Mockups to request:** the customer dashboard, the intake form (new and edit), and the error pop-ups.
- Build `/customer`, `/customer/new` and the edit route, plus `RequestForm`, `RepairTypePicker`, `RequestCard` and `StatusBadge`.
- **Accepted when:**
  - Submitting with any required field empty shows the pop-up, and submitting without a photo succeeds.
  - The live total matches the catalog.
  - The first request gets tracking number `000001`, the next `000002`, and new requests appear newest first.
  - Creating and editing a request with no photo succeeds with no error.
  - A different username sees an empty list.
  - Editing works while a request is Requested and shows the lock pop-up otherwise (test this by setting the status in storage).
  - There are E2E and Axe tests.

### Phase 5 — Employee side 🖼️
**Mockups to request:** the employee dashboard with tabs, the request detail page, the skip-error pop-up, the confirmation pop-up (with the optional photo) and the "customer notified" pop-up.
- Build `/employee`, `Tabs` and `/employee/requests/[id]`, with the status actions and every pop-up from §5.
- **Accepted when:**
  - The tabs show counts and the oldest request first, and Overdue shows its empty state.
  - A skip attempt shows the pop-up and changes nothing.
  - Cancel on the confirmation changes nothing, while Confirm, with or without a photo, completes the request and shows the notified pop-up.
  - The status change appears when signing back in as the customer.
  - There are E2E and Axe tests.

### Phase 6 — Earnings overview 🖼️
**Mockups to request:** the earnings screen.
- Build `/employee/earnings` with the metrics from §5. Use simple accessible tables and/or CSS bars; no chart library.
- **Accepted when:**
  - Only completed jobs are counted.
  - The amounts match the catalog.
  - There's an empty state when nothing is complete yet.
  - There are E2E and Axe tests.

### Phase 7 — Final pass
- **Full E2E coverage, using no photos at any step:** customer creates a request → employee moves it to In Progress → customer's edit is blocked → employee completes it → customer sees Complete → earnings update.
- Run Axe on every route and pop-up.
- Compare every screen against the mockups the user provided and fix any differences.
- Write a `README.md` covering:
  - what the app is
  - the demo passwords, with the warning that they sit in the front-end code
  - how to run, test and deploy
  - the per-browser data limitation
  - the manual repo setup steps
- Confirm the deploy workflow succeeds and the live Pages URL works, including deep-link refresh.
- **Accepted when:** all of the above is done and `npm run verify` passes.

**After Phase 7 the project is complete.**

---

## 12. Rules for the Agent

1. **One phase at a time.** Build only the phase you were asked for. Don't start the next one. Don't edit this spec.
2. **Check the previous phase first.** Before starting phase N, confirm phase N−1 is done: its commit exists and the last `TEST-RESULTS.md` entry passed. If it isn't done, stop and tell the user.
3. **Follow the spec exactly.** Use the routes, names, scripts, storage keys, prices and UI copy word for word. If something is unclear or contradictory, ask the user instead of guessing.
4. **Mockup gate (🖼️ phases).** Before writing any UI code:
   - **Stop and ask the user for mockups or reference images**, listing the exact screens named in that phase. Wait for them, and don't invent a design.
   - Once you have them, match their layout, colors, typography and spacing.
   - If a mockup conflicts with this spec's behavior or exact UI copy, **the spec wins**: build it per the spec and tell the user about the conflict.
   - Skip the mockups only if the user explicitly says "no mockups, use a simple default". Then build a clean, plain layout that meets §9.
5. **Always verify.** Run `npm run verify` before every commit. **If any check fails, do not commit or push.** Fix it, or stop and report what failed. Never use `--no-verify` or weaken, skip or delete tests to get a pass.
6. **Always log.** Every verification run, local or CI, appends to `TEST-RESULTS.md` in the format in §8.
7. **Keep it minimal.** Add no dependencies beyond §2 unless the user agrees. Keep tests short.
8. **Finish the phase.** End each phase with a short summary:
   - what was built
   - the test results
   - anything the user must do manually
   - the next phase's name, plus (for 🖼️ phases) which mockups it will need
