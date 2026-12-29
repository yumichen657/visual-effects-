// ==================== 招式的特效詞彙 ====================
// 每一招寫兩行：動作（keys）和特效（fx）。特效格式：'第幾秒 動詞 參數…; …'
// 位置都用「誰 往前多少 往上多少」：h 主角腳底、f 敵人腳底、w 武器尖、g 握武器的手。往前是正的，往上是負的
//   hit 力道(1~3)            打中。3 會把敵人打飛。畫面上的傷害數字也在這時候跳
//   arc 誰 x y 寬 高 起角 終角 [秒] [傾斜]     揮砍的弧光，樣子依角色的 arc 風格
//   cut 誰 x y 長 角度 [粗]    一條直直的斬光
//   shot 種類 飛幾秒 力道 [x y]  投射物，飛到就算打中（arrow orb dagger petal ice wheel scythe）
//   spl 誰 x 量 速度 方向 / wat 誰 x 寬 高 / fire 誰 x 寬 高 / dust 誰 x 量 / spk 誰 x y 量 速度 方向 [散]
//   bolt 誰 x [從哪個x]        落雷　　ice 誰 x 高　冰柱　　rock 誰 x 高　石刺　　ring 誰 x y 大小　光圈
//   petal 誰 x y 量　花瓣　　rune 誰 x 大小 秒　法陣　　dome 誰 大小 秒　護罩　　heal 量 / buff 量　光點往上
//   ghost 姿勢 x y [面向]　分身殘影　　wave 誰 x y 強度　空氣震波　　pun x y　鏡頭頓一下　　cam 縮放 [誰 x y]　鏡頭　　slow 倍率 秒　慢動作
const PROPS = [];                                        // 會畫在場上的東西（冰柱、石刺、投射物、法陣……）
let CTX = null;                                          // 戰場上現在輪到誰演（field.js）。每個人有自己的一份，招式一覽則共用 PROPS
const prop = o => { const L = CTX ? CTX.props : PROPS; L.push(Object.assign({ age: 0, life: 1, layer: 'base', tg: CTX ? CTX.tg : -1 }, o)); return L[L.length - 1]; };
let camTo = null, slowK = 1, slowT = 0, hitN = 0, onHit = null, CAST = null;
const RNG = (n, s = 0) => H1(n * 3.17 + s);

function spot(o) {
  if (o === 'h') return [hx + meX, gy + meY, 1]; if (o === 'f') { const [x, y] = bossPos(); return [x, y, -1]; }
  if (CTX && CTX === FC && 'wgb'.includes(o)) return FA ? [...FA.J[o === 'w' ? 'wt' : 'wf'], -1] : [...bossW(o === 'w' ? BJ.tip : BJ.fh), -1]; if (o === 'w') return [...J.wt, 1]; if (o === 'g') return [...J.wf, 1]; if (o === 'b') return [...(J.wb || J.wf), 1]; if (o === 'e') return FA && FA.J ? [...FA.J.wt, -1] : [...bossW(BJ.tip), -1]; return [hx, gy, 1];
}
// 揮砍弧光的五種風格
function slashFx(style, o) {
  if (style === 'flame') return flameArc({ x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot, life: o.life, ax: [o.a, o.b, .62, o.life], col: o.col });
  const pal = o.col || el, thin = style === 'cut' || style === 'silk';
  prop({ layer: 'fx', life: o.life, draw(q) {              // 一絲一絲的刀痕，前緣最亮
    const k = q.age / q.life, hd = Math.min(1, q.age / .05), f = 1 - ss(.25, 1, k), n = thin ? 6 : 15; c.save(); c.translate(o.x, o.y); c.rotate(o.rot || 0);
    for (let i = 0; i < n; i++) { const r = 1 - (thin ? .05 : .5) * Math.pow(RNG(i, 1), 1.4) - k * .06, w = (thin ? .018 : .03 + .035 * RNG(i, 2)) * (1 - k * .6), s0 = RNG(i, 3) * .5 + k * .5 * RNG(i, 5), A = [], B = []; for (let m = 0; m <= 18; m++) { const v = lerp(s0, hd, m / 18), a = lerp(o.a, o.b, v), z = w * Math.pow(Math.sin(Math.PI * Math.min(1, .02 + Math.pow(m / 18, 1.7) * .96)), .8), wob = style === 'wind' ? 1 + .05 * Math.sin(v * 9 + i * 2 + q.age * 14) : 1; A.push([Math.cos(a) * o.w * (r + z) * wob, Math.sin(a) * o.h * (r + z) * wob]); B.unshift([Math.cos(a) * o.w * (r - z) * wob, Math.sin(a) * o.h * (r - z) * wob]); }
      const u1 = RNG(i, 4); shape([...A, ...B], css(i < 2 ? pal.core : u1 > .45 ? pal.main : pal.deep, f * (i < 2 ? .95 : .62))); }
    c.restore(); } });
  const n = { ice: 9, petal: 12, bolt: 0, wind: 0 }[style] || 0, S1 = Math.sign(o.b - o.a); for (let i = 0; i < n; i++) { const a = lerp(o.a, o.b, rand(.3, 1)), C = Math.cos(o.rot || 0), Z = Math.sin(o.rot || 0), X = Math.cos(a) * o.w * rand(.75, 1), Y = Math.sin(a) * o.h * rand(.75, 1); add({ k: style === 'ice' ? 'shard' : 'leaf', x: o.x + X * C - Y * Z, y: o.y + X * Z + Y * C, vx: -Math.sin(a) * S1 * rand(40, 200), vy: Math.cos(a) * S1 * rand(40, 200) - 40, g: style === 'ice' ? 500 : 60, drag: 1.4, size: rand(2.4, 5), life: rand(.4, 1), rot: rand(0, 6), vr: rand(-8, 8), pal }); }
  if (style === 'bolt') { const q = [], m = 9; for (let i = 0; i <= m; i++) { const a = lerp(o.a, o.b, i / m); q.push([o.x + Math.cos(a) * o.w * rand(.86, 1.06), o.y + Math.sin(a) * o.h * rand(.86, 1.06)]); } jag(q, .18, pal); }
}
const jag = (pts, life, pal = el, w = 2.4) => prop({ layer: 'fx', life, draw(q) { if (!q.p || q.age - q.at > .035) { q.at = q.age; q.p = pts.map((p, i) => i && i < pts.length - 1 ? [p[0] + rand(-7, 7), p[1] + rand(-7, 7)] : p); } const f = 1 - q.age / q.life; line(q.p, w * 3.2, css(pal.main, .3 * f)); line(q.p, w, css(pal.core, f)); } });
function boltFx(x, x0, pal = el) { const y0 = gy - 330, n = 11, mk2 = o => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x, i / n) + (i && i < n ? rand(-16, 16) * o : 0), lerp(y0, gy, i / n)]), M = mk2(1); jag(M, .26, pal, 4); jag(mk2(1.4), .16, pal, 1.6); for (let i = 0; i < 3; i++) { const p = M[3 + i * 2]; jag([p, [p[0] + rand(-40, 40), p[1] + 28], [p[0] + rand(-66, 66), p[1] + 60]], .16, pal, 1.2); } glow(x, gy - 40, 1.5); withPal(pal, () => sparks(x, gy - 4, 40, 520, -1.57, 1.4)); splash(x, 26, 420, 0); wave(x, gy - 10, .012); }
const spike = (x, h, kind, d = 0, tilt = 0) => prop({ life: 1.15 + d, x, h, draw(q) {
  const t = q.age - d; if (t < 0) return; if (!q.hit) { q.hit = 1; kind === 'ice' ? splash(x, 8, 260, 0) : 0; for (let i = 0; i < 6; i++) add({ k: kind === 'ice' ? 'shard' : 'stone', x: x + rand(-10, 10), y: gy - rand(0, h * .5), vx: rand(-120, 120), vy: -rand(60, 260), g: 600, drag: .8, size: rand(1.5, 4), life: rand(.4, .8), rot: rand(0, 6), vr: rand(-9, 9), pal: el }); }
  const u1 = 1 - Math.pow(1 - clamp(t / .09, 0, 1), 3), f = 1 - ss(.75, 1.1, t), H = h * u1 * (.4 + .6 * f), w = h * .17; c.save(); c.globalAlpha = f; c.beginPath(); c.rect(x - 200, gy - 400, 400, 401); c.clip(); c.translate(x, gy + 2); c.rotate(tilt);
  const col = kind === 'ice' ? ['#eafaff', '#8fd0f2', '#3f7fb8'] : ['#b8a488', '#7c6a55', '#4a3e34'];
  for (const [dx, k, r] of [[-w * .9, .62, -.16], [w * .95, .7, .18], [0, 1, 0]]) { c.save(); c.translate(dx, 0); c.rotate(r); edgePoly([[-w * .55, 0], [-w * .3, -H * k * .62], [0, -H * k], [w * .34, -H * k * .55], [w * .55, 0]], col[1], 1); shape([[-w * .55, 0], [-w * .3, -H * k * .62], [0, -H * k], [-w * .05, 0]], col[0]); shape([[w * .2, 0], [w * .1, -H * k * .5], [w * .34, -H * k * .55], [w * .55, 0]], col[2]); c.restore(); } c.restore(); } });
const ringFx = (x, y, r, pal = el, life = .45, flat = .3) => prop({ layer: 'fx', life, draw(q) { const k = q.age / q.life, e = 1 - Math.pow(1 - k, 3); for (const [w, col, a] of [[9 * (1 - k), pal.main, .4], [2.6 * (1 - k * .6), pal.core, .9]]) { c.strokeStyle = css(col, a * (1 - k)); c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r * e, r * e * flat, 0, 0, TAU); c.stroke(); } } });
const runeFx = (get, r, life, pal = el) => prop({ layer: 'fx', life, draw(q) { const k = Math.min(1, q.age * 6) * (1 - ss(q.life - .25, q.life, q.age)), [x, y] = get(), R = r * (.6 + .4 * Math.min(1, q.age * 5)); c.save(); c.translate(x, y); c.scale(1, .3); c.rotate(q.age * 1.4); c.strokeStyle = css(pal.main, .8 * k); c.lineWidth = 2; for (const s of [1, .78, .4]) { c.beginPath(); c.arc(0, 0, R * s, 0, TAU); c.stroke(); } c.lineWidth = 1.6; for (const o of [0, TAU / 6]) { c.beginPath(); for (let i = 0; i < 4; i++) c[i ? 'lineTo' : 'moveTo'](Math.cos(i * TAU / 3 + o) * R * .78, Math.sin(i * TAU / 3 + o) * R * .78); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line([[Math.cos(a) * R * .82, Math.sin(a) * R * .82], [Math.cos(a) * R * .96, Math.sin(a) * R * .96]], 2.4, css(pal.core, k)); } c.restore(); } });
const domeFx = (get, r, life, pal = el) => prop({ layer: 'fx', life, draw(q) { const k = Math.min(1, q.age * 9) * (1 - ss(q.life - .22, q.life, q.age)), [x, y] = get(), R = r * (1 + .12 * Math.exp(-q.age * 9) * Math.sin(q.age * 40)), g = c.createRadialGradient(x, y, R * .55, x, y, R); g.addColorStop(0, css(pal.main, 0)); g.addColorStop(.86, css(pal.main, .22 * k)); g.addColorStop(1, css(pal.core, .55 * k)); c.save(); c.beginPath(); c.rect(x - R * 2, y - R * 2, R * 4, R * 2 + (gy - y) + 2); c.clip(); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = css(pal.core, .8 * k); c.lineWidth = 2; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.lineWidth = 1; c.strokeStyle = css(pal.core, .35 * k); for (let i = 0; i < 5; i++) { const a = i * .63 + q.age * .5; c.beginPath(); c.ellipse(x, y, R * Math.abs(Math.cos(a)), R, 0, 0, TAU); c.stroke(); } c.restore(); } });
const motes = (x, n, w = 44, pal = el, up = 120) => { for (let i = 0; i < n; i++) add({ k: 'sp', x: x + rand(-w, w), y: gy - rand(0, 70), vx: rand(-10, 10), vy: -rand(.4, 1) * up, g: -40, drag: .5, size: rand(.8, 2), life: rand(.5, 1.2), pal }); };

// 投射物
const SHOTS = {
  arrow(q, x, y, a) { c.translate(x, y); c.rotate(a); line([[-64, 0], [0, 0]], 5, css(q.pal.main, .5)); line([[-46, 0], [6, 0]], 1.8, css(q.pal.core)); shape([[14, 0], [2, -4], [4, 0], [2, 4]], css(q.pal.core)); },
  orb(q, x, y) { for (const [r, col, al] of [[17, q.pal.deep, .5], [11, q.pal.main, .8], [5.5, q.pal.core, 1]]) dot(x, y, r * (1 + .12 * Math.sin(q.age * 40)), css(col, al)); },
  dagger(q, x, y, a) { c.translate(x, y); c.rotate(a); line([[-50, 0], [0, 0]], 3, css(q.pal.main, .55)); shape([[15, 0], [-4, -3.6], [-10, 0], [-4, 3.6]], css(q.pal.core)); },
  petal(q, x, y) { for (let i = 0; i < 7; i++) { const t = q.age * 9 + i * .9, r = 12 + 5 * Math.sin(t * 1.7 + i); c.save(); c.translate(x + Math.cos(t) * r - i * 5, y + Math.sin(t) * r * .7); c.rotate(t * 1.3); shape([[-6, 0], [-1, -3.4], [6, 0], [-1, 3.4]], css(i % 2 ? q.pal.core : q.pal.main, .95)); c.restore(); } },
  ice(q, x, y, a) { c.translate(x, y); c.rotate(a); line([[-60, 0], [0, 0]], 6, css(q.pal.main, .35)); shape([[20, 0], [2, -7], [-16, 0], [2, 7]], css(q.pal.core, .95)); shape([[20, 0], [2, 7], [-16, 0]], css(q.pal.main, .8)); },
  wheel(q, x, y) { c.translate(x, y); c.rotate(q.age * 30); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); shape([[0, 0], [8, -15], [27, -7], [12, -4]], css(q.pal.core, .95)); } c.strokeStyle = css(q.pal.main, .7); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); },
  scythe(q, x, y) { c.translate(x, y); c.rotate(q.age * 34); shape([[-3, 3], [14, -13], [32, -7], [18, -5], [3, 6]], css(q.pal.core)); c.strokeStyle = css(q.pal.main, .5); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 24, 0, 4.2); c.stroke(); },
  moon(q, x, y) { c.translate(x, y); c.scale(-1, 1.2); for (const [r, w, col, al] of [[34, .5, css(q.pal.deep), .5], [31, .38, css(q.pal.main), .85], [28, .2, css(q.pal.core), .95]]) moonShape(r, w, col, al); },
  shock(q, x, y) { for (let i = 0; i < 5; i++) { const h = (26 - i * 4) * (.7 + .3 * Math.sin(q.age * 50 + i * 2)); shape([[x - i * 17 - 7, y + 10], [x - i * 17 + 2, y + 10 - h], [x - i * 17 + 9, y + 10]], css(i ? q.pal.main : q.pal.core, .9 - i * .15)); } },
  gust(q, x, y) { for (let i = 0; i < 5; i++) { c.strokeStyle = css(i % 2 ? q.pal.core : q.pal.main, .7); c.lineWidth = 2.2 - i * .3; c.beginPath(); c.ellipse(x - i * 9, y, 10 + i * 5, 26 + i * 5, 0, -1.3 + Math.sin(q.age * 20 + i) * .2, 1.3); c.stroke(); } },
};

function impact(p, dx = 6, dy = -76, pal = el) {        // 打中：p 1 輕、2 中、3 重
  const [x, y] = bossPos(), X = x + dx * -1 + rand(-6, 6), Y = y + dy + rand(-8, 8), a = rand(-.5, .3); chop([30, 90, 190][p - 1], [.03, .06, .11][p - 1], [6, 10, 16][p - 1], [1, 3, 5][p - 1], p > 2);
  withPal(pal, () => { sparks(X, Y, [16, 34, 80][p - 1], [360, 520, 760][p - 1], a, .9); }); steel(X, Y, [60, 100, 180][p - 1], a, [2, 3, 5][p - 1]); glow(X, Y, [.7, 1, 1.5][p - 1]); if (p > 2) { wave(X, Y, .02, 1.4); if (!calm) quake(5); splash(x, 24, 380, .4); }
  if (onHit) onHit(hitN++, X, Y, p);
}
// 鐵鏈另一頭在哪裡：飛出去、捆住敵人、在頭上繞、貼地掃、套住隊友
const foeMid = () => { const [x, y] = bossPos(); return [x, y - 74]; };
const REACH = {
  fly: A => { const [x, y] = foeMid(), a = A.J.wf, k = Math.sin(clamp((mt - .47) / .5, 0, 1) * Math.PI); return [lerp(a[0], x + 10, k), lerp(a[1], y, k) - 20 * Math.sin(mt * 12) * k]; },
  bind: A => { const [x, y] = foeMid(), a = A.J.wf, k = clamp((mt - .37) / .09, 0, 1); return [lerp(a[0], x, k), lerp(a[1], y + 4, k)]; },
  orbit: A => { const h = A.J.wb, a = mt * 15; return [h[0] + Math.cos(a) * 96, h[1] + 8 + Math.sin(a) * 28]; },
  sweep: A => { const h = A.J.o, a = Math.PI - (mt - .3) * 9; return [h[0] + Math.cos(a) * 170, gy - 8 - Math.abs(Math.sin(a)) * 6]; },
  ally: A => { const k = clamp((mt - .27) / .1, 0, 1) * (1 - .6 * clamp((mt - .56) / .14, 0, 1)); return [A.J.o[0] - 150 * k, A.J.o[1] - 66]; },
};
const DO = {
  hit(p = 1, dx, dy) { impact(p, dx, dy); },
  arc(o, dx, dy, w, h, a, b, life = .42, rot = 0) { const [x, y, d] = spot(o); slashFx(CAST.arc || 'flame', { x: x + dx * d, y: y + dy, w, h, a: d < 0 ? Math.PI - a : a, b: d < 0 ? Math.PI - b : b, life, rot: rot * d }); },
  cut(o, dx, dy, l, a, w = 3.4) { const [x, y, d] = spot(o); steel(x + dx * d, y + dy, l, a * d, w); glow(x + dx * d, y + dy, .7); },
  shot(k, T, p = 1, dx = 0, dy = 0) { const [x0, y0] = J.wt, pal = el; prop({ layer: 'fx', life: 9, pal, draw(q) { const [fx1, fy1] = bossPos(), X = fx1 + 2, Y = fy1 - 76 + dy, k1 = q.age / T, bow = k === 'arrow' ? 10 : k === 'petal' ? 30 : 16, x = lerp(x0 + dx, X, k1), y = lerp(y0, Y, k1) - Math.sin(k1 * Math.PI) * bow; if (k1 >= 1) { q.life = 0; withPal(pal, () => impact(p, 0, -76 + dy, pal)); return; } c.save(); SHOTS[k](q, x, y, Math.atan2(Y - y0, X - x0 - dx) - Math.cos(k1 * Math.PI) * bow * .008); c.restore(); if (Math.random() < .5) add({ k: 'sp', x, y, vx: rand(-60, 0), vy: rand(-40, 40), g: 0, drag: 2, size: rand(.6, 1.4), life: .3, pal }); } }); },
  spl(o, dx, n, sp, dir = 0) { const [x, , d] = spot(o); splash(x + dx * d, n, sp, dir * d); }, wat(o, dx, w, h, life = .7, two = 1) { const [x, , d] = spot(o); water(x + dx * d, w, h, life, two); },
  fire(o, dx, w, h, life = .7) { const [x, , d] = spot(o); groundFire(x + dx * d, w, h, life, .06, .85); },
  dust(o, dx, n = 14) { const [x, y, d] = spot(o); for (let i = 0; i < n; i++) add({ k: 'stone', x: x + dx * d + rand(-10, 10), y: gy - 2, vx: rand(-170, 170), vy: -rand(30, 210), g: 460, drag: 1.4, size: rand(1.2, 3.6), life: rand(.35, .8), rot: rand(0, 6), vr: rand(-9, 9) }); splash(x + dx * d, n >> 1, 260, 0); },
  spk(o, dx, dy, n, sp, dir, sd = 1) { const [x, y, d] = spot(o); sparks(x + dx * d, y + dy, n, sp, d < 0 ? Math.PI - dir : dir, sd); },
  bolt(o, dx, from = -40) { const [x, , d] = spot(o), X = x + dx * d; boltFx(X, X + from); }, ice(o, dx, h, tilt = 0) { const [x, , d] = spot(o); spike(x + dx * d, h, 'ice', 0, tilt * d); }, rock(o, dx, h, tilt = 0) { const [x, , d] = spot(o); spike(x + dx * d, h, 'rock', 0, tilt * d); },
  ring(o, dx, dy, r, flat = .3, life = .45) { const [x, y, d] = spot(o); ringFx(x + dx * d, y + dy, r, el, life, flat); }, rune(o, dx, r, life = 1) { const [x, , d] = spot(o); runeFx(() => [x + dx * d, gy - 1], r, life); }, dome(o, r = 84, life = 1) { const b = spot(o); domeFx(() => { const q = o === 'h' ? spot('h') : b; return [q[0], q[1] - 56]; }, r, life); },
  petal(o, dx, dy, n = 14, sp = 160) { const [x, y, d] = spot(o); for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.2, 1) * sp; add({ k: 'leaf', x: x + dx * d, y: y + dy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 70, drag: 1.5, size: rand(2.6, 5.4), life: rand(.7, 1.7), rot: rand(0, 6), vr: rand(-7, 7), pal: el }); } },
  heal(n = 40) { motes(hx + meX, n, 60); motes(hx + meX - 70, n >> 1, 50); glow(hx + meX, gy - 60, .8); }, buff(n = 30) { const X = hx + meX; prop({ layer: 'fx', life: .8, pal: el, draw(q) { const k = q.age / q.life; for (let i = 0; i < 4; i++) { const y = gy - 20 - ((k * 130 + i * 32) % 130), x = X + (i % 2 ? 26 : -26), a = Math.sin(k * Math.PI) * .9; line([[x - 7, y + 7], [x, y], [x + 7, y + 7]], 3, css(q.pal.core, a)); } } }); motes(X, n, 40, el, 200); },
  ghost(name, dx, dy = 0, f = 1, life = .4) { const A = ACT, id = P[A.ch.id + '_' + name] ? A.ch.id + '_' + name : name, x0 = hx + meX + dx, y0 = gy + meY + dy, pal = el; prop({ life, draw(q) { const k = 1 - q.age / q.life; if (isStick(A.ch)) { const B1 = { ch: A.ch, ch1: [], gk: A.gk, f, aux: A.aux }; B1.J = stickJoints(B1, P[id], x0, y0); spr(A.ch, () => drawStick(B1), x0, y0, 0, 0, .85 * k, css(pal.main.map((v, i) => lerp(v, pal.core[i], .3)))); } else spr(A.ch, () => A.ch.draw(joints(P[id], x0, y0)), x0, y0, 0, 0, .8 * k, css(pal.main)); } }); },
  wave(o, dx, dy, s = .014) { const [x, y, d] = spot(o); wave(x + dx * d, y + dy, s, 1.3); }, pun(x, y) { punch(x, y); }, cam(z, o, dx = 0, dy = -84) { camTo = o ? [o, dx, dy, z] : null; if (!o) camZ = z; }, snap(z, o, dx = 0, dy = -84) { const [x, y, d] = spot(o); snapCam(x + dx * d, y + dy, z); camTo = [o, dx, dy, z]; },
  slow(k, T) { slowK = k; slowT = T; }, glw(o, dx, dy, v) { const [x, y, d] = spot(o); glow(x + dx * d, y + dy, v); }, squ(v) { PB.qs += v; }, dark(v) { dimTo = v; }, wide(v) { wideOn = v; }, quake(v) { quake(v); }, open(v) { ACT.aux.open = v; }, aux(k, v) { ACT.aux[k] = k === 'reach' && v ? REACH[v] : v; }, draw(v) { ACT.aux.draw = v; }, gone(v) { heroGone = v; }, stm(o, dx, dy, w, h) { const [x, y, d] = spot(o); steam(x + dx * d, y + dy, w, h, .55); },
};
let camZ = 0, dimTo = 0, wideOn = 0, heroGone = 0, ACT = null;
const evOf = str => str.split(';').map(s => s.trim()).filter(Boolean).map((s, i) => { const [t, v, ...a] = s.split(/\s+/); if (!DO[v]) throw Error('沒有這個特效：' + v + '（' + s + '）'); return { t: +t, v, a: a.map(x => isNaN(x) ? x : +x), id: 'e' + i }; });

// 敵人被打的反應：照每一下打中的時間和力道自動排，所以每一招都不一樣
function foeReact(hits, dur, seed = 1) {
  const K = [[0, 'bidle', 0]]; let x = 0, low = 0, end = 0;
  hits.forEach(([t, p], i) => { const nx = hits[i + 1] ? hits[i + 1][0] : 99, r = RNG(seed + i, 7), n = p === 1 ? ['hurt', 'guard', 'hurt', 'up'][Math.floor(r * 4)] : p === 2 ? r > .5 ? 'hurt' : 'tumble' : 'tumble', back1 = K[K.length - 1][0] < t - .06; if (back1) K.push([t - .05, K[K.length - 1][1] === 'bidle' ? 'guard' : K[K.length - 1][1], x]);
    if (p < 3) { x += p * 5; K.push([t + .03, n, x, n === 'tumble' ? 5 : 0]); if (nx > t + .2) K.push([t + .16, 'guard', x + 3]); end = t + .2; }
    else if (nx > t + .9) { K.push([t + .05, 'tumble', x + 26, 26, { r: -.7 }], [t + .32, 'fly', x + 62, 74, { r: -2.6 }], [t + .62, 'land', x + 92, 0, { r: -TAU }], [t + .8, 'kneel', x + 90], [t + 1.25, 'kneel', x + 86]); x += 86; end = t + 1.25; low = 1; }
    else { x += 14; K.push([t + .04, 'tumble', x, 10], [t + .16, 'hurt', x + 4]); end = t + .2; } });
  if (!hits.length) return [[0, 'bidle', 0], [dur, 'bidle', 0]]; if (end < dur - .3) K.push([end + .3, 'bidle', x * .8], [dur, 'bidle', x * .6]); return K.map((k, i) => i && k[0] <= K[i - 1][0] ? [K[i - 1][0] + .01, ...k.slice(1)] : k);
}
// 一招 → 引擎看得懂的格式
function buildSkill(ch, sk, i) {
  if (sk.legacy) { if (sk.move) return sk.move; const m = MOVES.find(q => q.name === sk.legacy); return sk.move = Object.assign({}, m, { legacy: 1, hits: sk.hits, events() { sk.hits.forEach(([t, p], k) => once('dm' + k, t, () => { const [x, y] = foeAt(); if (onHit) onHit(hitN++, x, y, p); })); } }); }
  if (sk.move) return sk.move;  const keys = keysOf(sk.keys, ch), ev = evOf(sk.fx), dur = sk.dur || keys[keys.length - 1][0] + .35, hits = []; for (const e of ev) { if (e.v === 'hit') hits.push([e.t, e.a[0] || 1]); if (e.v === 'shot') hits.push([e.t + e.a[1], e.a[2] || 1]); } hits.sort((a, b) => a[0] - b[0]);
  const m = { name: sk.n, dur, keys, foe: foeReact(hits, dur, i + ch.id.length), hits, solo: !hits.length, path: sk.path, ev, events() { for (const e of ev) once(e.id, e.t, () => DO[e.v](...e.a)); }, dim: () => dimTo, slow: () => slowT > 0 ? slowK : 1, camera: () => autoCam(m) }; return sk.move = m;
}
function autoCam(m) {
  if (camTo) { const [x, y, d] = spot(camTo[0]); return [x + camTo[1] * d, Math.min(y, gy) + camTo[2], camTo[3]]; } const X = hx + meX, h = Math.max(0, -meY), Y = gy - h * .56;
  if (m.solo) return [X + 10, Y - 74, Math.min(camZ || 1.5, 262 / (h + 158))]; const [fx1] = bossPos(), d = Math.abs(fx1 - X); return [(X + fx1) / 2 + 8, Y - 88 + h * .06, Math.min(camZ || clamp(230 / (d + 60), .98, 1.36), 290 / (h + 190))];
}
