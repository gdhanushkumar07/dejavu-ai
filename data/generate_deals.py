"""Build a reproducible synthetic sales ledger."""
import json
import random
from pathlib import Path

ROOT = Path(__file__).parent
NAMES = """Finwave KestrelPay AmberMint ShorelinePay CopperLedger Northvault ClearRemit SlatePay LindenCard Tidebridge
VioletPeak Lakewell Southmill Elmstead Honeybrook FableWorks
MarlinTrust SpringLedger CedarMint GreyHarbor PearlCard OakRemit DeltaPay AspenCredit AtlasClearing LarkCapital
Rosebank HarborMint BirchLedger RedfernCredit MapleTrust FernPay
BrightKiln Mossfield TandemWorks Ironvale Westmarch Eastgate Stonehaven Goldcrest Hillforge CraneWorks
SableWorks Willowmere Broadleaf Clayfield Dunwick Rainbridge
AsterFoods FinchTextiles QuarryWorks Sunmeadow GlassHarbor Birchwood BlueSpindle BayFoundry WindwardPress Flintstone JuniperFreight OrchardLane""".split()
REPS = ["Priya Shah", "Rahul Mehta", "Elena Ortiz", "Maya Chen", "Daniel Brooks", "Aisha Khan"]
HOLDOUT = {19, 21, 24, 27, 28, 31, 33, 35, 38, 40, 42, 45, 49, 53, 58}


def generate():
    rng = random.Random(78)
    for i, account in enumerate(NAMES):
        industry = rng.choice(["manufacturing", "logistics", "retail"])
        competitor = rng.choice(["Crest", "Lumen", "Aster"])
        contacts = ["VP Operations", "CFO"]
        objections, promises = ["rollout effort"], ["send implementation timeline"]
        concessions = ["guided migration"]
        pct = rng.randrange(4, 17)
        if i < 10:
            industry, competitor = "fintech", "Nimbus"
            objections = ["price"]
            pct = [9, 10, 10, 11, 8, 11, 18, 19, 20, 22][i]
            concessions = ["24-month term"] if i < 6 else ["quarterly billing"]
            won = i < 4
            reason = ("Finance signed for two years to lock in renewal pricing." if won else
                      "The committee chose Nimbus for its existing banking integration.")
        elif i < 16:
            contacts = ["Operations analyst"]
            won = i == 15
            reason = ("The pilot qualified for the team's discretionary budget." if won else
                      "Our only contact could not get the budget owner into a meeting.")
        elif i < 32:
            industry = "fintech"
            objections = ["security audit"]
            won = i % 3 != 0
            concessions = ["early SOC 2 report"] if won else ["standard security review"]
            reason = ("Compliance cleared the vendor after receiving SOC 2 before pricing." if won else
                      "The audit packet arrived after vendor selection closed.")
        elif i < 48:
            delay = rng.randint(7, 18)
            won = i % 5 == 0
            promises = ["send revised migration schedule on Friday"]
            reason = f"The promised schedule arrived {delay} days late. " + (
                "The sponsor reopened review and signed." if won else "Procurement awarded the slot elsewhere.")
        else:
            won = i % 2 == 0
            reason = rng.choice(["The pilot met the throughput target.", "Regional rollout funding cleared."] if won else
                                ["The division froze procurement.", "The legacy contract renewed automatically."])
        rep = rng.choice(REPS)
        size = rng.randrange(30, 241) * 500
        notes = (f"{contacts[0]} walked {rep.split()[0]} through the {account} rollout. "
                 f"The team reviewed a {pct}% adjustment on the ${size:,} proposal. {reason}")
        yield dict(deal_id=f"D-{i+1:04}", account=account, industry=industry, rep=rep,
                   deal_size_usd=size, competitor=competitor, stakeholders=contacts,
                   num_contacts=len(contacts), objections=objections, promises=promises,
                   discount_pct=pct, concessions=concessions, outcome="won" if won else "lost",
                   reason=reason, call_notes=notes, holdout=i in HOLDOUT)


if __name__ == "__main__":
    deals = list(generate())
    assert len(deals) == 60 and sum(d["holdout"] for d in deals) == 15
    (ROOT / "deals.json").write_text(json.dumps(deals, indent=2) + "\n")
    print("Generated 60 synthetic deals: 45 seed, 15 holdout, 12 noise.")
