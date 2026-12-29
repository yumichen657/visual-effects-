// ==================== 槍客（長槍）：身體壓得很低，整個人的重量都送進槍尖 ====================
HEROES.spear = {
  id: 'spear', name: '槍客', wp: '長槍', pal: PAL.wind, arc: 'wind', hp: 105, idle: 'spear_idle', guard: 'spear_guard', dodge: 'spear_dodge', hurt: 'spear_hurt', parry: 'spear_rise',
  look: { sz: 1.04, th: .92, len: 92, grip: 26, scarf: [{ n: 9, seg: 9, w: 4.2, at: 'neck' }, { n: 7, seg: 8, w: 3, at: 'neck', wind: -70 }],
    head(A, e, k) { edgePoly([[-9, -4], [-13, -15], [-5, -10], [-3, -19], [3, -10], [9, -14], [9, -4]], A.ch.pal.css, 1.2); shape([[-10.6, -4.5], [10.6, -4.5], [10.6, -.8], [-10.6, -.8]], '#0b1c26'); },
    weapon(A) { pole(-62, 72, 1.5); edgePoly([[70, -3.6], [76, -6.2], [98, 0], [76, 6.2], [70, 3.6]], ST[0]); shape([[76, 0], [98, 0], [76, 6.2]], ST[1]); edgePoly([[62, -3], [70, -4], [70, 4], [62, 3]], A.ch.pal.css, 1); for (let i = 0; i < 4; i++) line([[64, 0], [56 - i * 2, 7 + i * 3 + 2 * Math.sin(clock * 6 + i)]], 1.6, A.ch.pal.css); } },
};
poses('spear_', {
  idle:    '-4 -48 .1 22 0 -24 0 16 12 -8 16 -.22',
  coil:    '-20 -34 -.12 22 0 -40 0 -16 8 -34 4 -.04',
  thrust:  '30 -36 .62 60 0 -34 0 35 6 6 10 .02',
  thrustF: '24 -38 .5 56 0 -34 0 20 8 -6 10 .02',
  high:    '-8 -56 -.3 14 0 -24 0 -8 -34 -22 -20 -2.3',
  strike:  '20 -36 .56 50 0 -30 0 30 18 14 6 .62',
  strikeF: '22 -34 .7 50 0 -32 0 18 28 4 14 .95',
  crossW:  '-14 -40 -.1 24 0 -34 0 -24 6 8 20 2.9',
  cross:   '16 -40 .3 44 0 -28 0 34 -2 18 12 -.06',
  crossF:  '14 -42 .1 42 0 -26 0 14 -30 -8 -16 -1.6',
  low:     '-6 -26 .5 34 0 -40 0 4 28 -20 22 .16',
  rise:    '14 -50 -.14 34 0 -20 0 26 -26 8 -4 -1.1',
  vault:   '0 -44 -.5 20 -24 6 -30 20 18 4 26 1.35',
  spike:   '4 -52 .5 12 -24 -20 -14 26 26 6 8 1.3',
  stand:   '0 -57 0 8 0 -8 0 20 -6 16 16 -1.55',
  guard:   '-10 -44 -.06 20 0 -26 0 26 -4 10 10 -1.2',
  spinA:   '0 -50 .05 16 0 -18 0 30 -14 24 -8 -3.1',
  spinB:   '2 -50 .05 18 0 -18 0 30 -14 24 -8 0',
  throwC_o:'-18 -44 -.4 26 0 -34 0 -28 -22 34 -14 -.2',
  throw_o: '24 -40 .6 50 0 -34 -6 36 -4 -28 10 -.1',
  plant:   '2 -40 .3 28 0 -24 0 24 14 14 6 1.52',
  dodge:   '-14 -40 -.5 24 -6 -20 0 6 10 -14 4 -.6',
  hurt:    '-10 -48 -.4 18 0 -26 0 -10 20 -24 0 .9',
});
HEROES.spear.skills = {
  atk: [
    { n: '三連刺', c: 1, d: '刺三下，每下 4 傷害。', op: 'dmg 4*2 5',
      keys: '0 idle -.2; .12 coil -.27; .2 coil -.28; .25 thrust -.1; .33 thrustF -.12; .4 coil -.16; .45 thrust 0; .53 thrustF -.02; .64 coil -.12; .84 coil -.16; .9 thrust .14; 1.1 thrust .16; 1.34 thrustF .13; 1.6 idle .08',
      fx: '0 cam 1.3; .24 cut f 34 -78 120 0 3; .26 hit 1; .26 spl h 40 10 240 .5; .44 cut f 24 -62 130 -.05 3; .46 hit 1 6 -60; .7 dust h -20 10; .88 cut f 40 -84 230 .02 5; .9 arc f 60 -80 150 24 3.05 -.05 .4; .91 hit 2; .92 wave f 0 -80; .92 spl h 40 26 420 .6' },
    { n: '掃塵', c: 2, d: '橫掃兩圈，造成 24 傷害。敵人虛弱 6 秒。', op: 'dmg 9 15; weak 6',
      keys: '0 idle -.25; .16 crossW -.3; .3 crossW -.32; .37 cross -.08; .46 crossF -.04; .56 low 0; .7 low .02; .78 cross .04 0 s=6.28; .9 crossF .06 0 s=6.28; 1.06 stand .02 0 s=6.28; 1.5 stand .02 0 s=6.28',
      fx: '0 cam 1.22; .34 arc h 20 -62 160 50 2.9 -.2 .45; .38 hit 2; .4 dust h 60 16; .56 ring h 0 0 90; .68 arc h 10 -26 170 34 3.4 -.3 .5; .72 arc h 10 -30 176 44 -.2 -5.8 .5; .8 hit 2 6 -40; .82 dust f 20 24; .82 pun 12 4; 1.08 spk g 0 0 10 160 -1.5; 1.1 squ 2' },
    { n: '龍捲突', c: 3, d: '撐槍翻上天，帶著龍捲風砸下來。44 傷害。', op: 'dmg 8*2 28',
      keys: '0 idle -.35; .14 low -.42; .3 plant -.3; .4 vault -.2 60 r=-.5; .62 ball -.05 176 r=-3.9; .82 high .02 196 r=-6.28; 1.02 high .05 198 r=-6.28; 1.1 spike .22 14 r=-6.28; 1.2 land .2 0 r=-6.28; 1.42 low .1 0 r=-6.28; 1.62 coil -.06 0 r=-6.28; 1.86 coil -.12 0 r=-6.28; 1.93 thrust .16 0 r=-6.28; 2.3 thrust .19 0 r=-6.28; 2.6 stand .12 0 r=-6.28', dur: 3,
      fx: '.1 cam 1.2; .32 dust h 20 20; .36 spl h 0 40 420 0; .5 arc w 0 0 70 60 0 -5.6 .5; .7 arc w 0 0 84 70 0 -5.6 .5; .86 cam .98 h 60 -40; .9 ring h 0 0 60 .4; 1 arc h 0 -60 60 130 -1.2 4.6 .5; 1.1 hit 2 0 -60; 1.12 wat f 10 120 90; 1.12 dust f 0 30; 1.14 arc f 0 -50 130 60 -.2 -6 .7; 1.3 hit 1; 1.3 arc f 0 -90 110 44 -.2 -6 .6; 1.7 cam 1.34; 1.75 dust h -30 16; 1.9 cut f 60 -78 420 0 6; 1.92 arc f 70 -78 230 40 3.05 -.05 .5; 1.92 arc f 60 -78 190 74 3.3 -.5 .6; 1.94 hit 3; 1.95 spl h 60 50 620 .6' },
  ],
  def: [
    { n: '拒馬', c: 1, d: '槍尾抵地，自己獲得 14 護盾。', op: 'sh self 14',
      keys: '0 idle; .14 stand 0; .24 stand 0 6; .34 low -.04; .6 low -.05; .72 low -.03; 1.05 low -.04', fx: '.3 dust h -30 18; .32 pun 0 5; .32 squ 3; .34 ring h 10 0 80; .36 cut g 40 -10 150 .16 3; .4 dome h 78 .8; .7 spk w 0 0 14 200 -.3' },
    { n: '迴棍', c: 2, d: '轉槍成盾：自己 16 護盾，嘲諷，反擊 10。', op: 'sh self 16; thorn 10; taunt',
      keys: '0 idle; .12 guard -.02; .22 spinA 0; .3 spinB 0; .38 spinA 0; .46 spinB 0; .54 spinA .01; .62 spinB .01; .7 spinA .02; .78 spinB .02; .9 crossW 0; 1 strike .04; 1.12 strikeF .04; 1.5 strikeF .04',
      fx: '.2 arc g 0 0 74 74 0 -6 .4; .34 arc g 0 0 80 80 -3 -9 .4; .5 arc g 0 0 86 86 0 -6 .4; .66 arc g 0 0 90 90 -3 -9 .45; .5 dome h 80 1; .3 dust h 20 6; .8 dust h -10 8; .99 arc h 10 -58 120 96 -2.4 .8 .5; 1.02 dust h 60 20; 1.02 pun 6 6' },
    { n: '鎮風', c: 3, d: '頓槍三下，全隊獲得 16 護盾。', op: 'sh all 16',
      keys: '0 idle; .16 stand 0 8; .24 stand 0; .4 stand 0 12; .48 stand 0; .66 raise 0 30; .8 high 0 56; .9 plant 0; 1.15 plant 0; 1.7 stand 0', dur: 2.1,
      fx: '.24 ring h 6 0 60; .24 squ 2; .24 pun 0 3; .48 ring h 6 0 110; .48 squ 3; .48 pun 0 5; .9 ring h 10 0 260 .3 .8; .9 ring h 10 0 180 .3 .6; .9 dust h 10 40; .9 wave h 10 -10 .02; .91 dome h 150 1.1; .92 arc h 0 -70 150 60 -.2 -6.2 .9; 1.05 arc h 0 -100 120 44 -3 -9 .8; 1.2 arc h 0 -40 170 40 -.2 -6 .7; .9 squ 5' },
  ],
  sup: [
    { n: '順風', c: 1, d: '下一個出招的隊友傷害 +40%。', op: 'atk ally 40',
      keys: '0 idle; .14 stand 0; .26 spinA 0 0; .38 spinB 0 0 s=3.14; .5 spinA 0 0 s=6.28; .62 throwC_o 0 0 s=6.28; .74 cross .06 0 s=6.28; .86 cross .07 0 s=6.28; 1.3 crossF .05 0 s=6.28',
      fx: '.24 arc h 0 -120 90 30 0 -6 .5; .44 arc h 0 -110 100 34 -3 -9 .5; .72 arc h 40 -70 190 40 3.1 -.05 .7; .76 arc h 60 -84 150 24 3.1 -.05 .7; .78 buff 30; .74 dust h 20 8' },
    { n: '投槍', c: 2, d: '把槍丟出去釘住敵人：14 傷害，易傷 10 秒。', op: 'dmg 14; vul 10',
      keys: '0 idle -.2; .14 throwC_o -.3; .42 throwC_o -.34; .52 throw_o -.1; .64 throw_o -.06; .9 stand_o -.1; 1.16 reach_o -.1 30; 1.3 stand -.1; 1.7 idle -.1',
      fx: '.1 cam 1.2; .3 spk w 0 0 10 120 3; .5 aux lost 1; .5 shot arrow .1 2; .5 cut h 90 -90 200 .02 4; .5 dust h -30 14; .62 ring f 0 -76 70 1; .64 aux stuck 1; 1.1 aux stuck 0; 1.14 aux lost 0; 1.14 arc g 0 0 50 50 0 -6 .4; 1.16 spk f 0 -76 20 300 -1.2' },
    { n: '立旗', c: 3, d: '插槍為旗：全隊回復 12，氣 +2。', op: 'heal all 12; qi 2',
      keys: '0 idle; .18 stand 0 0; .34 high 0 34; .46 plant 0; .6 plant 0; .78 stand_o 0; 1.0 raise_o 0; 1.5 raise_o 0; 1.9 stand_o 0', dur: 2.3,
      fx: '.44 aux flag 1; .46 dust h 24 26; .46 pun 0 6; .46 ring h 24 0 200 .3 .7; .5 squ 4; .8 heal 60; 1.05 heal 50; 1 arc h 24 -120 130 36 -.2 -6 1; 1.3 heal 40; 1.35 arc h 24 -90 150 30 -3 -9 .9' },
  ],
};
poses('spear_', { stand_o: '0 -57 .02 8 0 -9 0 14 28 -10 28 1.5', reach_o: '4 -56 -.1 10 0 -14 -6 30 -24 -14 22 -.6', raise_o: '0 -57 -.1 12 0 -12 0 6 -37 -10 26 1.5' });
// 槍不在手上的時候（丟出去、插在地上當旗子）
{ const L = HEROES.spear.look, w0 = L.weapon; L.weapon = (A, j, e) => { if (!A.aux.lost && !A.aux.flag) w0(A, j, e); };
  L.over = (A, j) => { if (!A.aux.flag) return; const x = j.o[0] + 26, y = j.o[1]; c.save(); c.translate(x, y); c.rotate(-1.57); c.translate(56, 0); w0(A, j); c.restore(); const f = [], n = 12; for (let i = 0; i <= n; i++) f.push([x - 4 - i * 6, y - 122 + Math.sin(clock * 7 - i * .7) * i * .7]); const g = f.map(([a, b], i) => [a, b + 40 - i * 1.4]).reverse(); edgePoly([...f, ...g], A.ch.pal.css, 1.4); };
  L.reset = A => { A.aux.flag = A.aux.lost = A.aux.stuck = 0; }; }
// 普攻：會自己一直打
HEROES.spear.basic = { n: '槍風', dmg: [5], keys: '0 idle; .12 coil -.05; .2 coil -.06; .25 thrust .08; .36 thrustF .07; .64 idle 0', fx: '.24 cut w 30 0 130 0 2.6; .25 shot gust .22 1; .25 spl h 20 6 260 .6' };
