// ==================== 暴走：她的血條歸零之後 ====================
// 流程：最後一條血被打光 → 她散成蝙蝠 → 紅月升起，蝙蝠在空中聚回來 → 張開血翼 → 連續撲殺（板子在 boards-rage.js）
//       → 血條變成一條燒著的火，燒完就沒力氣了 → 自動衝上去最後一擊
const raging = () => !['end', 'win', 'menu', 'art'].includes(G.st) && (!!G.rage || !!G.prac && G.prac.bar === boardsOf(G.mode).length);                  // 現在是不是暴走中（練習也算）
const RG = { shots: [], eye: [], next: 0, pi: 0, pool: Array.from({ length: 5 }, mk) };             // 殘影（每張只畫一次，之後重複貼）、眼睛拖出的紅光
const RAGE_IN = 2.75;                                   // 變身幾秒後開打

function startRage(again) {
  if (!again) G.storm = 0;                             // again：死掉後直接從這裡重來
  clean(); if (again) { placeAll(); player.hp = player.max; panel(null); } else { player.hp = Math.min(player.max, player.hp + TUNE.heal + 1); player.pose = toPose(PB); splash(hx + meX, 30, 420, 0); }
  Object.assign(G, { rage: 1, left: G.storm ? 0 : MODES[G.mode].rage, burn: 0, bx: MX() + 150 - ex, by: -RH - 150, bf: 1, bu: 1, goal: null, busy: 0, rot: 0, clip: null, blink: 0, back: again ? null : [hx + meX, gy] }); foe.hp = 0; foe.gone = 1; foe.vis = 0; tip(''); go('rage');
}
function rageTick(dt) {
  const p = player, t = G.t, [x, y] = [MX() + 150, RY() - 150];
  if (G.back) {                                         // 主角從湖面翻回橋上
    const q = clamp(t / .45, 0, 1); p.abs = [lerp(G.back[0], MX() - 90, q), lerp(gy, RY(), q) - Math.sin(q * Math.PI) * 60]; poseTo({ ...P[q < .25 ? 'leap' : q < .8 ? 'ball' : 'drop'], rot: -TAU * ss(.1, .85, q) }, dt, 1.2, 'rage'); p.face = 1;
    if (q >= 1) { p.x = p.abs[0]; p.abs = null; p.ang = p.h = p.air = p.vx = 0; p.side = 1; G.back = null; PB.v[12] = 0; PB.src = null; PB.qs += 3.5; puff(p.x, 14, 1); }
  }
  foe.vx = 0; G.bx = MX() + 150 - ex; G.by = -RH - 150 - 40 * ss(1.2, 2, t);
  if (t > .25 && t < 1.25 && Math.random() < dt * 110) { const a = rand(0, TAU), d = rand(420, 760); bats.push({ x0: x + Math.cos(a) * d, y0: y - 60 + Math.sin(a) * d * .5, x: x + Math.cos(a) * d, y: y, s: rand(9, 24), ph: rand(0, 9), age: 0, life: rand(.4, .75), home: () => [x + rand(-8, 8), y - 60 + rand(-14, 14)] }); }      // 四面八方的蝙蝠往一點聚
  at('a', 1.12, () => { foe.gone = 0; foe.vis = .6; foe.ink = 1; BB.v = null; G.bpose = 'curl'; act('gather'); punch(0, 4); redGlow(x, y - 50, 1.2); });
  for (const [i, s] of [[0, 1.45], [1, 1.75]]) at('h' + i, s, () => { punch(0, 5 + i * 3); redGlow(x, y - 50, 1.3); inRed(() => sparks(x, y - 20, 26, 520, -1.57, .7)); BB.qs += i ? -3 : 3; });      // 兩下心跳
  at('b', 1.98, () => { act('burst'); });
  at('c', 2.04, () => {
    snapCam(MX() + 40, RY() - 120, .62); G.burn = 1; stop = .1 * HITSTOP; quake(11); punch(0, -12); redGlow(x, y - 40, 2);  inRed(() => { for (const a of [-2.75, -.4, -1.57]) sparks(x, y - 60, 44, 1150, a, .42); }); G.banner = { t: 0, a: '血條歸零', b: '暴走' };
    for (let i = 0; i < 9; i++) { const X = AL() - 40 + i * (ROOM + 80) / 8; water(X, 100, 120 + 50 * H1(i), .9, i % 2, { col: BLOOD }); splash(X, 14, 520, 0); puff(X, 8, 1); puff(X, 6, -1); }
    for (let i = 0; i < 56; i++) { const a = rand(0, TAU), v = 90 + 900 * Math.pow(Math.random(), 1.4); bats.push({ x: x + Math.cos(a) * rand(4, 60), y: y - 50, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, s: rand(8, 22), ph: rand(0, 9), age: 0, life: rand(.5, 1.2) }); }
    if (Math.hypot(p.x - x, RY() - 48 - y) < 330 && !p.abs) p.vx = -420;
  });
  at('e', 2.3, () => { tip('撐到上面那條火燒完，才能給她最後一擊'); G.tipT = 3.4; });
  at('d', 2.1, () => { wave(x, y - 50, .03, 1.7, .13); });
  if (t > RAGE_IN) nextBoard();
}
function rageRoar() {                                  // 兩輪之間：張開翅膀怒吼，半秒後又撲過來
  G.busy = 0; bossTo(player.x < MX() - 70 ? 470 : 130, 1, 170); act('gather'); G.roar = .34;
}
function roarTick(dt) {
  if (!(G.roar > 0) || (G.roar -= dt) > 0) return; act('burst'); const [x, y] = bossPos(); BB.qs -= 5; punch(0, -9); if (!calm) quake(6); redGlow(x, y - 60, 1.7); wave(x, y - 60, .022, 1.6, .13);
  inRed(() => { for (const a of [-2.7, -.45, -1.57]) sparks(x, y - 60, 26, 900, a, .4); }); for (let i = 0; i < 7; i++) { const X = AL() + i * ROOM / 6; water(X, 80, 74 + 40 * H1(i + clock), .8, i % 2, { col: BLOOD }); splash(X, 7, 400, 0); } for (let i = 0; i < 24; i++) { const a = rand(0, TAU), v = rand(120, 700); bats.push({ x, y: y - 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, s: rand(6, 16), ph: rand(0, 9), age: 0, life: rand(.4, .9) }); }
}
// ---------- 暴走時身上一直有的東西 ----------
function rageFx(dt) {
  roarTick(dt); fallenTick(dt);
  const on1 = raging() && G.st !== 'menu', [bx, by] = bossPos(), seen1 = on1 && foe.vis > .5 && !foe.gone && !move;
  for (const s of RG.shots) s.age += dt; RG.shots = RG.shots.filter(s => s.age < .26);
  if (!on1) { RG.eye.length = RG.shots.length = 0; return; }
  if (seen1 && BJ) {
    const l = RG.last, v = l ? Math.hypot(bx - l[0], by - l[1]) / Math.max(dt, .001) : 0; RG.last = [bx, by]; if (v > 520 && v < 9000 && (RG.next -= dt) <= 0) { RG.next = .045; if (RG.shots.length > 3) RG.shots.shift(); RG.shots.push({ j: BJ, x: bx, y: by, f: bossF(), v: bossU(), age: 0, img: RG.pool[RG.pi = (RG.pi + 1) % RG.pool.length], fresh: 1 }); }      // 快速移動時留下暗紅色的殘影
    K = BOSS; const e = bossW(bossRig(BJ).head([462, 180])), E = RG.eye, q = E[E.length - 1]; if (q && Math.hypot(e[0] - q[1], e[1] - q[2]) > 260) E.length = 0; E.push([clock, ...e]); while (E.length && clock - E[0][0] > .3) E.shift();
    if (Math.random() < dt * 60) { const [x, y] = bodyPt(); inRed(() => add({ k: 'sp', x, y, vx: rand(-30, 30), vy: -rand(60, 190), g: -120, drag: .7, size: rand(1.6, 3.6), life: rand(.35, .9) })); } if (Math.random() < .4) redGlow(bx, by - 70, .55 + .2 * Math.sin(clock * 9));
  } else { RG.eye.length = 0; RG.last = null; }
  if (Math.random() < dt * 24) inRed(() => add({ k: 'sp', x: MX() + rand(-900, 800), y: gy - rand(0, 60), vx: rand(-40, 40), vy: -rand(90, 260), g: -40, drag: .35, size: rand(1.4, 3.2), life: rand(1.2, 2.6) }));      // 整個湖面都在冒火星
}
function drawShots() {
  for (const s of RG.shots) {
    const X = s.x + 16 * s.f, Y = s.v > 0 ? s.y : s.y + 150; if (s.fresh) { s.fresh = 0; const k = S * px * .6, z = s.img, keep = c; z.width = Math.ceil(280 * k); z.height = Math.ceil(250 * k); c = z.getContext('2d'); c.setTransform(k, 0, 0, k, (150 - X) * k, (200 - Y) * k); drawBossAt(s.j, s.x, s.y, s.f, s.v); inkFill('#6a0c26', 1); c = keep; }
    c.globalAlpha = .62 * (1 - s.age / .26); c.drawImage(s.img, X - 150, Y - 200, 280, 250); c.globalAlpha = 1;
  }
}
function eyeFx() { const E = RG.eye, n = E.length; for (let i = 1; i < n; i++) { const k = i / n; line([[E[i - 1][1], E[i - 1][2]], [E[i][1], E[i][2]]], 1 + 5 * k, css(BLOOD.main, .8 * k)); line([[E[i - 1][1], E[i - 1][2]], [E[i][1], E[i][2]]], .6 + 2 * k, css(BLOOD.core, .9 * k)); } if (n) { halo(E[n - 1][1], E[n - 1][2], 13, .9); dot(E[n - 1][1], E[n - 1][2], 2.6, css(BLOOD.core, 1)); } }      // 眼睛的紅光
