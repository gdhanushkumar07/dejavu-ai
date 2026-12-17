"""Compare live advice with synthetic holdouts, without retaining them."""
import json
from pathlib import Path
import re
from statistics import mean, quantiles
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from backend.orchestrator import advise

LABEL = "Simulated on synthetic data. Illustrative, not causal."


def band(text):
    match = re.fullmatch(r"\s*(\d+(?:\.\d+)?)\s*%?(?:\s*(?:-|–|—|to)\s*(\d+(?:\.\d+)?)\s*%?)?\s*", text)
    if not match:
        raise ValueError(f"Cannot score {text!r}")
    low = float(match[1])
    high = float(match[2] or match[1])
    if not 0 <= low <= high <= 100:
        raise ValueError(text)
    return low, high


def predict(deal):
    facts = {key: deal[key] for key in ("account", "industry", "competitor", "deal_size_usd", "objections")}
    for attempt in range(3):
        try:
            answer = advise(dict(facts, discount_ask_pct=20, memory_on=True))["answer"]
            low, high = band(answer["discount_band"])
            return dict(low=low, high=high, cited=answer["cited_deal_ids"])
        except Exception as exc:
            print(deal["deal_id"], type(exc).__name__, flush=True)
            if attempt == 2:
                raise
            time.sleep(5 * (attempt + 1))


def main():
    deals = json.loads((ROOT / "data/deals.json").read_text())
    held = [d for d in deals if d["holdout"]]
    if len(held) != 15:
        raise ValueError("Expected 15 holdouts")
    rows = []
    for deal in held:
        result = predict(deal)
        if set(result["cited"]) & {d["deal_id"] for d in held}:
            raise ValueError("Holdout leaked into memory")
        row = dict(result, deal_id=deal["deal_id"], actual=deal["discount_pct"], outcome=deal["outcome"])
        print(row, flush=True)
        rows.append(row)
    wins = [r for r in rows if r["outcome"] == "won"]
    losses = [r for r in rows if r["outcome"] == "lost"]
    # Define the historical loss cluster as the central half of lost offers.
    lower, _, upper = quantiles([r["actual"] for r in losses], method="inclusive")
    summary = dict(wins=len(wins), losses=len(losses),
                   below=sum(r["high"] < r["actual"] for r in wins),
                   loss_range=[lower, upper],
                   avoided=sum(r["high"] < lower or r["low"] > upper for r in losses),
                   mean_points=round(mean(r["actual"] - r["high"] for r in wins), 2))
    print(LABEL, summary)
    path = ROOT / "docs/backtest.json"
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(dict(label=LABEL, ask=20, summary=summary, rows=rows), indent=2) + "\n")


if __name__ == "__main__":
    main()
