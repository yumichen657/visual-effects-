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
  moves.js                       身體的短動作：四招的前搖和出手
  body.js                        她怎麼移動，還有畫紅色東西的小工具
  attacks.js                     四招：月牙、衝刺、近身砍、線 ← 設定寫在檔案最上面
  boards.js                      簡單、普通的板子（第 1～10 條血）
  boards-hard.js                 困難的 15 條血
  boards-rage.js                 血條歸零後的暴走（簡單普通 5 個、困難 5 個）
js/game/                       流程、血條選單、按鍵、結局動畫、板子執行器、暴走（rage.js）、立繪鑒賞（gallery.js）
js/engine/                     畫面引擎：骨架、動作彈簧（motion.js）、火、水、場景、光暈
tests/bots.mjs                 自動玩過每個板子，確認躲得掉
```

## 寫一個新板子：先想玩家怎麼躲，再配攻擊

在 `boards.js`（困難是 `boards-hard.js`）找到要放的那條血，加一段。每一拍先寫玩家的動作，後面放攻擊，攻擊什麼時候出手會自動算好：

```js
{ name: '名字', steps: route({ beat: 1, warn: .7, rest: .4 },       // 一拍 1 秒、前搖 .7 秒、每一段之間多空 .4 秒
  [['跳', ['moon']],                                                 // 第一拍：跳過月牙
   ['下翻', ['line', { h: 'high' }], ['line', { h: 'low' }]],        // 第二拍：上面兩條線一起爆，翻到底下
   ['翻上', ['line', { h: 'under' }]]],                              // 第三拍：底下那條爆，翻回上面
  [['閃開', ['near']]]) },                                           // 第二段：近身砍，離開原地
```

原則：

- 同一拍可以放好幾個攻擊，但是一定要用同一個動作就全部躲得掉。看起來很難，做起來很簡單。
- 困難用 `link` 代替 `rest`：上一段最後一拍過後幾秒就接下一段，數字越小越不停。想再調難，就把 `beat` 和 `link` 改小。
- 線先畫好，碰到不會痛，之後照順序一條一條爆。
- 近身砍最多連兩刀。出招前人一定先站好，分身比她更早出現（`attacks.js` 的 `SOON`）。
- 練習模式會把這一段的動作顯示在畫面下方。

寫完跑 `node tests/bots.mjs 3 7`（3＝每個板子玩 3 次，7＝第 7 條血，寫 `rage` 就是測暴走），出現 ✗ 就代表有躲不掉的地方；「照譜會被打中」代表你寫的動作和攻擊沒對好。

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
