# PROJECT_PLAN — Deal Memory

> Hackathon: **AI Agents That Learn Using Hindsight**
> Assumed team: **3 people (Dev A backend/memory, Dev B agent/frontend, Designer data/UI/content)**
> Assumed time: **36 hours** | Stack: **Hindsight Cloud + Groq + FastAPI + React (Vite)**
> Label legend: `[FACT: source]` = verified from the hackathon brief or public docs. `[ASSUMPTION]` = our guess. `UNKNOWN` = must be checked.
> All numbers shown in the demo are **simulated** from synthetic data.

---

## 0. Setup guide — what to download and do first (30 minutes)

| # | What | Where | Notes |
|---|---|---|---|
| 1 | **Hindsight Cloud account** | https://ui.hindsight.vectorize.io | No server download needed. Add promo code `MEMHACK1218` in the **billing** section AFTER registering, for $50 credits [FACT: hackathon brief]. Create an API key. |
| 2 | **Hindsight Python client** | `pip install hindsight-client -U` | Has `retain`, `recall`, `reflect` [FACT: Hindsight GitHub README]. |
| 3 | **Band AI desktop** | https://www.band.ai (download page: band.ai/use-cases/band-desktop) | Mandatory per hackathon rules [FACT: hackathon brief]. It is a free desktop app (macOS/Windows/Linux) for coordinating and monitoring multiple AI coding agents [FACT: Band product launch coverage, Oct 2026]. It is **not part of the product**. Use it to run/track the coding agents you build with, and **take a screenshot** as evidence. |
| 4 | **Groq API key** | https://groq.com | Models: `openai/gpt-oss-120b`, fallback `qwen/qwen3-32b` [FACT: hackathon brief]. |
| 5 | **Python 3.10+, Node 18+, Git** | — | [ASSUMPTION] versions are fine for FastAPI and Vite. |
| 6 | **One coding agent** (optional) | Code.in, jules.google.com, or opencode.ai | [FACT: hackathon brief]. Run it inside Band desktop if possible. |
| 7 | **Hindsight docs skill** (optional) | `npx skills add https://github.com/vectorize-io/hindsight --skill hindsight-docs` | Gives your coding agent the Hindsight docs [FACT: Hindsight GitHub README]. |
| 8 | **Hindsight Community Slack** | link in hackathon brief | Ask questions about parameter names. |
| 9 | **Local fallback if Cloud fails** | Docker compose in the Hindsight repo (API on `localhost:8888`, UI on `localhost:9999`), or `pip install hindsight-all -U` (embedded mode, no server) | [FACT: Hindsight GitHub README]. Server mode needs an LLM key configured. Provider options for the server: UNKNOWN, check docs. |

### First 30-minute checklist
- [ ] Hindsight Cloud account created, promo code applied, API key saved
- [ ] `pip install hindsight-client fastapi uvicorn groq python-dotenv pytest` done
- [ ] Band desktop installed and screenshot taken
- [ ] Groq key works with one test call
- [ ] Repo created, `.env` in `.gitignore`
- [ ] Hindsight docs/quickstart read for: client constructor (API key + base URL for Cloud), `retain` params, `recall` params and return shape [UNKNOWN until read]
- [ ] Content Guide opened and read (deliverable requirements: UNKNOWN until read)

---

## 1. One-line pitch
Deal Memory is a sales agent built on Hindsight memory that briefs reps from past deals, recommends the smallest discount that won similar deals, warns when a live deal looks like past losses, and stores the lesson when a deal closes.

## 2. Problem statement
Sales teams lose money at three points in a deal:
1. **Forgotten context:** promises, objections and the real decision-maker get lost in notes, and lost completely when a rep leaves.
2. **Margin leakage:** discounts are set by gut feel under competitor pressure, even though past deals already show what worked.
3. **Wasted effort:** reps keep chasing deals that match earlier losses, and nobody connects those losses to the next deal.

## 3. Target users and beneficiaries
- **Primary user:** sales rep, especially one who inherited an account.
- **Secondary:** sales manager (risk warnings) and finance (discount discipline).
- **Demo persona:** "Priya", a new rep who just inherited the fintech account Acme Payments.

## 4. Solution overview (mechanism, not buzzwords)
One Hindsight memory bank holds every deal as text: call notes, objections, competitor, discount, concessions, stakeholders, outcome, and win/loss reason. Four actions follow the same pattern: **recall relevant memories → one LLM call with those memories → structured answer with citations.**

| Action | Input | Output |
|---|---|---|
| **Brief** | account name | promises made, objections, stakeholders, preferences, open follow-ups |
| **Advise** | deal facts + discount request | discount band, trade-offs that won, past deals that lost, confidence |
| **Risk** | live deal facts | risk level + the past lost deals it resembles + next best action |
| **Close** | outcome + reason | retains outcome and a one-line lesson, so later answers change |

**The learning loop:** a closed deal is retained, so the next advice and warnings can cite it.

## 5. Why this wins
- **Novelty:** [ASSUMPTION] many teams will build a single-purpose deal or discount bot. This covers the deal lifecycle and feeds lost-deal lessons back into the next decision.
- **Memory is the star:** without recall the answer is generic; with it, the answer cites your own past deals. Judges see the difference in one toggle. [FACT: memory is 25% of the score, hackathon brief]
- **Impact:** targets margin, pipeline effort and continuity. Dollar figures are simulated and labeled.
- **Feasibility:** text-only data, no external integrations, one bank, one LLM call per action.
- **Demo:** the same question with memory OFF then ON, then close a deal and watch the answer change.

## 6. Scope

### 6.1 In scope
- Synthetic dataset of 60 deals (45 seeded into memory, 15 held out for backtest)
- Endpoints: `/brief`, `/advise`, `/risk`, `/close`, `/health`
- Web UI: chat box, memory panel (exact past deals used), risk badge, Close Deal form, memory ON/OFF toggle
- Backtest script + one chart
- README explaining how Hindsight is used

### 6.2 Out of scope
- Real CRM integration, login/auth, multi-tenant teams
- Sending real emails
- Model fine-tuning
- Mobile layout

### 6.3 Stretch goals
- Outbound email draft using lessons from lost deals
- RFP bid/no-bid verdict
- "Handover card" export for an inherited account

---

## 7. Architecture

### 7.1 High-level diagram
```mermaid
flowchart LR
  UI[Web UI - React] -->|REST| API[FastAPI backend]
  API --> ORCH[Orchestrator: recall -> prompt -> validate]
  ORCH -->|recall / retain| HS[(Hindsight bank: sales-team)]
  ORCH -->|JSON prompt| LLM[Groq LLM]
  SEED[seed.py / backtest.py] -->|retain| HS
  ORCH --> CACHE[(cache/demo.json)]
```

### 7.2 Components and responsibilities
- **Web UI:** collects input, shows the answer, citations, risk badge, memory toggle.
- **FastAPI backend:** the endpoints, input validation, error handling.
- **Orchestrator:** builds recall queries and tag filters, trims recalled text, calls the LLM, validates JSON, retries once, falls back to the cache.
- **Hindsight bank:** the only long-term store. Retain for new deals and outcomes, recall for retrieval.
- **Seed script:** loads 45 synthetic deals.
- **Backtest script:** compares agent recommendations with actual discounts on 15 held-out deals.

### 7.3 Data flow
1. **Seed (once):** `data/deals.json` → `seed.py` → `retain` one entry per deal with tags (industry, competitor, outcome, account).
2. **Advise:** UI sends deal facts → orchestrator runs `recall` (query built from the facts, tag-filtered by industry) → LLM gets deal facts + recalled text → returns JSON `{discount_band, concessions, lost_deal_warnings, confidence, cited_deal_ids}` → UI shows the answer and memory panel.
3. **Risk:** same flow; the recall query describes the engagement pattern (few contacts, no economic buyer); output is risk level + similar losses.
4. **Brief:** recall by account tag; LLM summarizes promises, objections, stakeholders.
5. **Close:** form → LLM writes a one-sentence lesson → `retain` outcome + lesson with the deal's tags → next `/advise` can cite it.
6. **Memory OFF toggle:** skips `recall`, so the LLM answers generically. Optional: point at an empty second bank.

### 7.4 Tech stack, reason, fallback
| Choice | Reason | Fallback |
|---|---|---|
| Hindsight Cloud | no Docker, promo credits [FACT: brief] | local Docker compose → `hindsight-all` embedded mode [FACT: Hindsight README] |
| `hindsight-client` (Python) | retain / recall / reflect [FACT: Hindsight README] | Node client `@vectorize-io/hindsight-client` |
| Groq `openai/gpt-oss-120b` | fast, recommended [FACT: brief] | `qwen/qwen3-32b` → cached demo answers |
| JSON-output prompts, **no function calling** | organizers warn about function-calling errors [FACT: brief]; Python orchestrates the steps itself | retry once → lenient JSON extractor → cache |
| `recall` in live path, `reflect` only for an optional "lessons summary" button | Hindsight skills docs describe reflect as an expensive multi-iteration loop [FACT: hindsight-skills repo] | drop the button |
| Tags on every retained deal | scoped recall by industry/competitor/account; `tags` + `tags_match="any_strict"` shown in a third-party cheat sheet [FACT: devhints.io/hindsight] | filter in Python after recall |
| FastAPI | quick, typed | Flask |
| React (Vite) | designer can iterate fast | single static HTML page with `fetch` |
| Band desktop | mandatory; tracks coding agents during the build | screenshots as evidence |

**Verify before coding (UNKNOWN):** Cloud base URL and `api_key` argument, `retain` params (`context`, `timestamp`, `tags`, `document_id`), `recall` params (`budget`, `max_tokens`, `tags`, `tags_match`) and the **shape of the recall result**. Do this in Phase 0 inside `hello_memory.py`.

---

## 8. Repo structure
```
deal-memory/
├── README.md                # Hindsight usage explained, setup, demo steps
├── PROJECT_PLAN.md
├── .env.example             # HINDSIGHT_API_KEY, HINDSIGHT_BASE_URL, GROQ_API_KEY
├── .gitignore               # .env, node_modules, __pycache__
├── backend/
│   ├── main.py              # FastAPI app, endpoints
│   ├── memory.py            # Hindsight wrapper: retain_deal(), recall_deals()
│   ├── llm.py               # Groq call, JSON parse, retry, fallback model
│   ├── prompts.py           # brief / advise / risk / lesson prompts
│   ├── orchestrator.py      # recall -> prompt -> validate -> response
│   └── cache/demo.json      # known-good answers for the golden path
├── data/
│   ├── generate_deals.py    # LLM-assisted generator
│   ├── deals.json           # 60 deals (45 seed, 15 holdout)
│   └── PATTERNS.md          # the seeded causal patterns
├── scripts/
│   ├── hello_memory.py      # Phase 0 smoke test
│   ├── seed.py              # retain deals into Hindsight
│   └── backtest.py          # holdout evaluation + chart data
├── frontend/                # React (Vite): Chat, MemoryPanel, RiskBadge, CloseDealForm
├── tests/                   # smoke + golden tests
└── docs/                    # screenshots, Band screenshot, architecture image
```

---

## 9. Phase-by-phase plan

### Phase 0 — Setup
- **Goal:** everyone can run the stack, and a retain/recall round trip works.
- **Tasks**
  - Dev A: Hindsight Cloud signup, promo code, API key, `hello_memory.py`. 1.5h
  - Dev B: Groq key, `llm.py` JSON helper with retry. 1.5h
  - Designer: install Band desktop, repo setup, wireframe 3 screens. 1.5h
- **Owner:** all | **Time:** 0:00–2:00
- **Deliverable:** repo with `.env.example`, working `hello_memory.py`, working LLM JSON call, wireframes.
- **Definition of done:** a note retained via Hindsight is recalled by a natural-language query, the recall result shape is documented in a code comment, and the LLM returns parseable JSON.
- **Checkpoint C0 (2:00):** if Cloud is blocked, switch to local Docker or embedded mode now.

### Phase 1 — Core MVP
- **Goal:** one working loop: seeded memory → advise → cited answer in the UI.
- **Tasks**
  - Designer: define 4 patterns in `PATTERNS.md`, generate 60 deals, hand-edit for realism. 4h
  - Dev A: `memory.py` and `seed.py`. 3h
  - Dev B: `/advise` endpoint and prompt. 4h
  - Dev B + Designer: chat UI and memory panel. 4h
- **Time:** 2:00–12:00
- **Deliverable:** UI where the rep types a deal request and gets a discount band with cited deals.
- **Definition of done:** the Acme query cites at least 3 past deals matching the Nimbus pattern.
- **Checkpoints:** C1 (6:00) `curl /advise` works; C2 (12:00) end-to-end through the UI.

### Phase 2 — Demo-critical features
- **Goal:** everything the demo story needs.
- **Tasks**
  - Dev A: `/brief`, `/risk`, `/close`. 5h
  - Dev B: Close Deal form, memory toggle, risk badge. 5h
  - Designer: Priya/Acme story data (account history, promises, single contact). 3h
  - Dev A: demo cache for the golden path. 1h
- **Time:** 12:00–22:00
- **Deliverable:** all four actions work in the UI; closing a deal changes the next answer.
- **Definition of done:** after logging a lost deal, `/advise` on a similar deal cites that new deal.
- **Checkpoints:** C3 (16:00) Close → re-ask changes the answer; C4 (22:00) **feature freeze**.

### Phase 3 — Polish and demo prep
- **Goal:** reliable, good-looking, rehearsed.
- **Tasks**
  - Dev A: `backtest.py` and chart data. 3h
  - Dev B: error and loading states, retry behavior, tests. 3h
  - Designer: visual polish, README draft, screenshots, article outline. 4h
  - All: record a fallback demo video, rehearse twice.
- **Time:** 22:00–31:00
- **Deliverable:** stable app, backtest chart, fallback video.
- **Definition of done:** the demo script runs 3 times in a row with no manual fixes.
- **Checkpoint:** C5 (28:00) full demo run-through.

### Phase 4 — Submission
- **Goal:** everything required is submitted.
- **Tasks:** repo cleanup, README, final video, content deliverables per member, Band screenshot, submission form.
- **Time:** 31:00–36:00
- **Deliverable:** the complete package in section 17.
- **Definition of done:** every checklist item ticked.
- **Checkpoint:** C6 (34:00) submit early, polish after.

---

## 10. Hour-by-hour timeline
| Time | Owner | Task | Deliverable | Checkpoint |
|---|---|---|---|---|
| 0:00–0:30 | All | Kickoff, create repo, read this plan and the Content Guide | repo | — |
| 0:30–2:00 | Dev A | Hindsight Cloud, promo, `hello_memory.py` | retain/recall works | C0 |
| 0:30–2:00 | Dev B | Groq key, JSON helper with retry | `llm.py` | C0 |
| 0:30–2:00 | Designer | Install Band desktop, wireframes | wireframes + Band screenshot | C0 |
| 2:00–6:00 | Designer | Seeded patterns + 60 deals | `deals.json`, `PATTERNS.md` | C1 |
| 2:00–5:00 | Dev A | `memory.py`, `seed.py` | 45 deals retained | C1 |
| 2:00–6:00 | Dev B | `/advise` + prompt | JSON answer with cited deals | C1 |
| 6:00–10:00 | Dev B | Chat UI + memory panel | UI shell | — |
| 6:00–10:00 | Dev A | `/brief` | account briefing | — |
| 6:00–10:00 | Designer | Hand-edit data, style UI | polished data + styles | — |
| 10:00–12:00 | All | Integrate UI + API | end-to-end advise | C2 |
| 12:00–16:00 | Dev A | `/close` (outcome + lesson retain) | closing changes memory | C3 |
| 12:00–16:00 | Dev B | Close Deal form + refresh | form works | C3 |
| 12:00–16:00 | Designer | Priya/Acme story data | demo account | C3 |
| 16:00–20:00 | Dev A | `/risk` | risk output | — |
| 16:00–20:00 | Dev B | Memory toggle + risk badge | toggle + badge | — |
| 20:00–22:00 | Dev A | Demo cache for golden path | `cache/demo.json` | C4 (freeze) |
| 22:00–26:00 | Dev A | `backtest.py` + chart data | backtest numbers | — |
| 22:00–26:00 | Dev B | Errors, loading, tests | stable app | — |
| 22:00–26:00 | Designer | Polish, README, screenshots | README draft | — |
| 26:00–28:00 | All | Full demo run-through | issue list | C5 |
| 28:00–31:00 | All | Fix issues, record fallback video | video | — |
| 31:00–34:00 | Each member | Article, social post, video | content deliverables | C6 |
| 34:00–36:00 | All | Final repo check, submit | submission | Done |

Take sleep at checkpoints, not in the middle of a task.

---

## 11. Working demo path (minimum shippable demo)
If 50% of features are cut, this still runs:
1. `/advise` with memory ON and OFF for the Acme request.
2. Memory panel showing the cited deals.
3. Close Deal → ask again → answer changes.

This needs only `seed.py`, `/advise`, `/close` and a minimal UI. Brief, risk, backtest and the chart can be dropped.

## 12. 90-second demo script
- **0:00–0:15 Problem:** "Priya inherited Acme. The old rep left. Acme wants 20% off and she has nothing to go on."
- **0:15–0:35 Without memory:** toggle OFF, ask. Generic answer: "10–15% is typical."
- **0:35–1:00 With memory:** toggle ON. Brief shows the promised price review and the security worry. Advice: "6 similar deals vs Nimbus: about 10% + a 24-month term won 4; deals above 18% were lost." Memory panel shows the exact deals. Risk badge: "Only one contact so far, similar to 4 past losses."
- **1:00–1:15 Learning:** log a lost deal with the reason, ask again, and the new deal is cited.
- **1:15–1:30 Impact and ask:** show the backtest chart, labeled simulated. "Hindsight memory is the engine. We'd pilot this on a real CRM export."

---

## 13. Metrics and success criteria
- Advise answer cites at least 3 relevant past deals in the demo query.
- Memory ON vs OFF answers visibly differ.
- After `/close`, the next similar answer cites the new deal (pass/fail).
- Backtest on 15 held-out deals: report how often the recommended discount band is lower than the discount actually given on **won** deals, and how often the recommended band avoids the range where lost deals clustered. This is simulated and not proof of causation.
- Response time under 8s for p95 [ASSUMPTION: depends on Groq latency].
- Demo script runs 3 times in a row without manual fixes.

## 14. Testing plan
- **Smoke tests (pytest):** each endpoint returns valid JSON for 3 known inputs.
- **Golden tests:** the Acme advise query cites the seeded Nimbus deals.
- **Memory test:** retain a fake deal, recall it, check it appears. Run before every demo.
- **Failure tests:** invalid LLM JSON → retry → cache; Hindsight timeout → clear UI error; empty recall → low-confidence answer.
- **Pre-submission:** fresh clone, follow the README, run the demo on a second machine.

---

## 15. Risks and mitigations
| Risk | Likelihood | Severity | Mitigation | Owner |
|---|---|---|---|---|
| Hindsight parameter names or result shape differ from assumptions | Medium | Medium | Read docs in Phase 0, test in `hello_memory.py`, ask in Slack | Dev A |
| Synthetic data looks fake, so learning is not visible | High | High | Seed 4 explicit patterns, hand-edit deals, realistic names and numbers | Designer |
| LLM returns malformed JSON | Medium | Medium | No function calling, JSON-only prompts, one retry, lenient parser, cache fallback | Dev B |
| Groq rate limit or outage during the demo | Medium | High | Fallback model, `demo.json` cache, recorded video | Dev B |
| Scope creep | High | High | Feature freeze at 22:00, follow the cut-list | Dev A |
| Hindsight Cloud access problem | Low | High | Local Docker or embedded mode at C0 | Dev A |
| Backtest claim looks overstated | Medium | Medium | Label synthetic, describe the method, avoid "proven" | Designer |
| Advice from few deals misleads | Medium | Medium | Always show count of supporting deals and a confidence label | Dev B |
| Content deliverables forgotten | Medium | Medium | Dedicated 31:00–34:00 block, Content Guide read at kickoff | All |

## 16. Cut-list (drop in this order)
1. Stretch goals (outbound draft, RFP verdict, handover card)
2. Backtest chart (keep the script only if done)
3. `/risk` endpoint and badge
4. `/brief` endpoint
5. UI polish
6. Memory ON/OFF toggle → replace with two pre-recorded screenshots

**Never cut:** `/advise`, `/close`, memory panel.

## 17. Submission checklist
- [ ] GitHub repo public, clean code, README explaining how Hindsight is used (retain, recall, tags, bank layout)
- [ ] Demo video recorded
- [ ] Live demo tested on the presentation machine
- [ ] Explanation of Hindsight memory usage written
- [ ] Band desktop usage screenshot
- [ ] Each member's Article, Social Media post and Video per the official Content Guide (details UNKNOWN until read)
- [ ] `.env` and secrets not committed
- [ ] Synthetic data clearly labeled as synthetic

## 18. Open assumptions and unknowns
- Team of 3 and 36 hours are assumed.
- Content Guide requirements: UNKNOWN until read.
- Hindsight Cloud base URL, auth argument, exact parameter names and recall result shape: UNKNOWN, check docs.
- Whether judges require evidence of Band usage: UNKNOWN. Keep a screenshot anyway.
- Whether Groq limits affect the demo: UNKNOWN, test with realistic call volume.
- All numbers shown are simulated.

## 19. Final go/no-go line
**GO:** build Deal Memory. Start with Phase 0, and do not touch anything beyond `/advise` and `/close` until C2 passes.

---

# APPENDIX A — Seeded patterns (what the data must contain)

The learning only looks real if the data contains clear, findable patterns. Put these into `data/PATTERNS.md` and make `generate_deals.py` produce them.

| # | Pattern | Seed rule | What the agent should discover |
|---|---|---|---|
| P1 | **Nimbus price war** | Fintech deals vs competitor "Nimbus": 6 deals at 8–11% discount + 24-month term → 4 won. 4 deals at 18%+ → all lost. | "Term-length trade beats a deep discount against Nimbus." |
| P2 | **Single-threaded deals** | Deals with only 1 contact and no economic buyer: 5 of 6 lost. | "Get a second stakeholder before pushing price." |
| P3 | **Security objection** | Fintech deals where the buyer raised security audits: those that shared the SOC 2 report early won. | "Offer the audit report before the pricing call." |
| P4 | **Late follow-up** | Deals with a promised follow-up missed by 7+ days: mostly lost or stalled. | "Open follow-ups are a risk signal." |

Add noise: roughly 20% of deals do not follow any pattern, so it does not look rigged.

## Deal schema (`data/deals.json`)
```json
{
  "deal_id": "D-0007",
  "account": "Finwave Payments",
  "industry": "fintech",
  "rep": "Rahul Mehta",
  "deal_size_usd": 58000,
  "competitor": "Nimbus",
  "stakeholders": ["CFO", "Head of IT"],
  "num_contacts": 2,
  "objections": ["security audit", "price"],
  "promises": ["price review in June"],
  "discount_pct": 10,
  "concessions": ["24-month term", "free onboarding"],
  "outcome": "won",
  "reason": "Offered 24-month term at 10% and shared SOC 2 report before pricing call",
  "call_notes": "Short 3 to 5 sentence realistic summary of the calls...",
  "holdout": false
}
```
Use real-sounding company names and rep names. Vary deal sizes between $15k and $120k. Include 2–3 call-note sentences that mention the pattern in natural language, since recall works on text.

## How a deal is turned into memory text
Retain one text block per deal, written like a sales note, and add tags:
```
Deal D-0007, Finwave Payments (fintech, $58,000). Competitor: Nimbus.
Contacts: 2 (CFO, Head of IT). Objections: security audit, price.
Promises: price review in June.
Discount given: 10% with 24-month term and free onboarding.
Outcome: WON. Reason: shared SOC 2 report before the pricing call.
Notes: ...
```
Tags: `industry:fintech`, `competitor:nimbus`, `outcome:won`, `account:finwave`, `deal:D-0007`.

---

# APPENDIX B — Starter code skeletons

> These are skeletons. **Verify every Hindsight call against the docs first.** The method names `retain` and `recall` and the `bank_id`, `content`, `query` arguments appear in the Hindsight README [FACT]. Everything marked `TODO-VERIFY` is unconfirmed.

## `.env.example`
```
HINDSIGHT_API_KEY=your_key_here
HINDSIGHT_BASE_URL=TODO-VERIFY-cloud-url-from-docs
GROQ_API_KEY=your_groq_key
BANK_ID=sales-team
```

## `scripts/hello_memory.py` (Phase 0 smoke test)
```python
import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

# TODO-VERIFY: how Cloud auth is passed (api_key argument name) and the base URL.
client = Hindsight(
    base_url=os.environ["HINDSIGHT_BASE_URL"],
    # api_key=os.environ["HINDSIGHT_API_KEY"],  # TODO-VERIFY
)

BANK = os.environ.get("BANK_ID", "sales-team")

client.retain(bank_id=BANK, content="Acme Payments wants 20% off and is also talking to Nimbus.")
result = client.recall(bank_id=BANK, query="What does Acme want?")

# TODO-VERIFY: print the result and document its shape here.
print(result)
```

## `backend/memory.py`
```python
import os
from hindsight_client import Hindsight

BANK = os.environ.get("BANK_ID", "sales-team")
client = Hindsight(base_url=os.environ["HINDSIGHT_BASE_URL"])  # TODO-VERIFY auth

def deal_to_text(d: dict) -> str:
    return (
        f"Deal {d['deal_id']}, {d['account']} ({d['industry']}, ${d['deal_size_usd']:,}). "
        f"Competitor: {d['competitor']}. Contacts: {d['num_contacts']} ({', '.join(d['stakeholders'])}). "
        f"Objections: {', '.join(d['objections'])}. Promises: {', '.join(d['promises'])}. "
        f"Discount given: {d['discount_pct']}% with {', '.join(d['concessions']) or 'no concessions'}. "
        f"Outcome: {d['outcome'].upper()}. Reason: {d['reason']}. Notes: {d['call_notes']}"
    )

def retain_deal(d: dict):
    tags = [
        f"industry:{d['industry']}",
        f"competitor:{d['competitor'].lower()}",
        f"outcome:{d['outcome']}",
        f"account:{d['account'].lower().replace(' ', '-')}",
        f"deal:{d['deal_id']}",
    ]
    # TODO-VERIFY: `tags` argument on retain (shown in a third-party cheat sheet).
    return client.retain(bank_id=BANK, content=deal_to_text(d), tags=tags)

def recall_deals(query: str, tags=None, max_tokens: int = 4000):
    # TODO-VERIFY: `tags`, `tags_match`, `max_tokens` arguments, and the result shape.
    kwargs = {"bank_id": BANK, "query": query}
    if tags:
        kwargs["tags"] = tags
        kwargs["tags_match"] = "any_strict"
    return client.recall(**kwargs)

def memories_to_text(result) -> list[str]:
    """Convert a recall result to a list of plain-text memories.
    TODO-VERIFY: adjust this once the real result shape is known."""
    items = getattr(result, "results", result)
    return [getattr(m, "text", str(m)) for m in items]
```

## `backend/llm.py`
```python
import os, json, re
from groq import Groq

client = Groq(api_key=os.environ["GROQ_API_KEY"])
PRIMARY = "openai/gpt-oss-120b"
FALLBACK = "qwen/qwen3-32b"

def _extract_json(text: str):
    text = re.sub(r"```json|```", "", text).strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("no JSON object found")
    return json.loads(text[start:end + 1])

def ask_json(system: str, user: str, model: str = PRIMARY, retries: int = 1) -> dict:
    last_err = None
    for attempt in range(retries + 1):
        try:
            resp = client.chat.completions.create(
                model=model,
                messages=[{"role": "system", "content": system},
                          {"role": "user", "content": user}],
                temperature=0.2,
            )
            return _extract_json(resp.choices[0].message.content)
        except Exception as e:
            last_err = e
            if attempt == retries and model == PRIMARY:
                return ask_json(system, user, model=FALLBACK, retries=0)
    raise last_err
```
No function calling is used, so the "function-calling error" warning from the organizers does not apply to this path.

## `backend/prompts.py` (the core of the product)
```python
ADVISE_SYSTEM = """You are a deal desk advisor for a sales team.
Use ONLY the PAST DEALS provided. Do not invent deals or numbers.
If fewer than 3 relevant deals exist, set confidence to "low".
Return ONLY a JSON object with these keys:
{
  "discount_band": "e.g. 9-11%",
  "recommended_concessions": ["..."],
  "what_lost": ["short description of deals that lost and why"],
  "advice": "2-3 plain sentences for the rep",
  "confidence": "low|medium|high",
  "supporting_deal_count": 0,
  "cited_deal_ids": ["D-0001"]
}"""

RISK_SYSTEM = """You assess whether a live deal looks like past lost deals.
Use ONLY the PAST DEALS provided. Return ONLY JSON:
{"risk_level": "low|medium|high", "why": ["..."], "similar_lost_deal_ids": ["..."], "next_best_action": "..."}"""

BRIEF_SYSTEM = """You brief a sales rep before a call using ONLY the notes provided.
Return ONLY JSON:
{"promises": ["..."], "objections": ["..."], "stakeholders": ["..."], "preferences": ["..."], "open_follow_ups": ["..."], "summary": "2 sentences"}"""

LESSON_SYSTEM = """Turn a closed-deal form into ONE sentence lesson that a rep could reuse.
Return ONLY JSON: {"lesson": "..."}"""

GENERIC_SYSTEM = """You are a sales advisor with NO access to company history.
Give generic advice. Return ONLY the same JSON shape as the advise prompt,
with confidence "low", supporting_deal_count 0 and cited_deal_ids []."""
```

## `backend/orchestrator.py`
```python
from memory import recall_deals, memories_to_text, retain_deal
from llm import ask_json
import prompts, json

def advise(deal: dict, memory_on: bool = True) -> dict:
    if not memory_on:
        return {"answer": ask_json(prompts.GENERIC_SYSTEM, json.dumps(deal)), "memories": []}
    query = (f"{deal['industry']} deal against {deal.get('competitor','a competitor')}, "
             f"customer asks for {deal['discount_ask_pct']}% discount, objections: {deal.get('objections', [])}")
    mems = memories_to_text(recall_deals(query, tags=[f"industry:{deal['industry']}"]))
    user = f"NEW DEAL:\n{json.dumps(deal)}\n\nPAST DEALS:\n" + "\n---\n".join(mems)
    return {"answer": ask_json(prompts.ADVISE_SYSTEM, user), "memories": mems}

def close_deal(form: dict) -> dict:
    lesson = ask_json(prompts.LESSON_SYSTEM, json.dumps(form))["lesson"]
    form["reason"] = f"{form.get('reason','')} Lesson: {lesson}"
    retain_deal(form)
    return {"lesson": lesson}
```
Add the same pattern for `brief` (recall by account tag) and `risk`.

## `backend/main.py`
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import orchestrator

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class AdviseReq(BaseModel):
    account: str
    industry: str
    deal_size_usd: int
    competitor: str | None = None
    discount_ask_pct: int
    objections: list[str] = []
    memory_on: bool = True

@app.get("/health")
def health(): return {"ok": True}

@app.post("/advise")
def advise(req: AdviseReq):
    return orchestrator.advise(req.model_dump(), memory_on=req.memory_on)

@app.post("/close")
def close(form: dict):
    return orchestrator.close_deal(form)
```
Run with `uvicorn main:app --reload --port 8000` from `backend/`.

## `scripts/seed.py`
```python
import json, sys
sys.path.insert(0, "backend")
from memory import retain_deal

deals = json.load(open("data/deals.json"))
for d in deals:
    if not d.get("holdout"):
        retain_deal(d)
        print("retained", d["deal_id"])
```

## `scripts/backtest.py` (outline)
1. Load the 15 `holdout` deals.
2. For each deal, call `advise()` with memory ON, using the deal's facts but hiding the outcome.
3. Parse the lower and upper bound from `discount_band`.
4. Compare with the actual discount given.
5. Report: (a) on won deals, how often the recommended band is lower than the actual discount, (b) how often the recommended band avoids the range where lost deals clustered, and (c) the average points of discount saved.
6. Write `docs/backtest.json` for the chart.
7. Label output: **"Simulated on synthetic data. Illustrative, not causal."**

---

# APPENDIX C — Golden demo script data (Priya / Acme)

Create this account in `deals.json` (or a separate `demo_account.json`) so the demo is repeatable:

- **Account:** Acme Payments, fintech, $60,000, competitor Nimbus
- **History:** previous rep Rahul left. Notes mention: price review promised for June, CFO worried about security audits, prefers short emails, only one contact (the Head of Ops) so far.
- **Demo request:** "Acme wants 20% off. They are also talking to Nimbus."
- **Expected memory-ON answer:** discount band about 9–11%, 24-month term, share SOC 2 report early, warning that 18%+ deals lost against Nimbus, risk: single-threaded deal.
- **Expected memory-OFF answer:** "10–15% is typical, be careful."
- **Close step:** log a lost deal "Orbit Finance, 19% discount, lost to Nimbus, single contact". Re-ask, and the answer should cite Orbit.

Save the memory-ON and memory-OFF outputs to `backend/cache/demo.json` once they look good, and use them as the fallback if the live call fails.

---

# APPENDIX D — README outline (required: explain how Hindsight is used)

1. **What it is** (one paragraph)
2. **Demo GIF / screenshot**
3. **How Hindsight memory is used**
   - One bank: `sales-team`
   - What is retained: deals (as text), outcomes, lessons
   - Tags used: industry, competitor, outcome, account, deal ID
   - What is recalled and when: advise, risk, brief
   - Before/after: memory OFF vs ON, and the effect of closing a deal
   - Why recall (not reflect) in the live path
4. **Architecture diagram**
5. **Setup** (env vars, install, seed, run)
6. **Backtest results** (labeled synthetic)
7. **Limitations** (synthetic data, small sample, not causal)
8. **Team** and links to content deliverables

---

# APPENDIX E — Content deliverables (required for every member)

The rules say all team members must complete an **Article, Social Media post and Video** per the official Content Guide [FACT: hackathon brief]. The guide's exact requirements are UNKNOWN until you open it.

Suggested split so nobody is stuck at the last minute:

| Member | Article angle | Social post angle | Video |
|---|---|---|---|
| Dev A | "How we used Hindsight retain/recall/tags to give a sales agent memory" | the technical learning | short screen recording of the memory flow |
| Dev B | "Making an LLM answer in strict JSON and survive failures" | the engineering story | demo of memory ON vs OFF |
| Designer | "Designing a memory panel so users can trust AI advice" | the before/after visual | short pitch video with the story |

Write outlines during Phase 3 and finish in the 31:00–34:00 block.
