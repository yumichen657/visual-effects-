// ==================== 狐耳劍士（太刀） ====================
HEROES.fox = { id: 'fox', name: '狐耳劍士', wp: '太刀', pal: PAL.fire, arc: 'flame', hp: 100, art: 1, draw: j => foxDraw(j), idle: 'idle' };
Object.assign(HEROES.fox, { parry: 'rise', guard: 'guard', dodge: 'leap', hurt: 'hurt' });
// legacy：原本的五招，動作和特效完全照舊；hits 只是告訴畫面傷害數字在第幾秒跳
HEROES.fox.skills = {
  atk: [
    { n: '連斬', c: 1, d: '越打越旺的火：五下共 14 傷害。', op: 'dmg 2*4 6', legacy: '連斬', real: [2.5, [.178, .338, .458, .583, 1.36]], hits: [[.178, 1], [.338, 1], [.458, 1], [.583, 1], [1.36, 3]] },
    { n: '瞬斬', c: 2, d: '只有一刀，隔一下才斷。27 傷害，架勢 +1。', op: 'dmg 27; poise 1', legacy: '瞬斬', real: [2.1, [1.27]], hits: [[1.27, 3]] },
    { n: '裂空', c: 3, d: '把畫面切開，敵人的時間會停住。50 傷害。', op: 'dmg 4*6 26', legacy: '裂空', real: [3.95, [.85, .96, 1.03, 1.18, 1.23, 1.28, 3.07]], freeze: 1, hits: [[1.36, 1], [1.47, 1], [1.54, 1], [1.69, 1], [1.74, 1], [1.79, 2], [4.62, 3]] },
  ],
  def: [
    { n: '火圍', c: 1, d: '轉一圈，火跟著起來：自己 13 護盾，反擊 6。', op: 'sh self 13; thorn 6',
      keys: '0 idle; .12 twist -.03; .22 coil -.04; .3 cross 0 0 s=3.14; .4 crossF 0 0 s=6.28; .54 low 0 0 s=6.28; .72 riseF 0 0 s=6.28; .94 guard 0 0 s=6.28; 1.4 guard 0 0 s=6.28',
      fx: '.24 arc h 0 -40 90 34 0 -6 .7; .32 fire h -60 60 44 1; .38 fire h 60 60 44 1; .44 fire h 0 120 60 1; .34 spk h 0 -20 30 300 -1.5 1.4; .56 dome h 80 .8; .72 arc h 0 -70 70 80 1.4 -1.6 .5; .4 pun 0 4' },
    { n: '迎火架', c: 2, d: '橫刀等人來：自己 18 護盾，嘲諷，反擊 12。', op: 'sh self 18; taunt; thorn 12',
      keys: '0 idle; .14 iaiset 0; .34 iaiset 0; .42 flick .02; .56 raise 0; .76 press .02; .96 guard 0; 1.02 guard 0; 1.6 guard 0',
      fx: '.36 cut g 40 0 120 0 3; .42 spk g 30 0 20 260 -.4; .58 spk w 0 0 24 200 -1.5; .74 arc h 20 -70 90 80 -2 .6 .4; .78 fire h 40 70 40 .9; .96 dome h 84 .8; .96 spk g 10 -10 30 320 -1.5 1.3; .96 ring h 0 0 120' },
    { n: '墜星', c: 3, d: '砸起一道水牆：18 傷害，全隊 10 護盾。', op: 'dmg 18; sh all 10', legacy: '墜星', real: [3.1, [1.13]], hits: [[1.13, 3]] },
  ],
  sup: [
    { n: '狐火', c: 1, d: '三朵狐火飛向隊友：血最少的人回復 12，下一個出招的隊友 +20%。', op: 'heal low 12; atk ally 20',
      keys: '0 idle; .16 castU 0; .4 castU 0 6; .56 raise 0 10; .74 flick .02; .9 call 0; 1.4 idle 0',
      fx: '.2 spk h 24 -130 16 120 -1.5; .22 arc h 24 -126 20 20 0 -6 .4; .34 arc h -20 -130 20 20 0 -6 .4; .46 arc h 2 -150 22 22 0 -6 .4; .5 glw h 0 -130 1; .74 arc h -20 -90 130 60 -.4 -2.9 .5; .8 heal 44; .8 fire h -80 40 34 .8; 1 heal 26' },
    { n: '祓刀', c: 2, d: '收刀一聲：全隊解除不良狀態，每個人下一招 +25%。', op: 'clean all; atk all 25',
      keys: '0 idle; .12 twist 0; .2 cross .03; .3 crossF .02; .46 sheath 0; .74 noto 0; .9 noto 0; .98 noto 0; 1.2 crouch 0; 1.5 idle 0', dur: 1.8,
      fx: '.18 arc h 20 -66 120 50 3 -.2 .5; .2 spk h 40 -60 24 360 0; .94 cut g 6 -2 40 -.3 3; .94 spk g 0 0 14 200 -1.2; .94 glw g 0 0 1; .95 ring h 0 -50 150 1 .5; .95 wave h 0 -50 .02; 1 buff 40; 1 petal h 0 -60 30 240; 1.02 fire h 0 180 30 .8' },
    { n: '劍雨', c: 3, d: '鐵從天上落下：30 傷害，易傷 10 秒。', op: 'dmg 2*4 22; vul 10', legacy: '劍雨', real: [2.35, [.46, .61, .66, .79, 1.15]], hits: [[.46, 1], [.61, 1], [.66, 1], [.79, 1], [1.15, 3]] },
  ],
};
// 普攻：會自己一直打
HEROES.fox.basic = { n: '火刃', dmg: [5], keys: '0 idle; .1 twist -.03; .18 twist -.04; .24 cross .05; .34 crossF .06; .62 idle 0', fx: '.21 arc h 26 -68 84 40 3 -.2 .36; .24 shot moon .24 1; .24 spl h 20 6 240 .5' };
