/* app.js: the GUI. Every change goes through bin/pmvb as root. GPL-3.0-or-later. Copyright (C) 2026 Primal Breath */
'use strict';
const ENGINE = '/data/adb/modules/primal-modern-bootanimation/bin/pmvb';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const q = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return e;
}
const P = {
  gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z', play: 'M8 5v14l11-7z',
  check: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z', warn: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  error: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z', info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z', del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z', folder: 'M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  movie: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z', down: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z', file: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z',
};
const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', P[n]); s.append(p); return s; };
const vv = () => $('#vv').content.firstElementChild.cloneNode(true);
const btn = (label, kind, onclick, ic, extra) => h('button', { class: `btn ${kind}`, onclick, ...extra }, ic && icon(ic), label);
const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(b < 10485760 ? 1 : 0)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const secs = (t) => `${(+t).toFixed(1)} s`;

/* ---- engine */
let seq = 0;
function exec(cmd, ms) {
  return new Promise((res, rej) => {
    if (!window.ksu || typeof window.ksu.exec !== 'function') return rej(new Error('Open this page from your root manager. It needs root access.'));
    const n = `pm_cb_${Date.now()}_${seq++}`;
    const t = setTimeout(() => { delete window[n]; rej(new Error('The phone took too long to answer. Try again.')); }, ms);
    window[n] = (code, out, er) => { clearTimeout(t); delete window[n]; res({ code: Number(code), out: out || '', er: er || '' }); };
    try { window.ksu.exec(cmd, '{}', n); } catch (e) { clearTimeout(t); delete window[n]; rej(e); }
  });
}
async function pm(...args) { // answer lines without the OK, or an Error with the reason
  const long = ['preview', 'fetch', 'backup', 'restore', 'strip', 'apply', 'import', 'keep', 'export', 'fit'].includes(args[0]);
  const r = await exec(`sh ${q(ENGINE)} ${args.map(q).join(' ')}`, long ? 960000 : 60000);
  const l = r.out.replace(/\n$/, '').split('\n');
  if (l[0] !== 'OK') throw new Error(l[0].startsWith('ERR|') ? l[0].slice(4) : r.er.trim().slice(0, 160) || 'The module did not answer. Reinstall it if this keeps happening.');
  return l.slice(1);
}
const rows = (l) => l.filter(Boolean).map((x) => x.split('\t'));

/* ---- shared pieces */
let snackT;
function snack(m, ms = 3500) { const s = $('#snack'); s.replaceChildren(h('div', null, m)); clearTimeout(snackT); snackT = setTimeout(() => s.replaceChildren(), ms); }
const oops = (e) => snack(e.message || String(e), 7000);
const act = (fn) => async (ev) => { const b = ev && ev.currentTarget; if (b && b.tagName === 'BUTTON') b.disabled = true; try { await fn(ev); } catch (e) { oops(e); } finally { if (b && b.tagName === 'BUTTON') b.disabled = false; } };
let closeDlg = null, dlgFrom = null;
function dialog(title, body, onclose) {
  if (closeDlg) closeDlg();
  dlgFrom = document.activeElement;
  const box = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, h('button', { class: 'd-close', 'aria-label': 'Close', onclick: () => closeDlg && closeDlg() }, icon('close')), h('h3', null, title), body);
  const s = h('div', { class: 'scrim', onclick: (e) => e.target === s && closeDlg && closeDlg() }, box);
  $('#over').replaceChildren(s); document.body.style.overflow = 'hidden'; app.inert = true; box.focus();
  closeDlg = () => { closeDlg = null; $('#over').replaceChildren(); document.body.style.overflow = ''; app.inert = false; if (onclose) onclose(); if (dlgFrom && dlgFrom.isConnected) dlgFrom.focus(); };
  return box;
}
document.addEventListener('keydown', (e) => {
  if (!closeDlg) return;
  if (e.key === 'Escape') closeDlg();
  if (e.key === 'Tab') { const f = [...$('#over').querySelectorAll('button:not([disabled]),input,select')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
});
const ask = (title, text, yes, kind = 'filled') => new Promise((res) => {
  let ok = false;
  dialog(title, h('div', null, [].concat(text).map((t) => h('p', { class: 'muted' }, t)), h('div', { class: 'd-actions' }, btn('Cancel', 'text', () => closeDlg()), btn(yes, kind, () => { ok = true; closeDlg(); }))), () => res(ok));
});
const askText = (title, label, value, yes) => new Promise((res) => {
  let out = null; const i = h('input', { class: 'inp', type: 'text', value: value || '', autocomplete: 'off' }); const done = () => { out = i.value.trim(); closeDlg(); };
  i.addEventListener('keydown', (e) => e.key === 'Enter' && done());
  dialog(title, h('div', null, h('label', { class: 'field' }, h('span', null, label), i), h('div', { class: 'd-actions' }, btn('Cancel', 'text', () => closeDlg()), btn(yes, 'filled', done))), () => res(out));
  i.focus();
});
const banner = (kind, title, text, ...btns) => h('div', { class: `banner ${kind}` }, icon(kind === 'err' ? 'error' : kind === 'warn' ? 'warn' : 'info'), h('div', { class: 'b-body' }, h('b', null, title), text, btns.length ? h('div', { class: 'btn-row' }, btns) : null));
const chips = (list, get, set, label) => { const w = h('div', { class: 'picks', role: 'group', 'aria-label': label }); const draw = () => w.replaceChildren(...list.map(([v, t]) => h('button', { class: 'pick', 'aria-pressed': String(get() === v), onclick: () => { set(v); draw(); } }, t))); draw(); w.redraw = draw; return w; };
const shot = (src, lazy) => { const s = h('div', { class: 'shot' }); if (src) { const i = h('img', { src, alt: '', loading: lazy ? 'lazy' : null, onerror: () => s.replaceChildren(vv()) }); s.append(i); } else s.append(vv()); return s; };

/* ---- screens */
let S = {}, LIB = [], screenName = '', tab = 'mine', leave = null, find = '', onlyFav = false;
/* The latest tap wins: a screen that finishes loading after another one was asked for is dropped. */
let nav = 0, shown = 0;
const go_ = () => { const me = ++nav; return () => me !== nav; };
function show(name, title, left, right, ...body) {
  if (leave) { const f = leave; leave = null; f(); }
  shown = nav; screenName = name; const wrap = h('main', { class: 'wrap' }, body);
  app.replaceChildren(h('header', { class: 'topbar' }, left, h('h1', null, title), right || h('div', { class: 'spacer-48' })), wrap); window.scrollTo(0, 0); return wrap;
}
const backBtn = (to) => h('button', { class: 'btn-circle', 'aria-label': 'Back', onclick: to || home }, icon('back'));
function theme() { const t = S.set_theme_ui || 'dark'; document.documentElement.dataset.theme = t === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t; }
matchMedia('(prefers-color-scheme: light)').addEventListener('change', theme);
async function refresh() {
  const s = { source: [] }; for (const [k, ...v] of rows(await pm('status'))) k === 'source' ? s.source.push(v[0]) : (s[k] = v.join('\t')); S = s; theme();
  LIB = rows(await pm('list')).map(([name, size, time, w, hh, fps, fav, on, th]) => ({ name, size: +size, time: +time, w: +w, h: +hh, fps: +fps, fav: fav === '1', on: on === '1', th }));
}
const screenSize = () => S.screen.split('x').map(Number);

async function home(background) {
  if (background === true && shown !== nav) return;
  const old = background === true ? ((me) => () => me !== nav)(nav) : go_();
  await refresh(); if (old()) return;
  show('home', 'Boot animations', h('button', { class: 'btn-gear', 'aria-label': 'Settings', onclick: act(settings) }, icon('gear')), h('button', { class: 'btn-add', 'aria-label': 'Add an animation', onclick: addMenu }, icon('add')),
    h('div', { class: 'tabs' }, [['mine', 'My animations'], ['browse', 'Browse']].map(([v, t]) => h('button', { class: 'seg', 'aria-pressed': String(tab === v), onclick: act(() => { tab = v; find = ''; return home(); }) }, t))),
    tab === 'mine' ? mine() : browse());
  pollJob();
}
function nowCard() {
  const a = LIB.find((x) => x.on), missing = S.active && !a;
  const mount = S.mounted === 'ok' ? ['c-ok', 'check', 'In place'] : S.mounted === 'missing' ? ['c-warn', 'warn', 'Not in place yet'] : ['c-pending', 'info', 'Plays after a restart'];
  return h('section', { class: 'card now' }, shot(a && a.th ? `thumbs/${a.th}.jpg` : null), h('div', { class: 'txt' }, h('div', { class: 'overline muted' }, 'NEXT BOOT'), h('h2', null, S.active || 'Stock animation'),
    S.active ? h('div', { class: 'chips' }, h('span', { class: `chip ${mount[0]}` }, icon(mount[1]), mount[2]), S.set_random !== 'off' && h('span', { class: 'chip' }, 'Random')) : h('p', { class: 'muted' }, 'Pick an animation below to replace it.'),
    missing && h('p', { class: 'muted' }, 'Its file was removed from the folder, but it still plays.'),
    S.active && btn('Go back to stock', 'outlined', act(async () => { if (await ask('Go back to the stock animation?', 'Your animations stay in the library. Random is turned off too.', 'Use stock')) { await pm('stock'); snack('Stock animation set'); await home(); } }))));
}
function mine() {
  const sorted = [...LIB].sort((a, b) => (S.set_sort === 'name' ? a.name.localeCompare(b.name) : S.set_sort === 'size' ? b.size - a.size : b.time - a.time));
  const grid = h('div', { class: 'grid' });
  const draw = () => {
    const l = sorted.filter((a) => a.name.toLowerCase().includes(find.toLowerCase()) && (!onlyFav || a.fav));
    grid.replaceChildren(...l.map((a) => {
      const sh = shot(a.th ? `thumbs/${a.th}.jpg` : null);
      if (!a.th && a.w) pm('thumb', a.name).then(([k]) => k && sh.replaceChildren(h('img', { src: `thumbs/${k}.jpg`, alt: '' }))).catch(() => {});
      return h('button', { class: `tile${a.on ? ' on' : ''}`, onclick: act(() => open(a)) }, sh, a.on && h('span', { class: 'chip c-ok flag' }, icon('check'), 'In use'), a.fav && h('span', { class: 'star', role: 'img', 'aria-label': 'Favourite' }, icon('star')),
        h('div', { class: 'cardname' }, a.name), h('div', { class: 'meta' }, a.w ? `${a.w} x ${a.h}, ${a.fps} fps, ${mb(a.size)}` : 'Cannot be read'));
    }));
    if (!l.length) grid.replaceChildren(h('p', { class: 'muted' }, onlyFav ? 'No favourites match.' : 'Nothing matches.'));
  };
  if (LIB.length) draw();
  return [
    S.tripped && banner('warn', 'The bootloop guard stepped in', `The phone did not finish starting several times, so the stock animation is back. "${S.tripped}" was in use.`),
    nowCard(), h('div', { id: 'job' }),
    LIB.length ? [h('div', { class: 'tools' }, h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search your animations', value: find, oninput: (e) => { find = e.target.value; draw(); } }),
      h('select', { 'aria-label': 'Sort by', onchange: act(async (e) => { await pm('set', 'sort', e.target.value); await home(); }) }, [['new', 'Newest'], ['name', 'Name'], ['size', 'Size']].map(([v, t]) => h('option', { value: v, selected: S.set_sort === v }, t))),
      h('button', { class: 'pick', 'aria-pressed': String(onlyFav), 'aria-label': 'Only favourites', onclick: (e) => { onlyFav = !onlyFav; e.currentTarget.setAttribute('aria-pressed', onlyFav); draw(); } }, icon('star'))), grid]
      : h('div', { class: 'list' }, h('div', { class: 'empty' }, vv(), 'No animations yet', h('p', { class: 'muted' }, 'Make one from a video, or find one under Browse.'), btn('Pick a video', 'filled', act(videos), 'movie'))),
  ];
}
function addMenu() {
  const item = (ic, t, s, fn) => h('button', { class: 'list-item', onclick: () => { closeDlg(); act(fn)(); } }, icon(ic), h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t), h('div', { class: 'li-sub' }, s)));
  dialog('Add an animation', h('div', null, item('movie', 'Make one from a video', 'Trim, crop, loop and resize it', videos), item('file', 'Use a bootanimation.zip', 'Pick a file on your phone', () => files('zip')), item('down', 'Browse online', 'Hundreds of ready animations', () => { tab = 'browse'; return home(); })));
}

/* ---- picking files */
async function videos() {
  const old = go_(), l = rows(await pm('videos')); if (old()) return;
  show('videos', 'Pick a video', backBtn(act(home)), null, h('div', { class: 'list' }, btn('Look in a folder', 'outlined block', act(() => files('video')), 'folder')),
    l.length ? [h('div', { class: 'section-label' }, 'Newest videos'), h('div', { class: 'list' }, l.map(([t, s, p]) => fileRow(p.split('/').pop(), `${mb(+s)}, ${new Date(t * 1000).toLocaleDateString()}, ${p.split('/').slice(-2, -1)}`, 'movie', () => create(p))))]
      : h('div', { class: 'list' }, h('div', { class: 'empty' }, vv(), 'No videos found', h('p', { class: 'muted' }, 'Download, Movies, DCIM and Pictures were checked.'))));
}
const fileRow = (t, s, ic, fn) => h('button', { class: 'list-item', onclick: act(fn) }, icon(ic), h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t), s && h('div', { class: 'li-sub' }, s)));
async function files(kind, dir = '') {
  const old = go_(), l = rows(await pm('ls', dir, kind)); if (old()) return; const at = l.shift()[1]; const root = S.folder.replace(/\/[^/]+$/, '');
  const up = at === root ? act(kind === 'video' ? videos : home) : act(() => files(kind, at.replace(/\/[^/]+$/, '')));
  const pick = (n) => (kind === 'video' ? create(`${at}/${n}`) : (async () => { snack('Checking the file', 60000); const [n2] = await pm('import', `${at}/${n}`); snack(`Added ${n2}`); tab = 'mine'; await home(); })());
  show('files', kind === 'video' ? 'Pick a video' : 'Pick a zip', backBtn(up), null, h('div', { class: 'path' }, at), h('div', { class: 'list' },
    l.filter((x) => x[0] === 'd').map((x) => fileRow(x[1], '', 'folder', () => files(kind, `${at}/${x[1]}`))), l.filter((x) => x[0] === 'f').map((x) => fileRow(x[1], mb(+x[2]), kind === 'video' ? 'movie' : 'file', () => pick(x[1]))),
    !l.length && h('div', { class: 'empty' }, vv(), 'Nothing usable in this folder')));
}

/* ---- making an animation */
async function create(path) {
  const old = go_(); snack('Opening the video', 120000);
  const [[dur, vw, vh, vfps, aud]] = rows(await pm('probe', path)); const [sheet] = await pm('strip', path); if (old()) return; snack('Ready', 800);
  const D = +dur, [sw, sh] = screenSize();
  const o = { w: sw, h: sh, dw: sw, dh: sh, size: 'full', fps: Math.min(30, Math.round(+vfps)) || 30, fit: 'fill', fx: 0.5, fy: 0.5, start: 0, end: D, rot: 0, flip: 'none', mode: 'once', times: 2, ls: 0, le: D, outro: false, audio: false };
  const img = new Image(); img.src = `cache/${sheet}`; await img.decode(); if (old()) return;
  const cw = img.width / 8, ch = img.height / 6; const cv = h('canvas', { role: 'img', 'aria-label': 'Preview of the finished animation' }), x = cv.getContext('2d');
  let still = null, stillT, t0 = performance.now(), dead = false;
  const frame = (t) => {
    const i = Math.max(0, Math.min(47, Math.floor((t / D) * 48))), turn = o.rot % 180 !== 0, H = 480, W = Math.max(60, Math.round((H * o.w) / o.h));
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const iw = turn ? ch : cw, ih = turn ? cw : ch; let dw = W, dh = H;
    if (o.fit !== 'stretch') { const k = o.fit === 'fill' ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih); dw = iw * k; dh = ih * k; }
    const fx = o.fit === 'fill' ? o.fx : 0.5, fy = o.fit === 'fill' ? o.fy : 0.5;
    x.translate((W - dw) * fx + dw / 2, (H - dh) * fy + dh / 2); x.scale(o.flip.includes('h') ? -1 : 1, o.flip.includes('v') ? -1 : 1); x.rotate((o.rot * Math.PI) / 180);
    const a = turn ? dh : dw, b = turn ? dw : dh; x.drawImage(img, (i % 8) * cw, Math.floor(i / 8) * ch, cw, ch, -a / 2, -b / 2, a, b);
  };
  const tick = (now) => {
    if (dead) return;
    if (still != null) frame(still);
    else {
      let t = (now - t0) / 1000;
      if (o.mode === 'loop') { const a = o.ls - o.start, L = o.le - o.ls, z = o.outro ? o.end - o.le : 0, all = a + 3 * L + z; t %= all; t = t < a ? o.start + t : t < a + 3 * L ? o.ls + ((t - a) % L) : o.le + (t - a - 3 * L); }
      else t = o.start + (t % Math.max(0.1, o.end - o.start));
      frame(t);
    }
    requestAnimationFrame(tick);
  };
  const hold = (t) => { still = t; clearTimeout(stillT); stillT = setTimeout(() => { still = null; t0 = performance.now(); }, 900); };
  const warn = h('div'), info = h('span'), name = h('input', { class: 'inp', type: 'text', value: path.split('/').pop().replace(/\.[^.]+$/, ''), maxlength: '80' });
  const range = (label, key, min, max, step, fmt, change) => { const v = h('span', null, fmt(o[key])); const r = h('input', { type: 'range', min, max, step, value: o[key], 'aria-label': label, oninput: () => { o[key] = +r.value; change && change(); r.value = o[key]; v.textContent = fmt(o[key]); upd(); } }); const e = h('div', null, h('div', { class: 'lab' }, label, v), r); e.sync = () => { r.value = o[key]; v.textContent = fmt(o[key]); }; return e; };
  const clamp = () => { o.ls = Math.min(Math.max(o.ls, o.start), o.end - 0.1); o.le = Math.max(Math.min(o.le, o.end), o.ls + 0.1); lsR.sync(); leR.sync(); };
  const stR = range('Start', 'start', 0, D, 0.05, secs, () => { o.start = Math.min(o.start, o.end - 0.1); clamp(); hold(o.start); }), enR = range('End', 'end', 0, D, 0.05, secs, () => { o.end = Math.max(o.end, o.start + 0.1); clamp(); hold(o.end); });
  const lsR = range('Loop from', 'ls', 0, D, 0.05, secs, () => { o.ls = Math.max(o.start, Math.min(o.ls, o.le - 0.1)); hold(o.ls); }), leR = range('Loop to', 'le', 0, D, 0.05, secs, () => { o.le = Math.min(o.end, Math.max(o.le, o.ls + 0.1)); hold(o.le); });
  const outro = h('label', { class: 'check-row' }, h('input', { type: 'checkbox', onchange: (e) => { o.outro = e.target.checked; upd(); } }), 'Play the rest as an ending once Android is ready');
  const loopBox = h('div', null, lsR, leR, outro), timesR = range('Times', 'times', 2, 20, 1, String);
  const wI = h('input', { class: 'inp', type: 'number', min: 64, max: 4096, value: o.w, oninput: () => { o.w = o.dw = +wI.value; o.dh = o.h; o.size = 'custom'; sizeC.redraw(); upd(); } }), hI = h('input', { class: 'inp', type: 'number', min: 64, max: 4096, value: o.h, oninput: () => { o.h = o.dh = +hI.value; o.dw = o.w; o.size = 'custom'; sizeC.redraw(); upd(); } });
  const even = (n) => Math.round(n / 2) * 2;
  const sizeC = chips([['full', 'Full'], ['75', '75%'], ['50', '50%'], ['custom', 'Custom']], () => o.size, (v) => { o.size = v; const k = { full: 1, 75: 0.75, 50: 0.5 }[v]; if (k) { o.dw = sw; o.dh = sh; o.w = even(sw * k); o.h = even(sh * k); wI.value = o.w; hI.value = o.h; } else { o.dw = o.w; o.dh = o.h; } upd(); }, 'Size');
  const fpsI = h('input', { class: 'inp', type: 'number', min: 1, max: 120, value: o.fps, 'aria-label': 'Frames per second', oninput: () => { o.fps = +fpsI.value; fpsC.redraw(); upd(); } });
  const fpsC = chips([[15, '15'], [24, '24'], [30, '30'], [60, '60']], () => o.fps, (v) => { o.fps = v; fpsI.value = v; upd(); }, 'Frame rate');
  const fxR = range('Left to right', 'fx', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`), fyR = range('Top to bottom', 'fy', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`);
  const ready = () => o.w >= 64 && o.h >= 64 && o.w <= 4096 && o.h <= 4096 && o.fps >= 1 && o.fps <= 120;
  const go = btn('Make animation', 'filled block', act(async () => {
    const a = [`src=${path}`, `name=${name.value}`]; for (const k of ['w', 'h', 'dw', 'dh', 'fps', 'fit', 'fx', 'fy', 'rot', 'flip', 'mode', 'times', 'ls', 'le']) a.push(`${k}=${o[k]}`);
    a.push(`start=${o.start.toFixed(3)}`, `end=${o.end.toFixed(3)}`, `outro=${+o.outro}`, `audio=${+o.audio}`); await pm('build', ...a); tab = 'mine'; await home();
  }));
  function upd() {
    loopBox.hidden = o.mode !== 'loop'; timesR.hidden = o.mode !== 'times'; fxR.hidden = fyR.hidden = o.fit !== 'fill'; go.disabled = !ready();
    const n = Math.round((o.end - o.start) * o.fps); info.textContent = `${n} frames`;
    const W = ready() ? heavy({ w: o.w, h: o.h, fps: o.fps, parts: [{ dir: 'a', count: 1 }] }, { a: n }, 0) : ['Width and height go from 64 to 4096, and the frame rate from 1 to 120.'];
    if (n > 4000) W.push('4000 frames is the limit. Trim it or lower the frame rate.'); else if (n > 900) W.push(`${n} frames makes a big file, and the end may never play if your phone starts sooner.`);
    warn.replaceChildren(...(W.length ? [banner('warn', 'This may stutter or fail', W.join(' ') + (ready() ? ' Try 75% size or 30 fps.' : ''))] : []));
  }
  const card = (t, ...k) => h('section', { class: 'card' }, h('h2', null, t), k);
  show('create', 'New animation', backBtn(act(videos)), null, h('div', { class: 'stage' }, cv),
    card('Name', name), card('Trim', stR, enR, h('div', { class: 'lab' }, 'Length', info)),
    card('Playback', chips([['once', 'Play once'], ['times', 'Several times'], ['loop', 'Loop a section']], () => o.mode, (v) => { o.mode = v; t0 = performance.now(); upd(); }, 'Playback'), timesR, loopBox, h('p', { class: 'muted' }, 'If the phone is still starting after the last frame, that frame stays on screen. A loop repeats until Android is ready.')),
    card('Size', sizeC, h('div', { class: 'two' }, h('label', null, h('span', null, 'Width'), wI), h('label', null, h('span', null, 'Height'), hI)), h('p', { class: 'muted' }, `Full, 75% and 50% all fill your ${sw} x ${sh} screen. Smaller ones load faster and look a little softer. Custom sets the exact size on screen. The video is ${vw} x ${vh}.`)),
    card('Frame rate', fpsC, fpsI, h('p', { class: 'muted' }, 'Changes how smooth it is, not how fast it plays.')),
    card('Fit', chips([['fill', 'Fill and crop'], ['fit', 'Fit with bars'], ['stretch', 'Stretch']], () => o.fit, (v) => { o.fit = v; upd(); }, 'Fit'), fxR, fyR),
    card('Turn and flip', chips([[0, 'None'], [90, '90°'], [180, '180°'], [270, '270°']], () => o.rot, (v) => { o.rot = v; upd(); }, 'Rotation'), chips([['none', 'No flip'], ['h', 'Mirror'], ['v', 'Upside down']], () => o.flip, (v) => { o.flip = v; upd(); }, 'Flip')),
    aud === '1' && card('Sound', h('div', { class: 'switch-row' }, h('div', null, h('div', { class: 's-title' }, 'Include sound'), h('div', { class: 's-sub' }, 'Many phones cannot play boot sound')), h('label', { class: 'switch' }, h('input', { type: 'checkbox', 'aria-label': 'Include sound', onchange: (e) => { o.audio = e.target.checked; } }), h('i')))),
    warn, h('div', { class: 'sticky' }, go));
  leave = () => { dead = true; clearTimeout(stillT); }; upd(); requestAnimationFrame(tick);
}

/* ---- build progress */
let polling = false;
async function pollJob() {
  if (polling) return; polling = true;
  try {
    for (;;) {
      const [st, pc, msg] = (await pm('job'))[0].split('|'); const box = $('#job');
      if (st === 'running') {
        if (box) box.replaceChildren(h('section', { class: 'card' }, h('h2', null, msg), h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': pc, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': msg }, h('i', { style: `width:${+pc}%` })), h('p', { class: 'muted' }, `${pc}%. You can leave this page, it keeps going.`), btn('Stop', 'outlined', act(() => pm('cancel')))));
        await new Promise((r) => setTimeout(r, 700)); continue;
      }
      if (st === 'idle') { if (box) box.replaceChildren(); break; }
      await pm('job-clear');
      if (st === 'done') { snack(msg.startsWith('/') ? `Saved to ${msg.split('/').slice(-3).join('/')}` : `${msg} is ready`, 6000); if (screenName === 'home') await home(true); } else if (st === 'cancelled') { if (box) box.replaceChildren(); snack(msg); } else if (box) box.replaceChildren(banner('err', 'That did not work', msg)); else snack(msg, 7000);
      break;
    }
  } catch (e) { oops(e); } finally { polling = false; }
}

/* ---- preview */
async function preview(which, title, actions) {
  const cv = h('canvas', { role: 'img', 'aria-label': `Preview of ${title}` }), note = h('p', { class: 'muted' }, 'Opening'), bar = h('i', { style: 'width:0' }), warns = h('div'), acts = h('div', { class: 'acts' });
  let pl = null, gone = false; const [sw, sh] = screenSize(); cv.width = 270; cv.height = Math.round((270 * sh) / sw);
  dialog(title, h('div', null, cv, h('div', { class: 'bar' }, bar), note, warns, acts), () => { gone = true; if (pl) pl.stop(); pm('preview-clear').catch(() => {}); });
  try {
    if (which.fetch) { note.textContent = 'Downloading'; await pm('fetch', which.fetch); if (gone) return; note.textContent = 'Opening'; }
    const inf = { desc: [], files: [], trim: [], dir: '', size: 0 };
    for (const [k, v] of rows(await pm('preview', which.name || '@tmp'))) { if (k === 'desc') inf.desc.push(v); else if (k === 'file') inf.files.push(v); else if (k === 'trim') inf.trim.push(v); else inf[k] = v; }
    if (gone) return; pl = new Player(cv, `cache/${inf.dir}/`, inf, [sw, sh]); const d = pl.d;
    note.textContent = 'Loading the pictures'; await pl.load((p) => { bar.style.width = `${p * 100}%`; }); if (gone) return;
    const W = heavy(d, pl.counts, +inf.size, pl.pic); if (W.length) warns.replaceChildren(banner('warn', 'This may be hard for your phone to play', W.join(' ')));
    acts.append(...actions(d, W)); bar.parentElement.hidden = true;
    const what = `${d.w} x ${d.h}, ${d.fps} fps, ${mb(+inf.size)}`; pl.play((p) => { note.textContent = `${what}. ${p.dir === 'hold' ? 'Last frame, until Android is ready' : p.count === 0 ? 'Loops until Android is ready' : p.type === 'c' ? 'Always plays to the end' : 'Plays'}`; });
  } catch (e) { if (gone) return; bar.parentElement.hidden = true; note.textContent = e.message; if (which.name) acts.append(...actions(null, [])); }
}
async function useIt(name, W) {
  if (W.length && !(await ask('Use it anyway?', [W.join(' '), 'It may stutter, or show a black screen while the phone starts. That does no harm.'], 'Use it'))) return;
  snack('Setting it up', 60000); await pm('apply', name); snack(`${name} plays at the next restart`, 5000); tab = 'mine'; await home();
}
const open = (a) => preview({ name: a.name }, a.name, (d, W) => {
  const [sw, sh] = screenSize(); const small = d && Math.abs(Math.min(sw / d.w, sh / d.h) - 1) > 0.01;
  return [
    d && btn(a.on ? 'In use' : 'Use this', 'filled full', act(async () => { closeDlg(); await useIt(a.name, W); }), 'check', { disabled: a.on }),
    btn(a.fav ? 'Unfavourite' : 'Favourite', 'outlined', act(async () => { await pm('fav', a.name, a.fav ? 0 : 1); closeDlg(); await home(); }), 'star'),
    btn('Rename', 'outlined', act(async () => { const n = await askText('Rename', 'New name', a.name, 'Rename'); if (n) { await pm('rename', a.name, n); await home(); } })),
    small && btn('Resize to screen', 'outlined', act(async () => { const [n] = await pm('fit', a.name, sw, sh); snack(`Saved as ${n}`); closeDlg(); await home(); })), d && btn('Export', 'outlined', () => exportMenu(a), 'down'),
    btn('Delete', 'danger', act(async () => { if (await ask(`Delete ${a.name}?`, 'It is removed from your folder for good.', 'Delete', 'danger-filled')) { await pm('delete', a.name); snack(`${a.name} deleted`); await home(); } }), 'del', { disabled: a.on }),
  ].filter(Boolean);
}).catch(oops);
function exportMenu(a) {
  const it = (k, t, s) => h('button', { class: 'list-item', onclick: () => { closeDlg(); act(async () => { snack('Exporting', 60000); const [p] = await pm('export', k, a.name); if (p === 'job') { snack('Making the video'); await home(); } else snack(`Saved to ${p.split('/').slice(-3).join('/')}`, 6000); })(); } }, icon('down'), h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t), h('div', { class: 'li-sub' }, s)));
  dialog('Export', h('div', null, it('zip', 'bootanimation.zip', 'The plain animation file'), it('video', 'Video', 'An MP4 without sound'), it('module', 'Flashable module', 'Share it with anyone who has root')));
}

/* ---- browse online */
const C3 = 'https://3c71.com/bootanims/', TN = 'https://raw.githubusercontent.com/tntapple219/Android-Boot-Animation-Collection/HEAD/', enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const built = { c3: CATALOG.c3.map(([n, k, f]) => { const z = f || `${n} bootanimation.zip`; return { name: n, kb: k, url: C3 + enc(z), pic: C3 + enc(z.replace(/\.zip$/, '.png')) }; }), tn: CATALOG.tn.map(([n, k, p, t]) => ({ name: n, kb: k, url: TN + enc(p), pic: `data:image/webp;base64,${t}` })) };
let src = 'c3'; const extra = {};
async function readSource(u) {
  if (extra[u]) return extra[u]; let list = []; const gh = u.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/); const dec = (p) => { try { return decodeURIComponent(p); } catch (e) { return p; } }; const nice = (p) => dec(p).replace(/\.zip$/i, '').replace(/[-_ ]*bootanimation[-_ ]*/i, ' ').split('/').filter((x) => x.trim()).join(' ').trim() || 'Animation';
  if (gh) {
    const j = JSON.parse((await pm('fetch-text', `https://api.github.com/repos/${gh[1]}/${gh[2]}/git/trees/HEAD?recursive=1`)).join('\n')); const raw = `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}/HEAD/`; const all = new Set(j.tree.map((x) => x.path));
    list = j.tree.filter((x) => /\.zip$/i.test(x.path)).map((x) => { const pic = ['.png', '.jpg', '.gif', '.webp'].map((e) => x.path.replace(/\.zip$/i, e)).find((p) => all.has(p)); return { name: nice(x.path), kb: Math.round(x.size / 1024), url: raw + enc(x.path), pic: pic && raw + enc(pic) }; });
  } else if (/\.zip$/i.test(new URL(u).pathname)) list = [{ name: nice(u.split('/').pop()), url: u }];
  else {
    const doc = new DOMParser().parseFromString((await pm('fetch-text', u)).join('\n'), 'text/html'); const hrefs = [...doc.querySelectorAll('a[href]')].map((a) => { try { return new URL(a.getAttribute('href'), u).href; } catch (e) { return ''; } }).filter((x) => /^https?:/.test(x)); const all = new Set(hrefs);
    list = [...new Set(hrefs.filter((x) => /\.zip$/i.test(x)))].map((z) => ({ name: nice(z.split('/').pop()), url: z, pic: ['.png', '.jpg', '.gif', '.webp'].map((e) => z.replace(/\.zip$/i, e)).find((p) => all.has(p)) }));
  }
  if (!list.length) throw new Error('No zip files were found at that address'); return (extra[u] = list);
}
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/^github\.com\//, '').replace(/\/$/, '').slice(0, 28);
function browse() {
  const grid = h('div', { class: 'grid browse' }), more = h('div', { class: 'list' }), count = h('p', { class: 'path' }); let n = 40, list = [];
  const draw = () => {
    const l = list.filter((a) => a.name.toLowerCase().includes(find.toLowerCase())); count.textContent = `${l.length} animations`;
    grid.replaceChildren(...l.slice(0, n).map((a) => h('button', { class: 'tile', onclick: act(() => get(a)) }, shot(a.pic, true), h('div', { class: 'cardname' }, a.name), h('div', { class: 'meta' }, a.kb ? mb(a.kb * 1024) : 'Tap to preview'))));
    more.replaceChildren(...(l.length > n ? [btn('Show more', 'outlined block', () => { n += 40; draw(); })] : []));
  };
  const load = async () => { n = 40; if (built[src]) { list = built[src]; return draw(); } grid.replaceChildren(h('p', { class: 'muted' }, 'Reading the list')); more.replaceChildren(); count.textContent = ''; const me = src; try { const l = await readSource(src); if (me === src) { list = l; draw(); } } catch (e) { list = []; grid.replaceChildren(h('p', { class: 'muted' }, e.message)); } };
  const pick = h('div', { class: 'list' }, chips([['c3', '3C Toolbox'], ['tn', 'ROM collection'], ...S.source.map((u) => [u, host(u)])], () => src, (v) => { src = v; load(); }, 'Source')); load();
  return [banner('info', 'This tab uses the internet', 'Everything else works offline. An animation is only downloaded when you tap it, and deleted when you close it unless you keep it.'), h('div', { id: 'job' }), pick,
    h('div', { class: 'tools' }, h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search online animations', value: find, oninput: (e) => { find = e.target.value; n = 40; draw(); } }), btn('Sources', 'tonal', sources)), count, grid, more];
}
const get = (a) => preview({ fetch: a.url }, a.name, (d, W) => [btn('Keep it', 'filled', act(async () => { const [n] = await pm('keep', a.name); snack(`${n} is in your library`); closeDlg(); tab = 'mine'; await home(); }), 'down'), btn('Keep and use', 'tonal', act(async () => { const [n] = await pm('keep', a.name); closeDlg(); await useIt(n, W); }), 'check'), h('p', { class: 'muted full' }, 'Close this to delete the download.')]);
function sources() {
  dialog('Sources', h('div', null, h('p', { class: 'muted' }, 'Add a GitHub repository, a web page that links to zip files, or one zip.'), S.source.map((u) => h('div', { class: 'list-item' }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, u)), h('button', { class: 'btn-circle sm', 'aria-label': `Remove ${u}`, onclick: act(async () => { await pm('source-rm', u); if (src === u) src = 'c3'; closeDlg(); await home(); }) }, icon('del')))),
    h('div', { class: 'd-actions' }, btn('Add a source', 'filled', act(async () => { const u = await askText('Add a source', 'Web address', 'https://', 'Add'); if (u) { await pm('source-add', u); src = u; find = ''; await home(); } }), 'add'))));
}

/* ---- settings */
async function settings() {
  const old = go_(); await refresh(); if (old()) return; const set = (k) => act(async (e) => { const v = e.target.type === 'checkbox' ? (e.target.checked ? 'on' : 'off') : e.target.value; await pm('set', k, v); S[`set_${k}`] = v; theme(); });
  const sel = (t, s, k, list) => h('div', { class: 'num-field sel-field' }, h('label', { for: `s_${k}` }, h('div', { class: 's-title' }, t), h('div', { class: 's-sub muted' }, s)), h('select', { id: `s_${k}`, onchange: set(k) }, list.map(([v, l]) => h('option', { value: v, selected: S[`set_${k}`] === v }, l))));
  const sw = (t, s, k) => h('div', { class: 'switch-row' }, h('div', null, h('div', { class: 's-title' }, t), h('div', { class: 's-sub' }, s)), h('label', { class: 'switch' }, h('input', { type: 'checkbox', 'aria-label': t, checked: S[`set_${k}`] === 'on', onchange: set(k) }), h('i')));
  const row = (t, s, fn) => h('button', { class: 'list-item', onclick: act(fn) }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t), h('div', { class: 'li-sub' }, s)));
  show('settings', 'Settings', backBtn(act(home)), null, h('section', { class: 'card opts' }, h('h2', null, 'Playback'), sel('Random animation', 'Picks another one after each restart', 'random', [['off', 'Off'], ['all', 'From all'], ['fav', 'From favourites']]), sw('Boot sound', 'For animations made with sound', 'sound')),
    h('section', { class: 'card opts' }, h('h2', null, 'Safety'), sel('Bootloop guard', 'Goes back to stock after this many unfinished starts', 'guard', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['0', 'Off']]), sel('How it is applied', 'Automatic tries each way until one works', 'mount', [['auto', 'Automatic'], ['mount', 'Root manager'], ['bind', 'Bind mount'], ['theme', 'Theme folder']])),
    h('section', { class: 'card opts' }, h('h2', null, 'App'), sel('Theme', 'Dethbus dark is the main one', 'theme_ui', [['dark', 'Dethbus dark'], ['light', 'Light'], ['system', 'Follow phone']]), sw('Keep used videos', 'Copies them to your folder', 'keep_videos')),
    h('div', { class: 'section-label' }, 'Tools'), h('div', { class: 'list' }, row('Compatibility check', 'What your phone supports, and a report to share', doctor), row('Stock animation file', 'See or pick the file that is replaced', stockFiles), row('Back up and restore', 'Animations, favourites, sources and settings', backups)),
    h('section', { class: 'card about' }, h('div', { class: 'seal' }, vv()), h('h2', null, "Primal's Modern Video To Bootanimation"), h('p', { class: 'muted' }, `${S.version} by Primal Breath`), h('div', { class: 'rune-rule' }, 'ᛈᚱᛁᛗᚨᛚ ᛫ ᛒᛟᛟᛏ'), h('p', { class: 'muted' }, 'Based on video-to-bootanimation by rhythmcache. GPL-3.0. Your files are in'), h('p', { class: 'path' }, S.folder)));
}
async function doctor() {
  const old = go_(); snack('Checking', 30000); const l = rows(await pm('doctor')), log = await pm('log'); if (old()) return; snack('Done', 800);
  const rep = [`Primal's Modern Video To Bootanimation ${S.version}`, ...l.map((r) => `[${r[0]}] ${r[1]}: ${r[2]}`), '', ...log].join('\n'); const cls = { ok: ['c-ok', 'check', 'OK'], warn: ['c-warn', 'warn', 'Check'], error: ['c-error', 'error', 'Problem'], info: ['c-pending', 'info', 'Info'] };
  show('doctor', 'Compatibility', backBtn(act(settings)), null, h('div', { class: 'list' }, l.map(([k, t, s]) => h('div', { class: 'list-item' }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t), h('div', { class: 'li-sub' }, s)), h('span', { class: `chip ${cls[k][0]}` }, icon(cls[k][1]), cls[k][2]))), btn('Copy the report', 'filled block', act(async () => {
    try { await navigator.clipboard.writeText(rep); } catch (e) { const t = h('textarea', null, rep); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } snack('Report copied'); }))), h('section', { class: 'card' }, h('h2', null, 'Log'), h('pre', { class: 'logs' }, log.join('\n') || 'Nothing yet')));
}
async function stockFiles() {
  const old = go_(), l = rows(await pm('locate')); if (old()) return; const lab = { auto: 'Replaced (found automatically)', added: 'Replaced (added by you)', found: 'Not replaced' };
  show('stock', 'Stock animation', backBtn(act(settings)), null, h('div', { class: 'list' }, h('p', { class: 'muted' }, 'These files are covered while Android runs, never changed. If your phone keeps its animation somewhere else, add it here.'),
    l.map(([p, k, s]) => h('div', { class: 'list-item' }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, p), h('div', { class: 'li-sub' }, `${lab[k]}, ${mb(+s)}`)), k === 'found' && btn('Replace', 'tonal', act(async () => { await pm('target-add', p); await stockFiles(); })), k === 'added' && btn('Remove', 'text', act(async () => { await pm('target-rm', p); await stockFiles(); })))),
    !l.length && h('div', { class: 'empty' }, vv(), 'No boot animation file found'), btn('Type a path', 'outlined block', act(async () => { const p = await askText('Add a file', 'Full path', '/product/media/bootanimation.zip', 'Add'); if (p) { await pm('target-add', p); snack('Added'); await stockFiles(); } }), 'add')));
}
async function backups() {
  const old = go_(), l = rows(await pm('backups')); if (old()) return; const b = l.filter((x) => x[0] !== 'stock'), st = l.filter((x) => x[0] === 'stock');
  show('backups', 'Backups', backBtn(act(settings)), null, h('div', { class: 'list' }, btn('Back up now', 'filled block', act(async () => { snack('Backing up', 900000); await pm('backup'); snack('Backup saved'); await backups(); }))),
    h('div', { class: 'section-label' }, 'Your backups'), h('div', { class: 'list' }, b.map(([n, s]) => h('div', { class: 'list-item' }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, n), h('div', { class: 'li-sub' }, mb(+s))), btn('Restore', 'tonal', act(async () => { if (await ask('Restore this backup?', 'Missing animations come back and its settings are used. Nothing in your library is deleted.', 'Restore')) { const [c] = await pm('restore', n); snack(`${c} animations restored`); await backups(); } })))), !b.length && h('p', { class: 'muted' }, 'None yet.')),
    h('div', { class: 'section-label' }, 'Stock copies'), h('div', { class: 'list' }, st.map(([, n]) => h('div', { class: 'list-item' }, h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, n)))), !st.length && h('p', { class: 'muted' }, 'Made when you first use an animation.')));
}

home().catch((e) => show('home', 'Boot animations', h('div', { class: 'spacer-48' }), null, banner('err', 'This page cannot reach the module', e.message, btn('Try again', 'outlined', () => location.reload()))));
