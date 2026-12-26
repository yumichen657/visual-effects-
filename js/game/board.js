// ==================== 板子執行器：照時間表出招、判定、結束 ====================
// 一個板子＝{ name, steps: [[第幾秒, 招式, { 設定 }], ...] }，寫在 Boss 自己的 boards.js
// 每個招式會放出一個或多個「危險物」：
//   { life: 活多久, back(age): 畫在人物後面的東西, shape(age): 那一刻會打到人的線段 [[x0, y0, x1, y1, 半徑], ...] 或 null, tick(dt, age), draw(age), fx(age) }
// shape 只看 age，不看別的東西 → 可以先算出「等一下」會打到哪裡，自動測試就靠這個確認每個板子躲得掉
let run = null;
function startBoard(def, pace = 1) { run = { def, pace, t: 0, i: 0, hz: [], tail: 0, steps: def.steps.slice().sort((a, b) => a[0] - b[0]) }; run.total = run.steps[run.steps.length - 1][0] + 1.6; }
const hazard = h => { h.age = 0; run.hz.push(h); return h; };
function boardTick(dt) {                                // 回傳 true＝整個板子結束了
  const d = dt * run.pace; run.t += d;
  while (run.i < run.steps.length && run.t >= run.steps[run.i][0]) { const [, name, o = {}] = run.steps[run.i++]; ATTACKS[name](o); if (typeof onAttack === 'function') onAttack(name === 'rush' && o.zone ? 'zone' : name); }
  for (const h of run.hz.slice()) { h.age += d; if (h.tick) h.tick(d, h.age); }
  run.hz = run.hz.filter(h => h.age < h.life);
  if (run.i >= run.steps.length && !run.hz.some(h => h.shape || h.wait)) { run.tail += d; if (run.tail > .35) return true; }
  return false;
}
// 兩條線段最近的距離
function segGap(ax, ay, bx, by, cx, cy, dx, dy) {
  const side = (x1, y1, x2, y2, x3, y3) => Math.sign((x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1));
  if (side(ax, ay, bx, by, cx, cy) !== side(ax, ay, bx, by, dx, dy) && side(cx, cy, dx, dy, ax, ay) !== side(cx, cy, dx, dy, bx, by)) return 0;
  const pt = (X, Y, x1, y1, x2, y2) => { const U = x2 - x1, W = y2 - y1, t = clamp(((X - x1) * U + (Y - y1) * W) / (U * U + W * W || 1), 0, 1); return Math.hypot(X - x1 - U * t, Y - y1 - W * t); };
  return Math.min(pt(cx, cy, ax, ay, bx, by), pt(dx, dy, ax, ay, bx, by), pt(ax, ay, cx, cy, dx, dy), pt(bx, by, cx, cy, dx, dy));
}
function touching(p, list) { if (!list) return null; const k = bodyLine(p); for (const s of list) { if (Math.min(s[0], s[2]) - s[4] - 9 > p.x || Math.max(s[0], s[2]) + s[4] + 9 < p.x) continue; if (segGap(s[0], s[1], s[2], s[3], ...k) < s[4] + BODY_R) return s; } return null; }
function boardHits() { for (const h of run.hz) { const s = h.shape && touching(player, h.shape(h.age)); if (s && h.kind === 'spear' && spearMeets(h, s)) continue; if (s) { hurtPlayer(player.x < (s[0] + s[2]) / 2 ? -1 : 1); return; } } }
const drawBoardBack = () => { if (run) for (const h of run.hz) if (h.back) h.back(h.age); };      // 畫在人物後面的東西（衝刺的紅帶），才不會把人蓋住
const drawBoard = () => { if (run) for (const h of run.hz) if (h.draw) h.draw(h.age); };
function boardFx() {
  if (!run) return; c.save(); c.beginPath(); c.rect(-3000, -3000, 9000, gy + 3002); c.clip(); for (const h of run.hz) if (h.fx) h.fx(h.age); c.restore();
}
