// ==================== 狐耳劍士的五個招式：躲完板子之後自動放的演出 ====================
// 順序：連斬 → 劍雨 → 瞬斬 → 墜星 → 裂空。每一招只有一個重點：
// 連斬＝越打越旺的火　劍雨＝鐵的重量　瞬斬＝切開的那條線　墜星＝水　裂空＝畫面本身
// keys 是主角、foe 是 Boss 被打的反應，格式寫在 engine/motion.js：[第幾秒, 姿勢, 前進量, 離地多高, 設定]（Boss 的前進量用實際距離）
// 每一刀都是四個姿勢：預備（twist／coil／high）→ 斬（strike／cross／rise）→ 收勢（follow／crossF／riseF）→ 換下一刀
const MOVES = [
  { name: '連斬', dur: 2.5, foe: [[0, 'kneel', 0], [.13, 'guard', 0], [.19, 'hurt', 6], [.28, 'guard', 7], [.34, 'up', 10], [.42, 'guard', 10], [.47, 'hurt', 15], [.55, 'guard', 15], [.6, 'hurt', 17], [.72, 'up', 16], [.81, 'hurt', 20], [.88, 'land', 20], [1.02, 'land', 20], [1.18, 'guard', 14], [1.3, 'guard', 12], [1.36, 'tumble', 4, 26, { r: -1.1 }], [1.6, 'fly', -8, 104, { r: -3.3 }], [1.94, 'land', -18, 0, { r: -TAU }], [2.2, 'kneel', -14], [2.5, 'bidle', 0]],
    keys: [[0, 'idle', 0], [.07, 'twist', -.06], [.125, 'twist', -.08], [.17, 'strike', .4], [.235, 'follow', .44], [.275, 'low', .44], [.33, 'rise', .47], [.385, 'riseF', .47], [.415, 'draw', .43], [.45, 'thrust', .52], [.5, 'thrust', .52], [.525, 'twist', .49], [.575, 'cross', .52, 0, { s: TAU }], [.63, 'crossF', .52], [.7, 'high', .49, 34], [.755, 'high', .5, 40], [.8, 'strike', .55, 0], [.86, 'follow', .55], [.95, 'follow', .55], [1.02, 'ball', .36, 44, { r: -2.4 }], [1.15, 'coil', .1, 0, { r: -TAU }], [1.3, 'coil', .05], [1.345, 'cross', 1.02], [1.42, 'crossF', 1.1], [1.74, 'crossF', 1.13], [1.84, 'flick', 1.13], [1.98, 'flick', 1.13], [2.06, 'crouch', 1.1], [2.22, 'ball', .55, 86, { r: -TAU - 3.6 }], [2.38, 'land', 0, 0, { r: -2 * TAU }], [2.5, 'idle', 0]] },
  { name: '劍雨', dur: 2.35, foe: [[0, 'kneel'], [.24, 'bidle'], [.4, 'up'], [.47, 'rise'], [.54, 'castU'], [.61, 'up'], [.65, 'riseF'], [.69, 'up'], [.73, 'rise'], [.77, 'high'], [.81, 'up'], [.92, 'guard', 4], [1.08, 'guard', 4], [1.15, 'up', 6], [1.2, 'tumble', 18, 22, { r: -.9 }], [1.42, 'fly', 40, 50, { r: -2.8 }], [1.66, 'land', 60, 0, { r: -TAU }], [1.92, 'kneel', 58], [2.16, 'bidle', 10], [2.35, 'bidle', 0]],
    keys: [[0, 'idle'], [.06, 'twist', -.04], [.11, 'low', 0], [.165, 'rise', .03, 8], [.24, 'riseF', .03, 24], [.33, 'raise', 0, 0], [.42, 'cross', .02], [.5, 'crossF', .02], [.56, 'flick', .03], [.63, 'riseF', .02], [.69, 'cross', .03], [.75, 'riseF', .02], [.82, 'twist', 0], [.95, 'high', .02, 40, { s: TAU }], [1.08, 'high', .06, 52], [1.145, 'strike', .14, 0], [1.21, 'follow', .17], [1.6, 'follow', .18], [1.74, 'flick', .16], [1.88, 'flick', .15], [2.04, 'noto', .06], [2.2, 'noto', 0], [2.35, 'idle', 0]] },
  { name: '瞬斬', dur: 2.1, foe: [[0, 'kneel'], [.14, 'bidle'], [.24, 'guard'], [.9, 'guard'], [1.3, 'guard'], [1.6, 'bidle'], [2.1, 'bidle']],
    keys: [[0, 'idle', 0], [.07, 'iaiset', -.05], [.2, 'iaiset', -.1], [.262, 'cross', 1.1], [.33, 'crossF', 1.2], [.5, 'crossF', 1.3], [.62, 'flick', 1.31], [.72, 'riseF', 1.31], [.84, 'noto', 1.31], [1.4, 'noto', 1.31], [1.58, 'crouch', 1.31], [1.78, 'ball', .66, 96, { r: -3.4 }], [1.96, 'land', 0, 0, { r: -TAU }], [2.1, 'idle', 0]] },
  { name: '墜星', dur: 3.1, foe: [[0, 'kneel'], [.4, 'bidle'], [.62, 'bidle'], [.8, 'guard'], [.98, 'guard'], [1.06, 'up'], [1.115, 'up'], [1.15, 'land', 10], [1.2, 'tumble', 24, 30, { r: -.8 }], [1.5, 'fly', 62, 96, { r: -2.7 }], [1.92, 'land', 92, 0, { r: -TAU }], [2.35, 'kneel', 90], [2.55, 'crouch', 88], [2.76, 'leap', 40, 36], [2.94, 'bidle', 0, 0], [3.1, 'bidle', 0]],
    keys: [[0, 'idle', 0], [.1, 'twist', -.02], [.2, 'raise', 0], [.44, 'raise', 0], [.53, 'coil', -.02], [.64, 'coil', -.02], [.8, 'ball', .22, 126, { r: -3.6 }], [.94, 'high', .4, 150, { r: -TAU }], [1.06, 'high', .47, 152], [1.115, 'spike', .64, 8, { r: -TAU + .4, e: 'in' }], [1.145, 'land', .64, 0], [1.6, 'land', .64], [1.82, 'flick', .64], [1.96, 'flick', .64], [2.14, 'noto', .64], [2.42, 'noto', .64], [2.52, 'crouch', .62], [2.72, 'ball', .3, 90, { r: -TAU - 3.4 }], [2.9, 'land', 0, 0, { r: -2 * TAU }], [3.1, 'idle', 0]] },
  { name: '裂空', dur: 6, skip: [[2.32, 3.0]], foe: [[0, 'kneel'], [.3, 'guard'], [1.34, 'guard'], [1.37, 'hurt', 5], [1.44, 'guard', 3], [1.48, 'castD', -4], [1.55, 'tumble', 5, 10], [1.66, 'kneel', 4], [1.7, 'hurt', 10], [1.75, 'castD', -4], [1.8, 'tumble', 4, 22, { r: -.35 }], [2.02, 'fly', 8, 30, { r: -.7 }], [3.0, 'hurt', 2, 0], [4.62, 'hurt', 0], [4.68, 'tumble', -4, 34, { r: -1.2 }], [4.95, 'fly', -8, 84, { r: -3.4 }], [5.32, 'land', -14, 0, { r: -TAU }], [5.72, 'kneel', -14], [5.95, 'bidle', 0], [6, 'bidle', 0]],
    keys: [[0, 'idle', 0], [.14, 'iaiset', 0], [.5, 'iaiset', -.03], [.6, 'flick', 1.26], [3.05, 'flick', 1.26], [3.2, 'flick', 1.26], [3.6, 'noto', 1.26], [4.9, 'noto', 1.26], [5.06, 'crouch', 1.26], [5.3, 'ball', .6, 88, { r: -3.4 }], [5.52, 'land', 0, 0, { r: -TAU }], [5.75, 'idle', 0], [6, 'idle', 0]] },
];
const COMBO = '連斬', RIFT = '裂空', ULT = '墜星', SKILL_ORDER = ['連斬', '劍雨', '瞬斬', '墜星', '裂空'];
const isM = n => !!move && move.name === n, HITS = { '連斬': .6, '劍雨': .45, '瞬斬': .4, '墜星': .55, '裂空': .66 };
let me = P.idle, meX = 0, meY = 0, J = null;            // 演出中主角的姿勢、位置、關節
let swords = [], sev = null;                            // 插著的刀、幻影被切開的樣子
function sample(dt) {
  if (!move) { me = player.pose || P.idle; meX = meY = 0; return; }
  for (const [a, b] of move.skip || []) if (mt >= a && mt < b) mt = b;                               // 跳過一段時間
  const [x, h] = rootAt(move.keys, mt); meX = x * (ex - hx + 58); meY = -h; follow(PB, poseAt(move.keys, mt + LEAD), dt, move); me = toPose(PB, h > 60 ? .4 : 1, 0, strain(move.keys, mt));
}
function startMove(name) { move = typeof name === 'string' ? MOVES.find(m => m.name === name) : name; mt = 0; fired = {}; sev = null; swords = []; foe.gone = 0; lp = [ex + 10, gy - 60]; stop = 0; bY = bX = 0; TRAIL.fox.length = TRAIL.boss.length = 0; }

// ---------- 連斬 ----------
const FLURRY = [                                       // 前四刀：[時間, 火星方向, 刀光的樣子]。一刀比一刀大，每一刀的弧線都跟手的動作同方向
  [.17, .5, { w: 88, h: 84, life: .5, ax: [-2.5, .7, .6, .5] }], [.33, -1, { w: 96, h: 92, life: .52, ax: [1.2, -1.7, .64, .52] }],
  [.45, 0, { w: 122, h: 26, life: .42, ax: [3.05, -.05, .95, .42] }], [.575, -.1, { w: 124, h: 40, rot: -.1, life: .56, ax: [3.5, -.5, .72, .56] }]];
function comboEvents(dt) {
  const X = hx + 98, [fxx, fyy] = [ex - 6, gy - 76];
  once('d', .125, () => { splash(hx - 14, 20, 300, -1); punch(4, 0); });
  FLURRY.forEach(([t, dir, A], i) => { once('a' + i, t - .022, () => flameArc({ x: X + (i === 2 ? 30 : i === 3 ? 16 : 6), y: gy - (i === 3 ? 62 : 72), ...A })); once('h' + i, t + .008, () => { const x = fxx + 8 + rand(-8, 10), y = fyy + rand(-14, 14); steel(x, y, 46 + i * 8, [.62, -1, .02, -.12][i], 2.8); sparks(x, y, 26 + i * 9, 360 + i * 45, dir, .9); splash(fxx + rand(-14, 14), 4 + i * 3, 170 + i * 40, .5); if (i === 3) groundFire(fxx + 6, 40, 24, .45, .04, .8); chop(56 + i * 20, .03, 4 + i, [3, -4, 0, -1][i]); }); });
  // 第五刀：跳起來劈下去
  once('s4', .775, () => flameArc({ x: X + 18, y: gy - 78, w: 116, h: 110, rot: .12, life: .62, ax: [-2.7, .95, .74, .62] }));
  once('h4', .805, () => { steel(fxx + 8, fyy, 74, .95, 3.4); sparks(fxx + 6, fyy, 64, 500, .7, 1); splash(fxx, 22, 340, .6); groundFire(fxx + 12, 62, 38, .7, .05, .9); water(fxx, 60, 44, .6, 0, { beh: 1 }); chop(150, .075, 7, 11); });
  once('back', .96, () => { splash(hx + 110, 10, 240, -1); });
  once('dn', 1.15, () => { splash(hx + 18, 12, 240, -.8); PB.qs += 2.4; });
  if (mt > 1.16 && mt < 1.3 && Math.random() < dt * 80) splash(hx + rand(-20, 26), 1, 110, 0);
  once('go', 1.305, () => { snapCam(vw / 2 + 24, gy - 84, 1.06); splash(hx, 34, 460, -1); water(hx - 6, 54, 50, .55, 0); });
  // 最後一刀：整個人衝過去
  once('f0', 1.322, () => flameArc({ x: ex + 2, y: gy - 172, w: 292, h: 156, rot: -.2, life: .62, ax: [3.3, -.32, .56, .62], big: 1 }));
  once('f1', 1.352, () => { chop(300, .12, 18, 3, 1); steel(fxx + 10, fyy, 170, -.32, 5); });
  once('f2', 1.362, () => { sparks(fxx, fyy, 95, 760, -.25, 1.1); sparks(fxx, fyy + 20, 30, 480, -1.5, 1.2); splash(fxx + 10, 46, 560, .7); splash(fxx - 20, 22, 380, -.8); groundFire(ex + 14, 128, 46, .8, .09, .85); Q({ k: 14, x: ex + 20, y: gy - 92, w: 150, h: 90, life: 1.5, a: .5, ax: [1.67, 0, 0, 0], beh: 1 }); wave(fxx, fyy, .016, 1.1); });
  if (mt > 1.36 && mt < 1.66 && Math.random() < dt * 90) splash(J.wff[0], 3, 260, 1);                  // 煞車時腳邊的水
  once('fell', 1.94, () => { splash(ex - 18, 34, 380, 0); water(ex - 18, 64, 42, .7, 1); punch(0, 5); BB.qs += 3; });
  if (mt > 1.4 && mt < 1.9 && Math.random() < .22) add({ k: 'sp', x: ex + rand(-90, 130), y: gy - rand(4, 40), vx: rand(-14, 26), vy: -rand(50, 130), g: -40, drag: .7, size: rand(.5, 1.2), life: rand(.5, 1.1) });      // 餘燼往上飄
  light = Math.max(light, mt > 1.38 && mt < 2.06 ? .85 * (1 - ss(1.5, 2.06, mt)) * (.86 + .14 * Math.sin(clock * 31) * Math.sin(clock * 17)) : 0);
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
  once('fell', 1.66, () => { const x = ex + 60; BB.qs += 3; splash(x, 30, 360, .3); water(x, 56, 40, .6, 1); punch(0, 4); });
}

// ---------- 瞬斬：只有一刀，隔了一下才斷 ----------
const CUT_A = -.32;
function flashEvents(dt) {
  if (mt > .05 && mt < .2 && Math.random() < dt * 90) splash(hx + rand(-26, 20), 1, 90, 0);              // 用力時腳邊的水被震起來
  once('go', .2, () => { snapCam(vw / 2, gy - 74, 1.12); water(hx - 14, 74, 62, .75, 0); splash(hx - 6, 46, 520, -1); punch(12, 0); glow(vw / 2, gy - 60, 1.1);
    flameArc({ x: hx + 118, y: gy - 60, w: 176, h: 24, rot: 0, life: .6, ax: [3.05, -.05, .95, .6] }); steel(hx + 120, gy - 62, 190, 0, 2.6); groundFire(hx + 110, 128, 34, .95, .16, .9); });
  for (let i = 0; i < 10; i++) once('p' + i, .222 + i * .017, () => { splash(hx + 14 + i * 23, 7 + i, 300 + i * 18, i % 2 ? .5 : -.3); if (i % 3 === 1) water(hx + 14 + i * 23, 30, 34 + i * 3, .5, 0); sparks(hx + 20 + i * 23, gy - 60, 5, 260, -.2, .5); });     // 人已經過去了，水才沿著路線炸開
  once('cut', .27, () => { sev = { u: { x: 0, y: 0, r: 0, vx: -90, vy: 10, vr: -1.5 }, d: { x: 0, y: 0, r: 0, vx: 34, vy: -40, vr: .7 }, free: 0 }; steel(ex, gy - 74, 104, CUT_A, 2.2); sparks(ex + 10, gy - 76, 34, 560, CUT_A, .35); foe.va += 1; stop = .05 * HITSTOP; glow(ex, gy - 74, 1.2); });
  if (mt > .27 && mt < .52 && Math.random() < dt * 90) splash(J.wff[0], 4, 260, 1);                      // 煞車
  once('zoom', .62, () => snapCam(ex + 46, gy - 70, 1.45));
  once('click', .92, () => { const [x, y] = J.wf; steel(x, y, 26, -.3, 2.4); sparks(x, y, 7, 150, -1.2, .8); glow(x, y, .7); punch(0, 2); });
  if (sev && !sev.free) sev.u.x = -30 * Math.pow(clamp((mt - .97) / .3, 0, 1), 1.7), sev.u.y = sev.u.x * Math.tan(CUT_A);
  once('slip', .98, () => { snapCam(ex + 14, gy - 78, 1.34); flameArc({ x: ex, y: gy - 74, w: 78, h: 11, rot: CUT_A, life: .5, ax: [3.05, -.05, .95, .5] }); sparks(ex - 30, gy - 64, 30, 300, CUT_A + Math.PI, .4); glow(ex, gy - 74, 1); });
  if (mt > .98 && mt < 1.26 && Math.random() < dt * 90) { const k = rand(-50, 50); sparks(ex + k, gy - 74 + k * Math.sin(CUT_A), 2, 200, CUT_A + Math.PI, .5); }
  once('fall', 1.27, () => {
    if (sev) sev.free = 1; stop = .06 * HITSTOP; punch(-5, 7); drain(.4);
    scatter(58, 0, -50); sparks(ex, gy - 74, 60, 520, CUT_A, .7); sparks(ex, gy - 74, 30, 420, CUT_A + Math.PI, .7); groundFire(ex - 4, 74, 38, .7, .04, .85); steam(ex, gy - 80, 110, 76); glow(ex, gy - 66, 1.2); water(ex, 90, 52, .8, 1); splash(ex, 26, 400, 0); });
  once('jmp', 1.6, () => { splash(hx + 1.31 * 218, 16, 300, -.6); }); once('ld', 1.96, () => { splash(hx, 18, 300, 0); PB.qs += 3; });
  once('g', 1.56, () => gather(.3, 30, 170)); once('a', 1.8, () => { sev = null; appear(); splash(ex, 14, 220, 0); });
}

// ---------- 墜星：整個人從天上砸下來，主角是水 ----------
function ultEvents(dt) {
  if (mt > .3 && mt < 1.1) { const k = rand(.2, 1); for (let i = 0; i < 2; i++) add({ k: 'sp', x: lerp(J.wf[0], J.wt[0], k), y: lerp(J.wf[1], J.wt[1], k), vx: rand(-40, 40), vy: rand(-110, 10), g: -120, drag: 1, size: rand(.6, 1.5), life: rand(.3, .8) }); glow(J.wt[0], J.wt[1], .75); }
  once('jump', .65, () => { water(hx, 66, 88, .85, 0); water(hx, 110, 44, .8, 1); splash(hx, 60, 520, 0); punch(0, 9); });
  once('top', .84, () => snapCam(hx + 92, gy - 190, 1.26));
  once('dive', 1.06, () => { snapCam(vw / 2 + 30, gy - 96, 1.0); flameArc({ x: ex - 22, y: gy - 88, w: 118, h: 20, rot: 1.32, life: .5, ax: [3.05, -.05, .95, .5] }); steel(ex - 20, gy - 90, 170, 1.32, 3); });
  once('land', 1.12, () => { PB.qs += 5;
    chop(120, .1, 2, 24, 1); drain(.25);
    const x = ex - 4; sparks(x, gy - 40, 110, 820, -1.57, 1.2); glow(x + 6, gy - 22, 1.05); wave(x, gy - 60, .011, 1.5); groundFire(x, 92, 34, .7, .02, .85); splash(x, 90, 700, .75); splash(x, 90, 700, -.75);
    water(x, 200, 150, 1.35, 1, { beh: 1, a: 1 }); steam(x, gy - 90, 190, 110, .7); });
  once('l2', 1.17, () => { water(x2(), 300, 82, 1.45, 1, { a: .85 }); splash(x2(), 60, 520, 0); punch(0, 10); });
  once('l3', 1.27, () => { water(x2(), 74, 200, 1.1, 0, { beh: 1, a: 1 }); punch(0, 6); });
  once('up2', 2.54, () => splash(hx + 140, 14, 280, 0)); once('ld2', 2.9, () => { splash(hx, 18, 300, 0); PB.qs += 3; });
  once('fell', 1.92, () => { BB.qs += 3.4; const x = ex + 92; splash(x, 40, 440, .4); water(x, 72, 48, .7, 1); punch(0, 5); });
  if (mt > 1.4 && mt < 2.5) for (let i = 0; i < 3; i++) if (Math.random() < 1.2 - (mt - 1.4) * .9) add({ k: 'wet', x: x2() + rand(-1, 1) * rand(40, 300), y: gy - rand(150, 280), vx: rand(-20, 20), vy: rand(160, 340), g: 900, drag: .3, size: rand(.6, 1.7), life: rand(.45, .75) });      // 剛剛炸上去的水，變成雨落回來
}
const x2 = () => ex - 4;

// ---------- 裂空：變灰 → 黑幕亂斬 → 收刀 → 一線切開畫面 → 爆墨 ----------
const RIFT_A = .42, riftAt = () => !move ? -1 : move.name === RIFT ? mt : move.rift && mt >= move.rift ? mt - move.rift + 3.04 : -1;      // 斬線往右上傾斜的角度；大招會借用後半段（從 3.04 秒「一線切開」開始）
const on = (a, b) => { const q = riftAt(); return q > a && q < b; };
let shades = [], chunks = [], rMono = 0, rDim = 0;
const inkBlast = () => { chunks = Array.from({ length: 30 }, () => { const a = rand(0, TAU), d = rand(26, 190); return { a, d, s: rand(2, 9) * (d > 120 ? 1.7 : 1), r: rand(0, 6), v: rand(14, 46), p: Array.from({ length: 6 }, (_, i) => [i / 6 * TAU, rand(.55, 1.1)]), c: Math.random() < .2 }; }); };
function riftEvents(dt) {
  const [x, y] = foeAt();
  if (mt < .5 && Math.random() < dt * 110) splash(hx + rand(-34, 30), 1, 110, 0);
  once(1, .34, () => { steel(hx + 40, gy - 62, 130, -.1, 4); sparks(hx + 6, gy - 60, 26, 320, -.3, .8); });
  once(2, .5, () => { water(hx, 60, 72, .7, 0); splash(hx, 44, 460, 0); sparks(hx, gy - 60, 20, 360, -1.4, 1.2); punch(6, 0); });       // 人不見了，只剩水花
  // 六個影子：先圍住敵人，再一個一個衝過去；間隔故意不一樣長
  const SP = [[-128, 6, 'dash', 1], [120, -52, 'slam', -1], [-96, -104, 'slam', 1], [134, 0, 'dash', -1], [-20, -150, 'air', 1], [92, -128, 'strike', -1]], AT = [1.36, 1.47, 1.54, 1.69, 1.74, 1.79], AR = [[156, 84, -.05], [118, 112, -2.7], [160, 78, .7], [178, 32, .1], [84, 140, 1.4], [160, 104, 2.5]];
  SP.forEach(([dx, dy, p, f], i) => { once('s' + i, .62 + i * .07, () => { shades.push({ x: ex + dx, y: gy + dy, p, f, age: 0, i }); if (dy > -20) splash(ex + dx, 14, 240, -f); });
    once('r' + i, AT[i] - .1, () => { const s = shades.find(s => s.i === i); if (s) s.go = 0; });
    once('b' + i, AT[i], () => { const a = Math.atan2(y - (gy + dy - 50), x - (ex + dx)), [w, h, r] = AR[i], flat = h < 40; flameArc({ x: x + rand(-8, 8), y: y + rand(-14, 10), w, h, rot: flat ? r : a * .4, life: .5 + i * .03, ax: flat ? [3.05, -.05, .95, .5] : [i % 2 ? -2.6 : 1.1, i % 2 ? .8 : -1.6, Math.min(.7, .6 + i * .03), .55] }); steel(x, y, 110 + i * 12, a, 2 + i * .25); sparks(x, y, 56 + i * 9, 480 + i * 50, a, .6); chop(60 + i * 14, .03, Math.cos(a) * 6, Math.sin(a) * 6); }); });
  once(3, 2.0, () => { flameArc({ x: x - 4, y: y - 40, w: 270, h: 150, rot: -.2, life: .5, ax: [3.3, -.32, .5, .5] }); steel(x, y, 380, -.35, 4); sparks(x, y, 110, 860, -.35, .8); stop = .06 * HITSTOP; punch(16, -6); wave(x, y, .02); });
  once(4, 3.74, () => { stop = .12 * HITSTOP; punch(10, -14); if (!calm) quake(9); inkBlast(); });
  once('fell', 5.32, () => { BB.qs += 3; splash(ex - 14, 30, 380, 0); water(ex - 14, 60, 40, .6, 1); });
  once(5, 4.62, () => { chop(120, .04, 8, 8, 1); sparks(x, y, 90, 700, -1.2, 1.3); water(ex + 10, 150, 104, 1, 1); splash(ex + 10, 60, 560, .4); splash(ex, 40, 460, -.8); groundFire(ex + 8, 104, 40, .7, .06, .8); steam(ex + 10, gy - 84, 140, 90, .6); glow(ex, gy - 60, 1.25); });
}
function riftTick(dt) {                             // 這一招自己的畫面設定，不用一般的漸變
  if (!on(0, 9)) { shades = []; chunks = []; rMono = mono; rDim = dim; return; } const q = riftAt(), go = (v, t, s) => v + (t - v) * Math.min(1, dt * s);
  mono = rMono = go(rMono, q > .1 && q < 4.7 ? 1 : 0, 11); dim = rDim = go(rDim, q > 1.24 && q < 2.9 ? 1 : 0, q > 2.9 ? 60 : 16); bars = 0; for (const s of shades) { s.age += dt; if (s.go != null) s.go += dt; } shades = shades.filter(s => !(s.go > .2)); for (const k of chunks) { k.d += k.v * dt; k.r += dt * .5; }
}
const inkA = () => on(3.72, 5.4) ? ss(3.72, 3.76, riftAt()) * (calm ? .55 : 1) : 0, inkOut = () => -.25 + 1.5 * ss(4.55, 5.15, riftAt());
function oneShade(s, tone, a) {                        // 影子：先圍著她微微晃，再一個一個穿過去，砍完就散掉
  const [fx0] = foeAt(), g = s.go, q = g == null ? 0 : clamp(g / .17, 0, 1), e = q * q * (3 - 2 * q), back = g == null ? -10 * ss(.1, .7, s.age) : -10 * (1 - q), x = lerp(s.x + back * s.f, fx0 * 2 - s.x + s.f * 60, e), y = lerp(s.y, gy + (s.y - gy) * -.12 - 6, e) + Math.sin(s.age * 7 + s.i) * 2.5, v = g == null ? deepen(toVec(P[s.p]), toVec(P.idle), s.age) : toVec(P[q < .3 ? 'twist' : q < .62 ? 'cross' : 'crossF']), j = joints(toPose({ v, h: v[2], q: 0 }, 1.5, s.i, g == null ? .5 : 0), x, y), z = c;
  z.save(); if (s.f < 0) { z.translate(x * 2, 0); z.scale(-1, 1); } if (q > .12 && q < .8) { z.translate(x, y); z.scale(1.5, .88); z.translate(-x, -y); } if (tone) sprite(() => hero(j), x, y, 0, 0, a, tone); else { z.globalAlpha = a; sprite(() => hero(j), x, y, .5, 0); } z.restore();
}
const drawShades = () => { for (const s of shades) if (s.go == null) oneShade(s, '#05070c', .92 * Math.min(1, s.age * 9)); };
function shadeFx() {                                 // 衝過去的那一瞬間才看得清楚是誰，後面拖兩道火影
  for (const s of shades) if (s.go != null) { const f = 1 - ss(.11, .2, s.go), k = s.go; for (const [d, col, a] of [[.036, el.deep, .5], [.018, el.main, .34]]) { s.go = Math.max(0, k - d); c.globalCompositeOperation = 'lighter'; oneShade(s, css(col), a * f); } s.go = k; c.globalCompositeOperation = 'lighter'; oneShade(s, null, f); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; }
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
const riftRate = () => mt < .5 ? 1.5 : mt < 1.3 ? 1.75 : mt < 3.02 ? 1 : mt < 3.74 ? 1.35 : mt < 4.6 ? 1.25 : 1.6;
const moveRate = () => isM(RIFT) ? riftRate() : move && move.rate ? move.rate() : 1, timeScale = () => isM(ULT) && mt > 1.13 && mt < 1.2 ? .45 : move && move.slow ? move.slow() : 1;
function skillEvents(dt) { const n = move.name; if (n === COMBO) comboEvents(dt); if (n === '劍雨') rainEvents(); if (n === '瞬斬') flashEvents(dt); if (n === ULT) ultEvents(dt); if (n === RIFT) riftEvents(dt); if (move.events) move.events(dt); }
function skillCam() {                                 // 演出的鏡頭：誰是重點就靠近誰
  const m = vw / 2, h = vh / 2, n = move.name; if (move.camera) return move.camera();
  if (n === COMBO) return mt < .95 ? [m + 6, gy - 80, 1.24] : mt < 1.3 ? [hx + 56, gy - 70, 1.42] : mt < 1.96 ? [m + 26, gy - 92, 1.08] : [m, h, 1];
  if (n === '劍雨') return mt < .28 ? [hx + 60, gy - 92, 1.24] : mt < .9 ? [m + 22, gy - 98, 1.1] : mt < 1.09 ? [hx + 60, gy - 84, 1.36] : mt < 1.8 ? [m + 22, gy - 92, 1.08] : [m, h, 1];
  if (n === '瞬斬') return mt < .2 ? [hx + 30, gy - 62, 1.36] : mt < .6 ? [m + 22, gy - 76, 1.12] : mt < .96 ? [ex + 50, gy - 68, 1.55] : mt < 1.6 ? [ex + 10, gy - 78, 1.26] : [m, h, 1];
  if (n === RIFT) return mt < .5 ? [hx + 40, gy - 72, 1.3] : mt < 1.3 ? [m + 30, gy - 92, 1.06] : mt > 3.04 && mt < 3.74 ? [ex - 10, gy - 88, 1.12] : [m, h, 1];
  if (n === ULT) return mt < .62 ? [hx + 24, gy - 84, 1.45] : mt < .84 ? [m - 30, gy - 158, 1.0] : mt < 1.06 ? [hx + 104, gy - 190, 1.3] : mt < 2.3 ? [m + 26, gy - 104, 1.0] : [m, h, 1];
  return [m, h, 1];
}
function skillTick(dt) {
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
const PATH = { '瞬斬': [[.205, .265]], '連斬': [[.13, .165], [1.302, 1.345]] };                                    // 速度最快的那幾格，把人拉長
function drawSkillHero() {                                 // 速度最快的那幾格把人拉長（smear）
  const X = hx + meX, Y = gy + meY, dive = isM(ULT) && mt > 1.065 && mt < 1.115, s = (move.path || PATH[move.name] || []).some(([a, b]) => mt > a && mt < b); if (move.hide && move.hide()) return; if (on(.52, 3.03) && isM(RIFT)) return; if (!s && !dive) { sprite(() => hero(J), X, Y, Math.min(.42, light * .28), 0); return; }
  c.save(); c.translate(X, Y); c.scale(dive ? .8 : 1.65, dive ? 1.45 : .86); c.translate(-X, -Y); sprite(() => hero(J), X, Y, 0, 0); c.restore();
}
function swordFx() {
  for (const s of swords) { const X = Math.cos(s.a), Y = Math.sin(s.a), k = s.age < 0 ? 1 + s.age / .09 : 1, D = (1 - k) * 460, x = s.x - X * D, y = s.y - Y * D, L = s.L * .7; if (s.age < 0) line([[x, y], [x - X * 150, y - Y * 150]], s.L * .05, css(el.main, .5)); if (s.hot > .08 && y < gy + 30) { const y1 = Math.min(y, gy); line([[x - (y - y1) / Y * X, y1], [x - X * L * .6, y - Y * L * .6]], s.L * .035, css(heatC(s.hot), s.hot * .75)); } }
  if (isM(ULT) && mt > .28 && mt < 1.115) hotBlade(ss(.28, .5, mt));
}
function hotBlade(k) { const a = [lerp(J.wf[0], J.wt[0], .16), lerp(J.wf[1], J.wt[1], .16)]; line([a, J.wt], 4, css(el.deep, .5 * k)); line([a, J.wt], 1.8, css(el.main, .9 * k)); line([a, J.wt], .7, css(el.core, k)); }      // 刀身燒起來
