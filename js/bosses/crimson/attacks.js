// ==================== 緋翼劍姬：攻擊積木（boards.js 用這些拼成板子）====================
// 每個積木都一樣：先看得到（預告 warn 秒）→ 才會痛 → 消失。後面的設定都可以不寫，不寫就用預設值。
// 大小：角色大約 95 高。小劍氣、蝙蝠、飛劍約 1 倍，月牙、輪刃約 2～3 倍，紅線一律拉滿整個畫面。想整體改大小就改 SIZE。
//
// 位置　x：場地上的位置，0 最左、590 最右　　dx：離玩家多遠（正的＝比較空的那一側）；都不寫＝玩家腳下
// 面　　side：1 地板上面、-1 地板底下、'me' 玩家現在那一面、'other' 另一面　　from：'R' 從右邊來、'L' 從左邊來
//
//   line   紅線斬     { x/dx, tilt 直線歪多少, warn }　直線。加 h:1 變橫線 { side }，加 d:1 或 -1 變斜線
//   web    血網       { x/dx, high 網心多高, n 幾條, turn 轉多少, warn }　從一點放射出去的線
//   wave   月牙劍氣   { side, from, size:'s' 跳過|'m' 兩段跳|'l' 要換面, high 離地多高, speed, warn }
//   sky    天降月牙   { from, high 她飛多高, n 幾道, gap, H 多大, speed, warn }　她飛到空中，對準玩家斜著劈下來，會穿過地板
//   swoop  俯衝斬     { from, high, warn }　她從空中的角落斜斜衝過玩家，一路衝到底下；ghost:1 是影分身
//   bats   蝠群       { side, from, high 多高, n, gap, speed, warn }　一長串，沿直線飛
//   burst  蝠環       { x, high, n, speed, turn, warn }　從一點往四面散開
//   gate   蝠牆       { from, hole:'ground'|'jump'|'high'|'under' 洞在哪, speed, warn }
//   blade  飛劍       { warn, from }　出現時瞄準玩家，照出現的順序射出
//   rain   落劍       { x/dx, warn }　只打上面
//   thorn  血棘       { x/dx, warn }　從湖裡刺上來，只打底下
//   dash   突進       { side, from, warn }　她本人衝過去；ghost:1 是影分身
//   dive   墜斬       { x/dx, side, warn }　砸在地板上，兩邊再噴出劍氣
//   iai    居合       { side, from, band:'low' 可以跳過|'high' 站著別跳|'full' 要換面, warn }
//   tide   血潮       { warn, hold }　底下不能待　　fire 緋焰 { x, w, warn, hold }　上面這一段不能站
//   scythe 鐮擺       { x, amp, T, n, warn }　從天上垂下來擺盪　　wheel 輪斬 { x, spin, turns, dir, warn }　繞著地板轉
//   cage   血牢       { l, r, warn, hold }　兩邊的牆往內推　　dark 領域 { hold }　天色全黑，只剩紅線（只有畫面）
//   reel   輪刃       { side, high 多高（-1＝卡在地板中間，上下都擋）, from, speed, warn }　轉著慢慢飄過去，佔住一個高度
//   flow   劍氣流     { from, high 中間多高, amp 起伏多大, wave 起伏多密, n, gap, speed, turn, warn }　一串上下起伏，會穿過地板，從縫裡鑽
//   （延遲紅線不是新積木：把 line 的 warn 寫長就是「先畫好、晚點才斬」，boards-hard.js 的 late() 會幫你算）
//   claw   爪痕       { n 幾次, gap, warn }　暴走用：她撲到玩家旁邊抓三道，對準玩家那一刻的位置，上下都打得到
//   go     移動       { to:'R'|'L'|數字, side, high }
const SIZE = 1, WIDE = () => ROOM / 590, FAST = 1.3;   // 板子裡的 x 用 0～590 寫，會自動換算成場地寬度；場地變寬了，飛行速度一起乘 FAST
const SPOT = { R: ER + 10, L: -EL - 134 };            // 她站在場地外側的左右兩個位置
const midX = () => (AL() + AR()) / 2, room = () => player.x > midX() ? -1 : 1, aimX = o => o.x != null ? AL() + o.x * WIDE() : player.x + (o.dx || 0) * 1.12 * room();
const laneOf = s => s === 'me' ? player.side : s === 'other' ? -player.side : s || 1, laneY = (side, h) => side > 0 ? RY() - h : RY() + TH + h;
const noise1 = H1;
const cue = (h, id, t, f) => { if (h.age >= t && !h[id]) { h[id] = 1; f(); } };
const inRed = f => withPal(BLOOD, f), redGlow = (x, y, v) => { glow(x, y, v); lightEl = BLOOD; };
const redArc = o => Q(Object.assign({ k: 13, a: 1, col: BLOOD }, o)), redSteel = (x, y, l, a, w = 2.6) => Q({ k: 6, x, y, w: l, h: w, rot: a, life: .12, line: 1, a: .85, col: BLOOD });
const redLine = (p, k, hot) => { line(p, hot ? 26 : 18, css(BLOOD.deep, .5 * k)); line(p, hot ? 13 : 7.5, css(BLOOD.main, k)); line(p, hot ? 5.5 : 2.6, css(BLOOD.core, k)); };

// ---------- 先畫好的圖：月牙、刀光、紅光。只算一次，之後放大縮小、轉方向都用同一張 ----------
const paint = (w, h, f) => { const k = mk(); k.width = w; k.height = h; f(k.getContext('2d')); return k; };
const FRAMES = [0, 41, 83, 127], frameNow = (o = 0) => Math.floor(clock * 16 + o) & 3;      // 四張輪流播
const MOON = FRAMES.map(sd => paint(300, 320, g => { const H1 = n => noise1(n + sd);                    // 尖端朝左。前面是一筆粗墨，後面拖著撕開的血焰
  const X = u1 => 14 + 150 * Math.pow(Math.abs(u1), 1.9), Y = u1 => 160 + u1 * 150, poly = (a, f) => { g.fillStyle = f; g.beginPath(); a.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  for (let i = 0; i < 74; i++) { const u1 = H1(i * 3.1) * 1.8 - .9, x = X(u1) + 18, y = Y(u1), L = (50 + 190 * H1(i * 7.7)) * (1 - u1 * u1 * .8), t = 4 + 13 * H1(i * 1.9), G1 = g.createLinearGradient(x, 0, x + L, 0), r = H1(i * 5.3); G1.addColorStop(0, r > .72 ? 'rgba(255,92,120,.95)' : r > .3 ? 'rgba(206,16,48,.9)' : 'rgba(120,4,26,.9)'); G1.addColorStop(1, 'rgba(150,6,34,0)'); poly([[x, y - t], [x + L, y + (H1(i) - .5) * 30 - u1 * L * .16], [x, y + t]], G1); }
  const a = [], b = []; for (let i = 0; i <= 40; i++) { const u1 = i / 20 - 1, w = 40 * Math.pow(1 - u1 * u1, .8) + (i % 2 ? 5 : -3) * (1 - u1 * u1) * H1(i * 2.3) * 2; a.push([X(u1), Y(u1)]); b.unshift([X(u1) + w, Y(u1)]); }
  poly([...a, ...b], '#1d0209'); g.strokeStyle = '#ff5574'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); a.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); g.strokeStyle = 'rgba(255,232,236,1)'; g.lineWidth = 3.2; g.beginPath(); a.slice(5, -5).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
}));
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
const drawMoon = (x, y, ang, H, a = 1, long = 1) => stamp(MOON[frameNow(x * .013)], x, y, ang, H * .94 * long, H, a, .047, .5), drawSpear = (x, y, ang, L, W, a = 1) => stamp(SPEAR[frameNow()], x, y, ang, L, W, a, 0, .5);
function flyMoon(x, y, ang, H, a, age) {              // 飛出去的月牙：剛甩出來時拉長、彈一下，後面拖兩道殘影
  const C = Math.cos(ang), Z = Math.sin(ang), k = age < 0 ? 1 : 1 + .2 * Math.exp(-8 * age) * Math.cos(21 * age), long = 1 + (age < 0 ? 0 : .3 + .5 * Math.exp(-6 * age)) + .05 * Math.sin(clock * 37), wob = age < 0 ? 0 : Math.sin(clock * 23 + H) * .022;
  if (age > .03) for (const [d, f] of [[.44, .16], [.22, .3]]) { const D = d * H * Math.min(1, age * 7); drawMoon(x - C * D, y - Z * D, ang - wob, H * (1 - d * .22), a * f, long); } drawMoon(x, y, ang + wob, H * k, a, long);
}
const redBat = (x, y, dx, dy) => { halo(x, y, 46, .8); for (const [o, L, w, a] of [[0, 92, 5, .42], [-9, 58, 2.6, .3], [10, 66, 2.4, .26]]) shape([[x - dx * 16 - dy * (o + w), y - dy * 16 + dx * (o + w)], [x - dx * L - dy * o, y - dy * L + dx * o], [x - dx * 16 - dy * (o - w), y - dy * 16 + dx * (o - w)]], css(BLOOD.main, a)); };      // 蝙蝠身後的紅光，暗的地方才看得清楚

// ---------- 她本人的動作 ----------
const act = (name, smear = 0) => { G.bsmear = smear; if (CLIPS[name]) { if (G.clip !== CLIPS[name] || !['wind', 'aim', 'gather', 'coil', 'iaiset', 'rear', 'dash'].includes(name)) { G.clip = CLIPS[name]; G.ct = 0; } G.bpose = name; } else { G.clip = null; G.bpose = name; } };      // 播短動作（moves.js），或換成一個姿勢
const swing = () => { G.sw = ((G.sw || 0) + 1) % 5; act(['cutA', 'cutB', 'cutC', 'cutA', 'cutB'][G.sw]); }, mark = () => { G.mk = !G.mk; if (!(G.clip && ['cutA', 'cutB', 'cutC', 'heavy'].includes(G.bpose) && G.ct < .3)) act(G.mk ? 'mark' : 'mark2'); };
const wild = () => typeof raging === 'function' && raging();                                       // 暴走時：不瞬移，直接飛撲過去
function bossTo(to, side = 1, high = 0, blink = 0) {   // 換位置：同一側就用飛的／跳的，太遠或要倒掛才化成蝙蝠
  const bx = SPOT[to] != null ? SPOT[to] : AL() + to * WIDE() - ex, by = side > 0 ? -RH - high : -RH + TH, bf = SPOT[to] != null ? (to === 'L' ? -1 : 1) : player.x < ex + bx ? 1 : -1;
  if (Math.abs(G.bx - bx) < 6 && Math.abs(G.by - by) < 6 && G.bu === side) { G.bf = bf; G.goal = null; return; }
  if (!blink && side > 0 && G.bu > 0 && Math.abs(G.bx - bx) < (wild() ? 760 : 260) && !(G.blink > 0)) { G.goal = [bx, by]; face(bf); return; }
  scatter(20, 0, -20); Object.assign(G, { bx, by, bf, bu: side, bsmear: 0, blink: .17, goal: null, hop: by < -RH - 14 ? -1 : 0, rot: 0 }); BOSS.at = {}; BM.vx = BM.vy = 0; gather(.2, 18, 120);
}
const bossHome = () => { bossTo('R', 1); act('bidle'); };
const PERCH = [['R', 190], ['R', 310], [470, 320], ['L', 280], [130, 330], ['L', 150], ['R', 60]];                // 出招時會停的地方：[左右, 離地多高]
function perch(from, high) {                           // 飛到某個位置再出招；不指定就輪流換地方，不會一直站在地板上
  if (G.busy || G.blink > 0) return; if (from == null) { if (G.perchT > clock && G.perchT < clock + 2) return; G.perchT = clock + 1; G.pn = ((G.pn || 0) + 1 + Math.floor(Math.random() * 3)) % PERCH.length; [from, high] = PERCH[G.pn]; } else G.perchT = clock + .8;
  bossTo(from, 1, high);
}
function restless(dt) {                                // 沒在出招的時候不會呆站：半秒後就換個位置、指著你、甩刀。只是動作，不會傷人
  const free = G.st === 'fight' && !move && !G.busy && !G.clip && !foe.gone && !(G.blink > 0) && Math.hypot(BM.vx, BM.vy) < 60 && G.bu > 0; G.idle = free ? (G.idle || 0) + dt : 0; if (G.idle < (wild() ? .2 : .45)) return; G.idle = 0; const n = G.rn = ((G.rn || 0) + 1) % 4;
  if (n % 2 === 0) { const side = G.bx > (SPOT.R + SPOT.L) / 2 ? 1 : -1, home1 = side > 0 ? SPOT.R : SPOT.L, h = [150, 260, 90, 210][Math.floor(clock * 3) % 4]; G.goal = [home1 - side * (10 + 90 * H1(Math.floor(clock * 7))), -RH - h]; act(n ? 'spin' : 'taunt'); }      // 在自己那一側飛高飛低
  else act(n === 1 ? 'taunt' : 'spin');
}
const face = f => { if (G.bf !== f) { G.bf = f; turnBody(BB); } };
function bossIdle(dt) {
  if (G.blink > 0 && (G.blink -= dt) <= 0) appear(); const g = G.goal, up = !move && G.bu > 0 && (G.by < -RH - 14 || wild() && !['orb', 'dive', 'fall', 'back'].includes(G.st)); G.wing = (G.wing || 0) + ((up && !foe.gone ? G.st === 'rage' && G.t < 2 ? .34 : 1 : 0) - (G.wing || 0)) * Math.min(1, dt * (G.st === 'rage' ? 14 : 9));
  restless(dt); if (!move && !G.busy && !g && G.st === 'fight' && !(G.bpose === 'skid' && G.ct < .42)) face(player.x < ex + G.bx ? 1 : -1);                 // 沒在忙的時候會轉過來看著玩家
  if (move || G.busy || !g || !['fight', 'orb', 'intro', 'again'].includes(G.st)) { BM.vx *= Math.exp(-6 * dt); BM.vy *= Math.exp(-6 * dt); return; }
  // 飛過去：先加速再煞車，不是等速滑過去；從地板起飛前先蹲一下，落地時會沉一下
  const sky = g[1] < -RH - 14, low = G.by > -RH - 6; if (sky && low && !G.hop) { G.hop = wild() ? .03 : .09; if (!G.clip) act('hop'); BB.qs += 2.4; } if (G.hop > 0) { G.hop -= dt; if (G.hop > 0) return; G.hop = -1; BB.qs -= 5; BM.vy = -260; puff(ex + G.bx, 10, 1); }
  const mad = wild(), W2 = mad ? 170 : 62, D2 = mad ? 20 : 12.5, n = 2; for (let i = 0; i < n; i++) { const d = dt / n, dx = g[0] - G.bx, dy = g[1] + (sky ? Math.sin(clock * 3.2) * 9 : 0) - G.by; BM.vx += (W2 * dx - D2 * BM.vx) * d; BM.vy += (W2 * dy - D2 * BM.vy) * d; G.bx += BM.vx * d; G.by += BM.vy * d; }
  if (!sky && G.by > g[1] - 2 && G.hop < 0) { G.hop = 0; G.by = g[1]; BB.qs += 3.4; BM.vy = 0; puff(ex + G.bx, 14, 1); } if (!sky && G.by > g[1]) { G.by = g[1]; BM.vy = 0; } face(player.x < ex + G.bx ? 1 : -1);
}
const ghostJ = {}, ghost = (pose, x, side, f, y0) => { const j = ghostJ[pose] || (ghostJ[pose] = bossJoints(P[pose])), Y = y0 == null ? laneY(side, 0) : y0; sprite(() => drawBossAt(j, x, Y, f, side), x + 16 * f, side > 0 ? Y : Y + 150, 0, 0, .9, '#24040f'); };

// ---------- 紅線：從畫面這一頭拉到那一頭 ----------
function cutLine(q, i) {                               // 刀真的斬過去的那一下
  const X = Math.cos(q.a), Y = Math.sin(q.a), vert = Math.abs(Y) > .5, o = vert ? (RY() - 60 - q.y) / Y : 0, x = q.x + X * o, y = q.y + Y * o; redArc({ x, y, w: 520, h: 62 + i % 3 * 14, rot: q.a, life: .5, ax: i % 2 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] });
  inRed(() => { sparks(x, y, 18, 760, q.a, .5); sparks(x, y, 14, 640, q.a + Math.PI, .5); }); redGlow(x, y, 1.2);
  if (vert) { const rx = q.x + (RY() - q.y) / Y * X; scars.push({ x: rx, a: q.a, t: 0 }); puff(rx, 8, 1); puff(rx, 6, -1); const wx = q.x + (gy - q.y) / Y * X; water(wx, 60, 84 + i % 3 * 10, .65, 0); splash(wx, 14, 420, 0); }
}
function sweep(P2, q, L, fat = 1, sharp = .55) {                             // 一刀刷過去：刀頭先衝到底，刀尾再追上來，中間粗兩頭尖。q：0 → 1
  const hd = -1 + 2 * (1 - Math.pow(1 - Math.min(1, q * 2.6), 2)), tl = -1 + 2 * Math.pow(clamp((q - .22) / .78, 0, 1), 1.5); if (hd - tl < .02) return; const A = P2(-1), B = P2(1), nx = -(B[1] - A[1]) / L / 2, ny = (B[0] - A[0]) / L / 2, n = 18;
  for (const [w, col, off] of [[40 * (1 - q) * fat, css(BLOOD.deep, .85), 0], [25 * (1 - q) * fat, css(BLOOD.main, .95), .1], [11 * (1 - q * .8) * fat, css(BLOOD.core, 1), .16]]) { const a = [], b = []; for (let i = 0; i <= n; i++) { const v = i / n, p = P2(lerp(tl, hd, v)), W2 = w * Math.pow(Math.sin(Math.PI * Math.min(1, .02 + v * .96)), sharp) * (1 + .22 * (H1(i * 3.3 + w) - .5)); a.push([p[0] + nx * (W2 + off * w), p[1] + ny * (W2 + off * w)]); b.unshift([p[0] - nx * W2, p[1] - ny * W2]); } shape([...a, ...b], col); }
}
let lineNo = 0;
function redCut(q, warn) {                             // 先出現一條線，warn 秒之後才斬。q：中心 x、y，角度 a，半長 L
  const i = lineNo++, X = Math.cos(q.a) * q.L, Y = Math.sin(q.a) * q.L, seg = [[q.x - X, q.y - Y, q.x + X, q.y + Y, 9]], ends = [[q.x - X, q.y - Y], [q.x + X, q.y + Y]];
  perch(); if (!G.busy) mark(); inRed(() => sparks(q.x, q.y, 5, 170, q.a, .5));
  return hazard({ kind: 'line', life: warn + .24, shape: t => t >= warn && t < warn + .1 ? seg : null, seen: () => seg,
    tick() { cue(this, 'pre', warn - STRIKE, () => { if (!G.busy && i % 2 === 0 || !G.clip) swing(); }); cue(this, 'cut', warn, () => cutLine(q, i)); },
    fx(t) {
      const R = i % 2 ? 1 : -1, P2 = v => [q.x + X * v * R, q.y + Y * v * R]; if (t >= warn) { sweep(v => P2(v * .66), (t - warn) / .24, q.L * .66); return; }
      const g = Math.min(1, t / .07), hot = warn - t < .34, k = hot ? .85 + .15 * Math.sin(clock * 70) : warn - t > .9 && warn > 1.6 ? .55 : .74 + .16 * Math.sin(clock * 9 + i), jit = hot ? rand(-1.6, 1.6) : 0; redLine([P2(-1), P2(-1 + 2 * g)].map(p => [p[0] - Y / q.L * jit, p[1] + X / q.L * jit]), k, hot);
      for (let m = 0; m < 3 && g >= 1; m++) { const v = ((clock * (hot ? 1.5 : .55) + m / 3 + i * .37) % 1) * 2 - 1, l = .05 + .05 * H1(m + i); line([P2(v - l), P2(v)], 4.5, css(BLOOD.core, .85)); } } });
}
const inside = x => x > AL() - 18 && x < AR() + 18;

// ---------- 月牙：往 ang 的方向一直飛 ----------
function moonShot(x0, y0, ang, H, speed, warn, far, o = {}) {
  H *= SIZE; const C = Math.cos(ang), Z = Math.sin(ang), n = 5, D = t => { const q = Math.max(0, t - warn); return speed * (q - .055 * (1 - Math.exp(-q / .055))); }, life = warn + .06 + far / speed, r = clamp(H * .07, 7, 15), pts = t => { const d = D(t), X = x0 + C * d, Y = y0 + Z * d; return Array.from({ length: n + 1 }, (_, i) => { const v = i / n * 2 - 1, a = -H * .34 * v * v + 4 - r, b = v * (H / 2 - r * .8); return [X + C * a - Z * b, Y + Z * a + C * b]; }); };
  return hazard({ kind: o.kind || 'wave', life, shape: t => { if (t < warn) return null; const p = pts(t); return p.slice(1).map((b, i) => [...p[i], ...b, r]); }, seen: () => [[x0, y0, x0 + C * far, y0 + Z * far, H / 2]],
    tick(dt, t) { if (t < warn) return; const d = D(t), x = x0 + C * d, y = y0 + Z * d; cue(this, 'go', warn, () => { redArc({ x: x0 - C * H * .2, y: y0, w: H * .45, h: H * .56, life: .4, rot: 0, ax: C < 0 ? [Math.PI + 1.42, Math.PI - 1.42, .8, .4] : [-1.42, 1.42, .8, .4] }); }); if (Math.random() < dt * 70) inRed(() => sparks(x - C * H * .3, y + rand(-.4, .4) * H, 1, 260, ang + Math.PI, .5)); if (o.floor && Math.random() < dt * 24) { puff(x, 2, o.floor); if (o.floor > 0) Q({ k: 12, x: x - C * 20, y: RY() - 18, w: 40, h: 26, life: .45, a: .8, col: BLOOD, ax: [1.6, .45, .04, 0] }); else splash(x, 3, 240, 0); } if (Math.random() < .3) redGlow(x, y, .5); },
    draw(t) { const g = Math.min(1, t / Math.max(.1, warn * .8)), d = D(t), k = g * Math.min(1, (life - t) * 7); if (t < warn && o.soft) drawMoon(x0 + C * (30 + 34 * g), y0 + Z * 30, ang, H * (.4 + .3 * g), k * .5); else if (t < warn) drawMoon(x0 - C * 26 * ss(warn - .2, warn, t) + rand(-1, 1) * 2 * g, y0 - Z * 26 * ss(warn - .2, warn, t), ang, H * (.35 + .65 * g), k * .9); else flyMoon(x0 + C * d, y0 + Z * d, ang, H, k, t - warn); },
    fx(t) { const d = D(t); halo(x0 + C * (d - H * .25), y0 + Z * (d - H * .25), H * .62, (t < warn && o.soft ? .2 : .55) * Math.min(1, t / Math.max(.1, warn))); } });
}
const WAVE_H = { s: 108, m: 200, l: 430 };

const ATTACKS = {
  go: o => { bossTo(o.to || 'R', o.side || 1, o.high || 0); act(o.pose || (o.high ? 'hover' : 'bidle')); },
  line(o) {
    const w = o.warn || 1.1; if (o.h) return redCut({ x: midX(), y: laneY(laneOf(o.side), o.high || 48), a: o.tilt || .008, L: 1500 }, w);
    const x = aimX(o); if (!inside(x)) return; if (o.d) return redCut({ x, y: RY() + TH / 2, a: o.d * 1.02, L: 1300 }, w);
    redCut({ x, y: RY() - 60, a: Math.PI / 2 + (o.tilt || 0), L: 1000 }, w);
  },
  web(o) { const x = aimX(o), y = RY() - (o.high || 200) * (o.high > 0 ? 1.25 : 1), n = o.n || 5, w = o.warn || 1.2; for (let i = 0; i < n; i++) { const a = (o.turn || 0) + (i + .5) * Math.PI / n; redCut({ x, y, a, L: 1500 }, w + i * .045); } },
  wave(o) {
    const from = o.from || 'R', side = laneOf(o.side), dir = from === 'R' ? -1 : 1, H = side > 0 ? WAVE_H[o.size || 's'] : 150, w = o.warn || .5, up = side > 0 ? o.high || 0 : 0; if (!o.free) { if (up) perch(from, up + H / 2 - 50); else if (!G.busy) bossTo(from, side); } if (!G.busy) act(up ? 'aim' : 'wind');
    const h = moonShot(from === 'R' ? AR() + 40 : AL() - 40, laneY(side, up + H / 2 + 2), dir < 0 ? Math.PI : 0, H, (o.speed || 430) * FAST, w, ROOM + 200, { floor: up ? 0 : side }), tk = h.tick; h.tick = function (dt, t) { tk.call(this, dt, t); cue(this, 'pre', w - STRIKE, () => { if (!G.busy) H >= 200 ? act('heavy') : swing(); }); cue(this, 'throw', w, () => punch(dir * 5, 0)); };
  },
  sky(o) {
    const from = o.from || (Math.random() < .5 ? 'R' : 'L'), n = o.n || 1, gap = o.gap || .5, w = o.warn || .75, high = o.high || 330, x0 = (from === 'R' ? AR() + 10 : AL() - 10), y0 = RY() - high - 40, H = o.H || 210; perch(from, high); if (!G.busy) act('aim');
    for (let i = 0; i < n; i++) { let ang = null; const ctl = hazard({ kind: 'aim', life: w + i * gap - .42, shape: null, tick() { } }); ctl.tick = function (dt, t) { if (!this.z && t >= this.life - dt * 1.5) { this.z = 1; ang = Math.atan2(laneY(player.side, 46) - y0, player.x + (o.lead || 0) - x0); if (!G.busy) act('aim'); const h = moonShot(x0, y0, ang, H, (o.speed || 520) * FAST, .42, 1500, { kind: 'sky' }), tk = h.tick; h.tick = function (d2, t2) { tk.call(this, d2, t2); cue(this, 'pre', .42 - STRIKE, () => { if (!G.busy) swing(); }); cue(this, 'sw', .42, () => { punch(Math.cos(ang) * 6, 6); }); }; } }; ctl.wait = 1; }
  },
  swoop(o) {
    const from = o.from || 'R', w = o.warn || .8, g = o.ghost, high = o.high || 340, x0 = from === 'R' ? AR() + 72 : AL() - 72, y0 = RY() - high, ty = laneY(player.side, 50), ang = Math.atan2(ty - (y0 - 50), player.x - x0), C = Math.cos(ang), Z = Math.sin(ang), D = 1150, sp = (o.speed || 1750) * FAST, end = w + D / sp, X = t => sp * clamp(t - w, 0, D / sp), f = C < 0 ? 1 : -1;
    const tilt = Math.atan2(Z, Math.abs(C)); if (!g) { bossTo(from, 1, high); G.busy = 1; act('coil'); } const cy = y0 - 50;
    hazard({ kind: 'swoop', life: end + .22, seen: () => [[x0, cy, x0 + C * D, cy + Z * D, 44]], shape: t => { if (t < w || t > end) return null; const d = X(t); return [[x0 + C * (d - 50), cy + Z * (d - 50), x0 + C * (d + 10), cy + Z * (d + 10), 42]]; },
      tick(dt, t) {
        if (!g && t < end) { G.busy = 1; if (t < w) { const e = Math.min(1, dt * 9); G.bx += (x0 - ex - G.bx) * e; G.by += (y0 - gy - G.by) * e; G.bf = f; G.rot = tilt * .75 * ss(0, w, t); } else { G.goal = null; G.rot = tilt; G.bx = x0 + C * X(t) - ex; G.by = y0 + Z * X(t) - gy; act('dash', 1); if (t > end - .02) { foe.gone = 1; } } }
        cue(this, 'go', w, () => { punch(C * 9, 8); redGlow(x0, cy, 1); }); if (t > w && t < end) { const d = X(t), x = x0 + C * d, y = cy + Z * d; inRed(() => sparks(x, y, 4, 420, ang + Math.PI, .5)); redGlow(x, y, .8); cue(this, 'fl', w + (RY() - cy) / Z / sp, () => { const fx1 = x0 + C * (RY() - cy) / Z; puff(fx1, 24, 1); puff(fx1, 20, -1); scars.push({ x: fx1, a: ang, t: 0 }); punch(0, 9); }); cue(this, 'wt', w + (gy - cy) / Z / sp, () => { const wx = x0 + C * (gy - cy) / Z; water(wx, 120, 120, .9, 1); splash(wx, 40, 560, 0); }); }
        cue(this, 'end', end, () => { if (!g) { G.busy = 0; G.bsmear = 0; G.rot = 0; bossTo(from === 'R' ? 'L' : 'R', 1, 230, 1); act('hover'); } }); },
      draw(t) { if (g && t < end) ghost(t < w ? 'coil' : 'dash', x0 + C * X(t), 1, f, y0 + Z * X(t)); if (t > w) { const d = X(t), k = t > end ? 1 - (t - end) / .22 : 1; drawSpear(x0 + C * (d + 70), cy + Z * (d + 70), ang, Math.min(560, d + 120), 150, k); } },
      fx(t) { if (t < w) { const k = t / w, e = Math.min(1, t * 5) * D; for (const s of [-1, 1]) { const L2 = [[x0 - Z * 40 * s, cy + C * 40 * s], [x0 + C * e - Z * 40 * s, cy + Z * e + C * 40 * s]]; line(L2, 4.6, css(BLOOD.main, .5 + .4 * k)); line(L2, 1.7, css(BLOOD.core, .35 + .55 * k)); } line([[x0, cy], [x0 + C * e, cy + Z * e]], 78, css(BLOOD.deep, .14 + .2 * k)); } } });
  },
  bats(o) {
    const side = laneOf(o.side), dir = (o.from || 'R') === 'R' ? -1 : 1, n = Math.max(3, Math.round((o.n || 8) * .72)), gap = (o.gap || .1) * 1.45, sp = (o.speed || 430) * FAST, w = o.warn || .5, h0 = o.high || 42, H = side < 0 ? 66 : h0 < 80 ? 52 : h0 * 1.3 + 12, x0 = dir < 0 ? AR() + 70 : AL() - 70, ph = Array.from({ length: n }, () => rand(0, 9)), end = w + (n - 1) * gap + (ROOM + 170) / sp;
    const at1 = (i, t) => { const q = t - w - i * gap; return [q > 0 ? x0 + dir * sp * q : x0 - dir * (i * 24 + Math.sin(t * 6 + ph[i]) * 12), laneY(side, H + Math.sin(i * .9 + Math.max(q, 0) * 5) * (o.amp == null ? 10 : o.amp) + (q > 0 ? 0 : Math.cos(t * 7 + ph[i]) * 24))]; };
    if (side > 0) perch(o.from || 'R', h0 < 80 ? 0 : H - 30); if (!G.busy) act('gather'); hazard({ kind: 'bats', life: end, seen: () => [[x0, laneY(side, H), x0 + dir * 900, laneY(side, H), 24]], shape: t => { const l = []; for (let i = 0; i < n; i++) if (t > w + i * gap) { const [x, y] = at1(i, t); if (Math.abs(x - midX()) < ROOM / 2 + 50) l.push([x - 14, y, x + 14, y, 17]); } return l.length ? l : null; },
      tick() { cue(this, 'pre', w - .19, () => { if (!G.busy) act('cast'); }); },
      draw(t) { for (let i = 0; i < n; i++) { const [x, y] = at1(i, t); drawBat(x, y, 37 * Math.min(1, t * 6), t * 26 + ph[i], dir * .22); } },
      fx(t) { for (let i = 0; i < n; i++) if (t > w + i * gap) { const [x, y] = at1(i, t); redBat(x, y, dir, 0); } } });
  },
  burst(o) {
    const x = o.x != null ? AL() + o.x * WIDE() : midX(), y = RY() - (o.high || 170) * 1.35, n = Math.round((o.n || 12) * .68), sp = (o.speed || 260) * FAST, w = o.warn || .6, ph = rand(0, 9), life = w + 760 / sp;
    const at1 = (i, t) => { const a = (o.turn || 0) + i / n * TAU, r = 30 + sp * Math.max(0, t - w); return [x + Math.cos(a) * r, y + Math.sin(a) * r, a]; };
    perch((x - AL()) / WIDE(), RY() - y - 60); if (!G.busy) act('gather'); hazard({ kind: 'burst', life, seen: () => [[x, y, x, y, 80]], shape: t => { if (t < w) return null; const l = []; for (let i = 0; i < n; i++) { const [X, Y] = at1(i, t); if (Y < RY() - 6 && inside(X)) l.push([X - 12, Y, X + 12, Y, 17]); } return l; },
      tick() { cue(this, 'pre', w - .05, () => { if (!G.busy) act('burst'); }); cue(this, 'pop', w, () => { inRed(() => sparks(x, y, 60, 560, 0, 3)); redGlow(x, y, 1.2); }); },
      draw(t) { for (let i = 0; i < n; i++) { const [X, Y, a] = at1(i, t); if (Y < RY() - 4) drawBat(X, Y, 37 * Math.min(1, t * 3), t * 26 + i + ph, Math.cos(a) * .35); } },
      fx(t) { if (t < w) { halo(x, y, 50 + 60 * t / w, .8); return; } for (let i = 0; i < n; i++) { const [X, Y, a] = at1(i, t); if (Y < RY() - 4) redBat(X, Y, Math.cos(a), Math.sin(a)); } } });
  },
  gate(o) {
    const dir = (o.from || 'R') === 'R' ? -1 : 1, sp = (o.speed || 370) * FAST, w = o.warn || .6, x0 = dir < 0 ? AR() + 74 : AL() - 74, X = t => x0 + dir * sp * Math.max(0, t - w), HOLE = { ground: [-2, 134], jump: [100, 296], high: [214, 480], under: [-RH - 10, -10] }[o.hole || 'ground'];
    const parts0 = [[-RH + 3, -TH - 6], [6, 700]].flatMap(([a, b]) => HOLE[1] <= a || HOLE[0] >= b ? [[a, b]] : [[a, HOLE[0]], [HOLE[1], b]].filter(([p, q]) => q - p > 20)), yOf = h => RY() - h;      // h：離地板頂端多高，底下是負的
    const B = []; for (const [a, b] of parts0) for (let h = a + 14; h < b; h += 30) B.push([h, rand(-20, 20), rand(0, 9), rand(28, 40)]);
    perch(o.from || 'R', 260); if (!G.busy) act('gather'); hazard({ kind: 'gate', life: w + (ROOM + 190) / sp, seen: () => [[x0, 0, x0 + dir * 900, 0, 1]], shape: t => t < w ? null : parts0.map(([a, b]) => [X(t), yOf(a + 8), X(t), yOf(b - 8), 16]),
      draw(t) { const x = X(t); for (const [h, d, ph, s] of B) drawBat(x + d + Math.sin(t * 9 + ph) * 6, yOf(h) + Math.cos(t * 8 + ph) * 6, s * Math.min(1, t * 4), t * 28 + ph, dir * .2); },
      fx(t) { const x = X(t); for (const [a, b] of parts0) { const W = (o, amp) => { const p = [], n = Math.max(2, Math.ceil((b - a) / 34)); for (let i = 0; i <= n; i++) { const h = lerp(a, b, i / n), e = Math.sin(Math.PI * i / n); p.push([x + Math.sin(h * .032 + t * 11 + o) * amp * e, yOf(h)]); } return p; }; line(W(0, 5), 46, css(BLOOD.deep, .42)); line(W(1.2, 9), 7, css(BLOOD.main, .42)); line(W(3.4, 11), 3.5, css(BLOOD.main, .5)); } for (const h of HOLE) if (h > -RH && h < 600 && Math.abs(h) > 12) { halo(x, yOf(h), 34, 1); dot(x, yOf(h), 5, css(BLOOD.core, .95)); } } });
  },
  blade(o) {                                           // 出現的那一刻瞄準；地板會擋住，所以可以換面躲
    const w = o.warn || .75, up = player.side > 0, tx = clamp(player.x + (o.dx || 0) * room(), AL(), AR()), ty = laneY(player.side, 46), s = o.from === 'L' ? -1 : o.from === 'R' ? 1 : G.arm2 = -(G.arm2 || 1), x0 = clamp(tx + s * (o.far || rand(170, 320)), AL() - 120, AR() + 120), y0 = up ? RY() - 400 - rand(0, 60) : gy + 10, a = Math.atan2(ty - y0, tx - x0), C = Math.cos(a), Z = Math.sin(a);
    const stopY = up ? RY() + 2 : RY() + TH - 2, D = (stopY - y0) / Z, sp = 1500 * FAST, fly = D / sp, tip1 = t => { const d = Math.min(D, 50 - 46 * ss(w - .28, w - .02, t) * (t < w ? 1 : 0) + sp * Math.max(0, t - w)); return [x0 + C * d, y0 + Z * d]; }, LB = 165;
    perch(); if (!G.busy && !G.clip) act('gather'); hazard({ kind: 'blade', life: w + fly + .5, seen: () => [[x0, y0, x0 + C * D, y0 + Z * D, 9]], shape: t => { if (t < w || t > w + fly + .02) return null; const [x, y] = tip1(t); return [[x, y, x - C * 110, y - Z * 110, 10]]; },
      tick() { cue(this, 'pre', w - .19, () => { if (!G.busy) act('cast'); }); cue(this, 'go', w, () => { inRed(() => sparks(x0, y0, 12, 380, a + Math.PI, .5)); }); cue(this, 'hit', w + fly, () => { const [x, y] = tip1(9); redSteel(x, y, 90, a, 6); inRed(() => sparks(x, y, 24, 460, up ? -1.57 : 1.57, 1)); puff(x, 9, up ? 1 : -1); redGlow(x, y, .8); }); },
      draw(t) { const [x, y] = tip1(t), k = Math.min(1, t * 8), f = Math.min(1, (w + fly + .5 - t) * 5); c.save(); c.globalAlpha = k * f; if (!up && t < w) { c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3000); c.clip(); } if (t > w && t < w + fly + .1) drawSpear(x + C * 20, y + Z * 20, a, 330, 74, .9); c.globalAlpha = k * f; const hitT = t - w - fly, shake2 = hitT > 0 ? Math.sin(hitT * 75) * Math.exp(-hitT * 9) * .13 : t < w ? Math.sin(t * 5) * .06 * (1 - t / w) + rand(-.012, .012) * ss(w - .3, w, t) : 0; drawSword({ x: x + C * 6, y: y + Z * 6, a: a + shake2, L: LB * (1 + .25 * (1 - Math.min(1, t * 5))), hot: t > w ? 1 : .5 + .4 * t / w, pal: BLOOD, age: .001, loose: 1 }); c.restore(); },
      fx(t) { if (t < w) line([[x0, y0], [x0 + C * D, y0 + Z * D]], w - t < .2 ? 8 : 4.5, css(BLOOD.main, .45 + .45 * t / w)); const [x, y] = tip1(t); if (t < w + fly) halo(x - C * 50, y - Z * 50, 70, .8); } });
  },
  rain(o) {
    const x = aimX(o), w = o.warn || .8; if (!inside(x)) return; const seg = [[x, RY() - 800, x, RY() - 8, 18]], a = Math.PI / 2 + rand(-.04, .04); perch(); if (!G.busy && !G.clip) act('gather');
    hazard({ kind: 'rain', life: w + .7, seen: () => seg, shape: t => t >= w && t < w + .09 ? seg : null,
      tick() { cue(this, 'pre', w - .2, () => { if (!G.busy) act('castD'); }); cue(this, 'hit', w, () => { inRed(() => sparks(x, RY() - 6, 28, 520, -1.57, 1)); puff(x, 13, 1); redGlow(x, RY() - 30, .9);  Q({ k: 12, x, y: RY() - 22, w: 46, h: 32, life: .45, a: .85, col: BLOOD, ax: [1.45, .45, .02, 0] }); punch(0, 4); }); },
      draw(t) { if (t < w - .07) return; const d = Math.max(0, (w - t) / .07) * 700, f = Math.min(1, (w + .7 - t) * 5); c.save(); c.beginPath(); c.rect(x - 300, RY() - 1600, 600, 1601); c.clip(); c.globalAlpha = f; if (t < w + .12) { drawSpear(x, RY() + 10 - d, Math.PI / 2, 520, 96, f); c.globalAlpha = f; } drawSword({ x: x + 3, y: RY() + 26 - d, a: a + (t > w ? Math.sin((t - w) * 70) * Math.exp(-(t - w) * 8) * .1 : 0), L: 230, hot: Math.exp(-Math.max(0, t - w) * 3), pal: BLOOD, age: .001, loose: 1 }); c.restore(); },
      fx(t) { if (t < w) { const k = t / w, g = c.createLinearGradient(0, RY() - 460, 0, RY()); g.addColorStop(0, css(BLOOD.main, 0)); g.addColorStop(1, css(BLOOD.main, .2 + .35 * k)); c.fillStyle = g; c.fillRect(x - 20, RY() - 460, 40, 460); line([[x - 24 * k - 6, RY() + 1], [x + 24 * k + 6, RY() + 1]], 6, css(BLOOD.core, .5 + .5 * k)); } } });
  },
  thorn(o) {
    const x = aimX(o), w = o.warn || .8; if (!inside(x)) return; const top = RY() + TH, seg = [[x, gy + 4, x, top + 8, 20]], sd = rand(0, 9); perch(); if (!G.busy && !G.clip) act('gather');
    hazard({ kind: 'thorn', life: w + .5, seen: () => seg, shape: t => t >= w && t < w + .26 ? seg : null,
      tick(dt, t) { if (t < w && Math.random() < dt * 60) splash(x + rand(-26, 26), 2, 90 + 170 * t / w, 0); cue(this, 'pre', w - .2, () => { if (!G.busy) act('castU'); }); cue(this, 'hit', w, () => { water(x, 80, 104, .6, 0, { col: BLOOD }); splash(x, 26, 520, 0); inRed(() => sparks(x, top + 6, 20, 340, 1.57, 1)); puff(x, 9, -1); redGlow(x, top + 70, .8); }); },
      draw(t) { if (t < w) return; const q2 = t - w, g = Math.min(1, q2 / .05) * (1 - .1 * Math.sin(q2 * 42) * Math.exp(-q2 * 11)), f = clamp((w + .5 - t) / .24, 0, 1), H = Math.min(gy - top + 2, (gy - top - 2) * g), wd = 29 * f; for (const [dx, k, col] of [[-23, .66, '#3d0715'], [24, .54, '#3d0715'], [0, 1, '#8a1234']]) shape([[x + dx - wd * k, gy + 2], [x + dx - wd * .3 * k, gy - H * k * .5], [x + dx * 1.2 + Math.sin(sd) * 5, gy - H * k], [x + dx + wd * .45 * k, gy - H * k * .45], [x + dx + wd * k, gy + 2]], col); line([[x - 6 * f, gy - H * .1], [x + Math.sin(sd) * 5, gy - H * .97]], 3.4 * f, '#ff8ea6'); },
      fx(t) { if (t < w) { const k = t / w; line([[x - 10 - 30 * k, gy - 1], [x + 10 + 30 * k, gy - 1]], 7, css(BLOOD.main, .6 + .4 * k)); line([[x, gy - 2], [x, gy - 2 - 80 * k]], 5, css(BLOOD.main, .6 * k)); } } });
  },
  dash(o) {
    const side = laneOf(o.side), from = o.from || 'R', dir = from === 'R' ? -1 : 1, w = o.warn || .7, sp = (o.speed || 1650) * FAST, SP = AR() - AL() + 144, x0 = dir < 0 ? AR() + 72 : AL() - 72, X = t => x0 + dir * sp * clamp(t - w, 0, SP / sp), up = side > 0 ? o.high || 0 : 0, y = laneY(side, up + 58), g = o.ghost, end = w + SP / sp;
    if (!g) { bossTo(from, side, up); act('coil'); G.busy = 1; }
    hazard({ kind: 'dash', life: end + .2, seen: () => [[x0, y, x0 + dir * SP, y, 46]], shape: t => t < w || t > end ? null : [[X(t) - 40, y, X(t) + 40, y, 44]],
      tick(dt, t) {
        if (!g && t < end) { G.busy = 1; if (t < w && G.goal) { const e = Math.min(1, dt * 11); G.bx += (x0 - ex - G.bx) * e; G.by += (laneY(side, up) - gy - G.by) * e; } if (t >= w) { G.goal = null; G.bx = X(t) - ex; G.by = laneY(side, up) - gy; if (t < end) act('dash', 1); } }
        cue(this, 'gl', w - .15, () => { redSteel(x0 + dir * 14, y - side * 6, 120, .04 * dir, 5); redGlow(x0, y, .9); }); cue(this, 'go', w, () => { redArc({ x: x0 + dir * 300, y, w: 360, h: 70, life: .5, ax: dir > 0 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] }); punch(dir * 10, 0); if (!up) puff(x0, 14, side); });
        if (t > w && t < end) { const x = X(t); inRed(() => sparks(x, y, 5, 460, dir > 0 ? Math.PI : 0, .5)); if (!up) puff(x, 3, side); redGlow(x, y, .8); }
        cue(this, 'stop', end, () => { if (!g) { G.busy = 0; G.bsmear = 0; G.bf = dir > 0 ? -1 : 1; act('skid'); BB.qs += 2; puff(x0 + dir * SP, 16, side); } else { const Y = laneY(side, up + 50); for (let i = 0; i < 12; i++) bats.push({ x: x0 + dir * SP, y: Y + rand(-30, 30), vx: dir * rand(0, 200), vy: rand(-160, 90), s: rand(5, 12), ph: rand(0, 9), age: 0, life: rand(.3, .7) }); } });
      },
      draw(t) { if (g && t < end && t > .05) ghost(t < w ? 'coil' : 'dash', X(t), side, -dir, up ? laneY(1, up) : null); if (t > w) { const d = Math.abs(X(t) - x0), k = t > end ? 1 - (t - end) / .2 : 1; drawSpear(X(t) + dir * 80, y, dir < 0 ? Math.PI : 0, Math.min(620, d + 140), 160, k); } },
      fx(t) { if (t < w) { const k = t / w, a = laneY(side, up + 14), b = laneY(side, up + 102), e = x0 + dir * SP * Math.min(1, t * 5); c.fillStyle = css(BLOOD.deep, .14 + .22 * k); c.fillRect(Math.min(x0, e), Math.min(a, b), Math.abs(e - x0), Math.abs(b - a)); for (const h of [a, b]) { line([[x0, h], [e, h]], 4.6, css(BLOOD.main, .5 + .4 * k)); line([[x0, h], [e, h]], 1.7, css(BLOOD.core, .35 + .55 * k)); } } } });
  },
  dive(o) {
    const side = o.side || 1, x = clamp(aimX(o), AL() + 30, AR() - 30), w = o.warn || .8, far = side > 0 ? laneY(1, 350) : gy + 90, seg = [[x, side > 0 ? RY() - 460 : gy, x, laneY(side, 14), 34]];
    if (side > 0) bossTo((x - AL()) / WIDE(), 1, 350); else { scatter(20, 0, -20); Object.assign(G, { bx: x - ex, by: far - gy, bf: player.x < x ? 1 : -1, bu: 1, bsmear: 0, blink: 9, goal: null }); BOSS.at = {}; } G.busy = 1; act('rear');
    for (const d of [-1, 1]) moonShot(x + d * 60, laneY(side, side > 0 ? 48 : 75), d > 0 ? 0 : Math.PI, side > 0 ? 92 : 150, (o.shock || 440) * FAST, w + .07, d > 0 ? AR() + 90 - x : x - AL() + 90, { floor: side, soft: 1 }).known = 1;      // 落地後往兩邊跑的劍氣，先淡淡地看得到
    hazard({ kind: 'dive', life: w + .3, seen: () => seg, shape: t => t >= w && t < w + .12 ? seg : null,
      tick(dt, t) {
        if (t < w + .24) G.busy = 1; if (side < 0 && t < w && Math.random() < dt * 60) splash(x + rand(-34, 34), 2, 120 + 240 * t / w, 0); if (side > 0 && t < w && !(G.blink > 0)) { const e = Math.min(1, dt * 12); G.bx += (x - ex - G.bx) * e; G.by += (far - gy - G.by) * e; }
        if (t >= w && t < w + .24) { const q = clamp((t - w) / .07, 0, 1); G.goal = null; G.blink = 0; foe.gone = 0; G.bx = x - ex; G.by = side > 0 ? lerp(far, RY(), q) - gy : lerp(far, gy - 4, q) - gy; G.bsmear = 0; cue(this, 'sl', w, () => { act(side > 0 ? 'slam' : 'cutB'); BB.qs -= 6; }); }
        cue(this, 'hit', w + .05, () => { BB.qs += 7; const Y = laneY(side, 0); punch(0, side * 15); redGlow(x, Y - side * 20, 1.6); inRed(() => { sparks(x, Y - side * 6, 70, 820, side > 0 ? -1.57 : 1.57, 1.2); }); puff(x, 34, 1); puff(x, 26, -1); if (side > 0) Q({ k: 12, x, y: RY() - 40, w: 110, h: 60, life: .6, a: .9, col: BLOOD, ax: [1.8, .6, .04, 0] }); else { water(x, 180, 150, .9, 1); splash(x, 50, 640, 0); } });
        cue(this, 'end', w + .24, () => { G.busy = 0; if (side < 0) bossTo(player.x > midX() ? 'L' : 'R', 1, 200, 1); });
      },
      draw(t) { if (t > w && t < w + .26) { const k = 1 - (t - w) / .26; drawSpear(x, laneY(side, -6), side > 0 ? Math.PI / 2 : -Math.PI / 2, side > 0 ? 520 : 170, 170, k); } },
      fx(t) { if (t < w) { const k = t / w, y0 = side > 0 ? far + 10 : gy; c.fillStyle = css(BLOOD.deep, .12 + .25 * k); c.fillRect(x - 34, Math.min(y0, laneY(side, 0)), 68, Math.abs(y0 - laneY(side, 0))); line([[x, y0], [x, laneY(side, 0)]], 3 + 4 * k, css(BLOOD.main, .4 + .5 * k)); line([[x - 44 * k - 6, laneY(side, 0)], [x + 44 * k + 6, laneY(side, 0)]], 7, css(BLOOD.core, .5 + .5 * k)); } } });
  },
  iai(o) {
    const side = laneOf(o.side), from = o.from || 'R', band = o.band || 'low', w = o.warn || .9, B = side < 0 ? [80, 72] : { low: [60, 48], high: [320, 178], full: [262, 254] }[band], y = laneY(side, B[0]), seg = [[AL() - 60, y, AR() + 60, y, B[1]]], dir = from === 'R' ? -1 : 1, up = side > 0 && band === 'high' ? 250 : 0;
    if (!G.busy) { bossTo(from, side, up); act('iaiset'); } hazard({ kind: 'iai', life: w + .26, seen: () => seg, shape: t => t >= w && t < w + .1 ? seg : null,
      tick(dt, t) { if (t < w - .1 && !G.busy && !G.clip) act('iaiset'); if (t > w - .4 && t < w) dim = Math.max(dim, .3 * (t - w + .4) / .4);
        cue(this, 'pre', w - .05, () => { if (!G.busy) act('iai'); }); cue(this, 'cut', w, () => { punch(dir * 18, 0); redArc({ x: midX(), y, w: 640, h: Math.max(60, B[1] * .8), life: .5, ax: dir > 0 ? [3.05, -.05, .95, .5] : [.05, 3.09, .95, .5] }); inRed(() => { for (let i = 0; i < 4; i++) sparks(midX() + rand(-300, 300), y + rand(-1, 1) * B[1] * .7, 24, 900, dir > 0 ? 0 : Math.PI, .4); }); redGlow(midX(), y, 1.5); if (side < 0) for (let i = 0; i < 8; i++) splash(AL() + i * ROOM / 7, 12, 380, dir); else if (band !== 'high') for (let i = 0; i < 8; i++) puff(AL() + i * ROOM / 7, 6, 1); }); },
      draw(t) { if (t < w) return; const k = 1 - (t - w) / .26, e = Math.min(1, (t - w) / .06), L = ROOM + 460, n = band === 'high' || band === 'full' && side > 0 ? 3 : 1; for (let i = 0; i < n; i++) drawSpear((dir < 0 ? AR() + 230 - L * e : AL() - 230 + L * e), y + (n > 1 ? (i - 1) * B[1] * .62 : 0), dir < 0 ? Math.PI : 0, L * e + 1, (n > 1 ? B[1] * .95 : B[1] * 3) , k); },
      fx(t) {                                          // 會被斬到的範圍：上下兩條邊，中間是被刀氣吸過去的風
        if (t >= w) return; const k = t / w, hot = w - t < .22, e = Math.min(1, t * 4), L = ROOM + 200, xa = dir < 0 ? AR() + 100 : AL() - 100, X = d => xa + dir * d; c.fillStyle = css(BLOOD.deep, (.12 + .24 * k) * (hot ? 1.5 : 1)); c.fillRect(Math.min(X(0), X(L * e)), y - B[1], L * e, B[1] * 2);
        for (const s of [-1, 1]) { line([[X(0), y + s * B[1]], [X(L * e), y + s * B[1]]], 4 + 3 * k, css(BLOOD.main, .5 + .4 * k)); line([[X(0), y + s * B[1]], [X(L * e), y + s * B[1]]], 1.6 + k, css(BLOOD.core, .4 + .5 * k)); }
        for (let i = 0; i < 8 + B[1] / 12; i++) { const v = 700 + H1(i) * 900, len = 80 + H1(i + 9) * 180, q = (H1(i + 3) * L + clock * v) % L, Y = y + (H1(i + 5) * 2 - 1) * B[1] * .88, a = X(L - q), f = Math.min(1, q / 90, (L - q) / 90) * (.2 + .5 * k); line([[a, Y], [a + dir * len * .5, Y]], 2 + H1(i) * 2.4, css(BLOOD.main, f)); } } });
  },
  tide(o) {
    const w = o.warn || 1, end = w + (o.hold || 2), hh = (RH - TH) / 2, seg = [[AL() - 60, RY() + TH + hh + 12, AR() + 60, RY() + TH + hh + 12, hh - 2]], lvl = t => (gy - RY() - TH - 8) * (t < w ? .22 * ss(0, w, t) + .78 * ss(w - .16, w, t) : ss(end + .4, end, t)); perch(); if (!G.busy) act('castU');
    hazard({ kind: 'tide', life: end + .4, seen: () => seg, shape: t => t >= w && t < end ? seg : null,
      tick(dt, t) { if (t > w * .3 && Math.random() < dt * 60) splash(rand(AL() - 60, AR() + 60), 3, 260, 0); cue(this, 'up', w - .1, () => { for (let i = 0; i < 9; i++) water(AL() + i * ROOM / 8, 90, 110, .8, 0, { col: BLOOD }); punch(0, -10); redGlow(midX(), gy - 60, 1.1); }); },
      draw(t) { const H = lvl(t); if (H < 2) return; const top = x => gy - H + Math.sin(x * .025 + clock * 3.1) * 6 + Math.sin(x * .06 - clock * 4.7) * 4, xs = []; for (let x = AL() - 520; x <= AR() + 520; x += 16) xs.push([x, Math.min(gy, top(x) + H * .9 * ss(ROOM / 2 + 90, ROOM / 2 + 500, Math.abs(x - midX())))]); c.globalAlpha = .84; shape([...xs, [AR() + 520, gy + 3], [AL() - 520, gy + 3]], '#4a0a1c'); c.globalAlpha = 1; for (const [d, a] of [[18, .4], [40, .28], [72, .18]]) if (H > d + 8) line(xs.map(([x, y], i) => [x, Math.min(gy, y + d + Math.sin(i * .9 + clock * 2.4 + d) * 5)]), 5, `rgba(200,40,70,${a})`); line(xs, 9, 'rgba(170,26,54,.85)'); line(xs, 3, '#ff9db0'); } });
  },
  fire(o) {
    const x0 = AL() + (o.x || 0) * WIDE() - (o.x ? 0 : 30), x1 = x0 + (o.w ? o.w * WIDE() : ROOM + 60), w = o.warn || .9, end = w + (o.hold || 1.8), seg = [[x0 + 18, RY() - 30, x1 - 18, RY() - 30, 24]]; perch(); if (!G.busy) act('castD');
    hazard({ kind: 'fire', life: end + .2, seen: () => seg, shape: t => t >= w && t < end ? seg : null, nx: 0,
      tick(dt, t) { if (t > w - .06 && t < end - .1 && (this.nx -= dt) <= 0) { this.nx = .26; for (let x = x0 + 40; x < x1; x += 84) Q({ k: 12, x: x + rand(-10, 10), y: RY() - 84, w: 92, h: 100 + rand(0, 26), life: .66, a: .95, col: BLOOD, ax: [.9, .66, .05, 0] }); } if (t > w && Math.random() < dt * 60) inRed(() => sparks(rand(x0, x1), RY() - 14, 1, 280, -1.57, .5)); if (t > w && t < end) redGlow((x0 + x1) / 2, RY() - 40, .6); },
      fx(t) { const k = Math.min(1, t / w), f = t < end ? 1 : 0; line([[lerp((x0 + x1) / 2, x0, Math.min(1, t * 4)), RY() + 1], [lerp((x0 + x1) / 2, x1, Math.min(1, t * 4)), RY() + 1]], 7 + 5 * k, css(BLOOD.main, (.45 + .4 * k) * f)); for (let x = x0 + 14; x < x1; x += 44) line([[x, RY() + 2], [x + Math.sin(x) * 9, RY() + 6 + 16 * k]], 3, css(BLOOD.core, .7 * k * f)); } });
  },
  scythe(o) {
    const cx = AL() + (o.x == null ? 295 : o.x) * WIDE(), R = 500, py = RY() - 510, amp = o.amp || .85, T = o.T || 1.5, n = o.n || 2, w = o.warn || .9, s0 = o.dir || 1, A = t => s0 * amp * Math.cos(Math.PI * clamp((t - w) / T, 0, n)), end = w + T * n, pt = (a, r) => [cx + Math.sin(a) * r, py + Math.cos(a) * r]; perch(); if (!G.busy) act('castU');
    hazard({ kind: 'scythe', life: end + .3, seen: () => [[cx - 380, RY() - 60, cx + 380, RY() - 60, 60]], shape: t => t < w || t > end ? null : [[...pt(A(t), 250), ...pt(A(t), R - 14), 25]],
      tick(dt, t) { if (t > w && t < end) { const a = A(t), [x, y] = pt(a, R), z = 'z' + Math.floor((t - w) / T); if (Math.abs(a) < .3 && !this[z]) { this[z] = 1; const d = Math.sign(A(t + .01) - a); redArc({ x: cx, y: py, w: R * 1.02, h: R * 1.02, life: .55, ax: d < 0 ? [Math.PI / 2 - amp, Math.PI / 2 + .1, .3, .55] : [Math.PI / 2 + amp, Math.PI / 2 - .1, .3, .55] }); inRed(() => sparks(cx, RY() - 6, 40, 620, d > 0 ? -.6 : -2.5, .6)); puff(cx, 18, 1); } inRed(() => sparks(x, y, 1, 260, rand(0, 6), 1)); if (Math.random() < .5) redGlow(x, y, .7); } },
      draw(t) { const k = Math.min(1, t * 4) * clamp((end + .3 - t) / .3, 0, 1), b = 220, m = (R - b), va = (A(t + .01) - A(t - .01)) / .02; for (const [lagT, al] of [[.075, .14], [.05, .22], [.025, .34], [0, 1]]) { if (lagT && Math.abs(va) < .9) continue; const a = A(t - lagT); c.save(); c.globalAlpha = k * al; c.translate(cx, py); c.rotate(-a); shape([[-4, -500], [4, -500], [6, b + 20], [-6, b + 20]], '#2a0b16'); c.translate(0, b); c.rotate(clamp(va * .035, -.14, .14)); c.translate(0, -b); const o1 = [[34, b + m * .22], [44, b + m * .55], [24, b + m * .84], [0, R + 2]], o2 = o1.slice(0, 3).map(([x, y]) => [-x, y]).reverse(); shape([[0, b], ...o1, ...o2], '#4d5a66'); shape([[0, b], ...o1], '#d3dde3'); line([...o1, ...o2], 4, '#ff5574'); shape([[-26, b - 12], [26, b - 12], [15, b + 14], [-15, b + 14]], '#1c0d14'); c.restore(); } },
      fx(t) { if (t < w) { const p = []; for (let i = 0; i <= 18; i++) p.push(pt(lerp(-amp, amp, i / 18), R - 10)); line(p, 4, css(BLOOD.main, .3 + .4 * t / w)); } const a = A(t), [x, y] = pt(a, R - 120); if (t < end) halo(x, y, 130, .7); } });
  },
  wheel(o) {
    const cx = AL() + (o.x == null ? 295 : o.x) * WIDE(), cy = RY() + TH / 2, w = o.warn || .9, sp = (o.spin || 1.9) * (o.dir || 1), end = w + Math.PI * 2 * (o.turns || 1) / Math.abs(sp), A = t => sp * Math.max(0, t - w), L = 1300; perch(); if (!G.busy) act('mark');
    hazard({ kind: 'wheel', life: end, seen: () => [[cx - 400, cy, cx + 400, cy, 9]], shape: t => { if (t < w) return null; const C = Math.cos(A(t)) * L, Z = Math.sin(A(t)) * L; return [[cx - C, cy - Z, cx + C, cy + Z, 9]]; }, nx: 0,
      tick(dt, t) { if (t > w && (this.nx -= dt) <= 0) { this.nx = .05; inRed(() => { for (const s of [-1, 1]) { const r = rand(60, 450); sparks(cx + Math.cos(A(t)) * r * s, cy + Math.sin(A(t)) * r * s, 2, 320, A(t) + (s > 0 ? 0 : Math.PI) - Math.sign(sp) * 1.5, .6); } }); } if (Math.random() < .3) redGlow(cx, cy, .7); },
      fx(t) { const g = Math.min(1, t * 4), C = Math.cos(A(t)) * L * g, Z = Math.sin(A(t)) * L * g, hot = t > w - .25; for (let i = 1; i < 9 && t > w; i++) { const a = A(Math.max(w, t - i * .022)), k = (1 - i / 9) * .3; for (const s of [-1, 1]) shape([[cx, cy], [cx + s * Math.cos(a) * L, cy + s * Math.sin(a) * L], [cx + s * Math.cos(a + sp * .022) * L, cy + s * Math.sin(a + sp * .022) * L]], css(i < 3 ? BLOOD.main : BLOOD.deep, k)); } redLine([[cx - C, cy - Z], [cx + C, cy + Z]], .9, hot); if (t < w) for (const s of [0, Math.PI]) { const p = []; for (let i = 0; i <= 8; i++) { const a = s + Math.sign(sp) * i / 8 * .5 * Math.min(1, t * 2); p.push([cx + Math.cos(a) * 330, cy + Math.sin(a) * 330]); } line(p, 6, css(BLOOD.main, .65)); } halo(cx, cy, 40, 1); dot(cx, cy, 7, css(BLOOD.core, 1)); } });
  },
  cage(o) {
    const w = o.warn || .7, sp = 250, l = (o.l || 0) * WIDE(), r = (o.r || 0) * WIDE(), end = w + (o.hold || 3), xl = t => AL() - 40 + Math.min(l, sp * Math.max(0, t - w)), xr = t => AR() + 40 - Math.min(r, sp * Math.max(0, t - w)), wall = x => [x, RY() - 900, x, gy, 16]; perch(); if (!G.busy) act('burst');
    hazard({ kind: 'cage', life: end + .25, seen: () => [wall(xl(end)), wall(xr(end))], shape: t => t < w || t > end ? null : [wall(xl(t)), wall(xr(t))],
      nx: 0,
      tick(dt, t) { if (t > w * .5 && t < end - .3 && (this.nx -= dt) <= 0) { this.nx = .3; for (const [f, sd] of [[xl, -1], [xr, 1]]) for (const y of [RY() - 330, RY() + 40]) { const h = this, H = rand(46, 74); Q({ k: 12, x: f(t) + sd * (H - 6), y, w: 210, h: H, rot: sd * Math.PI / 2, life: .8, a: .8, col: BLOOD, ax: [210 / H, .8, .1, 0], upd(q) { q.x = f(h.age) + sd * (H - 6); } }); } }
        if (t > w && t < end && Math.random() < dt * 50) for (const x of [xl(t), xr(t)]) { inRed(() => sparks(x, RY() - rand(0, 400), 1, 220, -1.57, 1)); splash(x, 3, 260, 0); } },
      draw(t) {                                        // 一道往下流的血幕：靠裡面那側最濃，往外淡掉，邊緣一直在流動
        const k = Math.min(1, t / w) * clamp((end + .25 - t) / .25, 0, 1); for (const [x, s] of [[xl(t), 1], [xr(t), -1]]) { const g = c.createLinearGradient(x, 0, x - s * 120, 0); g.addColorStop(0, 'rgba(92,10,34,.95)'); g.addColorStop(.3, 'rgba(60,6,24,.7)'); g.addColorStop(1, 'rgba(40,4,18,0)'); c.globalAlpha = k; const p = [], n = 34; for (let i = 0; i <= n; i++) { const y = RY() - 900 + i / n * (gy - RY() + 902); p.push([x + s * (3 + 5 * Math.sin(i * .9 - clock * 9) + 4 * Math.sin(i * 2.3 - clock * 14)), y]); } shape([...p, [x - s * 130, gy + 2], [x - s * 130, RY() - 900]], g);
          for (let i = 0; i < 16; i++) { const X = x - s * (4 + 92 * Math.pow(H1(i * 2.7), 1.5)), L = 90 + 170 * H1(i * 5.3), v = 520 + 480 * H1(i * 3.9), H = gy - RY() + 900, y = RY() - 900 + (H1(i * 7.1) * H + clock * v) % H; line([[X, y], [X, Math.min(gy, y + L)]], 2 + 5 * H1(i), `rgba(${200 - 60 * H1(i)},${20 + 30 * H1(i * 3)},54,.5)`); } c.globalAlpha = 1; } },
      fx(t) { const k = Math.min(1, t / w) * (t < end ? 1 : 0); for (const x of [xl(t), xr(t)]) redLine([[x, RY() - 900], [x, gy]], .85 * k, 0); } });
  },
  reel(o) {
    const side = laneOf(o.side), h0 = o.high || 44, H = side < 0 ? 84 : h0 < 0 ? -TH / 2 : h0 < 80 ? 62 : h0 * 1.42, dir = (o.from || 'R') === 'R' ? -1 : 1, sp = (o.speed || 175) * FAST, w = o.warn || .6, R = 78, V = 122, x0 = dir < 0 ? AR() + 110 : AL() - 110, y = laneY(side, H), X = t => x0 + dir * sp * Math.max(0, t - w), end = w + (ROOM + 230) / sp, sd = rand(0, 6), A = t => sd + dir * (t * 10.5 + Math.sin(t * 5) * .5);
    if (side > 0) perch(o.from || 'R', Math.max(0, H - 60)); if (!G.busy) act('wind'); hazard({ kind: 'reel', life: end, seen: () => [[x0, y, x0 + dir * 900, y, R]], shape: t => t < w || Math.abs(X(t) - midX()) > ROOM / 2 + 100 ? null : [[X(t), y, X(t), y, R]],
      tick(dt, t) { cue(this, 'pre', w - STRIKE, () => { if (!G.busy) act('heavy'); }); if (t > w && Math.random() < dt * 40) { const a = rand(0, TAU); inRed(() => sparks(X(t) + Math.cos(a) * R, y + Math.sin(a) * R, 1, 300, a + dir * 1.5, .4)); } if (Math.random() < .12) redGlow(X(t), y, .5); },
      draw(t) {                                        // 一把巨大的彎刀繞著蝙蝠掃，像毛筆畫到一半，不是封閉的圓
        const k = Math.min(1, t / w * 1.5) * Math.min(1, (end - t) * 5); const br = 1 + .035 * Math.sin(t * 17); c.save(); c.globalAlpha = k; c.translate(X(t), y); c.scale(-dir * br, 2 - br); c.rotate(A(t) * -dir);
        const a = [], b = [], n = 26, W3 = 3.5; for (let j = 0; j <= n; j++) { const v = j / n, q = -v * W3, wd = 66 * Math.pow(Math.sin(Math.PI * Math.min(1, .05 + Math.pow(v, .7) * .95)), .7) * (1 - v * .35) + (j % 2 ? 5 : -4) * v; a.push([Math.cos(q) * V, Math.sin(q) * V]); b.unshift([Math.cos(q) * (V - wd), Math.sin(q) * (V - wd)]); }
        shape([...a, ...b], '#1d0209'); for (let m = 0; m < 9; m++) { const rr = V - 10 - m * 6.5, q0 = .5 + H1(m * 3) * .7, q1 = q0 + 1 + H1(m) * 1.3, p = [], z = []; for (let j = 0; j <= 10; j++) { const q = -lerp(q0, q1, j / 10), wd = 3.6 * Math.sin(Math.PI * j / 10); p.push([Math.cos(q) * (rr + wd), Math.sin(q) * (rr + wd)]); z.unshift([Math.cos(q) * (rr - wd), Math.sin(q) * (rr - wd)]); } shape([...p, ...z], m % 3 === 1 ? '#ff5574' : '#b3122f'); }
        line(a.slice(0, 20), 5, '#ff5574'); line(a.slice(0, 11), 2.2, '#ffdfe5');
        c.restore(); c.save(); c.globalAlpha = k; drawBat(X(t), y, 46, t * 20, dir * .12); c.restore(); },
      fx(t) { halo(X(t), y, V * 1.25, .75 * Math.min(1, t / w)); } });
  },
  flow(o) {
    const dir = (o.from || 'R') === 'R' ? -1 : 1, n = Math.max(5, Math.round((o.n || 12) * .72)), gap = (o.gap || .13) * 1.42, sp = (o.speed || 360) * FAST, w = o.warn || .5, H = (o.high == null ? 20 : o.high) * 1.35, amp = (o.amp == null ? 120 : o.amp) * 1.35, k = (o.wave || .55) * 1.35, ph = o.turn || 0, x0 = dir < 0 ? AR() + 72 : AL() - 72, HS = 112;
    const hs = Array.from({ length: n }, (_, i) => { const h = H + amp * Math.sin(ph + i * k); return h < 0 ? Math.max(-RH + 44, h - TH * .5) : h; }), X = (i, t) => x0 + dir * sp * (t - w - i * gap); perch(o.from || 'R', clamp(H, 60, 330)); if (!G.busy) act('aim');
    hazard({ kind: 'flow', life: w + (n - 1) * gap + (ROOM + 170) / sp, seen: () => [[x0, RY(), x0 + dir * 900, RY(), 20]], shape: t => { const l = []; hs.forEach((h, i) => { const x = X(i, t); if (t > w + i * gap && Math.abs(x - midX()) < ROOM / 2 + 60) l.push([x + dir * 2, RY() - h - 28, x + dir * 2, RY() - h + 28, 14]); }); return l.length ? l : null; },
      tick(dt, t) { hs.forEach((h, i) => cue(this, 's' + i, w + i * gap - STRIKE, () => { if (!G.busy && i % 2 === 0) swing(); })); },
      draw(t) { hs.forEach((h, i) => { const a = t - w - i * gap; if (a < -.25) return; const x = X(i, Math.max(t, w + i * gap)); if (Math.abs(x - midX()) < ROOM / 2 + 420) flyMoon(x + dir * 14, RY() - h, (dir < 0 ? Math.PI : 0) + Math.sin(t * 6 + i) * .08, HS * clamp((a + .25) * 4, 0, 1), 1, a); }); },
      fx(t) { hs.forEach((h, i) => { if (t > w + i * gap) halo(X(i, t) - dir * 24, RY() - h, 74, .5); }); } });
  },
  claw(o) {
    const n = o.n || 1, gap = o.gap || .5, w = o.warn || .62, R = 165, GAP = 50; let sg = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const ctl = hazard({ kind: 'aim', life: i * gap + .02, shape: null, wait: 1 }), s0 = sg; sg = -sg;
      ctl.tick = function (dt, t) {
        if (this.z || t < i * gap) return; this.z = 1; const cx = clamp(player.x, AL(), AR()), cy = laneY(player.side, clamp(player.side * player.h, 0, 260) + 46), a = s0 * (1.02 + rand(-.12, .12)), C = Math.cos(a), Z = Math.sin(a), sc = rand(0, 9), L = [-1, 0, 1].map(k => { const r = R * (k ? .84 : 1), x = cx - Z * GAP * k, y = cy + C * GAP * k; return [x - C * r, y - Z * r, x + C * r, y + Z * r]; }), seg = L.map(q => [...q, 11]);
        const bs = cx > midX() + 60 ? -1 : cx < midX() - 60 ? 1 : s0;                                          // 她撲到你旁邊比較空的那一側
        if (!G.busy) { bossTo((clamp(cx + bs * 118, AL(), AR()) - AL()) / WIDE(), 1, 66); act('rear'); }
        hazard({ kind: 'claw', life: w + .3, seen: () => seg, shape: q => q >= w && q < w + .1 ? seg : null,
          tick(d2, q) { cue(this, 'pre', w - STRIKE, () => { if (!G.busy) act(s0 > 0 ? 'cutA' : 'cutB'); }); cue(this, 'cut', w, () => { punch(-bs * 5, s0 * 5); redGlow(cx, cy, 1.2); inRed(() => L.forEach((l, k) => { sparks((l[0] + l[2]) / 2, (l[1] + l[3]) / 2, 14, 620, a + (k % 2 ? 0 : Math.PI), .5); })); L.forEach(l => { const v = (RY() - l[1]) / (l[3] - l[1]); if (v > 0 && v < 1) { scars.push({ x: lerp(l[0], l[2], v), a, t: 0 }); puff(lerp(l[0], l[2], v), 5, 1); puff(lerp(l[0], l[2], v), 4, -1); } }); }); },
          fx(q) {
            L.forEach((l, k) => { const P2 = v => [lerp(l[0], l[2], (v * s0 + 1) / 2), lerp(l[1], l[3], (v * s0 + 1) / 2)]; if (q >= w) { sweep(P2, clamp((q - w - k * .012) / .28, 0, 1), Math.hypot(l[2] - l[0], l[3] - l[1]) / 2, k ? .46 : .62, 1.25); return; }
              const g = ss(0, .16, q - k * .03), hot = w - q < .18, f = hot ? 1 : .55 + .25 * Math.sin(clock * 22 + k), A = P2(-1), B = P2(-1 + 2 * g), nx = -Z * (hot ? 11 : 7) * g, ny = C * (hot ? 11 : 7) * g, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (g < .02) return; shape([A, [m[0] + nx, m[1] + ny], B, [m[0] - nx, m[1] - ny]], css(BLOOD.main, .8 * f)); shape([A, [m[0] + nx * .4, m[1] + ny * .4], B, [m[0] - nx * .4, m[1] - ny * .4]], css(BLOOD.core, .85 * f)); }); } });
      };
    }
  },
  dark: o => hazard({ kind: 'dark', life: o.hold || 4, tick(dt, t) { G.dark = Math.max(G.dark || 0, Math.min(1, t * 4) * Math.min(1, (this.life - t) * 3)); } }),
};
// 第一次遇到某一招時，畫面下方顯示的一句話
const TIPS = {
  line: '紅線不會痛，等她收刀才會斬', claw: '爪痕會抓在你剛剛站的地方，一直移動', wave: '小月牙跳過去，大月牙要翻面', bats: '蝠群沿直線飛，跳過去或翻面', burst: '蝙蝠往外散開，站在空隙裡', gate: '蝠牆只有一個洞，光點就是洞口', blade: '飛劍照出現的順序射過來，一直移動',
  rain: '落劍只打地板上面', thorn: '血棘只刺地板底下', dash: '她蹲低就是要衝了：跳過去或翻面', dive: '離開落點，再跳過兩邊的劍氣', iai: '亮起來的範圍都會被斬到', tide: '湖水變紅：先回地板上面', fire: '地板裂開發光：先翻到底下', scythe: '巨刃會盪到地板上，翻下去最安全', wheel: '跟在轉動的刀後面，換面躲過去', cage: '血牆往內推，別碰到', sky: '她飛起來了：月牙會斜著劈向你剛剛站的地方', swoop: '她要從空中斜著衝下來，離開那條紅帶', reel: '輪刃很大但很慢：兩段跳過去，或換面', flow: '看縫隙，劍氣高的時候從下面過',
};
