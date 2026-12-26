"""Clicks through the GUI in Chromium, with the real engine behind it on a make-believe phone. Screenshots go to SHOTS if set."""
import asyncio, os, shutil, subprocess, sys, tempfile, http.server, threading, functools
from pathlib import Path
from playwright.async_api import async_playwright
R = Path(__file__).resolve().parent.parent; T = Path(tempfile.mkdtemp()); P = T / "phone"; ID = "primal-modern-bootanimation"; M = P / "data/adb/modules" / ID; S = P / "storage/emulated/0"; SH = os.environ.get("SHOTS")
for d in ("product/media", "system/bin", "data/adb/ksu", "storage/emulated/0/Android", "storage/emulated/0/Movies/Clips"): (P / d).mkdir(parents=True)
shutil.copytree(R / "module", M); shutil.copy(R / "bins/ffmpeg-x86_64", M / "bin/ffmpeg"); shutil.copy(R / "build/pmz-x86_64", M / "bin/pmz"); shutil.copy(M / "META-INF/com/google/android/update-binary", M / "bin")
b = T / "bin"; b.mkdir()
def sh(n, t): (b / n).write_text("#!/bin/sh\n" + t + "\n"); (b / n).chmod(0o755)
sh("getprop", 'case "$1" in sys.boot_completed) echo 1;; ro.product.model) echo "Redmi Note 15 5G";; ro.product.device) echo kunzite;; ro.build.version.release) echo 16;; ro.mi.os.version.name) echo OS3.0;; esac')
sh("wm", 'echo "Physical size: 1080x2392"'); sh("chcon", "exit 0"); sh("chown", "exit 0"); sh("sh", 'exec mksh "$@"')
sh("curl", 'for a; do [ "$p" = -o ] && o="$a"; p="$a"; done; case "$a" in *3c71*Abstract*) cp "%s/dl.zip" "$o";; *example.com/list*) echo "<a href=\'Cool%%20one.zip\'>x</a><a href=\'Cool%%20one.png\'>y</a>" > "$o";; *) exit 6;; esac' % T)
ff = str(M / "bin/ffmpeg"); env = {**os.environ, "PMVB_ROOT": str(P), "PATH": f"{b}:{os.environ['PATH']}"}
for f in ("ffmpeg", "pmz", "pmvb"): (M / "bin" / f).chmod(0o755)
src = os.environ.get("VIDEO")
if src: shutil.copy(src, S / "Movies/Dethbus logo.mp4")
else: subprocess.run([ff, "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=720x1280:r=30:d=5", "-f", "lavfi", "-i", "sine=d=5", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(S / "Movies/Dethbus logo.mp4")], check=True)
z = T / "z"; (z / "part0").mkdir(parents=True); subprocess.run([ff, "-v", "error", "-f", "lavfi", "-i", "mandelbrot=s=400x300:r=15", "-t", "2", str(z / "part0/%03d.png")], check=True); (z / "desc.txt").write_text("400 300 15\np 0 0 part0\n")
pmz = str(M / "bin/pmz"); subprocess.run([pmz, "pack", str(z), str(T / "dl.zip")], check=True); shutil.copy(T / "dl.zip", P / "product/media/bootanimation.zip"); shutil.copy(T / "dl.zip", S / "Movies/Clips/My zip.zip")
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(M / "webroot"))); threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []; n = 0
def ck(name, v):
    global n; n += 1
    if not v: bad.append(name); print("FAIL", name)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); c = await br.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, has_touch=True); pg = await c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); outside = []
        async def route(r):
            u = r.request.url
            if "127.0.0.1" in u: return await r.continue_()
            outside.append(u); await r.abort()
        await pg.route("**/*", route)
        slow = {"on": False}
        async def ex(cmd):
            if slow["on"]: await asyncio.sleep(1.5)
            cmd = cmd.replace(f"/data/adb/modules/{ID}/bin/pmvb", str(M / "bin/pmvb"))
            q = await asyncio.create_subprocess_exec("mksh", "-c", cmd, env=env, stdout=-1, stderr=-1, stdin=subprocess.DEVNULL); o, e = await q.communicate(); return [q.returncode, o.decode(), e.decode()]
        await pg.expose_function("_ex", ex); await pg.add_init_script("window.ksu={exec:(c,o,n)=>{_ex(c).then(r=>window[n]&&window[n](...r))}}")
        async def shot(k, full=False):
            if SH: await pg.evaluate("(r)=>{const w=document.createTreeWalker(document.body,4);while(w.nextNode())w.currentNode.data=w.currentNode.data.replaceAll(r,'')}", str(P))  # show the path a phone would
            if SH: await pg.wait_for_timeout(350); st = await pg.add_style_tag(content=".topbar,.sticky{position:static!important}") if full else None; await pg.screenshot(path=f"{SH}/{k}.png", full_page=full); st and await st.evaluate("e=>e.remove()")
            w = await pg.evaluate("document.documentElement.scrollWidth"); ck(f"{k}: no sideways scroll ({w})", w <= 393)
        B = lambda t, exact=False: pg.get_by_role("button", name=t, exact=exact)
        await pg.goto(f"http://127.0.0.1:{srv.server_port}/"); await B("Pick a video").wait_for(); await shot("empty")
        ck("Morpheus loaded", await pg.evaluate("document.fonts.check('22px Morpheus')")); ck("offline: nothing fetched", not outside); ck("nothing set by installing", await pg.get_by_text("Stock animation").count() > 0)
        await B("Pick a video").click(); await B("Dethbus logo.mp4").click(); await B("Make animation").wait_for(); await pg.wait_for_timeout(500); await shot("create"); await shot("create-full", True)
        await B("Loop a section").click(); await pg.get_by_label("Loop from", exact=True).fill("1"); await pg.get_by_label("Loop to", exact=True).fill("3"); await B("60", True).click(); ck("heavy warning", await pg.get_by_text("This may stutter or fail").count() == 1); await shot("loop", True)
        await B("50%").click(); await B("15", True).click(); ck("warning gone", await pg.get_by_text("This may stutter or fail").count() == 0)
        await B("Make animation").click(); await pg.get_by_role("progressbar").wait_for(); await shot("building"); t = pg.locator(".tile"); await t.first.wait_for(timeout=60000); await shot("library")
        await t.first.click(); await B("Use this").wait_for(); await pg.wait_for_timeout(2500); await shot("preview")
        px = await pg.evaluate("(()=>{const c=document.querySelector('.dialog canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s})()"); ck("preview draws", px > 1e6)
        await B("Use this").click(); await pg.get_by_text("In use").first.wait_for(); await shot("in-use"); ck("applied", (P / f"data/adb/{ID}/active.zip").exists()); ck("preview files cleaned", not list((M / "webroot/cache").glob("pv*")))
        await B("Add an animation").click(); await shot("add"); await B("Use a bootanimation.zip").click(); await B("Movies").click(); await B("Clips").click(); await shot("files"); await B("My zip.zip").click(); await pg.get_by_text("My zip").first.wait_for()
        await pg.locator(".tile", has_text="My zip").click(); await B("Resize to screen").wait_for(); await B("Favourite", True).click(); await pg.locator(".star").wait_for()
        await pg.locator(".tile", has_text="My zip").click(); await B("Rename").click(); await pg.get_by_label("New name").fill("Fractal <b>'x\"</b>"); await pg.locator(".d-actions").get_by_role("button", name="Rename").click(); await pg.locator(".tile", has_text="Fractal").wait_for()
        await pg.locator(".tile", has_text="Fractal").click(); await B("Export").click(); await B("Flashable module").click(); await pg.get_by_text("Saved to").wait_for(); ck("module exported", len(list((S / "Primal Bootanimations/Exports").glob("*module*.zip"))) == 1)
        await pg.locator(".tile", has_text="Fractal").click(); await B("Delete").click(); await shot("delete"); await pg.locator(".d-actions").get_by_role("button", name="Delete").click(); await pg.locator(".tile", has_text="Fractal").wait_for(state="detached")
        await B("Browse").click(); await pg.get_by_text("223 animations").wait_for(); await pg.wait_for_timeout(700); ck("browse asks the web only now", any("3c71.com" in u for u in outside)); await shot("browse")
        await pg.get_by_label("Search online animations").fill("abstract ring"); await pg.locator(".tile").first.click(); await B("Keep it").wait_for(); await pg.wait_for_timeout(800); await shot("online-preview"); await B("Close").click(); await pg.wait_for_timeout(500); ck("download deleted", not (P / f"data/adb/{ID}/tmp/dl.zip").exists())
        await pg.locator(".tile").first.click(); await B("Keep it").click(); await pg.locator(".tile", has_text="Abstract Ring").wait_for()
        await B("Browse").click(); await B("ROM collection").click(); await pg.get_by_text("110 animations").wait_for(); await shot("browse-roms"); await B("3C Toolbox").click(); await pg.get_by_label("Search online animations").fill("zelda"); await pg.locator(".tile").first.click(); await pg.get_by_text("no connection").wait_for(); await shot("no-network"); await B("Close").click()
        await B("Sources").click(); await B("Add a source").click(); await pg.get_by_label("Web address").fill("https://example.com/list/"); await B("Add", True).click(); await pg.get_by_text("Cool one").wait_for(); await shot("source")
        await B("My animations").click(); await B("Settings").click(); await shot("settings", True); await pg.get_by_label("Theme").select_option("light"); await pg.wait_for_timeout(300); await shot("settings-light", True); await B("Compatibility check").click(); await B("Copy the report").wait_for(); await shot("doctor", True); await B("Back", True).click()
        await B("Stock animation file").click(); await pg.get_by_text("/product/media/bootanimation.zip").wait_for(); await shot("stock"); await B("Back", True).click(); await B("Back up and restore").click(); await B("Back up now").click(); await B("Restore").wait_for(); await shot("backups"); await B("Back", True).click(); await B("Back", True).click(); await shot("library-light")
        slow["on"] = True; await B("My animations").click(); slow["on"] = False; await B("Settings").click(); await pg.get_by_label("Theme").wait_for(); await pg.wait_for_timeout(2500); ck("the latest tap wins", await pg.get_by_label("Theme").count() == 1); await B("Back", True).click(); await B("Go back to stock").wait_for()
        await B("Go back to stock").click(); await B("Use stock").click(); await pg.get_by_text("Pick an animation below").wait_for(); ck("stock again", not (P / f"data/adb/{ID}/active.zip").exists())
        small = await pg.evaluate("[...document.querySelectorAll('button,select,input')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<40).map(e=>e.textContent||e.type)"); ck(f"touch targets {small}", not small)
        ck(f"no script errors {errs}", not errs); await br.close()
try: asyncio.run(main())
except Exception as e: bad.append("stopped"); print("STOPPED", str(e)[:900])
finally: shutil.rmtree(T)
print(f"checks {n}, failed {len(bad)}"); sys.exit(bool(bad))
