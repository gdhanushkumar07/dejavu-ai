import json
import os
from pathlib import Path

from dotenv import dotenv_values
from groq import APIError, Groq

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
PRIMARY = "openai/gpt-oss-120b"
FALLBACK = "qwen/qwen3-32b"


def ask_json(system, user, validate=None):
    key = os.environ.get("GROQ_API_KEY") or dotenv_values(ENV_FILE, interpolate=False).get("GROQ_API_KEY")
    if not key:
        raise RuntimeError("Missing GROQ_API_KEY in environment or .env")
    with Groq(api_key=key, max_retries=0, timeout=25) as client:
        for model in (PRIMARY, PRIMARY, FALLBACK):
            try:
                reply = client.chat.completions.create(
                    model=model, temperature=0.2,
                    messages=[{"role": "system", "content": system},
                              {"role": "user", "content": user}],
                )
                text = (reply.choices[0].message.content or "").split("</think>")[-1]
                obj = json.loads(text[text.find("{"):text.rfind("}") + 1])
                return validate(obj) if validate else obj
            except (APIError, ValueError, IndexError):
                continue
    raise RuntimeError("Groq could not provide a valid JSON answer")


if __name__ == "__main__":
    try:
        print(ask_json("Return only JSON.", 'Return {"ok":true}.'))
    except RuntimeError as error:
        raise SystemExit(str(error))
