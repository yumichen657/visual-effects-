// ==================== 緋翼劍姬：她怎麼移動，還有畫紅色東西的小工具 ====================
// 招式在 attacks.js，短動作在 moves.js，這裡只管「她在哪裡、怎麼過去」

const WIDE = () => ROOM / 590, FAST = 1.3;             // 板子裡的 x 用 0～590 寫，會自動換算成場地寬度；飛行速度一起乘 FAST
const SPOT = { R: ER + 10, L: -EL - 134 };            // 她站在場地外側的左右兩個位置
const midX = () => (AL() + AR()) / 2, room = () => player.x > midX() ? -1 : 1, aimX = o => o.x != null ? AL() + o.x * WIDE() : player.x + (o.dx || 0) * 1.12 * room();
const laneOf = s => s === 'me' ? player.side : s === 'other' ? -player.side : s || 1, laneY = (side, h) => side > 0 ? RY() - h : RY() + TH + h;
const cue = (h, id, t, f) => { if (h.age >= t && !h[id]) { h[id] = 1; f(); } };
const inRed = f => withPal(BLOOD, f), redGlow = (x, y, v) => { glow(x, y, v); lightEl = BLOOD; };
const redArc = o => Q(Object.assign({ k: 13, a: 1, col: BLOOD }, o)), redSteel = (x, y, l, a, w = 2.6) => Q({ k: 6, x, y, w: l, h: w, rot: a, life: .12, line: 1, a: .85, col: BLOOD });

// ---------- 先畫好的圖：只算一次，之後放大縮小、轉方向都用同一張 ----------
const noise1 = H1;
const paint = (w, h, f) => { const k = mk(); k.width = w; k.height = h; f(k.getContext('2d')); return k; };
const FRAMES = [0, 41, 83, 127], frameNow = (o = 0) => Math.floor(clock * 16 + o) & 3;      // 四張輪流播
const SPEAR = FRAMES.map(sd => paint(760, 160, g => { const H1 = n => noise1(n + sd);                   // 一筆長刀光，尖端朝左：很多條細長的刀痕，頭收成一點，尾巴長短不一
  const stroke = (y0, a, b, t, col, al = 1) => { const tip = Math.pow(Math.min(1, a / .16 + .02), .8), p = [], q = [], n = 10; for (let i = 0; i <= n; i++) { const v = lerp(a, b, i / n), e = Math.pow(Math.min(1, v / .2), .75), y = 80 + y0 * 70 * e, w = t * (i < 2 ? i / 2 : 1 - Math.pow((i - 2) / 8, 1.6)); p.push([v * 760, y - w]); q.unshift([v * 760, y + w]); } g.globalAlpha = al * (.5 + .5 * tip); g.fillStyle = col; g.beginPath(); [...p, ...q].forEach((m, k) => k ? g.lineTo(...m) : g.moveTo(...m)); g.fill(); };
  for (let i = 0; i < 26; i++) { const y = H1(i * 2.7) * 2 - 1; stroke(y, Math.abs(y) * .16, .5 + H1(i * 5.1) * .5, 1.5 + 5 * H1(i), '#8f0a28', .85); }
  for (let i = 0; i < 16; i++) { const y = .3 + H1(i * 4.3) * .7; stroke(y, y * .18, .35 + H1(i * 3.3) * .6, 1.5 + 5 * H1(i * 1.7), '#1d0209'); }
  for (let i = 0; i < 18; i++) { const y = (H1(i * 3.9) * 2 - 1) * .85; stroke(y, Math.abs(y) * .15, .3 + H1(i * 6.1) * .6, 1 + 3.4 * H1(i * 2.1), i % 3 ? '#ea1c42' : '#ff6a86'); }
  stroke(0, 0, .92, 11, '#ff3d60'); stroke(-.06, 0, .8, 6.5, '#ffd6de'); stroke(-.05, .004, .6, 3.6, '#ffffff'); stroke(.24, .03, .5, 2.4, '#ffe3e8'); stroke(-.3, .04, .42, 2, '#ffe3e8'); g.globalAlpha = 1;
}));
const HALO = paint(128, 128, g => { const G1 = g.createRadialGradient(64, 64, 0, 64, 64, 64); G1.addColorStop(0, css(BLOOD.main, .75)); G1.addColorStop(.45, css(BLOOD.deep, .42)); G1.addColorStop(1, css(BLOOD.deep, 0)); g.fillStyle = G1; g.fillRect(0, 0, 128, 128); });
const halo = (x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(HALO, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
function stamp(img, x, y, ang, W, H, a, ox, oy) { const f = Math.cos(ang) > 0 ? 1 : -1; c.save(); c.globalAlpha = clamp(a, 0, 1); c.translate(x, y); c.rotate(ang); c.scale(-1, f); c.drawImage(img, -ox * W, -oy * H, W, H); c.restore(); }      // ang：往哪個方向飛
const drawSpear = (x, y, ang, L, W, a = 1) => stamp(SPEAR[frameNow()], x, y, ang, L, W, a, 0, .5);

// ---------- 她本人 ----------
const act = (name, smear = 0) => { G.bsmear = smear; if (CLIPS[name]) { G.clip = CLIPS[name]; G.ct = 0; } else G.clip = null; G.bpose = name; };      // 播短動作（moves.js），或換成一個姿勢
const wild = () => typeof raging === 'function' && raging();                                       // 暴走時：不瞬移，直接飛撲過去
function bossTo(to, side = 1, high = 0, blink = 0) {   // 換位置：同一側就用飛的／跳的，太遠或要倒掛才化成蝙蝠
  const bx = SPOT[to] != null ? SPOT[to] : AL() + to * WIDE() - ex, by = side > 0 ? -RH - high : -RH + TH, bf = SPOT[to] != null ? (to === 'L' ? -1 : 1) : player.x < ex + bx ? 1 : -1;
  if (Math.abs(G.bx - bx) < 6 && Math.abs(G.by - by) < 6 && G.bu === side) { G.bf = bf; G.goal = null; return; }
  if (!blink && side > 0 && G.bu > 0 && Math.abs(G.bx - bx) < (wild() ? 760 : 260) && !(G.blink > 0)) { G.goal = [bx, by]; face(bf); return; }
  scatter(20, 0, -20); Object.assign(G, { bx, by, bf, bu: side, bsmear: 0, blink: .17, goal: null, hop: by < -RH - 14 ? -1 : 0, rot: 0 }); BOSS.at = {}; BM.vx = BM.vy = 0; gather(.2, 18, 120);
}
const bossHome = () => { bossTo('R', 1); act('bidle'); };
const face = f => { if (G.bf !== f) { G.bf = f; turnBody(BB); } };
function bossIdle(dt) {
  if (G.blink > 0 && (G.blink -= dt) <= 0) appear(); const g = G.goal, up = !move && G.bu > 0 && (G.by < -RH - 14 || wild() && !['qte', 'dive', 'fall', 'back'].includes(G.st)); G.wing = (G.wing || 0) + ((up && !foe.gone ? G.st === 'rage' && G.t < 2 ? .34 : 1 : 0) - (G.wing || 0)) * Math.min(1, dt * (G.st === 'rage' ? 14 : 9));
  if (!move && !G.busy && !g && G.st === 'fight' && !(G.bpose === 'skid' && G.ct < .42)) face(player.x < ex + G.bx ? 1 : -1);                 // 沒在忙的時候會轉過來看著玩家
  if (move || G.busy || !g || !['fight', 'qte', 'intro', 'again'].includes(G.st)) { BM.vx *= Math.exp(-6 * dt); BM.vy *= Math.exp(-6 * dt); return; }
  // 飛過去：先加速再煞車，不是等速滑過去；從地板起飛前先蹲一下，落地時會沉一下
  const sky = g[1] < -RH - 14, low = G.by > -RH - 6; if (sky && low && !G.hop) { G.hop = wild() ? .03 : .09; if (!G.clip) act('hop'); BB.qs += 2.4; } if (G.hop > 0) { G.hop -= dt; if (G.hop > 0) return; G.hop = -1; BB.qs -= 5; BM.vy = -260; puff(ex + G.bx, 10, 1); }
  const mad = wild(), W2 = mad ? 170 : 62, D2 = mad ? 20 : 12.5, n = 2; for (let i = 0; i < n; i++) { const d = dt / n, dx = g[0] - G.bx, dy = g[1] + (sky ? Math.sin(clock * 3.2) * 9 : 0) - G.by; BM.vx += (W2 * dx - D2 * BM.vx) * d; BM.vy += (W2 * dy - D2 * BM.vy) * d; G.bx += BM.vx * d; G.by += BM.vy * d; }
  if (!sky && G.by > g[1] - 2 && G.hop < 0) { G.hop = 0; G.by = g[1]; BB.qs += 3.4; BM.vy = 0; puff(ex + G.bx, 14, 1); } if (!sky && G.by > g[1]) { G.by = g[1]; BM.vy = 0; } face(player.x < ex + G.bx ? 1 : -1);
}
