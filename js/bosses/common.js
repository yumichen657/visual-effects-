// ==================== Boss 共用：位置、被打的反應 ====================
// 做新 Boss 時，自己的 model.js 要提供：BOSS_NAME、bossTick(dt)、bossSprite(tone)、foeDraw()、
//   scatter(n, vx, vy)（消失）、gather(t, n, far)（聚回來）、appear()（出現）、drawBossFx()（畫在最前面的東西）、resetBossFx()
let foe = { x: 0, vx: 0, a: 0, va: 0, hp: 1, lag: 1, hurt: 0, vis: 1, ink: 0, gone: 0 };                    // hp：剩多少血（0~1）；vis：看不看得見；ink：變成黑影的程度
let bme = P.bidle, bX = 0, bY = 0, BJ = null;                                                                // bX、bY：演出中離原本位置多遠
const bossPos = () => [ex + bX + foe.x + (move ? 0 : G.bx), gy + bY + (move ? 0 : G.by)];
const bossF = () => move ? 1 : G.bf, bossU = () => move ? 1 : G.bu;                                          // 面向（1＝朝左、-1＝朝右）；1＝站著、-1＝倒掛在地板底下
const foeAt = () => { const [x, y] = bossPos(); return [x, y - 78 * bossU()]; };
const drain = v => { foe.hp = Math.max(G.hpMin, foe.hp - v * G.hpK); };                                            // 扣血：G.hpK 讓一整招剛好扣掉一條，G.hpMin 是這一招最多扣到哪
function chop(p, st, dx, dy, big) {                  // 打中：人往刀的方向歪，衣服碎片跟著飛
  const [x, y] = foeAt(); stop = st * HITSTOP; foe.vx += p * .6; foe.hurt = Math.max(foe.hurt, big ? .9 : .5); drain(big ? .3 : .06); punch(dx, dy); light = Math.max(light, big ? 1.7 : .85); lp = [ex + bX + 10, gy - 60];
  for (let i = 0; i < (big ? 20 : 5); i++) add({ k: 'rock', x: x + rand(-18, 18), y: y + rand(-34, 40), vx: dx * rand(8, 34) + rand(-60, 60), vy: dy * rand(6, 20) - rand(20, big ? 300 : 150), g: 300, drag: 1.8, size: rand(1.2, big ? 5.5 : 3), life: rand(.6, 1.3), rot: rand(0, 6), vr: rand(-10, 10) });
}
function bossSample(dt) {
  const mix = mixPose, k = move && move.foe;
  if (!k) { bme = mix(bme, P[G.bpose], Math.min(1, dt * G.brate)); bX += -bX * Math.min(1, dt * 9); bY += -bY * Math.min(1, dt * 9); }
  else { let i = 0; while (i < k.length - 2 && mt >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], q = clamp((mt - a[0]) / (b[0] - a[0]), 0, 1), e = b[4] ? q * q : 1 - Math.pow(1 - q, 3); bme = mix(P[a[1]], P[b[1]], e); bX = lerp(a[2] || 0, b[2] || 0, e); bY = -lerp(a[3] || 0, b[3] || 0, e); }
  bme.hip[1] += Math.sin(clock * 1.9) * .9; if (foe.hurt > .02) bme = mix(bme, P.hurt, Math.min(.9, foe.hurt)); foe.hurt *= Math.exp(-8 * dt); BJ = bossJoints(bme);
}
function foeTick(dt) {
  foe.vx += (-foe.x * 170 - foe.vx * 13) * dt; foe.x = clamp(foe.x + foe.vx * dt, -20, 34); foe.lag += (foe.hp - foe.lag) * Math.min(1, dt * 2.5);
  foe.vis += ((foe.gone ? 0 : 1) - foe.vis) * Math.min(1, dt * (foe.gone ? 34 : 20)); foe.ink = Math.max(foe.gone ? 1 : 0, foe.ink - dt * 3.4);
}
