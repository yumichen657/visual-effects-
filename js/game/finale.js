// ==================== 終幕：最後一次勾鎖之後，兩個人一起開大 ====================
// 時間（秒）：0 落水 → .3 畫面一黑，橋不見了（.5 直接跳到 1.3）→ 1.55 主角燃起九尾 → 2.12 她張開血翼 → 3.15 兩招正面撞上 → 3.95 被壓退 → 4.35 尾巴燒進刀裡、推回去
//            → 4.62 穿過去 → 4.86 一線切開、爆墨（借用「裂空」後半段）→ 7.2 她跪下，化成蝙蝠飛回月亮
const FIN = { tails: [], clash: 0, cx: 0, wing: 0 };
const finPush = t => t < 3.95 ? lerp(18, -64, ss(3.3, 3.95, t)) : lerp(-64, 118, Math.pow(clamp((t - 4.2) / .42, 0, 1), 2));      // 兩招相撞的位置：先被壓過來，再推回去
const foxHip = () => [J.hip[0] - 6, J.hip[1] - 2];
function growTails() {                                 // 九條火尾：每一條都是一道彎彎的火，從腰後面長出來
  FIN.tails = Array.from({ length: 9 }, (_, i) => { const s = i % 2 ? 1 : -1, len = 122 + (i * 37) % 56, th0 = 2.86 + i * .27; return Q({ k: 13, x: 0, y: 0, w: 10, h: 10, life: .7, a: 0, beh: 1, ax: s > 0 ? [-.66, .66, .36, .7] : [.66, -.66, .36, .7], i, s, len, th0, t0: mt, burn: 0, upd(q) {
    if (q.burn) return; const g = 1 - Math.pow(1 - clamp((mt - q.t0 - i * .055) / .4, 0, 1), 3), th = th0 + Math.sin(clock * 2.9 - i * .62) * .13 + Math.sin(clock * 5.3 + i * 1.9) * .035 + clamp(PB.s[0] * .0011 + PB.s[2] * .02, -.3, .3) * (.6 + i * .07), r = q.len * g / 1.12 + .1, rot = s > 0 ? th - Math.PI / 2 : th + Math.PI / 2, a0 = q.ax[0], C = Math.cos(rot), Z = Math.sin(rot), X = Math.cos(a0) * r * .965, Y = Math.sin(a0) * r * .965, [hx0, hy0] = foxHip(); q.w = q.h = r; q.rot = rot; q.x = hx0 - (X * C - Y * Z); q.y = hy0 - (X * Z + Y * C); q.a = mt > 2.12 && mt < 2.86 ? 0 : g; q.age = .075 + .03 * Math.sin(clock * 21 + i * 2); } }); });
}
const FINALE = {
  name: '終幕', dur: 9.1, snap: 1, rift: 4.86, path: [[4.63, 4.7]], skip: [[.5, 1.3]],
  wide: 1, rate: () => mt > 4.86 && mt < 6.6 ? 1.2 : 1, slow: () => mt > 4.6 && mt < 4.72 ? .7 : 1, dim: () => mt > 1.5 && mt < 3.1 ? .22 : 0,
  keys: [[0, 'crouch', 0], [.3, 'twist', 0], [.5, 'twist', -.4], [1.3, 'twist', -.4], [1.48, 'low', -.4], [1.6, 'rise', -.38], [1.7, 'riseF', -.38], [1.95, 'raise', -.4], [2.9, 'raise', -.4], [3.0, 'coil', -.44], [3.12, 'coil', -.47], [3.18, 'strike', -.3], [3.95, 'press', -.46], [4.2, 'press', -.46], [4.32, 'thrust', -.26], [4.48, 'thrust', -.1], [4.55, 'twist', -.12], [4.63, 'iaiset', -.16], [4.7, 'cross', 1.42], [4.79, 'crossF', 1.52], [5.2, 'crossF', 1.58], [7.3, 'crossF', 1.58], [7.6, 'flick', 1.58], [7.9, 'flick', 1.58], [8.3, 'noto', 1.58], [9.1, 'noto', 1.58]],
  foe: [[0, 'kneel', 0], [.3, 'guard', 0], [.5, 'curl', 74], [1.3, 'curl', 74], [2.06, 'curl', 74], [2.15, 'burst', 76, 40], [2.5, 'burst', 77, 58], [2.8, 'raise', 78, 62], [3.04, 'high', 78, 74], [3.12, 'high', 78, 74], [3.18, 'strike', 70, 14], [3.95, 'press', 58, 4], [4.2, 'press', 58, 4], [4.4, 'guard', 74, 0], [4.62, 'guard', 84, 0], [4.74, 'hurt', 84, 0], [6.55, 'hurt', 84, 0], [6.65, 'tumble', 82, 30, { r: -.8 }], [6.84, 'fly', 80, 34, { r: -.5 }], [7.06, 'land', 78, 0], [7.5, 'kneel', 78, 0], [9.1, 'kneel', 78, 0]],
  camera() {
    const m = vw / 2, t = mt; if (t < .4) return [m, gy - 84, 1.12]; if (t < 1.5) return [m - 10, gy - 118, .96]; if (t < 2.12) return [hx - 92, gy - 92, 1.26]; if (t < 2.9) return [ex + 112, gy - 126, 1.1];
    if (t < 3.14) return [m - 14, gy - 112, .94]; if (t < 4.6) return [m + finPush(t) * .5 - 10, gy - 92, 1.12 + .1 * ss(3.2, 4.5, t)]; if (t < 6.6) return [m + 20, gy - 112, .98]; if (t < 7.3) return [m + 40, gy - 88, 1.12]; return [m + 30, gy - 118, .98];
  },
  events(dt) {
    const m = vw / 2, bx = ex + bX, up = (v, t, s) => v + (t - v) * Math.min(1, dt * s); if (mt < 7.3) { G.blood = up(G.blood, 1, 2.5); G.moon = up(G.moon, mt > 1.2 ? 1 : 0, 3); } else { G.blood = up(G.blood, 0, 2.2); G.moon = up(G.moon, 0, 2.6); }
    once('in', .02, () => { splash(ex, 30, 420, .3); FIN.wing = 0; FIN.tails = []; FIN.clash = 0; });
    once('bare', .5, () => { G.noFloor = 1; }); if (mt < 1.6) dim = mt < 1 ? ss(.26, .44, mt) : 1 - ss(1.34, 1.52, mt);      // 畫面全黑的那一下，換到沒有橋的湖心
    // ---- 主角：九尾 ----
    once('f0', 1.52, () => { snapCam(hx - 92, gy - 90, 1.2); water(hx - 88, 120, 90, 1, 1); splash(hx - 88, 50, 520, 0); punch(0, -8); wave(hx - 88, gy - 50, .012, 1.2); });
    once('f1', 1.6, growTails); if (mt > 1.6 && mt < 4.5) { const [x, y] = foxHip(); if (Math.random() < dt * 70) { const a = rand(2.8, 5.2), d = rand(40, 130); add({ k: 'sp', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: rand(-30, 30), vy: -rand(60, 170), g: -90, drag: .8, size: rand(.6, 1.6), life: rand(.4, 1) }); } glow(x - 20, y - 40, mt < 3.1 ? .95 : .6); if (Math.random() < dt * 16) splash(x + rand(-70, 60), 3, 220, 0); }
    // ---- 她：血翼 ----
    once('b0', 2.12, () => { snapCam(ex + 112, gy - 112, 1.2); water(bx, 130, 104, 1, 1, { col: BLOOD }); splash(bx, 60, 560, 0); punch(0, -9); wave(bx, gy - 60, .014, 1.3); for (let i = 0; i < 46; i++) bats.push({ x: bx + rand(-190, 190), y: gy - rand(0, 14), vx: rand(-160, 160), vy: -rand(240, 560), s: rand(4, 10), ph: rand(0, 9), age: 0, life: rand(.7, 1.5) }); });
    if (mt > 2.12 && mt < 4.62) { FIN.wing = up(FIN.wing, 1, 7); if (mt < 3.1) { redGlow(bx, gy - 120, .9); if (Math.random() < dt * 60) inRed(() => sparks(bx + rand(-130, 130), gy - rand(60, 230), 1, 160, -1.57, 1)); } } 
    // ---- 正面相撞 ----
    once('w', 3.1, () => { snapCam(m - 10, gy - 104, .98); });
    once('hit', 3.2, () => { FIN.clash = 1; const X = m + 18; stop = .07 * HITSTOP; punch(10, -8); wave(X, gy - 70, .026, 1.4); sparks(X, gy - 70, 120, 900, -1.57, 2); inRed(() => sparks(X, gy - 70, 90, 860, -1.57, 2)); water(X, 170, 150, 1.1, 1, { beh: 1 }); splash(X, 80, 700, 0); glow(X, gy - 70, 1.7); if (!calm) quake(8); });
    if (mt > 3.2 && mt < 4.62) { const X = m + finPush(mt), k = ss(3.9, 4.5, mt); if (Math.random() < dt * 60) { sparks(X, gy - rand(20, 150), 5, 620, Math.PI + rand(-.6, .6), .5); inRed(() => sparks(X, gy - rand(20, 150), 5, 620, rand(-.6, .6), .5)); splash(X + rand(-20, 20), 5, 460, rand(-1, 1)); }
      FIN.wt = (FIN.wt || 0) - dt; if (FIN.wt <= 0) { FIN.wt = .13; const s = rand(-1, 1); const w1 = 70 + 34 * k, w2 = 82 - 26 * k; flameArc({ x: X - w1 * .9, y: gy - 74 + rand(-6, 6), w: w1, h: 108 + 26 * k, life: .42, ax: s > 0 ? [-1.45, 1.45, .62, .42] : [1.45, -1.45, .62, .42] }); redArc({ x: X + w2 * .9, y: gy - 74 + rand(-6, 6), w: w2, h: 116 - 24 * k, life: .42, ax: s > 0 ? [Math.PI + 1.45, Math.PI - 1.45, .62, .42] : [Math.PI - 1.45, Math.PI + 1.45, .62, .42] }); water(X + rand(-14, 14), 56, 80 + 30 * k, .6, 0, { beh: 1 }); if (!calm) { punch((mt < 4.2 ? -3 : 4), rand(-3, 3)); } }
      light = Math.max(light, 1.1 + .35 * Math.sin(clock * 53)); lp = [X, gy - 74]; lightEl = mt < 4.15 ? BLOOD : null; }
    FIN.tails.forEach((q, i) => once('t' + i, 4.0 + i * .055, () => { q.burn = 1; q.age = .16; const [x, y] = J.wf; flameArc({ x: x + 30, y, w: 60 + i * 7, h: 14 + i * 2, life: .4, ax: [3.05, -.05, .9, .4] }); sparks(x, y, 14, 420, 0, .5); punch(3, 0); }));      // 尾巴一條一條燒進刀裡
    // ---- 穿過去 ----
    once('go', 4.63, () => { FIN.clash = 0; snapCam(m + 20, gy - 100, 1.02); const x = (hx + bx) / 2; flameArc({ x, y: gy - 64, w: 250, h: 30, life: .7, ax: [3.05, -.05, .95, .7] }); steel(x + 30, gy - 66, 340, 0, 6); splash(hx - 20, 60, 640, -1); for (let i = 0; i < 9; i++) splash(hx + i * 38, 9, 380 + i * 20, i % 2 ? .5 : -.3); groundFire(x, 210, 40, .9, .14, .9); chop(120, .1, 16, -4); FIN.wing = 0; for (let i = 0; i < 60; i++) { const a = rand(-3.3, .2), d = rand(30, 190); bats.push({ x: bx + Math.cos(a) * d, y: gy - 100 + Math.sin(a) * d, vx: Math.cos(a) * 260 + 120, vy: Math.sin(a) * 240, s: rand(5, 12), ph: rand(0, 9), age: 0, life: rand(.4, 1) }); } punch(18, 0); wave(bx, gy - 70, .02, 1.6); });
    once('ink', 5.45, () => { inkBlast(); stop = .12 * HITSTOP; punch(12, -14); if (!calm) quake(10); drain(.7); });
    once('dn', 6.6, () => { chop(120, .04, 8, 8, 1); foe.hp = 0; sparks(bx, gy - 74, 90, 700, -1.2, 1.3); water(bx, 150, 104, 1, 1); splash(bx, 60, 560, 0); groundFire(bx, 104, 34, .7, .06, .8); });
    once('kn', 7.1, () => { splash(bx, 24, 300, 0); water(bx, 60, 36, .6, 1); });
    const moonAt = [vw / 2 + 36, gy - 185]; if (mt > 7.6 && mt < 8.5 && Math.random() < dt * 80) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 8), ph: rand(0, 9), age: 0, life: rand(.9, 1.5), home: () => moonAt }); }      // 化成蝙蝠，飛回月亮裡
    once('by', 8.0, () => { foe.gone = 1; for (let i = 0; i < 34; i++) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 9), ph: rand(0, 9), age: 0, life: rand(.8, 1.5), home: () => moonAt }); } splash(bx, 12, 180, 0); });
    once('cl', 8.35, () => { const [x, y] = J.wf; steel(x, y, 26, -.3, 2.4); sparks(x, y, 7, 150, -1.2, .8); });
  },
  back() { const [x, y] = bossW([BJ.sh[0] - 7, BJ.sh[1] + 6]); drawWings(x, y, FIN.wing, 1, -(BJ.rot + BJ.lean * .3)); },
  fx() {
    if (FIN.wing > .03) { const [x, y] = bossPos(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + clock * .5, r = (120 + 60 * Math.sin(i * 2.4)) * FIN.wing; dot(x + Math.cos(a) * r, y - 100 + Math.sin(a) * r * .7, 1.6, css(BLOOD.main, .7)); } }
    if (mt > 1.6 && mt < 4.7) hotBlade(ss(1.6, 1.9, mt));
    if (FIN.clash) {                                   // 兩道刀氣咬在一起的那一點：最亮，往上下裂開
      const X = vw / 2 + finPush(mt), Y = gy - 74, f = .8 + .2 * Math.sin(clock * 71), g = c.createRadialGradient(X, Y, 0, X, Y, 74 * f); g.addColorStop(0, css(el.core, .9)); g.addColorStop(.18, css(el.main, .55)); g.addColorStop(1, css(el.deep, 0)); c.fillStyle = g; c.fillRect(X - 80, Y - 80, 160, 160);
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i % 2 ? Math.PI : 0) + (H1(i + Math.floor(clock * 24)) - .5) * 1.5, L = 40 + 66 * H1(i * 3 + Math.floor(clock * 24)), C = Math.cos(a), Z = Math.sin(a); shape([[X - Z * 2.6, Y + C * 2.6], [X + C * L, Y + Z * L], [X + Z * 2.6, Y - C * 2.6]], css(i % 3 ? el.core : BLOOD.core, .75)); }
    }
  },
};
