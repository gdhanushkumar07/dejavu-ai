import json
from pathlib import Path
from unittest.mock import MagicMock

from fastapi.testclient import TestClient
import pytest

from backend import llm, orchestrator
from backend.main import app
from scripts.backtest import band, predict

client = TestClient(app)
root = Path(__file__).resolve().parents[1]
demo = json.loads((root / "backend/cache/demo.json").read_text())
acme = demo["request"]
deals = json.loads((root / "data/deals.json").read_text())


def answer_with(monkeypatch, answer):
    def ask(system, user, validate):
        return validate(answer)
    monkeypatch.setattr(orchestrator, "ask_json", ask)


def test_acme_golden(monkeypatch):
    evidence = demo["on"]["memories"]
    recall = MagicMock(side_effect=[evidence, []])
    monkeypatch.setattr(orchestrator, "recall_deals", recall)
    answer_with(monkeypatch, demo["on"]["answer"])
    result = client.post("/advise", json=acme).json()
    assert "source" not in result
    ids = set(result["answer"]["cited_deal_ids"])
    assert ids == {m["deal_id"] for m in result["memories"]}
    assert len(ids) >= 3
    assert ids <= {d["deal_id"] for d in deals if not d["holdout"]
                   and d["industry"] == "fintech" and d["competitor"] == "Nimbus"}


def test_brief_and_health(monkeypatch):
    assert client.get("/health").json() == {"ok": True}
    recall = MagicMock(return_value=[{"deal_id": "ACME-HANDOVER", "text": "June review"}])
    monkeypatch.setattr(orchestrator, "recall_deals", recall)
    answer_with(monkeypatch, dict(summary="June review", promises=["June review"], objections=[],
                                  stakeholders=[], preferences=[], open_follow_ups=[]))
    result = client.post("/brief", json={"account": "Acme Payments"})
    assert result.json()["answer"]["promises"] == ["June review"]
    assert recall.call_args.args[1] == ["account:acme-payments"]


def test_risk(monkeypatch):
    loss = {"deal_id": "D-0008", "text": "Lost to Nimbus"}
    recall = MagicMock(return_value=[loss])
    monkeypatch.setattr(orchestrator, "recall_deals", recall)
    answer_with(monkeypatch, dict(risk_level="high", why=["Similar loss"],
                                  similar_lost_deal_ids=["D-0008"], next_best_action="Ask about integration"))
    result = client.post("/risk", json=acme)
    assert result.json()["memories"] == [loss]
    assert "outcome:lost" in recall.call_args.args[1]


def test_close(monkeypatch):
    memory = MagicMock()
    monkeypatch.setattr(orchestrator, "connect", lambda: (memory, "sales-team"))
    answer_with(monkeypatch, {"lesson": "Involve a second buyer."})
    payload = dict(account="Orbit Finance", industry="fintech", competitor="Nimbus", outcome="lost",
                   discount_pct=19, num_contacts=1, reason="Lost to Nimbus")
    result = client.post("/close", json=payload).json()
    args, kwargs = memory.retain.call_args
    assert result["deal_id"] == kwargs["document_id"]
    assert result["lesson"] in args[1]
    assert {"record:close", "account:orbit-finance", "outcome:lost"} <= set(kwargs["tags"])


def test_timeout(monkeypatch):
    monkeypatch.setattr(orchestrator, "recall_deals", MagicMock(side_effect=TimeoutError))
    assert client.post("/advise", json=acme).json()["source"] == "demo_cache"
    assert client.post("/risk", json=acme).status_code == 503


def test_empty_recall(monkeypatch):
    monkeypatch.setattr(orchestrator, "recall_deals", MagicMock(return_value=[]))
    answer_with(monkeypatch, dict(demo["off"]["answer"], confidence="high"))
    result = client.post("/advise", json=acme).json()
    assert "source" not in result and not result["memories"]
    assert result["answer"]["confidence"] == "low"
    assert client.post("/brief", json={"account": "Unknown"}).json()["answer"] is None


def test_malformed_json_exhausts_models(monkeypatch):
    groq = MagicMock()
    monkeypatch.setattr(llm, "Groq", groq)
    monkeypatch.setattr(llm, "dotenv_values", lambda *a, **kw: {"GROQ_API_KEY": "fixture"})
    create = groq.return_value.__enter__.return_value.chat.completions.create
    create.return_value.choices[0].message.content = "{broken"
    result = client.post("/advise", json=dict(acme, memory_on=False)).json()
    assert result["source"] == "demo_cache"
    assert create.call_count == 3


def test_holdout_blinding(monkeypatch):
    held = [d for d in deals if d["holdout"]]
    report = json.loads((root / "docs/backtest.json").read_text())
    assert len(report["rows"]) == len(held) == 15
    assert {r["deal_id"] for r in report["rows"]} == {d["deal_id"] for d in held}
    mock = MagicMock(return_value=demo["on"])
    monkeypatch.setattr("scripts.backtest.advise", mock)
    predict(held[0])
    assert set(mock.call_args.args[0]) == {"industry", "account", "competitor", "objections",
                                          "deal_size_usd", "discount_ask_pct", "memory_on"}
    assert band("9% – 11%") == (9, 11)
    with pytest.raises(ValueError):
        band("20-10%")


def test_demo_close_isolated_from_team_and_other_sessions(monkeypatch):
    from uuid import uuid4

    memory = MagicMock()
    monkeypatch.setattr(orchestrator, "connect", lambda: (memory, "sales-team"))
    answer_with(monkeypatch, {"lesson": "Meet the budget owner."})
    payload = dict(account="Orbit Finance", industry="fintech", competitor="Nimbus", outcome="lost",
                   discount_pct=19, num_contacts=1, reason="Only one contact", submission_id=str(uuid4()))
    session = str(uuid4())
    def save(session_id):
        response = client.post("/demo/close", json=payload, headers={"X-Demo-Session": session_id})
        assert response.status_code == 200
        args, kwargs = memory.retain.call_args
        assert args[0] == "sales-team-walkthrough"
        assert f"session:{session_id}" in kwargs["tags"]
        return response.json()["deal_id"]

    first = save(session)
    assert first == save(session)
    assert first != save(str(uuid4()))
    assert client.post("/demo/close", json=payload).status_code == 422
