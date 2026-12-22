{
const C = window.CHARS, P = window.PROJ, TEAMS = window.TEAMS;
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const byId = Object.fromEntries(C.map(c => [c.id, c]));
const pById = Object.fromEntries(P.map(p => [p.id, p]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const year = p => p.d.slice(0, 4);
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const released = p => parseD(p.d) <= today();
const fmtD = s => parseD(s).toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});
const ROLE = {m:'Main role', s:'Supporting', c:'Cameo', v:'Alternate version'};
const TYPE = {film:'Film', series:'Series', animated:'Animated'};

// ---------- links: the core of "everything connected" ----------
const LINKS = [];
P.forEach(p => (p.ch || '').split(',').filter(Boolean).forEach(x => {
  const [cid, r, actor, note] = x.split(':');
  if (byId[cid]) LINKS.push({cid, pid: p.id, r, actor: actor || '', note: note || ''});
}));
const appsOf = cid => LINKS.filter(l => l.cid === cid).map(l => ({...l, p: pById[l.pid]})).sort((a, b) => a.p.d.localeCompare(b.p.d));
const charsIn = pid => LINKS.filter(l => l.pid === pid).map(l => ({...l, c: byId[l.cid]}));
const order = {m: 0, s: 1, v: 2, c: 3};
function connected(cid) {
  const mine = new Set(appsOf(cid).map(a => a.pid)), n = {};
  LINKS.forEach(l => { if (l.cid !== cid && mine.has(l.pid)) n[l.cid] = (n[l.cid] || 0) + 1; });
  return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id, k]) => ({c: byId[id], k}));
}
function relatedProjects(pid) {
  const mine = new Set(charsIn(pid).map(l => l.cid)), n = {};
  LINKS.forEach(l => { if (l.pid !== pid && mine.has(l.cid)) n[l.pid] = (n[l.pid] || 0) + 1; });
  return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id]) => pById[id]);
}
const shared = (a, b) => { const s = new Set(appsOf(a).map(x => x.pid)); return appsOf(b).filter(x => s.has(x.pid)).map(x => x.p); };

// ---------- storage (optional, per browser) ----------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('mud-' + k)) || []; } catch { return []; } },
  set(k, v) { try { localStorage.setItem('mud-' + k, JSON.stringify(v)); } catch {} },
  toggle(k, id) { const a = store.get(k); const i = a.indexOf(id); i < 0 ? a.unshift(id) : a.splice(i, 1); store.set(k, a); return i < 0; },
  has(k, id) { return store.get(k).includes(id); }
};
function pushRecent(id) { const a = store.get('recent').filter(x => x !== id); a.unshift(id); store.set('recent', a.slice(0, 12)); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 1800); }

let ambientContext = null, ambientTimer = null, ambientActive = false, ambientChord = 0;
const AMBIENT_CHORDS = [
  [110, 164.81, 220],
  [98, 146.83, 196],
  [130.81, 164.81, 196],
  [87.31, 130.81, 174.61]
];
function ambientButton(active) {
  const button = $('#music-toggle');
  if (!button) return;
  button.setAttribute('aria-pressed', String(active));
  button.textContent = active ? '♫ Music on' : '♫ Music off';
}
function playAmbientChord() {
  if (!ambientContext || ambientContext.state === 'closed') return;
  const now = ambientContext.currentTime;
  const frequencies = AMBIENT_CHORDS[ambientChord++ % AMBIENT_CHORDS.length];
  frequencies.forEach((frequency, index) => {
    const oscillator = ambientContext.createOscillator();
    const gain = ambientContext.createGain();
    oscillator.type = index === 1 ? 'triangle' : 'sine';
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index === 2 ? -4 : 0;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.012, now + 2);
    gain.gain.setValueAtTime(0.012, now + 5.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 8);
    oscillator.connect(gain);
    gain.connect(ambientContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 8.1);
  });
}
async function toggleAmbientMusic() {
  if (ambientActive) {
    ambientActive = false;
    clearInterval(ambientTimer);
    ambientTimer = null;
    const context = ambientContext;
    ambientContext = null;
    ambientButton(false);
    if (context && context.state !== 'closed') {
      try { await context.close(); }
      catch { toast('Could not stop ambient music cleanly'); }
    }
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    toast('Ambient music is not supported in this browser');
    return;
  }
  try {
    ambientContext = new AudioContext();
    await ambientContext.resume();
    ambientChord = 0;
    ambientActive = true;
    ambientButton(true);
    playAmbientChord();
    ambientTimer = setInterval(playAmbientChord, 8000);
  } catch {
    ambientContext = null;
    ambientActive = false;
    ambientButton(false);
    toast('Could not start ambient music in this browser');
  }
}
$('#music-toggle').onclick = toggleAmbientMusic;

// ---------- visuals ----------
let gid = 0;
function emb(c, cls = '') {
  const g = 'g' + (++gid), [a, b] = c.c;
  return `<svg class="${cls}" viewBox="0 0 200 220" role="img" aria-label="${esc(c.name)} emblem">
   <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
   <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#8b939c"/><stop offset="1" stop-color="#d9dee3"/></linearGradient></defs>
   <path d="M100 6 186 54v104l-86 56-86-56V54z" fill="url(#${g}s)"/>
   <path d="M100 18 175 60v92l-75 49-75-49V60z" fill="url(#${g})"/>
   <path d="M100 18 175 60v18L100 36 25 78V60z" fill="rgba(255,255,255,.18)"/>
   <circle cx="100" cy="112" r="54" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
   <text x="100" y="132" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="58" fill="#fff" letter-spacing="2">${esc(c.g)}</text></svg>`;
}
// ---------- images: your own upload > site image (images.js) > generated artwork ----------
const SITE_IMG = window.IMAGES || {};
const localImg = k => { try { return localStorage.getItem('mud-img-' + k); } catch { return null; } };
const SITE_IMAGE_VERSION = '20261222-1';
const imgSrc = k => localImg(k) || (SITE_IMG[k] ? `${SITE_IMG[k]}?v=${SITE_IMAGE_VERSION}` : null);
const leads = p => charsIn(p.id).sort((a, b) => order[a.r] - order[b.r]).map(l => l.c);
const cPic = c => { const s = imgSrc('c-' + c.id); return s ? `<img src="${esc(s)}" data-art-key="c-${esc(c.id)}" alt="${esc(c.name)}" loading="lazy" decoding="async">` : charArt(c); };
const pPic = p => { const s = imgSrc('p-' + p.id); return s ? `<img src="${esc(s)}" data-art-key="p-${esc(p.id)}" alt="${esc(p.t)} poster" loading="lazy" decoding="async">` : posterArt(p, leads(p)); };
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.artKey || img.dataset.fallback) return;
  img.dataset.fallback = 'true';
  const kind = img.dataset.artKey[0], id = img.dataset.artKey.slice(2);
  const fallback = kind === 'c' ? byId[id] && charArt(byId[id]) : pById[id] && posterArt(pById[id], leads(pById[id]));
  if (fallback) img.outerHTML = fallback;
}, true);
function imgTools(k) {
  const mine = !!localImg(k);
  return `<div class="imgtools"><label class="btn small-btn">${mine ? 'Change my image' : 'Add your own image'}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-k="${k}" hidden></label>${mine ? `<button class="btn small-btn" data-rm="${k}">Remove my image</button>` : ''}</div><p class="small mute">Your custom image is saved in this browser only. Shared site images appear across devices.</p>`;
}
function bindImgTools(after) {
  document.querySelectorAll('.imgtools input[type=file]').forEach(inp => inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const im = new Image(), url = URL.createObjectURL(f);
    im.onload = () => {
      const sc = Math.min(1, 700 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      try { localStorage.setItem('mud-img-' + inp.dataset.k, cv.toDataURL('image/jpeg', .85)); toast('Image saved in this browser'); after(); }
      catch { toast('Not enough browser storage for this image'); }
    };
    im.onerror = () => toast('That file could not be read as an image');
    im.src = url;
  });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { try { localStorage.removeItem('mud-img-' + b.dataset.rm); } catch {} toast('Your image was removed'); after(); });
}
function pg(p) {
  const lead = charsIn(p.id).sort((a, b) => order[a.r] - order[b.r])[0];
  const a = lead ? lead.c.c[0] : '#3a3f47', b = lead ? lead.c.c[1] : '#1a1d22';
  return `radial-gradient(circle at 70% 25%,${b}88,transparent 55%),linear-gradient(160deg,${a},#0b0c0f 75%)`;
}
const cCard = c => `<a class="cc" href="#c-${c.id}" style="--cc:${c.c[0]}"><div class="art">${cPic(c)}</div>${store.has('fav', c.id) ? '<span class="fav" aria-label="Favorite">★</span>' : ''}<div class="meta"><b>${esc(c.name)}</b><span>${esc(c.real)}</span></div></a>`;
const pCard = (p, extra = '') => `<a class="pc" href="#p-${p.id}"><div class="poster" style="--pg:${pg(p)}"><span class="pimg">${pPic(p)}</span><span class="yr">${year(p)}</span><span class="ty pill">${TYPE[p.type]}</span><b>${esc(p.t)}</b></div><div class="meta">${extra || esc(p.uni)}</div></a>`;

// ---------- search ----------
const IDX = [
  ...C.map(c => ({h: `#c-${c.id}`, label: c.name, sub: `${c.real} · ${c.actor}`, tag: c.role, c,
    hay: [c.name, c.real, c.alias, c.actor, c.role, ...c.teams, ...c.powers, ...c.versions.map(v => v.n + ' ' + v.w)].join(' ').toLowerCase()})),
  ...P.map(p => ({h: `#p-${p.id}`, label: p.t, sub: `${year(p)} · ${p.uni}`, tag: TYPE[p.type], p,
    hay: [p.t, year(p), p.cast, p.dir, p.villain, p.uni, TYPE[p.type], p.ph ? 'phase ' + p.ph : ''].join(' ').toLowerCase()})),
  ...Object.keys(TEAMS).map(t => ({h: `#team-${slug(t)}`, label: t, sub: 'Team', tag: 'Team', hay: (t + ' team ' + TEAMS[t]).toLowerCase()}))
];
function search(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const words = q.split(/\s+/);
  return IDX.map(e => {
    if (!words.every(w => e.hay.includes(w) || e.label.toLowerCase().includes(w))) return null;
    const l = e.label.toLowerCase();
    return {e, s: l === q ? 0 : l.startsWith(q) ? 1 : l.includes(q) ? 2 : 3};
  }).filter(Boolean).sort((a, b) => a.s - b.s).slice(0, 12).map(x => x.e);
}
function searchBox(id, ph) {
  return `<div class="search" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
   <input id="${id}" type="search" autocomplete="off" placeholder="${esc(ph)}" aria-label="Search the database" aria-autocomplete="list"><div class="results" hidden></div></div>`;
}
function bindSearch(input) {
  const box = input.nextElementSibling; let sel = -1;
  const draw = () => {
    const r = search(input.value); sel = -1;
    if (!input.value.trim()) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = r.length ? r.map(e => `<a href="${e.h}"><span class="ic">${e.c ? emb(e.c) : e.p ? `<span style="display:block;width:40px;height:40px;border-radius:6px;background:${pg(e.p)}"></span>` : `<span style="display:block;width:40px;height:40px;border-radius:6px;background:var(--bg3)"></span>`}</span><span><b>${esc(e.label)}</b><br><span class="small mute">${esc(e.sub)}</span></span><span class="tag">${esc(e.tag)}</span></a>`).join('')
      : `<div class="empty">No matches for “${esc(input.value)}”. Stage 1 covers ${C.length} characters and ${P.length} titles; more are coming.</div>`;
  };
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => {
    const a = [...box.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.classList.toggle('sel', i === sel)); a[sel]?.scrollIntoView({block: 'nearest'}); }
    if (e.key === 'Enter' && a.length) { location.hash = (a[sel] || a[0]).getAttribute('href'); }
    if (e.key === 'Escape') { input.value = ''; box.hidden = true; }
  });
  document.addEventListener('click', e => { if (!input.parentElement.contains(e.target)) box.hidden = true; });
}

// ---------- pages ----------
const FEATURED = ['iron-man', 'doctor-doom', 'spider-man', 'thanos', 'captain-america', 'scarlet-witch'];
let heroTimer;
function home() {
  const recent = store.get('recent').map(id => byId[id]).filter(Boolean);
  const crossovers = ['the-avengers', 'avengers-age-of-ultron', 'captain-america-civil-war', 'avengers-infinity-war', 'avengers-endgame', 'spider-man-no-way-home', 'doctor-strange-multiverse-of-madness', 'deadpool-and-wolverine', 'avengers-doomsday', 'avengers-secret-wars'].map(id => pById[id]);
  app.innerHTML = `
  <section class="hero"><div class="bgfx"></div><div class="rays"></div><div class="emb" id="hemb"></div>
   <div class="wrap"><div class="inner" id="hin"></div></div></section>
  ${recent.length ? `<section class="band"><div class="wrap"><div class="shead"><h2>Recently viewed</h2></div><div class="rail">${recent.map(cCard).join('')}</div></div></section>` : ''}
  <section class="band"><div class="wrap"><div class="shead"><h2>Crossover events</h2><a href="#movies">All movies →</a></div>
   <p class="mute">The films where heroes collide. Open one to see everyone who appears in it.</p>
   <div class="rail">${crossovers.map(p => pCard(p, `${charsIn(p.id).length || 'Cast not announced'}${charsIn(p.id).length ? ' characters' : ''}`)).join('')}</div></div></section>
  <section class="band alt"><div class="wrap"><div class="shead"><h2>Characters</h2><a href="#characters">Full database →</a></div>
   <div class="grid">${C.slice().sort((a, b) => appsOf(b.id).length - appsOf(a.id).length).slice(0, 12).map(cCard).join('')}</div></div></section>
  <section class="band"><div class="wrap"><div class="shead"><h2>Teams</h2><a href="#teams">All teams →</a></div>
   <div class="chips">${Object.keys(TEAMS).map(t => `<a class="chip" href="#team-${slug(t)}">${esc(t)}</a>`).join('')}</div></div></section>`;
  let i = 0;
  const show = () => {
    const c = byId[FEATURED[i]], n = appsOf(c.id).length;
    $('.hero .bgfx').style.setProperty('--h1', c.c[0]);
    $('#hemb').innerHTML = cPic(c);
    $('#hin').innerHTML = `<div class="kick">Featured · ${esc(c.role)}</div><h1>${esc(c.name)}</h1><p>${esc(c.intro)}</p>
      <div class="acts"><a class="btn red" href="#c-${c.id}">Open profile</a><span class="pill">${n} ${n === 1 ? 'appearance' : 'appearances'} in this database</span></div>
      ${searchBox('hq', 'Search characters, movies, shows, actors, powers…')}
      <div class="dots" role="tablist" aria-label="Featured character">${FEATURED.map((f, k) => `<button role="tab" aria-selected="${k === i}" aria-label="${esc(byId[f].name)}" class="${k === i ? 'on' : ''}" data-k="${k}"></button>`).join('')}</div>`;
    bindSearch($('#hq'));
    document.querySelectorAll('.dots button').forEach(b => b.onclick = () => { i = +b.dataset.k; show(); restart(); });
  };
  const restart = () => { clearInterval(heroTimer); heroTimer = setInterval(() => { if (document.activeElement?.id === 'hq' || $('#hq')?.value) return; i = (i + 1) % FEATURED.length; show(); }, 7000); };
  show(); restart();
  let welcomed = false;
  try { welcomed = sessionStorage.getItem('mud-doom-welcome') === '1'; } catch {}
  if (!welcomed) {
    try { sessionStorage.setItem('mud-doom-welcome', '1'); } catch {}
    playIntro(byId['doctor-doom'], {welcome: true});
  }
}

function characters() {
  const st = {q: '', role: 'All', team: 'All', sort: 'az'};
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Characters</h1>
   <p class="mute">${C.length} profiles in Stage 1. Every profile links to each film and show the character appears in.</p>
   <div style="display:grid;gap:14px;margin:22px 0">
    <input id="cf" type="search" placeholder="Filter by name, actor, power or team" style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:12px 14px;font-size:16px;min-height:48px" aria-label="Filter characters">
    <div class="chips" id="roles">${['All', 'Hero', 'Villain', 'Antihero'].map(r => `<button class="chip ${r === 'All' ? 'on' : ''}" data-r="${r}">${{All: 'All', Hero: 'Heroes', Villain: 'Villains', Antihero: 'Antiheroes'}[r]}</button>`).join('')}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
     <select id="ct" aria-label="Team" style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;min-height:44px"><option>All</option>${Object.keys(TEAMS).map(t => `<option>${esc(t)}</option>`).join('')}</select>
     <select id="cs" aria-label="Sort" style="background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:10px;min-height:44px"><option value="az">A to Z</option><option value="apps">Most appearances</option><option value="year">First comic appearance</option></select>
    </div></div>
   <div class="grid" id="cg"></div></div></section>`;
  const draw = () => {
    let list = C.filter(c => (st.role === 'All' || c.role === st.role) && (st.team === 'All' || c.teams.includes(st.team)) &&
      (!st.q || [c.name, c.real, c.alias, c.actor, ...c.powers, ...c.teams].join(' ').toLowerCase().includes(st.q)));
    list.sort(st.sort === 'apps' ? (a, b) => appsOf(b.id).length - appsOf(a.id).length : st.sort === 'year' ? (a, b) => (a.comic.year || 9999) - (b.comic.year || 9999) : (a, b) => a.name.localeCompare(b.name));
    $('#cg').innerHTML = list.length ? list.map(cCard).join('') : '<div class="empty" style="grid-column:1/-1">No characters match these filters.</div>';
  };
  $('#cf').oninput = e => { st.q = e.target.value.toLowerCase().trim(); draw(); };
  $('#roles').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.role = b.dataset.r; document.querySelectorAll('#roles .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  $('#ct').onchange = e => { st.team = e.target.value; draw(); };
  $('#cs').onchange = e => { st.sort = e.target.value; draw(); };
  draw();
}

let closeIntro = () => {};
function playIntro(c, {welcome = false} = {}) {
  closeIntro();
  const el = $('#intro');
  el.style.setProperty('--cc', c.c[0]);
  const q = welcome ? 'Doom have collected you.' : (c.quote ? c.quote.t : c.intro);
  const quoted = !welcome && !!c.quote;
  const title = welcome ? 'You have been collected' : c.name;
  el.innerHTML = `<div class="flash"></div><div class="streaks"></div><div class="in"><div class="ie">${cPic(c)}</div>
   <h1 aria-label="${esc(title)}">${[...title].map((ch, k) => `<span style="animation-delay:${0.9 + k * 0.05}s">${esc(ch)}</span>`).join('')}</h1>
   <div class="iq" aria-live="polite"></div><div class="intro-controls"><button class="btn red" id="intro-continue" type="button">Continue</button></div></div><div class="skip">Choose Continue, click outside, or press Esc to skip</div>`;
  el.classList.add('on');
  const iq = el.querySelector('.iq'); let k = 0, t;
  const startAt = setTimeout(() => { t = setInterval(() => { iq.textContent = (quoted ? '“' : '') + q.slice(0, ++k) + (k >= q.length && quoted ? '”' : ''); if (k >= q.length) clearInterval(t); }, 38); }, 1700);
  const close = () => { clearTimeout(startAt); clearInterval(t); clearTimeout(auto); el.classList.remove('on'); el.innerHTML = ''; document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  const auto = setTimeout(close, Math.max(9000, 1700 + q.length * 38 + 1800));
  el.onclick = close;
  $('#intro-continue').onclick = e => { e.stopPropagation(); close(); };
  closeIntro = close; document.addEventListener('keydown', key);
}

function profile(id) {
  const c = byId[id]; if (!c) return notFound();
  pushRecent(id);
  const apps = appsOf(id), con = connected(id), fav = store.has('fav', id);
  const screenProject = apps.find(a => imgSrc('p-' + a.pid))?.p;
  const list = (t, a) => `<div class="box"><h3>${t}</h3>${a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="mute">Not added yet.</p>'}</div>`;
  app.innerHTML = `
  <section class="phero" style="--cc:${c.c[0]}"><div class="wrap">
   <div><div class="kick">${esc(c.role)}${c.teams.length ? ' · ' + c.teams.map(esc).join(', ') : ''}</div>
    <h1>${esc(c.name)}</h1><div class="real">${esc(c.real)}${c.alias ? ` · also known as ${esc(c.alias)}` : ''}</div>
    <p>${esc(c.intro)}</p>
    ${c.quote ? `<blockquote>“${esc(c.quote.t)}”<cite>${esc(c.quote.src)}</cite></blockquote>` : `<p class="mute small">No verified signature quote has been added for this character yet.</p>`}
    <div class="acts"><button class="btn red" id="replay">▶ Play introduction</button><button class="btn ${fav ? 'on' : ''}" id="fav" aria-pressed="${fav}">${fav ? '★ Favorited' : '☆ Add to favorites'}</button><a class="btn" href="#compare" id="cmpbtn">Compare</a></div>
   </div><div class="portrait">${cPic(c)}<p class="small mute">${imgSrc('c-' + id) ? '' : 'Original artwork inspired by this character\'s powers.'}</p>${imgTools('c-' + id)}</div></div></section>
  <nav class="tabs" aria-label="Profile sections"><div class="wrap">
   <a href="#c-${id}" data-s="s-over">Overview</a><a href="#c-${id}" data-s="s-pow">Powers</a><a href="#c-${id}" data-s="s-app">Appearances (${apps.length})</a><a href="#c-${id}" data-s="s-web">Connections</a><a href="#c-${id}" data-s="s-com">Comics vs. MCU</a><a href="#c-${id}" data-s="s-ver">Multiverse</a>
  </div></nav>
  <section class="band" id="s-over"><div class="wrap">
   <div class="facts"><div><small>Real name</small><b>${esc(c.real)}</b></div><div><small>Played by</small><b>${esc(c.actor)}</b></div><div><small>First comic</small><b>${esc(c.comic.first)}${c.comic.year ? ` (${c.comic.year})` : ''}</b></div><div><small>First on screen</small><b>${apps[0] ? `<a href="#p-${apps[0].pid}">${esc(apps[0].p.t)}</a>` : '—'}</b></div></div>
   <div class="cols"><div class="box"><h3>Origin</h3><p>${esc(c.origin)}</p></div><div class="box"><h3>Story so far</h3><p>${esc(c.bio)}</p></div><div class="box"><h3>Personality</h3><p>${esc(c.pers)}</p>${c.quote2 ? `<h3 style="margin-top:18px">Also associated</h3><p>“${esc(c.quote2.t)}”<br><span class="small mute">${esc(c.quote2.src)}</span></p>` : ''}</div></div>
  </div></section>
  <section class="band alt" id="s-pow"><div class="wrap"><h2>Powers and abilities</h2><div class="cols">
   ${list('Powers', c.powers)}${list('Weapons and equipment', c.gear)}${list('Weaknesses', c.weak)}<div class="box"><h3>Skills and intelligence</h3><p>${esc(c.skills)}</p></div>
  </div></div></section>
  <section class="band" id="s-app"><div class="wrap"><div class="shead"><h2>Appearances</h2><span class="small mute">In release order. A filled red dot is a main role, a small dot is a cameo.</span></div>
   ${apps.length ? `<ol class="apps">${apps.map(a => `<li><span class="y">${year(a.p)}</span><span class="dot ${a.r}"></span><span><a href="#p-${a.pid}">${esc(a.p.t)}</a><span class="n">${ROLE[a.r]} · ${TYPE[a.p.type]} · ${esc(a.p.uni)}${a.actor ? ' · played by ' + esc(a.actor) : ''}${a.note ? ' · ' + esc(a.note) : ''}${released(a.p) ? '' : ' · upcoming'}</span></span><span class="pill">${ROLE[a.r].split(' ')[0]}</span></li>`).join('')}</ol>` : '<div class="empty">No appearances linked yet.</div>'}
  </div></section>
  <section class="band alt" id="s-web"><div class="wrap"><div class="shead"><h2>Connections</h2><span class="small mute">Characters who share the most projects with ${esc(c.name)}</span></div>
   ${con.length ? `<div class="web" id="web"></div>` : '<div class="empty">No connected characters yet.</div>'}
   ${id === 'doctor-doom' ? `<div class="box" style="margin-top:22px"><h3>Avengers: Doomsday connections</h3><p>Doctor Doom is linked to the characters with profiles from the film below. The announced cast also includes Fantastic Four performers Pedro Pascal, Vanessa Kirby, Joseph Quinn and Ebon Moss-Bachrach.</p><a class="btn" href="#p-avengers-doomsday">Open the Doomsday cast and film page</a></div>` : ''}
   ${con.length ? `<h3 style="margin-top:28px">Connected characters</h3><div class="grid">${con.slice(0, 12).map(x => cCard(x.c).replace('</b>', `</b><span class="small" style="color:var(--gold)">${x.k} shared ${x.k === 1 ? 'project' : 'projects'}</span><br>`)).join('')}</div>` : ''}
  </div></section>
  <section class="band" id="s-com"><div class="wrap"><h2>Comics vs. screen</h2><div class="cols">
   <div class="box"><span class="pill g">Comics continuity</span><div class="comic-preview">${cPic(c)}</div><h3 style="margin-top:10px">First appearance</h3><p>${esc(c.comic.first)}${c.comic.year ? `, ${c.comic.year}` : ''}</p><h3>Key differences</h3><p>${esc(c.comic.diff)}</p><p class="small mute">${imgSrc('c-' + id) ? 'User-provided character artwork.' : 'Original power-themed illustration.'}</p><div class="acts"><a class="btn" href="https://www.marvel.com/comics" target="_blank" rel="noopener noreferrer">Browse Marvel Comics ↗</a><a class="btn" href="https://www.marvel.com/unlimited" target="_blank" rel="noopener noreferrer">Marvel Unlimited ↗</a></div></div>
   <div class="box"><span class="pill r">Screen continuity</span><div class="comic-preview">${screenProject ? pPic(screenProject) : cPic(c)}</div><h3 style="margin-top:10px">On screen</h3><p>${esc(c.origin)}</p><p class="small mute">${screenProject ? `Poster: ${esc(screenProject.t)}.` : 'Character artwork shown for reference.'}</p></div>
  </div></div></section>
  <section class="band alt" id="s-ver"><div class="wrap"><h2>Versions across the multiverse</h2><div class="grid wide">
   ${c.versions.map(v => `<div class="box"><span class="pill">${esc(v.u)}</span><h3 style="margin-top:10px">${esc(v.n)}</h3><p class="mute">Played by ${esc(v.w)}</p></div>`).join('')}
  </div></div></section>`;
  document.querySelectorAll('.tabs a').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.s).scrollIntoView({behavior: 'smooth'}); });
  $('#replay').onclick = () => playIntro(c);
  $('#fav').onclick = () => { const on = store.toggle('fav', id); const b = $('#fav'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '★ Favorited' : '☆ Add to favorites'; toast(on ? 'Added to favorites' : 'Removed from favorites'); };
  $('#cmpbtn').onclick = () => { cmpPick = [id, con[0]?.c.id || C[0].id]; };
  bindImgTools(() => profile(id));
  if (con.length) drawWeb(c, con.slice(0, 10));
  let seen = []; try { seen = JSON.parse(sessionStorage.getItem('mud-intro') || '[]'); } catch {}
  if (!seen.includes(id)) { seen.push(id); try { sessionStorage.setItem('mud-intro', JSON.stringify(seen)); } catch {} playIntro(c); }
}

function drawWeb(c, con) {
  const w = $('#web');
  const pts = con.map((x, i) => { const a = (i / con.length) * Math.PI * 2 - Math.PI / 2; return {x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38, ...x}; });
  const max = Math.max(...con.map(x => x.k));
  w.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pts.map(p => `<line x1="50" y1="50" x2="${p.x}" y2="${p.y}" stroke="${c.c[0]}" stroke-opacity="${0.3 + 0.6 * p.k / max}" stroke-width="${0.2 + 0.6 * p.k / max}" vector-effect="non-scaling-stroke" style="stroke-width:${1 + 3 * p.k / max}px"/>`).join('')}</svg>
   <a class="node me" href="#c-${c.id}" style="left:50%;top:50%">${emb(c)}<span>${esc(c.name)}</span></a>
   ${pts.map(p => `<a class="node" href="#c-${p.c.id}" style="left:${p.x}%;top:${p.y}%" title="${p.k} shared projects">${emb(p.c)}<span>${esc(p.c.name)}</span></a>`).join('')}`;
}

function movieList(kind) {
  const isShows = kind === 'shows';
  const base = P.filter(p => isShows ? p.type !== 'film' : p.type === 'film');
  const unis = [...new Set(base.map(p => p.uni))];
  let f = 'All';
  app.innerHTML = `<section class="band"><div class="wrap"><h1>${isShows ? 'TV &amp; Animated' : 'Movies'}</h1>
   <p class="mute">${isShows ? 'Live-action series and animated projects.' : 'Marvel Studios films and other Marvel movies, kept clearly separate.'} Open any title for a plain-language summary and everyone who appears in it.</p>
   <div class="chips" id="uf" style="margin:20px 0">${['All', ...unis].map(u => `<button class="chip ${u === 'All' ? 'on' : ''}" data-u="${esc(u)}">${esc(u)}</button>`).join('')}</div>
   <div class="grid" id="mg"></div></div></section>`;
  const draw = () => { const l = base.filter(p => f === 'All' || p.uni === f).sort((a, b) => a.d.localeCompare(b.d)); $('#mg').innerHTML = l.map(p => pCard(p, `${esc(p.uni)}${p.ph ? ' · Phase ' + p.ph : ''}${released(p) ? '' : ' · Upcoming'}`)).join(''); };
  $('#uf').onclick = e => { const b = e.target.closest('button'); if (!b) return; f = b.dataset.u; document.querySelectorAll('#uf .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  draw();
}

function project(id) {
  const p = pById[id]; if (!p) return notFound();
  const chars = charsIn(id).sort((a, b) => order[a.r] - order[b.r]);
  const rel = relatedProjects(id).slice(0, 8);
  const mcu = P.filter(x => x.chrono).sort((a, b) => a.chrono - b.chrono), ci = mcu.indexOf(p);
  const out = released(p), w = store.has('watch', id);
  const enc = encodeURIComponent(p.t + ' ' + year(p));
  let prediction = '';
  try { prediction = localStorage.getItem('mud-prediction-' + id) || ''; } catch {}
  app.innerHTML = `
  <section class="mhero" style="--pg:${pg(p)}"><div class="wrap">
   <div>${pCard(p, esc(p.uni))}${imgTools('p-' + id)}</div>
   <div><div class="kick">${TYPE[p.type]} · ${esc(p.uni)}${p.ph ? ' · Phase ' + p.ph : ''}</div><h1>${esc(p.t)}</h1>
    <div class="facts" style="margin:18px 0"><div><small>${out ? 'Released' : 'Release date'}</small><b>${fmtD(p.d)}</b></div><div><small>${p.type === 'film' ? 'Runtime' : 'Length'}</small><b>${esc(p.run || 'Not announced')}</b></div><div><small>Director</small><b>${esc(p.dir || 'Not announced')}</b></div><div><small>Villain</small><b>${esc(p.villain || 'Not announced')}</b></div></div>
    <div class="acts"><button class="btn ${w ? 'on' : ''}" id="watch" aria-pressed="${w}">${w ? '✓ On watchlist' : '+ Watchlist'}</button><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(p.t + ' official trailer')}" rel="noopener">Find official trailer ↗</a></div>
   </div></div></section>
  <section class="band"><div class="wrap cols" style="align-items:start">
   <div><h2>Story</h2>
    <form class="box prediction-box" id="prediction-form" ${prediction ? 'hidden' : ''}>
     <label for="prediction"><b>Before the spoilers: what do you think will happen?</b></label>
     <p class="small mute">Write your prediction first. It is saved only in this browser.</p>
     <textarea id="prediction" maxlength="1000" required placeholder="Your prediction..." rows="3"></textarea>
     <button class="btn red" type="submit">Save prediction and reveal story</button>
    </form>
    <div class="prediction-saved" id="prediction-saved" ${prediction ? '' : 'hidden'}><p><b>Your prediction:</b> <span id="prediction-text">${esc(prediction)}</span></p><button class="btn small-btn" id="edit-prediction" type="button">Edit prediction</button></div>
    <div id="story-reveal" ${prediction ? '' : 'hidden'}>
    ${p.q ? `<div class="seg" role="tablist"><button class="on" data-m="q" role="tab">Quick summary</button><button data-m="f" role="tab">Full story</button></div><div id="sum"></div>`
      : `<div class="empty">${out ? 'A checked story summary is not available yet, so we will not guess what happens.' : 'Plot details have not been officially released.'}</div>`}
    ${p.why ? `<h3 style="margin-top:24px">Why it matters</h3><p>${esc(p.why)}</p>` : ''}
    <h3 style="margin-top:24px">Post-credits clip</h3>
    ${p.pc ? `<p class="mute">Look for a clip published by Marvel or Disney. Check the channel before watching; unofficial uploads may appear in search results.</p><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${p.t} post-credits scene official Marvel Studios`)}" target="_blank" rel="noopener noreferrer">Search official YouTube clips ↗</a>` : `<p class="mute">${out ? 'No official post-credits clip is linked here.' : 'Not known before release.'}</p>`}
    </div>
   </div>
   <div><h2>Where to watch</h2><div class="player" style="--pg:${pg(p)}"><div>
     <button class="play" aria-label="Show official viewing options" id="playb"></button>
     <b>${out ? 'Watch through official services' : `Coming ${fmtD(p.d)}`}</b>
     <p class="small mute" style="margin:8px auto 0">This site doesn't host or embed movies. Find legitimate rental, purchase, or streaming options for your region.</p>
     <div class="acts" style="justify-content:center;margin-top:12px" id="opts" hidden>
     <a class="btn red" href="https://www.justwatch.com/${(/^[a-z]{2}-([a-z]{2})$/i.exec(navigator.language || '')?.[1] || 'us').toLowerCase()}/search?q=${enc}" target="_blank" rel="noopener noreferrer">Find legal ways to watch ↗</a>
     </div></div></div>
    <h3 style="margin-top:24px">Timeline placement</h3>
    ${p.chrono ? `<p>#${p.chrono} in MCU story order${p.disp ? ` <span class="pill g">Disputed</span><br><span class="small mute">${esc(p.disp)}</span>` : ''}</p>
      <div class="acts">${ci > 0 ? `<a class="btn" href="#p-${mcu[ci - 1].id}">← ${esc(mcu[ci - 1].t)}</a>` : ''}${ci < mcu.length - 1 ? `<a class="btn" href="#p-${mcu[ci + 1].id}">${esc(mcu[ci + 1].t)} →</a>` : ''}</div>`
      : `<p class="mute">${esc(p.disp || (p.uni.startsWith('MCU') ? 'Not placed yet.' : 'Separate universe, so it has no place in MCU story order.'))}</p>`}
   </div></div></section>
  <section class="band alt"><div class="wrap"><div class="shead"><h2>Characters in this ${p.type === 'film' ? 'film' : 'title'}</h2><span class="small mute">${chars.length ? 'Click any character for their full profile' : ''}</span></div>
   ${chars.length ? `<div class="cast">${chars.map(l => cCard(l.c).replace(`<span>${esc(l.c.real)}</span>`, `<span>${ROLE[l.r]}${l.actor ? ' · ' + esc(l.actor) : ''}${l.note ? '<br>' + esc(l.note) : ''}</span>`)).join('')}</div>` : `<div class="empty">${released(p) ? 'None of this title\'s characters have profiles yet.' : 'Characters have not been officially confirmed.'}</div>`}
   <h3 style="margin-top:28px">Cast</h3><p>${esc(p.cast)}</p>
   ${id === 'avengers-doomsday' ? `<div class="box" style="margin-top:20px"><h3>Fantastic Four connection</h3><p>These Fantastic Four cast members are also listed in the announced Doomsday cast: Pedro Pascal, Vanessa Kirby, Joseph Quinn and Ebon Moss-Bachrach. Individual Fantastic Four profiles are not in this database yet.</p><a class="btn" href="https://www.marvel.com/movies/the-fantastic-four-first-steps" target="_blank" rel="noopener noreferrer">Official Fantastic Four movie page ↗</a></div>` : ''}
  </div></section>
  ${rel.length ? `<section class="band"><div class="wrap"><div class="shead"><h2>Connected projects</h2><span class="small mute">Share the most characters with this one</span></div><div class="rail">${rel.map(r => pCard(r)).join('')}</div></div></section>` : ''}`;
  if (p.q) {
    const sum = $('#sum'); let ok = false;
    const show = m => {
      document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      if (m === 'q') sum.innerHTML = `<p style="font-size:18px">${esc(p.q)}</p>`;
      else sum.innerHTML = ok ? `<p>${esc(p.f)}</p>` : `<div class="spoil"><p>The full story contains spoilers, including the ending.</p><button class="btn red" id="okf">Show full story</button></div>`;
      $('#okf')?.addEventListener('click', () => { ok = true; show('f'); });
    };
    document.querySelectorAll('.seg button').forEach(b => b.onclick = () => show(b.dataset.m)); show('q');
  }
  const predictionForm = $('#prediction-form');
  predictionForm?.addEventListener('submit', e => {
    e.preventDefault();
    const text = $('#prediction').value.trim();
    if (!text) { $('#prediction').focus(); return; }
    try { localStorage.setItem('mud-prediction-' + id, text); } catch { toast('Could not save prediction; revealing the story for this visit'); }
    $('#prediction-text').textContent = text;
    predictionForm.hidden = true;
    $('#prediction-saved').hidden = false;
    $('#story-reveal').hidden = false;
  });
  $('#edit-prediction')?.addEventListener('click', () => {
    $('#prediction').value = $('#prediction-text').textContent;
    $('#prediction-form').hidden = false;
    $('#prediction-saved').hidden = true;
    $('#story-reveal').hidden = true;
    $('#prediction').focus();
  });
  bindImgTools(() => project(id));
  $('#playb').onclick = () => { $('#opts').hidden = false; };
  $('#watch').onclick = () => { const on = store.toggle('watch', id); const b = $('#watch'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ On watchlist' : '+ Watchlist'; toast(on ? 'Added to watchlist' : 'Removed from watchlist'); };
}

function teams() {
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Teams</h1><p class="mute">Membership comes from character profiles, and each team page lists the films where its members appear together.</p>
   <div class="grid wide" style="margin-top:22px">${Object.keys(TEAMS).map(t => { const m = C.filter(c => c.teams.includes(t)); return `<a class="box" href="#team-${slug(t)}" style="text-decoration:none;display:block"><h3>${esc(t)}</h3><p class="mute small">${esc(TEAMS[t])}</p><div style="display:flex;gap:4px;flex-wrap:wrap">${m.slice(0, 8).map(c => `<span style="width:34px">${emb(c)}</span>`).join('')}</div><span class="small mute">${m.length} ${m.length === 1 ? 'member' : 'members'} in database</span></a>`; }).join('')}</div></div></section>`;
}
function team(s) {
  const t = Object.keys(TEAMS).find(x => slug(x) === s); if (!t) return notFound();
  const m = C.filter(c => c.teams.includes(t)), ids = new Set(m.map(c => c.id)), n = {};
  LINKS.forEach(l => { if (ids.has(l.cid)) n[l.pid] = (n[l.pid] || 0) + 1; });
  const together = Object.entries(n).filter(([, k]) => k >= 2).map(([id, k]) => ({p: pById[id], k})).sort((a, b) => a.p.d.localeCompare(b.p.d));
  app.innerHTML = `<section class="band"><div class="wrap"><a class="mute" href="#teams">← All teams</a><h1 style="margin-top:10px">${esc(t)}</h1><p>${esc(TEAMS[t])}</p>
   <h2 style="margin-top:30px">Members</h2><div class="grid">${m.map(cCard).join('')}</div></div></section>
   <section class="band alt"><div class="wrap"><h2>Appearing together</h2><p class="mute">Projects where at least two members appear.</p>
   ${together.length ? `<div class="grid">${together.map(x => pCard(x.p, `${x.k} members`)).join('')}</div>` : '<div class="empty">No shared projects in the database yet.</div>'}</div></section>`;
}

function timeline() {
  let mode = 'release';
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Timeline</h1><p class="mute">Switch between the order titles came out and the order their stories happen. Placements that fans dispute are marked in gold.</p>
   <div class="seg" style="margin:18px 0"><button class="on" data-m="release">Release order</button><button data-m="chrono">MCU story order</button></div>
   <ol class="tl" id="tl"></ol><div id="tl2"></div></div></section>`;
  const row = (p, n) => `<li><a href="#p-${p.id}" class="${p.disp && mode === 'chrono' ? 'dis' : ''}"><span class="num">${n}</span><span class="sw" style="--pg:${pg(p)}"></span><span><b>${esc(p.t)}</b><small>${fmtD(p.d)} · ${TYPE[p.type]} · ${esc(p.uni)}${p.disp && mode === 'chrono' ? ' · ' + esc(p.disp) : ''}</small></span><span class="pill ${released(p) ? '' : 'r'}">${released(p) ? year(p) : 'Upcoming'}</span></a></li>`;
  const draw = () => {
    document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    if (mode === 'release') { $('#tl').innerHTML = P.slice().sort((a, b) => a.d.localeCompare(b.d)).map((p, i) => row(p, i + 1)).join(''); $('#tl2').innerHTML = ''; }
    else {
      $('#tl').innerHTML = P.filter(p => p.chrono).sort((a, b) => a.chrono - b.chrono).map(p => row(p, p.chrono)).join('');
      const rest = P.filter(p => !p.chrono && p.uni.startsWith('MCU'));
      $('#tl2').innerHTML = `<h2 style="margin-top:40px">Not placed in story order</h2><p class="mute">New releases, alternate universes, and placements that aren't confirmed.</p><ol class="tl">${rest.map(p => row(p, '—')).join('')}</ol>`;
    }
  };
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
  draw();
}

function multiverse() {
  const groups = {};
  C.forEach(c => c.versions.forEach(v => (groups[v.u] = groups[v.u] || []).push({c, v})));
  const keys = Object.keys(groups).sort((a, b) => (a.startsWith('Earth-616') ? -1 : b.startsWith('Earth-616') ? 1 : a.localeCompare(b)));
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Multiverse explorer</h1><p class="mute">Different versions of characters, grouped by universe or source. Earth-616 is the main MCU reality, and every other group is shown separately so they don't get mixed into its continuity.</p>
   <div class="chips" style="margin:20px 0">${keys.map(k => `<a class="chip" href="#multiverse" data-k="${esc(slug(k))}">${esc(k)} (${groups[k].length})</a>`).join('')}</div>
   ${keys.map(k => `<div id="u-${slug(k)}" style="margin-top:34px"><h2>${esc(k)}</h2><div class="grid wide">${groups[k].map(({c, v}) => `<a class="box" href="#c-${c.id}" style="text-decoration:none;display:flex;gap:14px;align-items:center"><span style="width:56px;flex:none">${emb(c)}</span><span><b>${esc(v.n)}</b><br><span class="small mute">${esc(v.w)}</span></span></a>`).join('')}</div></div>`).join('')}
  </div></section>`;
  document.querySelectorAll('.chip[data-k]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById('u-' + a.dataset.k).scrollIntoView({behavior: 'smooth'}); });
}

let cdTimer;
function upcoming() {
  const t = today();
  const up = P.filter(p => parseD(p.d) > t).sort((a, b) => a.d.localeCompare(b.d));
  const recent = P.filter(p => { const d = parseD(p.d); return d <= t && (t - d) / 864e5 <= 60; });
  const dd = pById['avengers-doomsday'], ddOut = released(dd);
  const sw = pById['avengers-secret-wars'];
  const ddChars = charsIn(dd.id);
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Upcoming and new</h1>
   <p class="mute">Only officially announced projects with confirmed dates appear here. Rumors are not listed. Last checked December 21, 2026.</p>
   <div class="feature" style="margin-top:24px">
    <div class="kick">${ddOut ? 'Out now in theaters' : 'Coming soon'}</div><h1>Avengers: Doomsday</h1>
    <p>${ddOut ? `Released ${fmtD(dd.d)}.` : `Releasing ${fmtD(dd.d)}.`} Directed by ${esc(dd.dir)}. Robert Downey Jr. returns to the MCU as Doctor Doom.</p>
    <h3 style="margin-top:20px">Confirmed characters with profiles</h3>
    <div class="cast" style="margin:12px 0 18px">${ddChars.map(l => cCard(l.c)).join('')}</div>
    <p class="small mute">Cast as announced by Marvel Studios: ${esc(dd.cast)}</p>
    <div class="acts"><a class="btn red" href="#p-${dd.id}">Film page</a><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent('Avengers Doomsday official trailer')}" rel="noopener">Official trailer ↗</a></div>
   </div>
   <div class="feature" style="margin-top:24px;background:radial-gradient(ellipse 60% 90% at 85% 50%,#5a3a8a 0%,transparent 70%),#090a0c">
    <div class="kick">Next Avengers film</div><h2>Avengers: Secret Wars</h2><p>Announced for ${fmtD(sw.d)}, directed by ${esc(sw.dir)}. Cast and plot have not been officially announced.</p>
    <div class="cd" id="cd" aria-live="off"></div><a class="btn" href="#p-${sw.id}">Film page</a>
   </div>
   ${up.length ? `<h2 style="margin-top:40px">All upcoming</h2><div class="grid">${up.map(p => pCard(p, fmtD(p.d))).join('')}</div>` : ''}
   ${recent.length ? `<h2 style="margin-top:40px">Recently released</h2><div class="grid">${recent.map(p => pCard(p, fmtD(p.d))).join('')}</div>` : ''}
   <div class="box" style="margin-top:40px"><h3>News and automatic updates</h3><p class="mute">Live news feeds are planned for Stage 2. They need a small server, because this page can't fetch outside sources by itself. For now, every date here was checked by hand.</p></div>
  </div></section>`;
  const tick = () => {
    const el = $('#cd'); if (!el) return clearInterval(cdTimer);
    let s = Math.max(0, (parseD(sw.d) - new Date()) / 1000);
    const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); const sec = Math.floor(s - m * 60);
    el.innerHTML = [[d, 'days'], [h, 'hours'], [m, 'minutes'], [sec, 'seconds']].map(([v, l]) => `<div><b>${v}</b><small>${l}</small></div>`).join('');
  };
  tick(); clearInterval(cdTimer); cdTimer = setInterval(tick, 1000);
}

let cmpPick = null;
function compare() {
  const [a0, b0] = cmpPick || ['iron-man', 'captain-america']; cmpPick = null;
  const opts = sel => C.slice().sort((x, y) => x.name.localeCompare(y.name)).map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Compare characters</h1><p class="mute">A side-by-side look using facts from each profile. There are no made-up power scores.</p>
   <div class="cmp" style="margin-top:20px"><div><select id="ca" aria-label="First character">${opts(a0)}</select><div id="cha"></div></div><div><select id="cb" aria-label="Second character">${opts(b0)}</select><div id="chb"></div></div></div>
   <div id="crows" style="margin-top:20px"></div></div></section>`;
  const draw = () => {
    const a = byId[$('#ca').value], b = byId[$('#cb').value];
    [['#cha', a], ['#chb', b]].forEach(([s, c]) => $(s).innerHTML = `<div style="max-width:180px">${cCard(c)}</div>`);
    const sh = shared(a.id, b.id);
    const row = (l, x, y) => `<div class="cmprow"><span>${x}</span><span>${l}</span><span>${y}</span></div>`;
    $('#crows').innerHTML = row('Real name', esc(a.real), esc(b.real)) + row('Played by', esc(a.actor), esc(b.actor)) + row('Role', esc(a.role), esc(b.role)) +
      row('Teams', esc(a.teams.join(', ') || '—'), esc(b.teams.join(', ') || '—')) + row('First comic', `${esc(a.comic.first)} ${a.comic.year || ''}`, `${esc(b.comic.first)} ${b.comic.year || ''}`) +
      row('Appearances', appsOf(a.id).length, appsOf(b.id).length) + row('Powers', esc(a.powers.join('; ')), esc(b.powers.join('; '))) + row('Weaknesses', esc(a.weak.join('; ')), esc(b.weak.join('; '))) +
      `<h3 style="margin-top:26px">Appeared together in ${sh.length} ${sh.length === 1 ? 'project' : 'projects'}</h3>${sh.length ? `<div class="rail">${sh.map(p => pCard(p)).join('')}</div>` : '<p class="mute">They have not shared the screen yet.</p>'}`;
  };
  $('#ca').onchange = draw; $('#cb').onchange = draw; draw();
}

function myList() {
  const fav = store.get('fav').map(id => byId[id]).filter(Boolean), w = store.get('watch').map(id => pById[id]).filter(Boolean), r = store.get('recent').map(id => byId[id]).filter(Boolean);
  const favIds = new Set(fav.map(c => c.id)), n = {};
  LINKS.forEach(l => { if (favIds.has(l.cid) && !store.has('watch', l.pid)) n[l.pid] = (n[l.pid] || 0) + 1; });
  const recs = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => pById[id]);
  app.innerHTML = `<section class="band"><div class="wrap"><h1>My list</h1><p class="mute">Saved in this browser only.</p>
   <h2 style="margin-top:30px">Favorite characters</h2>${fav.length ? `<div class="grid">${fav.map(cCard).join('')}</div>` : '<div class="empty">Tap “Add to favorites” on any profile.</div>'}
   <h2 style="margin-top:40px">Watchlist</h2>${w.length ? `<div class="grid">${w.map(p => pCard(p)).join('')}</div>` : '<div class="empty">Add films and shows from their pages.</div>'}
   ${recs.length ? `<h2 style="margin-top:40px">Recommended for you</h2><p class="mute">Titles featuring your favorites that aren't on your watchlist.</p><div class="grid">${recs.map(p => pCard(p)).join('')}</div>` : ''}
   ${r.length ? `<h2 style="margin-top:40px">Recently viewed</h2><div class="rail">${r.map(cCard).join('')}</div>` : ''}
  </div></section>`;
}

function notFound() { app.innerHTML = `<section class="band"><div class="wrap"><h1>Not in the database yet</h1><p class="mute">This page doesn't exist yet. Stage 1 covers ${C.length} characters and ${P.length} titles.</p><a class="btn red" href="#home">Back home</a></div></section>`; }

// ---------- global search overlay ----------
function openSearch() {
  location.hash = 'home';
  setTimeout(() => { const i = $('#hq'); if (i) { i.focus(); i.scrollIntoView({block: 'center'}); } }, 60);
}
$('#qbtn').onclick = openSearch;
document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

// ---------- router ----------
function route() {
  closeIntro();
  clearInterval(heroTimer); clearInterval(cdTimer);
  const h = location.hash.slice(1) || 'home';
  const nav = h.startsWith('c-') ? 'characters' : h.startsWith('team-') ? 'teams' : h.startsWith('p-') ? (pById[h.slice(2)]?.type === 'film' ? 'movies' : 'shows') : h;
  document.querySelectorAll('nav.main a').forEach(a => a.classList.toggle('on', a.dataset.n === nav));
  if (h.startsWith('c-')) profile(h.slice(2));
  else if (h.startsWith('p-')) project(h.slice(2));
  else if (h.startsWith('team-')) team(h.slice(5));
  else ({home, characters, movies: () => movieList('movies'), shows: () => movieList('shows'), teams, timeline, multiverse, upcoming, compare, 'my-list': myList}[h] || notFound)();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
$('#count').textContent = `${C.length} characters, ${P.length} films and shows, and ${LINKS.length} character-to-project links`;
route();
setTimeout(() => { const l = $('#loader'); l.style.opacity = 0; setTimeout(() => l.remove(), 500); }, 500);
}
