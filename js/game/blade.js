// ==================== 撿劍、彈刀 ====================
// 板子裡的必經之路會放劍（板子寫法：['換邊', …攻擊, ['sword', { at: 'safe' }]]），碰到就撿起來，飄在主角背後。
// 之後她會把一把巨刀丟過來（['彈刀', ['spear']]）：手上有劍的時候按攻擊鍵，就會彈回去打她。
// 彈中 PARRY.need 次 → 她的這條血剩一半 → 主角自動衝上去放技能，打掉另一半。
// 沒按到也沒關係：劍還在，板子打完會再補一段（給劍、再丟一次），直到彈中兩次。
const PARRY = {
  need: 2,                                             // 一條血要彈中幾次
  share: .5,                                           // 彈刀總共佔一條血的多少，剩下的由技能打掉
  win: { easy: .5, normal: .42, hard: .32 },           // 按下去之後幾秒內碰到刀都算成功
  late: .08,                                           // 刀碰到身體之後，慢多少秒按也算
};
const BL = { field: [], held: 0, take: [], guard: 0, swing: 9, back: [], par: 0, cool: 0, pop: 0, rest: 0, ok: 0 };      // field 場上的劍、held 手上幾把、guard 還有幾秒能彈、back 正在飛回去的刀、par 這條血彈中幾次
function bladeReset() { Object.assign(BL, { field: [], held: 0, take: [], guard: 0, swing: 9, back: [], par: 0, cool: 0, pop: 0, rest: 0, ok: 0, now: 0 }); buttons(); }
const ZONE = { L: [-60, 267], M: [267, 533], R: [533, 860] }, zoneX = z => AL() + { L: 128, M: 400, R: 672 }[z];      // 橋分成左、中、右三段（從最左邊算起的距離）；zoneX：那一段的正中間
const SWORD_H = { low: 42, air: 158, under: -72 };     // 劍的中心離地多高

function putSword(o) {                                 // at：'safe' 換邊那一段的中間、'me' 玩家現在站的地方、'way' 被追著跑的路上，或 0～800 的數字；h：'low' 插在地上、'air' 飄在空中、'under' 插在地板底下
  const d = run.way || 1, x = o.at === 'me' ? player.x : o.at === 'way' ? lerp(player.x, d > 0 ? AR() - 70 : AL() + 70, .45) : typeof o.at === 'number' ? AL() + o.at : zoneX(run.safe ? run.safe.z : safeZone()); BL.field.push({ x: clamp(x, AL() + 26, AR() - 26), h: o.h || 'low', t: 0, last: !!o.last });
}
const swordY = s => RY() - SWORD_H[s.h] + (s.h === 'under' ? TH : 0);
function pressA() {                                    // 攻擊鍵：手上有劍才揮得出去
  if (!['fight', 'last'].includes(G.st) || !BL.held || BL.cool > 0) return; BL.guard = PARRY.win[G.mode] || .4; BL.swing = 0; BL.cool = .3; PB.qs -= 2;
  const h = run && run.hz.find(q => q.kind === 'spear' && !q.dead); if (h && player.face !== -h.dir) { player.face = -h.dir; FOX.at = {}; turnBody(PB); }                                  // 自動轉向刀飛來的那一邊
  const [x, y] = centre(), f = player.face, v = player.side; flameArc({ x: x + 16 * f, y, w: 70, h: 64, life: .26, ax: f > 0 ? [1.5 * v, -1.3 * v, .5, .26] : [Math.PI - 1.5 * v, Math.PI + 1.3 * v, .5, .26] });
}
function parry(h, x, y) {                              // 彈開了：停一格、爆出火星，巨刀轉著飛回去
  h.dead = 1; BL.guard = 0; BL.held--; buttons(); Q({ k: 6, x, y, w: 260, h: 5, rot: 1.25, life: .12, line: 1, a: .8 }); player.inv = Math.max(player.inv, .5); BL.ok = .5; const last = BL.par + BL.back.length + 1 >= PARRY.need; stop = (last ? .17 : .1) * HITSTOP; punch(last ? -16 : -10, 2); glow(x, y, last ? 1.9 : 1.5); ca = calm ? 0 : last ? .05 : .03; if (last) { flash = calm ? .06 : .22; wave(x, y, .016, 1.5); if (!calm) quake(5); }      // 第二次比較重
 
  sparks(x, y, 70, 760, h.dir > 0 ? Math.PI : 0, 1.1); inRed(() => sparks(x, y, 30, 520, h.dir > 0 ? Math.PI : 0, 1.4)); steel(x, y, 150, .9 * h.dir, 5); steel(x, y, 110, -.7 * h.dir, 3.4); flameArc({ x: x - 14 * h.dir, y, w: 92, h: 86, life: .4, ax: h.dir < 0 ? [1.5, -1.4, .6, .4] : [1.64, 4.54, .6, .4] });
  BL.back.push({ x, y, x0: x, y0: y, t: 0, spin: 0, dir: -h.dir, way: [] });
}
function spearMeets(h, s) {                            // 刀碰到玩家了。回傳 true＝先不算被打中
  if (h.grace != null || h.dead) return true; if (!BL.held) return false; const [x, y] = centre(); if (BL.guard > 0) { parry(h, x - h.dir * 26, y); return true; } h.grace = PARRY.late; return true;
}
function bladeTick(dt) {
  BL.swing += dt; BL.cool -= dt; BL.rest -= dt; BL.ok -= dt; BL.guard -= dt; BL.pop = Math.max(0, BL.pop - dt * 3); const p = player, [cx, cy] = centre();
  for (const s of BL.field) {                          // 碰到就撿
    s.t += dt; if (s.t < .16 || s.got || p.abs) continue; const y = swordY(s); if (Math.abs(p.x - s.x) < 36 && Math.abs(cy - y) < (s.h === 'air' ? 86 : 74)) { s.got = 1; BL.held++; BL.pop = 1; buttons(); BL.take.push({ x: s.x, y, t: 0 }); sparks(s.x, y, 26, 340, -1.57, 1.3); glow(s.x, y, 1); steel(s.x, y, 60, 1.4, 2.4); if (s.last) G.last1 = 1; }
  }
  const h1 = run && BL.held && run.hz.find(h => h.kind === 'spear' && !h.dead), eta = h1 ? h1.eta(h1.age) : 9, now = eta < (PARRY.win[G.mode] || .4) * .85 && eta > -.1 ? 1 : 0; if (now !== BL.now) { BL.now = now; buttons(); if (now) { const f = -h1.dir; steel(cx + 26 * f, cy - 14, 46, 1.2, 2.6); steel(cx + 26 * f, cy - 14, 46, -.4, 2.6); } }      // 現在按就會彈開：按鍵跳一下，身前閃一下
  BL.field = BL.field.filter(s => !s.got); for (const q of BL.take) q.t += dt; BL.take = BL.take.filter(q => q.t < .22);
  if (run) for (const h of run.hz) if (h.grace != null && !h.dead) { if (BL.guard > 0 && BL.held) { parry(h, cx - h.dir * 26, cy); continue; } if ((h.grace -= dt) <= 0) { h.dead = h.hit = 1; hurtPlayer(h.dir); } }
  for (const q of BL.back) {                           // 巨刀飛回去打她
    q.t += dt; const [bx, by] = foeAt(), k = clamp(q.t / .3, 0, 1); q.x = lerp(q.x0, bx, k * k * .5 + k * .5); q.y = lerp(q.y0, by, k) - Math.sin(k * Math.PI) * 46; q.spin += dt * 34 * q.dir; q.way.push([q.x, q.y]); if (q.way.length > 9) q.way.shift(); sparks(q.x, q.y, 2, 240, Math.random() * 6, 1); glow(q.x, q.y, .5);
    if (k >= 1) { q.hit = 1; BL.par++; BL.rest = .4; reflectHit(bx, by, q.dir); }
  }
  BL.back = BL.back.filter(q => !q.hit);
}
function reflectHit(x, y, dir) {                       // 打中她：血掉一截，整個人往後滑
  const n = G.bars.length || 1; if (!G.rage) foe.hp = Math.max(0, foe.hp - PARRY.share / PARRY.need / n); foe.hurt = 1; foe.vx += 210 * (G.bf > 0 ? 1 : -1); stop = .09 * HITSTOP; punch(12 * dir, -4); if (!calm) quake(5); BB.qs += 4; jolt(BB, { 0: 150, 2: -9, 7: -8, 11: 12 }); act('reel');
  sparks(x, y, 80, 780, dir > 0 ? -.4 : -2.7, 1); inRed(() => sparks(x, y, 50, 620, dir > 0 ? -.4 : -2.7, 1.2)); steel(x, y, 170, .7, 5); glow(x, y, 1.6); flameArc({ x, y, w: 104, h: 96, life: .45, ax: [-2.6, .9, .7, .45] }); for (let i = 0; i < 16; i++) { const a = rand(0, TAU), v = rand(120, 460); bats.push({ x, y, vx: Math.cos(a) * v + 120 * dir, vy: Math.sin(a) * v * .7, s: rand(4, 10), ph: rand(0, 9), age: 0, life: rand(.3, .7) }); }
}
// ---------- 畫 ----------
function fieldSword(x, y, a, L, hot, al = 1) {          // (x, y)＝劍的正中間。外面先描一圈亮邊，暗的背景上才看得清楚
  const X = Math.cos(a), Y = Math.sin(a), q = L * .5; c.save(); c.globalAlpha *= al; line([[x - X * q * .98, y - Y * q * .98], [x + X * q * 1.02, y + Y * q * 1.02]], 5.4, 'rgba(255,214,160,.9)'); line([[x - X * q * .46 + Y * 6, y - Y * q * .46 - X * 6], [x - X * q * .46 - Y * 6, y - Y * q * .46 + X * 6]], 4.6, 'rgba(255,214,160,.9)'); drawSword({ x: x + Math.cos(a) * L * .5, y: y + Math.sin(a) * L * .5, a, L, hot, pal: el, age: .001, loose: 1 }); c.restore();
}
function drawField() {                                 // 場上的劍：從天上掉下來插住；空中的那把會慢慢浮動
  for (const s of BL.field) { const y = swordY(s), k = clamp(s.t / .16, 0, 1), w = s.t > .16 ? Math.sin((s.t - .16) * 40) * Math.exp(-(s.t - .16) * 8) * .16 : 0; if (s.h === 'air') fieldSword(s.x, y + Math.sin(clock * 3) * 5, Math.PI / 2 + .12 + Math.sin(clock * 2) * .05, 92, .35, k); else if (s.h === 'under') fieldSword(s.x, y + (1 - k) * 160, -Math.PI / 2 + .14 + w, 92, .35, k); else fieldSword(s.x, y - (1 - k) * 420, Math.PI / 2 + .16 + w, 92, .35, Math.min(1, k * 2)); }
}
const slotOf = i => { const p = player, [x, y] = centre(), v = p.side > 0 ? 1 : -1, f = p.face; return [x - (36 + i * 12) * f - clamp(p.vx * .03, -12, 12), y - (20 - i * 6) * v + Math.sin(clock * 3.2 + i) * 3, Math.PI / 2 * v + (.62 + i * .16) * f * v]; };      // 背後的位置：斜斜的，一把疊一把
function drawHeld() {                                  // 手上的劍飄在背後；揮刀的時候跟著甩到前面
  if (!BL.held || ['cine', 'dive', 'fall', 'menu', 'art', 'end', 'win', 'back', 'rage'].includes(G.st)) return; for (let i = 0; i < Math.min(BL.held, 3); i++) { let [x, y, a] = slotOf(i); const q = BL.take[BL.take.length - 1]; if (q && i === BL.held - 1) { const k = clamp(q.t / .2, 0, 1); x = lerp(q.x, x, k * k); y = lerp(q.y, y, k * k); a += (1 - k) * 7; } if (i === 0 && BL.swing < .26) { const k = BL.swing / .26, [cx, cy] = centre(), r = -1.9 + 3.6 * (1 - Math.pow(1 - k, 3)); x = cx + Math.cos(r) * 40 * player.face; y = cy + Math.sin(r) * 40 * player.side; a = player.face > 0 ? r * player.side : Math.PI - r * player.side; } fieldSword(x, y, a, 78, .55 + .4 * BL.pop); }
}
function bladeFx() {
  for (const q of BL.back) for (let i = 1; i < q.way.length; i++) { const k = i / q.way.length; line([q.way[i - 1], q.way[i]], 44 * k * k, css(el.deep, .5 * k)); line([q.way[i - 1], q.way[i]], 20 * k * k, css(el.main, .6 * k)); line([q.way[i - 1], q.way[i]], 5 * k, css(el.core, .9 * k)); }      // 拖著一道火                                   // 場上的劍發著光，遠遠就看得到；背後那把也有一點光
  if (BL.held && run) { const [x, y] = slotOf(0), g = c.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, css(el.main, .26 + .5 * BL.pop)); g.addColorStop(1, css(el.main, 0)); c.fillStyle = g; c.fillRect(x - 42, y - 42, 84, 84); }
  for (const s of BL.field) { const y = swordY(s), k = clamp(s.t * 5, 0, 1), g = c.createRadialGradient(s.x, y, 0, s.x, y, 74); g.addColorStop(0, css(el.main, .42 * k)); g.addColorStop(1, css(el.main, 0)); c.fillStyle = g; c.fillRect(s.x - 80, y - 80, 160, 160); const b = (clock * .9 + s.x * .01) % 1; if (b < .3) { const q = Math.sin(b / .3 * Math.PI), Y = y - 30 + b * 90; line([[s.x - 13 * q, Y], [s.x + 13 * q, Y]], 1.6, css(el.core, q)); line([[s.x, Y - 22 * q], [s.x, Y + 22 * q]], 1.6, css(el.core, q)); } if (Math.random() < .18) add({ k: 'sp', x: s.x + rand(-14, 14), y: y + rand(-30, 40), vx: rand(-14, 14), vy: -rand(40, 110), g: -30, drag: .7, size: rand(.6, 1.5), life: rand(.4, .9) }); }
}
function drawBack() { for (const q of BL.back) { c.save(); for (let i = 1; i < 4; i++) { const w = q.way[q.way.length - 1 - i * 2]; if (w) { c.globalAlpha = .34 - i * .08; drawGreat(w[0], w[1], q.spin - i * .62 * q.dir, 190, .9, el); } } c.globalAlpha = 1; drawGreat(q.x, q.y, q.spin, 190, .9, el); c.restore(); } }
