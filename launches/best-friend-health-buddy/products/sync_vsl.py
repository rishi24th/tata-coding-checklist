"""Turn docs/vsl-script.md into site/content/vsl.json for the written version on /vsl.

Uses sections one to six (problem, three techniques, the reveal, the bridge). The hook becomes the
page intro and the pitch section (seven) is left out: /vsl closes with its own offer block instead.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
text = (ROOT / "docs" / "vsl-script.md").read_text()
body = ("## HOOK" + text.split("## HOOK", 1)[1]).split("\n---\n\n## Word count")[0]

TITLES = {
    "HOOK": "Hook",
    "SECTION ONE": "It is not you, it is the day",
    "SECTION TWO": "The kettle check-in",
    "SECTION THREE": "Two and two",
    "SECTION FOUR": "List, tick, count",
    "SECTION FIVE": "The three-line card",
    "SECTION SIX": "The card works. Here is where it stops.",
}
sections = []
for chunk in re.split(r"\n(?=## )", body):
    lines = chunk.strip().splitlines()
    header = lines[0].lstrip("# ").strip()
    paras, buf = [], []
    for line in lines[1:]:
        if not line.strip():
            if buf:
                paras.append(" ".join(buf))
                buf = []
            continue
        if line.strip() == "...":
            continue
        buf.append(line.strip())
    if buf:
        paras.append(" ".join(buf))
    key = header.split("—")[0].strip()
    title = TITLES.get(key, key.title())
    sections.append({"key": key, "title": title, "paragraphs": paras})

hook = next(s for s in sections if s["key"] == "HOOK")
written = [s for s in sections if s["key"].startswith("SECTION") and s["key"] != "SECTION SEVEN"]
labels = {"SECTION ONE": "The problem", "SECTION TWO": "Technique 1", "SECTION THREE": "Technique 2", "SECTION FOUR": "Technique 3", "SECTION FIVE": "The reveal", "SECTION SIX": "The honest part"}
for s in written:
    s["label"] = labels.get(s["key"], "")
out = {"hook": hook["paragraphs"], "sections": written}
(ROOT / "site" / "content" / "vsl.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
print("sections:", [(s["label"], s["title"], len(s["paragraphs"])) for s in written])
