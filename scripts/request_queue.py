"""Check the public refresh signal. Visitor messages never select URLs or commands."""
import json
import os
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

DATA = Path(__file__).resolve().parents[1] / "data"


def newest_pending():
    channel = json.loads((DATA / "request-channel.json").read_text(encoding="utf-8"))
    current = json.loads((DATA / "timeline.json").read_text(encoding="utf-8"))
    last_check = int(datetime.fromisoformat(current["checkedAt"]).timestamp())
    now = int(time.time())
    query = urlencode({"poll": 1, "since": max(1, last_check - 2), "message": channel["signal"]})
    url = "https://ntfy.sh/" + channel["topic"] + "/json?" + query
    request = Request(url, headers={"User-Agent": "ThreeSeasObservatory/1.0"})
    newest = 0
    with urlopen(request, timeout=15) as response:
        for line in response:
            if not line.strip():
                continue
            item = json.loads(line)
            timestamp = item.get("time")
            if (item.get("event") == "message" and item.get("topic") == channel["topic"]
                    and item.get("message") == channel["signal"] and type(timestamp) is int
                    and last_check <= timestamp <= now + 5):
                newest = max(newest, timestamp)
    return newest


if __name__ == "__main__":
    polling = os.environ.get("QUEUE_ONLY") == "true"
    pending = newest_pending() if polling else 0
    run = not polling or bool(pending)
    print("Pending public request:", pending, "| collect:", run)
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        print(f"collect={str(run).lower()}", file=output)
        print(f"requested_at={pending}", file=output)
