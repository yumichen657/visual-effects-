// ==================== 火、水、火星、刀：大家共用的特效零件 ====================
// 規則：火往上燒、火星會被重力拉下來再彈起、光會照亮周圍
let light = 0, lp = [0, 0], lightEl = null;            // 這一瞬間的火光有多亮、光源在哪、光是什麼顏色
const glow = (x, y, v) => { light = Math.max(light, v); lp = [x, y]; };
const sparks = (x, y, n, sp, dir, spread = 1) => { for (let i = 0; i < n * SPARKS; i++) { const a = dir + (Math.random() + Math.random() - 1) * 1.5 * spread, v = sp * (.25 + Math.pow(Math.random(), 2) * 1.1); const q = rand(0, .05); add({ k: 'sp', x: x + rand(-3, 3) + Math.cos(a) * v * q, y: y + rand(-3, 3) + Math.sin(a) * v * q, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 760, drag: 1.1, size: rand(.5, 1.5), life: rand(.18, .75) }); } };
const splash = (x, n, sp, d) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + d * rand(.1, 1.15) + rand(-.2, .2), v = sp * rand(.3, 1); add({ k: 'wet', x: x + rand(-8, 8), y: gy - 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 980, drag: .5, size: rand(.6, 1.8), life: rand(.3, .7) }); } };
const steel = (x, y, l, a, w = 3.4) => Q({ k: 6, x, y, w: l, h: w, rot: a, life: .11, line: 1, a: .8 });      // 刀刃劃過的反光，一瞬間就沒了
const flameArc = o => Q(Object.assign({ k: 13, a: 1 }, o));
const groundFire = (x, w, h, life, sweep, a = 1) => Q({ k: 12, x, y: gy - h + 3, w, h, life, a, beh: 1, ax: [w / h, life, sweep, 0] });
const water = (x, w, h, life, two = 1, o = {}) => Q(Object.assign({ k: 15, x, y: gy - h + 4, w, h, life, a: .78, ax: [w / h, life, two, 0] }, o));      // 被砸起來的水
const steam = (x, y, w, h, a = .5) => Q({ k: 14, x, y, w, h, life: 1.2, a, ax: [w / h, 0, 0, 0], beh: 1 });
const heatC = (h, E = el) => h > .72 ? E.core : h > .3 ? E.main.map((v, i) => lerp(v, E.core[i], (h - .3) / .5)) : E.deep.map((v, i) => lerp(v, E.main[i], Math.max(0, h) / .3));      // 溫度變顏色：暗 → 主色 → 最亮
const H1 = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };      // 固定的亂數：同一個 n 永遠一樣
function drawSword(s, tone) {
  const k = s.age < 0 ? 1 + s.age / .09 : 1, D = (1 - k) * 460, w = s.age > 0 && !s.loose ? Math.sin(s.age * 62) * Math.exp(-s.age * 9) * .07 : 0, h = s.hot, E = s.pal || el;
  c.save(); if (!s.loose) { c.beginPath(); c.rect(-400, -600, vw + 800, gy + 601); c.clip(); } c.translate(s.x - Math.cos(s.a) * D, s.y - Math.sin(s.a) * D); c.rotate(s.a + w); c.scale(s.L / 60, s.L / 60);
  const B = [[2, 0], [-6, -2.5], [-44, -2.2], [-44, 2.2], [-4, 2.2]]; if (tone) { shape(B, tone); shape([[-60, -1.4], [-44, -1.4], [-44, 1.4], [-60, 1.4]], tone); c.restore(); return; }
  shape(B, '#5d6b78'); shape([[2, 0], [-6, -2.5], [-44, -2.2], [-44, -.3], [-5, -.2]], '#dfe8ee');
  const g = c.createLinearGradient(2, 0, -44, 0); g.addColorStop(0, css(heatC(h, E), Math.min(1, h * 1.2))); g.addColorStop(.75, css(E.deep, h * .5)); g.addColorStop(1, css(E.deep, 0)); shape(B, g);      // 刀尖燒紅，慢慢變冷
  shape([[-47, -5], [-44, -5], [-44, 5], [-47, 5]], '#2a2320'); shape([[-61, -1.6], [-47, -1.6], [-47, 1.6], [-61, 1.6]], E === BLOOD ? '#1c0d14' : '#5a2024'); line([[-58, -1.5], [-55, 1.5]], .7, '#c9a56a'); line([[-53, -1.5], [-50, 1.5]], .7, '#c9a56a'); c.restore();
}
function parts2(solid) {
  for (const p of parts) {
    const f = 1 - p.age / p.life;
    if (solid !== (p.k === 'rock' || p.k === 'stone')) continue;
    if (p.k === 'stone') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, f * 3); shape([[-p.size, -p.size * .5], [p.size * .4, -p.size], [p.size, p.size * .3], [-p.size * .3, p.size * .7]], '#8296a0'); c.restore(); c.globalAlpha = 1; }
    if (p.k === 'rock') { const z = p.size * 1.5, w = Math.cos(p.age * 11 + p.rot) * .7; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, f * 3); shape([[-z, -z * .2 * w], [-z * .2, -z * .42 * w], [z * .5, -z * .1 * w], [z * 1.1, z * .3 * w], [z * .3, z * .25 * w], [-z * .4, z * .5 * w]], w > 0 ? '#2a0e1a' : '#8f2442'); c.restore(); c.globalAlpha = 1; }      // 撕破的布片，翻面時顏色不同
    if (p.k === 'sp') { const E = p.pal || el, h = Math.min(1, f * 1.5), k = h > .72 ? E.core : h > .3 ? E.main.map((v, i) => lerp(v, E.core[i], (h - .3) / .5)) : E.deep.map((v, i) => lerp(v, E.main[i], h / .3)); line([[p.x, p.y], [p.x - p.vx * .016, p.y - p.vy * .016]], p.size * (.5 + f * .5), css(k, Math.min(1, f * 2.2))); }
    if (p.k === 'wet') line([[p.x, p.y], [p.x - p.vx * .014, p.y - p.vy * .014]], p.size, `rgba(150,190,200,${Math.min(.55, f)})`);
    if (p.k === 'mote') { const b = Math.sin(p.age * 9 + p.size * 30) * .3 + .7; dot(p.x + Math.sin(p.age * 5 + p.size * 9) * 4, p.y, p.size * 1, css(f > .6 ? el.core : el.main, b * Math.min(1, f * 2) * Math.min(.7, p.age))); }
  }
}
function fxTick(dt) {
  for (const q of quads) { q.age += dt; if (q.upd) q.upd(q); } quads = quads.filter(q => q.age < q.life);
  for (const p of parts) { p.age += dt; p.vy += p.g * dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt; if (p.y > gy && p.vy > 0 && p.g > 0) { p.vy *= -.35; p.y = gy; } }
  parts = parts.filter(p => p.age < p.life); if (parts.length > 900) parts.splice(0, parts.length - 900);
  if (!calm && Math.random() < dt * 9) add({ k: 'mote', x: rand(0, vw), y: gy - rand(0, 200), vx: -rand(4, 16), vy: -rand(2, 12), size: rand(.5, 1.3), life: rand(2, 4) });
  for (const o of waves) o.age += dt; waves = waves.filter(o => o.age < .8); light *= Math.exp(-7 * dt); if (light < .06) lightEl = null;
}
