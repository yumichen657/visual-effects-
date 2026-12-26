// 自動玩家：不開畫面，把每個板子真的玩過很多次，確認「躲得掉」，也估計有多難。
// 用法：node tests/bots.mjs [次數=3] [只看第幾條，例如 7 或 7-9]
//   高手＝0.2 秒才反應、只看得到已經出現的東西；一般人＝反應慢、只看近的、手會抖
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js');
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'width' || k === 'height' ? 300 : any, set: () => true, apply: () => any, construct: () => any });
const ctx = Object.assign(globalThis, { document: { getElementById: () => any, createElement: () => any, documentElement: any }, Image: function () { return {}; }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1 });
const go = s => vm.runInThisContext(s), load = f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
for (const f of ['config.js', 'engine/core.js', 'engine/rig.js', 'engine/effects.js', 'engine/scene.js', 'characters/fox/model.js', 'characters/fox/skills.js', 'characters/fox/control.js', 'bosses/common.js', 'bosses/crimson/model.js', 'bosses/crimson/attacks.js', 'bosses/crimson/boards.js', 'bosses/crimson/boards-hard.js', 'game/board.js']) load(f);
go(`
var G = { bx: 228, by: -RH, bf: 1, bu: 1, bpose: 'bidle', brate: 26, bsmear: 0, hpK: 1, st: 'fight', hits: 0 };
vw = 844 / (390 / 330); vh = 330; gy = vh * .5 + 104; hx = vw / 2 - 98; ex = vw / 2 + 62;
var playerDown = () => {}, seedN = 1; Math.random = () => { seedN = (seedN * 48271) % 2147483647; return seedN / 2147483647; };
const DT = 1 / 60, keep = ['x', 'vx', 'h', 'vh', 'side', 'jumps', 'air', 'dive', 'ang', 'spin'], copy = p => { const o = {}; for (const k of keep) o[k] = p[k]; return o; };
function hitBy(p, list, pad) { const k = bodyLine(p); for (const s of list) { const m = s[4] + BODY_R + pad; if (Math.min(s[0], s[2]) - m > p.x || Math.max(s[0], s[2]) + m < p.x) continue; if (segGap(s[0], s[1], s[2], s[3], k[0], k[1], k[2], k[3]) < m) return true; } return false; }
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
      for (let k = 0; k < K && i + k < N; k++) { step(p, DT, a, k === 0); inv -= DT; const l = T[i + k]; if (l.length && inv <= 0) { if (hitBy(p, l, 0)) { cost += 100 - i * .1; inv = TUNE.safe; } else if (hitBy(p, l, o.pad)) cost += 1.5; } }
      cost += Math.abs(p.x - AL() - 295) * .00004 * K; if (p.side < 0) cost += .002;
      const key = (p.x / 13 | 0) + '|' + (p.h / 17 | 0) + '|' + p.side + p.jumps + p.dive + (p.vh > 0 ? 1 : 0) + (p.ang / 1.1 | 0) + (inv > 0 ? 1 : 0), q = next.get(key); if (!q || q.cost > cost) next.set(key, { p, cost, inv, first: b.first || a });
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, o.width);
  }
  return beam[0].first;
}
const home = p => [Math.abs(p.x - AL() - 295) < 30 ? 0 : p.x < AL() + 295 ? 1 : -1, 0];
function playBoard(def, pace, seed, o) {
  seedN = seed * 7919 + 13; for (let i = 0; i < 9; i++) Math.random();
  Object.assign(player, { x: AL() + rand(40, 550), vx: 0, h: 0, vh: 0, side: Math.random() < .25 ? -1 : 1, jumps: 0, air: 0, dive: 0, ang: 0, spin: 0, inv: 0 }); if (player.side < 0) player.ang = Math.PI; Object.assign(G, { bx: 228, by: -RH, bf: 1, bu: 1, busy: 0, blink: 0 }); quads = []; parts = []; bats = []; scars = [];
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
var PRO = { react: .2, look: 1.5, every: 6, width: 60, pad: 4 }, CASUAL = { react: .3, look: 1.3, every: 6, think: 12, width: 36, pad: 7, lag: .0001, shaky: .08 };
`);
const N = +process.argv[2] || 3, R = (process.argv[3] || '1-15').split('-').map(Number), A = R[0], Z = R[1] || R[0], S = { easy: go('BOARDS'), normal: go('BOARDS'), hard: go('HARD') }, M = go('MODES'), only = process.argv[4];
let bad = 0; const per = [];
for (let b = A; b <= Z; b++) for (let k = 0; k < 5; k++) {
  let def, out = [], shown = '';  let casual = 0, cn = 0, secs = 0;
  for (const m of Object.keys(M)) { const i = M[m].bars.indexOf(b); if (i < 0 || only && only !== m) continue; def = ctx.def = S[m][b - 1].boards[k]; if (!shown.includes(def.name)) shown += (shown ? '／' : '') + def.name; const L = M[m].bars.length, pace = (M[m].pace[0] + (M[m].pace[1] - M[m].pace[0]) * i / (L - 1)) * S[m][b - 1].haste; let miss = [];
    for (let s = 1; s <= N; s++) { const r = go(`playBoard(def, ${pace}, ${s + b * 100 + k * 10}, PRO)`); if (r.stuck) miss.push('卡住'); if (r.hits.length) miss.push(`種子${s}:` + r.hits.map(h => h.join('')).join(',')); secs = r.t; }
    if (m === 'hard') for (let s = 1; s <= N * 4; s++) { casual += go(`playBoard(def, ${pace}, ${s + 50}, CASUAL)`).hits.length; cn++; }
    if (miss.length) { bad++; out.push(`${M[m].name} ${miss.length}/${N} 被打中 → ${miss.slice(0, 3).join(' ; ')}`); } }
  if (cn) (per[b] = per[b] || []).push(casual / cn); console.log(`${b}-${k + 1} ${shown}　${secs.toFixed(1)} 秒　一般人平均被打 ${cn ? (casual / cn).toFixed(2) : '-'} 次　${out.length ? '✗ ' + out.join('　') : '✓'}`);
}
console.log('\n每條血平均：' + per.map((l, i) => l ? `${i}:${(l.reduce((a, c) => a + c, 0) / l.length).toFixed(2)}` : '').filter(Boolean).join('  ') + `\n高手沒辦法全躲的：${bad} 個`);
