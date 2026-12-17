import json
from typing import Literal
from uuid import UUID, uuid5

from pydantic import BaseModel

from .llm import ask_json
from .memory import recall_deals, connect, retain_deal
from .prompts import ADVISE, BRIEF, RISK, LESSON


class Answer(BaseModel):
    discount_band: str
    recommended_concessions: list[str]
    what_lost: list[str]
    advice: str
    confidence: Literal["low", "medium", "high"]
    supporting_deal_count: int
    cited_deal_ids: list[str]


def advise(deal, *, demo_session=None):
    evidence = []
    if deal["memory_on"]:
        tags = ["industry:" + deal["industry"].strip().lower()]
        if deal["competitor"]:
            tags.append("competitor:" + deal["competitor"].strip().lower())
        evidence = recall_deals(f"Similar wins, losses, discounts and concessions for {json.dumps(deal)}", tags)
        lessons = recall_deals("Recent closed deal lessons for " + json.dumps(deal), tags + ["record:close"])
        if demo_session:
            scoped = recall_deals("Matching lessons from this walkthrough", tags + ["record:close"], demo_session=demo_session)
            lessons = scoped + lessons
        evidence = list({m["deal_id"]: m for m in lessons + evidence}.values())
    else:
        lessons = []
    available = {item["deal_id"] for item in evidence}

    def validate(obj):
        answer = Answer.model_validate(obj)
        cited = set(answer.cited_deal_ids)
        if not cited <= available or len(cited) != len(answer.cited_deal_ids):
            raise ValueError("Invalid citations")
        if len(cited) < min(3, len(available)) or answer.supporting_deal_count != len(cited):
            raise ValueError("Insufficient or inconsistent evidence")
        if lessons and not cited.intersection(m["deal_id"] for m in lessons):
            raise ValueError("Include a matching close lesson")
        if len(cited) < 3:
            answer.confidence = "low"
        return answer.model_dump()

    answer = ask_json(ADVISE, json.dumps({"new_deal": deal, "past_deals": evidence, "matching_close_ids": [m["deal_id"] for m in lessons]}), validate)
    return {"answer": answer, "memories": [m for m in evidence if m["deal_id"] in answer["cited_deal_ids"]]}


class Brief(BaseModel):
    summary: str
    promises: list[str]
    objections: list[str]
    stakeholders: list[str]
    preferences: list[str]
    open_follow_ups: list[str]


class Risk(BaseModel):
    risk_level: Literal["low", "medium", "high"]
    why: list[str]
    similar_lost_deal_ids: list[str]
    next_best_action: str


def brief(account):
    memories = recall_deals("Account handover, contacts, promises, preferences and open follow-ups",
                            ["account:" + account.strip().lower().replace(" ", "-")])
    if not memories:
        return {"answer": None, "memories": []}
    answer = ask_json(BRIEF, json.dumps(memories), lambda obj: Brief.model_validate(obj).model_dump())
    return {"answer": answer, "memories": memories}


def risk(deal):
    tags = ["industry:" + deal["industry"].strip().lower(), "outcome:lost"]
    evidence = recall_deals(json.dumps(deal), tags)
    if not evidence:
        return {"answer": None, "memories": []}

    def validate(obj):
        answer = Risk.model_validate(obj)
        ids = set(answer.similar_lost_deal_ids)
        if not ids or not ids <= {m["deal_id"] for m in evidence}:
            raise ValueError("Risk requires a recalled loss")
        return answer.model_dump()

    answer = ask_json(RISK, json.dumps({"deal": deal, "losses": evidence}), validate)
    return {"answer": answer, "memories": [m for m in evidence if m["deal_id"] in answer["similar_lost_deal_ids"]]}


def close(deal, *, demo_session=None):
    def validate(obj):
        lesson = obj.get("lesson")
        if not isinstance(lesson, str) or not lesson.strip():
            raise ValueError("Missing close lesson")
        return lesson.strip()

    lesson = ask_json(LESSON, json.dumps(deal), validate)
    doc_id = "D-" + UUID(str(deal.pop("submission_id"))).hex
    if demo_session:
        doc_id = "D-" + uuid5(demo_session, doc_id).hex
    entry = dict(deal, deal_id=doc_id, lesson=lesson)
    client, bank = connect()
    with client:
        tags = ["record:close"]
        if demo_session:
            bank += "-walkthrough"
            tags.append(f"session:{demo_session}")
        retain_deal(client, bank, entry, tags)
    return {"deal_id": doc_id, "account": deal["account"], "lesson": lesson, "outcome": deal["outcome"]}
