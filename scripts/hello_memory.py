from pathlib import Path

from dotenv import dotenv_values
from hindsight_client import Hindsight


def main():
    # RecallResponse.results contains RecallResult objects with .text and .document_id.
    env = dotenv_values(Path(__file__).resolve().parents[1] / ".env", interpolate=False)
    if not env.get("HINDSIGHT_API_KEY"):
        raise SystemExit("Missing HINDSIGHT_API_KEY in .env")
    with Hindsight(env.get("HINDSIGHT_BASE_URL") or "https://api.hindsight.ai",
                       api_key=env["HINDSIGHT_API_KEY"]) as client:
        bank = env.get("BANK_ID") or "sales-team"
        client.retain(bank, "Priya uses a cobalt folder for the synthetic demo.", document_id="hello-memory", tags=["test:hello"])
        result = client.recall(bank, "What color is Priya's folder?", tags=["test:hello"], tags_match="all_strict")
    print(result)
    if not any("cobalt" in item.text.lower() for item in result.results):
        raise SystemExit("Smoke note missing from recall")


if __name__ == "__main__":
    main()
