// ==================== 主迴圈：每一格先算（update）再畫（draw…）====================
function update(dt) {
  clock += dt; gameTick(dt); if (move) mt += dt * moveRate();
  sample(dt); J = joints(me, hx + meX, gy + meY); if (move) { if (!(isM(RIFT) && on(.52, 3.03))) trailPut('fox', J.wt, J.wf, slashing(PB, move.keys, mt)); skillEvents(dt); } if (move && mt >= move.dur) move = null;
  fxTick(dt); bossIdle(dt); foeTick(dt); bossTick(dt); rageFx(dt); if (BJ && !foe.gone) trailPut('boss', bossW(BJ.tip), bossW(BJ.fh), move ? move === FINALE && slashing(BB, move.foe, mt) : !!G.clip && slashing(BB, G.clip, G.ct)); skillTick(dt); scarTick(dt); if (G.st === 'cine') foxUpdate(dt, J);
}
const view = () => { const q = S * px * cam.z; c.setTransform(q, 0, 0, q, (vw / 2 - cam.x * cam.z + sx) * S * px, (vh / 2 - cam.y * cam.z + sy) * S * px); };
function drawBase() {                                  // 由後往前：天空 → 橋 → 她 → 主角 → 攻擊
  c = base; const q = S * px, hz = (gy - cam.y) * cam.z + vh / 2 + sy, z = 1 + (cam.z - 1) * .45, W = vw * 1.7 * z, H = vh * 1.5 * z, bx0 = vw / 2 - W / 2 - (cam.x - vw / 2) * .25 + sx * .5;
  c.setTransform(q, 0, 0, q, 0, 0); c.drawImage(bgC, bx0, hz - H, W, H); drawRedMoon(bx0 + W * .53, hz - 185 * z, z);
  c.fillStyle = G.blood > .02 ? css([lerp(.04, .1, G.blood), lerp(.11, .05, G.blood), lerp(.15, .08, G.blood)]) : '#0a1c26'; c.fillRect(0, hz, vw, vh);
  view(); if (!G.noFloor) drawPillars(); if (G.dark > .02) { c.fillStyle = `rgba(3,4,9,${.84 * G.dark})`; c.fillRect(MX() - 1300, RY() - 1200, 2600, 2400); }
   c.globalAlpha = 1; const thru = !move && player.ang > .02 && player.ang < 3.12, floor = () => { if (G.noFloor) return; drawFloor(); if (G.dark > .02) { c.fillStyle = `rgba(3,4,9,${.72 * G.dark})`; c.fillRect(MX() - 1200, RY() - 2, 2400, TH + 7); for (const y of [RY(), RY() + TH]) line([[MX() - 1200, y], [MX() + 1200, y]], 1.4, `rgba(190,90,110,${.8 * G.dark})`); } };
  if (G.st === 'art') { drawArtShow(artFade()); drawBossFx(); parts2(true); return; }
  if (!thru) floor(); if (move && move.back) move.back(); drawBoardBack(); drawShades(); drawShots(); if (!move && G.wing > .03 && foe.vis > .4) { const [x, y] = bossPos(); const [wx, wy] = bossW([BJ.sh[0] - 7, BJ.sh[1] + 6]); drawWings(wx, wy, G.wing, raging() ? .78 : .6, (BJ.rot + BJ.lean * .4) * -bossF()); } bossSprite(); if (!move && !G.noFloor) drawLamps(); drawField(); drawHeld(); if (move) drawSkillHero(); else drawPlayer(); if (thru) floor(); for (const s of swords) drawSword(s); drawBoard(); drawBack(); drawBossFx(); if (move && move.front) move.front(); parts2(true);
}
function cutMoon(x, y, r, col) {                        // 結局：紅色的月亮沿著刀痕斷成兩半，慢慢滑開、消失，後面是原本的白月亮
  const k = FIN.cut, C = Math.cos(MOONCUT), Z = Math.sin(MOONCUT), e = k * k * (3 - 2 * k), al = 1 - ss(.55, 1, k);
  for (const s of [-1, 1]) {
    c.save(); c.globalAlpha = al; c.translate(x + s * C * r * .62 * e + s * Z * -r * .1 * e, y + s * Z * r * .62 * e + s * C * r * (.1 * e + .004) + r * .3 * e * e); c.rotate(MOONCUT + s * .1 * e); c.beginPath(); c.rect(-r * 1.2, s > 0 ? 0 : -r * 1.2, r * 2.4, r * 1.2); c.clip(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(90,4,20,.38)'; for (const [a, d, q] of [[-.33, -.22, .23], [.26, .13, .3], [-.13, .42, .15], [.45, -.39, .13]]) { c.beginPath(); c.arc((a * C + d * Z) * r, (d * C - a * Z) * r, q * r, 0, TAU); c.fill(); }
    c.fillStyle = `rgba(255,214,206,${.9 * (1 - e)})`; c.fillRect(-r, s > 0 ? 0 : -r * .014, r * 2, r * .014); c.restore();
  }
}
function drawRedMoon(x, y, z) {                        // 她剩的血越少，天越紅
  const b = G.blood, m = G.moon; MOONAT = [x, y]; if (b < .02 && !FIN.cut) return; c.globalCompositeOperation = 'multiply'; c.fillStyle = css([1, 1 - .5 * b, 1 - .42 * b]); c.fillRect(0, 0, vw, vh); c.globalCompositeOperation = 'source-over';
  const r = 62 * z * (1 + m * 1.1) * (1 + .42 * FIN.big), g = c.createRadialGradient(x, y, r * .7, x, y, r * 3); g.addColorStop(0, `rgba(190,20,44,${.5 * b})`); g.addColorStop(1, 'rgba(120,10,30,0)'); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); const E = G.ecl || 0; c.fillStyle = `rgba(${lerp(206 - 40 * m, 30, E)},${lerp(34 - 14 * m, 5, E)},${lerp(48 - 14 * m, 13, E)},${Math.min(1, .75 * b + m)})`; if (FIN.cut) { cutMoon(x, y, r, c.fillStyle); return; } c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  if (E > .02) {                                      // 暴走：月蝕。中間全黑，只剩一側的邊緣在燒，紅色的攻擊才看得清楚
    c.save(); const soft = (X, Y, R0, R1, a, col) => { const h = c.createRadialGradient(X, Y, R0, X, Y, R1); h.addColorStop(0, `rgba(${col},${a * E})`); h.addColorStop(.35, `rgba(${col},${a * .35 * E})`); h.addColorStop(1, `rgba(${col},0)`); c.fillStyle = h; c.beginPath(); c.arc(X, Y, R1, 0, TAU); c.arc(x, y, r * .985, 0, TAU, true); c.fill(); };      // 只畫在月亮外面
    c.globalCompositeOperation = 'lighter'; soft(x, y, r * .96, r * 1.5, .3, '205,26,52'); for (let q = 0; q < 6; q++) { const a = q * 1.05 + Math.sin(clock * .5 + q * 2) * .25, d = r * (.98 + .03 * Math.sin(clock * 1.3 + q)); soft(x + Math.cos(a) * d, y + Math.sin(a) * d, 0, r * (.3 + .16 * H1(q * 3.3) + .05 * Math.sin(clock * 2.1 + q * 1.9)), .2, '220,40,58'); }
    c.globalAlpha = E; for (const [w, col] of [[r * .042, 'rgba(214,52,68,.5)'], [r * .017, 'rgba(240,170,166,.5)']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 1.004, 0, TAU); c.arc(x + w * .8, y + w * .7, r * 1.004 - 1.05 * w, 0, TAU, true); c.fill(); } c.restore();
  }
  if (m > .02 && E < .6) { c.fillStyle = `rgba(90,4,20,${.4 * m * (1 - E / .6)})`; for (const [a, d, s] of [[-.33, -.22, .23], [.26, .13, .3], [-.13, .42, .15], [.45, -.39, .13]]) { c.beginPath(); c.arc(x + a * r, y + d * r, s * r, 0, TAU); c.fill(); } }
}
function drawFx() { c = fx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, fxC.width, fxC.height); view(); c.globalCompositeOperation = 'lighter'; scarFx(); if (!move && !G.noFloor) lampFx(); swordFx(); shadeFx(); trailFx('fox', el, .55, .9); trailFx('boss', BLOOD); boardFx(); bladeFx(); if (!move) eyeFx(); if (move && move.fx) move.fx(); parts2(false); c.globalCompositeOperation = 'source-over'; }
const maskC = mk(), mcx = maskC.getContext('2d');       // 角色的輪廓：讓身後的火被她擋住
function drawMask() { const w = baseC.width >> 1, h = baseC.height >> 1; if (maskC.width !== w || maskC.height !== h) { maskC.width = w; maskC.height = h; } mcx.setTransform(1, 0, 0, 1, 0, 0); mcx.fillStyle = '#000'; mcx.fillRect(0, 0, w, h); const q = S * px * cam.z * .5; c = mcx; c.setTransform(q, 0, 0, q, (vw / 2 - cam.x * cam.z + sx) * S * px * .5, (vh / 2 - cam.y * cam.z + sy) * S * px * .5); if (G.st === 'art') { c = fx; return; } bossSprite('#00ff00'); for (const s of swords) drawSword(s, '#00ff00'); if (move) { if (!move.hide || !move.hide()) sprite(() => hero(J), hx + meX, gy + meY, 0, 0, 1, '#ff0000'); } else drawPlayer('#ff0000'); c = fx; }

let last = 0, lag = 0, dirty = 1, lastSide = 1;
function frame(now) {
  requestAnimationFrame(frame); if (!last) last = now; const raw = (now - last) / 1000, real = Math.min(raw, .04); last = now;
  if (G.paused && !dirty) return; dirty = 0;
  lag = raw > .027 && raw < .2 ? lag + 1 : Math.max(0, lag - 1); if (lag > 45 && quality > 1) { quality = quality > 1.5 ? 1.5 : 1; lag = 0; resize(); }      // 太慢就自動降低解析度
  if (!G.paused) { if (stop > 0) stop -= real; else { const d = real * timeScale(); update(d / 2); update(d / 2); } }
  const dec = r => Math.exp(-r * real); shake = shake < .15 ? 0 : shake * dec(6); flash *= dec(9); ca *= dec(5); sx = rand(-shake, shake) + kick[0]; sy = rand(-shake, shake) * .7 + kick[1]; kick = [kick[0] * -.55, kick[1] * -.55]; if (Math.abs(kick[0]) + Math.abs(kick[1]) < .4) kick = [0, 0];
  const t = move ? skillCam() : gameCam(), e = 1 - Math.exp(-(isM(ULT) && mt < .3 ? 14 : 7) * real); cam.x += (t[0] - cam.x) * e; cam.y += (t[1] - cam.y) * e; cam.z += (t[2] - cam.z) * e;
  if (player.side !== lastSide) { lastSide = player.side; buttons(); }
  drawBase(); drawMask(); drawFx(); drawGl(); drawUi();
}
if (!gl) $('msg').hidden = false; else {
  document.documentElement.style.setProperty('--el', el.css); initGl(); glc.addEventListener('webglcontextlost', e => e.preventDefault()); glc.addEventListener('webglcontextrestored', () => { tgt = []; initGl(); resize(); });
  resize(); toMenu(); { const t = gameCam(); snapCam(...t); } update(.001); new ResizeObserver(() => { resize(); dirty = 1; }).observe(stage);
  // 測試用網址：?mode=hard&bar=14 從困難第 14 條開始；?practice=9-3 練第 9 條的第 3 個板子；?rage 直接打暴走；?storm 直接打滿天亂斬；?finale 直接看結局
  const U = new URLSearchParams(location.search), m = MODES[U.get('mode')] ? U.get('mode') : 'hard'; if (U.has('finale')) watchFinale(); else if (U.has('rage') || U.has('storm')) { startGame(m, MODES[m].bars.length - 1); G.storm = U.has('storm') ? 1 : 0; startRage(1); } else if (U.get('practice')) { const [a, b] = U.get('practice').split('-').map(Number); G.mode = m; if (boardsOf(m)[a - 1]) practice(a, clamp(b || 1, 1, boardsOf(m)[a - 1].boards.length)); } else if (U.get('bar')) startGame(m, clamp(+U.get('bar') || 1, 1, MODES[m].bars.length) - 1);
  requestAnimationFrame(frame);
}
