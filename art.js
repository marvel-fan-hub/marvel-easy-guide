// Original generated artwork: abstract scenes themed on each character's powers.
// No costumes, logos or symbols are drawn. viewBox 300 x 400 (portrait).
{
const W = 300, H = 400;
const rng = seed => { let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const range = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');

// each motif: (r, a, b, u) => svg markup.  a/b = character colours, u = unique id prefix
const M = {
 lightning(r, a, b, u) {
  const bolt = (x, len, w) => { let y = 0, px = x, d = `M${x} 0`; while (y < len) { y += 18 + r() * 30; px += (r() - .5) * 60; d += `L${px.toFixed(0)} ${y.toFixed(0)}`; } return `<path d="${d}" stroke="#dff1ff" stroke-width="${w}" fill="none" filter="url(#${u}g)"/><path d="${d}" stroke="#fff" stroke-width="${w / 3}" fill="none"/>`; };
  return `${range(6, i => `<ellipse cx="${r() * W}" cy="${r() * 70}" rx="${80 + r() * 90}" ry="${30 + r() * 30}" fill="#0d1420" opacity=".8"/>`)}
   ${bolt(150, 330, 7)}${bolt(60 + r() * 40, 200, 4)}${bolt(200 + r() * 50, 240, 4)}
   <ellipse cx="150" cy="380" rx="170" ry="60" fill="${b}" opacity=".35" filter="url(#${u}g)"/>`;
 },
 tech(r, a, b, u) {
  const traces = range(26, () => { let x = Math.round(r() * 15) * 20, y = Math.round(r() * 20) * 20, d = `M${x} ${y}`; for (let k = 0; k < 4; k++) { r() > .5 ? x += (r() > .5 ? 1 : -1) * 40 : y += (r() > .5 ? 1 : -1) * 40; d += `L${x} ${y}`; } return `<path d="${d}" stroke="${b}" stroke-opacity=".55" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y}" r="3.5" fill="${b}"/>`; });
  return `${traces}<g transform="translate(150 190)" filter="url(#${u}g)">${range(4, i => `<circle r="${36 + i * 26}" fill="none" stroke="#bdf6ff" stroke-opacity="${.9 - i * .18}" stroke-width="${3 - i * .5}" stroke-dasharray="${i % 2 ? '6 10' : '80 24'}" transform="rotate(${r() * 360})"/>`)}</g>
   <circle cx="150" cy="190" r="22" fill="#e6fdff" filter="url(#${u}g)"/><circle cx="150" cy="190" r="12" fill="#fff"/>`;
 },
 valor(r, a, b, u) {
  return `<g transform="translate(150 420)">${range(18, i => `<path d="M0 0L${-18} -520L18 -520z" fill="${i % 2 ? '#fff' : b}" opacity="${i % 2 ? .07 : .22}" transform="rotate(${-85 + i * 10})"/>`)}</g>
   <circle cx="150" cy="420" r="120" fill="#fff" opacity=".18" filter="url(#${u}g)"/>
   ${range(3, i => `<path d="M80 ${240 - i * 46}l70 -34 70 34" stroke="#fff" stroke-opacity="${.5 - i * .14}" stroke-width="10" fill="none" stroke-linejoin="round"/>`)}`;
 },
 rage(r, a, b, u) {
  const cracks = range(9, () => { let x = 150, y = 330, d = `M${x} ${y}`, ang = -Math.PI * r(); for (let k = 0; k < 6; k++) { ang += (r() - .5) * .8; x += Math.cos(ang) * 30; y += Math.sin(ang) * 30; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } return `<path d="${d}" stroke="${b}" stroke-width="3" fill="none" filter="url(#${u}g)"/><path d="${d}" stroke="#d8ffd0" stroke-width="1" fill="none"/>`; });
  return `${range(4, i => `<ellipse cx="150" cy="330" rx="${50 + i * 45}" ry="${16 + i * 14}" fill="none" stroke="${a}" stroke-opacity="${.8 - i * .17}" stroke-width="${6 - i}"/>`)}${cracks}
   ${range(16, () => `<rect x="${60 + r() * 180}" y="${150 + r() * 160}" width="${4 + r() * 12}" height="${4 + r() * 10}" fill="#5a5a50" transform="rotate(${r() * 90} 150 200)"/>`)}`;
 },
 precision(r, a, b, u) {
  return `<g transform="translate(150 190)">${range(4, i => `<circle r="${30 + i * 32}" fill="none" stroke="${i % 2 ? '#fff' : b}" stroke-opacity="${.75 - i * .14}" stroke-width="2"/>`)}
   ${range(36, i => `<path d="M0 -150v${i % 9 ? 6 : 16}" stroke="#fff" stroke-opacity=".5" transform="rotate(${i * 10})"/>`)}
   <path d="M-160 0h120M40 0h120M0 -180v120M0 40v140" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
   <circle r="7" fill="${b}" filter="url(#${u}g)"/><circle r="3" fill="#fff"/></g>
   ${range(5, () => `<path d="M${r() * W} ${r() * H}l${(r() - .5) * 40} ${(r() - .5) * 40}l${(r() - .5) * 30} ${(r() - .5) * 30}" stroke="#9fe0ff" stroke-width="2" fill="none" filter="url(#${u}g)"/>`)}`;
 },
 city(r, a, b, u) {
  let x = -10, bld = '';
  while (x < W) { const w = 22 + r() * 34, h = 80 + r() * 170; bld += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="#0b0d14"/>` + range(Math.floor(h / 18), k => r() > .55 ? `<rect x="${x + 5 + r() * (w - 12)}" y="${H - h + 8 + k * 18}" width="4" height="6" fill="#ffd98a" opacity=".7"/>` : ''); x += w + 2; }
  return `<circle cx="${200 + r() * 50}" cy="80" r="34" fill="#f3efe0" opacity=".85" filter="url(#${u}g)"/>
   ${range(9, () => { const y = 40 + r() * 200; return `<path d="M${-20 + r() * 80} ${y}L${200 + r() * 120} ${y - 60 - r() * 60}" stroke="${pick(r, ['#fff', b])}" stroke-opacity=".35" stroke-width="${1 + r() * 2}"/>`; })}${bld}`;
 },
 kinetic(r, a, b, u) {
  return `${range(9, i => `<ellipse cx="150" cy="200" rx="${20 + i * 22}" ry="${30 + i * 26}" fill="none" stroke="${i % 2 ? '#d9ccff' : b}" stroke-opacity="${1 - i * .1}" stroke-width="${4 - i * .3}" filter="url(#${u}g)"/>`)}
   ${range(24, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${1 + r() * 2.5}" fill="#e6dcff"/>`)}`;
 },
 magic(r, a, b, u) {
  const n = 5 + Math.floor(r() * 4), star = range(n, i => { const t = i / n * Math.PI * 2, t2 = (i + 2) / n * Math.PI * 2; return `<path d="M${Math.cos(t) * 110} ${Math.sin(t) * 110}L${Math.cos(t2) * 110} ${Math.sin(t2) * 110}"/>`; });
  return `<g transform="translate(150 200) rotate(${r() * 60})" stroke="#ffb347" fill="none" filter="url(#${u}g)">
   <circle r="130" stroke-width="3"/><circle r="118" stroke-width="1.5" stroke-dasharray="3 6"/><circle r="110" stroke-width="2"/><circle r="60" stroke-width="2"/><circle r="40" stroke-dasharray="10 6"/>
   <g stroke-width="2">${star}</g>${range(24, i => `<path d="M0 -124h${4 + (i % 3) * 3}" stroke-width="3" transform="rotate(${i * 15})"/>`)}</g>
   ${range(30, () => `<circle cx="${150 + (r() - .5) * 280}" cy="${200 + (r() - .5) * 340}" r="${1 + r() * 2}" fill="#ffd27a"/>`)}`;
 },
 energy(r, a, b, u) {
  return `<g transform="translate(150 190)">${range(28, i => `<path d="M0 0L-6 -${180 + r() * 140}L6 -${180 + r() * 140}z" fill="${i % 3 ? b : '#fff'}" opacity="${.12 + r() * .25}" transform="rotate(${i * 360 / 28 + r() * 6})"/>`)}</g>
   <circle cx="150" cy="190" r="70" fill="${b}" opacity=".6" filter="url(#${u}g)"/><circle cx="150" cy="190" r="34" fill="#fff8d8" filter="url(#${u}g)"/>
   ${range(40, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 2.5}" fill="#fff6c8"/>`)}`;
 },
 chaos(r, a, b, u) {
  return range(14, () => { const x = 150 + (r() - .5) * 120, y = 200 + (r() - .5) * 160; return `<path d="M${x} ${y}c${(r() - .5) * 260} ${(r() - .5) * 260} ${(r() - .5) * 260} ${(r() - .5) * 260} ${(r() - .5) * 300} ${(r() - .5) * 300}" stroke="${pick(r, ['#ff3b4a', '#ff7a88', b])}" stroke-width="${2 + r() * 6}" stroke-linecap="round" fill="none" opacity="${.4 + r() * .5}" filter="url(#${u}g)"/>`; }) +
   `<circle cx="150" cy="200" r="40" fill="#ff3b4a" opacity=".5" filter="url(#${u}g)"/>`;
 },
 wings(r, a, b, u) {
  const side = s => range(11, i => `<ellipse cx="${150 + s * (40 + i * 10)}" cy="${170 + i * 5}" rx="${70 - i * 2}" ry="9" fill="${i % 2 ? '#c9d0d8' : '#8a939c'}" transform="rotate(${s * (-40 + i * 8)} ${150 + s * 20} 200)" opacity=".9"/>`);
  return `${side(1)}${side(-1)}<path d="M0 200L300 200" stroke="${b}" stroke-opacity=".2" stroke-width="80" filter="url(#${u}g)"/>
   ${range(12, () => `<path d="M${r() * W} ${r() * 120}l${-20 + r() * 40} ${60 + r() * 80}" stroke="#fff" stroke-opacity=".25"/>`)}`;
 },
 frost(r, a, b, u) {
  return range(12, () => { const x = r() * W, y = r() * H, s = 20 + r() * 70, rot = r() * 60; return `<path d="M0 -${s}L${s * .4} 0L0 ${s}L-${s * .4} 0z" transform="translate(${x} ${y}) rotate(${rot})" fill="#cfe8ff" fill-opacity="${.08 + r() * .2}" stroke="#e6f4ff" stroke-opacity=".6"/>`; }) +
   range(50, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 2}" fill="#fff"/>`) +
   `<path d="M20 300L280 120" stroke="#e6f4ff" stroke-width="2" opacity=".4" filter="url(#${u}g)"/>`;
 },
 quantum(r, a, b, u) {
  let s = '', x = 150, y = 200, rad = 140, ang = 0;
  for (let i = 0; i < 14; i++) { s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${i % 2 ? '#ffe08a' : '#b98cff'}" stroke-opacity="${.85 - i * .04}" stroke-width="${2.5 - i * .1}"/>`; ang += .7; rad *= .78; x += Math.cos(ang) * rad * .22; y += Math.sin(ang) * rad * .22; }
  return `<g filter="url(#${u}g)">${s}</g>${range(60, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 1.8}" fill="${pick(r, ['#fff', '#ffe08a', '#b98cff'])}"/>`)}`;
 },
 radar(r, a, b, u) {
  return `<g transform="translate(150 200)">${range(5, i => `<circle r="${28 + i * 28}" fill="none" stroke="#7dffb0" stroke-opacity=".35"/>`)}
   <path d="M-150 0h300M0 -150v300" stroke="#7dffb0" stroke-opacity=".25"/>
   <path d="M0 0L150 0A150 150 0 0 0 106 -106z" fill="#7dffb0" opacity=".25" transform="rotate(${r() * 360})"/>
   ${range(6, () => { const t = r() * 6.28, d = 30 + r() * 110; return `<circle cx="${Math.cos(t) * d}" cy="${Math.sin(t) * d}" r="4" fill="#b8ffd4" filter="url(#${u}g)"/>`; })}</g>`;
 },
 cosmic(r, a, b, u) {
  return range(5, () => `<ellipse cx="${r() * W}" cy="${r() * H}" rx="${60 + r() * 100}" ry="${40 + r() * 70}" fill="${pick(r, [a, b, '#3a2a8a', '#8a2b6a'])}" opacity=".45" filter="url(#${u}g)"/>`) +
   range(90, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 1.8}" fill="#fff" opacity="${.4 + r() * .6}"/>`) +
   `<g transform="translate(${80 + r() * 140} ${120 + r() * 150})"><circle r="38" fill="${b}"/><circle r="38" fill="#000" opacity=".35" transform="translate(10 8)"/><ellipse rx="70" ry="14" fill="none" stroke="#f0e2c0" stroke-opacity=".7" stroke-width="3" transform="rotate(-20)"/></g>`;
 },
 slash(r, a, b, u) {
  const n = 3 + Math.floor(r() * 2);
  return `<g transform="rotate(${-30 + r() * 20} 150 200)">${range(n, i => { const x = 90 + i * 40; return `<path d="M${x} 40Q${x + 14} 200 ${x} 360" stroke="${b}" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#${u}g)"/><path d="M${x} 40Q${x + 14} 200 ${x} 360" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`; })}</g>
   ${range(20, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 3}" fill="#fff" opacity=".6"/>`)}`;
 },
 fire(r, a, b, u) {
  return `<circle cx="150" cy="220" r="110" fill="#ff7a1a" opacity=".45" filter="url(#${u}g)"/>` +
   range(16, () => { const x = 20 + r() * 260, h = 120 + r() * 200; return `<path d="M${x - 20} 400Q${x - 30} ${400 - h * .5} ${x} ${400 - h}Q${x + 30} ${400 - h * .5} ${x + 20} 400z" fill="${pick(r, ['#ff4a1a', '#ff9a1f', '#ffd24a'])}" opacity="${.5 + r() * .4}"/>`; }) +
   range(30, () => `<circle cx="${r() * W}" cy="${r() * 260}" r="${1 + r() * 2}" fill="#ffd24a"/>`);
 },
 nature(r, a, b, u) {
  let out = '';
  const br = (x, y, ang, len, d) => { if (d > 6 || len < 8) { out += `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="${pick(r, ['#4f8a3a', '#6aa84f', '#8fcf6a'])}" transform="rotate(${ang * 57} ${x} ${y})"/>`; return; } const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#7a5a36" stroke-width="${Math.max(1, 12 - d * 2)}" stroke-linecap="round"/>`; br(x2, y2, ang - .35 - r() * .3, len * .75, d + 1); br(x2, y2, ang + .35 + r() * .3, len * .75, d + 1); };
  br(150, 400, -Math.PI / 2, 80, 0);
  return `<circle cx="150" cy="150" r="120" fill="#9fdc7a" opacity=".25" filter="url(#${u}g)"/>${out}`;
 },
 orbs(r, a, b, u) {
  const cols = [b, '#f2d27a', a, '#c9a0ff', b, '#fff1c0'];
  return `<circle cx="150" cy="200" r="120" fill="${b}" opacity=".35" filter="url(#${u}g)"/>` +
   cols.map((c, i) => { const t = Math.PI + i / 5 * Math.PI; return `<circle cx="${150 + Math.cos(t) * 100}" cy="${210 + Math.sin(t) * 100}" r="18" fill="${c}" filter="url(#${u}g)"/><circle cx="${150 + Math.cos(t) * 100}" cy="${210 + Math.sin(t) * 100}" r="9" fill="#fff" opacity=".7"/>`; }).join('') +
   range(40, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 1.6}" fill="#fff"/>`);
 },
 illusion(r, a, b, u) {
  return `<g transform="translate(150 200)">${range(12, i => `<path d="M0 0L${40 + r() * 30} -${150 + r() * 40}L-${20 + r() * 30} -${130 + r() * 40}z" fill="${i % 2 ? '#2fa86a' : '#d4a73a'}" fill-opacity="${.15 + r() * .3}" stroke="#e8ffd8" stroke-opacity=".4" transform="rotate(${i * 30})"/>`)}
   <circle r="30" fill="#7dffb0" opacity=".5" filter="url(#${u}g)"/></g>`;
 },
 steel(r, a, b, u) {
  return range(9, i => `<rect x="${-20 + (i % 3) * 110 + r() * 10}" y="${-20 + Math.floor(i / 3) * 145 + r() * 10}" width="110" height="140" rx="6" fill="#9aa5b1" fill-opacity="${.08 + r() * .15}" stroke="#c9d0d8" stroke-opacity=".35"/>`) +
   range(24, () => `<circle cx="${r() * W}" cy="${r() * H}" r="2.5" fill="#c9d0d8" opacity=".5"/>`);
 }
};

const MOTIF = {
 'iron-man': ['tech'], 'captain-america': ['valor'], thor: ['lightning'], hulk: ['rage'], 'black-widow': ['precision'], hawkeye: ['precision'],
 'spider-man': ['city'], 'black-panther': ['kinetic'], shuri: ['tech', 'kinetic'], 'doctor-strange': ['magic'], wong: ['magic'],
 'captain-marvel': ['energy'], 'scarlet-witch': ['chaos'], vision: ['tech', 'energy'], falcon: ['wings'], 'winter-soldier': ['frost', 'steel'],
 'ant-man': ['quantum'], wasp: ['quantum'], 'war-machine': ['tech', 'steel'], 'nick-fury': ['radar'], 'star-lord': ['cosmic'], gamora: ['slash', 'cosmic'],
 rocket: ['fire'], groot: ['nature'], drax: ['slash'], nebula: ['cosmic', 'steel'], thanos: ['orbs'], loki: ['illusion'], ultron: ['tech'],
 deadpool: ['slash', 'chaos'], wolverine: ['slash'], 'doctor-doom': ['magic', 'steel']
};

const defs = (u, a) => `<defs><filter id="${u}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
 <radialGradient id="${u}bg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${a}" stop-opacity=".35"/><stop offset="1" stop-color="#050608"/></radialGradient>
 <linearGradient id="${u}fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
 <pattern id="${u}dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#fff"/></pattern>
 <clipPath id="${u}clip"><rect width="${W}" height="${H * 1.125}" rx="10"/></clipPath></defs>`;
const scene = (key, c, u) => (MOTIF[c.id] || ['energy']).map((m, i) => `<g opacity="${i ? .55 : 1}">${M[m](rng(key + m), c.c[0], c.c[1], u)}</g>`).join('');
const comicBackdrop = (key, accent, h = H) => {
  const r = rng(key + '-comic');
  const cx = 55 + r() * 190, cy = 55 + r() * (h - 110);
  const reach = Math.hypot(W, h);
  const rays = range(28, i => {
    const angle = i * Math.PI * 2 / 28, half = Math.PI / 42;
    const x1 = cx + Math.cos(angle - half) * reach, y1 = cy + Math.sin(angle - half) * reach;
    const x2 = cx + Math.cos(angle + half) * reach, y2 = cy + Math.sin(angle + half) * reach;
    return `<path d="M${cx} ${cy}L${x1} ${y1}L${x2} ${y2}z" fill="${i % 2 ? accent : '#fff'}" opacity="${i % 2 ? '.12' : '.055'}"/>`;
  });
  const streaks = range(16, () => {
    const x = r() * W, y = r() * h;
    return `<path d="M${x} ${y}L${cx + (x - cx) * .32} ${cy + (y - cy) * .32}" stroke="#fff" stroke-width="${1 + r() * 3}" stroke-opacity="${.12 + r() * .28}"/>`;
  });
  return `<g>${rays}${streaks}</g>`;
};
const comicFinish = (u, h = H) => `<rect width="${W}" height="${h}" fill="url(#${u}dots)" opacity=".2"/>
 <path d="M0 0h76L0 118zM${W} ${h}h-76l76 -118z" fill="#050608" opacity=".38"/>
 <rect x="7" y="7" width="${W - 14}" height="${h - 14}" rx="8" fill="none" stroke="#050608" stroke-width="8"/>
 <rect x="11" y="11" width="${W - 22}" height="${h - 22}" rx="6" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="1.5"/>`;

// Character artwork
window.charArt = (c, label = true) => {
  const u = 'a-' + c.id + '-';
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label ? 'Original comic-inspired artwork for ' + c.name.replace(/"/g, '') : ''}">${defs(u, c.c[0])}
   <g clip-path="url(#${u}clip)"><rect width="${W}" height="${H}" fill="#050608"/><rect width="${W}" height="${H}" fill="url(#${u}bg)"/>
   ${comicBackdrop(c.id, c.c[1])}${scene(c.id, c, u)}<rect width="${W}" height="${H}" fill="url(#${u}fade)"/>${comicFinish(u)}</g></svg>`;
};

// Poster artwork: lead character's scene with up to two co-stars blended in
window.posterArt = (p, chars) => {
  const u = 'p-' + p.id + '-';
  if (!chars.length) {
    const r = rng(p.id);
    const height = H * 1.125;
    return `<svg viewBox="0 0 ${W} ${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs(u, '#3a3f47')}
     <g clip-path="url(#${u}clip)"><rect width="100%" height="100%" fill="#07080a"/>${comicBackdrop(p.id, '#8a939c', height)}<g>${M.cosmic(r, '#3a3f47', '#8a939c', u)}</g>${comicFinish(u, height)}</g></svg>`;
  }
  const [lead, ...rest] = chars;
  const height = H * 1.125;
  return `<svg viewBox="0 0 ${W} ${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs(u, lead.c[0])}
   <g clip-path="url(#${u}clip)"><rect width="100%" height="100%" fill="#050608"/><rect width="100%" height="100%" fill="url(#${u}bg)"/>
   ${comicBackdrop(p.id, lead.c[1], height)}
   <g transform="translate(0 25)">${scene(p.id + lead.id, lead, u)}</g>
   ${rest.slice(0, 2).map((c, i) => `<g style="mix-blend-mode:screen" opacity=".55" transform="translate(${i ? 110 : -110} ${60}) scale(.9)">${M[(MOTIF[c.id] || ['energy'])[0]](rng(p.id + c.id), c.c[0], c.c[1], u)}</g>`).join('')}
   <g transform="translate(0 ${height - 120})">${range(14, i => `<path d="M${i * 24 - 10} 120l12 -${30 + rng(p.id + i)() * 60}l12 ${30 + rng(p.id + 'x' + i)() * 60}" fill="#000" opacity=".55"/>`)}</g>
   ${comicFinish(u, height)}</g></svg>`;
};
}
