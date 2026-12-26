/* player.js: plays an unpacked boot animation the way Android does, from its desc.txt. GPL-3.0-or-later */
'use strict';
function parseDesc(lines) {
  const a = lines[0].trim().split(/\s+/);
  const g = a[0] === 'g';
  const d = { w: +a[g ? 1 : 0], h: +a[g ? 2 : 1], fps: +a[g ? 5 : 2], parts: [] };
  for (const l of lines.slice(1)) {
    const f = l.trim().split(/\s+/);
    if (!'pcf'.includes(f[0]) || f[0].length !== 1) continue;
    const o = f[0] === 'f' ? 1 : 0;
    d.parts.push({ type: f[0], count: +f[1] || 0, pause: +f[2] || 0, dir: f[3], bg: /^#[0-9a-f]{6}$/i.test(f[4 + o] || '') ? f[4 + o] : '#000000' });
  }
  return d;
}
/* What makes an animation hard on a phone. frames: pictures per folder. */
function heavy(d, frames, bytes, pic = d) { // pic: size of the pictures, often smaller than on screen
  const out = [];
  const mem = Math.max(0, ...d.parts.filter((p) => p.count !== 1).map((p) => (frames[p.dir] || 0) * pic.w * pic.h * 4));
  if (mem > 600e6) out.push(`Its loop keeps about ${Math.round(mem / 1e6)} MB of pictures in memory.`);
  if (pic.w * pic.h * d.fps > 110e6) out.push(`${pic.w} x ${pic.h} at ${d.fps} fps is a lot to draw while the phone is starting.`);
  if (bytes > 150e6) out.push(`The file is ${Math.round(bytes / 1e6)} MB.`);
  return out;
}
class Player {
  constructor(canvas, base, info, screen) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.base = base; this.d = parseDesc(info.desc);
    this.files = {}; this.trim = {}; this.trims = info.trim; this.dead = false;
    for (const f of info.files) { const i = f.lastIndexOf('/'); (this.files[f.slice(0, i)] ||= []).push(f); }
    this.counts = Object.fromEntries(Object.entries(this.files).map(([k, v]) => [k, v.length]));
    const s = Math.min(1, 540 / screen[0]); canvas.width = Math.round(screen[0] * s); canvas.height = Math.round(screen[1] * s); this.s = s; this.screen = screen;
    const total = Object.values(this.files).reduce((n, f) => n + f.length, 0);
    this.step = Math.max(1, Math.ceil(total / 240)); // long animations: load every nth picture, keep the timing
    this.pics = new Map();
  }
  async load(progress) {
    for (const t of this.trims) {
      const dir = t.slice(0, t.lastIndexOf('/'));
      this.trim[dir] = (await (await fetch(this.base + t)).text()).trim().split('\n').map((l) => (l.match(/\d+/g) || []).map(Number));
    }
    const want = Object.values(this.files).flatMap((f) => f.filter((_, i) => i % this.step === 0));
    let done = 0, next = 0;
    const one = async () => {
      while (next < want.length && !this.dead) {
        const f = want[next++];
        const im = new Image(); im.src = this.base + f.split('/').map(encodeURIComponent).join('/');
        try { await im.decode(); this.pics.set(f, im); this.pic ||= { w: im.naturalWidth, h: im.naturalHeight }; } catch (e) { /* skip a broken picture */ }
        progress(++done / want.length);
      }
    };
    await Promise.all([one(), one(), one(), one()]);
    if (!this.pics.size) throw new Error('None of its pictures could be shown');
  }
  draw(part, i) {
    const { x, d, s, screen } = this, all = this.files[part.dir];
    const k = i - (i % this.step), im = this.pics.get(all[k]);
    x.fillStyle = part.bg; x.fillRect(0, 0, this.c.width, this.c.height);
    if (!im) return;
    const f = Math.min(1, screen[0] / d.w, screen[1] / d.h) * s, ox = (screen[0] * s - d.w * f) / 2, oy = (screen[1] * s - d.h * f) / 2;
    const t = this.trim[part.dir] && this.trim[part.dir][k];
    if (t && t.length === 4) x.drawImage(im, ox + t[2] * f, oy + t[3] * f, t[0] * f, t[1] * f);
    else x.drawImage(im, ox, oy, d.w * f, d.h * f); // Android stretches every picture to the size in desc.txt
  }
  play(onpart) { // endless parts play 3 times here, then the ending, then from the top
    const list = [];
    for (const p of this.d.parts) {
      const n = (this.files[p.dir] || []).length; if (!n) continue;
      const last = list[list.length - 1];
      if (last && last.p.dir === p.dir && p.count === 1 && last.p.count === 1 && last.same >= 3) continue;
      const same = last && last.p.dir === p.dir ? last.same + 1 : 1;
      const times = p.count > 0 ? Math.min(p.count, 20) : n === 1 ? Math.max(1, Math.round(this.d.fps)) : 3;
      list.push({ p, len: times * n + p.pause, n, times, same });
    }
    const total = list.reduce((a, b) => a + b.len, 0); let start = performance.now(), shown = -1, part = null;
    const tick = (now) => {
      if (this.dead) return;
      let f = Math.floor(((now - start) / 1000) * this.d.fps);
      if (f >= total) { start = now; f = 0; shown = -1; }
      if (f !== shown) {
        shown = f; let q = f, e = list[0];
        for (e of list) { if (q < e.len) break; q -= e.len; }
        this.draw(e.p, q >= e.times * e.n ? e.n - 1 : q % e.n);
        if (e !== part) { part = e; onpart && onpart(e.p); }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  stop() { this.dead = true; this.pics.clear(); }
}
if (typeof module !== 'undefined') module.exports = { parseDesc, heavy };
