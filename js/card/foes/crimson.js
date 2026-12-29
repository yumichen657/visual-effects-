// ==================== 緋翼劍姬：前搖沿用《月湖決鬥》的四招和丟刀 ====================
// 每一招：set 前搖（擺好就停住、會呼吸和發抖），go 出手，hit 第幾秒打中，nat 屬性（決定哪張應對牌有效）
// keys 的「前進量」對敵人來說是實際距離：負的是往玩家靠近
FOES.crimson = {
  id: 'crimson', foe: 1, name: '緋翼劍姬', pal: BLOOD, arc: 'flame', hp: 520, idle: 'bidle', blood: .8,
  hint: '每一招都從乾淨的姿勢開始。先記住刀在哪裡。',
  moves: [
    { id: 'moon', n: '月牙', nat: 'wave', dmg: [17], tell: '刀往後舉，上身後仰', set: '0 bidle; .3 moonup 6; 9 moonup 14',
      go: '0 moonup 14; .3 moonup 20; .36 cross -20; .46 crossF -26; .8 crossF -22; 1.3 bidle 0', hit: [.62], fx: '.1 spk e 0 0 16 160 -1.5; .34 arc f 20 -74 150 130 -2.6 .9 .6; .36 crescent .26; .36 spl f 20 30 420 .6; .62 wave h 0 -60 .02' },
    { id: 'rush', n: '衝刺', nat: 'dash', dmg: [24], tell: '趴低，刀拖在後面', set: '0 bidle; .24 crouch 0; .4 rushlow 8; 9 rushlow 20',
      go: '0 rushlow 20; .3 rushlow 30; .42 cross -120; .5 cross -250; .7 skid -300; 1.2 crouch -300; 1.5 bidle -300', hit: [.44], fx: '.28 spl f -10 40 460 -1; .32 arc f 60 -40 200 26 3 0 .5; .36 fire f 30 180 30 .8; .42 cut f 60 -70 380 0 6; .44 spl f 0 40 480 0; .5 dust f 0 20', path: [[.3, .5]] },
    { id: 'near', n: '近身砍', nat: 'heavy', dmg: [27], tell: '刀直直舉過頭', set: '0 bidle; .26 hover 0 6; .42 aloft 0 10; 9 aloft 0 16',
      go: '0 aloft 0 16; .2 aloft -70 30; .34 aloft -78 34; .42 strike -88 0; .52 follow -90; 1 follow -88; 1.4 bidle -60', hit: [.42], fx: '.1 spl f 0 16 260 0; .3 spk e 0 0 20 200 1.5; .4 arc f 30 -84 110 130 -2.3 1 .5; .42 cut f 60 -70 240 1.3 6; .43 wat h 10 90 80; .43 dust h 10 24; .43 pun -4 14' },
    { id: 'cut', n: '線', nat: 'zone', dmg: [11, 11], tell: '收刀入鞘，站直不動', set: '0 bidle; .3 still 0; 9 still 0',
      go: '0 still 0; .5 still 0; .55 noto -6; 1.2 noto -6; 1.6 bidle 0', hit: [.72, .92], fx: '.06 lines .5; .52 cut e 0 0 60 0 2; .56 spk g 0 0 1 10 0; .7 boom 0; .9 boom 1; .72 wave h 0 -50 .02; .7 pun 8 3; .9 pun -8 3' },
    { id: 'spear', n: '丟刀', nat: 'charge', mid: 1, dmg: [30], tell: '刀平舉在肩後，另一手指著你，背後浮出巨刀', set: '0 bidle; .3 lance 0; 9 lance 12',
      go: '0 lance 12; .3 lance 20; .38 thrust -18; .5 thrust -20; .9 thrust -16; 1.3 bidle 0', hit: [.52], fx: '.05 great .33; .36 greatgo .16; .36 spl f 20 24 360 .6; .38 cut f 90 -80 260 0 5; .52 wave h 0 -70 .02' },
    { id: 'storm', n: '滿天亂斬', nat: 'combo', dmg: [8, 8, 14], tell: '縮起來飛到半空，血翼張開', wing: 1, set: '0 bidle; .24 crouch 0; .5 curl 0 80; 9 curl 0 96',
      go: '0 curl 0 96; .3 curl 0 100; .4 burst 0 108; .6 cross -40 90; .8 rise -90 100; 1 castD -60 110; 1.2 aloft -90 120; 1.34 strike -110 0; 1.5 follow -110; 2.2 bidle -40', hit: [.7, .98, 1.36], fx: '.3 dark .2; .4 ring f 0 -60 160 1 .5; .4 spk f 0 -60 60 520 -1.5 3; .56 cut h 0 -60 420 -.5 5; .66 cut h 20 -80 460 .7 5; .72 cut h -30 -40 400 -.1 4; .82 cut h 40 -70 460 -1 5; .92 cut h 0 -90 440 .3 5; 1 cut h -20 -50 420 1.2 5; 1.08 cut h 30 -60 440 -.7 4; 1.34 arc f 40 -80 160 170 -2.4 1.1 .6; 1.36 cut h 0 -70 560 1.3 9; 1.36 wat h 0 200 130 1; 1.36 pun 0 18; 1.36 quake 10; 1.4 dark 0' },
  ],
};
Object.assign(FOES.crimson, { reel: 'reel' });
// 小招：平常一直在打的。T 第幾秒打到，mode：one 一格、two 兩格、row 一整排。melee 會衝到對方面前
FOES.crimson.small = [
  { n: '飛刃', mode: 'one', dmg: 6, T: .78, keys: '0 bidle 0; .3 coil 8; .44 coil 11; .5 cross -16; .62 crossF -18; 1 bidle 0', fx: '.48 arc f 24 -74 88 60 3 -.3 .35; .5 eshot 0 blade .28' },
  { n: '踏斬', mode: 'one', melee: 1, dmg: 8, T: .6, keys: '0 bidle 0; .22 crouch 6; .34 crouch 8; .46 dash -80 6; .54 high -88 10; .6 strike -90 0; .74 follow -90; .95 leap -40 40; 1.12 bidle 0', fx: '.36 spl f 0 14 320 -.8; .57 arc f 26 -76 96 100 -2.3 .9 .4; .6 burst 0 cut' },
  { n: '蝠列', mode: 'row', dmg: 5, T: .86, keys: '0 bidle 0; .3 castU 4; .46 castU 6; .54 castD -8; .7 castD -8; 1 bidle 0', fx: '.32 spk e 0 0 10 90 -1.5; .52 eshot 0 bats .34' },
];
