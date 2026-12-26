// ==================== 操作：左邊滑動走路，右邊上面是跳、下面是翻；鍵盤也能玩 ====================
const CAN = ['intro', 'fight', 'orb', 'stun', 'again', 'rage'];
const pressJ = () => { if (CAN.includes(G.st)) player.wantJ = .17; };
function pressF() {                                    // 平常是翻面；球亮的時候變成勾鎖
  if (G.st === 'orb') { const p = player, foot = standY() - p.h, s = [p.x, p.side < 0 ? foot + 96 : foot]; p.abs = s.slice(); p.ang = 0; p.side = 1; p.h = p.air = p.spin = p.dive = 0; p.face = 1; FOX.at = {}; G.hook = { s, from: [p.x + 12, s[1] - 60], q: 0 }; go('pull'); tip(''); }
  else if (CAN.includes(G.st)) player.wantF = .17;
}
const touch = new Map(), held = { l: 0, r: 0 };         // touch：哪根手指按著哪個鍵；held：鍵盤

// ---------- 左邊的方向鍵：按住左右滑 ----------
// 一碰到就會動：碰左半邊往左、碰右半邊往右。之後看手指離「中心」多遠；滑太遠時中心會跟著手指走，所以想回頭只要往回滑一點點
const REACH = 34, DEAD = 7, slide = { id: null, mid: 0, dir: 0 }, sideways = matchMedia('(orientation:portrait) and (max-width:820px)');
const alongX = e => sideways.matches ? e.clientY : e.clientX;      // 手機直拿時畫面轉了 90 度，左右要看 y
function slideTo(x) {
  const d = x - slide.mid; if (d > REACH) slide.mid = x - REACH; if (d < -REACH) slide.mid = x + REACH; const v = x - slide.mid;
  slide.dir = Math.abs(v) < DEAD ? slide.dir : v < 0 ? -1 : 1; $('knob').style.transform = `translateX(${clamp(v, -REACH, REACH) * 1.25}px)`; syncKeys();
}
function slideEnd() { slide.id = null; slide.dir = 0; $('knob').style.transform = ''; syncKeys(); }
const syncKeys = () => { const s = new Set(touch.values()); key.l = held.l || slide.dir < 0 ? 1 : 0; key.r = held.r || slide.dir > 0 ? 1 : 0; for (const id of ['bF', 'bJ']) $(id).classList.toggle('on', s.has(id)); $('move').classList.toggle('on', slide.id !== null); $('move').classList.toggle('l', !!key.l && !key.r); $('move').classList.toggle('r', !!key.r && !key.l); };
$('move').addEventListener('pointerdown', e => { e.preventDefault(); if (slide.id !== null) return; const b = $('move').getBoundingClientRect(); if ($('move').hasPointerCapture(e.pointerId)) $('move').releasePointerCapture(e.pointerId); slide.id = e.pointerId; slide.mid = sideways.matches ? b.top + b.height / 2 : b.left + b.width / 2; slide.dir = alongX(e) < slide.mid ? -1 : 1; slideTo(alongX(e)); });
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); touch.set(e.pointerId, b.id); if (b.id === 'bJ') pressJ(); if (b.id === 'bF') pressF(); syncKeys(); });
addEventListener('pointermove', e => { if (e.pointerId !== slide.id) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of L.length ? L : [e]) slideTo(alongX(q)); });      // 滑很快時瀏覽器會把好幾次移動合併，這裡拆開來算，回頭才不會漏掉
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === slide.id) slideEnd(); if (touch.delete(e.pointerId)) syncKeys(); });
const letGo = () => { touch.clear(); held.l = held.r = 0; slideEnd(); }; addEventListener('blur', letGo); $('app').addEventListener('contextmenu', e => e.preventDefault());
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
