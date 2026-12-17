# Dejavu AI

Dejavu AI recommends sales concessions using comparable synthetic deals retained in the Hindsight sales-team bank. Each seed deal has a stable document ID and industry, competitor, outcome, account and deal tags. Advice uses recalled source text, checks citations against retrieved document IDs, and returns the cited evidence. Set memory_on to false for generic advice.

From the repository root, create a Python 3.12 virtual environment, then run the following commands with it active. Copy .env.example to .env and fill both API keys before the live checks.

```sh
pip install -r requirements.txt
npm ci --prefix frontend
python scripts/hello_memory.py
python -m backend.llm
python data/generate_deals.py
python scripts/seed.py
uvicorn backend.main:app --port 8011
```

Run `npm run dev --prefix frontend` in a second terminal and open the Vite URL. The dev server proxies /api to FastAPI on port 8011. Production hosting needs the same proxy or an equivalent reverse proxy.

The workspace starts at Deal Advisor with Priya’s inherited Acme Payments account. Accounts recalls the tagged handover. Risk Intelligence compares engagement and pricing with retained losses. Close & Learn retains a stable document ID, the submitted outcome and a generated lesson. Subsequent matching recommendations retrieve close lessons alongside earlier deals. Memory Explorer shows the source records for each answer in the browser session.

For an already seeded bank, `python scripts/seed.py --handover-only` refreshes the demo account. The golden Acme request can use a labeled snapshot from backend/cache/demo.json if a provider fails. All amounts and outcomes are synthetic.
