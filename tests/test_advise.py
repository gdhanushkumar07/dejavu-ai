from types import SimpleNamespace
from unittest.mock import MagicMock

from fastapi.testclient import TestClient
from backend import llm, orchestrator
from backend.main import app

client = TestClient(app)
ACME = dict(account="Acme Payments", industry="fintech", deal_size_usd=60000,
            competitor="Nimbus", discount_ask_pct=20)


def test_acme_retries_and_rejects_invented_citations(monkeypatch):
    import json
    evidence = [dict(deal_id=f"D-{n:04}", text="synthetic fixture") for n in range(1, 4)]
    ids = [row["deal_id"] for row in evidence]
    recall = MagicMock(side_effect=[evidence, []])
    monkeypatch.setattr(orchestrator, "recall_deals", recall)
    monkeypatch.setattr(llm, "dotenv_values", lambda *a, **kw: {"GROQ_API_KEY": "fixture"})
    groq = MagicMock()
    monkeypatch.setattr(llm, "Groq", groq)
    create = groq.return_value.__enter__.return_value.chat.completions.create
    valid = dict(discount_band="9–11%", recommended_concessions=["24-month term"],
                 what_lost=[], advice="Offer a term trade.", confidence="medium",
                 supporting_deal_count=3, cited_deal_ids=ids)
    outputs = ["invalid", json.dumps(dict(valid, cited_deal_ids=["D-9999"])), json.dumps(valid)]
    create.side_effect = [SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=v))])
                          for v in outputs]
    response = client.post("/advise", json=ACME)
    assert response.status_code == 200
    assert response.json() == {"answer": valid, "memories": evidence}
    assert recall.call_args_list[0].args[1] == ["industry:fintech", "competitor:nimbus"]
    assert [call.kwargs["model"] for call in create.call_args_list] == [llm.PRIMARY, llm.PRIMARY, llm.FALLBACK]


def test_cache_matches_acme_request_and_memory_mode(monkeypatch):
    monkeypatch.setattr(orchestrator, "ask_json", MagicMock(side_effect=RuntimeError("offline")))
    monkeypatch.setattr(orchestrator, "recall_deals", MagicMock(side_effect=RuntimeError("offline")))
    for mode in (True, False):
        body = client.post("/advise", json=dict(ACME, memory_on=mode)).json()
        assert body["source"] == "demo_cache"
        assert bool(body["memories"]) == mode
    assert client.post("/advise", json=dict(ACME, account="Different account")).status_code == 503
