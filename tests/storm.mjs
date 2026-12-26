// 「滿天亂斬」（js/bosses/crimson/storm.js）的線是用這個排出來的，也用這個檢查。
//   node tests/storm.mjs         檢查：站在最左邊 → 一直往右 → 兩段跳，不管幾時跳（早一點、晚一點、兩下按快按慢）都不會被打中
//   node tests/storm.mjs make    重新排一次，印出 STORM.lines，貼回 storm.js
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js'), any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : any, set: () => true, apply: () => any, construct: () => any });
Object.assign(globalThis, { document: { getElementById: () => any, createElement: () => any, documentElement: any }, Image: function () { return {}; }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1 });
for (const f of ['config.js', 'engine/core.js', 'engine/rig.js', 'engine/motion.js', 'engine/effects.js', 'engine/scene.js', 'characters/fox/model.js', 'characters/fox/skills.js', 'characters/fox/control.js', 'bosses/common.js', 'bosses/crimson/model.js', 'bosses/crimson/moves.js', 'bosses/crimson/body.js', 'bosses/crimson/attacks.js', 'bosses/crimson/storm.js', 'game/board.js']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const go = s => vm.runInThisContext(s), DT = 1 / 60; go('vw = 700; vh = 330; gy = 269;'); const step = go('stepBody'), ST = go('STORM'), TAU = Math.PI * 2;
// 一條路：從 x0 開始往右，跑到 jx 跳第一下，過 d2 秒跳第二下。回傳每一格 [x, 身體最低, 身體最高]（離地多高）
function walk(x0, jx, d2) {
  const p = { x: go('AL()') + x0, vx: 0, h: 0, vh: 0, side: 1, jumps: 0, air: 0, dive: 0, ang: 0 }, L = []; let t1 = -1, spin = 0;
  for (let i = 0; i < 260; i++) { const t = i * DT, X = p.x - go('AL()'); let j = 0; if (t1 < 0 && X >= jx) { j = 1; t1 = t; } else if (t1 >= 0 && p.jumps === 1 && t - t1 >= d2 - 1e-6) j = 1; const d = step(p, DT, 1, j, 0); if (d === 'jump2') spin = .001; if (d === 'land') spin = 0; if (spin) spin = Math.min(TAU, spin + DT * 17); const s = spin > 0 && spin < TAU; L.push([p.x - go('AL()'), p.h + (s ? 38 : 16), p.h + (s ? 58 : 74)]); if (X > 740) break; }
  return L;
}
const seg = (x, a, b, l) => { const C = Math.cos(l[2]), Z = Math.sin(l[2]), d = h => Math.abs((x - l[0]) * Z - (h - l[1]) * C); const s = h => (x - l[0]) * Z - (h - l[1]) * C; return s(a) * s(b) <= 0 ? 0 : Math.min(d(a), d(b)); };      // 直直的身體離一條（很長的）斜線多遠
const [kx, kh, kr] = ST.knot, overKnot = (L, pad) => L.every(([x, a, b]) => Math.hypot(x - kx, kh < a ? a - kh : kh > b ? kh - b : 0) > kr + 8 + pad && !(Math.abs(x - kx) < kr * .6 + 8 && a < kh));
const ways = [], win = {}; for (const d2 of [.12, .16, .2, .24, .28, .32, .36, .4]) for (let jx = 130; jx < 420; jx += 6) { if (overKnot(walk(40, jx, d2), 3)) { (win[d2] = win[d2] || []).push(jx); for (const x0 of [0, 60, 115]) ways.push(walk(x0, jx, d2)); } }
console.log('第一下可以跳的範圍（離左邊多遠）：'); for (const d in win) console.log(`  兩下隔 ${d} 秒：${win[d][0]}～${win[d].at(-1)}，寬 ${((win[d].at(-1) - win[d][0]) / 410).toFixed(2)} 秒`);
console.log('只跳一下過得去的：', (() => { let n = 0; for (let jx = 130; jx < 420; jx += 6) if (overKnot(walk(40, jx, 9), 0)) n++; return n; })());
const near = (l, X) => { let m = 1e9; for (const L of ways) { let f = L.findIndex(q => q[0] >= X); if (f < 0) continue; for (let i = f; i < Math.min(L.length, f + 8); i++) { const d = seg(...L[i], l); if (d < m) m = d; } if (m < ST.blast + 8) return m; } return m; };      // 走到 X 的那一刻這條線爆開，最近的時候離身體多遠
const bad = ST.lines.filter(l => near(l, l[3]) < ST.blast + 8 + 4); console.log(`${ST.lines.length} 條線，會打到人的：${bad.length}`);
if (process.argv[2] === 'make') {
  let k = 20261227; const R = (a, b) => { k = (k * 48271) % 2147483647; return a + k / 2147483647 * (b - a); }, out = [], used = {}, N = 56; let tries = 0;
  while (out.length < N && tries++ < 60000) {
    const c = R(0, 1) < .42, l = [c ? kx + R(-80, 80) : R(110, 830), c ? kh + R(-60, 130) : R(-90, 460), R(-1.5, 1.5)]; const C = Math.cos(l[2]), Z = Math.sin(l[2]), hAt = x => l[1] + (x - l[0]) * Z / C;
    let cross = 0; for (let x = -150; x <= 142; x += 6) { const h = hAt(x); if (h > -130 && h < 250) cross = 1; } if (cross) continue;                                   // 最左邊那一小塊要乾乾淨淨，一看就知道要站那裡
    if (out.some(o => Math.abs(o[2] - l[2]) < .09 && Math.abs(hAt(o[0]) - o[1]) < 60)) continue;
    const ok = []; for (let X = 150; X <= 640; X += 10) if (near(l, X) > ST.blast + 8 + 14) ok.push(X); if (!ok.length) continue;
    const X = ok.map(x => [used[x / 10 | 0] || 0, Math.abs(x - 40 - l[0]) / 900 + R(0, .4), x]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]; used[X / 10 | 0] = (used[X / 10 | 0] || 0) + 1; out.push([Math.round(l[0]), Math.round(l[1]), +l[2].toFixed(2), X]);
  }
  console.log(`試了 ${tries} 次`); console.log('  lines: ['); for (let i = 0; i < out.length; i += 8) console.log('    ' + out.slice(i, i + 8).map(l => `[${l.join(', ')}]`).join(', ') + ','); console.log('  ],');
}
