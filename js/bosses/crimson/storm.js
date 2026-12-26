// ==================== 滿天亂斬：暴走的最後一招 ====================
// 看起來：整個畫面變成紅色，幾十條刀光從各種角度疊上來，橋中間還有一大團轉個不停的亂刀
// 其實  ：上一招把人逼到最左邊 → 方向鍵一直往右 → 兩段跳跳過中間那一團 → 碰到最右邊的劍就結束
//
// 為什麼一定躲得掉：每一條刀光都是「她跑到哪裡的時候才爆」（不是看時間），而那一刻這條線一定離她夠遠。
//   lines 裡每一條是 [離左邊多遠, 離地多高, 角度（往右上斜是正的）, 她跑到哪裡會爆]，用 node tests/storm.mjs make 排出來；
//   node tests/storm.mjs 會把「早一點跳、晚一點跳、兩下按快、按慢」全部試過一遍
// 時間（秒，從她飛上去開始算）：.25 刀光開始疊 → 2 疊滿，最左邊也亮起紅帶（該出發了）→ 2.85 最左邊砸下來，然後一路從背後追過來
const STORM = {
  name: '滿天亂斬', pace: { easy: .86, normal: .93, hard: 1 },
  steps: [[.25, 'chase', { to: 'L', v: 330 }], [3.86, 'storm', {}]],                         // 先從右往左一路爆，只有最左邊是安全的
  knot: [460, 74, 104], blast: 20,                      // 中間那一團：[離左邊多遠, 離地多高, 多大]；刀光爆開的粗細
  full: 2, go: 2.85, chase: 360,                        // 幾秒疊滿、最左邊幾秒砸下來、從背後追的速度（她跑 410）
  lines: [
    [653, 264, -0.06, 170], [830, 313, 1.16, 580], [425, 82, 0.8, 440], [486, 104, 1.29, 620], [259, 19, -1.16, 360], [541, 258, -0.9, 330], [530, 158, -0.33, 470], [423, 129, 0.95, 340],
    [596, 130, -1.39, 420], [478, 65, 0.69, 490], [402, 91, 1.14, 260], [404, 128, 1.42, 510], [111, 413, -0.34, 240], [740, 442, -0.59, 610], [529, 127, -1.26, 640], [425, 34, 1.45, 530],
    [525, 189, -1.44, 600], [723, 403, -1.48, 630], [461, 88, -1.23, 500], [431, 99, -0.7, 450], [250, 299, 1.39, 320], [508, 9, 0.85, 430], [773, 341, 1.34, 560], [448, 50, 1.45, 550],
    [512, -2, -0.92, 570], [565, 314, 0.08, 210], [223, 245, 1.44, 300], [539, 23, 0.65, 480], [292, 301, -0.27, 200], [705, 139, 0.97, 280], [238, 422, -0.59, 250], [420, 135, -1.08, 540],
    [561, -62, 0.43, 460], [391, 199, -1.33, 590], [426, 45, -1.45, 190], [664, 69, -1.04, 350], [613, 277, 1.4, 380], [436, 22, 1.34, 370], [443, 23, -1.14, 520], [501, 255, -0.8, 270],
    [461, 395, 1.26, 180], [508, 29, -1.33, 310], [495, 50, -1.44, 230], [707, 324, 1.48, 390], [546, 112, 0.81, 400], [450, -18, 0.46, 410], [161, 404, -0.59, 220], [403, 130, 0.79, 160],
    [435, 334, -1.25, 290], [313, 383, -1.38, 150], [462, 15, 1.14, 340], [444, 99, 1.16, 380], [652, -90, 0.36, 630], [367, 239, 1.38, 450], [353, 178, -0.79, 440], [491, 121, -0.57, 460],
  ],
};
STORM.steps.how = [[1.6, '跑到最左邊', []], [3.86 + SOON.boss + STORM.go, '一直往右、兩段跳', []]]; STORM.steps.talk = [[.05, ['跑到最左邊']], [5.2, ['一直往右', '兩段跳']]];
const TRAILER = [];                                     // 主角跑過去拖著的一道火
const SH = Array.from({ length: 40 }, (_, i) => [H1(i * 3.1), H1(i * 5.7), 5 + 13 * H1(i * 7.3), H1(i * 9.1) * 6]);      // 飄在空中的碎片
ATTACKS.storm = () => {
  const [KX, KH, KR] = STORM.knot, X = x => AL() + x, Y = h => RY() - h, n = STORM.lines.length; let boss = null, over = 0, next = 0, cut = 0, wave1 = 0, rest = 1;
  const L = STORM.lines.map(([x, h, a, trig], i) => ({ x, h, a: -a, trig, at: .25 + (STORM.full - .3) * Math.pow(i / n, .62), hit: -1, i, len: 1500 }));
  for (let i = 0; i < 24; i++) L.push({ x: i < 13 ? -560 + i * 34 : 885 + (i - 13) * 46, h: 120, a: Math.PI / 2 + (H1(i * 4.7) - .5) * .5, trig: 1e9, at: .3 + (STORM.full - .3) * Math.pow(H1(i * 2.9), .7), hit: -1, i: n + i, len: 1500, out: 1 });      // 場地外面的，只是好看
  const P = (q, v) => [X(q.x) + Math.cos(q.a) * q.len * v, Y(q.h) + Math.sin(q.a) * q.len * v], seg = (q, r) => { const s = [...P(q, -1), ...P(q, 1), r]; return s; };
  const right = (q, r) => { let [x0, y0] = P(q, -1), [x1, y1] = P(q, 1); if (x0 > x1) [x0, y0, x1, y1] = [x1, y1, x0, y0]; const x = X(155); if (x1 < x) return null; if (x0 < x) { y0 = lerp(y0, y1, (x - x0) / (x1 - x0)); x0 = x; } return [x0, y0, x1, y1, r]; };      // 剛畫出來的時候也會割人，但是最左邊那一塊永遠不會
  const knotIn = t => ss(1, 1.7, t), wet = f => { c.save(); c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3002); c.clip(); f(); c.restore(); }, F = 14;
  const flat = q => over ? { ...q, a: lerp(q.a, q.a > Math.PI / 2 ? Math.PI : 0, cut), h: lerp(q.h, 66, cut), x: lerp(q.x, 420, cut) } : q;      // 撿到劍之後：全部被壓成一條橫線
  function storm() {
    hazard({ kind: 'storm', life: 99, wait: 1,
      shape(t) {
        if (over) return null; const o = []; for (const q of L) { if (q.out) continue; if (t >= q.at && t < q.at + .09) { const s = right(q, 6); if (s) o.push(s); } if (q.hit >= 0 && t < q.hit + .1) o.push(seg(q, STORM.blast)); }
        if (t > 1.7) o.push([X(KX), Y(KH), X(KX), Y(KH), KR], [X(KX), Y(KH), X(KX), gy, KR * .6]); if (t >= STORM.go && t < STORM.go + .16) o.push([X(34), Y(500), X(34), gy, 96]); return o;
      },
      tick(dt, t) {
        G.dark = 0; const p = player.x - AL();
        while (next < L.length && t >= L.filter(q => !q.out)[Math.min(next, n - 1)].at && next < n) { const q = L[next++]; redSteel(X(q.x), Y(q.h), 900, q.a, 9); inRed(() => sparks(X(q.x), Y(q.h), 10, 700, q.a + (q.i % 2 ? Math.PI : 0), .3)); punch(Math.cos(q.a) * 5, Math.sin(q.a) * 5); redGlow(X(q.x), Y(q.h), .8); if (boss && next % 5 === 1) boss.do(next % 2 ? 'moonCut' : 'cutGo'); }
        cue(this, 'band', STORM.full, () => { tip('一直往右，跳兩下'); G.tipT = 3; if (!calm) quake(5); putSword({ at: 735, last: 1 }); if (boss) boss.do('gather'); });
        cue(this, 'left', STORM.go, () => { if (over) return; punch(8, 10); if (!calm) quake(6); inRed(() => sparks(X(35), RY(), 60, 760, -1.57, 1.4)); for (const x of [-30, 20, 70, 115]) { puff(X(x), 12, 1); puff(X(x), 8, -1); splash(X(x), 10, 480, 0); scars.push({ x: X(x), a: 1.57, t: 0 }); } });
        while (!over && wave1 < 8 && t >= STORM.go + .35 + wave1 * 72 / STORM.chase - .4) { const x = X(202 + wave1 * 72); burnLine({ x, y: RY() - 60, a: Math.PI / 2 + (H1(wave1 * 3.7) - .5) * .12, L: 1000, v: [-.38, .25] }, .4, wave1, 41, .4); wave1++; }      // 從背後追過來
        if (!over && t > STORM.full) for (const q of L) if (q.hit < 0 && p >= q.trig) { q.hit = t; const m = P(q, 0); inRed(() => { for (let k = 0; k < 5; k++) { const z = P(q, rand(-.34, .34)); sparks(z[0], z[1], 5, 620, q.a + (k % 2 ? 1.57 : -1.57), .9); } }); redGlow(m[0], m[1], 1); punch(Math.sin(q.a) * 5, 3); }
        if (t > 1.2 && t < 99 && !over && Math.random() < dt * 60) { const a = rand(0, TAU); inRed(() => sparks(X(KX) + Math.cos(a) * KR, Y(KH) + Math.sin(a) * KR, 2, 520, a + 1.5, .5)); }
        if (!over && G.last1) { over = t; tip(''); player.inv = 3; BL.ok = 3; run.hz = run.hz.filter(h => h === this || h.kind === 'actor'); stop = .12 * HITSTOP; punch(14, 0); glow(player.x, RY() - 60, 1.6); flash = calm ? 0 : .35; }
        if (over) { const k = t - over; cut = ss(0, .3, k); rest = k < .34 ? 1 : 1 - ss(.34, .7, k); if (k < .34) redGlow(X(420), Y(66), .6 + cut);
          cue(this, 'break', over + .34, () => { stop = .1 * HITSTOP; punch(20, -8); if (!calm) quake(13); flash = calm ? .2 : .8; ca = calm ? 0 : .06; mono = 1; wave(X(420), Y(66), .03, 1.8); for (let i = 0; i < 12; i++) { const x = X(i * 72); splash(x, 14, 640, 0); water(x, 90, 110 + 40 * H1(i), .9, i % 2); puff(x, 10, 1); } sparks(X(420), Y(66), 160, 1300, 0, 3); inRed(() => sparks(X(420), Y(66), 120, 1100, 0, 3)); fall(); });
          if (k > .34 && k < .46) mono = 1; if (k > 1) { this.wait = 0; this.life = 0; if (boss) boss.end = .01; } }
      },
      back(t) {
        const al = Math.min(1, t * 4) * rest; if (al > .01) stormSky(al); wet(() => { const calm1 = []; for (const q0 of L) { if (t < q0.at || q0.hit >= 0 && !over || over && t - over > .36) continue; if (q0.hit >= 0) continue; const q = flat(q0), a = t - q0.at, g = -1 + 2 * Math.min(1, a / .06), hot = Math.max(0, 1 - a / .22), j = 1.3 * (H1(q0.i + Math.floor(clock * F)) - .5), s = [P(q, -1), P(q, g)]; for (const z of s) { z[0] += Math.sin(q.a) * j; z[1] -= Math.cos(q.a) * j; } if (!hot && !cut) { calm1.push(s); continue; } line(s, 8 + 9 * hot + 6 * cut, INK); line(s, 4.6 + 8 * hot + 5 * cut, hot > .5 ? '#ff6478' : RED); line(s, 1.5 + 6 * hot + 3 * cut, HOT); }
          c.lineCap = 'butt'; for (const [w, col] of [[8, INK], [4.6, RED], [1.5, HOT]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (const [a, b] of calm1) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke(); } });      // 已經畫好的線一次畫完，手機才不會卡
        if (rest === 1 && !over) for (const [a, b, r, d] of SH) { const x = X(-500 + 1900 * a), y = Y(-60 + 560 * b) + Math.sin(clock * 1.3 + d) * 8; if (t < .5 + a || x > X(-70) && x < X(150) && y > Y(260)) continue; const q = clock * .7 + d, C = Math.cos(q) * r, Z = Math.sin(q) * r; shape([[x - C, y - Z], [x + Z * .7, y - C * .5], [x + C, y + Z], [x - Z * .4, y + C * .6]], '#12030a'); line([[x - C, y - Z], [x + Z * .7, y - C * .5]], 1.2, '#e2364f'); }
        if (rest === 1 && player.hp > 0) { const [x, y] = centre(), g = c.createRadialGradient(x, y, 8, x, y, 84); g.addColorStop(0, 'rgba(14,1,6,.88)'); g.addColorStop(.55, 'rgba(14,1,6,.6)'); g.addColorStop(1, 'rgba(14,1,6,0)'); c.fillStyle = g; c.fillRect(x - 86, y - 86, 172, 172); }      // 主角身後壓暗，不然會被線蓋掉
        const w = STORM.full - .05; if (t > w && t < STORM.go && !over) { const k = (t - w) / (STORM.go - w), e = Math.min(1, (t - w) * 9), hot = STORM.go - t < .1, box = (p1, col) => shape([[X(-62) - p1, RY() - 1200], [X(130) + p1, RY() - 1200], [X(130) + p1, lerp(RY() - 760, gy + 2, e)], [X(-62) - p1, lerp(RY() - 760, gy + 2, e)]], col); box(4, 'rgba(11,2,5,.8)'); box(0, hot ? 'rgba(255,70,96,.95)' : `rgba(${Math.round(190 + 50 * k)},18,52,${.6 + .25 * k})`); }
      },
      draw(t) {
        wet(() => { for (const q of L) if (q.hit >= 0 && t - q.hit < .36 && !over) boom(v => P(q, v * .7), (t - q.hit) / .36, STORM.blast + 8, q.i); if (t >= STORM.go && t < STORM.go + .3) for (let i = 0; i < 4; i++) drawSpear(X(-30 + i * 48), gy, Math.PI / 2, 640, 74, 1 - (t - STORM.go) / .3); });
        const k = knotIn(t) * (over ? 1 - cut : 1); if (k > .02) drawKnot(X(KX), Y(KH), KR * 1.28 * k, t); if (over && t - over > .34) shatter(t - over - .34);
      },
      fx(t) { if (!over) { const [x, y] = centre(), g = c.createRadialGradient(x, y, 0, x, y, 62); g.addColorStop(0, css(el.main, .34)); g.addColorStop(1, css(el.main, 0)); c.fillStyle = g; c.fillRect(x - 64, y - 64, 128, 128); if (t > STORM.full && Math.abs(player.vx) > 200) { c.globalAlpha = .8; TRAILER.push([x, y]); if (TRAILER.length > 14) TRAILER.shift(); for (let i = 1; i < TRAILER.length; i++) { const q = i / TRAILER.length; line([TRAILER[i - 1], TRAILER[i]], 26 * q, css(el.deep, .3 * q)); line([TRAILER[i - 1], TRAILER[i]], 8 * q, css(el.main, .55 * q)); } c.globalAlpha = 1; } else TRAILER.length = 0; } const k = knotIn(t) * (over ? 1 - cut : 1), x = X(KX), y = Y(KH); if (k > .05) { const g = c.createRadialGradient(x, y, 0, x, y, KR * 1.7 * k); g.addColorStop(0, 'rgba(255,60,80,.5)'); g.addColorStop(1, 'rgba(190,10,40,0)'); c.fillStyle = g; c.fillRect(x - 200, y - 200, 400, 400); } if (over && t - over < .36) line([[X(-900), Y(66)], [X(1800), Y(66)]], 3 + 30 * cut * cut, `rgba(255,190,180,${cut})`); } });
  }
  function fall() { if (!boss) return; boss.on = 0; SHOWN.body = null; G.busy = 0; act('fly'); G.goal = null; BB.qs += 6; foe.hurt = 1; G.fallen = [G.bx, G.by, 0]; }
  scene({ lead: SOON.boss }, () => [MX() + 262, RY() - 262, 1, -1], [[0, a => { boss = a; a.do('cutSet'); a.hit = 1e9; storm(); }]], 98, 98);
};
function fallenTick(dt) {                              // 她從空中掉下來，跪在橋上
  const f = G.fallen; if (!f) return; f[2] += dt; const q = clamp(f[2] / .5, 0, 1); G.goal = null; G.bx = lerp(f[0], SPOT.R, q); G.by = lerp(f[1], -RH, q * q); G.rot = q < 1 ? -1.6 * Math.sin(q * 3.14) : 0; if (q >= 1) { G.fallen = null; G.bf = 1; act('kneel'); puff(ex + G.bx, 26, 1); punch(0, 8); BB.qs -= 6; }
}
// ---------- 畫 ----------
function stormSky(k) {                                 // 紅色的世界：中間亮、四周黑，上下是撕裂的黑邊
  const m = MX() - 40, y = RY() - 120; c.save(); c.globalAlpha = k; const g = c.createRadialGradient(m, y, 30, m, y, 900); g.addColorStop(0, '#8d0f2a'); g.addColorStop(.35, '#5c0a1e'); g.addColorStop(.75, '#22040d'); g.addColorStop(1, '#0a0206'); c.fillStyle = g; c.fillRect(m - 1500, RY() - 900, 3000, 1500);
  const fl = Math.floor(clock * 12), torn = (Y0, d, s) => { const p = [[m - 1500, Y0 - d * 700]]; for (let i = 0; i <= 60; i++) { const x = m - 1500 + i * 50, a = H1(i * 2.3 + s), b = H1(i * 5.1 + s); p.push([x, Y0 + d * (18 + 60 * a * a + (b > .8 ? 90 * (b - .8) * 5 : 0) + 5 * H1(i + fl))]); } p.push([m + 1500, Y0 - d * 700]); shape(p, '#070104'); }; torn(RY() - 590, 1, 1); torn(gy + 10, -1, 7);
  shape([[m - 1500, RY()], [m + 1500, RY()], [m + 1500, RY() + TH], [m - 1500, RY() + TH]], '#0d0307'); for (const Y of [RY(), RY() + TH]) line([[m - 1500, Y], [m + 1500, Y]], 1.8, '#ff6d80'); c.restore();
}
function drawKnot(x, y, r, t) {                        // 中間那一大團亂刀
  const fl = Math.floor(clock * 15), blob = (R0, s, col) => shape(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, d = R0 * (.7 + .42 * H1(i * 3.1 + fl + s)); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), col), blade = (a, d, L, w, col) => { const C = Math.cos(a), Z = Math.sin(a), X = x - Z * d, Y = y + C * d; shape([[X - C * L, Y - Z * L], [X - Z * w, Y + C * w], [X + C * L, Y + Z * L], [X + Z * w, Y - C * w]], col); };
  c.save(); blob(r * .96, 0, INK); blob(r * .72, 5, '#5d0a1c'); blob(r * .5, 9, INK);
  for (const [k, col] of [[1.75, INK], [1, RED], [.42, HOT]]) for (let i = 0; i < 18; i++) { const a = i * 2.399 + clock * (i % 2 ? 3.4 : -2.7) + .2 * H1(i + fl), d = r * .62 * (H1(i * 7.7) - .5) * 1.7, L = Math.sqrt(Math.max(0, r * r * 1.12 - d * d)) * (.86 + .3 * H1(i * 3.3 + fl)); blade(a, d, L, (4.2 + 4.6 * H1(i * 1.9)) * k * r / 130, col); }
  c.restore();
}
const GLASS = (() => { const o = [], N = 11, M = 6, V = (i, j) => [(i + (i % N ? H1(i * 7.1 + j * 3.3) - .5 : 0) * .8) / N, (j + (j % M ? H1(i * 2.9 + j * 8.7) - .5 : 0) * .8) / M]; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = V(i, j), b = V(i + 1, j), d = V(i, j + 1), e = V(i + 1, j + 1); o.push([a, b, d], [b, e, d]); } return o; })();
function shatter(t) {                                  // 整個紅色的畫面像玻璃一樣碎掉、往外飛
  if (t > .75) return; const W = 2000, H = 900, x0 = MX() - 1050, y0 = RY() - 610, k = 1 - Math.pow(1 - t / .75, 2.4); c.save(); GLASS.forEach((T, i) => { const mx = (T[0][0] + T[1][0] + T[2][0]) / 3, my = (T[0][1] + T[1][1] + T[2][1]) / 3, dx = mx - .52, dy = my - .62, d = Math.hypot(dx, dy) + .05, v = (.5 + .8 * H1(i * 1.7)) * k, ro = (H1(i * 4.1) - .5) * 3 * k, C = Math.cos(ro) * (1 - .45 * k), Z = Math.sin(ro) * (1 - .45 * k), ox = x0 + (mx + dx / d * v * .5) * W, oy = y0 + (my + dy / d * v * .55 + .5 * k * k) * H;
    c.globalAlpha = Math.pow(1 - t / .75, .8); const p = T.map(([a, b]) => { const X = (a - mx) * W, Y = (b - my) * H; return [ox + X * C - Y * Z, oy + X * Z + Y * C]; }); shape(p, ['#7a0c25', '#4a0818', '#a3132f', '#1a040b'][i % 4]); line([p[0], p[1], p[2], p[0]], 1.6, i % 3 ? '#ff8b98' : '#fff0ea'); }); c.restore();
}
