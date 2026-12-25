// ==================== 狐耳劍士的五個招式：勾到球之後的演出 ====================
// 順序：連斬 → 劍雨 → 瞬斬 → 墜星 → 裂空。每一招只有一個主角：
// 連斬＝越打越旺的火　劍雨＝鐵的重量　瞬斬＝切開的那條線　墜星＝水　裂空＝畫面本身
// keys／foe＝[時間, 姿勢, 前進量, 跳起高度]：keys 是主角，foe 是 Boss 被打的反應（位置用實際距離；最後多寫 1 代表加速往下掉）
const MOVES = [
  { name:'連斬', dur:2.05, snap:1, foe:[[0,'bidle',0],[.1,'guard',0],[.2,'guard',4],[.25,'guard',5],[.32,'up',7],[.4,'up',7],[.48,'hurt',9],[.6,'hurt',14],[.72,'guard',12],[.86,'guard',12],[.9,'hurt',6],[.95,'fly',2,36],[1.16,'fly',-6,92],[1.42,'kneel',-14,0,1],[1.74,'kneel',-14],[1.95,'bidle',0],[2.05,'bidle',0]], keys:[[0,'idle',0],[.05,'crouch',-.04],[.1,'crouch',-.04],[.135,'strike',.42],[.215,'strike',.42],[.25,'rise',.43],[.305,'rise',.43],[.31,'draw',.4],[.335,'thrust',.45],[.375,'thrust',.45],[.405,'rise',.45],[.43,'over',.45,20],[.455,'over',.45,24],[.485,'strike',.47,0],[.56,'strike',.47],[.59,'crouch',.1,14],[.64,'coil',.1],[.845,'coil',.08],[.885,'strike',1.02],[1.4,'strike',1.02],[1.46,'sheath',1.02],[1.74,'sheath',1.02],[1.86,'crouch',.5,74],[1.96,'crouch',0],[2.05,'idle',0]] },
  { name:'劍雨', dur:2.35, snap:1, foe:[[0,'bidle'],[.3,'bidle'],[.4,'up'],[.47,'up'],[.54,'rise'],[.61,'up'],[.64,'rise'],[.67,'up'],[.7,'rise'],[.735,'up'],[.76,'rise'],[.79,'up'],[.92,'guard',2],[1.08,'guard',2],[1.15,'up',4],[1.19,'fly',16,20],[1.4,'fly',46,38],[1.6,'kneel',58,0,1],[1.95,'kneel',58],[2.16,'bidle',0],[2.35,'bidle',0]], keys:[[0,'idle'],[.05,'low'],[.11,'low'],[.16,'rise'],[.27,'rise'],[.34,'raise'],[.9,'raise'],[.97,'over',.05],[1.1,'over',.05],[1.145,'strike',.14],[1.75,'strike',.14],[1.88,'sheath',.08],[2.2,'sheath',0],[2.35,'idle',0]] },
  { name:'瞬斬', dur:2.1, snap:1, foe:[[0,'bidle'],[.14,'bidle'],[.24,'guard'],[.9,'guard'],[1.3,'guard'],[1.6,'bidle'],[2.1,'bidle']], keys:[[0,'idle',0],[.06,'coil',-.05],[.2,'coil',-.08],[.26,'dash',1.12],[.3,'strike',1.16],[.56,'strike',1.26],[.68,'sheath',1.26],[1.62,'sheath',1.26],[1.76,'crouch',.6,84],[1.9,'crouch',0],[2.1,'idle',0]] },
  { name:'墜星', dur:3.2, snap:1, foe:[[0,'bidle'],[.62,'bidle'],[.8,'guard'],[.98,'guard'],[1.06,'up'],[1.115,'up'],[1.15,'kneel',10],[1.2,'fly',24,30],[1.5,'fly',66,88],[1.95,'kneel',88,0,1],[2.5,'kneel',88],[2.8,'crouch',30,30],[2.95,'bidle',0,0],[3.2,'bidle',0]], keys:[[0,'idle',0],[.1,'raise',0],[.5,'raise',0],[.56,'crouch',0],[.64,'crouch',0],[.78,'air',.28,132],[1.0,'air',.4,146],[1.06,'over',.46,146],[1.115,'slam',.64,8],[1.14,'strike',.64,0],[1.95,'strike',.64],[2.08,'sheath',.64],[2.55,'sheath',.64],[2.72,'crouch',.3,90],[2.86,'crouch',0],[3.2,'idle',0]] },
  { name:'裂空', dur:6, snap:1, foe:[[0,'bidle'],[.3,'guard'],[1.34,'guard'],[1.4,'hurt'],[2.05,'hurt',4],[3.0,'hurt',0],[4.62,'hurt',0],[4.7,'fly',-4,46],[4.95,'fly',-10,72],[5.35,'kneel',-14,0,1],[5.72,'kneel',-14],[5.95,'bidle',0],[6,'bidle',0]], keys:[[0,'idle',0],[.14,'coil',0],[.5,'coil',0],[.6,'sheath',1.26],[4.95,'sheath',1.26],[5.35,'crouch',.6,80],[5.6,'crouch',0],[6,'idle',0]] },
];
const COMBO = '連斬', RIFT = '裂空', ULT = '墜星', SKILL_ORDER = ['連斬', '劍雨', '瞬斬', '墜星', '裂空'];
const isM = n => !!move && move.name === n, HITS = { '連斬': .6, '劍雨': .45, '瞬斬': .4, '墜星': .55, '裂空': .66 };
let me = P.idle, meX = 0, meY = 0, J = null;            // 演出中主角的姿勢、位置、關節
let swords = [], sev = null, cels = [], slideX = 0;      // 插著的刀、幻影被切開的樣子、小刀影、衝過頭的滑行
function sample() {
  const br = Math.sin(clock * 2.4) * 1.2;
  const mix = (a, b, t) => { const v = k => [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)]; return { hip: v('hip'), ff: v('ff'), bf: v('bf'), fh: v('fh'), bh: v('bh'), lean: lerp(a.lean, b.lean, t), b: lerp(a.b, b.b, t) }; };
  if (!move) { me = mix(P.idle, P.idle, 0); me.hip[1] += br; meX = meY = 0; return; }
  const k = move.keys; let i = 0; while (i < k.length - 2 && mt >= k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], e = move.snap ? 1 - Math.pow(1 - clamp((mt - a[0]) / (b[0] - a[0]), 0, 1), 3) : ss(a[0], b[0], mt);
  me = mix(P[a[1]], P[b[1]], e); meX = lerp(a[2] || 0, b[2] || 0, e) * (ex - hx + 58); meY = -lerp(a[3] || 0, b[3] || 0, e);
  if (meY < -60) meY += Math.sin(clock * 3) * 3;
}
function startMove(name) { move = typeof name === 'string' ? MOVES.find(m => m.name === name) : name; mt = 0; fired = {}; cels = []; sev = null; swords = []; foe.gone = 0; lp = [ex + 10, gy - 60]; stop = 0; bY = bX = 0; bme = P.kneel; }

// ---------- 連斬 ----------
const cel = o => cels.push(Object.assign({ age: 0 }, o));
function comboEvents() {
  const X = hx + 92, [fxx, fyy] = [ex - 6, gy - 76];
  once('d', .1, () => { splash(hx - 6, 16, 260, -1); punch(4, 0); });
  // 前四刀：每一刀都帶火，一刀比一刀大，但很快就熄
  const L = [[.15, -2.5, .5, -.62, .5], [.255, 1.1, -1.5, .12, -1], [.335, -.2, .06, .02, 0], [.405, .9, -2, .55, -1.2]];
  const F = [[84, 80, .6, .52], [92, 86, .64, .54], [118, 26, .95, .44], [100, 96, .68, .58]];
  L.forEach(([t, a0, a1, na, dir], i) => { once('a' + i, t - .028, () => { const [w, h, th, life] = F[i]; flameArc(i === 2 ? { x: X + 34, y: gy - 70, w, h, rot: 0, life, ax: [3.05, -.05, th, life] } : { x: X + 8, y: gy - 72, w, h, rot: i === 3 ? .2 : 0, life, ax: [a0, a1, th, life] }); }); once('s' + i, t - .03, () => { if (i !== 2) cel({ k: 'smear', x: X + 6, y: gy - 72, a0, a1, R: 78, life: .1 }); }); once('h' + i, t, () => { const x = fxx + 8 + rand(-8, 10), y = fyy + rand(-14, 14); steel(x, y, 46 + i * 8, na, 2.8); sparks(x, y, 26 + i * 9, 360 + i * 45, dir, .9); if (i) splash(fxx + rand(-14, 14), 5 + i * 3, 170 + i * 40, .5); if (i === 3) groundFire(fxx + 6, 40, 24, .45, .04, .8); chop(56 + i * 20, .032, 4 + i, [2, -3, 0, -4][i]); }); });
  // 第五刀：刀上第一次帶火
  once('s4', .455, () => flameArc({ x: X + 16, y: gy - 74, w: 108, h: 98, rot: .12, life: .62, ax: [-2.7, .95, .74, .62] }));
  once('h4', .485, () => { steel(fxx + 8, fyy, 74, -.95, 3.4); sparks(fxx + 6, fyy, 64, 500, .7, 1); splash(fxx, 14, 300, .6); groundFire(fxx + 12, 62, 38, .7, .05, .9); chop(150, .065, 9, 6); });
  once('back', .57, () => { snapCam(hx + 44, gy - 70, 1.42); splash(hx + 34, 9, 200, .8); });
  once('go', .84, () => { snapCam(vw / 2 + 24, gy - 84, 1.06); splash(hx, 30, 420, -1); });
  // 最後一刀
  once('f0', .862, () => flameArc({ x: ex + 2, y: gy - 172, w: 292, h: 156, rot: -.2, life: .62, ax: [3.3, -.32, .56, .62], big: 1 }));
  once('f1', .895, () => { chop(300, .12, 18, 3, 1); steel(fxx + 10, fyy, 170, -.32, 5); });
  once('f2', .905, () => { sparks(fxx, fyy, 95, 760, -.25, 1.1); sparks(fxx, fyy + 20, 30, 480, -1.5, 1.2); splash(fxx + 10, 46, 560, .7); splash(fxx - 20, 22, 380, -.8); groundFire(ex + 14, 128, 46, .8, .09, .85); Q({ k: 14, x: ex + 20, y: gy - 92, w: 150, h: 90, life: 1.5, a: .5, ax: [1.67, 0, 0, 0], beh: 1 }); wave(fxx, fyy, .016, 1.1); });
  once('fell', 1.42, () => { splash(ex - 14, 34, 380, 0); water(ex - 14, 64, 42, .7, 1); punch(0, 5); });
  if (mt > .95 && mt < 1.45 && Math.random() < .22) add({ k: 'sp', x: ex + rand(-90, 130), y: gy - rand(4, 40), vx: rand(-14, 26), vy: -rand(50, 130), g: -40, drag: .7, size: rand(.5, 1.2), life: rand(.5, 1.1) });      // 餘燼往上飄
  light = Math.max(light, mt > .92 && mt < 1.6 ? .85 * (1 - ss(1.05, 1.6, mt)) * (.86 + .14 * Math.sin(clock * 31) * Math.sin(clock * 17)) : 0);
}

// ---------- 劍雨：燒紅的刀從天上砸下來，插在水裡 ----------
const RAIN = [[.35, -74, 0, 1.2, 56], [.46, -22, -52, 1.05, 60], [.545, 82, 0, 1.3, 58], [.61, -46, -46, .9, 62], [.66, -14, -58, 1.22, 60], [.7, -44, 0, 1.1, 66], [.735, -32, -50, 1.3, 62], [.765, 58, 0, 1.0, 58], [.79, -54, -54, 1.02, 70]];
function drop(t, x, y, a, L, foeHit, land) { once('w' + t, t - .09, () => swords.push({ x, y, a, L, foeHit, land, age: -.09, hot: 1, vx: 0, vy: 0, vr: 0, ox: x - ex, oy: y - gy + 74 })); }
function rainEvents() {
  once('up', .13, () => { flameArc({ x: hx + 8, y: gy - 76, w: 104, h: 104, rot: 0, life: .5, ax: [1.2, -1.7, .62, .5] }); steel(hx + 40, gy - 112, 84, -1.2, 2.4); sparks(hx + 26, gy - 130, 40, 520, -1.35, .5); splash(hx + 24, 18, 320, .3); punch(0, -6); glow(hx + 40, gy - 110, 1); });
  RAIN.forEach(([t, dx, dy, a, L], i) => drop(t, ex + dx, dy ? gy - 74 + dy : gy + 16, a, L, !!dy, s => {
    const X = ex + dx, Y = dy ? gy - 74 + dy : gy - 2, k = i / 8; glow(X, Y, .7 + k * .5);
    if (dy) { stop = (.022 + k * .014) * HITSTOP; punch(1, 5 + k * 3); foe.hurt = .22; drain(.03); steel(X, Y, 56, -.1, 2); sparks(X, Y, 30 + i * 5, 400 + i * 24, i % 2 ? -.6 : -2.5, .6); Object.assign(s, { loose: 1, vx: (i % 2 ? 1 : -1) * rand(140, 300), vy: -rand(180, 360), vr: (i % 2 ? 1 : -1) * rand(10, 18) }); splash(ex + bX, 6, 200, 0); }      // 她用刀彈開，刀轉著飛出去
    else { stop = .014 * HITSTOP; punch(0, 4 + k * 3); water(X, 40 + i * 3, 40 + i * 4, .6, 0); splash(X, 16 + i, 340, 0); sparks(X, gy - 6, 14, 260, -1.57, .7); steam(X + 4, gy - 34, 46, 40, .55); groundFire(X, 24 + i * 2, 20 + i, .5, .02, .75); }
  }));
  once('cam', .92, () => snapCam(hx + 60, gy - 84, 1.3));
  once('sw', 1.09, () => { flameArc({ x: hx + 40, y: gy - 72, w: 104, h: 96, rot: .1, life: .5, ax: [-2.6, .9, .62, .5] }); snapCam(vw / 2 + 22, gy - 92, 1.04); });
  drop(1.15, ex - 24, gy + 14, 1.12, 205, false, () => {         // 最後一把：比人還高，她擋不住，直接被震飛
    chop(200, .12, 8, 18, 1); const x = ex - 24; glow(x + 10, gy - 60, 1.35); sparks(x, gy - 40, 90, 720, -1.6, 1.1); sparks(x - 30, gy - 110, 40, 460, -2.2, .9); water(x, 134, 100, 1, 1); water(x, 92, 124, .8, 0, { beh: 1 }); splash(x, 60, 560, .6); splash(x, 40, 500, -.7); groundFire(x, 104, 38, .75, .06, .8); steam(x + 10, gy - 80, 140, 84, .6); wave(x, gy - 40, .016, 1.1);
  });
  once('fell', 1.6, () => { const x = ex + 58; splash(x, 30, 360, .3); water(x, 56, 40, .6, 1); punch(0, 4); });
}

// ---------- 瞬斬：只有一刀，隔了一下才斷 ----------
const CUT_A = -.32;
function flashEvents(dt) {
  if (mt > .05 && mt < .2 && Math.random() < dt * 90) splash(hx + rand(-26, 20), 1, 90, 0);              // 用力時腳邊的水被震起來
  once('go', .2, () => { snapCam(vw / 2, gy - 74, 1.12); water(hx - 14, 74, 62, .75, 0); splash(hx - 6, 46, 520, -1); punch(12, 0); glow(vw / 2, gy - 60, 1.1);
    flameArc({ x: hx + 118, y: gy - 60, w: 176, h: 24, rot: 0, life: .6, ax: [3.05, -.05, .95, .6] }); steel(hx + 120, gy - 62, 190, 0, 2.6); groundFire(hx + 110, 128, 34, .95, .16, .9); });
  for (let i = 0; i < 10; i++) once('p' + i, .222 + i * .017, () => { splash(hx + 14 + i * 23, 7 + i, 300 + i * 18, i % 2 ? .5 : -.3); if (i % 3 === 1) water(hx + 14 + i * 23, 30, 34 + i * 3, .5, 0); sparks(hx + 20 + i * 23, gy - 60, 5, 260, -.2, .5); });     // 人已經過去了，水才沿著路線炸開
  once('cut', .27, () => { sev = { u: { x: 0, y: 0, r: 0, vx: -90, vy: 10, vr: -1.5 }, d: { x: 0, y: 0, r: 0, vx: 34, vy: -40, vr: .7 }, free: 0 }; steel(ex, gy - 74, 104, CUT_A, 2.2); sparks(ex + 10, gy - 76, 34, 560, CUT_A, .35); foe.va += 1; stop = .05 * HITSTOP; glow(ex, gy - 74, 1.2); });
  if (mt > .28 && mt < .52 && Math.random() < dt * 70) splash(J.ff[0], 3, 220, 1);                      // 煞車
  once('zoom', .62, () => snapCam(ex + 46, gy - 70, 1.45));
  once('click', .92, () => { const [x, y] = J.fh; steel(x, y, 26, -.3, 2.4); sparks(x, y, 7, 150, -1.2, .8); glow(x, y, .7); punch(0, 2); });
  if (sev && !sev.free) sev.u.x = -30 * Math.pow(clamp((mt - .97) / .3, 0, 1), 1.7), sev.u.y = sev.u.x * Math.tan(CUT_A);
  once('slip', .98, () => { snapCam(ex + 14, gy - 78, 1.34); flameArc({ x: ex, y: gy - 74, w: 78, h: 11, rot: CUT_A, life: .5, ax: [3.05, -.05, .95, .5] }); sparks(ex - 30, gy - 64, 30, 300, CUT_A + Math.PI, .4); glow(ex, gy - 74, 1); });
  if (mt > .98 && mt < 1.26 && Math.random() < dt * 90) { const k = rand(-50, 50); sparks(ex + k, gy - 74 + k * Math.sin(CUT_A), 2, 200, CUT_A + Math.PI, .5); }
  once('fall', 1.27, () => {
    if (sev) sev.free = 1; stop = .06 * HITSTOP; punch(-5, 7); drain(.4);
    scatter(58, 0, -50); sparks(ex, gy - 74, 60, 520, CUT_A, .7); sparks(ex, gy - 74, 30, 420, CUT_A + Math.PI, .7); groundFire(ex - 4, 74, 38, .7, .04, .85); steam(ex, gy - 80, 110, 76); glow(ex, gy - 66, 1.2); water(ex, 90, 52, .8, 1); splash(ex, 26, 400, 0); });
  once('g', 1.56, () => gather(.3, 30, 170)); once('a', 1.8, () => { sev = null; appear(); splash(ex, 14, 220, 0); });
}

// ---------- 墜星：整個人從天上砸下來，主角是水 ----------
function ultEvents(dt) {
  once('eye', .02, () => { cut = 0; cutArt = CUTS.fox; });
  if (mt > .3 && mt < 1.1) { const k = rand(.2, 1); for (let i = 0; i < 2; i++) add({ k: 'sp', x: lerp(J.fh[0], J.tip[0], k), y: lerp(J.fh[1], J.tip[1], k), vx: rand(-40, 40), vy: rand(-110, 10), g: -120, drag: 1, size: rand(.6, 1.5), life: rand(.3, .8) }); glow(J.tip[0], J.tip[1], .75); }
  once('jump', .65, () => { water(hx, 66, 88, .85, 0); water(hx, 110, 44, .8, 1); splash(hx, 60, 520, 0); punch(0, 9); });
  once('top', .84, () => snapCam(hx + 92, gy - 190, 1.26));
  once('dive', 1.06, () => { snapCam(vw / 2 + 30, gy - 96, 1.0); flameArc({ x: ex - 22, y: gy - 88, w: 118, h: 20, rot: 1.32, life: .5, ax: [3.05, -.05, .95, .5] }); steel(ex - 20, gy - 90, 170, 1.32, 3); });
  once('land', 1.12, () => {
    chop(120, .1, 2, 24, 1); drain(.25);
    const x = ex - 4; sparks(x, gy - 40, 110, 820, -1.57, 1.2); glow(x + 6, gy - 22, 1.05); wave(x, gy - 60, .011, 1.5); groundFire(x, 92, 34, .7, .02, .85); splash(x, 90, 700, .75); splash(x, 90, 700, -.75);
    water(x, 200, 150, 1.35, 1, { beh: 1, a: 1 }); steam(x, gy - 90, 190, 110, .7); });
  once('l2', 1.17, () => { water(x2(), 300, 82, 1.45, 1, { a: .85 }); splash(x2(), 60, 520, 0); punch(0, 10); });
  once('l3', 1.27, () => { water(x2(), 74, 200, 1.1, 0, { beh: 1, a: 1 }); punch(0, 6); });
  once('fell', 1.95, () => { const x = ex + 88; splash(x, 40, 440, .4); water(x, 72, 48, .7, 1); punch(0, 5); });
  if (mt > 1.4 && mt < 2.5) for (let i = 0; i < 3; i++) if (Math.random() < 1.2 - (mt - 1.4) * .9) add({ k: 'wet', x: x2() + rand(-1, 1) * rand(40, 300), y: gy - rand(150, 280), vx: rand(-20, 20), vy: rand(160, 340), g: 900, drag: .3, size: rand(.6, 1.7), life: rand(.45, .75) });      // 剛剛炸上去的水，變成雨落回來
}
const x2 = () => ex - 4;

// ---------- 裂空：變灰 → 黑幕亂斬 → 特寫 → 一線切開畫面 → 爆墨 ----------
const RIFT_A = .42, riftAt = () => !move ? -1 : move.name === RIFT ? mt : move.rift && mt >= move.rift ? mt - move.rift + 3.04 : -1;      // 斬線往右上傾斜的角度；大招會借用後半段（從 3.04 秒「一線切開」開始）
const on = (a, b) => { const q = riftAt(); return q > a && q < b; };
let shades = [], chunks = [], rMono = 0, rDim = 0, artC = null, artKey = -1;
const inkBlast = () => { chunks = Array.from({ length: 30 }, () => { const a = rand(0, TAU), d = rand(26, 190); return { a, d, s: rand(2, 9) * (d > 120 ? 1.7 : 1), r: rand(0, 6), v: rand(14, 46), p: Array.from({ length: 6 }, (_, i) => [i / 6 * TAU, rand(.55, 1.1)]), c: Math.random() < .2 }; }); };
function riftEvents(dt) {
  const [x, y] = foeAt();
  if (mt < .5 && Math.random() < dt * 110) splash(hx + rand(-34, 30), 1, 110, 0);
  once(1, .34, () => { steel(hx + 40, gy - 62, 130, -.1, 4); sparks(hx + 6, gy - 60, 26, 320, -.3, .8); });
  once(2, .5, () => { water(hx, 60, 72, .7, 0); splash(hx, 44, 460, 0); sparks(hx, gy - 60, 20, 360, -1.4, 1.2); punch(6, 0); });       // 人不見了，只剩水花
  // 六個影子：先圍住敵人，再一個一個衝過去；間隔故意不一樣長
  const SP = [[-128, 6, 'dash', 1], [120, -52, 'slam', -1], [-96, -104, 'slam', 1], [134, 0, 'dash', -1], [-20, -150, 'air', 1], [92, -128, 'strike', -1]], AT = [1.36, 1.47, 1.54, 1.69, 1.74, 1.79], AR = [[156, 84, -.05], [118, 112, -2.7], [160, 78, .7], [178, 32, .1], [84, 140, 1.4], [160, 104, 2.5]];
  SP.forEach(([dx, dy, p, f], i) => { once('s' + i, .62 + i * .07, () => { shades.push({ x: ex + dx, y: gy + dy, p, f, age: 0, i }); if (dy > -20) splash(ex + dx, 14, 240, -f); });
    once('b' + i, AT[i], () => { shades = shades.filter(s => s.i !== i); const a = Math.atan2(y - (gy + dy - 50), x - (ex + dx)), [w, h, r] = AR[i], flat = h < 40; flameArc({ x: x + rand(-8, 8), y: y + rand(-14, 10), w, h, rot: flat ? r : a * .4, life: .5 + i * .03, ax: flat ? [3.05, -.05, .95, .5] : [i % 2 ? -2.6 : 1.1, i % 2 ? .8 : -1.6, Math.min(.7, .6 + i * .03), .55] }); steel(x, y, 110 + i * 12, a, 2 + i * .25); sparks(x, y, 56 + i * 9, 480 + i * 50, a, .6); chop(60 + i * 14, .03, Math.cos(a) * 6, Math.sin(a) * 6); }); });
  once(3, 2.0, () => { flameArc({ x: x - 4, y: y - 40, w: 270, h: 150, rot: -.2, life: .5, ax: [3.3, -.32, .5, .5] }); steel(x, y, 380, -.35, 4); sparks(x, y, 110, 860, -.35, .8); stop = .06 * HITSTOP; punch(16, -6); wave(x, y, .02); });
  once(4, 3.74, () => { stop = .12 * HITSTOP; punch(10, -14); if (!calm) quake(9); inkBlast(); });
  once('fell', 5.35, () => { splash(ex - 14, 30, 380, 0); water(ex - 14, 60, 40, .6, 1); });
  once(5, 4.62, () => { chop(120, .04, 8, 8, 1); sparks(x, y, 90, 700, -1.2, 1.3); water(ex + 10, 150, 104, 1, 1); splash(ex + 10, 60, 560, .4); splash(ex, 40, 460, -.8); groundFire(ex + 8, 104, 40, .7, .06, .8); steam(ex + 10, gy - 84, 140, 90, .6); glow(ex, gy - 60, 1.25); });
}
function riftTick(dt) {                             // 這一招自己的畫面設定，不用一般的漸變
  if (!on(0, 9)) { shades = []; chunks = []; rMono = mono; rDim = dim; return; } const q = riftAt(), go = (v, t, s) => v + (t - v) * Math.min(1, dt * s);
  mono = rMono = go(rMono, q > .1 && q < 4.7 ? 1 : 0, 11); dim = rDim = go(rDim, q > 1.24 && q < 2.9 ? 1 : 0, q > 2.9 ? 60 : 16); bars = 0; for (const s of shades) s.age += dt; for (const k of chunks) { k.d += k.v * dt; k.r += dt * .5; }
}
const inkA = () => on(3.72, 5.4) ? ss(3.72, 3.76, riftAt()) * (calm ? .55 : 1) : 0, inkOut = () => -.25 + 1.5 * ss(4.55, 5.15, riftAt());
function drawShades() { for (const s of shades) { const j = joints(P[s.p], s.x, s.y), k = Math.min(1, s.age * 9), z = c; z.save(); if (s.f < 0) { z.translate(s.x * 2, 0); z.scale(-1, 1); } sprite(() => hero(j), s.x, s.y, 0, 0, .92 * k, '#05070c'); z.restore(); } }
function drawArt() {                                 // 特寫：用原本的立繪
  if (!on(2.15, 3.02) || !artImg.naturalWidth) return; const t = riftAt() - 2.15, W = vw, H = vh, sl = ss(0, .12, t), out = ss(.79, .87, t);
  if (artKey !== ei || !artC) { artKey = ei; artC = mk(); artC.width = artImg.naturalWidth; artC.height = artImg.naturalHeight; const a = artC.getContext('2d'), w = artC.width, h = artC.height; a.drawImage(artImg, 0, 0); a.globalCompositeOperation = 'source-atop'; let g = a.createLinearGradient(w, 0, 0, h * .8); g.addColorStop(0, css(el.main, .05)); g.addColorStop(.5, css(el.deep, .22)); g.addColorStop(1, css(el.deep.map(v => v * .4), .82)); a.fillStyle = g; a.fillRect(0, 0, w, h); g = a.createLinearGradient(w, 0, w * .45, 0); g.addColorStop(0, css(el.core, .5)); g.addColorStop(1, css(el.main, 0)); a.fillStyle = g; a.fillRect(0, 0, w, h); }
  u.save(); u.beginPath(); const e = (W + 160) * sl, o = (W + 160) * out; u.moveTo(-80 + o + 60, 0); u.lineTo(-80 + e + 60, 0); u.lineTo(-80 + e - 60, H); u.lineTo(-80 + o - 60, H); u.clip();
  const g = u.createLinearGradient(0, H, W, 0); g.addColorStop(0, css(el.deep.map(v => v * .22))); g.addColorStop(.55, css(el.deep.map(v => v * .8))); g.addColorStop(1, css(el.main)); u.fillStyle = g; u.fillRect(-10, -10, W + 20, H + 20);
  u.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const a = -.34 + (i % 5) * .02, L = 90 + (i * 53) % 220, X = ((i * 137 - t * (900 + (i * 71) % 700)) % (W + 400) + W + 400) % (W + 400) - 200, Y = (i * 61) % (H + 80) - 40; u.save(); u.translate(X, Y); u.rotate(a); u.fillStyle = css(i % 4 ? el.main : el.core, i % 4 ? .2 : .32); u.beginPath(); u.moveTo(-L, 0); u.lineTo(0, -(1 + i % 5)); u.lineTo(L, 0); u.lineTo(0, 1 + i % 5); u.fill(); u.restore(); } u.globalCompositeOperation = 'source-over';
  const k = H * 1.72 / artC.height, AX = W * .5 - 90 * (1 - ss(0, .22, t)) + t * 16, AY = -H * .1 - t * 8; u.shadowColor = css(el.main); u.shadowBlur = 26 * S * px; u.drawImage(artC, AX, AY, artC.width * k, artC.height * k); u.shadowBlur = 0;
  const X = AX + (463 - 188) * 2 * k, Y = AY + (235 - 40) * 2 * k, gl = ss(.2, .32, t) * (1 - ss(.6, .8, t)); u.globalCompositeOperation = 'lighter'; const r = u.createRadialGradient(X, Y, 0, X, Y, 60); r.addColorStop(0, css(el.main, .8 * gl)); r.addColorStop(1, css(el.main, 0)); u.fillStyle = r; u.fillRect(X - 60, Y - 60, 120, 120); u.fillStyle = css(el.core, gl); u.beginPath(); u.moveTo(X - 120 * gl, Y + 12 * gl); u.lineTo(X, Y - 1.6); u.lineTo(X + 150 * gl, Y - 15 * gl); u.lineTo(X, Y + 1.6); u.fill(); u.globalCompositeOperation = 'source-over';
  const F = H * .4; u.textAlign = 'center'; u.lineJoin = 'round'; [...RIFT].forEach((ch, i) => { const q = clamp((t - .1 - i * .09) / .1, 0, 1); if (q <= 0) return; u.save(); u.translate(W * .3 + i * F * .5, H * .3 + i * F * .84); u.rotate(-.07); const z = 1 + (1 - q) * 1.1; u.scale(z, z); u.globalAlpha = q; u.font = `400 ${F}px "Yuji Boku","Noto Serif TC","Songti TC",serif`; u.lineWidth = F * .13; u.strokeStyle = css(el.deep.map(v => v * .25)); u.strokeText(ch, 0, F * .34); u.lineWidth = F * .035; u.strokeStyle = css(el.main); u.strokeText(ch, 0, F * .34); u.fillStyle = '#fff'; u.fillText(ch, 0, F * .34); u.restore(); }); u.restore();
}
function drawChunks() {                              // 爆墨時飛開的碎塊
  const a = inkA() * (1 - ss(4.5, 4.9, riftAt())); if (a < .05) return; const [fx0, fy0] = foeAt(), X = (fx0 - cam.x) * cam.z + vw / 2, Y = (fy0 - cam.y) * cam.z + vh / 2; u.globalAlpha = a;
  for (const k of chunks) { u.fillStyle = k.c ? css(el.main) : '#07090d'; u.beginPath(); for (const [q, m] of k.p) u.lineTo(X + Math.cos(k.a) * k.d * 1.3 + Math.cos(q + k.r) * k.s * m, Y + Math.sin(k.a) * k.d * .8 + Math.sin(q + k.r) * k.s * m); u.fill(); } u.globalAlpha = 1;
}
function riftUniforms(o) {
  const [x, y] = foeAt(), q = riftAt(); gl.uniform4f(o.cl, ((x - cam.x) * cam.z + vw / 2) / vw, 1 - ((y - 6 - cam.y) * cam.z + vh / 2) / vh, RIFT_A, on(3.04, 5.4) ? ss(3.04, 3.16, q) : 0);
  gl.uniform2f(o.sp, on(3.5, 5.4) ? .075 * ss(3.44, 3.66, q) * (1 - ss(4.75, 5.2, q)) : 0, on(3.04, 5.4) ? 1 - ss(4.6, 5, q) : 0); gl.uniform3f(o.ik, inkA(), inkOut(), clamp((q - 3.72) / 1.2, 0, 1));
}

// ---------- 每一格都要算、要畫的東西 ----------
const riftRate = () => mt < .5 ? 1.5 : mt < 1.3 ? 1.75 : mt < 2.15 ? 1 : mt < 3.02 ? 1.15 : mt < 3.74 ? 1.35 : mt < 4.6 ? 1.25 : 1.6;
const moveRate = () => isM(RIFT) ? riftRate() : move && move.rate ? move.rate() : 1, timeScale = () => isM(ULT) && mt > 1.13 && mt < 1.2 ? .45 : move && move.slow ? move.slow() : 1;
function skillEvents(dt) { const n = move.name; if (n === COMBO) comboEvents(); if (n === '劍雨') rainEvents(); if (n === '瞬斬') flashEvents(dt); if (n === ULT) ultEvents(dt); if (n === RIFT) riftEvents(dt); if (move.events) move.events(dt); }
function skillCam() {                                 // 演出的鏡頭：誰是重點就靠近誰
  const m = vw / 2, h = vh / 2, n = move.name; if (move.camera) return move.camera();
  if (n === COMBO) return mt < .56 ? [m + 6, gy - 80, 1.24] : mt < .84 ? [hx + 46, gy - 66, 1.5] : mt < 1.5 ? [m + 26, gy - 86, 1.1] : [m, h, 1];
  if (n === '劍雨') return mt < .28 ? [hx + 60, gy - 92, 1.24] : mt < .9 ? [m + 22, gy - 98, 1.1] : mt < 1.09 ? [hx + 60, gy - 84, 1.36] : mt < 1.8 ? [m + 22, gy - 92, 1.08] : [m, h, 1];
  if (n === '瞬斬') return mt < .2 ? [hx + 30, gy - 62, 1.36] : mt < .6 ? [m + 22, gy - 76, 1.12] : mt < .96 ? [ex + 50, gy - 68, 1.55] : mt < 1.6 ? [ex + 10, gy - 78, 1.26] : [m, h, 1];
  if (n === RIFT) return mt < .5 ? [hx + 40, gy - 72, 1.3] : mt < 1.3 ? [m + 30, gy - 92, 1.06] : mt > 3.04 && mt < 3.74 ? [ex - 10, gy - 88, 1.12] : [m, h, 1];
  if (n === ULT) return mt < .62 ? [hx + 24, gy - 84, 1.45] : mt < .84 ? [m - 30, gy - 158, 1.0] : mt < 1.06 ? [hx + 104, gy - 190, 1.3] : mt < 2.3 ? [m + 26, gy - 104, 1.0] : [m, h, 1];
  return [m, h, 1];
}
function skillTick(dt) {
  for (const q of cels) q.age += dt; cels = cels.filter(q => q.age < q.life); slideX = isM(COMBO) && mt > .88 && mt < 1.5 ? 16 * ss(.88, 1.2, mt) : 0;
  if (sev && sev.free) for (const h of [sev.u, sev.d]) { h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt; }
  if (!move) { swords = []; sev = null; }
  for (const s of swords) {
    const was = s.age; s.age += dt; if (was < 0 && s.age >= 0) s.land(s); if (s.age > 0) s.hot *= Math.exp(-1.5 * dt);
    if (s.loose) { s.vy += 980 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.vr * dt; if (s.y > gy && s.vy > 0 && !s.wet) { s.wet = 1; splash(s.x, 8, 240, 0); } }
    if (isM('劍雨') && mt > 1.85) s.y += 210 * dt;                         // 慢慢沉進水裡
  }
  swords = swords.filter(s => s.y < gy + 260);
  const ult = isM(ULT) && mt < 2.1 || !!(move && move.wide), ease = (v, t, s) => v + (t - v) * Math.min(1, dt * s);
  dim = ease(dim, isM(ULT) && mt < 1.05 ? .3 : isM('瞬斬') && mt > .5 && mt < .95 ? .34 : move && move.dim ? move.dim() : 0, 9); mono = ease(mono, 0, 14); bars = ease(bars, ult ? 1 : 0, 7); riftTick(dt);
}
function smearCut(q) {                            // 小刀影：只有刀尖掃過的一片，兩格就消失
  const f = Math.floor(q.age * 24); if (f > 2) return; const a0 = lerp(q.a0, q.a1, .25 + f * .28), a1 = q.a1, pt = (a, r) => [q.x - 18 + Math.cos(a) * r, q.y + Math.sin(a) * r * .9], p = [], n = 14; for (let i = 0; i <= n; i++) p.push(pt(lerp(a0, a1, i / n), q.R * 1.14)); for (let i = n; i >= 0; i--) p.push(pt(lerp(a0, a1, i / n), q.R * (1.14 - .78 * Math.pow(i / n, .8)))); const S = pt(a0, q.R), E = pt(a1, q.R * .9), g = c.createLinearGradient(...S, ...E); g.addColorStop(0, 'rgba(190,206,220,0)'); g.addColorStop(.6, 'rgba(200,214,226,.16)'); g.addColorStop(.92, 'rgba(236,242,248,.5)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); shape(p, g);   // 鋼刀的殘影：灰白、半透明
}
const PATH = { '瞬斬': [[.2, .27]], '連斬': [[.1, .145], [.845, .89]] };                                    // 速度最快的那幾格，把人拉長
function drawSkillHero() {                                 // 速度最快的那幾格把人拉長（smear）
  const X = hx + meX + slideX, Y = gy + meY, dive = isM(ULT) && mt > 1.06 && mt < 1.115, s = (move.path || PATH[move.name] || []).some(([a, b]) => mt > a && mt < b); if (move.hide && move.hide()) return; if (on(.52, 3.03) && isM(RIFT)) return; if (!s && !dive) { sprite(() => hero(J), X, Y, Math.min(.42, light * .28), 0); return; }
  c.save(); c.translate(X, Y); c.scale(dive ? .8 : 1.65, dive ? 1.45 : .86); c.translate(-X, -Y); sprite(() => hero(J), X, Y, 0, 0); c.restore();
}
function drawCels() { for (const q of cels) smearCut(q); }
function swordFx() {
  for (const s of swords) { const X = Math.cos(s.a), Y = Math.sin(s.a), k = s.age < 0 ? 1 + s.age / .09 : 1, D = (1 - k) * 460, x = s.x - X * D, y = s.y - Y * D, L = s.L * .7; if (s.age < 0) line([[x, y], [x - X * 150, y - Y * 150]], s.L * .05, css(el.main, .5)); if (s.hot > .08 && y < gy + 30) { const y1 = Math.min(y, gy); line([[x - (y - y1) / Y * X, y1], [x - X * L * .6, y - Y * L * .6]], s.L * .035, css(heatC(s.hot), s.hot * .75)); } }
  if (isM(ULT) && mt > .28 && mt < 1.115) hotBlade(ss(.28, .5, mt));
}
function hotBlade(k) { const a = [lerp(J.fh[0], J.tip[0], .16), lerp(J.fh[1], J.tip[1], .16)]; line([a, J.tip], 4, css(el.deep, .5 * k)); line([a, J.tip], 1.8, css(el.main, .9 * k)); line([a, J.tip], .7, css(el.core, k)); }      // 刀身燒起來
