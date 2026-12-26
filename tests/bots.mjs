// 自動玩家：不開畫面，把每個板子真的玩過很多次，確認「躲得掉」，也估計有多難。
// 用法：node tests/bots.mjs [次數=3] [只看第幾條，例如 7 或 7-9；rage＝暴走]
//   照譜＝完全照板子上寫的動作玩（跳、下翻、翻上……），站在不同位置、按鍵時間有誤差，也不能被打中。被打中＝動作和攻擊沒對好
//   高手＝0.2 秒才反應、只看得到已經出現的東西；一般人＝反應慢、只看近的、手會抖
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js');
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'width' || k === 'height' ? 300 : any, set: () => true, apply: () => any, construct: () => any });
const ctx = Object.assign(globalThis, { document: { getElementById: () => any, createElement: () => any, documentElement: any }, Image: function () { return {}; }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1 });
const go = s => vm.runInThisContext(s), load = f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
for (const f of ['config.js', 'engine/core.js', 'engine/rig.js', 'engine/motion.js', 'engine/effects.js', 'engine/scene.js', 'characters/fox/model.js', 'characters/fox/skills.js', 'characters/fox/control.js', 'bosses/common.js', 'bosses/crimson/model.js', 'bosses/crimson/moves.js', 'bosses/crimson/body.js', 'bosses/crimson/attacks.js', 'bosses/crimson/boards.js', 'bosses/crimson/boards-hard.js', 'bosses/crimson/boards-rage.js', 'game/board.js']) load(f);
go(`
var G = { bx: SPOT.R, by: -RH, bf: 1, bu: 1, bpose: 'bidle', brate: 26, bsmear: 0, hpK: 1, st: 'fight', hits: 0, seen: {} };
vw = 844 / (390 / 330); vh = 330; gy = vh * .5 + 104; hx = vw / 2 - 98; ex = vw / 2 + 62;
var playerDown = () => {}, seedN = 1; Math.random = () => { seedN = (seedN * 48271) % 2147483647; return seedN / 2147483647; };
const DT = 1 / 60, keep = ['x', 'vx', 'h', 'vh', 'side', 'jumps', 'air', 'dive', 'ang', 'spin'], copy = p => ({ x: p.x, vx: p.vx, h: p.h, vh: p.vh, side: p.side, jumps: p.jumps, air: p.air, dive: p.dive, ang: p.ang, spin: p.spin });
// 人是一條直的線，所以可以算得很快：先用外框排除，真的靠近才細算
function gapV(x, y0, y1, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; if ((ax - x) * (bx - x) <= 0 && ax !== bx) { const y = ay + dy * (x - ax) / dx; if (y >= y0 && y <= y1) return 0; } const L = dx * dx + dy * dy || 1; let m = 1e9; for (let k = 0; k < 2; k++) { const y = k ? y1 : y0, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)), u1 = x - ax - dx * t, v = y - ay - dy * t, d = u1 * u1 + v * v; if (d < m) m = d; } for (let k = 0; k < 2; k++) { const px1 = k ? bx : ax, py = k ? by : ay, v = py < y0 ? y0 - py : py > y1 ? py - y1 : 0, u1 = px1 - x, d = u1 * u1 + v * v; if (d < m) m = d; } return Math.sqrt(m); }
function reach(p, list) { const ry = p.side > 0 ? RYC : RYC + TH, sm = p.ang > .01 && p.ang < 3.13 || p.spin > 0 && p.spin < TAU, a = ry - p.side * (p.h + (sm ? 38 : 16)), b = ry - p.side * (p.h + (sm ? 58 : 74)), y0 = a < b ? a : b, y1 = a < b ? b : a; let best = 1e9; for (let i = 0; i < list.length; i++) { const s = list[i], m = s[4] + BODY_R + 9; if ((s[0] < s[2] ? s[0] : s[2]) - m > p.x || (s[0] > s[2] ? s[0] : s[2]) + m < p.x || (s[1] < s[3] ? s[1] : s[3]) - m > y1 || (s[1] > s[3] ? s[1] : s[3]) + m < y0) continue; const d = gapV(p.x, y0, y1, s[0], s[1], s[2], s[3]) - s[4] - BODY_R; if (d < best) best = d; } return best; }
let RYC = RY(); const hitBy = (p, list, pad) => reach(p, list) < pad;
function step(p, dt, a, first) { const d = stepBody(p, dt, a[0], first && a[1] === 1, first && a[1] === 2); if (d === 'jump2') p.spin = .001; if (d === 'land' || d === 'through' || d === 'up') p.spin = 0; if (p.spin) p.spin = Math.min(TAU, p.spin + dt * 17); return d; }
const ACTS = []; for (const d of [0, -1, 1]) for (const b of [0, 1, 2]) ACTS.push([d, b]);
function plan(o) {                                    // 往前想 o.look 秒，挑一條最安全的路
  const N = Math.round(o.look / DT), K = o.every, pace = run.pace, vis = run.hz.filter(h => h.shape && (h.known || h.age / pace >= o.react)), T = [];
  for (let i = 1; i <= N; i++) { const l = []; for (const h of vis) { const a = h.age + i * DT * pace; if (a < h.life) { const s = h.shape(a); if (s) l.push(...s); } } T.push(l); }
  if (!T.some(l => l.length)) return home(player);
  let beam = [{ p: copy(player), cost: 0, inv: player.inv, first: null }];
  for (let i = 0; i < N; i += K) {
    const next = new Map();
    for (const b of beam) for (const a of ACTS) {
      if (a[1] === 1 && b.p.jumps >= 2 || a[1] === 2 && b.p.dive) continue;
      const p = copy(b.p); let cost = b.cost + (a[1] ? .02 : 0) + (a[0] ? .004 : 0), inv = b.inv;
      for (let k = 0; k < K && i + k < N; k++) { step(p, DT, a, k === 0); inv -= DT; const l = T[i + k]; if (l.length && inv <= 0) { const d = reach(p, l); if (d < 0) { cost += 100 - i * .1; inv = TUNE.safe; } else if (d < o.pad) cost += 1.5; } }
      cost += Math.abs(p.x - AL() - ROOM / 2) * .00004 * K; if (p.side < 0) cost += .002;
      const key = ((((((((p.x - AL()) / 14 | 0) * 40 + (p.h / 18 | 0)) * 2 + (p.side > 0 ? 1 : 0)) * 3 + p.jumps) * 2 + p.dive) * 2 + (p.vh > 0 ? 1 : 0)) * 4 + (p.ang / 1.1 | 0)) * 2 + (inv > 0 ? 1 : 0), q = next.get(key); if (!q || q.cost > cost) next.set(key, { p, cost, inv, first: b.first || a });
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, o.width);
  }
  return beam[0].first;
}
const home = p => [Math.abs(p.x - AL() - ROOM / 2) < 30 ? 0 : p.x < AL() + ROOM / 2 ? 1 : -1, 0];
function playBoard(def, pace, seed, o) {
  seedN = seed * 7919 + 13; for (let i = 0; i < 9; i++) Math.random();
  Object.assign(player, { x: AL() + rand(40, ROOM - 40), vx: 0, h: 0, vh: 0, side: Math.random() < .25 ? -1 : 1, jumps: 0, air: 0, dive: 0, ang: 0, spin: 0, inv: 0 }); if (player.side < 0) player.ang = Math.PI; Object.assign(G, { goal: null, perchT: 0, bx: SPOT.R, by: -RH, bf: 1, bu: 1, busy: 0, blink: 0 }); quads = []; parts = []; bats = []; scars = [];
  startBoard(def, pace); let t = 0, act1 = [0, 0], press = 0, hits = [], q = []; clock = 0;
  for (let n = 0; n < 4200; n++) {
    t += DT; clock += DT;
    if (n % (o.think || o.every) === 0) { const a = plan(o); q.push([t + (o.lag ? Math.max(0, o.lag + rand(-1, 1) * o.shaky) : 0), a]); }
    let first = false; while (q.length && q[0][0] <= t) { act1 = q.shift()[1]; first = true; }
    step(player, DT, act1, first); player.inv -= DT; const done = boardTick(DT);
    if (player.inv <= 0) for (const h of run.hz) { const s = h.shape && h.shape(h.age); if (s && hitBy(player, s, 0)) { hits.push([+run.t.toFixed(2), h.kind]); player.inv = TUNE.safe; break; } }
    if (n % 60 === 0) { quads = []; parts = []; bats = []; scars = []; } if (done) return { t, hits };
  }
  return { t, hits, stuck: 1 };
}
// 照譜玩：不看畫面上有什麼，只在寫好的那一拍做寫好的動作
function playScore(def, pace, seed, x0, slip) {
  seedN = seed * 7919 + 13; for (let i = 0; i < 9; i++) Math.random();
  Object.assign(player, { x: AL() + x0, vx: 0, h: 0, vh: 0, side: 1, jumps: 0, air: 0, dive: 0, ang: 0, spin: 0, inv: 0 }); Object.assign(G, { goal: null, bx: SPOT.R, by: -RH, bf: 1, bu: 1, busy: 0, blink: 0 }); SHOWN.body = null; quads = []; parts = []; bats = []; scars = [];
  startBoard(def, pace); clock = 0; let t = 0; const hits = [], how = def.steps.how.map(([T, name, atk]) => ({ T, name, atk, off: rand(-1, 1) * slip, did: 0 }));
  for (let n = 0; n < 4200; n++) {
    t += DT; clock += DT; let dir = 0, j = false, f = false, now = run.t;
    for (const q of how) {
      if (q.did > 8) continue; const mine = q.atk, left = (q.T - now) / pace + q.off;
      if (q.name === '跳' && !q.did && left < .36) { j = true; q.did = 9; }
      if (q.name === '兩段跳' && (!q.did && left < .52 || q.did === 1 && left < .24)) { j = true; q.did = q.did ? 9 : 1; }
      if (q.name === '下翻' && !q.did && left < .3) { if (player.side > 0) f = true; q.did = 9; }
      if (q.name === '翻上' && !q.did && left < .25) { if (player.side < 0) j = true; q.did = 9; }
      if (q.name === '閃開') { const far = mine.some(a => (a[1] || {}).sky) ? 140 : 125, see = mine.some(a => (a[1] || {}).sky) ? .6 : mine.some(a => (a[1] || {}).dive) ? .55 : .36; if (q.did === 0 && left < see) { q.did = 1; q.x = player.x; q.d = player.x > AL() + ROOM / 2 ? -1 : 1; } if (q.did === 1) { if (Math.abs(player.x - q.x) < far && left > -.05) dir = q.d; else q.did = 9; } }
      if (q.name === '站中間' && left < 1.1) { const X = run.hz.filter(h => h.line && Math.abs(Math.sin(h.line.a)) > .5 && h.age < h.life - .36).map(h => h.line.x - (Math.abs(Math.cos(h.line.a)) > .1 ? 45 / Math.tan(h.line.a) + 8 / Math.tan(h.line.a) : 0)).sort((a, b) => a - b); if (left < -2.2) q.did = 9; if (X.length && player.side > 0 && !player.air && (left > .15 || X.some(x => Math.abs(x - player.x) < 66))) { let best = 1e9, to1 = player.x; for (let i = -1; i < X.length; i++) { const m = i < 0 ? X[0] - 108 : i === X.length - 1 ? X[i] + 108 : (X[i] + X[i + 1]) / 2; if (m > AL() && m < AR() && Math.abs(m - player.x) < best) { best = Math.abs(m - player.x); to1 = m; } } if (Math.abs(to1 - player.x) > 9) dir = Math.sign(to1 - player.x); } }
    }
    step(player, DT, [dir, j ? 1 : f ? 2 : 0], j || f); player.inv -= DT; const done = boardTick(DT);
    if (player.inv <= 0) for (const h of run.hz) { const s = h.shape && h.shape(h.age); if (s && hitBy(player, s, 0)) { let w = how[0]; for (const q of how) if (q.T - .3 <= run.t) w = q; hits.push(w.name + '@' + run.t.toFixed(2) + h.kind); player.inv = .5; break; } }
    if (n % 60 === 0) { quads = []; parts = []; bats = []; scars = []; } if (done) return hits;
  }
  return [...hits, '卡住'];
}
var PRO = { react: .2, look: 1.5, every: 6, width: 60, pad: 4 }, CASUAL = { react: .3, look: 1.3, every: 6, think: 12, width: 36, pad: 7, lag: .0001, shaky: .08 };
`);
const N = +process.argv[2] || 3, RG = process.argv[3] === 'rage', R = (RG ? '99' : process.argv[3] || '1-15').split('-').map(Number), A = R[0], Z = R[1] || R[0], S = { easy: go('BOARDS'), normal: go('BOARDS'), hard: go('HARD') }, M = go('MODES'), only = process.argv[4];
let bad = 0, score = 0; const per = [];
for (let b = A; b <= Z; b++) for (let k = 0; k < 5; k++) {
  let def, out = [], shown = '';  let casual = 0, cn = 0, secs = 0;
  for (const m of Object.keys(M)) { const i = RG ? M[m].bars.length - 1 : M[m].bars.indexOf(b); if (i < 0 || only && only !== m) continue; const B = RG ? go(m === 'hard' ? 'RAGE_HARD' : 'RAGE') : S[m][b - 1]; def = ctx.def = B.boards[k]; if (!shown.includes(def.name)) shown += (shown ? '／' : '') + def.name; const L = M[m].bars.length, pace = (M[m].pace[0] + (M[m].pace[1] - M[m].pace[0]) * i / (L - 1)) * B.haste; let miss = []; { const bad1 = {}; let tot = 0; for (const x0 of [130, 260, 350, 470, 620]) for (let s = 1; s <= N; s++) { const h = go(`playScore(def, ${pace}, ${s}, ${x0}, ${s === 1 ? 0 : .06})`); tot++; for (const q of h) bad1[q.replace(/@.*?([a-z]+)$/, '←$1')] = (bad1[q.replace(/@.*?([a-z]+)$/, '←$1')] || 0) + 1; if (h.length) bad1.n = (bad1.n || 0) + 1; } if (bad1.n) { score++; out.push(`${M[m].name} 照譜 ${bad1.n}/${tot} 被打中：` + Object.entries(bad1).filter(q => q[0] !== 'n').map(q => q.join('×')).join(' ')); } }
    for (let s = 1; s <= N; s++) { const r = go(`playBoard(def, ${pace}, ${s + b * 100 + k * 10}, PRO)`); if (r.stuck) miss.push('卡住'); if (r.hits.length) miss.push(`種子${s}:` + r.hits.map(h => h.join('')).join(',')); secs = r.t; }
    if (m === (only || 'hard')) for (let s = 1; s <= N * 4; s++) { casual += go(`playBoard(def, ${pace}, ${s + 50}, CASUAL)`).hits.length; cn++; }
    if (miss.length) { bad++; out.push(`${M[m].name} ${miss.length}/${N} 被打中 → ${miss.slice(0, 3).join(' ; ')}`); } }
  if (cn) (per[b] = per[b] || []).push(casual / cn); console.log(`${RG ? '暴走' : b}-${k + 1} ${shown}　${secs.toFixed(1)} 秒　一般人平均被打 ${cn ? (casual / cn).toFixed(2) : '-'} 次　${out.length ? '✗ ' + out.join('　') : '✓'}`);
}
console.log('\n每條血平均：' + per.map((l, i) => l ? `${i}:${(l.reduce((a, c) => a + c, 0) / l.length).toFixed(2)}` : '').filter(Boolean).join('  ') + `\n高手沒辦法全躲的：${bad} 個　照譜會被打中的：${score} 個`);
