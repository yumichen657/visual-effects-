// ==================== 緋翼劍姬：四招 ====================
// 她只有四招，每一招的前搖都不一樣，看她的姿勢就知道等一下要怎麼躲：
//
//   名稱    她的姿勢                  畫面上的預告                        怎麼躲
//   moon    月牙：刀往後舉，上身後仰   一彎光慢慢變粗，光多高月牙就多高    跳過去；跟畫面一樣高的要換面
//   rush    衝刺：趴低，刀拖在地上     整條路鋪滿一條實心帶                離開那條帶子（換一層）
//   near    近身砍：站到你旁邊舉刀     你剛剛站的地方立起一道細弧          離開原地
//   cut     線：收刀入鞘，站著不動     細線一條一條畫好，收刀那一下才斬    站到線和線中間
//
// 三條規則：① 一個姿勢只代表一招　② 每個攻擊都看得到是誰出的，她在忙的時候，黑色分身會自動來出，姿勢一樣
//           ③ 沒出招的時候她只是安靜地站著或飄著，所以她一動就是要出招
//
// ===== 設定（都可以不寫）=====
//   moon { from:'R'|'L', side:1 上面|-1 底下|'me'|'other', size:'s' 跳過|'m' 兩段跳|'l' 要換面, high 離地多高, n 幾道, gap 隔幾秒, speed, warn }
//        { sky: 1, from, n, gap }　她飛到空中，每一道都對準玩家斜著劈下來
//   rush { from, lane:'low' 地板上|'air' 空中|'under' 地板底下|'me' 玩家那一面, warn }
//        { dive: 1, from }　從空中的角落斜著衝下來，穿過地板
//   near { n 幾刀, gap 隔幾秒, warn, ahead: 1 砍在你正要跑過去的地方 }
//   cut  { L: [線…], warn 畫完到斬下去幾秒, every 每條隔幾秒畫, at: 'R'|'L'|[x, 離地多高] 她停在哪 }　線＝數字（直線的 x，0～590）或 { x, tilt 歪多少, d: 1|-1 斜線, h: 1 橫線, side, high }
//        { web: [x, 離地多高], n 幾條, turn 轉多少 }　從一點拉到整個畫面；dark: 1 斬之前天色先全黑
//   同一波寫兩招：先寫的她本人出，後寫的如果她還在忙，就自動換黑色分身出
//
// ===== 一波一題 =====
//   beats(隔幾秒, 第一波, 第二波, …)　每一波＝[[招式, 設定, 晚幾秒], …]，前一波結束才會開始下一波；中間插一個數字＝只改下一波的間隔（負的＝還沒結束就接上）

// ---------- 四個專屬姿勢 ----------
Object.assign(P, {
  moonup:  { hip: [-9, -50],  lean: -.3, ff: [30, 0], bf: [-26, 0], fh: [-35, -8],  bh: [33, -12], b: -2.72 },      // 刀往後舉，上身後仰
  rushlow: { hip: [-8, -25],  lean: 1.02, ff: [36, 0], bf: [-46, 0], fh: [-31, 6], bh: [24, 32],  b: 2.92 },         // 趴低，刀拖在後面
  aloft:   { hip: [0, -61],   lean: -.08, ff: [17, 0], bf: [-17, -3], fh: [2, -39], bh: [-6, -37], b: -1.6 },        // 刀直直舉過頭
  still:   { hip: [0, -57],   lean: .06, ff: [6, -1],  bf: [-6, 0],  fh: [5, 20],   bh: [-8, 23],  b: 2.55 },        // 刀在鞘裡，站直不動
});
Object.assign(CLIPS, {
  moonSet: [[0, 'hover', 0], [.13, 'moonup', -10, 3], [9, 'moonup', -20, 5]],
  moonCut: [[0, 'moonup', -14, 4], [.05, 'moonup', -18, 5], [.1, 'cross', 24, 2], [.17, 'crossF', 30], [.36, 'crossF', 24], [.6, 'hover', 0]],
  rushSet: [[0, 'crouch', 0], [.11, 'rushlow', -14], [9, 'rushlow', -34]],
  rushGo:  [[0, 'cross', 0], [9, 'cross', 0]],
  nearSet: [[0, 'hover', 0], [.1, 'aloft', -4, 8], [9, 'aloft', -8, 14]],
  nearCut: [[0, 'aloft', -8, 12], [.05, 'aloft', -10, 14], [.1, 'strike', 14, 0], [.17, 'follow', 20], [.34, 'follow', 18], [.55, 'hover', 0]],
  cutSet:  [[0, 'bidle', 0], [.14, 'still', 0], [9, 'still', 0]],
  cutGo:   [[0, 'still', 0], [.05, 'still', 0], [.1, 'noto', 5], [.42, 'noto', 5], [.7, 'bidle', 0]],
});

// ---------- 誰來出招：她本人，或黑色分身 ----------
const SHOWN = { body: null };                          // 她本人現在被哪一招用著
function actor(o) {
  const real = !G.busy && !(SHOWN.body && SHOWN.body.on && SHOWN.body.run === run), a = { real, run, on: 1, x: 0, y: 0, f: 1, u: 1, tx: 0, ty: 0, clip: null, ct: 0, vis: 0, out: 0, B: real ? null : newBody() }; if (real) SHOWN.body = a;
  a.go = (x, y, u, f) => {                             // 換到那裡。近的滑過去，遠的化成蝙蝠
    const px0 = real ? ex + G.bx : a.x, py0 = real ? gy + G.by : a.y, far = Math.hypot(x - px0, y - py0) > 150 || (real ? G.bu : a.u) !== u; Object.assign(a, { tx: x, ty: y, f, u });
    if (!real) { if (far || !a.vis) { a.x = x; a.y = y; a.vis = 0; a.B.v = null; } return; } G.busy = 1; G.goal = null; G.rot = 0; G.bsmear = 0; G.hop = 0; BM.vx = BM.vy = 0;
    if (far) { scatter(14, 0, -20); Object.assign(G, { bx: x - ex, by: y - gy, bf: f, bu: u, blink: .1 }); BOSS.at = {}; } else if (G.bf !== f) { G.bf = f; turnBody(BB); }
  };
  a.do = (n, smear = 0) => { if (real) { G.clip = CLIPS[n]; G.ct = 0; G.bpose = n; G.bsmear = smear; } else { a.clip = CLIPS[n]; a.ct = 0; } };
  a.at = (x, y) => { a.x = a.tx = x; a.y = a.ty = y; if (real) { G.bx = x - ex; G.by = y - gy; } };
  a.lean = r => { a.rot = r; if (real) G.rot = r; };
  a.tick = dt => {
    if (real) { if (!a.on) return; const e = 1 - Math.exp(-17 * dt); G.bx += (a.tx - ex - G.bx) * e; G.by += (a.ty - gy - G.by) * e; return; }
    a.vis = clamp(a.vis + dt * (a.on ? 9 : -7), 0, 1); const e = 1 - Math.exp(-17 * dt); a.x += (a.tx - a.x) * e; a.y += (a.ty - a.y) * e; if (!a.clip) return; a.ct += dt; const T = poseAt(a.clip, a.ct + LEAD); T[12] += a.rot || 0; follow(a.B, T, dt, a.clip); [a.ox, a.oy] = rootAt(a.clip, a.ct);
  };
  a.free = (home1) => {                                // 演完了：本人安靜地待著，分身散掉
    if (!a.on) return; a.on = 0; if (!real) return; if (SHOWN.body === a) SHOWN.body = null; G.busy = 0; G.bsmear = 0; G.rot = 0; if (home1) { a.go(...home1); G.busy = 0; } if (a.u > 0) G.goal = [a.tx - ex, a.ty - gy];
  };
  return a;
}
function drawActor(a) {                                // 分身：全黑的人影，邊緣一圈細細的亮邊
  if (a.real || a.vis < .05 || !a.B.v) return; const j = bossJoints(toPose(a.B, 1.5, 2.1)), x = a.x - (a.ox || 0) * a.f, y = a.y - (a.oy || 0) * a.u, X = x + 16 * a.f, Y = a.u > 0 ? y : y + 150;
  sprite(() => drawBossAt(j, x, y, a.f, a.u), X, Y, 0, 0, .001, '#ff6d86'); c.globalAlpha = a.vis * .95; for (const [p, q] of [[2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]]) c.drawImage(mC, X - 150 + p, Y - 200 + q, 280, 250);
  mc.fillStyle = '#0d0307'; mc.globalCompositeOperation = 'source-in'; mc.fillRect(0, 0, mC.width, mC.height); c.globalAlpha = a.vis; c.drawImage(mC, X - 150, Y - 200, 280, 250); c.globalAlpha = 1;
}
// 一次出招：演員 ＋ 時間點。end：從第幾秒開始就可以換別人了；play：{ 秒數: 做什麼 }
function scene(o, end, play, more) {
  const a = actor(o), keys = Object.keys(play).map(Number).sort((p, q) => p - q); let i = 0;
  const h = hazard({ kind: 'actor', life: end + .16, shape: null, wait: 1, a, tick(dt, t) { while (i < keys.length && t >= keys[i]) play[keys[i++]](a); if (more) more(a, t, dt); a.tick(dt); if (t >= end) { this.wait = 0; a.free(); } }, draw() { drawActor(a); } }); return h;
}

// ---------- 畫法：一絲一絲的刀痕。前緣最亮、往後越來越暗，沒有光暈 ----------
const INK = '#0b0205', RED = '#e3123a', HOT = '#fff1ee';
// 沿著一條曲線畫很多絲。at(u, r)：u＝-1～1 沿著刀走的路，r＝0 前緣～1 後面
function threads(g, H1, at, n, tone, thick = 1) {
  for (let i = 0; i < n; i++) {
    const r = Math.pow(H1(i * 3.3), .8), mid = (H1(i * 7.1) * 2 - 1) * .5, half = (.35 + .65 * H1(i * 5.7)) * (1 - Math.abs(mid) * .5), a = Math.max(-.99, mid - half), b = Math.min(.99, mid + half), w = (1.4 + 4.6 * H1(i * 1.9)) * thick, L = [], R = [];
    for (let k = 0; k <= 26; k++) { const u1 = lerp(a, b, k / 26), p = at(u1, r), q = at(Math.min(1, u1 + .01), r), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = w * Math.pow(Math.sin(Math.PI * k / 26), .8) * Math.pow(1 - u1 * u1 * .9, .4), nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d; L.push([p[0] + nx * m, p[1] + ny * m]); R.unshift([p[0] - nx * m, p[1] - ny * m]); }
    g.fillStyle = tone(r, H1(i * 9.7)); g.beginPath(); [...L, ...R].forEach((q, k) => k ? g.lineTo(...q) : g.moveTo(...q)); g.fill();
  }
}
const wisp = (g, x, y, L, t, dy, col) => { const m = g.createLinearGradient(x, 0, x + L, 0); m.addColorStop(0, col); m.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = m; g.beginPath(); g.moveTo(x, y - t); g.quadraticCurveTo(x + L * .5, y - t * .5 + dy * .3, x + L, y + dy); g.quadraticCurveTo(x + L * .5, y + t * .6 + dy * .3, x, y + t); g.fill(); };
const tone4 = (r, k) => r < .16 ? '#ffd9d9' : r < .36 ? k > .4 ? '#ff5a72' : '#ff8d98' : r < .7 ? k > .6 ? '#b30d2e' : '#dd1238' : k > .5 ? '#7c0820' : '#1d0209';
const CRES = FRAMES.map(sd => paint(340, 320, g => { const H1 = n => noise1(n + sd);           // 月牙，尖端朝左
  const X = u1 => 14 + 138 * Math.pow(Math.abs(u1), 1.9), T = u1 => 66 * Math.pow(Math.max(0, 1 - u1 * u1), .75), at = (u1, r) => [X(u1) + r * T(u1), 160 + u1 * 150], edge = (off, w, col) => { const a = [], b = []; for (let i = 0; i <= 40; i++) { const u1 = i / 20 - 1, m = w * Math.pow(Math.max(0, 1 - u1 * u1), .6); a.push([X(u1) + off, 160 + u1 * 151]); b.unshift([X(u1) + off + m, 160 + u1 * 151]); } g.fillStyle = col; g.beginPath(); [...a, ...b].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  for (let i = 0; i < 46; i++) { const u1 = H1(i * 3.1) * 1.76 - .88, k = 1 - u1 * u1 * .7, r = H1(i * 5.3); wisp(g, X(u1) + T(u1) * .6, 160 + u1 * 150, (50 + 130 * H1(i * 7.7)) * k, 2 + 6 * H1(i * 1.9), -u1 * 16, r > .6 ? 'rgba(226,24,62,.85)' : r > .3 ? 'rgba(140,8,36,.9)' : 'rgba(29,2,9,.9)'); }
  edge(-6, 20, INK); edge(0, 52, '#8e0a28'); threads(g, H1, at, 60, tone4); edge(-1, 9, '#ff97a1'); edge(0, 5, HOT);
}));
const BOW = FRAMES.map(sd => paint(260, 720, g => { const H1 = n => noise1(n + sd);            // 近身砍的刀光：直直一大彎，刃口朝左
  const X = u1 => 40 + 62 * u1 * u1, T = u1 => 78 * Math.pow(Math.max(0, 1 - u1 * u1), .6), at = (u1, r) => [X(u1) + r * T(u1), 360 + u1 * 350], edge = (off, w, col) => { const a = [], b = []; for (let i = 0; i <= 50; i++) { const u1 = i / 25 - 1, m = w * Math.pow(Math.max(0, 1 - u1 * u1), .6); a.push([X(u1) + off, 360 + u1 * 352]); b.unshift([X(u1) + off + m, 360 + u1 * 352]); } g.fillStyle = col; g.beginPath(); [...a, ...b].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  for (let i = 0; i < 40; i++) { const u1 = H1(i * 3.1) * 1.8 - .9; wisp(g, X(u1) + T(u1) * .7, 360 + u1 * 350, (30 + 90 * H1(i * 7.7)) * (1 - u1 * u1 * .6), 3 + 8 * H1(i * 1.9), 26 + 40 * H1(i * 4.1), H1(i * 5.3) > .5 ? 'rgba(200,16,52,.8)' : 'rgba(29,2,9,.85)'); }
  edge(-6, 24, INK); edge(0, 50, '#8e0a28'); threads(g, H1, at, 74, tone4, 1.25); edge(-1, 12, '#ff97a1'); edge(0, 7, HOT);
}));
const drawCres = (x, y, ang, H, a = 1, long = 1) => stamp(CRES[frameNow(x * .013)], x, y, ang, H * 1.065 * long, H, a, .041, .5);
const rim = (P2, w, a) => { const p = [], q = []; for (let i = 0; i <= 18; i++) { const v = i / 9 - 1, [x, y] = P2(v), m = w * Math.pow(1 - v * v, .5) + .2; p.push([x + m, y]); q.unshift([x - m, y]); } shape([...p, ...q], `rgba(255,190,186,${a})`); };      // 刃口那一條細細的亮光（畫在發光層，所以很白）
const moonRim = (x, y, ang, H, long) => { const C = Math.cos(ang), Z = Math.sin(ang); return v => { const a = -H * .432 * long * Math.pow(Math.abs(v), 1.9) - H * .012, b = v * H * .47; return [x + C * a - Z * b, y + Z * a + C * b]; }; };
function slash(P2, q, fat) {                           // 線斬下去的那一刀。P2：-1 → 1 沿著刀走的路；q：0 → 1
  const hd = -1 + 2 * (1 - Math.pow(1 - Math.min(1, q * 2.6), 2)), tl = -1 + 2 * Math.pow(clamp((q - .25) / .75, 0, 1), 1.5); if (hd - tl < .02) return; const n = 22, k = 1 - q, z = P2(0), r0 = P2(.02), d = Math.hypot(r0[0] - z[0], r0[1] - z[1]) || 1, nx = -(r0[1] - z[1]) / d, ny = (r0[0] - z[0]) / d;
  for (const [w, col, off] of [[fat, INK, .1], [fat * .62, '#a50c2c', .16], [fat * .34, RED, -.1], [fat * .14, HOT, 0]]) { const a = [], b = []; for (let i = 0; i <= n; i++) { const v = i / n, p = P2(lerp(tl, hd, v)), W = w * k * Math.pow(Math.sin(Math.PI * clamp(.02 + v * .96, 0, 1)), .6) * (col === RED ? 1 + .4 * (H1(i * 3.3) - .5) : 1), o1 = off * fat * k; a.push([p[0] + nx * (W + o1), p[1] + ny * (W + o1)]); b.unshift([p[0] - nx * (W - o1), p[1] - ny * (W - o1)]); } shape([...a, ...b], col); }
}

// ---------- 月牙 ----------
function moonOne(x0, y0, ang, H, speed, warn, far, foot, onGo) {
  const h = moonShot(x0, y0, ang, H, speed, warn, far, { kind: 'moon' }), C = Math.cos(ang), Z = Math.sin(ang), D = t => { const q = Math.max(0, t - warn); return speed * (q - .055 * (1 - Math.exp(-q / .055))); }, life = h.life;
  h.tick = function (dt, t) { cue(this, 'go', warn, onGo); if (t > warn && foot && Math.random() < dt * 20) { const x = x0 + C * D(t); foot > 0 ? puff(x, 2, 1) : splash(x, 3, 220, 0); } };
  h.draw = t => { if (t < warn) { const q = t / warn; drawCres(x0, y0, ang, H * Math.min(1, .3 + t * 9), 1, .2 + .5 * q * q); return; } const d = D(t), k = Math.min(1, (life - t) * 8), a = t - warn; drawCres(x0 + C * d, y0 + Z * d, ang, H * (1 + .14 * Math.exp(-9 * a) * Math.cos(20 * a)), k, 1 + .3 * (1 - Math.exp(-9 * a))); };
  h.fx = t => { const q = t / warn, d = D(t), hot = q > .8 && q < 1; rim(moonRim(x0 + C * d, y0 + Z * d, ang, H * (t < warn ? Math.min(1, .3 + t * 9) : 1 + .14 * Math.exp(-9 * (t - warn)) * Math.cos(20 * (t - warn))), t < warn ? .2 + .5 * q * q : 1 + .3 * (1 - Math.exp(-9 * (t - warn)))), t < warn ? 1.6 + 5 * q * q * (hot ? 1.7 : 1) : 2.6, Math.min(1, (life - t) * 8) * .9); }; return h;
}
const MOON_H = { s: 108, m: 200, l: 430 };
ATTACKS.moon = o => {
  const from = o.from || 'R', dir = from === 'R' ? -1 : 1, w = o.warn || .7, n = o.n || 1, gap = o.gap || .5, sp = (o.speed || 560) * FAST, side = o.sky ? 1 : laneOf(o.side), H = o.sky ? o.H || 200 : side > 0 ? MOON_H[o.size || 's'] : 150, up = o.high || 0, ex0 = dir < 0 ? AR() + 72 : AL() - 72, x0 = ex0 - dir * -34, end = w + (n - 1) * gap;
  const cy = o.sky ? RY() - (o.high || 330) : laneY(side, side > 0 ? up + H / 2 + 2 : H / 2 + 2), foot = o.sky ? cy + 60 : side < 0 ? laneY(-1, 0) : H > 150 || up ? cy + 62 : RY(), play = { 0: a => { a.go(ex0, foot, side, -dir); a.do('moonSet'); } };
  for (let i = 0; i < n; i++) {
    const T = w + i * gap, lw = i ? Math.min(gap * .8, .42) : w, sky = {}; play[T - STRIKE] = a => a.do('moonCut'); if (i < n - 1 && gap > .3) play[T + .16] = a => a.do('moonSet');
    const shoot = () => { const ang = o.sky ? Math.atan2(laneY(player.side, 46) - cy, player.x + (o.lead || 0) * player.vx * .3 - x0) : dir < 0 ? Math.PI : 0; moonOne(x0, cy, ang, H, sp, lw, o.sky ? 1250 : ROOM + 190, o.sky || up || H > 150 ? 0 : side, () => { punch(Math.cos(ang) * (H > 190 ? 7 : 4), Math.sin(ang) * 5); puff(x0, side > 0 ? 5 : 0, 1); }); };
    i ? play[T - lw] = shoot : shoot();
  }
  scene(o, end + .14, play);
};

// ---------- 衝刺 ----------
ATTACKS.rush = o => {
  const from = o.from || 'R', dir = from === 'R' ? -1 : 1, w = o.warn || .7, sp = (o.speed || 1750) * FAST, lane = o.lane === 'me' ? player.side > 0 ? 'low' : 'under' : o.lane || 'low', side = lane === 'under' ? -1 : 1, up = lane === 'air' ? 118 : 0, x0 = dir < 0 ? AR() + 72 : AL() - 72;
  const high = o.high || 345, y0 = o.dive ? RY() - high - 50 : laneY(side, up + 58), ang = o.dive ? Math.atan2(laneY(player.side, 50) - y0, player.x - x0) : dir < 0 ? Math.PI : 0, C = Math.cos(ang), Z = Math.sin(ang), D = o.dive ? 1150 : ROOM + 144, end = w + D / sp, X = t => sp * clamp(t - w, 0, D / sp), HW = 46, tilt = o.dive ? Math.atan2(Z, Math.abs(C)) : 0, N = (d, s) => [x0 + C * d - Z * s, y0 + Z * d + C * s], fy = o.dive ? 50 : side > 0 ? 58 : -58;
  const sc = scene(o, end + .02, { 0: a => { a.go(x0, y0 + fy, side, -dir); a.do('rushSet'); }, [w]: a => { a.do('rushGo', a.real ? 1 : 0); punch(C * 10, Z * 8); if (!o.dive && !up) puff(x0, 14, side); }, [end]: a => {
    if (o.dive) { if (a.real) { splash(x0 + C * D, 30, 420, 0); a.free([from === 'R' ? AL() - 72 : AR() + 72, RY() - 190, 1, dir]); G.clip = null; G.bpose = 'hover'; } else a.vis = 0; }
    else { a.f = dir; if (a.real) { G.bf = dir; G.bsmear = 0; } a.do('skid'); puff(x0 + dir * D, 12, side); } } }, (a, t) => { if (t < w) a.lean(tilt * .7 * ss(0, w, t)); else if (t < end) { a.lean(tilt); a.at(x0 + C * X(t), y0 + Z * X(t) + fy); } else a.lean(0); });
  hazard({ kind: 'rush', life: end + .2, seen: () => [[x0, y0, x0 + C * D, y0 + Z * D, HW]], shape: t => t < w || t > end ? null : [[x0 + C * (X(t) - 45), y0 + Z * (X(t) - 45), x0 + C * (X(t) + 30), y0 + Z * (X(t) + 30), 43]],
    tick(dt, t) { if (t > w && t < end) { const x = x0 + C * X(t), y = y0 + Z * X(t); inRed(() => sparks(x, y, 2, 380, ang + Math.PI, .4)); if (!o.dive && !up) puff(x, 2, side); if (o.dive) cue(this, 'fl', w + (RY() - y0) / Z / sp, () => { const X1 = x0 + C * (RY() - y0) / Z; puff(X1, 22, 1); puff(X1, 18, -1); scars.push({ x: X1, a: ang, t: 0 }); punch(0, 8); }); } },
    back(t) {
      if (t < w) {                       // 整條路鋪滿：實心、黑邊。快要衝的時候閃白
        const k = t / w, e = Math.min(1, t * 9) * (D + 700), hot = w - t < .1, b0 = -30; c.save(); if (Z > 0) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); } shape([N(b0, -HW - 4), N(e, -HW - 4), N(e, HW + 4), N(b0, HW + 4)], 'rgba(11,2,5,.8)'); shape([N(b0, -HW), N(e, -HW), N(e, HW), N(b0, HW)], hot ? 'rgba(255,196,196,.92)' : `rgba(${Math.round(150 + 60 * k)},14,44,${.62 + .2 * k})`); c.restore(); } },
    draw(t) { if (t < w) return; const d = X(t), k = t > end ? 1 - (t - end) / .2 : 1, [x, y] = N(d + 74, 0); c.save(); if (Z > 0) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); } drawSpear(x, y, ang, Math.min(640, d + 150), 158, k); c.restore(); },
    fx(t) { if (t < w || t > end) return; const d = X(t), L = Math.min(420, d); shape([N(d + 74, 0), N(d - L * .2, -3.4), N(d - L, 0), N(d - L * .2, 3.4)], 'rgba(255,150,150,.85)'); } }); return sc;
};

// ---------- 近身砍 ----------
ATTACKS.near = o => {
  const n = o.n || 1, gap = o.gap || .55, w = o.warn || .6, play = {}; let s0 = Math.random() < .5 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const T0 = i ? w + (i - 1) * gap + .05 : 0, W = i ? gap - .05 : w; let bs = 1;      // 砍完一刀才鎖定下一個位置
    play[T0] = a => {
      const cx = clamp(player.x + (o.ahead ? Math.sign(player.vx) * 125 : 0), AL(), AR()), side = player.side, up = side > 0 && player.h > 120 ? 90 : 0; bs = cx > AR() - 150 ? -1 : cx < AL() + 150 ? 1 : s0; s0 = -s0; const f = bs; a.go(cx + bs * 104, laneY(side, up), side, f); a.do('nearSet');
      const top = RY() - 330, bot = gy - 6, P2 = v => [cx - bs * 34 * (1 - v * v) + bs * 17, lerp(top, bot, (v + 1) / 2)], seg = [[...P2(-1), ...P2(0), 34], [...P2(0), ...P2(1), 34]];
      hazard({ kind: 'near', life: W + .26, seen: () => seg, shape: t => t >= W && t < W + .1 ? seg : null,
        tick(dt, t) { cue(this, 'cut', W, () => { punch(-bs * 6, 5); inRed(() => sparks(cx, laneY(side, 50), 16, 560, Math.PI / 2, .6)); scars.push({ x: cx, a: Math.PI / 2, t: 0 }); puff(cx, 7, 1); puff(cx, 5, -1); splash(cx, 12, 320, 0); }); },
        draw(t) {
          if (t >= W) {                                // 刀從上往下刷：刀頭先到底，刀尾再追上來
            const q = clamp((t - W) / .26, 0, 1), HT = bot - top, y1 = top + HT * (1 - Math.pow(1 - Math.min(1, q * 3), 2)) + 8, y2 = top - 8 + HT * Math.pow(clamp((q - .3) / .7, 0, 1), 1.4), ww = 188 * (1 - q * .45); c.save(); c.beginPath(); c.rect(cx - 400, y2, 800, Math.max(0, y1 - y2)); c.clip(); c.translate(cx - bs * 30, 0); c.scale(bs, 1); c.globalAlpha = Math.min(1, (1 - q) * 3); c.drawImage(BOW[frameNow()], -ww * .2, top - 6, ww, HT + 12); c.restore(); return; }
          const g = Math.min(1, t * 11), k = t / W, hot = W - t < .12, m = 2.2 + 2.2 * k, arc = (w1, col) => { const a = [], b = []; for (let j = 0; j <= 18; j++) { const v = -1 + 2 * g * j / 18, p = P2(v), q = w1 * Math.pow(1 - v * v, .5) + .4; a.push([p[0] + q, p[1]]); b.unshift([p[0] - q, p[1]]); } shape([...a, ...b], col); }; arc(m + 2.6, INK); arc(m, hot ? HOT : RED); },
        fx(t) { if (t < W) { const g = Math.min(1, t * 11); rim(v => P2(-1 + (v + 1) * g), 1.3 + 1.6 * t / W, .9); } else { const q = (t - W) / .26; if (q < .45) rim(P2, 5 * (1 - q * 2.2), .95); } } });
    };
    play[T0 + W - STRIKE] = a => a.do('nearCut');
  }
  scene(o, w + (n - 1) * gap + .16, play);
};

// ---------- 線 ----------
ATTACKS.cut = o => {
  const y1 = RY() - 60, V = [], every = o.every == null ? .05 : o.every; let L = o.L || [];
  if (o.web) { const n = o.n || 6, x = AL() + o.web[0] * WIDE(), y = RY() - o.web[1]; for (let i = 0; i < n; i++) V.push({ x, y, a: (o.turn || 0) + (i + .5) * Math.PI / n, L: 1500 }); }
  for (const q of L) { const l = typeof q === 'number' ? { x: q } : q; V.push(l.h ? { x: midX(), y: laneY(laneOf(l.side), l.high || 48), a: l.tilt || .008, L: 1500 } : l.d ? { x: aimX(l), y: RY() + TH / 2, a: l.d * 1.02, L: 1300 } : { x: aimX(l), y: y1, a: Math.PI / 2 + (l.tilt || 0), L: 1000 }); }
  const w = o.warn || .7, T = (V.length - 1) * every + w, near1 = player.x > midX() ? 'L' : 'R', [px1, ph] = Array.isArray(o.at) ? [AL() + o.at[0] * WIDE(), o.at[1]] : [(o.at || near1) === 'R' ? AR() + 60 : AL() - 60, 215];
  if (o.dark) hazard({ kind: 'dark', life: T + .1, shape: null, tick(dt, t) { G.dark = Math.max(G.dark || 0, Math.min(1, t * 5) * Math.min(1, (this.life - t) * 6)); } });
  scene(o, T + .2, { 0: a => { a.go(px1, RY() - ph, 1, player.x < px1 ? 1 : -1); a.do('cutSet'); }, [T - STRIKE]: a => a.do('cutGo'), [T]: a => { const [x, y] = [a.tx + a.f * -6, a.ty - 62]; redSteel(x, y, 70, .5, 5); punch(0, 5); } });
  V.forEach((q, i) => {
    const X = Math.cos(q.a) * q.L, Y = Math.sin(q.a) * q.L, seg = [[q.x - X, q.y - Y, q.x + X, q.y + Y, 9]], wt = T - i * every, vert = Math.abs(Math.sin(q.a)) > .5, R = i % 2 ? 1 : -1, P2 = v => [q.x + X * v * R, q.y + Y * v * R], nx = -Y / q.L, ny = X / q.L, make = () => hazard({ kind: 'cut', life: wt + .24, seen: () => seg, shape: t => t >= wt && t < wt + .1 ? seg : null,
      tick(dt, t) { cue(this, 'cut', wt, () => { const s = vert ? (RY() - 60 - q.y) / Y : 0, x = q.x + X * s, y = q.y + Y * s; inRed(() => sparks(x, y, 6, 520, q.a, .4)); if (vert) { const rx = q.x + (RY() - q.y) / Y * X; scars.push({ x: rx, a: q.a, t: 0 }); puff(rx, 5, 1); splash(q.x + (gy - q.y) / Y * X, 6, 300, 0); } }); },
      draw(t) { c.save(); c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3002); c.clip(); if (t >= wt) slash(v => P2(v * .66), (t - wt) / .24, 26); else { const g = -1 + 2 * Math.min(1, t / .09), hot = wt - t < .16, l = [P2(-1), P2(g)]; line(l, hot ? 19 : 12, INK); line(l, hot ? 13 : 6.6, hot ? '#ff8f9c' : RED); line(l, hot ? 6.5 : 2.4, HOT); } c.restore(); },
      fx(t) { if (t < wt) line([P2(-1), P2(-1 + 2 * Math.min(1, t / .09))], wt - t < .16 ? 3.4 : 1.6, 'rgba(255,140,140,.8)'); else if (t < wt + .1) line([P2(-.66), P2(.66)], 5 * (1 - (t - wt) / .1), 'rgba(255,170,170,.9)'); } });
    i ? hazard({ kind: 'pen', life: i * every + .02, shape: null, wait: 1, tick(dt, t) { if (!this.z && t >= i * every) { this.z = 1; make(); } } }) : make();
  });
};

// ---------- 一波一題：自動算好每一波什麼時候開始 ----------
const LONG = {
  moon: o => (o.warn || .7) + ((o.n || 1) - 1) * (o.gap || .5) + (o.sky ? .8 : ROOM / ((o.speed || 560) * FAST)),
  rush: o => (o.warn || .7) + (o.dive ? .5 : (ROOM + 144) / ((o.speed || 1750) * FAST)) + .1,
  near: o => (o.warn || .6) + ((o.n || 1) - 1) * (o.gap || .55) + .2,
  cut: o => (o.warn || .7) + ((o.web ? o.n || 6 : 0) + (o.L || []).length - 1) * (o.every == null ? .05 : o.every) + .22,
};
function beats(gap, ...W) {
  const S1 = []; let t = 0, g = 0; for (const w of W) { if (typeof w === 'number') { g = w; continue; } t = Math.max(0, t + g); let e = 0; for (const [name, o = {}, d = 0] of w) { S1.push([+(t + d).toFixed(3), name, o]); e = Math.max(e, d + LONG[name](o)); } t += e; g = gap; } return S1;
}
const cols = (x, step, n, o = {}) => Array.from({ length: n }, (_, i) => ({ x: x + i * step, ...o }));      // 一排一樣的線：從 x 開始，每隔 step 一條，共 n 條
