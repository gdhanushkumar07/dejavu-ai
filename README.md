# Dejavu AI

Dejavu AI helps a sales rep take over an account, examine a discount request, identify risks and pass lessons to the next rep. FastAPI retrieves evidence from Hindsight Cloud. Groq returns a structured recommendation with deal IDs. The React workspace shows the source notes behind the answer.

![Deal Advisor showing the Acme recommendation and recalled evidence](docs/advisor.png)

## Try the demo

Choose **Story mode** on the homepage for a seven-step walkthrough, or open **Demo accounts** to explore as a sales rep, manager, finance lead or account lead. The roles change the starting view. Each demo runs on synthetic data with browser-side rules and a saved generic answer. Close Orbit Finance and ask about Acme again to see the new lesson. Demo history lives in session storage for this tab and role. Exit demo clears it.

Run `npm ci --prefix frontend` followed by `npm run dev --prefix frontend` for this experience. No login, emulator, cloud credentials or backend is needed. The separate authenticated workspace uses the live API described below.

## Run locally

Use Python 3.12, Node 24.12 or later, and npm. From the repository root, prepare the environment once.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci --prefix frontend
npm install --global firebase-tools@16
cp -n .env.example .env
```

Enter HINDSIGHT_API_KEY and GROQ_API_KEY in the root .env. Use a Hindsight Cloud key with bank access. Leave the default endpoint and sales-team bank for the demo, or choose an empty bank for a fresh learning loop. Python reads these settings with python-dotenv. Keep .env local.

### Three commands

Run the first command in one terminal. Run the second in another, then run the third there after seeding finishes.

```sh
.venv/bin/uvicorn backend.main:app --port 8011
.venv/bin/python scripts/seed.py
firebase emulators:exec --config frontend/firebase.json --only auth --project demo-dejavu "npm run dev --prefix frontend"
```

Open the printed Vite address, normally http://localhost:5173. Open /signup, expand Create an email account and create a disposable local account. In development, missing Firebase config selects the local Auth emulator. Emulator accounts are temporary. Vite forwards /api requests to FastAPI. Visit http://127.0.0.1:8011/docs to inspect the API or GET /health to check the process.

Seeding writes 45 synthetic deals and a separate Acme handover with stable document IDs. For an existing seeded bank, use `--handover-only` to refresh just the handover. Seeding leaves previously closed deals in place.

## Demo

1. In Accounts, prepare the Acme Payments brief. Priya needs to follow up on Rahul’s June price review and the CFO’s security concern.
2. In Deal Advisor, use fintech, $60,000, Nimbus and a 20% ask. Run once with memory OFF and again with memory ON. Expand the supporting records and compare both answers in Memory Explorer.
3. In Risk Intelligence, enter one contact and leave the economic buyer unchecked. Review the cited losses and next action.
4. In Close & Learn, record Orbit Finance as a fintech loss to Nimbus at 19% with one contact. Enter the reason, save and read the retained lesson. Repeat the Acme request with memory ON. Inspect the new source record. A bank with an earlier Orbit close can already cite it before this step.
5. Open Overview for session activity and the simulated backtest. The public comparison uses saved synthetic examples. The workspace labels cached Acme responses when live advice fails.

## How Hindsight memory works

The shared **sales-team** bank holds one text document per historical deal. The document includes account, rep, amount, stakeholders, objections, promises, discount, concessions, outcome, reason and call notes. Each seed document uses its deal ID. A close uses a submission UUID and stores the reported facts, outcome, reason and generated lesson together. The handover has a separate ACME-HANDOVER document ID.

- **Tags** include industry:fintech, competitor:nimbus, outcome:won, account:finwave and deal:D-0001. New closes add record:close. The Acme note uses account:acme-payments and record:handover.
- **POST /brief** recalls by account tag and summarizes contacts, concerns, preferences and follow-ups. **POST /risk** compares engagement and pricing with recalled industry losses.
- **POST /advise with memory ON** recalls by industry and optional competitor using all_strict. A second query retrieves matching close lessons. The backend groups facts by document ID, prefers source chunks, and rejects unrecognized citations. It requires a matching close citation when available. The evidence panel shows cited records. With fewer than three citations confidence is low.
- **Memory OFF** bypasses both recalls. The model gives general advice with zero citations. **POST /close** retains a lesson so later requests can retrieve it across sessions. Session activity itself lives in the browser’s current React state.
- **Recall instead of reflect** keeps the retrieved source documents inspectable and leaves the recommendation to one JSON prompt. Invalid responses trigger one primary retry and a fallback model. The exact Acme request has separate ON and OFF snapshots in backend/cache/demo.json.

## Holdout backtest

**Simulated on synthetic data. Illustrative, not causal.**

Run `.venv/bin/python scripts/backtest.py` against the seeded bank. The script calls the live advice orchestrator for each of 15 holdouts with a fixed 20% ask. It passes account, industry, size, competitor and objections. It withholds final discounts, outcomes, concessions, notes and reasons, and rejects holdout citations. It writes [per-deal results](docs/backtest.json). Rebuild the UI after refreshing this file for a production release.

| Recorded comparison | Result |
|---|---:|
| Wins where the entire recommended band was below the actual discount | 3 of 7 |
| Losses where the band lay entirely outside the observed loss interquartile range of 4.75–9.25% | 6 of 8 |
| Mean actual discount minus band maximum on wins, including negative differences | 0.0 percentage points |

The loss range is descriptive and calculated after inference. A recommendation above that range also counts as outside it. The sample shows no average reduction across wins. Outcomes under alternative offers are unknown. The holdouts cover audit, follow-up and unrelated cases. All Nimbus pattern deals are in the seed set. Results vary with model outputs and prior closes.

## Verification and hosting

Run `.venv/bin/python -m pytest -q` for offline tests and `npm run build --prefix frontend` for the production bundle. The tests use provider doubles and recorded synthetic evidence. The backtest and live demo require working provider accounts.

For Vercel, set frontend as the project root, allow access to source files outside that directory for the demo data and chart, and build with Vite. frontend/vercel.json handles /demo, /login, /signup and /app deep links. Route /api to FastAPI through a same-origin proxy that removes the prefix, or set VITE_API_BASE to a deployed API origin configured to allow the frontend origin. The local Vite proxy runs only during development.

For the optional live workspace, enable Firebase email/password and set VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID in the frontend build environment. Keep server credentials out of Vite. With no Firebase configuration, production /login and /signup show the demo choices. Google sign-in is paused.

## Limitations and credits

Firebase guards the browser workspace. FastAPI currently has shared, unauthenticated endpoints and a single bank. Keep the API private or behind an authenticated gateway. Use synthetic data only. LLM summaries can misinterpret an association as a cause. Check the original notes before acting.

Project by [gdhanushkumar07](https://github.com/gdhanushkumar07). [Repository](https://github.com/gdhanushkumar07/dejavu-ai) · [Project plan](PROJECT_PLAN.md) · [Synthetic patterns](data/PATTERNS.md).

Public layout, motion, theme and Firebase flow adapted from [Tripzy](https://github.com/gdhanushkumar07/Tripzy).
