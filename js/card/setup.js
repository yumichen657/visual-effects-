// ==================== 卡牌版：接上原本動作引擎需要的東西 ====================
// 引擎（js/engine）和狐耳劍士原本的五招（js/characters/fox/skills.js）完全沒有改，這裡只補上它們會用到的變數。
var G = { st: 'art', t: 0, bx: 0, by: 0, bf: 1, bu: 1, bpose: 'bidle', bsmear: 0, clip: null, ct: 0, busy: 1, rot: 0, blood: 0, moon: 0, ecl: 0, noFloor: 1, dark: 0, hpK: 0, hpMin: 0, bars: [], wing: 0 };
var player = { x: 0, vx: 0, h: 0, side: 1, ang: 0, face: 1, pose: null, abs: null };
var raging = () => false;
foe.hp = 1;

// 每個角色的顏色：main 主色、core 最亮、deep 暗部。只是個人風格，不用來分辨招式種類
const PAL = {
  fire:  { css: '#ff8a4a', main: [1, .36, .07],   core: [1, .88, .55],   deep: [.8, .04, .1] },
  wind:  { css: '#5fe0b8', main: [.2, .86, .62],  core: [.86, 1, .93],   deep: [.02, .36, .4] },
  night: { css: '#a98bff', main: [.5, .3, 1],     core: [.92, .86, 1],   deep: [.2, .05, .62] },
  earth: { css: '#f0b34a', main: [1, .62, .14],   core: [1, .93, .7],    deep: [.55, .22, .03] },
  bolt:  { css: '#ffe45c', main: [1, .84, .2],    core: [1, .99, .84],   deep: [.42, .2, .8] },
  light: { css: '#ffe9b8', main: [1, .8, .44],    core: [1, .98, .9],    deep: [.62, .36, .1] },
  ice:   { css: '#7fd0ff', main: [.24, .68, 1],   core: [.88, .98, 1],   deep: [.08, .18, .8] },
  venom: { css: '#a6e34a', main: [.52, .88, .12], core: [.94, 1, .68],   deep: [.06, .34, .1] },
  petal: { css: '#ff9ec6', main: [1, .42, .66],   core: [1, .92, .95],   deep: [.62, .06, .36] },
  blood: BLOOD,
  rust:  { css: '#ff9b52', main: [1, .46, .1],    core: [1, .86, .6],    deep: [.5, .1, .02] },
  silk:  { css: '#c9a6ff', main: [.66, .4, 1],    core: [.96, .9, 1],    deep: [.3, .02, .5] },
};

const HEROES = {}, FOES = {};                           // 每個角色、敵人各自寫在 heroes/、foes/ 裡，自己登記進來
let CUR = null, FOE = null;                             // 現在演出的是誰、敵人是誰

// ---------- 姿勢的簡寫 ----------
// '腰x 腰y 前傾 前腳x 前腳y 後腳x 後腳y 前手x 前手y 後手x 後手y 武器角度'
// 座標：腳底是 0，往前是 +x，往上是 -y。角度是弧度：0 指前方，-1.57 指天，1.57 指地
function poses(prefix, o) { for (const k in o) { const n = o[k].trim().split(/\s+/).map(Number); if (n.length !== 12) throw Error(prefix + k + ' 需要 12 個數字，現在是 ' + n.length); P[prefix + k] = { hip: [n[0], n[1]], lean: n[2], ff: [n[3], n[4]], bf: [n[5], n[6]], fh: [n[7], n[8]], bh: [n[9], n[10]], b: n[11] }; } }

// ---------- 動作時間表的簡寫 ----------
// '第幾秒 姿勢 前進量 離地多高 選項; …'　選項：r=翻滾到幾度 s=轉身到幾度 e=節奏(in/out/lin)
// 姿勢先找自己的（例如槍客的 stab），沒有再找大家共用的（rig.js 的 P）
function keysOf(str, who) {
  return str.split(';').map(s => s.trim()).filter(Boolean).map(s => {
    const [t, name, ...r] = s.split(/\s+/), id = P[who.id + '_' + name] ? who.id + '_' + name : name; if (!P[id]) throw Error(`${who.name}：沒有「${name}」這個姿勢`);
    const o = {}, n = []; for (const x of r) { if (/^r=/.test(x)) o.r = +x.slice(2); else if (/^s=/.test(x)) o.s = +x.slice(2); else if (/^e=/.test(x)) o.e = x.slice(2); else n.push(+x); }
    return [+t, id, n[0] || 0, n[1] || 0, Object.keys(o).length ? o : undefined];
  });
}
