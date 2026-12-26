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
  attacks.js                     19 種攻擊積木 ← 每種的設定寫在檔案最上面
  boards.js                      第 1～10 條血的板子（簡單、普通，以及困難的前 5 條）
  boards-hard.js                 困難第 6～15 條的板子：好幾層攻擊疊在一起
js/game/                       流程、血條選單、按鍵、結局動畫、板子執行器
js/engine/                     畫面引擎：骨架、火、水、場景、光暈
tests/bots.mjs                 自動玩過每個板子，確認躲得掉
```

## 寫一個新板子

在 `boards.js`（困難第 6 條以後是 `boards-hard.js`）找到要放的那條血，加一行：

```js
{ name: '我的板子', steps: [
  [0,   'line', {}],                         // 第 0 秒：玩家腳下出現一條紅線
  [1.5, 'wave', { size: 'm' }],              // 第 1.5 秒：一道要高跳的月牙
  ...row(3, .4, 5, 'rain', i => ({ x: 100 + i * 90 })),   // 第 3 秒起，每 .4 秒一把落劍，共 5 把
] },
```

寫完跑 `node tests/bots.mjs 3 7`（3＝每個板子玩 3 次，7＝第 7 條血），出現 ✗ 就代表有躲不掉的地方。

## 測試用網址

- `?mode=hard&bar=14`：從困難的第 14 條血開始
- `?practice=9-3&mode=hard`：練第 9 條血的第 3 個板子
- `?finale`：直接看困難的結局動畫

## 加一個新 Boss

複製 `js/bosses/crimson` 改名，換掉 `model.js` 的圖和零件座標，再寫自己的 `attacks.js`、`boards.js`，最後在 `index.html` 換成新的檔案。`model.js` 要提供哪些東西寫在 `bosses/common.js` 最上面。
