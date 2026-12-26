// ==================== 緋翼劍姬：零件、會飄的東西、蝙蝠、畫法 ====================
// 攻擊寫在 attacks.js、每條血的板子寫在 boards.js
const BLOOD = { css: '#ff5c86', main: [.94, .07, .2], core: [1, .78, .76], deep: [.42, .0, .1] };            // 她的火是緋紅色
const BOSS_NAME = '緋翼劍姬', BS = 1.14, bs = spring(.113);                                                   // BS：Boss 比玩家大一點
const BOSS = loadActor({ meta: {"w": 1024, "h": 1225, "p": {"leg": [0, 0, 343, 522, 133, 607], "coatB": [133, 0, 139, 533, 308, 494], "arm": [441, 0, 291, 245, 135, 416], "coatF": [576, 0, 459, 585, 129, 407], "hair": [705, 0, 178, 121, 233, 390], "sword": [0, 607, 206, 529, 595, 327], "body": [595, 607, 363, 225, 167, 302], "sash": [762, 607, 487, 433, 130, 293], "head": [0, 934, 304, 66, 208, 291], "sleeve": [208, 934, 139, 463, 198, 265], "skirt": [406, 934, 355, 449, 183, 218], "ribbon": [589, 934, 200, 115, 166, 185], "tassel": [755, 934, 200, 553, 47, 156]}}, unit: .113, leg: [[424, 590], [405, 805], [384, 1062], [388, 1115]], legW: [62, 92], arm: [[372, 276], [350, 430], [338, 600], [341, 652]], armW: [62, 58], armL: 19.5, soft: {
  hair: bs('hair', [[374, 160], [352, 250], [310, 340], [268, 430], [236, 505]], 130, 130, 120, 9, .075, 2.4, .5),
  ribbon: bs('ribbon', [[354, 142], [310, 172], [262, 210], [214, 262]], 70, 70, 90, 6, .11, 4, .7),
  coatB: bs('coatB', [[392, 545], [330, 660], [272, 780], [238, 900], [232, 1010]], 150, 150, 130, 9, .075, 2.6, .5),
  coatF: bs('coatF', [[510, 600], [524, 720], [540, 850], [548, 985]], 90, 90, 150, 10, .06, 2, .5),
  sash: bs('sash', [[498, 446], [530, 530], [566, 620], [580, 718]], 60, 60, 110, 7, .08, 2.6, .7),
  skirt: bs('skirt', [[444, 470], [446, 560], [448, 655]], 116, 116, 260, 16, .02, .6, .25),
  sleeve: bs('sleeve', [[326, 490], [280, 556], [228, 626], [176, 712]], 90, 90, 120, 8, .08, 2.6, .6),
  tassel: bs('tassel', [[226, 560], [226, 625], [224, 700]], 40, 40, 120, 6, .1, 2, .9),
} }, 'assets/crimson/atlas.webp');
let bats = [];
const bossJoints = p => { const hip = [p.hip[0], p.hip[1]], sh = [hip[0] + Math.sin(p.lean) * 35, hip[1] - Math.cos(p.lean) * 35], lim = v => { const d = Math.hypot(...v), f = d > 39 ? 39 / d : 1; return [sh[0] + v[0] * f, sh[1] + v[1] * f]; }, fh = lim(p.fh); return { hip, sh, fh, bh: lim(p.bh), ff: [p.ff[0], p.ff[1] - 4], bf: [p.bf[0], p.bf[1] - 4], tip: [fh[0] + Math.cos(p.b) * 62, fh[1] + Math.sin(p.b) * 62], b: p.b, lean: p.lean, rot: p.rot || 0, turn: p.turn || 0, headK: p.head || 0, sq: p.sq || 0 }; };
const bossW = q => { const p = turnPt(BJ, q), [x, y] = bossPos(); return [x - p[0] * BS * bossF(), y + p[1] * BS * bossU()]; };           // 身上某一點在畫面的哪裡
const bossRig = j => { const body = frameOf([430, 600], j.hip, j.lean), headA = j.lean * .3 + (j.headK || 0), head = frameOf([425, 256], body([425, 256]), headA); return { body, head, headA, sw: frameOf([342, 622], j.fh, j.b - .458, K.unit * 1.12) }; };
function bossTick(dt) {
  bossSample(dt); wingTick(dt, move ? 0 : BM.vy); if (dt > 0) { K = BOSS; const j = BJ, r = bossRig(j), th = Math.max(thigh(j.hip, j.ff), thigh(j.hip, j.bf)), [X0, Y0] = bossPos(), f = bossF(), v = bossU(), W = q => [q[0] - X0 * f / BS, q[1] + Y0 * v / BS]; softG = v < 0 ? -620 : 0;      // 換成鏡像後的座標，披風才會往正確的方向飄
    softTick(BOSS, dt, { hair: [W(r.head([374, 160])), r.headA * .5], ribbon: [W(r.head([354, 142])), r.headA * .5], coatB: [W(r.body([392, 545])), j.lean * .5 + .1 * Math.max(0, th)], coatF: [W(r.body([510, 600])), j.lean * .4 - th * .4], sash: [W(r.body([498, 446])), j.lean * .4], skirt: [W(r.body([444, 470])), j.lean * .55 - Math.max(0, th) * .32], sleeve: [W(j.fh), 0], tassel: [W(r.sw([226, 560])), 0] }); softG = 0; }
  for (const b of bats) { b.age += dt; if (b.home) { const q = clamp(b.age / b.life, 0, 1), e = q * q * (3 - 2 * q), [hx1, hy1] = b.home(); b.x = lerp(b.x0, hx1, e) + Math.sin(q * 9 + b.ph) * 26 * (1 - e); b.y = lerp(b.y0, hy1, e) + Math.cos(q * 8 + b.ph) * 20 * (1 - e); } else { b.vx += (Math.sin(b.age * 7 + b.ph) * 300 - b.vx * .9) * dt; b.vy += (Math.cos(b.age * 9 + b.ph * 2) * 260 - 60) * dt; b.x += b.vx * dt; b.y += b.vy * dt; } }
  bats = bats.filter(b => b.age < b.life);
}
const bodyPt = () => { const [x, y] = bossPos(); return [x + rand(-20, 24), y - rand(8, 118) * bossU()]; };
function scatter(n = 34, vx = 0, vy = -40) { foe.gone = 1; for (let i = 0; i < n; i++) { const [x, y] = bodyPt(), a = rand(0, TAU), v = rand(60, 240); bats.push({ x, y, vx: Math.cos(a) * v + vx, vy: Math.sin(a) * v * .8 + vy, s: rand(3, 8.5), ph: rand(0, 9), age: 0, life: rand(.5, 1.15) }); } }
function gather(t = .3, n = 26, far = 150) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), d = rand(.5, 1) * far, o = [rand(-20, 24), -rand(8, 112)], [x, y] = bossPos(); bats.push({ x0: x + Math.cos(a) * d, y0: y - 60 + Math.sin(a) * d * .7, x: x + Math.cos(a) * d, y: y - 60, s: rand(3, 8), ph: rand(0, 9), age: 0, life: t * rand(.75, 1.1), home: () => { const p = bossPos(); return [p[0] + o[0], p[1] + o[1]]; } }); } }
const appear = () => { foe.gone = 0; foe.vis = .6; foe.ink = 1; };
function drawBossAt(j, x, y, f = 1, v = 1) {          // 由後往前畫。f：面向（1 朝左）、v：-1 倒掛
  if (!BOSS.ready) return; K = BOSS; mesh = []; const r = bossRig(j); c.save(); c.translate(x, y); c.scale(-BS * f, BS * v);
  soft('coatF', r.body([510, 600])); arms(r.body([466, 284]), j.bh, 0); soft('ribbon', r.head([354, 142])); soft('hair', r.head([374, 160])); legs([j.hip[0] + 3, j.hip[1] + 1], j.bf, 0); soft('coatB', r.body([392, 545])); legs([j.hip[0], j.hip[1] + 1], j.ff); soft('skirt', r.body([444, 470])); rigid('body', r.body); soft('sash', r.body([498, 446])); rigid('head', r.head);
  const s = r.body([372, 276]), d = Math.hypot(j.fh[0] - s[0], j.fh[1] - s[1]), e = bend(s, j.fh, Math.max(K.armL, d / 2 + .1), -1); soft('sleeve', [lerp(e[0], j.fh[0], .3), lerp(e[1], j.fh[1], .3)]); soft('tassel', r.sw([226, 560])); rigid('sword', r.sw); arms(s, j.fh); flushBody(j); c.restore();
}
const boss = () => { const [x, y] = bossPos(); drawBossAt(BJ, x, y, bossF(), bossU()); };
const inkFill = (col, a) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };
function foeDraw() {                                  // 被切開時切到的是幻影：變成黑影、分成兩半、散成蝙蝠
  if (!sev || mt < .97) { boss(); if (foe.ink > .02) inkFill('#1a040d', foe.ink * .95); } else { const [x, y] = foeAt();
    for (const [h, s] of [[sev.d, 1], [sev.u, -1]]) { c.save(); c.translate(x + h.x, y + h.y); c.rotate(h.r); c.save(); c.rotate(CUT_A); c.beginPath(); c.rect(-150, s < 0 ? -170 : 0, 300, 170); c.restore(); c.clip(); c.translate(-x, -y); boss(); c.restore(); } inkFill('#1a040d', .95); }
  if (sev) { const [x, y] = foeAt(), k = mt < .97 ? .8 * Math.exp(-(mt - .27) * 3.4) + .03 : 1; for (const [h, s] of [[sev.d, 1], [sev.u, -1]]) { c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(x + h.x, y + h.y); c.rotate(h.r + CUT_A); const g = c.createLinearGradient(0, 0, 0, s * (1 + 6 * k)); g.addColorStop(0, css(heatC(k))); g.addColorStop(.35, css(el.main, .8 * k)); g.addColorStop(1, css(el.deep, 0)); c.fillStyle = g; c.fillRect(-150, s < 0 ? -7 : 0, 300, 7); c.restore(); } }
}
const bossSprite = tone => {
  if (foe.vis < .04) return; const [x, y] = bossPos(), up = bossU() > 0, Y = up ? y : y + 150, f = bossF(); c.save(); c.globalAlpha = 1; if (!move && G.bsmear) { c.translate(x, y); c.scale(1.6, .88); c.translate(-x, -y); }
  tone ? sprite(foeDraw, x + 16 * f, Y, 0, 0, foe.vis, tone) : foe.vis > .5 ? sprite(foeDraw, x + 16 * f, Y, Math.min(.42, light * .22), 0) : sprite(foeDraw, x + 16 * f, Y, 0, 0, foe.vis * 1.6, '#1a040d'); c.restore();
};
function drawBat(x, y, size, ph, tilt = 0) {        // 一隻蝙蝠：ph 是翅膀拍到哪裡。翅膀是彎的膜，翅尖比手腕慢半拍，往下拍的時候身體會浮起來
  const f = Math.sin(ph), g = Math.sin(ph - .95), w = .64 + .36 * Math.cos(ph) * Math.cos(ph), wr = -.4 - f * .42, tp = -.02 - g * .86; c.save(); c.translate(x, y + f * size * .13); c.rotate(tilt + g * .05); c.scale(size, size);
  for (const d of [-1, 1]) {
    const k = d * w, edge = () => { c.moveTo(.08 * d, -.14); c.quadraticCurveTo(.3 * k, wr - .1, .62 * k, wr); c.quadraticCurveTo(1.16 * k, wr * .55 + tp * .62 - .12, 1.52 * k, tp); };
    c.fillStyle = '#16050c'; c.beginPath(); edge(); c.quadraticCurveTo(1.18 * k, tp * .75 - .02, 1.04 * k, tp * .6 + .24); c.quadraticCurveTo(.84 * k, tp * .3 + wr * .2 + .06, .62 * k, wr * .35 + .42); c.quadraticCurveTo(.38 * k, .06, .1 * d, .42); c.closePath(); c.fill();
    if (size > 6) { c.strokeStyle = 'rgba(232,66,102,.9)'; c.lineWidth = .075; c.lineCap = 'round'; c.beginPath(); edge(); c.stroke(); if (size > 16) { c.strokeStyle = 'rgba(150,26,56,.75)'; c.lineWidth = .045; c.beginPath(); c.moveTo(.62 * k, wr); c.lineTo(1.04 * k, tp * .6 + .24); c.moveTo(.62 * k, wr); c.lineTo(.62 * k, wr * .35 + .42); c.stroke(); } }
  }
  c.fillStyle = '#16050c'; c.beginPath(); c.moveTo(-.17, -.1); c.lineTo(-.16, -.46); c.lineTo(-.04, -.27); c.lineTo(.04, -.27); c.lineTo(.16, -.46); c.lineTo(.17, -.1); c.quadraticCurveTo(.2, .3, 0, .62); c.quadraticCurveTo(-.2, .3, -.17, -.1); c.fill();
  if (size > 16) for (const d of [-1, 1]) dot(.075 * d, -.17, .045, '#ff8fa4'); c.restore();
}
function drawBossFx() { for (const b of bats) drawBat(b.x, b.y, b.s * Math.min(1, b.age * 14) * Math.min(1, (b.life - b.age) * 9), b.age * 38 + b.ph, clamp((b.vx || 0) / 900, -.5, .5)); }
const resetBossFx = () => { bats = []; };
const WG = { a: 0, v: 0, t: 0, L: [0, 0, 0, 0, 0] };      // 翅膀拍到哪裡：骨頭先動，越外側的指骨越慢跟上
function wingTick(dt, lift) {                          // lift：往上飛拍得用力，往下衝就收起來
  WG.t += dt * (5.2 + clamp(-lift, -120, 420) * .016); const s = Math.sin(WG.t), to = (s > 0 ? s : s * .72) * (.3 + clamp(Math.abs(lift), 0, 300) * .0009) + clamp(lift, 0, 500) * .0016; WG.v += ((to - WG.a) * 160 - WG.v * 15) * dt; WG.a += WG.v * dt; let p = WG.a; WG.L = WG.L.map((v, i) => { const n = v + (p - v) * Math.min(1, dt * (15 - i * 1.6)); p = n; return n; });
}
function drawWings(X, Y, k, z, tilt = 0) {             // 背後的血翼：上臂、手腕、四根指骨，中間的膜會跟著垮下去再繃緊。k：張開多少；z：多大；tilt：身體斜幾度
  if (k < .03) return; const K1 = k * z;
  for (const s of [-1, 1]) {
    const far1 = s < 0 ? .84 : 1, up = WG.a, C = Math.cos(tilt), Z = Math.sin(tilt), at1 = (r, a) => { const x = Math.cos(a) * r * K1 * far1 * s, y = Math.sin(a) * r * K1 * far1; return [X + x * C - y * Z, Y + x * Z + y * C]; }, fold = (1 - k) * .8;
    const elb = at1(66, -.78 + up * .75 - fold), wr = at1(128, -.98 + up * 1.05 - fold), tips = [[202, -1.06, 0], [226, -.62, 1], [218, -.18, 2], [180, .24, 3], [122, .62, 4]].map(([r, a, i]) => at1(r * (1 - Math.abs(WG.L[i]) * .1), a + WG.L[i] * (1.15 - i * .13) - fold)), root = at1(6, -1), p = [root, elb, wr, tips[0]];
    for (let i = 0; i < 4; i++) { const a = tips[i], b = tips[i + 1], sag = .3 + clamp(WG.v * .02, -.12, .14), mx = lerp((a[0] + b[0]) / 2, wr[0], sag), my = lerp((a[1] + b[1]) / 2, wr[1], sag); for (let j = 1; j <= 6; j++) { const t = j / 6, u1 = 1 - t; p.push([u1 * u1 * a[0] + 2 * u1 * t * mx + t * t * b[0], u1 * u1 * a[1] + 2 * u1 * t * my + t * t * b[1]]); } } p.push(at1(34, 1.3));
    c.globalAlpha = Math.min(1, k * 1.4) * .95; shape(p, s < 0 ? '#14040c' : '#1b0610'); c.globalAlpha = 1; const g = c.createRadialGradient(...wr, 8 * z, ...wr, 190 * z); g.addColorStop(0, `rgba(170,24,54,${s < 0 ? .42 : .68})`); g.addColorStop(1, 'rgba(60,4,20,.08)'); c.fillStyle = g; c.fill();
    for (const t of tips) line([wr, [lerp(wr[0], t[0], .5) + (t[1] - wr[1]) * .06 * s, lerp(wr[1], t[1], .5) - Math.abs(t[0] - wr[0]) * .06], t], 2.1 * z + .5, '#4d1022'); line([root, elb, wr, tips[0]], 4.4 * z + .6, '#4d1022'); line([root, elb, wr], 1.4 * z, 'rgba(255,120,150,.55)'); line(p.slice(3, -1), 1.5, 'rgba(255,92,128,.85)');
  }
}
