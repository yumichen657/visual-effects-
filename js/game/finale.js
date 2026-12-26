// ==================== 終幕：最後一擊（約 10 秒）====================
// 時間（秒）：0 兩個人掉進湖裡，畫面一黑，橋不見了
//   → .8 主角燃起九條尾巴 → 1.5 她張開血翼飛上天 → 2.3 滿天的巨刀，全部對準主角
//   → 3.45 主角迎著刀雨往前衝，每一條尾巴彈開一把刀（九下，越來越快），火全部收進刀裡
//   → 5.7 月亮前面，她俯衝、主角起跳，兩個影子交錯 → 6.5 落地，安靜
//   → 7.2 月亮被切成兩半，慢慢滑開，後面是原本的白月亮 → 7.6 血翼碎掉，她跪下
//   → 8.3 她化成蝙蝠飛回月亮 → 9.7 收刀
const FIN = { tails: [], sw: [], wing: 0, big: 0, cut: 0, sil: 0, hot: 0 };                    // sw 天上的刀、big 月亮放大、cut 月亮切開多少、sil 變成黑影多少、hot 刀有多燙
const CLANG = [3.62, 3.98, 4.3, 4.58, 4.82, 5.03, 5.21, 5.37, 5.52];                              // 九下彈刀的時間，越來越快
const RUN = i => -1.9 + 1.95 * Math.pow((i + 1) / 9, .92);                                        // 彈第 i 把刀的時候跑到哪裡
let MOONAT = null;                                       // 月亮畫在畫面的哪裡（main.js 的 drawRedMoon 每一格會更新）
const MOONCUT = -.36;                                   // 月亮被切開的角度
const bossShade = (col, a) => { if (foe.gone) return; const v = foe.vis; foe.vis = a; bossSprite(col); foe.vis = v; };      // 把她畫成一個黑影
const foxHip = () => [J.hip[0] - 6, J.hip[1] - 2], foxX = t => hx + rootAt(FINALE.keys, t)[0] * (ex - hx + 58);
function growTails() {                                 // 九條火尾：每一條都是一道彎彎的火，從腰後面長出來
  FIN.tails = Array.from({ length: 9 }, (_, i) => { const s = i % 2 ? 1 : -1, len = 122 + (i * 37) % 56, th0 = 2.86 + i * .27; return Q({ k: 13, x: 0, y: 0, w: 10, h: 10, life: .7, a: 0, beh: 1, ax: s > 0 ? [-.66, .66, .36, .7] : [.66, -.66, .36, .7], i, s, len, th0, t0: mt, burn: 0, upd(q) {
    if (q.burn) return; const g = 1 - Math.pow(1 - clamp((mt - q.t0 - i * .045) / .36, 0, 1), 3), run1 = mt > 3.45 ? 1 : 0, th = th0 + (run1 ? (Math.PI - th0) * .45 : 0) + Math.sin(clock * (2.9 + 5 * run1) - i * .62) * .13 + Math.sin(clock * 5.3 + i * 1.9) * .035 + clamp(PB.s[0] * .0011 + PB.s[2] * .02, -.3, .3) * (.6 + i * .07), r = q.len * g / 1.12 + .1, rot = s > 0 ? th - Math.PI / 2 : th + Math.PI / 2, a0 = q.ax[0], C = Math.cos(rot), Z = Math.sin(rot), X = Math.cos(a0) * r * .965, Y = Math.sin(a0) * r * .965, [hx0, hy0] = foxHip(); q.w = q.h = r; q.rot = rot; q.x = hx0 - (X * C - Y * Z); q.y = hy0 - (X * Z + Y * C); q.a = g; q.age = .075 + .03 * Math.sin(clock * 21 + i * 2); } }); });
}
function hangSwords() {                                // 天上的刀：前九把會被尾巴彈開，其他的砸進湖裡
  const m = vw / 2; FIN.sw = []; for (let i = 0; i < 40; i++) {
    const hit = i < 9 ? i : -1, x0 = m - 420 + ((i * 137.5) % 900), y0 = gy - 190 - 210 * H1(i * 3.7) - (hit < 0 ? 26 : 0), T = hit >= 0 ? CLANG[hit] : 3.5 + 2.05 * H1(i * 5.3), fx = foxX(T), near = (H1(i * 8.1) < .5 ? -1 : 1) * (74 + 150 * H1(i * 2.2)), tx = hit >= 0 ? fx + 40 : fx + near, ty = hit >= 0 ? gy - 78 - 12 * (i % 3) : gy + 10;
    FIN.sw.push({ i, hit, x0, y0, T, tx, ty, L: 104 + 66 * H1(i * 1.3), t0: 2.34 + .95 * (.7 * Math.abs(x0 - (ex + 90)) / 520 + .3 * H1(i * 9.9)), a: Math.atan2(ty - y0, tx - x0) });
  }
}
function swordAt(s) {                                  // 這把刀現在在哪裡：浮著 → 往後縮一下 → 射出去 → 彈開或插進水裡
  if (mt < s.t0) return null; const go = s.T - .26, C = Math.cos(s.a), Z = Math.sin(s.a), k = ss(s.t0, s.t0 + .13, mt); let x = s.x0, y = s.y0 + Math.sin(clock * 2.3 + s.i) * 3, a = s.a, al = 1;
  if (mt < go) { const b = 26 * ss(go - .22, go - .02, mt) - 18 * (1 - k); x -= C * b; y -= Z * b; }
  else if (mt < s.T) { const q = Math.pow((mt - go) / .26, 1.6); x = lerp(s.x0 - C * 26, s.tx, q); y = lerp(s.y0 - Z * 26, s.ty, q); }
  else if (s.hit >= 0) { const t = mt - s.T, last = s.hit === 8; if (last ? t > .3 : t > .8) return null; x = last ? lerp(s.tx, ex + 96, t / .3) : s.tx + (180 + 260 * H1(s.i * 4.4)) * (s.i % 3 === 1 ? -1 : 1) * t; y = last ? lerp(s.ty, gy - 200, t / .3) : s.ty - (460 + 140 * H1(s.i)) * t + 560 * t * t; a = s.a + (s.i % 2 ? 17 : -19) * t; al = last ? 1 : 1 - ss(.5, .8, t); }
  else { const t = mt - s.T; if (t > 1.5) return null; x = s.tx; y = s.ty + 40 * ss(.5, 1.5, t); al = 1 - ss(1, 1.5, t); a = s.a + Math.sin(t * 60) * Math.exp(-t * 9) * .06; }
  return [x, y, a, s.L * k, al];
}
const FINALE = {
  name: '終幕', dur: 10.3, snap: 1, path: [[6.03, 6.1]],
  wide: 1, slow: () => mt > 6.06 && mt < 6.17 ? .3 : mt > 5.52 && mt < 5.56 ? .5 : 1, dim: () => 0,
  keys: (() => {
    const K = [[0, 'crouch', 0], [.3, 'twist', 0], [.5, 'twist', -1.9], [.72, 'low', -1.92], [.84, 'rise', -1.9], [.94, 'riseF', -1.9], [1.2, 'raise', -1.92], [2.4, 'raise', -1.92], [2.75, 'guard', -1.92], [3.2, 'coil', -1.96], [3.44, 'coil', -2.0]], C = [['twist', 'cross', 'crossF'], ['low', 'rise', 'riseF'], ['high', 'strike', 'follow']];
    CLANG.forEach((t, i) => { const X = RUN(i), gap = i ? t - CLANG[i - 1] : .3, d = Math.min(.07, gap * .42), [a, b, f] = C[i % 3]; if (gap > .26) K.push([t - gap * .5, 'dash', X - .1]); K.push([t - d, a, X - .03], [t, b, X, 0, i === 3 || i === 7 ? { s: TAU } : undefined], [t + Math.min(.06, gap * .3), f, X + .01]); });
    return [...K, [5.7, 'twist', .06], [5.8, 'crouch', .04], [5.95, 'crouch', .02], [6.0, 'low', .08, 14], [6.08, 'cross', .52, 92], [6.16, 'crossF', .74, 104], [6.32, 'crossF', 1.05, 78], [6.5, 'land', 1.3, 0], [6.7, 'crossF', 1.32, 0], [9.15, 'crossF', 1.32, 0], [9.3, 'flick', 1.32], [9.52, 'flick', 1.32], [9.74, 'noto', 1.32], [10.3, 'noto', 1.32]].map(k => k.filter(v => v !== undefined));
  })(),
  foe: [[0, 'kneel', 0], [.3, 'guard', 0], [.5, 'curl', 90], [1.42, 'curl', 90], [1.56, 'burst', 92, 44], [1.95, 'burst', 92, 118], [2.25, 'raise', 90, 146], [3.3, 'raise', 90, 152], [3.38, 'castD', 88, 150], [3.9, 'castD', 90, 152], [4.05, 'raise', 90, 156], [4.2, 'castD', 90, 152], [4.7, 'castD', 90, 154], [4.82, 'raise', 90, 158], [4.92, 'castD', 90, 154], [5.6, 'castD', 90, 154], [5.68, 'hurt', 104, 160], [5.82, 'curl', 100, 176], [5.95, 'high', 96, 186], [6.02, 'high', 60, 160], [6.1, 'strike', -34, 92], [6.18, 'follow', -78, 70], [6.42, 'land', -214, 0], [6.6, 'follow', -220, 0], [7.5, 'follow', -220, 0], [7.56, 'hurt', -222, 0], [7.8, 'hurt', -222, 0], [8, 'kneel', -222, 0], [10.3, 'kneel', -222, 0]],
  camera() {
    const m = vw / 2, t = mt; if (t < .5) return [m, gy - 84, 1.12]; if (t < 1.44) return [hx - 404, gy - 96, 1.24]; if (t < 2.28) return [ex + 90, gy - 62 - (bossPos()[1] - gy) * -.7, 1.12]; if (t < 3.44) return [m - 128, gy - 168, .6]; if (t < 5.66) return [hx + meX + 74, gy - 116, .96]; if (t < 7.15) return [m + 24, gy - 146, .96 + .05 * ss(6.5, 7.1, t)]; if (t < 9.1) return [m + 14, gy - 138, .96]; return [m + 60, gy - 104, 1.1];
  },
  events(dt) {
    const m = vw / 2, bx = ex + bX, up = (v, t, s) => v + (t - v) * Math.min(1, dt * s), fx = hx + meX; const red = mt < 7.5; G.blood = up(G.blood, red ? 1 : 0, red ? 2.5 : 1.7); G.moon = up(G.moon, mt > .5 && mt < 8.8 ? 1 : 0, 3); FIN.big = mt > 5.66 && mt < 9 ? up(FIN.big, 1, 14) : up(FIN.big, 0, 3); FIN.sil = mt > 5.72 && mt < 7.3 ? up(FIN.sil, 1, 12) : up(FIN.sil, 0, 3);
    if (mt < 1) dim = mt < .5 ? ss(.26, .42, mt) : 1 - ss(.56, .74, mt);                            // 畫面全黑的那一下，換到沒有橋的湖心
    once('in', .02, () => { splash(ex, 30, 420, .3); Object.assign(FIN, { tails: [], sw: [], wing: 0, big: 0, cut: 0, sil: 0, hot: 0 }); }); once('bare', .48, () => { G.noFloor = 1; }); once('c0', .52, () => snapCam(hx - 404, gy - 90, 1.3));
    // ---- 主角：九尾 ----
    once('f0', .8, () => { water(fx, 120, 90, 1, 1); splash(fx, 50, 520, 0); punch(0, -8); wave(fx, gy - 50, .012, 1.2); }); once('f1', .86, growTails);
    if (mt > .86 && mt < 5.5) { const [x, y] = foxHip(); if (Math.random() < dt * 70) { const a = rand(2.8, 5.2), d = rand(40, 130); add({ k: 'sp', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: rand(-30, 30), vy: -rand(60, 170), g: -90, drag: .8, size: rand(.6, 1.6), life: rand(.4, 1) }); } if (mt < 1.5 || mt > 3.4) glow(x - 20, y - 40, .8); if (Math.random() < dt * 16) splash(x + rand(-70, 60), 3, 220, 0); }
    // ---- 她：張開血翼飛上天，滿天的刀 ----
    once('b0', 1.5, () => { snapCam(ex + 90, gy - 104, 1.14); water(bx, 130, 104, 1, 1, { col: BLOOD }); splash(bx, 60, 560, 0); punch(0, -9); wave(bx, gy - 60, .014, 1.3); for (let i = 0; i < 46; i++) bats.push({ x: bx + rand(-190, 190), y: gy - rand(0, 14), vx: rand(-160, 160), vy: -rand(240, 560), s: rand(4, 10), ph: rand(0, 9), age: 0, life: rand(.7, 1.5) }); });
    if (mt > 1.5 && mt < 7.5) { FIN.wing = up(FIN.wing, mt > 5.95 && mt < 6.4 ? .55 : 1, 7); const [x, y] = bossPos(); if (mt < 5.6) { redGlow(x, y - 60, .9); if (Math.random() < dt * 50) inRed(() => sparks(x + rand(-120, 120), y - rand(0, 130), 1, 160, -1.57, 1)); } }
    once('sk', 2.28, () => { hangSwords(); snapCam(m - 122, gy - 160, .64); }); FIN.sw.forEach(s => once('s' + s.i, s.t0, () => { inRed(() => sparks(s.x0, s.y0, 5, 260, s.a, .6)); redSteel(s.x0, s.y0, s.L * .8, s.a, 4); redGlow(s.x0, s.y0, .5); }));
    once('cast', 3.34, () => { const [x, y] = bossPos(); punch(-6, 9); if (!calm) quake(5); redGlow(x, y - 60, 1.5); wave(x, y - 60, .016, 1.5); BB.qs -= 4; });
    // ---- 刀雨：一條尾巴彈開一把 ----
    once('dash', 3.45, () => { snapCam(fx + 60, gy - 116, .98); splash(fx - 20, 40, 560, -1); water(fx - 10, 80, 60, .7, 0); punch(10, 0); });
    if (mt > 3.45 && mt < 5.6) { if (Math.random() < dt * 90) splash(J.wff[0] + rand(-14, 14), 3, 260, -1); FIN.hot = up(FIN.hot, 1, 1); }
    for (const s of FIN.sw) if (s.hit < 0) once('d' + s.i, s.T, () => { splash(s.tx, 16, 430, 0); water(s.tx, 44, 62, .7, s.i % 2); punch(0, 3); inRed(() => sparks(s.tx, gy - 6, 10, 320, -1.57, .7)); redGlow(s.tx, gy - 20, .5); });
      else once('k' + s.hit, s.T - .008, () => {
        const i = s.hit, k = i / 8, q = FIN.tails[i], x = s.tx - 4, y = s.ty, v = i % 2 ? 1 : -1; if (q) { q.burn = 1; q.age = .2; }
        flameArc({ x: fx - 6, y: gy - 70, w: 96 + 30 * k, h: 92 + 26 * k, life: .46, ax: v > 0 ? [2.9, -.75, .6, .46] : [3.4, 7.0, .6, .46] }); flameArc({ x: fx + 8, y: gy - 66, w: 72, h: 66, life: .34, ax: v > 0 ? [-2.4, .7, .6, .34] : [1.4, -1.4, .6, .34] }); steel(x, y, 120 + 60 * k, [.7, -.9, .25][i % 3], 4.4); steel(x, y, 80, [-.6, .5, 1.2][i % 3], 3); sparks(x, y, 44 + 5 * i, 640 + 30 * i, -.5, 1.2); inRed(() => sparks(x, y, 18, 480, -.4, 1.3)); splash(fx + 20, 14, 420, .5); glow(x, y, 1.2 + .5 * k); stop = (.03 + .012 * k) * HITSTOP; punch(6 + 5 * k, i % 2 ? -4 : 4); if (!calm) ca = .012 + .02 * k; PB.qs += v * 2; FIN.hot = (i + 1) / 9;
      });
    once('back', 5.8, () => { const [x, y] = bossPos(); inRed(() => sparks(x, y - 70, 50, 640, -.6, 1.3)); steel(x, y - 70, 130, .5, 4); glow(x, y - 70, 1.3); punch(8, -6); foe.hurt = .6; drain(.12); for (let i = 0; i < 18; i++) { const a = rand(0, TAU), v = rand(120, 460); bats.push({ x, y: y - 60, vx: Math.cos(a) * v + 80, vy: Math.sin(a) * v, s: rand(4, 10), ph: rand(0, 9), age: 0, life: rand(.4, .8) }); } });      // 最後一把彈回去打中她
    // ---- 月亮前面交錯 ----
    once('mn', 5.66, () => snapCam(m + 24, gy - 142, .95));
    once('jp', 5.99, () => { splash(hx + 6, 60, 620, .3); water(hx + 6, 90, 110, .9, 1); punch(0, -8); });
    once('x', 6.075, () => { const x = m + 20, y = gy - 150; stop = .11 * HITSTOP; punch(16, -8); flash = calm ? .15 : .55; if (!calm) quake(9); ca = calm ? 0 : .045; wave(x, y, .03, 1.7); steel(x, y, 520, MOONCUT, 8); redSteel(x, y, 420, .62, 7); flameArc({ x: x + 6, y: y + 8, w: 250, h: 74, rot: MOONCUT, life: .8, ax: [3.3, -.32, .6, .8], big: 1 }); redArc({ x: x - 6, y: y + 4, w: 210, h: 66, rot: .62 + Math.PI, life: .7, ax: [3.3, -.32, .6, .7] }); sparks(x, y, 150, 900, MOONCUT, 1.1); inRed(() => sparks(x, y, 110, 820, .62 + Math.PI, 1)); glow(x, y, 1.8); });
    once('l1', 6.42, () => { const x = ex - 214; splash(x, 40, 440, -.4); water(x, 70, 50, .8, 1); punch(-3, 5); BB.qs += 3; }); once('l2', 6.5, () => { const x = foxX(6.5); splash(x, 40, 440, .4); water(x, 70, 50, .8, 0); punch(3, 5); PB.qs += 3; });
    if (mt > 6.6 && mt < 7.2 && Math.random() < dt * 20) add({ k: 'wet', x: m + rand(-300, 300), y: gy - rand(120, 280), vx: 0, vy: rand(40, 120), g: 500, drag: .3, size: rand(.6, 1.5), life: rand(.5, .9) });      // 只剩水滴在落
    // ---- 月亮斷了，她也斷了 ----
    once('cut', 7.2, () => { const [x, y] = moonSpot(); FIN.cut = .001; steel(x, y, 330, MOONCUT, 5); glow(x, y, .9); punch(0, 2); }); if (FIN.cut) FIN.cut = clamp((mt - 7.34) / 1.5, .001, 1);
    once('br', 7.56, () => { const [x, y] = bossPos(); FIN.wing = 0; foe.hp = 0; stop = .07 * HITSTOP; sparks(x, y - 74, 110, 760, Math.PI - .3, 1.1); inRed(() => sparks(x, y - 74, 90, 700, -1.57, 1.6)); steel(x, y - 74, 190, MOONCUT, 5); flameArc({ x, y: y - 70, w: 130, h: 120, life: .6, ax: [2.6, -.9, .7, .6] }); punch(-10, -4); if (!calm) quake(6); glow(x, y - 74, 1.5); splash(x, 40, 460, 0); groundFire(x, 80, 30, .7, .05, .8); for (let i = 0; i < 70; i++) { const a = rand(0, TAU), d = rand(20, 170); bats.push({ x: x + Math.cos(a) * d, y: y - 90 + Math.sin(a) * d * .8, vx: Math.cos(a) * 240 - 60, vy: Math.sin(a) * 220 - 60, s: rand(5, 12), ph: rand(0, 9), age: 0, life: rand(.5, 1.2) }); } });
    once('kn', 7.98, () => { splash(bx, 24, 300, 0); water(bx, 60, 36, .6, 1); });
    if (mt > 8.3 && mt < 9.1 && Math.random() < dt * 90) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 8), ph: rand(0, 9), age: 0, life: rand(.9, 1.5), home: moonSpot }); }      // 化成蝙蝠，飛回月亮裡
    once('by', 8.75, () => { foe.gone = 1; for (let i = 0; i < 38; i++) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 9), ph: rand(0, 9), age: 0, life: rand(.8, 1.5), home: moonSpot }); } splash(bx, 12, 180, 0); });
    if (mt > 7.6 && Math.random() < dt * 14) add({ k: 'sp', x: m + rand(-320, 320), y: gy - rand(4, 60), vx: rand(-14, 14), vy: -rand(30, 90), g: -20, drag: .5, size: rand(.6, 1.4), life: rand(.8, 1.8) });
    if (mt > 6.6) FIN.hot = up(FIN.hot, 0, mt > 9.2 ? 6 : .5); once('fl', 9.28, () => { const [x, y] = J.wt; sparks(x, y, 16, 300, .3, .6); splash(x, 6, 220, 0); }); once('cl', 9.78, () => { const [x, y] = J.wf; steel(x, y, 34, -.3, 2.8); sparks(x, y, 9, 170, -1.2, .8); glow(x, y, .6); });
  },
  back() {
    for (const s of FIN.sw) { const q = swordAt(s); if (!q) continue; c.save(); c.globalAlpha *= q[4]; if (s.hit < 0 && mt > s.T) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3002); c.clip(); } drawGreat(q[0], q[1], q[2], q[3], .72 + .28 * ss(s.T - .5, s.T, mt), BLOOD); c.restore(); }
    const [x, y] = bossW([BJ.sh[0] - 7, BJ.sh[1] + 6]); drawWings(x, y, FIN.wing, 1, -(BJ.rot + BJ.lean * .3)); 
  },
  front() { if (FIN.sil < .03) return; bossShade('#0a0104', FIN.sil); sprite(() => hero(J), hx + meX, gy + meY, 0, 0, FIN.sil, '#0a0104'); },      // 月亮前面只剩兩個黑影
  fx() {
    for (const s of FIN.sw) { const q = swordAt(s); if (!q || mt > s.T) continue; const C = Math.cos(q[2]), Z = Math.sin(q[2]), e = q[3] * .36; line([[q[0] - C * e * .6, q[1] - Z * e * .6], [q[0] + C * e, q[1] + Z * e]], 5.5, 'rgba(214,20,48,.55)'); line([[q[0] - C * e * .5, q[1] - Z * e * .5], [q[0] + C * e, q[1] + Z * e]], 1.6, 'rgba(255,120,128,.8)'); if (mt < s.T - .26) continue; shape([[q[0] + C * s.L * .4, q[1] + Z * s.L * .4], [q[0] + Z * 4, q[1] - C * 4], [q[0] - C * 190, q[1] - Z * 190], [q[0] - Z * 4, q[1] + C * 4]], 'rgba(255,90,104,.6)'); }      // 飛過來的時候拖著紅光
    if (FIN.wing > .03 && mt < 5.6) { const [x, y] = bossPos(); for (let i = 0; i < 16; i++) { const a = i * 2.4 + clock * .5, r = (110 + 60 * Math.sin(i * 2.4)) * FIN.wing; dot(x + Math.cos(a) * r, y - 60 + Math.sin(a) * r * .7, 1.6, css(BLOOD.main, .7)); } }
    if (FIN.hot > .03) hotBlade(FIN.hot);
  },
};
const moonSpot = () => { const m = MOONAT; return m ? [(m[0] - vw / 2) / cam.z + cam.x, (m[1] - vh / 2) / cam.z + cam.y] : [vw / 2 + 36, gy - 185]; };                   // 月亮現在在世界的哪裡
