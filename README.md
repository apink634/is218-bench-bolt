# Bench & Bolts · Bike Repair Request Tracker

IS218-003 Group Customer Studio. A browser-only demo of a bike repair shop: customers submit repair
requests and follow their status; shop staff move requests through the stages.
**Simulated customer — all people and data are fictional.**

**Live demo:** https://apink634.github.io/is218-bench-bolt/

- Build spec (phases, rules, exact UI copy): [BuildSpec.md](BuildSpec.md)
- Verification log: [TEST-RESULTS.md](TEST-RESULTS.md)
- Review 1 project record (archived; replaced by BuildSpec.md): [SPEC.md at Review 1](https://github.com/apink634/is218-bench-bolt/blob/da41fd6/SPEC.md)
- Customer agreements: [customer-kit/CUSTOMER-NOTES.md](customer-kit/CUSTOMER-NOTES.md)

## Try it

Sign in with any username and one of the demo passwords:

| Role | Password |
|---|---|
| Customer | `customer123` |
| Employee / owner | `employee123` |

> ⚠️ These passwords are in the front-end code, so anyone can find them. This is a demo, not real security.

Data is saved in **your browser's localStorage**: it stays after you close the tab, but it is not
shared between browsers or devices. To see a customer's request on the employee side, sign out and
sign back in as an employee **in the same browser**.

## Build progress

| Phase | What | Status |
|---|---|---|
| 1 | Project setup & CI | ✅ Done |
| 2 | Core logic (no UI) | ✅ Done |
| 3 | Sign-in & navigation | ✅ Done |
| 4 | Customer side: intake form, request list, editing | ✅ Done |
| 5 | Employee side: status tabs and status changes | ⏳ Next |
| 6 | Earnings overview | ⏳ |
| 7 | Final pass | ⏳ |

What works now:
- Sign in, stay signed in, sign out; each role only sees its own pages.
- Customers submit repair requests (photo optional) with a live total, see their own requests
  newest first, and edit a request while it is still "Requested".
- Tracking numbers count up from `000001`.

## Tech stack

SvelteKit (Svelte 5) built as a static site · strict TypeScript · localStorage · Vitest ·
Playwright + Axe · GitHub Actions → GitHub Pages. No backend.

## Run it locally

Requires Node 22.

```sh
npm install                      # also installs the git hooks
npx playwright install chromium  # browser for the E2E and accessibility tests
npm run dev                      # http://localhost:5173
```

## Checks

```sh
npm run verify       # lint → type check → unit → build → E2E → accessibility
npm run verify:fast  # lint → type check → unit → build
```

Each run appends a dated entry to [TEST-RESULTS.md](TEST-RESULTS.md).

- **Before a commit**, `verify:fast` runs; any failure blocks the commit.
- **Before a push**, `verify` runs; any failure blocks the push.
- **Pull requests** run the same checks in GitHub Actions, and **`main`** deploys to GitHub Pages
  only when every check passes.

## Team workflow

1. Update `main`, then create a branch for your phase (e.g. `phase-5-employee`).
2. Build with small commits; the hooks check each one.
3. Push and open a pull request into `main`; a teammate reviews and merges it with
   **"Create a merge commit"** so everyone's commits count.

## Earlier Python prototype (Review 1)

The `src/benchbolt` package and `pyproject.toml` are the Review 1 prototype of the inquiry rules.
They are still checked by the `checks` workflow:

```sh
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
ruff format --check . && ruff check . && mypy && bandit -q -r src && pytest
```
