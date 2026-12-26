// ==================== 緋翼劍姬：攻擊積木（boards.js 用這些拼成板子）====================
// 每個積木都一樣：先看得到（預告 warn 秒）→ 才會痛 → 消失。後面的設定都可以不寫，不寫就用預設值。
//
// 位置　x：場地上的位置，0 最左、590 最右　　dx：離玩家多遠（正的＝比較空的那一側）；都不寫＝玩家腳下
// 面　　side：1 地板上面、-1 地板底下、'me' 玩家現在那一面、'other' 另一面　　from：'R' 從右邊來、'L' 從左邊來
//
//   line   紅線斬     { x/dx, tilt 直線歪多少, warn }　直線。加 h:1 變橫線 { side }，加 d:1 或 -1 變斜線
//   web    血網       { x/dx, high 網心多高, n 幾條, turn 轉多少, warn }　從一點放射出去的線
//   wave   月牙劍氣   { side, from, size:'s' 跳過|'m' 高跳|'l' 要換面, speed, warn }
//   bats   蝠群       { side, from, high 多高, n, gap, speed, warn }　一長串，沿直線飛
//   burst  蝠環       { x, high, n, speed, turn, warn }　從一點往四面散開
//   gate   蝠牆       { from, hole:'ground'|'jump'|'high'|'under' 洞在哪, speed, warn }
//   blade  飛劍       { warn, from }　出現時瞄準玩家，照出現的順序射出
//   rain   落劍       { x/dx, warn }　只打上面
//   thorn  血棘       { x/dx, warn }　從湖裡刺上來，只打底下
//   dash   突進       { side, from, warn }　她本人衝過去；ghost:1 是影分身
//   dive   墜斬       { x/dx, side, warn }　砸在地板上，兩邊再噴出小劍氣
//   iai    居合       { side, from, band:'low' 可以跳過|'high' 站著別跳|'full' 要換面, warn }
//   tide   血潮       { warn, hold }　底下不能待　　fire 緋焰 { x, w, warn, hold }　上面這一段不能站
//   scythe 鐮擺       { x, amp, T, n, warn }　從天上垂下來擺盪　　wheel 輪斬 { x, spin, turns, dir, warn }　繞著地板轉
//   cage   血牢       { l, r, warn, hold }　兩邊的牆往內推　　dark 領域 { hold }　天色全黑，只剩紅線（只有畫面）
//   reel   輪刃       { side, high 多高, from, speed, warn }　轉著慢慢飄過去，佔住一個高度
//   flow   劍氣流     { from, high 中間多高, amp 起伏多大, wave 起伏多密, n, gap, speed, turn, warn }　一串上下起伏，會穿過地板，從縫裡鑽
//   （延遲紅線不是新積木：把 line 的 warn 寫長就是「先畫好、晚點才斬」，boards-hard.js 的 late() 會幫你算）
//   go     移動       { to:'R'|'L'|數字, side, high }
const ROOM = 590, SPOT = { R: 228, L: -482 };          // 她站在場地外側的左右兩個位置
const room = () => player.x > AL() + ROOM / 2 ? -1 : 1, aimX = o => o.x != null ? AL() + o.x : player.x + (o.dx || 0) * room();
const laneOf = s => s === 'me' ? player.side : s === 'other' ? -player.side : s || 1, laneY = (side, h) => side > 0 ? RY() - h : RY() + TH + h;
const cue = (h, id, t, f) => { if (h.age >= t && !h[id]) { h[id] = 1; f(); } };
const inRed = f => withPal(BLOOD, f), redGlow = (x, y, v) => { glow(x, y, v); lightEl = BLOOD; };
const redArc = o => Q(Object.assign({ k: 13, a: 1, col: BLOOD }, o)), redSteel = (x, y, l, a, w = 2.6) => Q({ k: 6, x, y, w: l, h: w, rot: a, life: .12, line: 1, a: .85, col: BLOOD });
const redLine = (p, k, hot) => { line(p, hot ? 4.4 : 2.4, css(BLOOD.main, k)); line(p, hot ? 1.8 : .9, css(BLOOD.core, k)); };

const redBat = (x, y, dx, dy) => { const g = c.createRadialGradient(x, y, 0, x, y, 24); g.addColorStop(0, css(BLOOD.main, .5)); g.addColorStop(.4, css(BLOOD.deep, .35)); g.addColorStop(1, css(BLOOD.deep, 0)); c.fillStyle = g; c.fillRect(x - 24, y - 24, 48, 48); line([[x - dx * 12, y - dy * 12], [x - dx * 58, y - dy * 58]], 3, css(BLOOD.main, .4)); dot(x + dx * 7, y + dy * 7 - 2, 2.2, css(BLOOD.core, .95)); };      // 蝙蝠身後的紅光，暗的地方才看得清楚

// ---------- 她本人的動作 ----------
const act = (pose, smear = 0) => { G.bpose = pose; G.bsmear = smear; }, swing = () => act(G.arm = G.arm === 'strike' ? 'rise' : 'strike');
function bossTo(to, side = 1, high = 0) {              // 化成蝙蝠，換到別的地方再出現
  const bx = SPOT[to] != null ? SPOT[to] : AL() + to - ex, by = side > 0 ? -RH - high : -RH + TH, bf = SPOT[to] != null ? (to === 'L' ? -1 : 1) : player.x < ex + bx ? 1 : -1;
  if (Math.abs(G.bx - bx) < 4 && Math.abs(G.by - by) < 4 && G.bu === side) { G.bf = bf; return; }
  scatter(20, 0, -20); Object.assign(G, { bx, by, bf, bu: side, bsmear: 0, blink: .17 }); BOSS.at = {}; gather(.2, 18, 120);
}
const bossHome = () => { bossTo('R', 1); act('bidle'); };
function bossIdle(dt) { if (G.blink > 0 && (G.blink -= dt) <= 0) appear(); }
const ghostJ = { coil: null, dash: null }, ghost = (pose, x, side, f) => { const j = ghostJ[pose] || (ghostJ[pose] = bossJoints(P[pose])), Y = laneY(side, 0); sprite(() => drawBossAt(j, x, Y, f, side), x + 16 * f, side > 0 ? Y : Y + 150, 0, 0, .9, '#24040f'); };

// ---------- 紅線 ----------
function cutLine(q, i) {                               // 刀真的斬過去的那一下
  const X = Math.cos(q.a), Y = Math.sin(q.a); redArc({ x: q.x, y: q.y, w: Math.min(q.L, 430), h: 24 + i % 3 * 7, rot: q.a, life: .5, ax: i % 2 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] }); redSteel(q.x, q.y, q.L, q.a, 5);
  inRed(() => { sparks(q.x, q.y, 14, 620, q.a, .5); sparks(q.x, q.y, 10, 520, q.a + Math.PI, .5); }); redGlow(q.x, q.y, 1.1);
  if (Math.abs(Y) > .5) { const rx = q.x + (RY() - q.y) / Y * X; scars.push({ x: rx, a: q.a, t: 0 }); puff(rx, 6, 1); puff(rx, 4, -1); inRed(() => sparks(rx, RY(), 8, 260, -1.57, 1)); const wx = q.x + (gy - q.y) / Y * X; water(wx, 34, 48 + i % 3 * 8, .65, 0); splash(wx, 10, 340, 0); }
}
let lineNo = 0;
function redCut(q, warn) {                             // 先出現一條線，warn 秒之後才斬。q：中心 x、y，角度 a，半長 L
  const i = lineNo++, X = Math.cos(q.a) * q.L, Y = Math.sin(q.a) * q.L, seg = [[q.x - X, q.y - Y, q.x + X, q.y + Y, 5]];
  swing(); inRed(() => sparks(q.x - X * .2, q.y - Y * .2, 5, 170, q.a, .5));
  return hazard({ kind: 'line', life: warn + .1, shape: t => t >= warn ? seg : null, seen: () => seg,
    tick() { if (this.age > warn - .3 && this.age < warn) act('sheath'); cue(this, 'cut', warn, () => { cutLine(q, i); swing(); }); },
    fx(t) { if (t >= warn) return; const g = Math.min(1, t / .06), hot = warn - t < .34, k = hot ? .75 + .25 * Math.sin(clock * 70) : warn - t > .9 && warn > 1.6 ? .4 : .62 + .2 * Math.sin(clock * 9 + i); redLine([[q.x - X, q.y - Y], [q.x - X + 2 * X * g, q.y - Y + 2 * Y * g]], k, hot); } });
}
const inside = x => x > AL() - 14 && x < AR() + 14;

// ---------- 月牙：一直往前飛的火刃 ----------
function crescent(x0, dir, side, H, speed, warn, far) {
  const W = Math.min(64, H * .38), n = 5, life = warn + far / speed, X = t => x0 + dir * speed * Math.max(0, t - warn), pts = t => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [X(t) - dir * W * u * u, laneY(side, 4 + (H - 8) * i / n)]; });
  const cy = laneY(side, H / 2), hold = [.055, .085], fl = [[1, 0, .95], [.86, 13, .7]].map(([sc, back, th]) => Q({ k: 13, x: x0, y: cy, w: W * 1.35 * sc, h: H * .53 * sc, life: .6, a: 0, col: BLOOD, ax: dir < 0 ? [Math.PI + 1.42, Math.PI - 1.42, th, .6] : [-1.42, 1.42, th, .6], back }));
  const h = hazard({ kind: 'wave', life, shape: t => { if (t < warn) return null; const p = pts(t); return p.slice(1).map((b, i) => [...p[i], ...b, 5]); }, seen: () => [[x0, laneY(side, 4), x0 + dir * far, laneY(side, H - 4), 5]],
    tick(dt, t) {
      const x = X(t); for (const q of fl) { q.x = x - dir * (W * .82 + q.back); q.a = Math.min(1, t / Math.max(.1, warn * .8)); q.age = hold[0] + (hold[1] - hold[0]) * (.5 + .5 * Math.sin(clock * 37 + q.back)); if (t + dt * 2 >= life) q.age = .2; }
      if (t > warn && !this.quiet) { inRed(() => sparks(x + dir * -8, laneY(side, rand(2, H * .8)), 1, 200, dir < 0 ? rand(-.8, .3) : Math.PI + rand(-.3, .8), .5)); if (Math.random() < dt * 26) { puff(x, 2, side); if (side > 0) Q({ k: 12, x: x - dir * 14, y: RY() - 12, w: 26, h: 15 + H * .05, life: .45, a: .75, col: BLOOD, ax: [1.7, .45, .04, 0] }); else splash(x, 2, 200, 0); } if (Math.random() < .4) redGlow(x, cy, .5); } },
    fx(t) { const p = pts(t), g = Math.min(1, t / Math.max(.1, warn * .8)), s = Math.round(n * (1 - g) / 2); line(p.slice(s, n + 1 - s), 3, css(BLOOD.main, .6)); line(p.slice(s, n + 1 - s), 1.2, css(BLOOD.core, .95)); } });
  return h;
}
const WAVE_H = { s: 50, m: 108, l: 330 };

const ATTACKS = {
  go: o => { bossTo(o.to || 'R', o.side || 1, o.high || 0); act(o.pose || (o.high ? 'air' : 'bidle')); },
  line(o) {
    const w = o.warn || 1.1; if (o.h) return redCut({ x: MX() - 60, y: laneY(laneOf(o.side), o.high || 46), a: o.tilt || .01, L: 640 }, w);
    const x = aimX(o); if (!inside(x)) return; if (o.d) return redCut({ x, y: RY() + TH / 2, a: o.d * 1.02, L: 470 }, w);
    redCut({ x, y: RY() - 130, a: Math.PI / 2 + (o.tilt || 0), L: 285 }, w);
  },
  web(o) { const x = aimX(o), y = RY() - (o.high || 200), n = o.n || 5, w = o.warn || 1.2; for (let i = 0; i < n; i++) { const a = (o.turn || 0) + (i + .5) * Math.PI / n; redCut({ x, y, a, L: 560 }, w + i * .045); } },
  wave(o) {
    const from = o.from || 'R', side = laneOf(o.side), dir = from === 'R' ? -1 : 1, H = side > 0 ? WAVE_H[o.size || 's'] : 96, w = o.warn || .5; if (!G.busy && !o.free) bossTo(from, side); act('wind');
    const h = crescent(from === 'R' ? AR() + 34 : AL() - 34, dir, side, H, o.speed || 430, w, ROOM + 110), tk = h.tick; h.tick = function (dt, t) { tk.call(this, dt, t); cue(this, 'throw', w, () => { act(H > 200 ? 'strike' : G.arm = G.arm === 'strike' ? 'rise' : 'strike'); punch(dir * 5, 0); }); };
  },
  bats(o) {
    const side = laneOf(o.side), dir = (o.from || 'R') === 'R' ? -1 : 1, n = o.n || 8, gap = o.gap || .1, sp = o.speed || 430, w = o.warn || .5, H = o.high || 42, x0 = dir < 0 ? AR() + 60 : AL() - 60, ph = Array.from({ length: n }, () => rand(0, 9)), end = w + (n - 1) * gap + (ROOM + 130) / sp;
    const at1 = (i, t) => { const q = t - w - i * gap; return [q > 0 ? x0 + dir * sp * q : x0 - dir * (i * 11 + Math.sin(t * 6 + ph[i]) * 7), laneY(side, H + Math.sin(i * .9 + Math.max(q, 0) * 5) * (o.amp == null ? 9 : o.amp) + (q > 0 ? 0 : Math.cos(t * 7 + ph[i]) * 16))]; };
    act('point'); hazard({ kind: 'bats', life: end, seen: () => [[x0, laneY(side, H), x0 + dir * 700, laneY(side, H), 14]], shape: t => { const l = []; for (let i = 0; i < n; i++) if (t > w + i * gap) { const [x, y] = at1(i, t); if (Math.abs(x - MX() + 65) < 340) l.push([x, y, x, y, 9]); } return l.length ? l : null; },
      draw(t) { for (let i = 0; i < n; i++) { const [x, y] = at1(i, t); drawBat(x, y, 16 * Math.min(1, t * 6), t * 34 + ph[i], dir * .25); } },
      fx(t) { for (let i = 0; i < n; i++) if (t > w + i * gap) { const [x, y] = at1(i, t); redBat(x, y, dir, 0); } } });
  },
  burst(o) {
    const x = o.x != null ? AL() + o.x : bossPos()[0], y = RY() - (o.high || 170), n = o.n || 12, sp = o.speed || 260, w = o.warn || .6, ph = rand(0, 9), life = w + 520 / sp;
    const at1 = (i, t) => { const a = (o.turn || 0) + i / n * TAU, r = 16 + sp * Math.max(0, t - w); return [x + Math.cos(a) * r, y + Math.sin(a) * r, a]; };
    act('call'); hazard({ kind: 'burst', life, seen: () => [[x, y, x, y, 60]], shape: t => { if (t < w) return null; const l = []; for (let i = 0; i < n; i++) { const [X, Y] = at1(i, t); if (Y < RY() - 6 && inside(X)) l.push([X, Y, X, Y, 9]); } return l; },
      tick() { cue(this, 'pop', w, () => { act('raise'); inRed(() => sparks(x, y, 40, 420, 0, 3)); redGlow(x, y, 1.1); }); },
      draw(t) { for (let i = 0; i < n; i++) { const [X, Y, a] = at1(i, t); if (Y < RY() - 4) drawBat(X, Y, 16 * Math.min(1, t * 3), t * 34 + i + ph, Math.cos(a) * .4); } },
      fx(t) { if (t < w) { dot(x, y, 5 + 7 * t / w, css(BLOOD.main, .5)); return; } for (let i = 0; i < n; i++) { const [X, Y, a] = at1(i, t); if (Y < RY() - 4) redBat(X, Y, Math.cos(a), Math.sin(a)); } } });
  },
  gate(o) {
    const dir = (o.from || 'R') === 'R' ? -1 : 1, sp = o.speed || 370, w = o.warn || .6, x0 = dir < 0 ? AR() + 60 : AL() - 60, X = t => x0 + dir * sp * Math.max(0, t - w), HOLE = { ground: [-2, 104], jump: [90, 236], high: [196, 390], under: [-160, -10] }[o.hole || 'ground'];
    const parts0 = [[-TH - 122, -TH - 6], [6, 480]].flatMap(([a, b]) => HOLE[1] <= a || HOLE[0] >= b ? [[a, b]] : [[a, HOLE[0]], [HOLE[1], b]].filter(([p, q]) => q - p > 14)), yOf = h => RY() - h;      // h：離地板頂端多高，底下是負的
    const B = []; for (const [a, b] of parts0) for (let h = a + 6; h < b; h += 15) B.push([h, rand(-13, 13), rand(0, 9), rand(12, 19)]);
    act('raise'); hazard({ kind: 'gate', life: w + (ROOM + 140) / sp, seen: () => [[x0, 0, x0 + dir * 700, 0, 1]], shape: t => t < w ? null : parts0.map(([a, b]) => [X(t), yOf(a), X(t), yOf(b), 8]),
      draw(t) { const x = X(t); for (const [h, d, ph, s] of B) drawBat(x + d + Math.sin(t * 9 + ph) * 4, yOf(h) + Math.cos(t * 8 + ph) * 4, s * Math.min(1, t * 4), t * 36 + ph, dir * .2); },
      fx(t) { const x = X(t); for (const [a, b] of parts0) { line([[x, yOf(a)], [x, yOf(b)]], 22, css(BLOOD.deep, .4)); line([[x, yOf(a)], [x, yOf(b)]], 5, css(BLOOD.main, .35)); } for (const h of HOLE) if (h > -140 && h < 380 && Math.abs(h) > 12) { dot(x, yOf(h), 5, css(BLOOD.main, .7)); dot(x, yOf(h), 2, css(BLOOD.core, .9)); } } });
  },
  blade(o) {                                           // 出現的那一刻瞄準；地板會擋住，所以可以換面躲
    const w = o.warn || .75, up = player.side > 0, tx = clamp(player.x + (o.dx || 0) * room(), AL(), AR()), ty = laneY(player.side, 46), s = o.from === 'L' ? -1 : o.from === 'R' ? 1 : G.arm2 = -(G.arm2 || 1), x0 = clamp(tx + s * (o.far || rand(120, 230)), AL() - 90, AR() + 90), y0 = up ? RY() - 300 - rand(0, 40) : gy + 6, a = Math.atan2(ty - y0, tx - x0), C = Math.cos(a), Z = Math.sin(a);
    const stopY = up ? RY() + 2 : RY() + TH - 2, D = (stopY - y0) / Z, sp = 1500, fly = D / sp, tip1 = t => { const d = Math.min(D, 26 + sp * Math.max(0, t - w)); return [x0 + C * d, y0 + Z * d]; };
    act('call'); hazard({ kind: 'blade', life: w + fly + .45, seen: () => [[x0, y0, x0 + C * D, y0 + Z * D, 5]], shape: t => { if (t < w || t > w + fly + .02) return null; const [x, y] = tip1(t); return [[x, y, x - C * 52, y - Z * 52, 5]]; },
      tick() { cue(this, 'go', w, () => { act('point'); inRed(() => sparks(x0, y0, 9, 300, a + Math.PI, .5)); }); cue(this, 'hit', w + fly, () => { const [x, y] = tip1(9); redSteel(x, y, 40, a, 3); inRed(() => sparks(x, y, 16, 320, up ? -1.57 : 1.57, 1)); puff(x, 5, up ? 1 : -1); redGlow(x, y, .6); }); },
      draw(t) { const [x, y] = tip1(t), k = Math.min(1, t * 8), f = Math.min(1, (w + fly + .45 - t) * 5); c.save(); c.globalAlpha = k * f; if (!up && t < w) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); } drawSword({ x: x + C * 6, y: y + Z * 6, a, L: 78, hot: t > w ? 1 : .5 + .4 * t / w, pal: BLOOD, age: .001, loose: 1 }); c.restore(); },
      fx(t) { if (t < w) line([[x0, y0], [x0 + C * D, y0 + Z * D]], .9 + (w - t < .2 ? 1 : 0), css(BLOOD.main, .3 + .4 * t / w)); else if (t < w + fly) { const [x, y] = tip1(t); line([[x, y], [x - C * 190, y - Z * 190]], 4, css(BLOOD.main, .5)); line([[x, y], [x - C * 120, y - Z * 120]], 1.4, css(BLOOD.core, .8)); } } });
  },
  rain(o) {
    const x = aimX(o), w = o.warn || .8; if (!inside(x)) return; const seg = [[x, RY() - 420, x, RY() - 5, 11]], a = Math.PI / 2 + rand(-.05, .05); act('call');
    hazard({ kind: 'rain', life: w + .7, seen: () => seg, shape: t => t >= w && t < w + .09 ? seg : null,
      tick() { cue(this, 'hit', w, () => { redSteel(x, RY() - 90, 150, Math.PI / 2, 4); inRed(() => sparks(x, RY() - 4, 22, 400, -1.57, 1)); puff(x, 9, 1); redGlow(x, RY() - 20, .8); Q({ k: 12, x, y: RY() - 12, w: 24, h: 16, life: .45, a: .8, col: BLOOD, ax: [1.5, .45, .02, 0] }); punch(0, 3); }); },
      draw(t) { if (t < w - .07) return; const d = Math.max(0, (w - t) / .07) * 420, f = Math.min(1, (w + .7 - t) * 5); c.save(); c.beginPath(); c.rect(x - 200, RY() - 900, 400, 901); c.clip(); c.globalAlpha = f; drawSword({ x: x + 3, y: RY() + 14 - d, a, L: 96, hot: Math.exp(-Math.max(0, t - w) * 3), pal: BLOOD, age: .001, loose: 1 }); c.restore(); },
      fx(t) { if (t < w) { const k = t / w, g = c.createLinearGradient(0, RY() - 260, 0, RY()); g.addColorStop(0, css(BLOOD.main, 0)); g.addColorStop(1, css(BLOOD.main, .16 + .3 * k)); c.fillStyle = g; c.fillRect(x - 11, RY() - 260, 22, 260); line([[x - 13 * k - 3, RY() + 1], [x + 13 * k + 3, RY() + 1]], 3, css(BLOOD.core, .4 + .5 * k)); } } });
  },
  thorn(o) {
    const x = aimX(o), w = o.warn || .8; if (!inside(x)) return; const top = RY() + TH, seg = [[x, gy + 4, x, top + 6, 12]], sd = rand(0, 9); act('call');
    hazard({ kind: 'thorn', life: w + .5, seen: () => seg, shape: t => t >= w && t < w + .26 ? seg : null,
      tick(dt, t) { if (t < w && Math.random() < dt * 40) splash(x + rand(-14, 14), 1, 60 + 130 * t / w, 0); cue(this, 'hit', w, () => { water(x, 44, 66, .6, 0, { col: BLOOD }); splash(x, 18, 420, 0); inRed(() => sparks(x, top + 6, 14, 260, 1.57, 1)); puff(x, 6, -1); redGlow(x, top + 60, .7); }); },
      draw(t) { if (t < w) return; const g = Math.min(1, (t - w) / .05), f = clamp((w + .5 - t) / .24, 0, 1), H = (gy - top - 2) * g, wd = 13 * f; for (const [dx, k, col] of [[-9, .62, '#3d0715'], [10, .5, '#3d0715'], [0, 1, '#7d1030']]) shape([[x + dx - wd * k, gy + 2], [x + dx - wd * .3 * k, gy - H * k * .5], [x + dx * 1.2 + Math.sin(sd) * 3, gy - H * k], [x + dx + wd * .45 * k, gy - H * k * .45], [x + dx + wd * k, gy + 2]], col); line([[x - 3 * f, gy - H * .1], [x + Math.sin(sd) * 3, gy - H * .97]], 1.6 * f, '#ff8ea6'); },
      fx(t) { if (t < w) { const k = t / w; line([[x - 5 - 16 * k, gy - 1], [x + 5 + 16 * k, gy - 1]], 3.5, css(BLOOD.main, .5 + .4 * k)); line([[x, gy - 2], [x, gy - 2 - 40 * k]], 2, css(BLOOD.main, .5 * k)); } } });
  },
  dash(o) {
    const side = laneOf(o.side), from = o.from || 'R', dir = from === 'R' ? -1 : 1, w = o.warn || .7, sp = o.speed || 1650, x0 = dir < 0 ? MX() + 290 : MX() - 420, X = t => x0 + dir * sp * clamp(t - w, 0, 710 / sp), y = laneY(side, 50), g = o.ghost, end = w + 710 / sp;
    if (!g) { bossTo(from, side); act('coil'); G.busy = 1; }
    hazard({ kind: 'dash', life: end + .1, seen: () => [[x0, y, x0 + dir * 710, y, 34]], shape: t => t < w || t > end ? null : [[X(t) - 26, y, X(t) + 26, y, 33]],
      tick(dt, t) {
        if (!g) { G.busy = 1; if (t >= w) { G.bx = X(t) - ex; act('dash', t < end ? 1 : 0); } }
        cue(this, 'go', w, () => { redArc({ x: x0 + dir * 200, y, w: 230, h: 30, life: .5, ax: dir > 0 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] }); punch(dir * 8, 0); puff(x0, 10, side); });
        if (t > w && t < end) { const x = X(t); redSteel(x - dir * 60, y, 120, 0, 4); inRed(() => sparks(x, y, 3, 360, dir > 0 ? Math.PI : 0, .5)); puff(x, 2, side); redGlow(x, y, .7); }
        cue(this, 'stop', end, () => { if (!g) { G.busy = 0; G.bsmear = 0; G.bf = dir > 0 ? 1 : -1; act('strike'); } else { const Y = laneY(side, 50); for (let i = 0; i < 12; i++) bats.push({ x: x0 + dir * 700, y: Y + rand(-30, 30), vx: dir * rand(0, 200), vy: rand(-160, 90), s: rand(3, 7), ph: rand(0, 9), age: 0, life: rand(.3, .7) }); } });
      },
      draw(t) { if (g && t < end && t > .05) ghost(t < w ? 'coil' : 'dash', X(t), side, -dir); },
      fx(t) { if (t < w) { const k = t / w; for (const h of [20, 84]) line([[x0, laneY(side, h)], [x0 + dir * 710 * Math.min(1, t * 5), laneY(side, h)]], 1, css(BLOOD.main, .3 + .4 * k)); if (w - t < .16) line([[x0 - dir * 20, y], [x0 + dir * 40, y]], 3, css(BLOOD.core, .9)); } } });
  },
  dive(o) {
    const side = o.side || 1, x = clamp(aimX(o), AL() + 20, AR() - 20), w = o.warn || .8, far = side > 0 ? laneY(1, 255) : gy + 70, seg = [[x, side > 0 ? RY() - 300 : gy, x, laneY(side, 8), 20]];
    scatter(20, 0, -20); Object.assign(G, { bx: x - ex, by: far - gy, bf: player.x < x ? 1 : -1, bu: 1, bsmear: 0, blink: side > 0 ? .17 : 9, busy: 1 }); BOSS.at = {}; if (side > 0) gather(.2, 18, 120); act('air');
    for (const d of [-1, 1]) crescent(x + d * 40, d, side, side > 0 ? 46 : 70, o.shock || 440, w + .07, d > 0 ? AR() + 40 - x : x - AL() + 40).known = 1;      // 落地後往兩邊跑的小劍氣，先淡淡地看得到
    hazard({ kind: 'dive', life: w + .3, seen: () => seg, shape: t => t >= w && t < w + .12 ? seg : null,
      tick(dt, t) {
        G.busy = 1; if (side < 0 && t < w && Math.random() < dt * 60) splash(x + rand(-26, 26), 1, 90 + 200 * t / w, 0);
        if (t >= w) { const q = clamp((t - w) / .07, 0, 1); G.blink = 0; foe.gone = 0; G.by = side > 0 ? lerp(far, RY(), q) - gy : lerp(far, RY() + TH + 118, q) - gy; act('slam', q < 1 ? 1 : 0); }
        cue(this, 'hit', w + .05, () => { const Y = laneY(side, 0); punch(0, side * 12); redGlow(x, Y - side * 20, 1.4); inRed(() => { sparks(x, Y - side * 6, 50, 620, side > 0 ? -1.57 : 1.57, 1.2); }); puff(x, 26, 1); puff(x, 20, -1); redArc({ x, y: Y - side * 90, w: 100, h: 18, rot: Math.PI / 2, life: .5, ax: [3.05, -.05, .95, .5] }); if (side < 0) { water(x, 120, 110, .9, 1); splash(x, 40, 560, 0); }
        });
        cue(this, 'end', w + .24, () => { G.busy = 0; });
      },
      fx(t) { if (t < w) { const k = t / w, y0 = side > 0 ? far + 20 : gy; line([[x, y0], [x, laneY(side, 0)]], 1 + 1.6 * k, css(BLOOD.main, .3 + .5 * k)); line([[x - 24 * k - 4, laneY(side, 0)], [x + 24 * k + 4, laneY(side, 0)]], 3, css(BLOOD.core, .4 + .5 * k)); } } });
  },
  iai(o) {
    const side = laneOf(o.side), from = o.from || 'R', band = o.band || 'low', w = o.warn || .9, B = side < 0 ? [66, 58] : { low: [46, 30], high: [244, 118], full: [172, 162] }[band], y = laneY(side, B[0]), seg = [[AL() - 40, y, AR() + 40, y, B[1]]], dir = from === 'R' ? -1 : 1;
    if (!G.busy) bossTo(from, side); act('sheath'); hazard({ kind: 'iai', life: w + .1, seen: () => seg, shape: t => t >= w ? seg : null,
      tick(dt, t) { if (t < w && !G.busy) act('sheath'); if (t > w - .4 && t < w) dim = Math.max(dim, .3 * (t - w + .4) / .4);
        cue(this, 'cut', w, () => { act('strike'); punch(dir * 14, 0); const ys = band === 'low' || side < 0 ? [B[0]] : band === 'high' ? [170, 250, 330] : [40, 130, 220, 310]; ys.forEach((h, i) => { const Y = laneY(side, h); redArc({ x: MX() - 65, y: Y, w: 430, h: side < 0 ? 46 : band === 'low' ? 30 : 44, rot: (i % 2 ? .02 : -.02), life: .5, ax: dir > 0 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] }); redSteel(MX() - 65, Y, 460, 0, 6); inRed(() => sparks(MX() - 65 + rand(-200, 200), Y, 24, 700, dir > 0 ? 0 : Math.PI, .4)); }); redGlow(MX() - 65, y, 1.4); if (side < 0) for (let i = 0; i < 6; i++) splash(AL() + i * 110, 10, 300, dir); else if (band !== 'high') for (let i = 0; i < 6; i++) puff(AL() + 40 + i * 100, 5, 1); }); },
      fx(t) {                                        // 會被斬到的範圍：上下兩條邊，中間是被刀氣吸過去的風
        const k = t / w, hot = w - t < .22, e = Math.min(1, t * 4), xa = dir < 0 ? AR() + 40 : AL() - 40, L = 670, X = d => xa + dir * d, edge = (Y, wd, col, a) => { const g = c.createLinearGradient(X(0), 0, X(L), 0); g.addColorStop(0, css(col, a)); g.addColorStop(.75, css(col, a * .8)); g.addColorStop(1, css(col, 0)); line([[X(0), Y], [X(L * e), Y]], wd, g); };
        for (const s of [-1, 1]) { edge(y + s * B[1], 1.4 + k * 1.4, BLOOD.main, .45 + .4 * k); const g = c.createLinearGradient(0, y + s * B[1], 0, y + s * (B[1] - 30)); g.addColorStop(0, css(BLOOD.main, (.16 + .2 * k) * (hot ? 1.6 : 1))); g.addColorStop(1, css(BLOOD.main, 0)); c.fillStyle = g; const h = Math.min(30, B[1]), n = 12; for (let i = 0; i < n * e; i++) { c.globalAlpha = 1 - Math.pow(i / n, 2); c.fillRect(Math.min(X(L * i / n), X(L * (i + 1) / n)), s < 0 ? y - B[1] : y + B[1] - h, L / n, h); } c.globalAlpha = 1; }
        for (let i = 0; i < 5 + B[1] / 9; i++) { const v = 500 + H1(i) * 700, len = 40 + H1(i + 9) * 110, q = (H1(i + 3) * L + clock * v) % L, Y = y + (H1(i + 5) * 2 - 1) * B[1] * .88, a = X(L - q), f = Math.min(1, q / 90, (L - q) / 90) * (.12 + .4 * k); line([[a, Y], [a + dir * len * .5, Y]], .8 + H1(i) * 1.2, css(BLOOD.main, f)); } } });
  },
  tide(o) {
    const w = o.warn || 1, end = w + (o.hold || 2), seg = [[AL() - 40, RY() + TH + 74, AR() + 40, RY() + TH + 74, 62]], lvl = t => (gy - RY() - TH - 8) * (t < w ? .22 * ss(0, w, t) + .78 * ss(w - .16, w, t) : ss(end + .4, end, t)); act('raise');
    hazard({ kind: 'tide', life: end + .4, seen: () => seg, shape: t => t >= w && t < end ? seg : null,
      tick(dt, t) { if (t > w * .3 && Math.random() < dt * 60) splash(rand(AL() - 60, AR() + 60), 2, 200, 0); cue(this, 'up', w - .1, () => { for (let i = 0; i < 7; i++) water(AL() + i * 98, 70, 70, .8, 0, { col: BLOOD }); punch(0, -8); redGlow(MX() - 60, gy - 60, 1); }); },
      draw(t) { const H = lvl(t); if (H < 2) return; const top = x => gy - H + Math.sin(x * .031 + clock * 3.1) * 4 + Math.sin(x * .073 - clock * 4.7) * 2.6, xs = []; for (let x = AL() - 150; x <= AR() + 150; x += 14) xs.push([x, Math.min(gy, top(x) + 60 * Math.max(0, ss(90, 150, Math.abs(x - MX() + 65) - 205)))]); c.globalAlpha = .82; shape([...xs, [AR() + 150, gy + 3], [AL() - 150, gy + 3]], '#4a0a1c'); c.globalAlpha = 1; for (const [d, a] of [[12, .35], [26, .22], [46, .14]]) if (H > d + 6) line(xs.slice(8, -8).map(([x, y], i) => [x, Math.min(gy, y + d + Math.sin(i * .9 + clock * 2.4 + d) * 3)]), 3, `rgba(190,40,70,${a})`); line(xs, 5, 'rgba(150,26,54,.8)'); line(xs, 1.6, '#ff9db0'); } });
  },
  fire(o) {
    const x0 = AL() + (o.x || 0) - (o.x ? 0 : 20), x1 = x0 + (o.w || ROOM + 40), w = o.warn || .9, end = w + (o.hold || 1.8), seg = [[x0 + 8, RY() - 18, x1 - 8, RY() - 18, 14]]; act('raise');
    hazard({ kind: 'fire', life: end + .2, seen: () => seg, shape: t => t >= w && t < end ? seg : null, nx: 0,
      tick(dt, t) { if (t > w - .06 && t < end - .1 && (this.nx -= dt) <= 0) { this.nx = .24; for (let x = x0 + 26; x < x1; x += 58) Q({ k: 12, x: x + rand(-8, 8), y: RY() - 25, w: 46, h: 30 + rand(0, 8), life: .62, a: .95, col: BLOOD, ax: [1.5, .62, .05, 0] }); } if (t > w && Math.random() < dt * 60) inRed(() => sparks(rand(x0, x1), RY() - 8, 1, 200, -1.57, .5)); if (t > w && t < end) redGlow((x0 + x1) / 2, RY() - 30, .5); },
      fx(t) { const k = Math.min(1, t / w), f = t < end ? 1 : 0; line([[lerp((x0 + x1) / 2, x0, Math.min(1, t * 4)), RY() + 1], [lerp((x0 + x1) / 2, x1, Math.min(1, t * 4)), RY() + 1]], 3 + 2 * k, css(BLOOD.main, (.35 + .4 * k) * f)); for (let x = x0 + 14; x < x1; x += 36) line([[x, RY() + 2], [x + Math.sin(x) * 7, RY() + 4 + 12 * k]], 1.4, css(BLOOD.core, .6 * k * f)); } });
  },
  scythe(o) {
    const cx = AL() + (o.x == null ? 295 : o.x), R = 338, py = RY() - 346, amp = o.amp || .95, T = o.T || 1.5, n = o.n || 2, w = o.warn || .9, s0 = o.dir || 1, A = t => s0 * amp * Math.cos(Math.PI * clamp((t - w) / T, 0, n)), end = w + T * n, pt = (a, r) => [cx + Math.sin(a) * r, py + Math.cos(a) * r]; act('call');
    hazard({ kind: 'scythe', life: end + .3, seen: () => [[cx - 280, RY() - 60, cx + 280, RY() - 60, 40]], shape: t => t < w || t > end ? null : [[...pt(A(t), 190), ...pt(A(t), R), 12]],
      tick(dt, t) { if (t > w && t < end) { const a = A(t), [x, y] = pt(a, R); if (Math.abs(a) < .3 && !this['z' + Math.floor((t - w) / T)]) { this['z' + Math.floor((t - w) / T)] = 1; const d = Math.sign(A(t + .01) - a); redArc({ x: cx, y: py, w: R * 1.02, h: R * 1.02, life: .55, ax: d < 0 ? [Math.PI / 2 - amp, Math.PI / 2 + amp, .2, .55] : [Math.PI / 2 + amp, Math.PI / 2 - amp, .2, .55] }); inRed(() => sparks(cx, RY() - 6, 30, 480, d > 0 ? -.6 : -2.5, .6)); puff(cx, 14, 1); } inRed(() => sparks(x, y, 1, 200, rand(0, 6), 1)); if (Math.random() < .5) redGlow(x, y, .6); } },
      draw(t) { const a = A(t), k = Math.min(1, t * 4) * clamp((end + .3 - t) / .3, 0, 1); c.save(); c.globalAlpha = k; c.translate(cx, py); c.rotate(-a); shape([[-2, -300], [2, -300], [3, 200], [-3, 200]], '#2a0b16'); shape([[0, 175], [15, 215], [19, 270], [10, 318], [0, R + 2], [-10, 318], [-19, 270], [-15, 215]], '#5d6b78'); shape([[0, 175], [15, 215], [19, 270], [10, 318], [0, R + 2]], '#c9d5dc'); line([[15, 215], [19, 270], [10, 318], [0, R + 2], [-10, 318], [-19, 270], [-15, 215]], 1.6, '#ff6d8c'); shape([[-12, 168], [12, 168], [7, 182], [-7, 182]], '#1c0d14'); c.restore(); },
      fx(t) { if (t < w) { const p = []; for (let i = 0; i <= 18; i++) p.push(pt(lerp(-amp, amp, i / 18), R - 6)); line(p, 1.3, css(BLOOD.main, .2 + .35 * t / w)); } const a = A(t); if (t < end) line([pt(a, 210), pt(a, R)], 5, css(BLOOD.main, .4)); } });
  },
  wheel(o) {
    const cx = AL() + (o.x == null ? 295 : o.x), cy = RY() + TH / 2, w = o.warn || .9, sp = (o.spin || 1.9) * (o.dir || 1), end = w + Math.PI * 2 * (o.turns || 1) / Math.abs(sp), A = t => sp * Math.max(0, t - w), L = 430; act('raise');
    hazard({ kind: 'wheel', life: end, seen: () => [[cx - 300, cy, cx + 300, cy, 5]], shape: t => { if (t < w) return null; const C = Math.cos(A(t)) * L, Z = Math.sin(A(t)) * L; return [[cx - C, cy - Z, cx + C, cy + Z, 5]]; }, nx: 0,
      tick(dt, t) { if (t > w && (this.nx -= dt) <= 0) { this.nx = .05; inRed(() => { for (const s of [-1, 1]) { const r = rand(60, 330); sparks(cx + Math.cos(A(t)) * r * s, cy + Math.sin(A(t)) * r * s, 2, 240, A(t) + (s > 0 ? 0 : Math.PI) - Math.sign(sp) * 1.5, .6); } }); } if (Math.random() < .3) redGlow(cx, cy, .6); },
      fx(t) { const g = Math.min(1, t * 4), C = Math.cos(A(t)) * L * g, Z = Math.sin(A(t)) * L * g, hot = t > w - .25; for (let i = 1; i < 9 && t > w; i++) { const a = A(Math.max(w, t - i * .022)), k = (1 - i / 9) * .3; for (const s of [-1, 1]) shape([[cx, cy], [cx + s * Math.cos(a) * L, cy + s * Math.sin(a) * L], [cx + s * Math.cos(a + sp * .022) * L, cy + s * Math.sin(a + sp * .022) * L]], css(i < 3 ? BLOOD.main : BLOOD.deep, k)); } line([[cx - C, cy - Z], [cx + C, cy + Z]], hot ? 6 : 3, css(BLOOD.main, .7)); line([[cx - C, cy - Z], [cx + C, cy + Z]], hot ? 2.2 : 1, css(BLOOD.core, .95)); if (t < w) for (const s of [0, Math.PI]) { const p = []; for (let i = 0; i <= 8; i++) { const a = s + Math.sign(sp) * i / 8 * .5 * Math.min(1, t * 2); p.push([cx + Math.cos(a) * 250, cy + Math.sin(a) * 250]); } line(p, 2, css(BLOOD.main, .55)); } dot(cx, cy, 7, css(BLOOD.main, .8)); dot(cx, cy, 3, css(BLOOD.core, 1)); } });
  },
  cage(o) {
    const w = o.warn || .7, sp = 190, tl = (o.l || 0) / sp, tr = (o.r || 0) / sp, end = w + (o.hold || 3), xl = t => AL() - 26 + Math.min(o.l || 0, sp * Math.max(0, t - w)), xr = t => AR() + 26 - Math.min(o.r || 0, sp * Math.max(0, t - w)), wall = x => [x, RY() - 440, x, gy, 9]; act('raise');
    hazard({ kind: 'cage', life: end + .25, seen: () => [wall(xl(end)), wall(xr(end))], shape: t => t < w || t > end ? null : [wall(xl(t)), wall(xr(t))],
      tick(dt, t) { if (t > w && t < end && Math.random() < dt * 50) for (const x of [xl(t), xr(t)]) { inRed(() => sparks(x, RY() - rand(0, 260), 1, 160, -1.57, 1)); splash(x, 2, 200, 0); } },
      draw(t) { const k = Math.min(1, t / w) * clamp((end + .25 - t) / .25, 0, 1); for (const [x, s] of [[xl(t), 1], [xr(t), -1]]) { c.globalAlpha = .8 * k; for (let i = 0; i < 9; i++) { const y = RY() - 430 + i * 66, wv = Math.sin(clock * 5 + i * 1.7) * 3; shape([[x - s * (17 + wv), y], [x + s * 4, y + 12], [x + s * (7 + wv), y + 34], [x + s * 3, y + 60], [x - s * (15 - wv), y + 70]], i % 2 ? '#4a0a1c' : '#5c0e24'); } c.globalAlpha = 1; } },
      fx(t) { const k = Math.min(1, t / w) * (t < end ? 1 : 0); for (const x of [xl(t), xr(t)]) { line([[x, RY() - 440], [x, gy]], 5, css(BLOOD.main, .5 * k)); line([[x, RY() - 440], [x, gy]], 1.5, css(BLOOD.core, .8 * k)); } } });
  },
  reel(o) {
    const side = laneOf(o.side), H = o.high || (side > 0 ? 44 : 62), dir = (o.from || 'R') === 'R' ? -1 : 1, sp = o.speed || 175, w = o.warn || .6, R = 32, x0 = dir < 0 ? AR() + 62 : AL() - 62, y = laneY(side, H), X = t => x0 + dir * sp * Math.max(0, t - w), end = w + (ROOM + 124) / sp, sd = rand(0, 6), A = t => sd + dir * t * 13;
    act('call'); hazard({ kind: 'reel', life: end, seen: () => [[x0, y, x0 + dir * 700, y, R]], shape: t => t < w ? null : [[X(t), y, X(t), y, R - 3]],
      tick(dt, t) { if (t > w && Math.random() < dt * 22) { const a = rand(0, TAU); inRed(() => sparks(X(t) + Math.cos(a) * R, y + Math.sin(a) * R, 1, 170, a + dir * 1.5, .4)); } if (Math.random() < .12) redGlow(X(t), y, .4); },
      draw(t) {                                        // 三片彎月刀繞著轉，中間抓著一隻蝙蝠
        const k = Math.min(1, t / w * 1.5) * Math.min(1, (end - t) * 5); c.save(); c.globalAlpha = k; c.translate(X(t), y); c.save(); c.rotate(A(t)); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); const o = [], q = []; for (let j = 0; j <= 9; j++) { const v = j / 9, a = v * v * 1.25 * -dir, r = 7 + v * 34, wd = 9 * Math.sin(Math.PI * Math.pow(v, .7)) + .5, b = a + wd / r; o.push([Math.cos(a) * r, Math.sin(a) * r]); q.unshift([Math.cos(b) * r, Math.sin(b) * r]); } shape([...o, ...q], '#3a0918'); line(o, 1.8, '#ff6d8c'); line(q.slice(0, 6), 1, '#f3dde2'); } c.restore(); drawBat(0, 0, 13, t * 22, dir * .15); c.restore(); },
      fx(t) { const x = X(t), k = Math.min(1, t / w), g = c.createRadialGradient(x, y, 6, x, y, 52); g.addColorStop(0, css(BLOOD.deep, .5 * k)); g.addColorStop(1, css(BLOOD.deep, 0)); c.fillStyle = g; c.fillRect(x - 52, y - 52, 104, 104); for (let i = 0; i < 3; i++) { const p = []; for (let j = 0; j < 5; j++) { const a = A(t) + i * TAU / 3 - 1.25 * dir - j * .09 * dir, r = 41 - j * 1.5; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } line(p, 1.8, css(BLOOD.main, .5 * k)); } } });
  },
  flow(o) {
    const dir = (o.from || 'R') === 'R' ? -1 : 1, n = o.n || 12, gap = o.gap || .13, sp = o.speed || 360, w = o.warn || .5, H = o.high == null ? 20 : o.high, amp = o.amp == null ? 120 : o.amp, k = o.wave || .55, ph = o.turn || 0, x0 = dir < 0 ? AR() + 62 : AL() - 62;
    const hs = Array.from({ length: n }, (_, i) => clamp(H + amp * Math.sin(ph + i * k), -128, 400)), P2 = hs.map((h, i) => [i, RY() - h]).filter(([i]) => hs[i] > 8 || hs[i] < -TH - 8), X = (i, t) => x0 + dir * sp * (t - w - i * gap); if (!G.busy) act('point');
    hazard({ kind: 'flow', life: w + (n - 1) * gap + (ROOM + 130) / sp, seen: () => [[x0, RY(), x0 + dir * 700, RY(), 9]], shape: t => { const l = []; for (const [i, y] of P2) { const x = X(i, t); if (t > w + i * gap && Math.abs(x - MX() + 65) < 345) l.push([x, y - 7, x, y + 7, 6]); } return l.length ? l : null; },
      draw(t) { for (const [i, y] of P2) { const a = t - w - i * gap; if (a < -.25) continue; const x = X(i, Math.max(t, w + i * gap)), z = clamp((a + .25) * 4, 0, 1); c.save(); c.translate(x, y); c.scale(-dir * z, z); const p = [], q = []; for (let j = 0; j <= 10; j++) { const v = j / 5 - 1; p.push([-15 + 17 * v * v, v * 19]); q.unshift([-4 + 6 * v * v, v * 19]); } shape([...p, ...q], '#4a0a1c'); line(p, 2, '#ff6d8c'); c.restore(); } },
      fx(t) { for (const [i, y] of P2) if (t > w + i * gap) { const x = X(i, t); const g = c.createLinearGradient(x, 0, x - dir * 44, 0); g.addColorStop(0, css(BLOOD.main, .42)); g.addColorStop(1, css(BLOOD.main, 0)); shape([[x + dir * 12, y], [x, y - 15], [x - dir * 44, y - 4], [x - dir * 44, y + 4], [x, y + 15]], g); } } });
  },
  dark: o => hazard({ kind: 'dark', life: o.hold || 4, tick(dt, t) { G.dark = Math.max(G.dark || 0, Math.min(1, t * 4) * Math.min(1, (this.life - t) * 3)); } }),
};
// 第一次遇到某一招時，畫面下方顯示的一句話
const TIPS = {
  line: '紅線不會痛，等她收刀才會斬', wave: '小月牙跳過去，大月牙要翻面', bats: '蝠群沿直線飛，跳過去或翻面', burst: '蝙蝠往外散開，站在空隙裡', gate: '蝠牆只有一個洞，光點就是洞口', blade: '飛劍照出現的順序射過來，一直移動',
  rain: '落劍只打地板上面', thorn: '血棘只刺地板底下', dash: '她蹲低就是要衝了：跳過去或翻面', dive: '離開落點，再跳過兩邊的劍氣', iai: '亮起來的範圍都會被斬到', tide: '湖水變紅：先回地板上面', fire: '地板裂開發光：先翻到底下', scythe: '巨刃會盪到地板上，翻下去最安全', wheel: '跟在轉動的刀後面，換面躲過去', cage: '血牆往內推，別碰到', reel: '輪刃飄得很慢，會佔住一個高度', flow: '看縫隙，劍氣高的時候從下面過',
};
