import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from backend.memory import connect, recall_deals, retain_deal


def seed_handover(client, bank):
    account = json.loads((ROOT / "data/demo_account.json").read_text())
    result = client.retain(bank, account["history"], document_id="ACME-HANDOVER",
                           tags=["account:acme-payments", "record:handover"])
    if not result.success:
        raise RuntimeError("Acme handover retain failed")
    print("retained ACME-HANDOVER")


def main():
    deals = json.loads((ROOT / "data/deals.json").read_text())
    client, bank = connect()
    with client:
        seed_handover(client, bank)
        if "--handover-only" in sys.argv:
            return
        for deal in deals:
            if not deal["holdout"]:
                retain_deal(client, bank, deal)
                print("retained", deal["deal_id"], flush=True)
    evidence = recall_deals("Nimbus competitor fintech", ["industry:fintech", "competitor:nimbus"])
    print(json.dumps(evidence, indent=2))
    if len(evidence) < 3:
        raise SystemExit("Fewer than three relevant documents recalled")


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as error:
        raise SystemExit(str(error))
