"""Pack module/ and the chosen processor builds into a flashable zip, always byte for byte the same."""
import os, sys, zipfile
out, archs = sys.argv[1], sys.argv[2:]
z = zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9)
def add(src, name, mode=0o644):
    i = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)); i.external_attr = (0o100000 | mode) << 16; i.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(i, open(src, "rb").read(), compresslevel=9)
files = []
for r, d, f in os.walk("module"):
    d[:] = sorted(x for x in d if x not in ("cache",) and not (r.endswith("webroot") and x == "thumbs"))
    files += [os.path.join(r, n) for n in f if n != "update.json"]
for p in sorted(files): add(p, os.path.relpath(p, "module"), 0o755 if p.endswith((".sh", "pmvb")) else 0o644)
for a in archs:
    add(f"bins/ffmpeg-{a}", f"arch/{a}/ffmpeg", 0o755); add(f"build/pmz-{a}", f"arch/{a}/pmz", 0o755)
add("LICENSE", "LICENSE"); z.close()
