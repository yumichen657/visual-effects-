// ==================== 終幕：最後一次勾鎖之後，兩個人一起開大 ====================
// 時間（秒）：0 落水 → .35 兩張臉對切 → 1.55 她張開血翼、主角燃起九尾 → 3.15 兩招正面撞上 → 3.95 被壓退 → 4.35 尾巴燒進刀裡、推回去
//            → 4.62 穿過去 → 4.86 一線切開、爆墨（借用「裂空」後半段）→ 7.2 她跪下，化成蝙蝠飛回月亮
const FIN = { tails: [], clash: 0, cx: 0, wing: 0 };
const finPush = t => t < 3.95 ? lerp(18, -64, ss(3.3, 3.95, t)) : lerp(-64, 118, Math.pow(clamp((t - 4.2) / .42, 0, 1), 2));      // 兩招相撞的位置：先被壓過來，再推回去
const foxHip = () => [J.hip[0] - 6, J.hip[1] - 2];
function growTails() {                                 // 九條火尾：每一條都是一道彎彎的火，從腰後面長出來
  FIN.tails = Array.from({ length: 9 }, (_, i) => { const s = i % 2 ? 1 : -1, len = 96 + (i * 37) % 44, th0 = 2.86 + i * .27; return Q({ k: 13, x: 0, y: 0, w: 10, h: 10, life: .7, a: 0, beh: 1, ax: s > 0 ? [-.62, .62, .5, .7] : [.62, -.62, .5, .7], i, s, len, th0, t0: mt, burn: 0, upd(q) {
    if (q.burn) return; const g = 1 - Math.pow(1 - clamp((mt - q.t0 - i * .055) / .4, 0, 1), 3), th = th0 + Math.sin(clock * 2.6 + i * 1.3) * .07, r = q.len * g / 1.12 + .1, rot = s > 0 ? th - Math.PI / 2 : th + Math.PI / 2, a0 = q.ax[0], C = Math.cos(rot), Z = Math.sin(rot), X = Math.cos(a0) * r * .965, Y = Math.sin(a0) * r * .965, [hx0, hy0] = foxHip(); q.w = q.h = r; q.rot = rot; q.x = hx0 - (X * C - Y * Z); q.y = hy0 - (X * Z + Y * C); q.a = g; q.age = .075 + .03 * Math.sin(clock * 21 + i * 2); } }); });
}
const FINALE = {
  name: '終幕', dur: 9.1, snap: 1, rift: 4.86, path: [[4.62, 4.7]],
  wide: 1, rate: () => mt > 4.86 && mt < 6.6 ? 1.2 : 1, slow: () => mt > 4.6 && mt < 4.72 ? .7 : 1, dim: () => mt > 1.5 && mt < 3.1 ? .22 : 0,
  keys: [[0, 'crouch', 0], [.3, 'idle', 0], [1.3, 'idle', -.4], [1.5, 'low', -.4], [1.62, 'raise', -.4], [2.95, 'raise', -.4], [3.02, 'coil', -.42], [3.12, 'coil', -.42], [3.18, 'strike', -.3], [3.95, 'press', -.46], [4.2, 'press', -.46], [4.32, 'thrust', -.26], [4.5, 'thrust', -.1], [4.56, 'coil', -.1], [4.62, 'coil', -.1], [4.7, 'dash', 1.42], [4.76, 'strike', 1.5], [5.2, 'strike', 1.56], [5.5, 'sheath', 1.56], [9.1, 'sheath', 1.56]],
  foe: [[0, 'kneel', 0], [.3, 'guard', 0], [1.3, 'guard', 74], [1.5, 'crouch', 74], [2.0, 'crouch', 74], [2.15, 'rise', 76, 34], [2.95, 'raise', 78, 62], [3.05, 'over', 78, 66], [3.12, 'over', 78, 66], [3.18, 'strike', 70, 14], [3.95, 'press', 58, 4], [4.2, 'press', 58, 4], [4.4, 'guard', 74, 0], [4.62, 'guard', 84, 0], [4.74, 'hurt', 84, 0], [6.55, 'hurt', 84, 0], [6.65, 'fly', 82, 34], [7.1, 'kneel', 78, 0, 1], [9.1, 'kneel', 78, 0]],
  camera() {
    const m = vw / 2, t = mt; if (t < .4) return [m, gy - 84, 1.12]; if (t < 1.5) return [m - 10, gy - 118, .96]; if (t < 2.12) return [hx - 92, gy - 92, 1.26]; if (t < 2.9) return [ex + 60, gy - 132, .92];
    if (t < 3.14) return [m - 14, gy - 112, .94]; if (t < 4.6) return [m + finPush(t) * .5 - 10, gy - 92, 1.12 + .1 * ss(3.2, 4.5, t)]; if (t < 6.6) return [m + 20, gy - 112, .98]; if (t < 7.3) return [m + 40, gy - 88, 1.12]; return [m + 30, gy - 118, .98];
  },
  events(dt) {
    const m = vw / 2, bx = ex + bX, up = (v, t, s) => v + (t - v) * Math.min(1, dt * s); if (mt < 7.3) { G.blood = up(G.blood, 1, 2.5); G.moon = up(G.moon, mt > 1.2 ? 1 : 0, 3); } else { G.blood = up(G.blood, 0, 2.2); G.moon = up(G.moon, 0, 2.6); }
    once('in', .02, () => { splash(ex, 30, 420, .3); FIN.wing = 0; FIN.tails = []; FIN.clash = 0; });
    once('bare', .7, () => { G.noFloor = 1; });                                                                // 對切畫面蓋滿的時候，換到沒有橋的湖心
    // ---- 主角：九尾 ----
    once('f0', 1.52, () => { snapCam(hx - 92, gy - 90, 1.2); water(hx - 88, 120, 90, 1, 1); splash(hx - 88, 50, 520, 0); punch(0, -8); wave(hx - 88, gy - 50, .012, 1.2); });
    once('f1', 1.6, growTails); if (mt > 1.6 && mt < 4.5) { const [x, y] = foxHip(); if (Math.random() < dt * 70) { const a = rand(2.8, 5.2), d = rand(40, 130); add({ k: 'sp', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: rand(-30, 30), vy: -rand(60, 170), g: -90, drag: .8, size: rand(.6, 1.6), life: rand(.4, 1) }); } glow(x - 20, y - 40, mt < 3.1 ? .95 : .6); if (Math.random() < dt * 16) splash(x + rand(-70, 60), 3, 220, 0); }
    // ---- 她：血翼 ----
    once('b0', 2.12, () => { snapCam(ex + 64, gy - 116, .98); water(bx, 130, 104, 1, 1, { col: BLOOD }); splash(bx, 60, 560, 0); punch(0, -9); wave(bx, gy - 60, .014, 1.3); for (let i = 0; i < 46; i++) bats.push({ x: bx + rand(-190, 190), y: gy - rand(0, 14), vx: rand(-160, 160), vy: -rand(240, 560), s: rand(4, 10), ph: rand(0, 9), age: 0, life: rand(.7, 1.5) }); });
    if (mt > 2.12 && mt < 4.62) { FIN.wing = up(FIN.wing, 1, 7); if (mt < 3.1) { redGlow(bx, gy - 120, .9); if (Math.random() < dt * 60) inRed(() => sparks(bx + rand(-130, 130), gy - rand(60, 230), 1, 160, -1.57, 1)); } } 
    // ---- 正面相撞 ----
    once('w', 3.1, () => { snapCam(m - 10, gy - 104, .98); });
    once('hit', 3.2, () => { FIN.clash = 1; const X = m + 18; stop = .07 * HITSTOP; punch(10, -8); wave(X, gy - 70, .026, 1.4); sparks(X, gy - 70, 120, 900, -1.57, 2); inRed(() => sparks(X, gy - 70, 90, 860, -1.57, 2)); water(X, 170, 150, 1.1, 1, { beh: 1 }); splash(X, 80, 700, 0); glow(X, gy - 70, 1.7); if (!calm) quake(8); });
    if (mt > 3.2 && mt < 4.62) { const X = m + finPush(mt), k = ss(3.9, 4.5, mt); if (Math.random() < dt * 60) { sparks(X, gy - rand(20, 150), 5, 620, Math.PI + rand(-.6, .6), .5); inRed(() => sparks(X, gy - rand(20, 150), 5, 620, rand(-.6, .6), .5)); splash(X + rand(-20, 20), 5, 460, rand(-1, 1)); }
      FIN.wt = (FIN.wt || 0) - dt; if (FIN.wt <= 0) { FIN.wt = .13; const s = rand(-1, 1); const w1 = 70 + 34 * k, w2 = 82 - 26 * k; flameArc({ x: X - w1 * .9, y: gy - 74 + rand(-6, 6), w: w1, h: 108 + 26 * k, life: .42, ax: s > 0 ? [-1.45, 1.45, .62, .42] : [1.45, -1.45, .62, .42] }); redArc({ x: X + w2 * .9, y: gy - 74 + rand(-6, 6), w: w2, h: 116 - 24 * k, life: .42, ax: s > 0 ? [Math.PI + 1.45, Math.PI - 1.45, .62, .42] : [Math.PI - 1.45, Math.PI + 1.45, .62, .42] }); water(X + rand(-14, 14), 56, 80 + 30 * k, .6, 0, { beh: 1 }); if (!calm) { punch((mt < 4.2 ? -3 : 4), rand(-3, 3)); } }
      light = Math.max(light, 1.1 + .35 * Math.sin(clock * 53)); lp = [X, gy - 74]; lightEl = mt < 4.15 ? BLOOD : null; }
    FIN.tails.forEach((q, i) => once('t' + i, 4.0 + i * .055, () => { q.burn = 1; q.age = .16; const [x, y] = J.fh; flameArc({ x: x + 30, y, w: 60 + i * 7, h: 14 + i * 2, life: .4, ax: [3.05, -.05, .9, .4] }); sparks(x, y, 14, 420, 0, .5); punch(3, 0); }));      // 尾巴一條一條燒進刀裡
    // ---- 穿過去 ----
    once('go', 4.63, () => { FIN.clash = 0; snapCam(m + 20, gy - 100, 1.02); const x = (hx + bx) / 2; flameArc({ x, y: gy - 64, w: 250, h: 30, life: .7, ax: [3.05, -.05, .95, .7] }); steel(x + 30, gy - 66, 340, 0, 6); splash(hx - 20, 60, 640, -1); for (let i = 0; i < 9; i++) splash(hx + i * 38, 9, 380 + i * 20, i % 2 ? .5 : -.3); groundFire(x, 210, 40, .9, .14, .9); chop(120, .1, 16, -4); FIN.wing = 0; for (let i = 0; i < 60; i++) { const a = rand(-3.3, .2), d = rand(30, 190); bats.push({ x: bx + Math.cos(a) * d, y: gy - 100 + Math.sin(a) * d, vx: Math.cos(a) * 260 + 120, vy: Math.sin(a) * 240, s: rand(5, 12), ph: rand(0, 9), age: 0, life: rand(.4, 1) }); } punch(18, 0); wave(bx, gy - 70, .02, 1.6); });
    once('ink', 5.45, () => { inkBlast(); stop = .12 * HITSTOP; punch(12, -14); if (!calm) quake(10); drain(.7); });
    once('dn', 6.6, () => { chop(120, .04, 8, 8, 1); foe.hp = 0; sparks(bx, gy - 74, 90, 700, -1.2, 1.3); water(bx, 150, 104, 1, 1); splash(bx, 60, 560, 0); groundFire(bx, 104, 34, .7, .06, .8); });
    once('kn', 7.1, () => { splash(bx, 24, 300, 0); water(bx, 60, 36, .6, 1); });
    const moonAt = [vw / 2 + 36, gy - 185]; if (mt > 7.6 && mt < 8.5 && Math.random() < dt * 80) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 8), ph: rand(0, 9), age: 0, life: rand(.9, 1.5), home: () => moonAt }); }      // 化成蝙蝠，飛回月亮裡
    once('by', 8.0, () => { foe.gone = 1; for (let i = 0; i < 34; i++) { const [x, y] = bodyPt(); bats.push({ x0: x, y0: y, x, y, s: rand(3, 9), ph: rand(0, 9), age: 0, life: rand(.8, 1.5), home: () => moonAt }); } splash(bx, 12, 180, 0); });
    once('cl', 8.35, () => { const [x, y] = J.fh; steel(x, y, 26, -.3, 2.4); sparks(x, y, 7, 150, -1.2, .8); });
  },
  back() {                                             // 她背後的血翼：蝠翼的骨頭和膜
    if (FIN.wing < .03) return; const [x, y] = bossPos(), k = FIN.wing, X = x + 4, Y = y - 92, flap = Math.sin(clock * 3.4) * .07;
    for (const s of [1, -1]) { const tip1 = [[-1.36, 150], [-.86, 214], [-.36, 220], [.06, 176], [.42, 118]].map(([a, r], i) => { const q = a - flap * (3 - i) * .6 - (1 - k) * .7; return [X + s * Math.cos(q) * r * k, Y + Math.sin(q) * r * k]; }), elb = [X + s * 58 * k, Y - 74 * k - flap * 60], p = [[X, Y - 8], elb, tip1[0]]; for (let i = 0; i < 4; i++) { const a = tip1[i], b = tip1[i + 1], mx = lerp((a[0] + b[0]) / 2, X, .3), my = lerp((a[1] + b[1]) / 2, Y, .3); for (let j = 1; j <= 5; j++) { const t = j / 5, u1 = 1 - t; p.push([u1 * u1 * a[0] + 2 * u1 * t * mx + t * t * b[0], u1 * u1 * a[1] + 2 * u1 * t * my + t * t * b[1]]); } } p.push([X, Y + 34]);
      c.globalAlpha = Math.min(1, k * 1.4) * .95; shape(p, '#1b0610'); c.globalAlpha = 1; const g = c.createRadialGradient(X, Y, 10, X, Y, 210); g.addColorStop(0, 'rgba(150,20,48,.65)'); g.addColorStop(1, 'rgba(60,4,20,.1)'); c.fillStyle = g; c.fill(); for (const t of tip1) line([elb, [lerp(elb[0], t[0], .5), lerp(elb[1], t[1], .5) - 5], t], 2.2, '#4d1022'); line([[X, Y - 8], elb, tip1[0]], 4, '#4d1022'); line(p.slice(1, -1), 1.4, 'rgba(255,92,128,.9)'); }
  },
  fx() {
    if (FIN.wing > .03) { const [x, y] = bossPos(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + clock * .5, r = (120 + 60 * Math.sin(i * 2.4)) * FIN.wing; dot(x + Math.cos(a) * r, y - 100 + Math.sin(a) * r * .7, 1.6, css(BLOOD.main, .7)); } }
    if (mt > 1.6 && mt < 4.7) hotBlade(ss(1.6, 1.9, mt));
    if (FIN.clash) {                                   // 兩道刀氣咬在一起的那一點：最亮，往上下裂開
      const X = vw / 2 + finPush(mt), Y = gy - 74, f = .8 + .2 * Math.sin(clock * 71), g = c.createRadialGradient(X, Y, 0, X, Y, 74 * f); g.addColorStop(0, css(el.core, .9)); g.addColorStop(.18, css(el.main, .55)); g.addColorStop(1, css(el.deep, 0)); c.fillStyle = g; c.fillRect(X - 80, Y - 80, 160, 160);
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i % 2 ? Math.PI : 0) + (H1(i + Math.floor(clock * 24)) - .5) * 1.5, L = 40 + 66 * H1(i * 3 + Math.floor(clock * 24)), C = Math.cos(a), Z = Math.sin(a); shape([[X - Z * 2.6, Y + C * 2.6], [X + C * L, Y + Z * L], [X + Z * 2.6, Y - C * 2.6]], css(i % 3 ? el.core : BLOOD.core, .75)); }
    }
  },
  ui() { if (mt > .34 && mt < 1.56) drawDuel(mt - .34); },
};
function drawDuel(t) {                                 // 兩張臉對切：左邊是主角，右邊是她
  const W = vw, H = vh, IN = [ss(0, .13, t), ss(.12, .26, t)], out = ss(1.04, 1.2, t), F = H * .27;
  const side = (s, E, { img, eye: [EX, EY] }, k, flip, word) => {
    const q = IN[s], off = ((s ? 1 : -1) * W * .62) * (1 - q + out), x1 = W * .56, x2 = W * .44; if (q <= 0) return; u.save(); u.translate(off, 0); u.beginPath(); if (s) { u.moveTo(x1, 0); u.lineTo(W + 200, 0); u.lineTo(W + 200, H); u.lineTo(x2, H); } else { u.moveTo(-200, 0); u.lineTo(x1, 0); u.lineTo(x2, H); u.lineTo(-200, H); } u.clip();
    const g = u.createLinearGradient(s ? W : 0, H, W / 2, 0); g.addColorStop(0, css(E.deep.map(v => v * .25))); g.addColorStop(.6, css(E.deep.map(v => v * .85))); g.addColorStop(1, css(E.main)); u.fillStyle = g; u.fillRect(-200, 0, W + 400, H);
    u.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) { const L = 80 + (i * 53) % 190, X = ((i * 137 + (s ? 1 : -1) * t * (900 + (i * 71) % 700)) % (W + 400) + W + 400) % (W + 400) - 200, Y = (i * 61) % (H + 60) - 30; u.fillStyle = css(i % 4 ? E.main : E.core, .24); u.beginPath(); u.moveTo(X - L, Y + 12); u.lineTo(X, Y - 1 - i % 4); u.lineTo(X + L, Y - 12); u.lineTo(X, Y + 1 + i % 4); u.fill(); } u.globalCompositeOperation = 'source-over';
    if (img.naturalWidth) { const X = W * (s ? .74 : .27) + (s ? -1 : 1) * t * 12, Y = H * .4; u.save(); u.translate(X, Y); if (flip) u.scale(-1, 1); u.shadowColor = css(E.main); u.shadowBlur = 20 * S * px; u.drawImage(img, -EX * k, -EY * k, img.naturalWidth * k, img.naturalHeight * k); u.restore(); }
    const z = ss(.3, .42, t); if (z > 0) [...word].forEach((ch, i) => { u.save(); u.translate(W * (s ? .93 : .07), H * .3 + i * F * 1.02); const v = 1 + (1 - z) * .9; u.scale(v, v); u.globalAlpha = z; u.textAlign = 'center'; u.lineJoin = 'round'; u.font = `400 ${F}px "Yuji Boku","Noto Serif TC","Songti TC",serif`; u.lineWidth = F * .14; u.strokeStyle = css(E.deep.map(v2 => v2 * .25)); u.strokeText(ch, 0, F * .34); u.fillStyle = '#fff'; u.fillText(ch, 0, F * .34); u.restore(); });
    u.restore();
  };
  side(0, el, CUTS.fox, .86, 0, '九尾'); side(1, BLOOD, CUTS.boss, 1.02, 1, '緋月');
  const ln = ss(.24, .3, t) * (1 - out); if (ln > 0) { u.globalCompositeOperation = 'lighter'; for (const [w, a] of [[12, .25], [4, .9]]) { u.strokeStyle = `rgba(255,240,230,${a * ln})`; u.lineWidth = w; u.beginPath(); u.moveTo(W * .56, -4); u.lineTo(W * .44, H + 4); u.stroke(); } u.globalCompositeOperation = 'source-over'; }
}
