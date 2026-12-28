// ==================== 格子戰場：斜著看的 3×6 塊石板 ====================
// 格子座標：X 0～2 是玩家（2 在最前面），3～5 是敵人；Y 0 在最靠近鏡頭的那一排
const CAM3 = [3.02, 5.3, -5.2], PIT = .62, PC = Math.cos(PIT), PS = Math.sin(PIT);
function proj(x, y, h = 0) { const X = x - CAM3[0], Y = h - CAM3[1], Z = y - CAM3[2], y2 = Y * PC + Z * PS, z2 = -Y * PS + Z * PC, F = Math.min(vh * 1.25, vw * .64); return [vw / 2 + F * X / z2, vh * .412 - F * y2 / z2, F / z2]; }
const quadOf = (x, y, m = 0, h = .035) => [proj(x + m, y + m, h), proj(x + 1 - m, y + m, h), proj(x + 1 - m, y + 1 - m, h), proj(x + m, y + 1 - m, h)];
const FOEAT = [4.36, 1];                                // 敵人站的地方
const UNITS = [];                                       // 三個角色在格子上的樣子
const BV = { t: 0, mv: null, keys: null, sel: -1, aim: [], tiles: [], can: [], give: [], show: 0, foeHit: 0, foeDown: 0, p: 0, dep: 0, hover: null };
let BP = [], BMV = { name: '', keys: [[0, 'idle', 0], [1, 'idle', 0]], dur: 1e9 };

function setUnits(team) { UNITS.length = 0; team.forEach((t, i) => { const ch = HEROES[t.id], A = getActor(ch); A.B.v = null; for (const q of A.ch1) q.p = null; UNITS.push({ i, ch, A, x: t.tile[1], y: t.tile[0], x0: t.tile[1], y0: t.tile[0], q: 1, pose: '', pt: 0, hit: 0, glow: 0, down: 0 }); }); }
function unitTo(i, tile) { const U = UNITS[i]; if (U.x === tile[1] && U.y === tile[0] && U.q >= 1) return; U.x0 = lerp(U.x0, U.x, U.q); U.y0 = lerp(U.y0, U.y, U.q); U.x = tile[1]; U.y = tile[0]; U.q = 0; }
function windTo(mv, late) { BV.mv = mv; BV.keys = mv ? mv.boardK || (mv.boardK = setKeysOf(FOE, mv).map(([t, n, x, h, o]) => [t, n, x * .7, h * .42, o])) : null; BV.t = late ? 1.2 : 0; BV.p = late ? 1 : 0; }
const spotOf = U => { const e = U.q * U.q * (3 - 2 * U.q), x = lerp(U.x0, U.x, e), y = lerp(U.y0, U.y, e); return [...proj(x + .5, y + .42), Math.sin(U.q * Math.PI) * .42]; };

function updateBoard(dt) {
  clock += dt; BV.t += dt; BV.p += ((BV.mv ? 1 : 0) - BV.p) * Math.min(1, dt * 3); const f = FOE; light = 0; dim += -dim * Math.min(1, dt * 9); mono = 0; bars = 0;
  const reel = BV.foeDown ? f.reel : null, keys = reel ? BV.rk || (BV.rk = [[0, reel, 8], [9, reel, 8]]) : (BV.rk = null, BV.keys || BV.ik && BV.ikf === f && BV.ik || (BV.ikf = f, BV.ik = [[0, f.idle, 0], [99, f.idle, 0]])); BMV.foe = keys; BMV.arms = BV.mv && BV.mv.arms; move = BMV; mt = BV.mv && !reel ? Math.min(loopTime(BV.mv, BV.t), 8.9) : 1; quietFoe = 0; if (f) { foeTick(dt); foeTick2(dt); } wingK += ((BV.mv && BV.mv.wing ? 1 : 0) - wingK) * Math.min(1, dt * 5); if (!FA) wingTick(dt, 0);
  for (const U of UNITS) {
    U.q = Math.min(1, U.q + dt * 3.2); U.hit *= Math.exp(-6 * dt); U.glow *= Math.exp(-2.4 * dt); const [X, Y, Z, h] = spotOf(U), k = Z * 1.5 / 128; U.X = X; U.Y = Y; U.Z = Z; U.k = k; U.lift = h * Z; const name = U.down ? 'kneel' : U.q < 1 ? U.ch.dodge : U.hit > .4 ? U.ch.hurt : BV.sel === U.i || BV.aim.includes(U.i) ? U.ch.guard : U.ch.idle, T = toVec(P[name]);
    if (U.pose !== name) { U.pose = name; U.src = [name]; U.pt = 0; } U.pt += dt; follow(U.A.B, T, dt, U.src, .62); const p = toPose(U.A.B, 1.5, U.i * 2.1), x0 = X / k, y0 = (Y - U.lift) / k; U.A.f = 1; if (isStick(U.ch)) { U.A.gk += ((/_o/.test(name) || U.down ? 0 : 1) - U.A.gk) * .1; U.A.J = stickJoints(U.A, p, x0, y0); stickTick(U.A, dt); } else { U.A.J = joints(p, x0, y0); U.A.J.o = [x0, y0]; if (dt > 0) { const keepEl = J; foxUpdate(dt, U.A.J); J = keepEl; } }
  }
  for (const q of BP) q.age += dt; BP = BP.filter(q => q.age < q.life); tickOver(dt);
}

// ---------- 石板：只在大小改變時重畫一次 ----------
const boardC = mk(); let boardKey = '';
function paintBoard() {
  const key = [vw, vh, S, px].join(); if (key === boardKey) return; boardKey = key; boardC.width = baseC.width; boardC.height = baseC.height; const g = boardC.getContext('2d'), keep = c, q = S * px; c = g; g.setTransform(q, 0, 0, q, 0, 0);
  const hz = vh * .32, W = vw * 1.16, H = W * bgC.height / bgC.width; g.drawImage(bgC, vw / 2 - W * .53, hz - H * .995, W, H); const sea = g.createLinearGradient(0, hz, 0, vh); sea.addColorStop(0, '#11303c'); sea.addColorStop(.4, '#0b2029'); sea.addColorStop(1, '#050f15'); g.fillStyle = sea; g.fillRect(0, hz, vw, vh); for (let i = 0; i < 64; i++) { const y = hz + 2 + Math.pow(i / 64, 1.7) * (vh - hz); g.fillStyle = `rgba(150,196,205,${.03 + .05 * H1(i)})`; g.fillRect((H1(i * 3.3) * 1.2 - .1) * vw, y, 20 + H1(i * 7.1) * 90, .5 + i / 60); }
  const top = proj(3, 1, 0); const sh = g.createRadialGradient(top[0], top[1] + 16, 20, top[0], top[1] + 16, vw * .5); sh.addColorStop(0, 'rgba(1,6,9,.7)'); sh.addColorStop(1, 'rgba(1,6,9,0)'); g.fillStyle = sh; g.fillRect(0, 0, vw, vh);
  shape([proj(0, 0, 0), proj(6, 0, 0), proj(6, 0, -.44), proj(0, 0, -.44)], '#13242c'); shape([proj(0, 0, -.36), proj(6, 0, -.36), proj(6, 0, -.44), proj(0, 0, -.44)], '#0a151b'); for (let x = 1; x < 6; x++) line([proj(x, 0, 0), proj(x, 0, -.44)], 1.2, '#081218');
  for (let y = 2; y >= 0; y--) for (let x = 0; x < 6; x++) { const v = H1(x * 7.3 + y * 13.1) * .05 - .02, mine = x < 3, b = mine ? [66, 93, 101] : [52, 58, 66]; shape(quadOf(x, y, 0, 0), '#0a181f'); const t = quadOf(x, y, .022); shape(t, css(b.map(n => n / 255 * (1 + v * 3)))); line([t[3], t[2]], .8, 'rgba(190,214,218,.28)'); line([t[0], t[1]], .9, 'rgba(4,12,16,.6)');
    for (let i = 0; i < 5; i++) { const a = x + .1 + H1(i * 3 + x * 11 + y) * .8, d = y + .1 + H1(i * 5 + x + y * 17) * .8; line([proj(a, d, .035), proj(a + (H1(i + x) - .5) * .3, d + (H1(i + y) - .5) * .3, .035)], .5, 'rgba(8,20,26,.35)'); }
    if (mine) { const m = .13, n = .3, w = 1.1, L1 = p => line(p.map(q => proj(...q, .036)), w, 'rgba(228,240,238,.42)'); L1([[x + m, y + n], [x + m, y + m], [x + n, y + m]]); L1([[x + 1 - n, y + m], [x + 1 - m, y + m], [x + 1 - m, y + n]]); L1([[x + m, y + 1 - n], [x + m, y + 1 - m], [x + n, y + 1 - m]]); L1([[x + 1 - n, y + 1 - m], [x + 1 - m, y + 1 - m], [x + 1 - m, y + 1 - n]]); } }
  line([proj(3, 0, .04), proj(3, 3, .04)], 2.6, '#0a181f'); c = keep;
}
const hatch = (x, y, k) => { const q = quadOf(x, y, .03); c.save(); shape(q, `rgba(200,44,52,${.42 + .14 * k})`); c.beginPath(); q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.clip(); for (let i = -3; i < 6; i++) line([proj(x + i * .3, y), proj(x + i * .3 - .6, y + 1)], 2.4, 'rgba(255,176,160,.5)'); c.restore(); line([...q, q[0]], 1.8, `rgba(255,150,130,${.7 + .3 * k})`); };
const ICON = { atk: new Path2D('M20 3 9 14l1.5 1.5L21.5 5zM7 13l4 4-1.5 1.5-4-4zM6.5 16.5 3 20l1 1 3.5-3.5z'), def: new Path2D('M12 2.5 20 5v7c0 5-3.6 8-8 9.5C7.6 20 4 17 4 12V5z'), sup: new Path2D('M12 3a1.5 1.5 0 0 1 1.5 1.7C16.5 5.5 18 8 18 11v4l2 3H4l2-3v-4c0-3 1.5-5.5 4.5-6.3A1.5 1.5 0 0 1 12 3zM9.5 19.5h5a2.5 2.5 0 0 1-5 0z') };
const icon = (k, x, y, s, col) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.fillStyle = col; c.fill(ICON[k]); c.restore(); };

function drawBoard() {
  paintBoard(); c = base; const q = S * px, b = BTL, pulse = .5 + .5 * Math.sin(clock * 5); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(boardC, 0, 0); c.setTransform(q, 0, 0, q, sx * q, sy * q);
  for (const [r, k] of BV.can) { const t = quadOf(k, r, .06), h = BV.hover && BV.hover[0] === r && BV.hover[1] === k; shape(t, `rgba(243,234,210,${h ? .42 : .12 + .08 * pulse})`); line([...t, t[0]], 1.4, 'rgba(243,234,210,.85)'); }
  for (const [r, k] of BV.tiles) hatch(k, r, pulse);
  if (!FOE) return; const list = UNITS.map(U => ({ y: U.y + (1 - U.q) * (U.y0 - U.y), d: () => drawUnit(U, pulse) })); if (BV.show) list.push({ y: FOEAT[1], d: () => drawFoeOn(pulse) }); if (BV.aim.length && BV.show) drawAim(pulse); list.sort((m, n) => n.y - m.y).forEach(m => m.d());
}
function drawAim(k) {                                   // 誰被瞄準：從敵人拉一條虛線到腳下的紅圈
  const [fx1, fy1] = proj(FOEAT[0] + .5, FOEAT[1] + .42); for (const i of BV.aim) { const U = UNITS[i]; if (!U || U.X == null) continue; c.save(); c.setLineDash([7, 6]); c.lineDashOffset = clock * 40; line([[fx1 - 26, fy1], [lerp(fx1, U.X, .5), lerp(fy1, U.Y, .5) - 4], [U.X + U.Z * .5, U.Y]], 2, 'rgba(255,120,104,.8)'); c.setLineDash([]); c.strokeStyle = '#ff7a68'; c.lineWidth = 2.4; for (let m = 0; m < 4; m++) { const a = m * TAU / 4 + clock * .9; c.beginPath(); c.ellipse(U.X, U.Y, U.Z * (.5 + .03 * k), U.Z * (.23 + .014 * k), 0, a, a + .9); c.stroke(); } c.restore(); }
}
function drawUnit(U, k) {
  if (U.X == null || !U.A.J) return; const { X, Y, Z } = U, b = BTL && BTL.team[U.i]; c.fillStyle = 'rgba(1,7,10,.62)'; c.beginPath(); c.ellipse(X, Y, Z * .36, Z * .15, 0, 0, TAU); c.fill();
  if (BV.sel === U.i || BV.give.includes(U.i)) { c.strokeStyle = BV.sel === U.i ? '#fff' : `rgba(255,190,110,${.6 + .4 * k})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, Z * .46, Z * .21, 0, 0, TAU); c.stroke(); if (BV.give.includes(U.i)) { const y = Y - Z * 1.75 - 5 * k; shape([[X - 7, y - 9], [X + 7, y - 9], [X, y]], '#ffbe6e'); } }
  if (U.glow > .05) { const g = c.createRadialGradient(X, Y - Z * .7, 2, X, Y - Z * .7, Z * 1.1); g.addColorStop(0, css(U.ch.pal.main, .5 * U.glow)); g.addColorStop(1, css(U.ch.pal.main, 0)); c.fillStyle = g; c.fillRect(X - Z * 1.2, Y - Z * 2, Z * 2.4, Z * 2.6); }
  c.save(); c.scale(U.k, U.k); lp = [1e4, 0]; SPK = .62; const J1 = U.A.J; spr(U.ch, () => drawActor(U.A), J1.o[0], J1.o[1], U.hit * .6, 0, 0, null); SPK = 1; c.restore(); if (b && b.used && !U.down) { /* 出過招：頭上打勾 */ line([[X - 5, Y - Z * 1.62], [X - 1.5, Y - Z * 1.62 + 3.5], [X + 5, Y - Z * 1.62 - 4]], 2.2, 'rgba(195,211,214,.75)'); }
  if (!b) return; const w = Z * .72, y = Y + Z * .2, hp = V1.hp[U.i] / b.max; c.fillStyle = 'rgba(3,10,14,.8)'; c.fillRect(X - w / 2 - 1, y - 1, w + 2, 5); c.fillStyle = hp > .35 ? '#cfe6d6' : '#ff8d7a'; c.fillRect(X - w / 2, y, w * hp, 3); if (V1.sh[U.i] > 0) { c.fillStyle = '#8fd0ff'; c.fillRect(X - w / 2, y - 3, w * Math.min(1, V1.sh[U.i] / 40), 2); }
  c.fillStyle = '#f3ead2'; c.beginPath(); c.arc(X - w / 2 - 6, y + 1, 6.5, 0, TAU); c.fill(); icon(b.job, X - w / 2 - 6, y + 1, 9.5, '#132029');
}
function drawFoeOn() {
  const [X, Y, Z] = proj(FOEAT[0] + .5, FOEAT[1] + .42), kf = Z * 2.05 / (FOE.look ? 128 * FOE.look.sz : 140), [bx, by] = [ex + bX + foe.x, gy + bY]; c.fillStyle = 'rgba(1,7,10,.62)'; c.beginPath(); c.ellipse(X + (bx - ex) * kf, Y, Z * .52, Z * .2, 0, 0, TAU); c.fill(); c.save(); c.translate(X - ex * kf, Y - gy * kf); c.scale(kf, kf); lp = [-1e4, 0];
  if (wingK > .03) drawWings(bx + 4, by - 88, wingK, .62, 0); SPK = .85; foeSprite(); SPK = 1; c.restore();
}
// 發光的東西：蓄力、線、光圈
function drawBoardFx() {
  c = fx; const q = S * px; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, fxC.width, fxC.height); c.setTransform(q, 0, 0, q, sx * q, sy * q); c.globalCompositeOperation = 'lighter';
  if (FOE && BV.show && BV.mv && FOE) { const [X, Y, Z] = proj(FOEAT[0] + .5, FOEAT[1] + .42), kf = Z * 2.05 / (FOE.look ? 128 * FOE.look.sz : 140); c.save(); c.translate(X - ex * kf, Y - gy * kf); c.scale(kf, kf); windProps(FOE, BV.mv, ex + bX, gy + bY, BV.p, clock, FA); c.restore(); }
  for (const U of UNITS) if (U.X != null && V1.sh[U.i] > 0 && !U.down) { const r = U.Z * .8, y = U.Y - U.Z * .66 - U.lift, g = c.createRadialGradient(U.X, y, r * .6, U.X, y, r); g.addColorStop(0, 'rgba(90,170,230,0)'); g.addColorStop(1, 'rgba(110,190,240,.3)'); c.fillStyle = g; c.beginPath(); c.arc(U.X, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(180,225,255,.45)'; c.lineWidth = 1; c.stroke(); }
  for (const p of BP) p.draw(p, p.age / p.life); c.globalCompositeOperation = 'source-over';
}
const bRing = (X, Y, r, pal, life = .6) => BP.push({ age: 0, life, draw(q, k) { const e = 1 - Math.pow(1 - k, 3); c.strokeStyle = css(pal.core, 1 - k); c.lineWidth = 2.6 * (1 - k) + .4; c.beginPath(); c.ellipse(X, Y, r * e, r * e * .46, 0, 0, TAU); c.stroke(); } });
const bMotes = (X, Y, n, pal, w = 18) => { for (let i = 0; i < n; i++) { const x = X + rand(-w, w), y = Y - rand(0, 20), v = rand(30, 80), d = rand(0, .25); BP.push({ age: -d, life: rand(.5, 1), draw(q, k) { if (q.age < 0) return; dot(x + Math.sin(q.age * 6 + i) * 2, y - v * q.age, 1.5 * (1 - k) + .3, css(pal.core, 1 - k)); } }); } };
const heroXY = i => { const U = UNITS[i]; return [U.X, U.Y - U.Z * .8]; }, foeXY = () => { const [X, Y, Z] = proj(FOEAT[0] + .5, FOEAT[1] + .42); return [X, Y - Z * 1.3]; };

// ---------- 點到哪裡 ----------
function pickAt(x, y) {                                 // 回傳 {hero} 或 {tile} 或 {foe}
  let best = null, bd = 1e9; for (const U of UNITS) { if (U.X == null) continue; const dx = Math.abs(x - U.X), dy = U.Y + 8 - y; if (dx < U.Z * .42 && dy > 0 && dy < U.Z * 1.75) { const d = dx + (3 - U.y) * -2; if (d < bd) { bd = d; best = U.i; } } }
  const inQ = p => { let r = false; for (let i = 0, j = 3; i < 4; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; }; let tile = null; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) if (inQ(quadOf(k, r))) tile = [r, k]; const [fx1, fy1] = foeXY(); return { hero: best, tile, foe: Math.abs(x - fx1) < 46 && Math.abs(y - fy1) < 62 };
}
