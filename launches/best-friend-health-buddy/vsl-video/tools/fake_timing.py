"""Placeholder public/timing.json (2.55 words/s) so scenes can be laid out before the real voice exists."""
import json, sys, os
P = sys.argv[1]; L = json.load(open(f"{P}/voice/lines.json")); t = 0.5; out = []
for l in L:
    if l.get("tag") == "title": t += 0.6
    ws = []; 
    for w in l["text"].split():
        d = 0.18 + 0.055 * len(w); ws.append([w, round(t, 3), round(t + d, 3), True]); t += d + 0.05
    out.append({"id": l["id"], "text": l["text"], "start": ws[0][1], "end": ws[-1][2], "words": ws}); t += 0.35
json.dump({"total": round(t + 1.5, 3), "lines": out, "source": "fake"}, open(f"{P}/public/timing.json", "w"), indent=1)
print("fake total", round(t / 60, 1), "min")
