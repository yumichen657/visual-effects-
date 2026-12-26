// ==================== Boss 共用：位置、被打的反應 ====================
// 做新 Boss 時，自己的 model.js 要提供：BOSS_NAME、bossTick(dt)、bossSprite(tone)、foeDraw()、
//   scatter(n, vx, vy)（消失）、gather(t, n, far)（聚回來）、appear()（出現）、drawBossFx()（畫在最前面的東西）、resetBossFx()
let foe = { x: 0, vx: 0, a: 0, va: 0, hp: 1, lag: 1, hurt: 0, vis: 1, ink: 0, gone: 0 };                    // hp：剩多少血（0~1）；vis：看不看得見；ink：變成黑影的程度
let bX = 0, bY = 0, BJ = null; const BM = { x: 0, y: 0, vx: 0, vy: 0, t: 0, src: null, from: null };         // BM：遊戲中身體的小位移和飛行速度。 bX、bY：演出中離原本位置多遠
const bossPos = () => [ex + bX + foe.x + (move ? 0 : G.bx - BM.x * G.bf), gy + bY + (move ? 0 : G.by - BM.y * G.bu)];
const bossF = () => move ? 1 : G.bf, bossU = () => move ? 1 : G.bu;                                          // 面向（1＝朝左、-1＝朝右）；1＝站著、-1＝倒掛在地板底下
const foeAt = () => { const [x, y] = bossPos(); return [x, y - 78 * bossU()]; };
const drain = v => { foe.hp = Math.max(G.hpMin, foe.hp - v * G.hpK); };                                            // 扣血：G.hpK 讓一整招剛好扣掉一條，G.hpMin 是這一招最多扣到哪
function chop(p, st, dx, dy, big) {                  // 打中：人往刀的方向歪，衣服碎片跟著飛
  const [x, y] = foeAt(); stop = st * HITSTOP; jolt(BB, { 0: -clamp(dx, -8, 14) * 26, 1: dy * 12, 2: -clamp(dx * .9 + 3, -8, 14), 7: -9, 9: -14, 11: rand(-1, 1) * 14, q: big ? 2.6 : 1 });      // 被打中：整個人被推開，再自己彈回來
  foe.vx += p * .6; foe.hurt = Math.max(foe.hurt, big ? .9 : .5); drain(big ? .3 : .06); punch(dx, dy); light = Math.max(light, big ? 1.7 : .85); lp = [ex + bX + 10, gy - 60];
  for (let i = 0; i < (big ? 20 : 5); i++) add({ k: 'rock', x: x + rand(-18, 18), y: y + rand(-34, 40), vx: dx * rand(8, 34) + rand(-60, 60), vy: dy * rand(6, 20) - rand(20, big ? 300 : 150), g: 300, drag: 1.8, size: rand(1.2, big ? 5.5 : 3), life: rand(.6, 1.3), rot: rand(0, 6), vr: rand(-10, 10) });
}
function bossSample(dt) {
  const k = move && move.foe; let T, src, stiff = 1;
  if (k) { T = poseAt(k, mt + LEAD); const [x, h] = rootAt(k, mt); bX = x; bY = -h; src = k; BM.x = BM.y = 0; }
  else {
    bX += -bX * Math.min(1, dt * 9); bY += -bY * Math.min(1, dt * 9); const L = G.clip;
    if (L) { G.ct += dt; T = poseAt(L, G.ct + LEAD); const [x, h] = rootAt(L, G.ct); BM.x = x; BM.y = h; src = L; if (G.ct > L[L.length - 1][0]) { G.clip = null; G.bpose = rest(); BM.t = 0; BM.from = null; } }
    else { if (G.bpose === 'hover' || G.bpose === 'bidle') G.bpose = rest(); src = P[G.bpose]; T = toVec(src); if (BM.src !== src) { BM.src = src; BM.from = BB.v ? BB.v.map((n, i) => near(n, T[i])) : T; BM.t = 0; } BM.t += dt; if (BM.from) T = deepen(T, BM.from.map((n, i) => i > 6 && i < 12 ? n : BM.from[i]), BM.t); BM.x *= Math.exp(-9 * dt); BM.y *= Math.exp(-9 * dt); stiff = .7; }
    if (G.bpose === 'hover') { const t = clock * 2.1; T[3] += Math.sin(t) * 3; T[4] += Math.sin(t + .8) * 3; T[5] += Math.sin(t + 2) * 3; T[6] += Math.sin(t + 2.6) * 3; T[2] += Math.sin(t * .7) * .05; T[11] += Math.sin(t * .8 + 1) * .12; }      // 飄著：腿和刀慢慢擺
    if (!G.busy) T[12] += clamp(-BM.vx * bossF() * .00062, -.42, .5); T[12] += G.rot || 0;            // 飛的時候身體往前傾，往後退就往後仰
  }
  if (foe.hurt > .02) { const H = toVec(P.hurt), q = Math.min(.75, foe.hurt); T = T.map((n, i) => i > 11 ? n : lerp(n, i === 7 || i === 9 || i === 11 ? near(H[i], n) : H[i], q)); }
  foe.hurt *= Math.exp(-8 * dt); follow(BB, T, dt, src, stiff); BJ = bossJoints(toPose(BB, k ? 1 : 1.5, 1.3, k ? strain(k, mt) : G.clip ? strain(G.clip, G.ct) : 0));
}
function foeTick(dt) {
  foe.vx += (-foe.x * 170 - foe.vx * 13) * dt; foe.x = clamp(foe.x + foe.vx * dt, -20, 34); foe.lag += (foe.hp - foe.lag) * Math.min(1, dt * 2.5);
  foe.vis += ((foe.gone ? 0 : 1) - foe.vis) * Math.min(1, dt * (foe.gone ? 34 : 20)); foe.ink = Math.max(foe.gone ? 1 : 0, foe.ink - dt * 3.4);
}
