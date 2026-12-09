// UI 개편 검사 (브라우저에서 실행: UICHECK.run('접두어'))
window.UICHECK={tests:[],
  add(name,fn){ this.tests.push([name,fn]); },
  async run(prefix=''){ const out={pass:[],fail:[]};
    for(const [name,fn] of this.tests){ if(!name.startsWith(prefix)) continue;
      if(!name.startsWith('start')&&typeof G!=='undefined'&&!G) newGame();
      const has=typeof SET_KEY!=='undefined', saved=has?localStorage.getItem(SET_KEY):null, setCopy=has?JSON.stringify(SET):null;
      try{ await fn(); out.pass.push(name); }catch(e){ out.fail.push([name,String(e&&e.message||e)]); }
      finally{ if(has){ if(saved===null) localStorage.removeItem(SET_KEY); else localStorage.setItem(SET_KEY,saved); SET=JSON.parse(setCopy); } }
    }
    return out; }
};
window.eq=(a,b,m)=>{ const x=JSON.stringify(a), y=JSON.stringify(b); if(x!==y) throw new Error((m?m+': ':'')+x+' !== '+y); };
window.ok=(c,m)=>{ if(!c) throw new Error(m||'not ok'); };
window.wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---- Task 1: 설정 저장소 ----
UICHECK.add('settings: 비었으면 기본값',()=>{ localStorage.removeItem(SET_KEY); eq(loadSettings(),{theme:'a',master:80,sfx:80,bgm:50,mute:false}); });
UICHECK.add('settings: 깨진 JSON이면 기본값',()=>{ localStorage.setItem(SET_KEY,'{oops'); eq(loadSettings().theme,'a'); });
UICHECK.add('settings: 범위 밖 값 정리',()=>{ localStorage.setItem(SET_KEY,JSON.stringify({theme:'z',master:150,sfx:-5,bgm:'x'})); eq(loadSettings(),{theme:'a',master:100,sfx:0,bgm:50,mute:false}); });
UICHECK.add('settings: 저장 후 다시 읽기',()=>{ SET=loadSettings(); SET.theme='c'; SET.bgm=20; saveSettings(); const s=loadSettings(); eq([s.theme,s.bgm],['c',20]); });

// ---- Task 2: 테마 (DOM) ----
var OLD=['rgb(18, 20, 25)','rgb(27, 30, 38)','rgb(36, 40, 51)','rgb(46, 51, 64)','rgb(58, 65, 82)'];
var SEL='body,#top,.panel,button,#timerBar,#xpBar,.card,.slot,#benchRow,#shopWrap,#modal .box,.opt,#tip,#toast>div,.syn,.pl,kbd';
UICHECK.add('theme: 옛 회색이 안 남음',async()=>{ showModal('<h2>t</h2><div class="opts"><div class="opt">a</div></div>'); toast('t'); $('tip').style.display='block';
  try{ for(const th of ['a','b','c','d']){ applyTheme(th); await wait(50);
    for(const el of document.querySelectorAll(SEL)){ const cs=getComputedStyle(el);
      for(const c of [cs.backgroundColor,cs.borderTopColor]) ok(!OLD.includes(c),`${th} ${el.id||el.className} ${c}`); } } }
  finally{ hideModal(); $('tip').style.display='none'; applyTheme(SET.theme); } });
UICHECK.add('theme: body 클래스 하나만',()=>{ applyTheme('d'); ok(document.body.classList.contains('theme-d')&&!document.body.classList.contains('theme-a')); applyTheme(SET.theme); });
UICHECK.add('theme: 등급 색 공통',async()=>{ for(const th of ['a','b','c','d']){ applyTheme(th); await wait(30); const c=document.querySelector('#shopRow .card.g1, #shopRow .card.g2, #shopRow .card.g3, #shopRow .card.g4, #shopRow .card.g5'); const g=+[...c.classList].find(x=>/^g\d$/.test(x)).slice(1);
  eq(getComputedStyle(c).getPropertyValue('--gc').trim(),['','#adb5bd','#51cf66','#4dabf7','#c77dff','#ffd23f'][g],th); } applyTheme(SET.theme); });

// ---- Task 3: 캔버스 팔레트 ----
UICHECK.add('arena: 테마 따라 팔레트',()=>{ for(const th of ['a','b','c','d']){ applyTheme(th); eq(ARENA.border,THEME_ARENA[th].border,th); eq(ARENA.bg,null); ok(getComputedStyle($('cv')).backgroundImage!=='none'||getComputedStyle($('cv')).backgroundColor!=='rgb(13, 15, 20)',th); } applyTheme(SET.theme); });

// ---- Task 4: 환경설정 창 ----
UICHECK.add('setui: 버튼 교체',()=>{ ok($('setBtn')&&!$('sndBtn')); });
UICHECK.add('setui: 열어도 게임 안 멈춤',()=>{ G.modal=false; hideModal(); openSettings(); ok(getComputedStyle($('settings')).display!=='none'); ok(G.modal===false,'G.modal'); ok(!/settings/i.test(frame.toString()),'frame이 설정 창을 봄'); closeSettings(); });
UICHECK.add('setui: 테마 칩',()=>{ openSettings(); document.querySelector('#settings [data-theme=c]').click(); ok(document.body.classList.contains('theme-c')); eq(JSON.parse(localStorage.getItem(SET_KEY)).theme,'c'); closeSettings(); });
UICHECK.add('setui: 슬라이더 저장',()=>{ openSettings(); const s=$('volBgm'); s.value=30; s.dispatchEvent(new Event('input')); eq(SET.bgm,30); eq(JSON.parse(localStorage.getItem(SET_KEY)).bgm,30); closeSettings(); });
UICHECK.add('setui: Esc 닫기',()=>{ openSettings(); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); eq(getComputedStyle($('settings')).display,'none'); });

// ---- Task 5: 시작 화면 ----
UICHECK.add('start: 처음엔 시작 화면',()=>{ if(G) toTitle(); ok(G===null); ok(getComputedStyle($('start')).display!=='none'); });
UICHECK.add('start: 시작 누르면 게임',async()=>{ $('startBtn').click(); await wait(100); eq(G.round,1); eq(getComputedStyle($('start')).display,'none'); });
UICHECK.add('start: newGame 직접 호출도 닫힘',()=>{ showStart(); newGame(); eq(getComputedStyle($('start')).display,'none'); });
UICHECK.add('start: 처음 화면으로',async()=>{ gameOver(false); const b=[...document.querySelectorAll('#modalBox button')].find(x=>x.textContent.includes('처음 화면으로')); ok(b,'버튼'); b.click(); ok(G===null); document.dispatchEvent(new KeyboardEvent('keydown',{key:'d'})); applyTheme(SET.theme); await wait(300); ok(getComputedStyle($('start')).display!=='none'); newGame(); });

// ---- Task 6: 오디오 버스 + 효과음 ----
UICHECK.add('audio: 버스',()=>{ SND.ensure(); ok(SND.master&&SND.sfxBus&&SND.bgmBus); });
UICHECK.add('audio: 볼륨',()=>{ SND.ensure(); SND.setVolumes({master:80,sfx:50,bgm:100,mute:false}); eq(+SND.master.gain.value.toFixed(2),0.8); eq(+SND.sfxBus.gain.value.toFixed(2),0.4); eq(+SND.bgmBus.gain.value.toFixed(2),0.7);
  SND.setVolumes({master:80,sfx:50,bgm:100,mute:true}); eq(SND.master.gain.value,0); applyVolumes(); });
UICHECK.add('audio: 행동마다 제 소리',async()=>{ SND.ensure(); const p=me(); G.phase='prep'; G.modal=false; hideModal(); p.gold=99; SND.spy=true; SND.log=[];
  const k=p.shop.findIndex(id=>id&&canBuy(p,id)); document.querySelector(`.card[data-k="${k}"]`).click(); await wait(60);
  $('rollBtn').click(); await wait(60); $('xpBtn').click(); await wait(60);
  sellUnit(p,unitsOf(p)[0].uid); SND.spy=false; for(const k2 of ['buy','reroll','xp','sell']) ok(SND.log.includes(k2),k2+' '+SND.log); });
UICHECK.add('audio: FX_OFF 무음',()=>{ SND.ensure(); window.FX_OFF=true; SND.spy=true; SND.log=[]; sfx('boom'); window.FX_OFF=false; SND.spy=false; eq(SND.log,[]); });

// ---- Task 7: 빈 순간 효과음 ----
var spyRun=async(fn,ms)=>{ SND.ensure(); SND.spy=true; SND.log=[]; await fn(); await wait(ms||80); SND.spy=false; return SND.log; };
UICHECK.add('moment: 라운드 시작·수입',async()=>{ const l=await spyRun(()=>{ G.phase='result'; startRound(); }); ok(l.includes('roundStart')&&l.includes('coin'),l); });
UICHECK.add('moment: 카운트다운',async()=>{ hideModal(); G.modal=false; G.phase='prep'; G.timer=3.05; G.lastCount=null; const l=await spyRun(()=>{ for(let i=0;i<3;i++){ G.timer-=0.4; prepCountdown(); } }); ok(l.filter(x=>x==='count').length>=1,l); G.timer=60; });
UICHECK.add('moment: 전투 시작·결과',async()=>{ hideModal(); G.modal=false; G.phase='prep'; G.timer=99; const l=await spyRun(async()=>{ startBattle(); await wait(200); skipBattle(); },400); ok(l.includes('battleStart'),l); ok(l.includes('roundWin')||l.includes('roundLose'),l); });
UICHECK.add('moment: 카드 열고 고르기',async()=>{ G.phase='prep'; const l=await spyRun(()=>{ showModal('<div class="opts"><div class="opt">a</div></div>'); hideModal(); }); eq(l.filter(x=>x.startsWith('card')),['cardOpen','cardPick']); });
UICHECK.add('moment: 레벨 업',async()=>{ const p=me(); p.level=Math.min(p.level,MAX_LV-1); const l=await spyRun(()=>addXp(p,XP_NEED[p.level])); ok(l.includes('levelUp'),l); });
UICHECK.add('moment: 합성',async()=>{ const p=me(); const id=BALLS.find(d=>d.grade===1).id; const l=await spyRun(()=>{ for(let i=0;i<3;i++) addUnit(p,id,1); },500); ok(l.indexOf('mergeGather')>=0&&l.indexOf('mergeBurst')>l.indexOf('mergeGather'),l); });
UICHECK.add('moment: 게임 끝',async()=>{ let l=await spyRun(()=>gameOver(false)); ok(l.includes('gameOver'),l); l=await spyRun(()=>gameOver(true)); ok(l.includes('fanfare'),l); newGame(); });

// ---- Task 8: 배경음악 ----
UICHECK.add('bgm: 정비·전투 같은 곡이 끊김 없이',async()=>{ SND.ensure(); G.phase='result'; startRound(); hideModal(); G.modal=false; eq(BGM.state(),{track:'game',bpm:132}); const g=BGM.gain; startBattle(); await wait(300); eq(BGM.state(),{track:'game',bpm:132}); ok(BGM.gain===g,'전투 시작에 곡이 다시 시작됨'); skipBattle(); G.phase='result'; startRound(); hideModal(); G.modal=false; ok(BGM.gain===g,'다음 정비에 곡이 다시 시작됨'); });
UICHECK.add('bgm: 게임 끝 페이드',async()=>{ gameOver(false); await wait(1700); eq(BGM.state().track,null); newGame(); });
UICHECK.add('bgm: 볼륨 0',()=>{ SND.ensure(); SND.setVolumes({master:80,sfx:80,bgm:0,mute:false}); eq(SND.bgmBus.gain.value,0); applyVolumes(); });
UICHECK.add('bgm: 오디오 전에 불러도 안전',()=>{ const a=actx; actx=null; try{ BGM.play('game'); } finally{ actx=a; } });
UICHECK.add('start: 시작 화면에서 마우스 움직여도 오류 없음',async()=>{ toTitle(); const errs=[]; const h=e=>errs.push(e.message); window.addEventListener('error',h);
  for(const t of ['pointermove','pointerup']) document.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:300,clientY:300}));
  for(const t of ['pointerdown','pointermove']) $('cv').dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:300,clientY:300,button:0}));
  await wait(50); window.removeEventListener('error',h); newGame(); eq(errs,[]); });

// ---- Task 9: 연출 ----
var fxPrep=()=>{ hideModal(); G.modal=false; G.phase='prep'; G.timer=60; };
UICHECK.add('fx: 구매 날아감',async()=>{ fxPrep(); const p=me(); p.gold=99; const k=p.shop.findIndex(id=>id&&canBuy(p,id)); document.querySelector(`.card[data-k="${k}"]`).click(); await wait(50); ok(document.querySelector('.fx-fly'),'날아가는 볼'); await wait(700); ok(!document.querySelector('.fx-fly'),'남음'); });
UICHECK.add('fx: 리롤 뒤집힘',()=>{ fxPrep(); me().gold=99; $('rollBtn').click(); ok(document.querySelectorAll('#shopRow .card.fx-flip').length>0); });
UICHECK.add('fx: 합성',async()=>{ fxPrep(); const p=me(); const id=BALLS.find(d=>d.grade===1).id; for(let i=0;i<3;i++) addUnit(p,id,1); renderAll(); await wait(50); ok(document.querySelector('.fx-merge')); });
UICHECK.add('fx: 숫자 팝',async()=>{ fxPrep(); me().gold+=5; renderAll(); ok($('goldTxt').classList.contains('fx-up'),'up'); me().gold-=3; renderAll(); ok($('goldTxt').classList.contains('fx-down'),'down'); });
UICHECK.add('fx: 배너',()=>{ FX.banner('라운드 9','round',500); ok(document.querySelector('#banner .bn.bn-round')); });
UICHECK.add('fx: 연타 뒤 깨끗',async()=>{ fxPrep(); const p=me(); p.gold=99; const g0=p.gold; let spent=0;
  for(let i=0;i<5;i++){ const k=p.shop.findIndex(id=>id&&canBuy(p,id)); if(k<0) break; spent+=priceOf(p.shop[k],p); document.querySelector(`.card[data-k="${k}"]`).click(); }
  eq(p.gold,g0-spent); await wait(1200); eq(document.querySelectorAll('#fxLayer > *').length,0); });
UICHECK.add('fx: FX_OFF면 없음',()=>{ fxPrep(); $('banner').innerHTML=''; window.FX_OFF=true; me().gold=99; $('rollBtn').click(); FX.banner('x','round',500); window.FX_OFF=false; eq(document.querySelectorAll('.fx-flip,.bn').length,0); });

// ---- 후속: 상점 합성 표시 + 피격 연출 (2026-12-05) ----
UICHECK.add('shop: 2성·3성 완성 표시가 테마에 안 가려짐',async()=>{ const card=document.querySelector('#shopRow .card[data-k]'); ok(card,'카드');
  try{ for(const th of ['a','b','c','d']){ applyTheme(th);
    for(const [cls,col] of [['glow2','rgb(255, 212, 59)'],['glow3','rgb(255, 77, 77)']]){ for(const g of [1,5]){ card.classList.remove('glow2','glow3','g1','g2','g3','g4','g5'); card.classList.add(cls,'g'+g); await wait(20);
      const cs=getComputedStyle(card); ok(cs.boxShadow.includes(col),`${th} ${cls} g${g} 그림자 ${cs.boxShadow.slice(0,60)}`); ok(/inset/.test(cs.boxShadow)&&/ (1[0-9]{2}|[2-9][0-9]{2})px inset/.test(cs.boxShadow),`${th} ${cls} g${g} 면 전체 빛 아님 ${cs.boxShadow}`); ok(cs.animationName.includes('glowFace'),`${th} ${cls} g${g} 애니 ${cs.animationName}`); } } } }
  finally{ applyTheme(SET.theme); renderAll(); } });
UICHECK.add('hit: 맞으면 충격 상태와 이펙트',()=>{ setup([[BALLS[3]],[BALLS[8]]],[[1],[1]]); const a=balls[0], b=balls[1]; const n0=ufx.length; deal(b,30,a,{}); ok(b.hitT>0,'hitT'); ok(ufx.length>n0&&ufx[ufx.length-1].kind==='impact','impact'); });
UICHECK.add('hit: 빠른 계산 중엔 연출 없음',()=>{ setup([[BALLS[3]],[BALLS[8]]],[[1],[1]]); const a=balls[0], b=balls[1]; batching=true; const n0=ufx.length; deal(b,30,a,{}); batching=false; ok(!(b.hitT>0),'hitT'); eq(ufx.length,n0); });
UICHECK.add('hit: 지속 피해는 흔들림 없음',()=>{ setup([[BALLS[3]],[BALLS[8]]],[[1],[1]]); const a=balls[0], b=balls[1]; deal(b,5,a,{dot:true}); ok(!(b.hitT>0),'hitT'); });
var bgmLevel=async ms=>{ const an=actx.createAnalyser(); an.fftSize=2048; SND.bgmBus.connect(an); const buf=new Float32Array(2048); let rms=0,n=0; const t0=performance.now();
  while(performance.now()-t0<ms){ await wait(50); an.getFloatTimeDomainData(buf); let s=0; for(const v of buf) s+=v*v; rms+=Math.sqrt(s/buf.length); n++; } SND.bgmBus.disconnect(an); return rms/n; };
UICHECK.add('bgm: 기본 볼륨에서 들림',async()=>{ SND.ensure(); SND.setVolumes({master:80,sfx:80,bgm:50,mute:false}); BGM.stop(0); BGM.play('game'); const v=await bgmLevel(3000); applyVolumes(); ok(v>=0.015,'rms '+v.toFixed(4)); });   // 예전 안 들리던 값은 0.006
UICHECK.add('bgm: 시작 화면 음악',()=>{ SND.ensure(); toTitle(); eq(BGM.state().track,'title'); newGame(); eq(BGM.state().track,'game'); });
UICHECK.add('bgm: 게임오버 뒤 타이틀 음악',async()=>{ SND.ensure(); gameOver(false); await wait(1700); eq(BGM.state().track,null); await wait(1300); eq(BGM.state().track,'title'); newGame(); });
var toRgb=c=>{ const el=document.createElement('i'); el.style.color=c; document.body.append(el); const m=getComputedStyle(el).color.match(/[\d.]+/g).map(Number); el.remove(); return m; };
var lum=([r,g,b])=>{ const f=v=>{ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
var contrast=(a,b)=>{ const x=lum(toRgb(a)), y=lum(toRgb(b)); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
UICHECK.add('theme: 레트로·우주 가독성',async()=>{ try{ for(const [th,min,minMuted] of [['b',15,10],['c',12,7]]){ applyTheme(th); await wait(30); const v=n=>getComputedStyle(document.body).getPropertyValue(n).trim();
    ok(contrast(v('--text'),v('--panel'))>=min,`${th} 글자 대비 ${contrast(v('--text'),v('--panel')).toFixed(1)}`);
    ok(contrast(v('--muted'),v('--panel'))>=minMuted,`${th} 흐린 글자 대비 ${contrast(v('--muted'),v('--panel')).toFixed(1)}`);
    ok(!/Batang|Myeongjo|Jua/.test(v('--font-body')+v('--font-title')),`${th} 글꼴 ${v('--font-body')}`);
    const card=document.querySelector('#shopRow .card'); if(card){ const cc=getComputedStyle(card); const bg=/rgba\(.*, 0\)/.test(cc.backgroundColor)?v('--panel'):cc.backgroundColor; ok(contrast(cc.color,bg)>=min,`${th} 카드 대비 ${contrast(cc.color,bg).toFixed(1)}`); }
    const fl=getComputedStyle(document.getElementById('cv')).backgroundColor; ok(lum(toRgb(fl))<0.02,`${th} 경기장 바닥이 밝음 ${fl}`);
    const chip=document.querySelector(`#settings [data-theme=${th}]`).textContent.trim(); eq(chip,{b:'레트로 오락실',c:'우주 탐험'}[th]); }
  } finally{ applyTheme(SET.theme); } });
UICHECK.add('theme: 우주 별 배경',async()=>{ try{ applyTheme('c'); await wait(30); const st=getComputedStyle(document.body,'::before'); ok(/radial-gradient/.test(st.backgroundImage),'별 없음'); ok(st.animationName.includes('cstars'),'별이 안 흐름 '+st.animationName); eq(st.pointerEvents,'none'); applyTheme('a'); await wait(30); ok(!/radial-gradient/.test(getComputedStyle(document.body,'::before').backgroundImage),'다른 테마에 별이 남음'); } finally{ applyTheme(SET.theme); } });
