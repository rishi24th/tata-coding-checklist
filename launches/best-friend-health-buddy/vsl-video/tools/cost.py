"""Per-video cost ledger. Every paid call appends here; the report is in Rs and USD.
usage: python3 cost.py <project_dir> add <what> <usd> | python3 cost.py <project_dir> report"""
import json, os, sys, time
P, cmd = os.path.abspath(sys.argv[1]), sys.argv[2]
F = f"{P}/spend.json"; RS = 88.0
d = json.load(open(F)) if os.path.exists(F) else {"items": []}
if cmd == "add":
    d["items"].append({"what": sys.argv[3], "usd": float(sys.argv[4]), "t": time.strftime("%Y-%m-%d %H:%M")})
    d["calls"] = [{"what": x["what"], "usd": x["usd"], "t": x["t"]} for x in d["items"]]; d["usd"] = round(sum(x["usd"] for x in d["items"]), 4)
    json.dump(d, open(F, "w"), indent=1)
tot = sum(x["usd"] for x in d["items"])
for x in d["items"]: print(f"  {x['t']}  {x['what']:40s} ${x['usd']:.3f}  (Rs {x['usd']*RS:.1f})")
print(f"TOTAL ${tot:.3f} (Rs {tot*RS:.1f})  — cap for this video: see SKILL.md budget ladder")
