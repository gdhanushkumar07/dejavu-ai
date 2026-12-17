from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import os
from pathlib import Path
import json
from typing import Literal
from uuid import UUID, uuid4

from .orchestrator import advise, brief, risk, close

app = FastAPI(title="Dejavu AI")

cors_origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AdviseRequest(BaseModel):
    account: str = Field(min_length=1)
    industry: str = Field(min_length=1)
    deal_size_usd: int = Field(gt=0)
    competitor: str | None = None
    discount_ask_pct: float = Field(ge=0, le=100)
    objections: list[str] = Field(default_factory=list)
    memory_on: bool = True


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/advise")
def recommendation(request: AdviseRequest, demo_session: UUID | None = Header(default=None, alias="X-Recall-Demo")):
    try:
        return advise(request.model_dump(), demo_session=demo_session) if demo_session else advise(request.model_dump())
    except Exception as error:
        cache_file = Path(__file__).parent / "cache/demo.json"
        if cache_file.exists():
            cache = json.loads(cache_file.read_text())
            facts = request.model_dump(exclude={"memory_on"})
            if facts == cache["request"]:
                return {**cache["on" if request.memory_on else "off"], "source": "demo_cache"}
        raise HTTPException(503, "Advice unavailable. Check Hindsight and Groq configuration and availability.") from error


class BriefRequest(BaseModel):
    account: str = Field(min_length=1)


class RiskRequest(AdviseRequest):
    num_contacts: int = Field(default=1, ge=1)
    economic_buyer: bool = False


class CloseRequest(BaseModel):
    account: str = Field(min_length=1)
    industry: str = Field(min_length=1)
    competitor: str = Field(min_length=1)
    discount_pct: float = Field(ge=0, le=100)
    num_contacts: int = Field(ge=1)
    reason: str = Field(min_length=1)
    outcome: Literal["won", "lost"]
    objections: list[str] = Field(default_factory=list)
    rep_lesson: str = ""
    submission_id: UUID = Field(default_factory=uuid4)


@app.post("/brief")
def account_brief(request: BriefRequest):
    return live(brief, request.account)


@app.post("/risk")
def deal_risk(request: RiskRequest):
    return live(risk, request.model_dump())


@app.post("/close")
def close_deal(request: CloseRequest):
    return live(close, request.model_dump(mode="json"))


def live(action, payload):
    try:
        return action(payload)
    except Exception as error:
        raise HTTPException(503, "Service unavailable. Please try again.") from error


@app.post("/demo/close")
def demo_close(request: CloseRequest, session: UUID = Header(alias="X-Demo-Session")):
    try:
        return close(request.model_dump(mode="json"), demo_session=session)
    except Exception as error:
        raise HTTPException(503, "Demo lesson could not be saved.") from error


@app.post("/demo/memories")
def demo_memories(session: UUID = Header(alias="X-Demo-Session")):
    from .memory import recall_deals

    try:
        return {"memories": recall_deals("Closed deals, outcomes and lessons from this session",
                                         ["record:close"], demo_session=session)}
    except Exception as error:
        raise HTTPException(503, "Demo memory search unavailable.") from error
