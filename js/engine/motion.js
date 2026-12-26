// ==================== 動作：讓人物有重量 ====================
// 以前是「姿勢 A 直接變成姿勢 B 然後定住」，所以很僵硬。現在每個部位都掛在自己的彈簧上：
//   腰、腳最快　→　肩膀　→　手　→　刀　→　另一隻手和頭最慢
// 所以會自己錯開、衝過頭再回來。停住的時候也不會真的停：姿勢會繼續往同一個方向慢慢加深，並且呼吸。
//
// 動作時間表 keys：[第幾秒, 姿勢, 前進量, 離地多高, 設定]
//   設定（可以不寫）：r 整個人轉到幾度（弧度，正的往前翻，TAU＝翻一圈）　s 原地轉身（TAU＝轉一圈）　e 節奏：'in' 越來越快、'out' 越來越慢、'lin' 等速

// ---------- 姿勢 ↔ 一串數字 ----------
//            腰x 腰y 前傾 前腳x y 後腳x y 前手角度 長 後手角度 長 刀 翻滾 轉身
const SPRING_W = [40, 40, 30, 66, 66, 66, 66, 46, 50, 25, 30, 44, 36, 34], SPRING_Z = [.72, .62, .5, .95, .95, .95, .95, .52, .75, .42, .6, .5, .8, 1];      // 多快跟上、會不會晃（越小越晃）
const DRIFT = [.5, .7, 1, 0, 0, 0, 0, 1, 0, 1.2, 0, 1, 0, 0];                                      // 停住時哪些部位會繼續加深
const toVec = p => [p.hip[0], p.hip[1], p.lean, p.ff[0], p.ff[1], p.bf[0], p.bf[1], Math.atan2(p.fh[1], p.fh[0]), Math.hypot(p.fh[0], p.fh[1]), Math.atan2(p.bh[1], p.bh[0]), Math.hypot(p.bh[0], p.bh[1]), p.b, p.rot || 0, p.turn || 0];
const near = (v, ref) => v - Math.round((v - ref) / TAU) * TAU;                                      // 同一個角度，挑離 ref 最近的那一圈
const newBody = () => ({ v: null, s: [], off: [0, 0, 0, 0, 0], src: null, h: 0, hs: 0, q: 0, qs: 0 });
const PB = newBody(), BB = newBody();                                                                // 主角、Boss 現在的身體

// 讓身體 B 追上目標 T。src 換了（換招）就把角度接到最近的一圈，刀才不會突然倒轉；stiff 越大越緊
function follow(B, T, dt, src, stiff = 1) {
  if (!B.v) { B.v = T.slice(); B.s = T.map(() => 0); B.h = T[2]; B.hs = B.q = B.qs = 0; B.off = [0, 0, 0, 0, 0]; B.src = src; return B.v; }
  if (B.src !== src) { B.src = src; [7, 9, 11, 12, 13].forEach((i, k) => { B.off[k] = i > 11 ? Math.round(B.v[i] / TAU) * TAU : near(T[i], B.v[i]) - T[i]; }); }
  const n = Math.max(1, Math.ceil(dt / .0042)), d = dt / n, G1 = [7, 9, 11, 12, 13];
  for (let i = 0; i < 14; i++) { const k = G1.indexOf(i), to1 = T[i] + (k < 0 ? 0 : B.off[k]), w = SPRING_W[i] * stiff, z = SPRING_Z[i]; for (let m = 0; m < n; m++) { B.s[i] += (w * w * (to1 - B.v[i]) - 2 * z * w * B.s[i]) * d; B.v[i] += B.s[i] * d; } }
  for (let m = 0; m < n; m++) { B.hs += (420 * (B.v[2] - B.h) - 14 * B.hs) * d; B.h += B.hs * d; B.qs += (-620 * B.q - 20 * B.qs) * d; B.q = clamp(B.q + B.qs * d, -.3, .3); }
  return B.v;
}
const turnBody = B => { if (B.v) { B.v[13] = B.off[4] + Math.PI; B.s[13] = 0; } };      // 換方向時：先維持原本的樣子，再轉過來
const jolt = (B, o) => { if (B.v) for (const k in o) k === 'q' ? B.qs += o[k] : B.s[k] += o[k]; };      // 推一把：{ 2: 上身往後, q: 壓扁 }，之後會自己彈回來
// 變回畫圖用的姿勢，順便加上呼吸。live：動得多明顯；shiver：用力時的顫抖
function toPose(B, live = 1, sd = 0, shiver = 0) {
  const v = B.v, t = clock * 2.3 + sd, s = (o, f = 1) => Math.sin(t * f + o) * live, sh = k => shiver ? rand(-k, k) * shiver : 0, fa = v[7] + s(1.1) * .035 + sh(.03), ba = v[9] + s(2.1, .87) * .06;
  return { hip: [v[0] + s(.4, .5) * .7 + sh(.8), v[1] + s(0) * 1.1 + sh(.5)], lean: v[2] + s(.6) * .014 + sh(.012), ff: [v[3], v[4]], bf: [v[5], v[6]], fh: [Math.cos(fa) * v[8], Math.sin(fa) * v[8]], bh: [Math.cos(ba) * v[10], Math.sin(ba) * v[10]], b: v[11] + s(1.7) * .03 + sh(.025), rot: v[12], turn: v[13], head: clamp((B.h - v[2]) * .6, -.42, .42) + s(2.6, .6) * .02, sq: B.q };
}

// ---------- 照時間表演 ----------
const TRK = new WeakMap(), EASE = { in: q => q * q, out: q => 1 - Math.pow(1 - q, 3), lin: q => q, io: q => q * q * (3 - 2 * q) };
function track(keys) {                                 // 先整理一次：手的角度接好（跟著刀轉的方向走弧線），翻滾不會倒著轉回來
  let T = TRK.get(keys); if (T) return T; let p = null, rot = 0, turn = 0;
  T = keys.map(([t, name, x = 0, h = 0, o]) => { const v = toVec(P[name]), O = o && typeof o === 'object' ? o : o ? { e: 'in' } : {}; if (p) for (const i of [7, 9]) { let d = near(v[i], p.v[i]) - p.v[i]; const db = v[11] - p.v[11]; if (i === 7 && Math.abs(d) > 2.4 && Math.abs(db) > .8 && Math.sign(d) !== Math.sign(db)) d += Math.sign(db) * TAU; v[i] = p.v[i] + d; }
    v[12] = rot = O.r != null ? O.r : Math.round(rot / TAU) * TAU; v[13] = turn = O.s != null ? O.s : Math.round(turn / TAU) * TAU; return p = { t, name, v, x, h, o: O }; });
  T.forEach((k, i) => { let j = i; while (j > 0 && T[j - 1].name === k.name) j--; k.from = j ? T[j - 1].v : null; k.since = T[j].t; }); TRK.set(keys, T); return T;
}
const segAt = (T, t) => { let i = 0; while (i < T.length - 2 && t >= T[i + 1].t) i++; return [T[i], T[i + 1], clamp((t - T[i].t) / (T[i + 1].t - T[i].t || 1), 0, 1)]; };
const deepen = (v, from, held) => { const k = .13 * (1 - Math.exp(-held * 3)); return v.map((n, j) => n + clamp(n - from[j], -60, 60) * DRIFT[j] * k); };      // 停住：往同一個方向再加深一點
function poseAt(keys, t) {
  const [a, b, q] = segAt(track(keys), t), L = b.t - a.t, e = EASE[b.o.e || (L < .08 ? 'out' : 'io')](q); let v = a.v.map((n, j) => lerp(n, b.v[j], e));
  if (a.name === b.name && a.from && a.v[12] === b.v[12]) v = deepen(v, a.from, t - a.since); return v;
}
function rootAt(keys, t) {                             // 人在哪裡：往上越來越慢、往下越來越快；在空中水平等速
  const [a, b, q] = segAt(track(keys), t), L = b.t - a.t, air = a.h > 0 || b.h > 0, ex1 = b.o.e ? EASE[b.o.e](q) : L < .12 ? EASE.out(q) : air ? lerp(q, EASE.io(q), .3) : EASE.io(q); return [lerp(a.x, b.x, ex1), lerp(a.h, b.h, b.h > a.h ? 1 - (1 - q) * (1 - q) : q * q)];
}
const cutting = (keys, t) => { const [a, b] = segAt(track(keys), t); return b.t - a.t < .09 && /strike|follow|cross|rise|thrust|spike/.test(b.name); };      // 現在是不是正在斬（甩刀、收刀那種慢動作不算）
const LEAD = .03;                                      // 身體有慣性會慢一點點，所以提早開始，才會剛好在特效出現時斬到

// ---------- 畫的時候：整個人翻滾、轉身、壓扁拉長 ----------
function turnPt(j, [x, y]) { const X = (x - j.hip[0]) * (j.turn ? Math.cos(j.turn) : 1), Y = y - j.hip[1], C = Math.cos(j.rot || 0), Z = Math.sin(j.rot || 0); return [j.hip[0] + X * C - Y * Z, j.hip[1] + X * Z + Y * C]; }
function flushBody(j) {
  const k = j.turn ? Math.cos(j.turn) : 1, foot = Math.max(j.ff[1], j.bf[1]); c.save();
  if (j.sq) { c.translate(j.hip[0], foot); c.scale(1 + j.sq, 1 - j.sq); c.translate(-j.hip[0], -foot); }
  if (j.rot || j.turn) { c.translate(j.hip[0], j.hip[1]); c.rotate(j.rot || 0); c.scale(Math.abs(k) < .45 ? .45 * (k < 0 ? -1 : 1) : k, 1); c.translate(-j.hip[0], -j.hip[1]); } flush(); c.restore();
}

// ---------- 刀光：刀尖真正走過的路 ----------
// 不是一整片扇形，是好幾絲細細的刀痕：越靠近刀尖越亮，頭尾收尖，尾巴長短不一
const TRAIL = { fox: [], boss: [] }, TRAIL_LIFE = .085;
const STRANDS = Array.from({ length: 9 }, (_, i) => ({ r: i ? .97 - Math.pow(H1(i * 3.7), 1.5) * .42 : .99, a: i ? H1(i * 5.1) * .45 : .12, w: i ? .014 + .04 * H1(i * 2.3) : .013, k: i ? H1(i * 7.9) : 2 }));
function trailPut(k, tip, hand, on) {                  // on：現在是不是在揮刀
  const L = TRAIL[k], l = L[L.length - 1]; if (l && Math.hypot(tip[0] - l[1], tip[1] - l[2]) > 230) L.length = 0;
  if (on) L.push([clock, tip[0], tip[1], hand[0], hand[1]]); while (L.length && clock - L[0][0] > TRAIL_LIFE) L.shift();
}
function trailFx(k, E, amt = 1, inner = 0) {         // inner：離手多遠以內不畫（主角的刀已經帶火了，只留刀尖的反光）
  const L = TRAIL[k], n = L.length; if (n < 4) return; let len = 0; for (let i = 1; i < n; i++) len += Math.hypot(L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]); const f = ss(40, 120, len) * ss(TRAIL_LIFE, TRAIL_LIFE * .3, clock - L[n - 1][0]) * amt; if (f < .03) return;
  const cr = (a, b, p, d, t) => .5 * (2 * b + (p - a) * t + (2 * a - 5 * b + 4 * p - d) * t * t + (3 * b - a - 3 * p + d) * t * t * t), at = v => { const x = v * (n - 1), i = Math.min(n - 2, Math.floor(x)), t = x - i, g = j => L[clamp(j, 0, n - 1)]; return [1, 2, 3, 4].map(m => cr(g(i - 1)[m], g(i)[m], g(i + 1)[m], g(i + 2)[m], t)); }, M = 26, C = []; for (let i = 0; i <= M; i++) C.push(at(i / M));
  for (const q of STRANDS) { if (q.r < inner) continue;
    const i0 = Math.floor(q.a * M), A = [], B = []; for (let i = i0; i <= M; i++) { const v = (i - i0) / (M - i0), w = q.w * Math.pow(Math.sin(Math.PI * Math.min(1, .03 + Math.pow(v, 1.9) * .95)), .8), p = C[i], X = r => [lerp(p[2], p[0], r), lerp(p[3], p[1], r)]; A.push(X(q.r + w)); B.unshift(X(q.r - w)); }
    shape([...A, ...B], css(q.k > 1 ? E.core : q.k > .55 ? E.main : E.deep, (q.k > 1 ? .85 : q.k > .55 ? .5 : .55) * f));
  }
}
const slashing = (B, keys, t) => !!B.v && Math.abs(B.s[11]) + Math.abs(B.s[7]) * .6 > 24 && Math.abs(B.s[12]) < 7 && cutting(keys, t);
const strain = (keys, t) => { const T = track(keys), [a, b] = segAt(T, t); return a.name === b.name && t - a.since > .06 && /lance|moonup|rushlow|aloft|iaiset|coil|raise|press|curl|high|gather/.test(a.name) ? Math.min(1, (t - a.since) * 2.5) : 0; };      // 蓄力時會越抖越厲害
