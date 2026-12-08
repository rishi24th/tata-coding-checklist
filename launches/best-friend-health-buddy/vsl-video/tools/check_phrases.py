"""Every at('phrase') in a scene must be spoken inside that scene's own lines (anchor .. next anchor)."""
import json, re, glob
L = json.load(open('voice/lines.json'))
norm = lambda s: re.sub(r"\s+", " ", re.sub(r"[^a-z0-9' ]+", " ", s.lower().replace("’", "'"))).strip()
vsl = open('src/VSL.tsx').read()
scenes = re.findall(r"\{ a: ([\"'])(.+?)\1, C: ([\w.]+|chapter\([^)]*\))", vsl)
comp_src = {}
for f in glob.glob('src/scenes/*.tsx'):
    s = open(f).read()
    for m in re.finditer(r"export const (\w+): React.FC[^=]*= \([^)]*\) => \{(.*?)\n\}\n", s, re.S):
        comp_src[m.group(1)] = m.group(2)
    for m in re.finditer(r"export const (\w+): React.FC = \(\) => \{(.*?)\n\}\n", s, re.S):
        comp_src[m.group(1)] = m.group(2)
li = 0; idx = []
for _, a, c in scenes:
    while not norm(a.replace("\\'", "'")) in norm(L[li]['text']): li += 1
    idx.append(li); li += 1
bad = 0
for k, (_, a, c) in enumerate(scenes):
    lo, hi = idx[k], (idx[k + 1] if k + 1 < len(idx) else len(L))
    text = [norm(L[i]['text']) for i in range(lo, hi)]
    name = c.split('.')[-1]
    body = comp_src.get(name, '')
    for m in re.finditer(r"at\((\"|')(.+?)\1", body):
        p = norm(m.group(2).replace("\\'", "'"))
        if not any(p in t for t in text):
            bad += 1; print(f"scene {k:02d} {name}: '{m.group(2)}' not in lines {lo}-{hi-1}")
print('checked', len(scenes), 'scenes,', bad, 'problems')
