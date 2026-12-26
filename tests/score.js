// ==================== 照譜玩家 ====================
// 不看畫面有什麼，只在板子寫好的那一拍做寫好的動作。bots.mjs 拿它檢查「照寫的躲法玩，一次都不會被打中、劍都撿得到、刀都彈得回去」
var REACT = .25;                                       // 看到紅帶之後多久才開始跑
const newScore = (def, slip = 0) => def.steps.how.map(([T, name, atk]) => ({ T, name, atk, off: (Math.random() * 2 - 1) * slip, did: 0 }));
const opt = (q, k) => q.atk.some(a => (a[1] || {})[k]);
function midOfLines() {                                // 站中間：找離自己最近的、兩條線的正中間
  const X = run.hz.filter(h => h.line && Math.abs(Math.sin(h.line.a)) > .5 && h.age < h.life - .36).map(h => h.line.x - (Math.abs(Math.cos(h.line.a)) > .1 ? 53 / Math.tan(h.line.a) : 0)).sort((a, b) => a - b); let best = 1e9, to = player.x;
  for (let i = -1; i < X.length; i++) { const m = i < 0 ? X[0] - 108 : i === X.length - 1 ? X[i] + 108 : (X[i] + X[i + 1]) / 2; if (m > AL() && m < AR() && Math.abs(m - player.x) < best) { best = Math.abs(m - player.x); to = m; } } return [X, to];
}
function scoreKeys(L, now = run.t, pace = run.pace) {  // 回傳 [左右, 跳, 翻, 攻擊]
  let dir = 0, j = 0, f = 0, a = 0; const toX = (x, tol = 8) => { if (Math.abs(x - player.x) > tol) dir = Math.sign(x - player.x); };
  for (const q of L) {
    if (q.did > 8) continue; const left = (q.T - now) / pace + q.off;
    if (q.name === '跳' && left < .36) { j = 1; q.did = 9; }
    if (q.name === '兩段跳' && (!q.did && left < .52 || q.did === 1 && left < .24)) { j = 1; q.did = q.did ? 9 : 1; }
    if (q.name === '下翻' && left < .3) { if (player.side > 0) f = 1; q.did = 9; }
    if (q.name === '翻上' && left < .25) { if (player.side < 0) j = 1; q.did = 9; }
    if (q.name === '彈刀' && left < .15) { a = 1; q.did = 9; }
    if (q.name === '換邊') { if (left < 1.35 / pace - REACT) toX(zoneX(q.z = q.z || run.safe.z)); if (left < -.32) q.did = 9; }                // 紅帶出現 REACT 秒之後才開始跑
    if (q.name === '一直跑') { if (left < .34) { q.way = q.way || run.way; toX(q.way > 0 ? AR() - 40 : AL() + 40); } if (left < -2.4 / pace) q.did = 9; }
    if (q.name === '跑到最左邊') { toX(AL() + 40); if (left < -2.4 / pace) q.did = 9; }
    if (q.name === '一直往右、兩段跳' && left < .45) { toX(AR() - 60); const X = player.x - AL(); if (!q.did && X > 236) { j = 1; q.did = 1; q.t = now; } else if (q.did === 1 && now - q.t > .24 * pace) { j = 1; q.did = 2; } }
    if (q.name === '閃開') { const sky = opt(q, 'sky'), far = sky ? 140 : 125, see = sky ? .6 : opt(q, 'dive') ? .55 : .42; if (!q.did && left < see) { q.did = 1; q.x = player.x; const w = L.find(o => o !== q && o.name === '閃開' && o.d && q.T - o.T < 1.3 && q.T > o.T); q.d = w && Math.abs(player.x + w.d * far - AL() - ROOM / 2) < ROOM / 2 - 10 ? w.d : player.x > AL() + ROOM / 2 ? -1 : 1; } if (q.did === 1) { if (Math.abs(player.x - q.x) < far && left > -.05) dir = q.d; else q.did = 9; } }
    if (q.name === '站中間' && left < 1.1) { const [X, to] = midOfLines(); if (left < -2.2) q.did = 9; if (X.length && player.side > 0 && !player.air && (left > .15 || X.some(x => Math.abs(x - player.x) < 66))) toX(to, 9); }
  }
  return [dir, j, f, a];
}
