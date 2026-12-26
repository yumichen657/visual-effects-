# 月湖決鬥

橫版 2D 打 Boss 遊戲。打開 `index.html` 就能玩（要透過網站或本機伺服器開，直接點兩下檔案會讀不到圖）。

## 檔案在哪裡

```
index.html                     唯一的頁面，也決定檔案的載入順序
css/style.css                  選單、按鍵的樣子
assets/fox、assets/crimson     主角、Boss 的圖
js/config.js                   手感、難度、幾條血 ← 想調難度先改這裡
js/characters/fox/             主角
  model.js                       圖怎麼切、哪些地方會飄
  control.js                     走路、跳、翻面、被打
  skills.js                      五個招式：連斬、劍雨、瞬斬、墜星、裂空
js/bosses/common.js            所有 Boss 共用：位置、扣血、被打的反應
js/bosses/crimson/             緋翼劍姬
  model.js                       圖怎麼切、蝙蝠
  moves.js                       身體的短動作：揮刀、施法、煞車、拔刀……
  attacks.js                     22 種攻擊積木 ← 每種的設定寫在檔案最上面
  four.js                        四招：月牙、衝刺、近身砍、線 ← 新板子都用這四招，設定寫在檔案最上面
  boards.js                      簡單、普通的板子（第 1～10 條血）
  boards-hard.js                 困難的 15 條血：好幾層攻擊疊在一起
  boards-rage.js                 血條歸零後的暴走（簡單普通 5 個、困難 5 個）
js/game/                       流程、血條選單、按鍵、結局動畫、板子執行器、暴走（rage.js）、立繪鑒賞（gallery.js）
js/engine/                     畫面引擎：骨架、動作彈簧（motion.js）、火、水、場景、光暈
tests/bots.mjs                 自動玩過每個板子，確認躲得掉
```

## 寫一個新板子

**新寫法（第 1、5、10 條和暴走）**：只用四招，一波接一波，時間會自動算好：

```js
{ name: '名字', steps: beats(.3,                                  // 每一波結束後空 .3 秒
  [['rush', { lane: 'me', warn: .6 }]],                           // 第一波：衝刺
  [['cut', { L: cols(75, 88, 6), warn: 1.1 }], ['moon', {}]],     // 第二波：線＋月牙一起（後寫的由黑色分身出）
) },
```

原則：同一波最多兩種招、每招的前搖不能省。

**舊寫法（其他條血）**：在 `boards.js`（困難是 `boards-hard.js`）找到要放的那條血，加一行：

```js
{ name: '我的板子', steps: [
  [0,   'line', {}],                         // 第 0 秒：玩家腳下出現一條紅線
  [1.5, 'wave', { size: 'm' }],              // 第 1.5 秒：一道要高跳的月牙
  ...row(3, .4, 5, 'rain', i => ({ x: 100 + i * 90 })),   // 第 3 秒起，每 .4 秒一把落劍，共 5 把
] },
```

寫完跑 `node tests/bots.mjs 3 7`（3＝每個板子玩 3 次，7＝第 7 條血，寫 `rage` 就是測暴走），出現 ✗ 就代表有躲不掉的地方。

## 改角色的動作

招式的動作是一張時間表，寫在 `skills.js` 的 `MOVES`（主角）和 `moves.js` 的 `CLIPS`（Boss）：

```js
[.17, 'strike', .4],                      // 第 .17 秒：變成 strike 姿勢，前進到 .4
[1.02, 'ball', .36, 44, { r: -2.4 }],     // 縮起來、離地 44、往後翻 2.4 弧度
```

姿勢本身寫在 `engine/rig.js` 的 `P`。想要不僵硬，每一刀都排四個姿勢：預備（`twist`、`coil`、`high`）→ 斬（`strike`、`cross`、`rise`）→ 收勢（`follow`、`crossF`、`riseF`）→ 接下一刀。
中間的加速、衝過頭再彈回來、手和刀慢半拍，都是 `engine/motion.js` 自動做的。

## 測試用網址

- `?mode=hard&bar=14`：從困難的第 14 條血開始
- `?practice=9-3&mode=hard`：練第 9 條血的第 3 個板子
- `?rage&mode=hard`：直接打困難的暴走
- `?finale`：直接看困難的結局動畫

## 加一個新 Boss

複製 `js/bosses/crimson` 改名，換掉 `model.js` 的圖和零件座標，再寫自己的 `attacks.js`、`boards.js`，最後在 `index.html` 換成新的檔案。`model.js` 要提供哪些東西寫在 `bosses/common.js` 最上面。
