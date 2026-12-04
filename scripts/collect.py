"""Collect public release metadata from the China Coast Guard and the Foreign Ministry."""
import json
import os
import re
import sys
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import requests
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "timeline.json"
CACHE = ROOT / "data" / "press-cache.json"
CHANNELS = [
    ("ccg-law", "中国海警局 · 维权执法", "https://www.ccg.gov.cn/wqzf/"),
    ("ccg-coop", "中国海警局 · 国际合作", "https://www.ccg.gov.cn/gjhz/"),
    ("ccg-news", "中国海警局 · 海警要闻", "https://www.ccg.gov.cn/hjyw/"),
    ("mfa-oceans", "外交部 · 边界与海洋事务司", "https://www.mfa.gov.cn/web/wjb_673085/zzjg_673183/bjhysws_674671/xgxw_674673/"),
    ("mfa-brief", "外交部 · 例行记者会", "https://www.mfa.gov.cn/web/wjdt_674879/fyrbt_674889/"),
]
# Specific geographic or bilateral maritime terms avoid unrelated mentions such as 中南海.
TERMS = {
    "yellow": re.compile(r"黄海(?!波|涛|路)|中韩.{0,8}(?:海域划界|渔业|海上搜救|海洋事务对话)"),
    "east": re.compile(r"钓鱼岛|赤尾屿|东海(?:海域|问题|局势|海区|大陆架|防空识别区|油气|划界)"),
    "south": re.compile(r"黄岩岛|仁爱礁|仙宾礁|南沙群岛|西沙群岛|中沙群岛|(?<!中)南海(?:问题|海域|局势|仲裁|行为准则|各方行为宣言|地区|争端|和平|稳定|有关|岛礁)|北部湾"),
}
DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
CHINA = timezone(timedelta(hours=8))


def load(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


HTTP = requests.Session()
HTTP.headers["User-Agent"] = "ThreeSeasObservatory/1.0 (+https://github.com/xing666173/three-seas-observatory)"


def fetch(url):
    for attempt in range(2):
        try:
            response = HTTP.get(url, timeout=(6, 12))
            response.raise_for_status()
            if urlsplit(response.url).hostname != urlsplit(url).hostname:
                raise ValueError("unexpected redirect")
            if len(response.content) > 3_000_000:
                raise ValueError("document too large")
            return html.fromstring(response.content, parser=html.HTMLParser(encoding="utf-8"))
        except (OSError, ValueError):
            if attempt:
                raise
            time.sleep(1)


def releases(channel, page, base):
    ccg = channel.startswith("ccg-")
    rows = page.xpath('//div[contains(@class,"ul-box")]//li') if ccg else page.xpath('//ul[@class="list1"]/li')
    found = {}
    for row in rows:
        anchors = row.xpath('.//p[@class="title"]/a') if ccg else row.xpath('./a')
        if not anchors:
            continue
        anchor = anchors[0]
        url = urljoin(base, anchor.get("href", ""))
        if urlsplit(url).hostname != urlsplit(base).hostname or not re.search(r"/t\d{8}_\d+\.s?html$", url):
            continue
        title = " ".join(anchor.text_content().split()).replace("\u200b", "")
        dates = row.xpath('.//p[@class="time"]/text()') if ccg else [title]
        stamp = DATE.search(" ".join(dates))
        if not stamp:
            continue
        day = date.fromisoformat(stamp.group())
        title = re.sub(r"[（(]\d{4}-\d{2}-\d{2}[）)]\s*$", "", title).strip()
        if title:
            found[url] = (day, title)
    if not found:
        raise ValueError("official list has no recognizable dated releases")
    return found


def regions_in(text):
    return [key for key, pattern in TERMS.items() if pattern.search(text)]


def briefing_regions(url):
    article = fetch(url)
    paragraphs = article.xpath('//*[@id="News_Body_Txt_A"]//p')
    body = "\n".join(p.text_content() for p in paragraphs)
    if len(body.strip()) < 80:
        raise ValueError("could not read press conference body")
    return regions_in(body)


def main():
    previous = load(OUTPUT, {"items": [], "channels": []})
    records = {item["url"]: item for item in previous["items"]}
    old_channels = {c["id"]: c for c in previous["channels"]}
    saved_cache = load(CACHE, {})
    cache = saved_cache.get("entries", {}) if saved_cache.get("version") == 1 else {}
    now = datetime.now(CHINA)
    stamp = now.isoformat(timespec="seconds")
    cutoff = now.date() - timedelta(days=120)
    channels = []
    for code, name, base in CHANNELS:
        state = {"id": code, "name": name, "url": base, "status": "ok", "lastSuccess": old_channels.get(code, {}).get("lastSuccess")}
        try:
            listing = releases(code, fetch(base), base)
            for url, (day, title) in listing.items():
                if not cutoff <= day <= now.date():
                    continue
                if code == "mfa-brief":
                    # Re-read recent briefings for corrections. Older successful reads are cached.
                    cached = cache.get(url)
                    recent = day >= now.date() - timedelta(days=1)
                    if cached and not recent:
                        matches = cached["regions"]
                    else:
                        try:
                            matches = briefing_regions(url)
                            cache[url] = {"date": day.isoformat(), "regions": matches}
                        except (OSError, ValueError) as error:
                            print(f"{code}: article {url}: {type(error).__name__}", file=sys.stderr)
                            state["status"] = "partial"
                            continue
                else:
                    matches = regions_in(title)
                if matches:
                    records[url] = {"date": day.isoformat(), "regions": matches, "title": title, "channel": code, "url": url}
                elif url in records and records[url]["channel"] == code:
                    del records[url]
            if state["status"] == "ok":
                state["lastSuccess"] = stamp
        except (OSError, ValueError) as error:
            state["status"] = "unavailable"
            print(f"{code}: {type(error).__name__}: {error}", file=sys.stderr)
        channels.append(state)
    # The Coast Guard sometimes puts one release in several channels under different URLs.
    unique = {}
    for item in sorted(records.values(), key=lambda i: (i["channel"], i["url"])):
        key = (item["channel"].split("-")[0], item["date"], re.sub(r"\s+", "", item["title"]))
        unique.setdefault(key, item)
    items = sorted(unique.values(), key=lambda item: (item["date"], item["url"]), reverse=True)
    manual_run = previous.get("lastManualRun")
    run_id = os.getenv("GITHUB_RUN_ID", "")
    request_time = os.getenv("PUBLIC_REQUEST_TIME", "0")
    public_request = request_time.isdigit() and int(request_time) > 0
    if run_id.isdigit() and (public_request or os.getenv("GITHUB_EVENT_NAME") == "workflow_dispatch"):
        manual_run = {"id": run_id, "checkedAt": stamp}
        if public_request:
            manual_run["publicRequestedThrough"] = int(request_time)
    payload = {"version": 1, "checkedAt": stamp, "channels": channels, "items": items}
    if manual_run:
        payload["lastManualRun"] = manual_run
    save(OUTPUT, payload)
    save(CACHE, {"version": 1, "entries": {u: v for u, v in cache.items() if v["date"] >= cutoff.isoformat()}})
    print("Checked", [(c["id"], c["status"]) for c in channels], "archived releases:", len(items))


if __name__ == "__main__":
    main()
