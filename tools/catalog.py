"""Rebuild module/webroot/catalog.js. Usage: catalog.py 3c-listing.json path/to/Android-Boot-Animation-Collection
Only names, sizes and small thumbnails are stored. The animations stay with their owners and are downloaded one at a time."""
import base64, io, json, os, re, subprocess, sys, zipfile
from urllib.parse import unquote
from PIL import Image
md = json.load(open(sys.argv[1])); root = sys.argv[2]
sizes = re.findall(r"^\s*(.+?)\s+\d{4}-\d\d-\d\d \d\d:\d\d\s+([\d.]+[KM]?)\s*$", md["markdown"], re.M)
links = [unquote(u) for u in md["links"] if u.startswith("https://3c71.com/bootanims/") and u.endswith((".png", ".zip", ".jpg"))]
def kb(s): return int(float(s.rstrip("KM")) * {"K": 1, "M": 1024}.get(s[-1], 1 / 1024))
assert len(links) == len(sizes), (len(links), len(sizes))
c3 = []
for u, (_, s) in zip(links, sizes):
    f = u.rsplit("/", 1)[1]
    if f.endswith(" bootanimation.zip"): c3.append([f[:-18], kb(s)])
    elif f.endswith(".zip") and not f.startswith("raw_"): c3.append([re.sub(r"[ _-]*bootanimation[ _-]*", " ", f[:-4], flags=re.I).strip(), kb(s), f])
tn = []
for r, d, f in os.walk(root):
    d[:] = sorted(x for x in d if x != ".git")
    for n in sorted(f):
        if not n.endswith(".zip"): continue
        p = os.path.join(r, n); rel = os.path.relpath(p, root).replace(os.sep, "/"); parts = rel.split("/")[1:]
        try:
            z = zipfile.ZipFile(p); z.read("desc.txt")
            pics = [i for i in z.infolist() if re.search(r"\.(png|jpe?g)$", i.filename, re.I) and i.file_size]
            best, bs = None, -1
            for q in range(1, 8):
                im = Image.open(io.BytesIO(z.read(pics[min(len(pics) - 1, len(pics) * q // 8)]))).convert("RGBA")
                bg = Image.new("RGBA", im.size, (0, 0, 0, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
                k = sum(im.convert("L").resize((32, 32)).tobytes())
                if k > bs: best, bs = im, k
        except Exception as e: print("skipped", rel, repr(e)[:80]); continue
        best.thumbnail((150, 150)); b = io.BytesIO(); best.save(b, "WEBP", quality=55)
        t = re.sub(r"[-_]?bootanimation[-_]?|\.zip$", " ", parts[-1]).strip()
        name = " ".join(x for x in parts[:-1] + [t] if x)
        tn.append([name, os.path.getsize(p) // 1024, rel, base64.b64encode(b.getvalue()).decode()])
out = "// Made by tools/catalog.py\nconst CATALOG = " + json.dumps({"c3": c3, "tn": tn}, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(os.path.join(os.path.dirname(__file__), "../module/webroot/catalog.js"), "w").write(out)
print(len(c3), "3C,", len(tn), "tntapple219,", len(out) // 1024, "KB")
