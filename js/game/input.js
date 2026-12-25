// ==================== 按鍵：手指可以在左右鍵之間滑動；鍵盤也能玩 ====================
const CAN = ['intro', 'fight', 'orb', 'stun', 'again'];
const pressJ = () => { if (CAN.includes(G.st)) player.wantJ = .13; };
function pressF() {                                    // 平常是翻面；球亮的時候變成勾鎖
  if (G.st === 'orb') { const p = player, foot = standY() - p.h, s = [p.x, p.side < 0 ? foot + 96 : foot]; p.abs = s.slice(); p.ang = 0; p.side = 1; p.h = p.air = p.spin = p.dive = 0; p.face = 1; FOX.at = {}; G.hook = { s, from: [p.x + 12, s[1] - 60], q: 0 }; go('pull'); tip(''); }
  else if (CAN.includes(G.st)) player.wantF = .13;
}
const touch = new Map(), BTN = { bL: 'l', bR: 'r' }, held = { l: 0, r: 0 };
const syncKeys = () => { const s = new Set(touch.values()); key.l = held.l || s.has('bL') ? 1 : 0; key.r = held.r || s.has('bR') ? 1 : 0; for (const id of ['bL', 'bR', 'bF', 'bJ']) $(id).classList.toggle('on', s.has(id)); };
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); touch.set(e.pointerId, b.id); if (b.id === 'bJ') pressJ(); if (b.id === 'bF') pressF(); syncKeys(); });
addEventListener('pointermove', e => { const id = touch.get(e.pointerId); if (!BTN[id]) return; const b = document.elementFromPoint(e.clientX, e.clientY), t = b && b.closest && b.closest('#bL,#bR'); if (t && t.id !== id) { touch.set(e.pointerId, t.id); syncKeys(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (touch.delete(e.pointerId)) syncKeys(); });
addEventListener('blur', () => { touch.clear(); held.l = held.r = 0; syncKeys(); }); $('app').addEventListener('contextmenu', e => e.preventDefault());
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', ArrowDown: 'f', KeyS: 'f' };
addEventListener('keydown', e => { if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (G.paused) setPause(false); else setPause(true); return; } const k = KEYS[e.code]; if (!k || !$('panel').hidden) return; e.preventDefault(); if (e.repeat) return; if (k === 'j') pressJ(); else if (k === 'f') pressF(); else { held[k] = 1; syncKeys(); } });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k === 'l' || k === 'r') { held[k] = 0; syncKeys(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });                       // 切到別的 App 就自動暫停

// ---------- 選單上的按鈕 ----------
for (const m in MODES) $('m-' + m).addEventListener('click', () => startGame(m));
$('go').addEventListener('click', () => { if (panelNow === 'pause') setPause(false); else if (panelNow === 'dead') { G.tries++; startBar(); } else startGame(G.mode); });
$('home').addEventListener('click', () => { G.paused = false; toMenu(); });
const openPrac = () => { G.paused = false; if (G.st !== 'menu') toMenu(); panel('prac'); };
$('toPrac').addEventListener('click', openPrac); $('sel').addEventListener('click', openPrac); $('pBack').addEventListener('click', () => panel('menu'));
$('pGo').addEventListener('click', () => { G.mode = pick.mode; practice(pick.bar, pick.board); }); $('pEnd').addEventListener('click', watchFinale); $('pause').addEventListener('click', () => setPause(true));
const root = document.documentElement;
if (root.requestFullscreen) { $('full').hidden = false; $('full').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen(); await screen.orientation.lock('landscape'); } } catch (e) {} }); document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? '離開' : '全螢幕'; }); }
