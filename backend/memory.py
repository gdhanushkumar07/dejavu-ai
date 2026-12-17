# Verified against hindsight-client 1.3.2 and the Hindsight Cloud docs.
# Hindsight(base_url="https://api.hindsight.ai", api_key=...) uses Bearer auth.
# retain(bank_id, content, timestamp=..., context=..., document_id=..., tags=...)
# recall(bank_id, query, budget="mid", max_tokens=4096, tags=..., tags_match=...)
# Match modes: any, all, any_strict, all_strict, exact. RecallResponse.results is
# list[RecallResult] with id, text, document_id, chunk_id, tags and fact metadata.
# Optional response fields: trace, entities, chunks, source_facts, source_facts_truncated.
import os
import re
from pathlib import Path

from dotenv import dotenv_values
from hindsight_client import Hindsight


def connect():
    env = {**dotenv_values(Path(__file__).resolve().parents[1] / ".env", interpolate=False), **os.environ}
    if not env.get("HINDSIGHT_API_KEY"):
        raise RuntimeError("Missing HINDSIGHT_API_KEY in environment or .env")
    return Hindsight(env.get("HINDSIGHT_BASE_URL") or "https://api.hindsight.ai",
                     api_key=env["HINDSIGHT_API_KEY"]), env.get("BANK_ID") or "sales-team"


def retain_deal(client, bank, deal, extra_tags=()):
    if deal.get("holdout"):
        raise ValueError("Cannot seed holdout")
    tags = [f"{key}:{deal[key].lower().replace(' ', '-')}" for key in
            ("account", "industry", "competitor", "outcome")]
    tags.extend(extra_tags)
    tags.append(f"deal:{deal['deal_id']}")
    lines = [f"Deal {deal['deal_id']} at {deal['account']}."]
    for key, value in deal.items():
        if key not in ("deal_id", "account", "holdout"):
            lines.append(f"{key.replace('_', ' ')}: {', '.join(value) if isinstance(value, list) else value}")
    result = client.retain(bank, "\n".join(lines), document_id=deal["deal_id"], tags=tags)
    if not result.success:
        raise RuntimeError(f"Retain failed for {deal['deal_id']}")


def recall_deals(query, tags, *, demo_session=None):
    client, bank = connect()
    if demo_session:
        bank += "-walkthrough"
        tags = [*tags, f"session:{demo_session}"]
    with client:
        response = client.recall(bank, query, tags=tags, tags_match="all_strict",
                                 max_tokens=4000, include_chunks=True)
    evidence = {}
    for fact in response.results:
        if not re.fullmatch(r"D-(?:\d{4}|[a-f0-9]{32})|ACME-HANDOVER", fact.document_id or ""):
            continue
        chunk = (response.chunks or {}).get(fact.chunk_id)
        evidence.setdefault(fact.document_id, [])
        text = chunk.text if chunk else fact.text
        if text not in evidence[fact.document_id]:
            evidence[fact.document_id].append(text)
    return [{"deal_id": key, "text": "\n".join(notes)} for key, notes in evidence.items()]
