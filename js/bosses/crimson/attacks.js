// ==================== 緋翼劍姬：四招 ====================
// 她有四招，加上一招可以彈回去的巨刀。每一招的前搖都不一樣，看她的姿勢就知道等一下要怎麼躲：
//
//   名稱    她的姿勢                  畫面上的預告                        怎麼躲
//   moon    月牙：刀往後舉，上身後仰   一彎光慢慢變粗，光多高月牙就多高    跳過去；跟畫面一樣高的要換面
//   rush    衝刺：趴低，刀拖在地上     整條路鋪滿一條實心帶                離開那條帶子（換一層）
//   near    近身砍：站到你旁邊舉刀     你剛剛站的地方立起一道細弧          離開原地，或換到另一面
//   cut     線：收刀入鞘，站著不動     線先一條一條畫好，碰到不會痛        照畫的順序一條一條爆：火花燒過去的那一條下一個爆，離開它就好
//   spear   丟刀：刀平舉、手指著你     一把巨刀在她前面越變越長，對準你    手上有劍就按攻擊彈回去；不然跳過去或換面
//
// 每一次出招都照這個順序，不會跳過：
//   ① 到位：人先站到那裡（還沒舉刀）　② 前搖：擺出那一招的姿勢，預告出現　③ 出手　④ 收
//   要從兩個方向打的時候，另一邊一定由黑色分身出，而且比她更早站好（SOON.shade 秒），等於先告訴玩家「這邊也要打了」
//
// ===== 設定（都可以不寫）=====
//   moon { from:'R'|'L', side:1 上面|-1 底下|'me' 玩家那一面, size:'s' 跳過|'m' 兩段跳|'l' 要換面, high 離地多高, n 幾道, gap 隔幾秒, speed, warn }
//        { sky: 1, from, n, gap }　她飛到玩家斜上方，每一道都對準玩家劈下來
//   rush { from, lane:'low' 地板上|'air' 空中|'under' 地板底下|'me' 玩家那一面, warn }
//        { dive: 1, from }　從玩家斜上方衝下來，穿過地板
//        { zone: 1 } 和 { zone: 2 }　橋分成左、中、右三段，除了玩家隔壁那一段，另外兩段從天上砸下來，上下都打得到 → 換邊
//   chase { v 每秒追多遠, to:'L'|'R' 指定往哪邊逃 }　從離玩家近的那一頭一路爆過來 → 往另一頭一直跑就追不上（到底留一小段安全的地方）
//   spear { side, warn }　從離玩家比較遠的那一邊丟過來　near { n 幾刀（最多 2）, gap 隔幾秒, warn }　只打玩家那一面
//   cut  { L: [線…], dark: 1 畫線的時候天色全黑, at: 'R'|'L'|[x, 離地多高] 她停在哪 }　線＝{ h:'high' 空中|'low' 地板上|'under' 底下 } 橫線、{ x } 直線、{ x, d: 1|-1 } 斜線；t＝開始畫之後第幾秒爆
//   底下的招一律從右邊來，因為左下角會被方向鍵擋住
//
// ===== 先想玩家怎麼躲，再配攻擊 =====
//   route({ beat 一拍幾秒, warn 前搖幾秒, rest 每一段之間多空幾秒, speed 月牙多快 }, 第一段, 第二段, …)
//     困難用 link 代替 rest：上一段最後一拍過後幾秒，下一段的第一拍就到（跟 beat 一樣長＝完全不停）
//   每一段＝[[動作, 攻擊, 攻擊…], …]，一拍一個動作，攻擊會自動算好時間，剛好在那一拍打到玩家：
//     [['跳', ['moon']], ['跳', ['moon']], ['下翻', ['rush'], ['rush', { lane: 'air', from: 'L' }]], ['翻上', ['rush', { lane: 'under' }]]]
//   動作有這幾種：跳、兩段跳、下翻、翻上、閃開（離開原地）、站中間（站到線和線中間）、別動、
//     換邊（跑到隔壁那一段）、一直跑（被追著，跑到底）、彈刀
//   ['sword', { at:'safe'（換邊那一段）|'way'（正在跑的路上）|'me'（玩家站的地方）, h:'low'|'air'|'under' }] 是放一把劍，放在那一拍玩家一定會經過的地方（game/blade.js）
//   同一拍可以有好幾個攻擊，但是一定要用同一個動作就能全部躲掉 → 看起來很難，其實很簡單
//   ['line', …] 是線：同一段裡所有的線會一起先畫好，再各自在自己那一拍爆。{ roll: 'R'|'L', n, gap } 是一排直線從那一邊開始依序爆（加 d 就是斜線）
//   動作後面可以加數字＝這一拍佔幾拍
const ATTACKS = {}, SOON = { boss: .3, shade: .55 };   // 前搖開始之前，本人、分身要先站好幾秒

// ---------- 誰來出招：她本人，或黑色分身 ----------
const SHOWN = { body: null };                          // 她本人現在被哪一招用著
function actor(o, [x0, y0]) {
  const S0 = SHOWN.body, idle = !(S0 && S0.on && S0.run === run) || S0.soft, close = Math.hypot(ex + G.bx - x0, gy + G.by - y0) < 130, real = idle && (!o.shade || close), a = { real, run, on: 1, x: 0, y: 0, f: 1, u: 1, tx: 0, ty: 0, clip: null, ct: 0, vis: 0, born: 0, B: real ? null : newBody() };
  if (real) { if (S0) S0.on = 0; SHOWN.body = a; } else if (typeof tip === 'function' && !G.seen.shade) { G.seen.shade = 1; tip('黑影站在哪裡，等一下那裡也會攻擊'); G.tipT = 2.8; }
  a.go = (x, y, u, f, glide) => {                      // 換到那裡。近的滑過去，遠的化成蝙蝠
    const px0 = real ? ex + G.bx : a.x, py0 = real ? gy + G.by : a.y, far = !glide && Math.hypot(x - px0, y - py0) > 150 || (real ? G.bu : a.u) !== u; Object.assign(a, { tx: x, ty: y, f, u });
    if (!real) { if (far || !a.vis) { a.x = x; a.y = y; a.vis = 0; a.born = 0; a.B.v = null; for (let i = 0; i < 18; i++) { const r = rand(0, TAU), d = rand(60, 150), p = rand(-22, 22), q = -rand(8, 100) * u; bats.push({ x0: x + Math.cos(r) * d, y0: y - 55 * u + Math.sin(r) * d * .7, x: x + Math.cos(r) * d, y: y - 55 * u, s: rand(3, 8), ph: rand(0, 9), age: 0, life: rand(.16, .3), home: () => [a.x + p, a.y + q] }); } } return; }      // 蝙蝠聚成人影
    G.busy = 1; G.goal = null; G.rot = 0; G.bsmear = 0; G.hop = 0; BM.vx = BM.vy = 0;
    if (far) { scatter(14, 0, -20); Object.assign(G, { bx: x - ex, by: y - gy, bf: f, bu: u, blink: .1 }); BOSS.at = {}; } else if (G.bf !== f) { G.bf = f; turnBody(BB); }
  };
  a.do = (n, smear = 0) => { if (real) { G.clip = CLIPS[n]; G.ct = 0; G.bpose = n; G.bsmear = smear; } else { a.clip = CLIPS[n]; a.ct = 0; } };
  a.at = (x, y) => { a.x = a.tx = x; a.y = a.ty = y; if (real) { G.bx = x - ex; G.by = y - gy; } };
  a.lean = r => { a.rot = r; if (real) G.rot = r; };
  a.tick = dt => {
    const e = 1 - Math.exp(-17 * dt); if (real) { if (!a.on) return; G.bx += (a.tx - ex - G.bx) * e; G.by += (a.ty - gy - G.by) * e; return; }
    a.born += dt; a.vis = clamp(a.vis + dt * (a.on ? 9 : -7), 0, 1); a.x += (a.tx - a.x) * e; a.y += (a.ty - a.y) * e; if (!a.clip) return; a.ct += dt; const T = poseAt(a.clip, a.ct + LEAD); T[12] += a.rot || 0; follow(a.B, T, dt, a.clip); [a.ox, a.oy] = rootAt(a.clip, a.ct);
  };
  a.free = home1 => {                                  // 演完了：本人安靜地待著，分身散掉
    if (!a.on) return; a.on = 0; if (!real) return; if (SHOWN.body === a) SHOWN.body = null; G.busy = 0; G.bsmear = 0; G.rot = 0; if (home1) { a.go(...home1); G.busy = 0; } if (a.u > 0) G.goal = [a.tx - ex, a.ty - gy];
  };
  return a;
}
function drawActor(a) {                                // 分身：全黑的人影，邊緣一圈細細的亮邊。剛站好的那一下邊緣會亮一次，提醒玩家看這邊
  if (a.real || a.vis < .05 || !a.B.v) return; const j = bossJoints(toPose(a.B, 1.5, 2.1)), x = a.x - (a.ox || 0) * a.f, y = a.y - (a.oy || 0) * a.u, X = x + 16 * a.f, Y = a.u > 0 ? y : y + 150, hey = Math.exp(-5 * Math.max(0, a.born - .12)), r = 2.4 + 3.4 * hey;
  sprite(() => drawBossAt(j, x, y, a.f, a.u), X, Y, 0, 0, .001, hey > .35 ? '#ffd9d9' : '#ff6d86'); c.globalAlpha = a.vis * .95; for (const [p, q] of [[r, 0], [-r, 0], [0, r], [0, -r]]) c.drawImage(mC, X - 150 + p, Y - 200 + q, 280, 250);
  mc.fillStyle = '#0d0307'; mc.globalCompositeOperation = 'source-in'; mc.fillRect(0, 0, mC.width, mC.height); c.globalAlpha = a.vis; c.drawImage(mC, X - 150, Y - 200, 280, 250); c.globalAlpha = 1;
}
// 一次出招＝演員 ＋ 時間表。place()：要站在哪 [x, y, 上下, 面向]；play：[[前搖開始後第幾秒, 做什麼], …]；做的事可以回傳更多 [秒, 事]；hit：最後一次打下去是第幾秒，之後就可以換別招
function scene(o, place, play, hit, end, more, chase) {
  const L = o.lead == null ? SOON.boss : o.lead, a = actor(o, place()), Q1 = play.slice().sort((p, q) => p[0] - q[0]); let i = 0, on1 = 0;
  hazard({ kind: 'actor', life: L + end + .16, shape: null, wait: 1, a, tick(dt, t) {
    if (!on1) { on1 = 1; const p = place(); a.go(...p); a.do(p[1] < RY() - 14 && p[2] > 0 ? 'readyUp' : 'ready'); } else if (chase && t < L) a.go(...place(), 1);
    while (i < Q1.length && t - L >= Q1[i][0]) { const r = Q1[i++][1](a); if (Array.isArray(r)) { Q1.push(...r); Q1.sort((p, q) => p[0] - q[0]); } } if (a.real && !a.on) { this.wait = i < Q1.length ? 1 : 0; return; } if (more && t >= L) more(a, t - L, dt); a.tick(dt); if (t >= L + (a.hit || hit) + .03) a.soft = 1; if (t >= L + (a.end || end)) { this.wait = 0; a.free(); } },
    draw() { drawActor(a); } });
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
function crescent(x0, y0, ang, H, speed, warn, far, foot, onGo) {      // 往 ang 的方向一直飛；warn 秒之前只是一彎光
  const C = Math.cos(ang), Z = Math.sin(ang), n = 5, D = t => { const q = Math.max(0, t - warn); return speed * (q - .055 * (1 - Math.exp(-q / .055))); }, life = warn + .06 + far / speed, r = clamp(H * .07, 7, 15), grow = t => Math.min(1, .3 + t * 9), pop = a => 1 + .14 * Math.exp(-9 * a) * Math.cos(20 * a), long = a => 1 + .3 * (1 - Math.exp(-9 * a));
  const pts = t => { const d = D(t), X = x0 + C * d, Y = y0 + Z * d; return Array.from({ length: n + 1 }, (_, i) => { const v = i / n * 2 - 1, a = -H * .34 * v * v + 4 - r, b = v * (H / 2 - r * .8); return [X + C * a - Z * b, Y + Z * a + C * b]; }); };
  return hazard({ kind: 'moon', life, seen: () => [[x0, y0, x0 + C * far, y0 + Z * far, H / 2]], shape: t => { if (t < warn) return null; const p = pts(t); return p.slice(1).map((b, i) => [...p[i], ...b, r]); },
    tick(dt, t) { cue(this, 'go', warn, onGo); if (t > warn && foot && Math.random() < dt * 20) { const x = x0 + C * D(t); foot > 0 ? puff(x, 2, 1) : splash(x, 3, 220, 0); } },
    draw(t) { if (t < warn) { const q = t / warn; drawCres(x0, y0, ang, H * grow(t), 1, .2 + .5 * q * q); return; } const d = D(t), a = t - warn; drawCres(x0 + C * d, y0 + Z * d, ang, H * pop(a), Math.min(1, (life - t) * 8), long(a)); },
    fx(t) { const q = t / warn, d = D(t), a = t - warn, hot = q > .8 && q < 1; rim(moonRim(x0 + C * d, y0 + Z * d, ang, H * (a < 0 ? grow(t) : pop(a)), a < 0 ? .2 + .5 * q * q : long(a)), a < 0 ? 1.6 + 5 * q * q * (hot ? 1.7 : 1) : 2.6, Math.min(1, (life - t) * 8) * .9); } });
}
const MOON_H = { s: 108, m: 200, l: 430 };
const soon = (o, t) => o.run ? clamp(player.x + player.vx * t / run.pace, AL() + 30, AR() - 30) : player.x;      // run: 1＝玩家正在跑，照他跑過去的地方算時間
const farSide = f => f === 'far' ? player.x > midX() ? 'L' : 'R' : f === 'way' ? run.way > 0 ? 'R' : 'L' : f || 'R';      // from 也可以寫 'far'（離玩家遠的那一邊）、'way'（玩家正在跑過去的那一邊）
ATTACKS.moon = o => {
  const n = o.n || 1, gap = o.gap || .6, sp = (o.speed || 700) * FAST, side = o.sky ? 1 : laneOf(o.side), from = side < 0 ? 'R' : farSide(o.from), dir = from === 'R' ? -1 : 1, up = o.high || 0, H = o.sky ? o.H || 128 : side > 0 ? MOON_H[o.size || 's'] : 150;
  const cy = o.sky ? RY() - (o.high || 330) : laneY(side, side > 0 ? up + H / 2 + 2 : H / 2 + 2), fy = o.sky ? cy + 60 : side < 0 ? laneY(-1, 0) : H > 150 || up ? cy + 62 : RY(), foot = o.sky || up || H > 150 ? 0 : side;
  const place = () => [o.sky ? clamp(player.x - dir * 290, AL() - 72, AR() + 72) : dir < 0 ? AR() + 72 : AL() - 72, fy, side, -dir], x0 = a => a.tx + dir * 34;      // 天降：飛到玩家斜上方，角度才夠陡、一步就閃得開
  const shot = (a, lw) => { if (o.sky) a.go(...place()); a.do('moonSet'); const X = x0(a), ang = o.sky ? Math.atan2(laneY(player.side, 46) - cy, player.x - X) : dir < 0 ? Math.PI : 0; crescent(X, cy, ang, H, sp, lw, o.sky ? 800 : ROOM + 190, foot, () => { punch(Math.cos(ang) * (H > 190 ? 7 : 4), Math.sin(ang) * 5); }); };
  const most = (o.land || o.warn || .7) + (n - 1) * gap;
  scene(o, place, [[0, a => {
    const w = o.land ? Math.max(.35, o.land - (o.sky ? Math.hypot(player.x - x0(a), laneY(player.side, 46) - cy) : Math.abs(soon(o, o.land) - x0(a))) / sp - .04) : o.warn || .7, more = [];      // land：要在第幾秒打到玩家（離得近就蓄力久一點）
    shot(a, w); for (let i = 0; i < n; i++) { const T = w + i * gap, lw = Math.min(gap - .08, .55); if (i) more.push([T - lw, b => shot(b, lw)]); more.push([T - STRIKE, b => b.do('moonCut')]); } a.hit = w + (n - 1) * gap; a.end = a.hit + .14; return more;
  }]], most, most + .14, null, o.sky);
};

// ---------- 衝刺 ----------
ATTACKS.rush = o => {
  if (o.zone) return fallRush(o);
  const sp = (o.speed || 1750) * FAST, lane = o.lane === 'me' ? player.side > 0 ? 'low' : 'under' : o.lane || 'low', side = !o.dive && lane === 'under' ? -1 : 1, from = side < 0 ? 'R' : farSide(o.from), dir = from === 'R' ? -1 : 1, up = lane === 'air' && !o.dive ? 118 : 0, x0 = o.dive ? clamp(player.x - dir * 330, AL() - 72, AR() + 72) : dir < 0 ? AR() + 72 : AL() - 72, HW = 46;
  const y0 = o.dive ? RY() - (o.high || 345) - 50 : laneY(side, up + 58), D = o.dive ? 850 : ROOM + 144, X = t => sp * clamp(t - w, 0, D / sp), fy = o.dive ? 50 : side > 0 ? 58 : -58; let w = o.warn || .7, end = w + D / sp, ang = dir < 0 ? Math.PI : 0, C = Math.cos(ang), Z = 0, tilt = 0; const N = (d, s) => [x0 + C * d - Z * s, y0 + Z * d + C * s];
  const band = () => {
    if (o.land) { w = Math.max(.35, o.land - (o.dive ? Math.hypot(player.x - x0, laneY(player.side, 50) - y0) : Math.abs(player.x - x0)) / sp); end = w + D / sp; }      // land：要在第幾秒打到玩家
    if (o.dive) { ang = Math.atan2(laneY(player.side, 50) - y0, player.x - x0); C = Math.cos(ang); Z = Math.sin(ang); tilt = Math.atan2(Z, Math.abs(C)); } const dry = f => { c.save(); if (Z > 0) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); } f(); c.restore(); };
    hazard({ kind: 'rush', life: end + .2, seen: () => [[x0, y0, x0 + C * D, y0 + Z * D, HW]], shape: t => t < w || t > end ? null : [[...N(X(t) - 45, 0), ...N(X(t) + 30, 0), 43]],
      tick(dt, t) { if (t > w && t < end) { const [x, y] = N(X(t), 0); inRed(() => sparks(x, y, 2, 380, ang + Math.PI, .4)); if (!o.dive && !up) puff(x, 2, side); if (o.dive) cue(this, 'fl', w + (RY() - y0) / Z / sp, () => { const X1 = x0 + C * (RY() - y0) / Z; puff(X1, 22, 1); puff(X1, 18, -1); scars.push({ x: X1, a: ang, t: 0 }); punch(0, 8); }); } },
      back(t) { if (t < w) { const k = t / w, e = Math.min(1, t * 9) * (D + 700), hot = w - t < .1; dry(() => { shape([N(-30, -HW - 4), N(e, -HW - 4), N(e, HW + 4), N(-30, HW + 4)], 'rgba(11,2,5,.8)'); shape([N(-30, -HW), N(e, -HW), N(e, HW), N(-30, HW)], hot ? 'rgba(255,196,196,.92)' : `rgba(${Math.round(150 + 60 * k)},14,44,${.62 + .2 * k})`); }); } },      // 整條路鋪滿：實心、黑邊。快要衝的時候閃白
      draw(t) { if (t < w) return; const d = X(t), k = t > end ? 1 - (t - end) / .2 : 1; dry(() => drawSpear(...N(d + 74, 0), ang, Math.min(640, d + 150), 158, k)); },
      fx(t) { if (t < w || t > end) return; const d = X(t), L = Math.min(420, d); shape([N(d + 74, 0), N(d - L * .2, -3.4), N(d - L, 0), N(d - L * .2, 3.4)], 'rgba(255,150,150,.85)'); } });
  };
  const most = (o.land || w) + D / sp; scene(o, () => [x0, y0 + fy, side, -dir], [[0, a => { a.do('rushSet'); band(); a.hit = end; a.end = end + .02; return [[w, a => { a.do('rushGo', a.real ? 1 : 0); punch(C * 10, Z * 8); if (!o.dive && !up) puff(x0, 14, side); }], [end, a => {
    if (o.dive) { splash(x0 + C * D, 30, 420, 0); if (a.real) { a.free([from === 'R' ? AL() - 72 : AR() + 72, RY() - 190, 1, dir]); G.clip = null; G.bpose = 'hover'; } else a.vis = 0; }      // 衝進湖裡，從另一邊的空中回來
    else { a.f = dir; if (a.real) { G.bf = dir; G.bsmear = 0; } a.do('skid'); puff(x0 + dir * D, 12, side); } }]]; }]], most, most + .02, (a, t) => { if (t < w) a.lean(tilt * .7 * ss(0, w, t)); else if (t < end) { a.lean(tilt); a.at(x0 + C * X(t), y0 + Z * X(t) + fy); } else a.lean(0); });
};

// 砸下來：站在那一段的正上方，整段鋪滿紅帶，然後直直衝進湖裡
const zoneOf = x => x < zoneX('L') + 134 ? 'L' : x > zoneX('R') - 134 ? 'R' : 'M';
function safeZone(peek) {                              // 這一拍哪一段是安全的：一定在玩家的隔壁（站中間就輪流往左、往右），所以每次都得跑、也一定跑得到
  const s = run.safe; if (s && run.t - s.t < .8) return s.z;      // 同一拍的都用同一個答案
  const at = s && run.t - s.t < 1.7 ? s.z : zoneOf(player.x), z = at !== 'M' ? 'M' : run.turn ? 'L' : 'R'; if (!peek) { if (at === 'M') run.turn = !run.turn; run.safe = { t: run.t, z }; } return z;
}
function fallRush(o) {
  const w = o.warn || .9, y0 = RY() - 330, D = gy + 40 - y0, sp = 2400, end = w + D / sp, X = t => sp * clamp(t - w, 0, D / sp); let xa, xb, cx, hw, mid, n, f, segs;
  const pick = safe => {                               // 鋪在哪一段：先飛過去等，紅帶出現的那一刻才真的決定
    const [z0, z1] = ZONE[['L', 'M', 'R'].filter(z => z !== safe)[o.zone - 1]]; xa = AL() + z0; xb = AL() + z1; mid = (xa + xb) / 2; cx = clamp(mid, AL() - 30, AR() + 30); hw = (xb - xa) / 2; n = Math.max(2, Math.round((hw * 2) / 62)); f = player.x < cx ? 1 : -1;
    segs = Array.from({ length: n }, (_, i) => { const x = xa + (i + .5) * (hw * 2 / n); return [x, RY() - 420, x, gy, hw / n - 2]; });
  }; pick(safeZone(1));
  scene(o, () => [cx, y0 + 40, 1, f], [[0, a => { const was = cx; pick(safeZone()); if (cx !== was) a.go(cx, y0 + 40, 1, f); a.do('rushSet');
    hazard({ kind: 'rush', life: end + .3, seen: () => segs, shape: t => t >= w + .04 && t < w + .2 ? segs : null,
      tick(dt, t) { cue(this, 'hit', w + (RY() - y0) / sp, () => { punch(0, 14); if (!calm) quake(4); for (const s of segs) { puff(s[0], 14, 1); puff(s[0], 10, -1); scars.push({ x: s[0], a: Math.PI / 2, t: 0 }); } inRed(() => sparks(mid, RY() - 10, 50, 760, -1.57, 1.6)); redGlow(mid, RY() - 40, 1.3); }); cue(this, 'wet', w + (gy - y0) / sp, () => { for (const s of segs) splash(s[0], 12, 520, 0); water(mid, Math.min(170, hw * 1.3), 120, .9, 1); }); },
      back(t) { if (t >= w) return; const k = t / w, e = Math.min(1, t * 8), hot = w - t < .1, yb = lerp(RY() - 760, gy + 2, e), box = (p, col) => shape([[xa - p, RY() - 1200], [xb + p, RY() - 1200], [xb + p, yb], [xa - p, yb]], col); box(4, 'rgba(11,2,5,.8)'); box(0, hot ? 'rgba(226,40,70,.92)' : `rgba(${Math.round(150 + 60 * k)},14,44,${.56 + .2 * k})`); },
      draw(t) { if (t < w) return; const d = X(t), k = t > end ? 1 - (t - end) / .3 : 1; c.save(); c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); segs.forEach((s, i) => drawSpear(s[0], y0 + d + 60 - 70 * H1(i * 3.3), Math.PI / 2, Math.min(620, d + 160), hw * 2 / n * 1.5, k)); c.restore(); },
      fx(t) { if (t < w || t > end) return; const d = X(t); for (const s of segs) shape([[s[0], y0 + d + 60], [s[0] - 3.4, y0 + d - 90], [s[0], y0 + Math.max(0, d - 420)], [s[0] + 3.4, y0 + d - 90]], 'rgba(255,150,150,.85)'); } }); }],
    [w, a => { a.do('rushGo'); }], [end, a => { splash(cx, 24, 420, 0); if (a.real) { a.free([cx > MX() - 70 ? AL() - 72 : AR() + 72, RY() - 190, 1, cx > MX() - 70 ? -1 : 1]); G.clip = null; G.bpose = 'hover'; } else a.vis = 0; }]], end, end + .02,
    (a, t) => { if (t < w) a.lean(1.35 * ss(0, w * .5, t)); else if (t < end) { a.lean(1.5); a.at(cx, y0 + 40 + X(t)); } else a.lean(0); });
}

// ---------- 近身砍 ----------
ATTACKS.near = o => {
  const n = Math.min(2, o.n || 1), gap = o.gap || .65, w = o.warn || .65, play = []; let bs = 0;
  const spot = () => { const cx = clamp(player.x, AL(), AR()); if (!bs) bs = Math.random() < .5 ? 1 : -1; if (cx > AR() - 150) bs = -1; else if (cx < AL() + 150) bs = 1; return [cx + bs * 104, laneY(player.side, player.side > 0 && player.h > 120 ? 90 : 0), player.side, bs]; };
  for (let i = 0; i < n; i++) {
    const T0 = i ? Math.max(w + (i - 1) * gap + .05, w + i * gap - w) : 0, W = w + i * gap - T0;      // 砍完一刀才鎖定下一個位置
    play.push([T0, a => {
      const cx = clamp(player.x, AL(), AR()), b1 = (spot(), bs), up = player.side > 0, top = up ? RY() - 330 : RY() + TH + 3, bot = up ? RY() - 3 : gy - 6, P2 = v => [cx - b1 * 34 * (1 - v * v) + b1 * 17, lerp(top, bot, (v + 1) / 2)], seg = [[...P2(-1), ...P2(0), 34], [...P2(0), ...P2(1), 34]], s = spot(); a.go(cx + b1 * 104, s[1], s[2], b1, 1); a.do('nearSet');
      hazard({ kind: 'near', life: W + .26, seen: () => seg, shape: t => t >= W && t < W + .1 ? seg : null,
        tick(dt, t) { cue(this, 'cut', W, () => { punch(-b1 * 6, 5); inRed(() => sparks(cx, s[1] - 50 * s[2], 16, 560, Math.PI / 2, .6)); scars.push({ x: cx, a: Math.PI / 2, t: 0 }); up ? puff(cx, 12, 1) : splash(cx, 16, 340, 0); }); },
        draw(t) {
          if (t >= W) {                                // 刀從上往下刷：刀頭先到底，刀尾再追上來
            const q = clamp((t - W) / .26, 0, 1), HT = bot - top, y1 = top + HT * (1 - Math.pow(1 - Math.min(1, q * 3), 2)) + 8, y2 = top - 8 + HT * Math.pow(clamp((q - .3) / .7, 0, 1), 1.4), ww = (up ? 188 : 130) * (1 - q * .45); c.save(); c.beginPath(); c.rect(cx - 400, y2, 800, Math.max(0, y1 - y2)); c.clip(); c.translate(cx - b1 * 30, 0); c.scale(b1, 1); c.globalAlpha = Math.min(1, (1 - q) * 3); c.drawImage(BOW[frameNow()], -ww * .2, top - 6, ww, HT + 12); c.restore(); return; }
          const g = Math.min(1, t * 11), k = t / W, hot = W - t < .12, m = 2.2 + 2.2 * k, arc = (w1, col) => { const a = [], b = []; for (let j = 0; j <= 18; j++) { const v = -1 + 2 * g * j / 18, p = P2(v), q = w1 * Math.pow(1 - v * v, .5) + .4; a.push([p[0] + q, p[1]]); b.unshift([p[0] - q, p[1]]); } shape([...a, ...b], col); }; arc(m + 2.6, INK); arc(m, hot ? HOT : RED); },
        fx(t) { if (t < W) { const g = Math.min(1, t * 11); rim(v => P2(-1 + (v + 1) * g), 1.3 + 1.6 * t / W, .9); } else { const q = (t - W) / .26; if (q < .45) rim(P2, 5 * (1 - q * 2.2), .95); } } });
    }], [T0 + W - STRIKE, a => a.do('nearCut')]);
  }
  const hit = w + (n - 1) * gap; scene(o, spot, play, hit, hit + .16, null, 1);
};

// ---------- 線 ----------
const LINE_Y = { high: () => laneY(1, 192), low: () => laneY(1, 48), under: () => laneY(-1, 66) }, FUSE = .5, BLAST = 34;      // 三條橫線的高度；爆之前火花要燒幾秒；爆開來半徑多大
function boom(P2, a, W, i) {                           // 一條線炸開：瞬間撐到最寬，再碎成一條細的
  const n = 46, w = W * (a < .12 ? a / .12 : Math.pow(1 - (a - .12) / .88, 1.5)); if (w < .6) return; const z = P2(0), r = P2(.01), d = Math.hypot(r[0] - z[0], r[1] - z[1]) || 1, nx = -(r[1] - z[1]) / d, ny = (r[0] - z[0]) / d, fl = Math.floor(clock * 24) + i * 7;
  for (const [k, col, jag] of [[1.16, INK, .5], [.92, '#a50c2c', .5], [.66, RED, .42], [.26, HOT, .25]]) { const A = [], B = []; for (let m = 0; m <= n; m++) { const p = P2(m / n * 2 - 1), q = w * k * (1 - jag * H1(m * 1.7 + fl + k * 9)), q2 = w * k * (1 - jag * H1(m * 2.3 + fl * 1.3 + k * 5)); A.push([p[0] + nx * q, p[1] + ny * q]); B.unshift([p[0] - nx * q2, p[1] - ny * q2]); } shape([...A, ...B], col); }
}
function burnLine(q, wt, i, R, fuse = FUSE) {          // 一條線：先畫好 → 火花燒過去 → wt 秒的時候爆開
    const X = Math.cos(q.a) * q.L, Y = Math.sin(q.a) * q.L, seg = [[q.x - X, q.y - Y, q.x + X, q.y + Y, R]], vert = Math.abs(Math.sin(q.a)) > .5, P2 = v => [q.x + X * v, q.y + Y * v], [vA, vB] = vert || i % 2 ? q.v : [q.v[1], q.v[0]], lit = t => clamp((t - wt + fuse) / fuse, 0, 1), jx = Math.sin(q.a) * 2, jy = Math.cos(q.a) * 2;
    const wet = f => { c.save(); c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3002); c.clip(); f(); c.restore(); };
    return hazard({ kind: 'cut', line: q, life: wt + .36, seen: () => seg, shape: t => t >= wt && t < wt + .12 ? seg : null,
      tick(dt, t) {
        const k = lit(t); if (k > 0 && k < 1 && Math.random() < dt * 90) { const p = P2(lerp(vA, vB, k)); inRed(() => sparks(p[0], p[1], 2, 260, q.a + (vA > vB ? 0 : Math.PI), 1)); }      // 火花沿著線燒過去
        cue(this, 'cut', wt, () => { inRed(() => { for (let m = 0; m < 9; m++) { const p = P2(lerp(q.v[0], q.v[1], (m + Math.random()) / 9)); sparks(p[0], p[1], 5, 620, q.a + (m % 2 ? 1.57 : -1.57), .9); } }); punch(vert ? 5 : 0, vert ? 2 : 6); const s = vert ? (RY() - q.y) / Y : 0; redGlow(...P2(s), 1);
          if (vert) { const rx = q.x + s * X; scars.push({ x: rx, a: q.a, t: 0 }); puff(rx, 9, 1); puff(rx, 6, -1); splash(q.x + (gy - q.y) / Y * X, 12, 420, 0); } else for (let m = 0; m < 7; m++) { const x = AL() + (m + .5) / 7 * ROOM; if (q.y < RY()) puff(x, 3, 1); else splash(x, 6, 320, 0); } }); },
      draw(t) { wet(() => {
        if (t >= wt) { boom(P2, (t - wt) / .36, R + 9, i); return; } const k = lit(t), g = -1 + 2 * Math.min(1, t / .09), l = [P2(-1), P2(g)]; line(l, 11, INK); line(l, 6.4, RED); line(l, 2.2, '#ff9aa4');
        if (k > 0) { const h = wt - t < .1, J = () => [rand(-1, 1) * jx * k, rand(-1, 1) * jy * k], e = [P2(vA + (vA > vB ? 1 : -1) * .4), P2(lerp(vA, vB, k))].map(p => { const r = J(); return [p[0] + r[0], p[1] + r[1]]; }); line(e, h ? 26 : 18, INK); line(e, h ? 19 : 11.5, h ? '#ffb3b9' : '#ff4a66'); line(e, h ? 9 : 5, HOT); } }); },
      fx(t) { const k = lit(t); if (t >= wt) { const a = (t - wt) / .36; if (a < .5) line([P2(-.6), P2(.6)], 9 * (1 - a * 2), 'rgba(255,180,176,.9)'); } else if (k > 0) { const p = P2(lerp(vA, vB, k)); line([P2(vA), p], 2.6 + 3 * k, 'rgba(255,170,166,.85)'); dot(p[0], p[1], 8 + 3 * Math.random(), 'rgba(255,235,225,1)'); } } });
}
ATTACKS.cut = o => {
  const l1 = q => q.slim ? 26 : BLAST;                  // 斜線細一點，站在兩條中間才夠寬
  const every = o.every || .07, w = o.warn || .8, V = o.L.map((l, i) => { const x = AL() + (l.x || 0) * WIDE(), q = l.h ? { x: midX(), y: LINE_Y[l.h](), a: .004, L: 1500, v: [-.44, .44] } : l.d ? { x, y: RY() + TH / 2, a: l.d > 0 ? 1.02 : Math.PI - 1.02, L: 1300, v: [-.4, .17], slim: 1 } : { x, y: RY() - 60, a: Math.PI / 2 + (l.tilt || 0), L: 1000, v: [-.38, .25] }; q.t = l.t != null ? l.t : (o.L.length - 1) * every + w + i * (o.gap || .3); return q; });
  const T = Math.min(...V.map(q => q.t)), near1 = player.x > midX() ? 'L' : 'R', [px1, ph] = Array.isArray(o.at) ? [AL() + o.at[0] * WIDE(), o.at[1]] : [(o.at || near1) === 'R' ? AR() + 60 : AL() - 60, 215], play = [];
  play.push([0, a => { a.do('cutSet'); const dn = V.length * every + .55; if (o.dark) hazard({ kind: 'dark', life: dn, shape: null, tick(dt, t) { G.dark = Math.max(G.dark || 0, Math.min(1, t * 6) * Math.min(1, (this.life - t) * 5)); } }); }], [T - STRIKE, a => a.do('cutGo')], [T, a => { redSteel(a.tx + a.f * -6, a.ty - 62, 70, .5, 5); }]);
  V.forEach((q, i) => play.push([i * every, () => burnLine(q, q.t - i * every, i, l1(q))]));
  scene(o, () => [px1, RY() - ph, 1, player.x < px1 ? 1 : -1], play, T, T + .2);
};

// 追著爆：從背後一條接一條爆過來。中間沒有空隙，一直往前跑就追不上，跑到底那一小段是安全的
const CHASE = { step: 72, from: -34, to: 640, fuse: .42 };
ATTACKS.chase = o => {
  const d = o.to ? o.to === 'L' ? -1 : 1 : player.x > midX() ? -1 : 1, x0 = d > 0 ? AL() + CHASE.from : AR() - CHASE.from, v = o.v || 300, n = Math.floor((CHASE.to - CHASE.from) / CHASE.step) + 1, w = o.warn || 1, end = w + (n - 1) * CHASE.step / v, play = [], xs = d > 0 ? AL() - 72 : AR() + 72;
  const at = i => [x0 + d * i * CHASE.step, Math.PI / 2 + (H1(i * 3.7) - .5) * .1, w + i * CHASE.step / v];      // 第 i 條：在哪裡、多斜、幾秒爆
  for (let i = 0; i < n; i++) {                        // 第一條提早畫出來，讓玩家知道從哪一頭開始
    const [x, a1, T] = at(i), f = i ? CHASE.fuse : .95; play.push([Math.max(0, T - f), () => { burnLine({ x, y: RY() - 60, a: a1, L: 1000, v: [-.38, .25] }, Math.min(T, f), i, 41, f); }]); if (i % 2 === 0) play.push([T, a => a.do('chaseCut')]);
  }
  play.push([0, a => { a.do('rushSet'); hazard({ kind: 'cut', known: 1, life: end + .2, shape(t) { const i = Math.floor((t - w) * v / CHASE.step); if (i < 0 || i >= n || t > at(i)[2] + .12) return null; const [x, a1] = at(i), X = Math.cos(a1) * 1000, Y = Math.sin(a1) * 1000; return [[x - X, RY() - 60 - Y, x + X, RY() - 60 + Y, 41]]; } }); }], [w - .12, a => a.do('chaseRun')]); run.way = d;      // known：會一路追到底是看得出來的，自動玩家也要知道
  scene(o, () => [xs, RY(), 1, -d], play, end, end + .25, (a, t) => { if (t > w - .1 && t < end) { const x = x0 + d * (v * (t - w) - 30); a.at(x, RY()); if (Math.random() < .5) puff(x, 2, 1); } });
};

// ---------- 丟刀：唯一可以彈回去的一招 ----------
function drawGreat(x, y, a, L, hot, pal) { drawSword({ x: x + Math.cos(a) * L * .38, y: y + Math.sin(a) * L * .38, a, L, hot, pal, age: .001, loose: 1 }); }      // 巨刀，(x, y)＝刀身中間
ATTACKS.spear = o => {
  const side = laneOf(o.side), from = side < 0 ? 'R' : farSide(o.from || 'far'), dir = from === 'R' ? -1 : 1, sp = (o.speed || 900) * FAST, xs = dir < 0 ? AR() + 72 : AL() - 72, y = laneY(side, 52), x0 = xs + dir * 96, L = 290, ang = dir < 0 ? Math.PI : 0;
  let w = o.warn || .8, end = w + 1, sent = null; const fly = () => {
    w = o.land ? Math.max(.4, o.land - Math.max(0, Math.abs(player.x - x0) - L * .42) / sp) : w; end = w + (ROOM + 420) / sp; const X = t => x0 + dir * (sp * Math.max(0, t - w) - 34 * ss(w - .3, w - .04, t) * (t < w ? 1 : 0));
    hazard({ kind: 'spear', dir, life: end, eta: t => (Math.max(0, w - t) + (Math.abs(player.x - x0) - L * .42 - 25 - Math.abs(X(Math.max(t, w)) - x0)) / sp) / run.pace, get gone() { return this.dead; }, seen: () => [[x0, y, x0 + dir * 900, y, 20]], shape(t) { return t < w || this.dead ? null : [[X(t) - dir * L * .3, y, X(t) + dir * L * .42, y, 17]]; },
      tick(dt, t) { if (this.dead) { if (sent) sent.end = this.hit ? .01 : t + .95; this.life = 0; return; } if (t > w + (ROOM + 60) / sp && sent) sent.end = .01; cue(this, 'go', w, () => { punch(dir * 8, 0); redGlow(x0, y, 1.2); inRed(() => sparks(x0, y, 40, 560, ang + Math.PI, .6)); puff(xs, 16, side); }); if (t < w && Math.random() < dt * 60) { const a = rand(0, TAU), d = rand(60, 170), k = this; bats.push({ x0: x0 + Math.cos(a) * d, y0: y + Math.sin(a) * d, x: x0, y, s: rand(3, 7), ph: rand(0, 9), age: 0, life: rand(.16, .3), home: () => [x0 + dir * rand(-60, 90), y] }); } if (t > w) inRed(() => sparks(X(t) - dir * 60, y, 2, 300, ang + Math.PI, .4)); },
      draw(t) { if (this.dead) return; const g = 1 - Math.pow(1 - clamp(t / (w * .55), 0, 1), 3), x = X(t), j = t < w ? rand(-1.4, 1.4) * ss(w - .35, w, t) : 0; if (t > w) drawSpear(x + dir * L * .46, y, ang, Math.min(520, 120 + sp * (t - w)), 104, .8); c.save(); c.globalAlpha *= Math.min(1, t * 8); drawGreat(x + dir * 3, y + j + 2.5, ang, L * (.3 + .72 * g), .2, BLOOD); drawGreat(x, y + j, ang, L * (.3 + .7 * g), .55 + .45 * clamp(t / w, 0, 1), BLOOD); c.restore(); },
      fx(t) { if (this.dead) return; const g = clamp(t / w, 0, 1), x = X(t), h = L * (.3 + .7 * g); shape([[x + dir * h * .44, y], [x + dir * h * .1, y - 2.6 - 2 * g], [x - dir * h * .3, y], [x + dir * h * .1, y + 2.6 + 2 * g]], `rgba(255,190,186,${.35 + .55 * g})`); } }); };
  scene(o, () => [xs, side > 0 ? RY() : laneY(-1, 0), side, -dir], [[0, a => { a.do('spearSet'); fly(); a.hit = 1e9; a.end = w + 2.2; sent = a; return [[w - STRIKE, b => b.do('spearGo')]]; }]], o.land || w, (o.land || w) + 2.2);
};
ATTACKS.sword = o => putSword(o);

// ---------- 先想躲法，再配攻擊 ----------
// 每一招從前搖開始到打到玩家最多要幾秒（離得比較近的話，她會多蓄力一下，所以還是準時打到）；她出完手（可以換別招）要幾秒
const HIT = { moon: o => o.warn + (o.sky ? 430 : 640) / ((o.speed || 700) * FAST), rush: o => o.zone ? o.warn + .12 : o.warn + (o.dive ? 490 : 700) / ((o.speed || 1750) * FAST), near: o => o.warn, spear: o => o.warn + 560 / ((o.speed || 900) * FAST), chase: o => o.warn };
const DONE = { moon: o => o.land - .1 + ((o.n || 1) - 1) * (o.gap || 0), rush: o => o.zone ? o.warn + .28 : o.land + .3, near: o => o.warn + ((o.n || 1) - 1) * (o.gap || 0) + .04, spear: o => o.warn + 560 / ((o.speed || 900) * FAST) + 1.05, chase: o => o.warn + (CHASE.to - CHASE.from) / (o.v || 300) + .2 };
const cols = (x, step, n, o = {}) => Array.from({ length: n }, (_, i) => ({ x: x + i * step, ...o }));      // 一排一樣的線：從 x 開始，每隔 step 一條，共 n 條
function route(o, ...phrases) {
  const S1 = [], how = S1.how = [], talk = S1.talk = [];  S1.o = o; const { beat, warn, rest = .3, link, speed, step = 125 } = o; let end = SOON.shade - rest, free = 0, late = 0, tail1 = 0, tail = '';
  for (const ph of phrases) {
    const items = [], lines = [], acts = [], gift = []; let b = 0, last = null;
    let hop = 0; while (hop < ph.length && ph[hop][0] === '跳') hop++; if (tail1 + hop > 2) late = Math.max(late, .38); if (ph[0][0] === '換邊' && ['閃開', '站中間'].includes(tail)) late = Math.max(late, .7);
    for (const [name, ...rest1] of ph) {
      let len = typeof rest1[0] === 'number' ? rest1.shift() : 1; const run1 = rest1.find(a => a[0] === 'chase'); if (run1 && len === 1) len = ((CHASE.to - CHASE.from) / ((run1[1] || {}).v || 300) + .5) / beat; if (name === '換邊' && b) b += acts[acts.length - 1][1] === '換邊' ? .7 : .45;      // 前面多留一點時間讓玩家跑過去
       if (name === '彈刀' && b) b += .5; acts.push([b * beat, name, rest1]);
      rest1.forEach(([n, q = {}], i) => {
        if (n === 'line') { if (!q.roll) lines.push({ ...q, t: b * beat }); else { const m = q.n || 5, st = q.d ? step * 1.28 : step, W1 = (m - 1) * st, C = cols(295 - W1 / 2 + (q.x || 0), st, m, q.d ? { d: q.d } : {}); (q.roll === 'R' ? C.reverse() : C).forEach((l, j) => lines.push({ ...l, t: b * beat + j * (q.gap || .3) })); } return; }
        if (n === 'sword') { gift.push([b * beat, q]); return; }
        if (n === 'chase') q = { warn: 1, ...q }; if (n === 'rush' && q.zone) q = { warn: Math.max(1.35, warn * 1.35 + .3), ...q };
        const key1 = n + JSON.stringify(q); if (!i && rest1.length === 1 && last && last.key === key1 && last.b + last.k === b && (n !== 'near' || last.k < 2) && n !== 'rush') { last.k++; Object.assign(last.o, { n: last.k, gap: beat }); return; }      // 連續兩拍一樣的招＝同一個人連出兩下
        const it = { n, b, k: 1, key: key1, o: { warn, ...(n === 'moon' ? { speed } : {}), ...q } }; items.push(it); last = i ? last : rest1.length === 1 ? it : null; });
      b += len;
    }
    for (const it of items) { const h = HIT[it.n](it.o); it.ws = it.b * beat - h; if (it.n !== 'near' && it.n !== 'chase' && !it.o.zone) it.o.land = +h.toFixed(3); }
    if (lines.length) {                                // 線：全部先畫好（第一拍之前），各自等自己那一拍才爆
      lines.sort((p, q) => p.t - q.t); const every = .07, ws = Math.min(-.35, lines[0].t - FUSE - .15) - lines.length * every; items.push({ n: 'cut', ws, o: { L: lines.map(l => ({ ...l, t: +(l.t - ws).toFixed(3) })), every, ...(lines.length > 4 ? { dark: 1 } : {}) }, done: lines[0].t - ws });
    }
    if (!items.length) items.push({ n: 'rest', ws: -.6, o: {} });
    items.sort((p, q) => p.ws - q.ws); const solo = items.find(q => q.n === 'spear'); const net = lines.length > 3 ? items.find(q => q.n === 'cut').ws : 0, B = Math.max(link && how.length ? Math.max(end + link + late, end + .12 - net) : end + rest - items[0].ws, solo ? free + SOON.boss + .02 - solo.ws : 0);      // link：上一段的最後一拍過後幾秒就接下一段（很多線的時候，等上一段打完才開始畫；剛跳完兩段跳、或連跳超過兩下，會來不及落地，多等一下 late）
    for (const [t, q] of gift) S1.push([+Math.max(0, B + t - (q.at === 'safe' ? 1.35 : Math.min(1.1, beat + .1))).toFixed(3), 'sword', q]);
    for (const it of items) { if (it.n === 'rest') continue; const t = B + it.ws, mine = t - SOON.boss >= free - .001, lead = mine ? SOON.boss : SOON.shade; if (mine) free = t + (it.done || DONE[it.n](it.o)) + .06; S1.push([+Math.max(0, t - lead).toFixed(3), it.n, { ...it.o, lead, ...(mine ? {} : { shade: 1 }) }]); }
    for (const [t, name, atk] of acts) how.push([B + t, name, atk]); talk.push([end + (link ? .06 : rest * .5), ph.map(e => e[0])]);
    tail = ph[ph.length - 1][0]; late = tail === '兩段跳' ? .5 : tail === '彈刀' ? .85 : 0; for (tail1 = 0; tail1 < ph.length && ph[ph.length - 1 - tail1][0] === '跳';) tail1++;
    end = B + Math.max(...acts.map(a => a[0]), ...lines.map(l => l.t), ...items.filter(q => q.n === 'chase').map(q => q.b * beat + (CHASE.to - CHASE.from) / (q.o.v || 300)));
  }
  return S1;
}

// 第一次遇到某一招時，畫面下方顯示的一句話
const TIPS = { spear: '她把刀丟過來了！手上有劍就按攻擊，彈回去', sword: '撿起地上的劍，等一下可以把她的刀彈回去', chase: '會從背後一路爆過來：往另一頭一直跑', zone: '紅色的地方都會砸下來：跑到沒有紅色的那一段', moon: '她刀往後舉：月牙。光有多高，月牙就有多高', rush: '她趴低：衝刺。離開那條紅帶', near: '她站到你旁邊舉刀：近身砍。離開原地，或換到另一面', cut: '線碰到不會痛，會照畫的順序一條一條爆。看火花燒到哪一條' };
