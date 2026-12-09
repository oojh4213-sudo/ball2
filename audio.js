// ---------- 오디오: 버스(전체·효과음·배경음) + 합성 효과음 세트 ----------
const SND={master:null,sfxBus:null,bgmBus:null,tone:null,comp:null,vol:null,spy:false,log:[],
  ensure(){
    if(!actx){ try{ actx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; } }
    if(!this.master){
      this.master=actx.createGain(); this.master.connect(actx.destination);
      this.comp=actx.createDynamicsCompressor(); this.comp.threshold.value=-18; this.comp.ratio.value=4; this.comp.connect(this.master);
      this.tone=actx.createBiquadFilter(); this.tone.type='lowpass'; this.tone.frequency.value=6000; this.tone.connect(this.comp);
      this.sfxBus=actx.createGain(); this.sfxBus.connect(this.tone);
      this.bgmBus=actx.createGain(); this.bgmBus.connect(this.master);
      this.setVolumes(this.vol||(typeof SET!=='undefined'?SET:{master:80,sfx:80,bgm:50,mute:false}));
      if(typeof BGM!=='undefined') BGM.onReady();
    }
    if(actx.state==='suspended') actx.resume();
  },
  setVolumes(s){ this.vol={master:s.master,sfx:s.sfx,bgm:s.bgm,mute:!!s.mute}; if(!this.master) return;
    this.master.gain.value=s.mute?0:s.master/100; this.sfxBus.gain.value=0.8*s.sfx/100; this.bgmBus.gain.value=0.7*s.bgm/100; }
};

// 소리 조각: 모두 sfxBus로
function sfxKit(now){ const out=SND.sfxBus;
  const osc=(type,f1,f2,dur,vol,at)=>{ const t0=now+(at||0), o=actx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f1,t0); o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
    const g=actx.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+0.005); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0+dur+0.02); };
  const noise=(dur,vol,freq,type,at,f2)=>{ const t0=now+(at||0), n=actx.createBufferSource(), buf=actx.createBuffer(1,Math.max(1,Math.floor(actx.sampleRate*dur)),actx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); n.buffer=buf; const f=actx.createBiquadFilter(); f.type=type||'lowpass'; f.frequency.setValueAtTime(freq,t0); if(f2) f.frequency.exponentialRampToValueAtTime(f2,t0+dur);
    const g=actx.createGain(); g.gain.value=vol; n.connect(f); f.connect(g); g.connect(out); n.start(t0); };
  const note=(type,f,at,dur,vol)=>{ const t0=now+at, o=actx.createOscillator(); o.type=type; o.frequency.value=f; const g=actx.createGain();
    g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0+dur+0.02); };
  return {osc,noise,note}; }

const SFX_SET={
  // 전투 (기존 23종, 출력만 sfxBus)
  hit:k=>{k.noise(0.12,0.5,1400); k.osc('sine',180,60,0.12,0.4);}, bighit:k=>{k.noise(0.25,0.7,900); k.osc('sine',120,40,0.3,0.6);},
  parry:k=>{k.osc('square',1800,1500,0.18,0.08); k.osc('triangle',2600,2300,0.25,0.1);}, shoot:k=>k.osc('triangle',900,300,0.08,0.12),
  snipe:k=>{k.noise(0.18,0.6,2500,'highpass'); k.osc('square',700,80,0.2,0.15);}, block:k=>k.osc('square',1400,900,0.08,0.07),
  skill:k=>k.osc('sawtooth',200,900,0.3,0.08), dash:k=>k.noise(0.3,0.35,3000), fire:k=>k.noise(0.25,0.35,1800,'bandpass'),
  place:k=>{k.osc('square',500,500,0.05,0.08); k.osc('square',800,800,0.05,0.06,0.03);}, boom:k=>{k.noise(0.6,0.9,500); k.osc('sine',90,30,0.6,0.7);},
  tick:k=>k.osc('sine',220,180,0.06,0.06), heal:k=>{k.osc('sine',660,990,0.25,0.12); k.osc('sine',990,1320,0.3,0.08);},
  zap:k=>k.osc('sawtooth',1200,300,0.25,0.07), warp:k=>{k.osc('sine',300,1600,0.2,0.12); k.osc('sine',1600,300,0.25,0.08);},
  charm:k=>{k.osc('triangle',500,700,0.4,0.1); k.osc('triangle',750,1050,0.4,0.06);}, void:k=>{k.osc('sine',160,40,0.8,0.4); k.noise(0.6,0.25,300);},
  splat:k=>{k.noise(0.2,0.5,700); k.osc('sine',300,120,0.15,0.2);}, bat:k=>{k.osc('square',300,900,0.06,0.2); k.noise(0.15,0.6,2500,'highpass');},
  wall:k=>{k.noise(0.15,0.6,400); k.osc('sine',100,40,0.2,0.4);}, shield:k=>k.osc('triangle',1500,2200,0.2,0.1),
  kill:k=>{k.osc('sine',300,50,0.5,0.6); k.noise(0.4,0.5,600);},
  win:k=>[523,659,784,1046].forEach((f,i)=>k.note('triangle',f,i*0.1,0.4,0.15)),
  // 상점·정비
  buy:k=>{k.osc('sine',600,1100,0.08,0.22); k.osc('square',1800,1800,0.025,0.04,0.06);},
  sell:k=>{k.osc('sine',1300,900,0.12,0.16); k.osc('sine',1300,900,0.12,0.12,0.06);},
  reroll:k=>k.noise(0.18,0.45,800,'bandpass',0,2400),
  xp:k=>k.osc('triangle',400,900,0.15,0.18),
  // 라운드 흐름
  roundStart:k=>{k.note('triangle',659,0,0.25,0.16); k.note('triangle',880,0.12,0.3,0.16);},
  coin:k=>{k.note('sine',988,0,0.08,0.14); k.note('sine',1319,0.07,0.16,0.14);},
  count:k=>k.osc('sine',880,880,0.05,0.12), countLast:k=>k.osc('sine',1320,1320,0.08,0.14),
  battleStart:k=>{k.noise(0.2,0.6,300); k.osc('sine',120,50,0.25,0.5); k.osc('sawtooth',220,660,0.4,0.1);},
  roundWin:k=>[523,659,784].forEach((f,i)=>k.note('triangle',f,i*0.08,0.35,0.16)),
  roundLose:k=>{k.note('triangle',330,0,0.25,0.16); k.note('triangle',262,0.2,0.45,0.15); k.note('triangle',265,0.2,0.45,0.08);},
  lifeLoss:k=>{k.osc('sine',140,50,0.25,0.55); k.noise(0.2,0.4,400);},
  levelUp:k=>[523,659,784,1047].forEach((f,i)=>k.note('square',f,i*0.07,0.3,0.07)),
  cardOpen:k=>{k.noise(0.25,0.3,2000,'highpass',0,6000); k.note('sine',1568,0.1,0.4,0.08);},
  cardPick:k=>{k.note('triangle',784,0,0.15,0.15); k.note('triangle',1047,0.08,0.3,0.15);},
  mergeGather:k=>{k.osc('sawtooth',200,800,0.35,0.08); k.noise(0.35,0.2,1000,'bandpass',0,4000);},
  mergeBurst:k=>{k.noise(0.3,0.4,3000,'highpass'); [1047,1319,1568].forEach(f=>k.note('triangle',f,0,0.5,0.08));},
  gameOver:k=>{[[440,0,0.5],[349,0.4,0.5],[294,0.8,0.6],[220,1.2,1.0]].forEach(([f,a,d])=>k.note('triangle',f,a,d,0.16)); k.osc('sine',80,40,2.2,0.3);},
  fanfare:k=>{[523,659,784,1047].forEach((f,i)=>k.note('square',f,i*0.12,0.25,0.08)); [523,659,784,1047].forEach(f=>k.note('triangle',f,0.55,1.3,0.09));},
};
function SFX_PLAY(kind,now){
  if(window.FX_OFF||!SND.sfxBus) return;
  if(SND.spy) SND.log.push(kind);
  (SFX_SET[kind]||SFX_SET.hit)(sfxKit(now));
}

// ---------- 배경음악: 코드 합성 (A단조, Am–F–C–G 4마디 반복, 한 마디 16칸) ----------
const BGM_CHORDS=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];
const mtof=m=>440*Math.pow(2,(m-69)/12);
let BGM_NOISE=null;
function bgmVoice(out,type,freq,t,dur,vol,lp){ const o=actx.createOscillator(); o.type=type; o.frequency.value=freq; const g=actx.createGain();
  const a=Math.min(0.02,dur*0.3); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+a); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  if(lp){ const f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=lp; o.connect(f); f.connect(g); } else o.connect(g);
  g.connect(out); o.start(t); o.stop(t+dur+0.02); }
function bgmPad(out,freq,t,dur,vol){ const o=actx.createOscillator(); o.type='triangle'; o.frequency.value=freq; const g=actx.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+dur*0.3); g.gain.linearRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.02); }
function bgmNoise(out,t,dur,vol,type,freq){ if(!BGM_NOISE){ BGM_NOISE=actx.createBuffer(1,actx.sampleRate*0.3,actx.sampleRate); const d=BGM_NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  const n=actx.createBufferSource(); n.buffer=BGM_NOISE; const f=actx.createBiquadFilter(); f.type=type; f.frequency.value=freq; const g=actx.createGain();
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t+dur+0.02); }
function bgmKick(out,t,vol=0.5){ const o=actx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(45,t+0.18);
  const g=actx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.22); }
// 멜로디: [칸, 음(MIDI), 길이(칸)] — 4마디(64칸) 한 바퀴
const BGM_MEL={
  title:[[0,76,6],[6,74,2],[8,72,4],[12,71,4],[16,69,8],[24,72,4],[28,77,4],[32,76,6],[38,79,2],[40,76,4],[44,74,4],[48,74,8],[56,71,4],[60,67,4]],
  gameA:[[0,76,2],[2,76,2],[4,74,2],[6,72,2],[8,74,4],[12,76,4],[16,77,2],[18,76,2],[20,74,2],[22,72,2],[24,69,6],[30,72,2],[32,79,2],[34,79,2],[36,77,2],[38,76,2],[40,72,4],[44,76,4],[48,74,4],[52,71,4],[56,74,2],[58,76,2],[60,79,4]],
  gameB:[[0,81,3],[3,79,3],[6,76,2],[8,79,2],[10,76,2],[12,74,2],[14,72,2],[16,77,3],[19,76,3],[22,72,2],[24,69,4],[28,72,2],[30,74,2],[32,76,3],[35,79,3],[38,84,2],[40,83,2],[42,79,2],[44,76,4],[48,79,3],[51,74,3],[54,71,2],[56,74,4],[60,71,2],[62,74,2]],
};
function bgmMel(name,i,t,sp,out,type,vol,lp,legato=0.9){ for(const [s,m,d] of BGM_MEL[name]) if(s===i) bgmVoice(out,type,mtof(m),t,sp*d*legato,vol,lp); }
const BGM_TRACKS={
  title:{bpm:84, step(i,t,sp,out,loop){ const s=i%16, ch=BGM_CHORDS[Math.floor(i/16)%4];
    if(s===0) for(const m of ch) bgmPad(out,mtof(m),t,sp*16,0.08);
    if(s===0||s===10) bgmVoice(out,'sine',mtof(ch[0]-12),t,sp*(s?6:10),0.2);
    if(s%2===0) bgmVoice(out,'sine',mtof(ch[[0,1,2,1][(s/2)%4]]+24),t,sp*3,0.035);
    if(loop>0) bgmMel('title',i,t,sp,out,'triangle',0.11,2200,1.1); }},
  // 게임 중 한 곡: 정비·전투 내내 끊기지 않음. 4바퀴 단위로 멜로디 A → B → A → 쉼(리듬만)
  game:{bpm:132, step(i,t,sp,out,loop){ const s=i%16, ch=BGM_CHORDS[Math.floor(i/16)%4], part=loop%4;
    if(s===0) for(const m of ch) bgmVoice(out,'sawtooth',mtof(m),t,sp*4,0.09,1800);
    if(s%2===0) bgmVoice(out,'sawtooth',mtof(ch[0]-12),t,sp*1.6,0.28,900);
    bgmVoice(out,'square',mtof([ch[0],ch[1],ch[2],ch[1]][s%4]+12),t,sp*0.9,0.045,3000);
    if(s%4===0) bgmKick(out,t,0.6);
    if(s===4||s===12) bgmNoise(out,t,0.14,0.35,'bandpass',1800);
    if(s%2===1) bgmNoise(out,t,0.03,0.06,'highpass',8000);
    if(part===0||part===2) bgmMel('gameA',i,t,sp,out,'square',0.1,2400,0.85);
    else if(part===1) bgmMel('gameB',i,t,sp,out,'square',0.1,2600,0.85); }},
};
const BGM={want:null,cur:null,gain:null,timer:null,step:0,loop:0,nextT:0,
  state(){ return {track:this.cur,bpm:this.cur?BGM_TRACKS[this.cur].bpm:0}; },
  play(track){ if(window.FX_OFF) return; this.want=track; if(!actx||!SND.bgmBus||this.cur===track) return; this._start(track); },
  onReady(){ if(this.want&&this.cur!==this.want) this._start(this.want); },
  _fadeOut(g,sec){ if(!g) return; const t=actx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value,t); g.gain.linearRampToValueAtTime(0,t+sec); setTimeout(()=>g.disconnect(),sec*1000+200); },
  _start(track){ this._fadeOut(this.gain,0.6);
    const g=actx.createGain(), t=actx.currentTime; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(1,t+0.6); g.connect(SND.bgmBus);
    this.gain=g; this.cur=track; this.step=0; this.loop=0; this.nextT=t+0.05;
    if(!this.timer) this.timer=setInterval(()=>this._tick(),25); },
  stop(fade){ this.want=null; if(!this.cur) return; if(actx) this._fadeOut(this.gain,fade||0.3); this.gain=null; this.cur=null; clearInterval(this.timer); this.timer=null; },
  _tick(){ if(!this.cur||!actx) return; const tr=BGM_TRACKS[this.cur], sp=60/tr.bpm/4, now=actx.currentTime;
    if(this.nextT<now-0.2) this.nextT=now+0.02;   // 탭이 잠깐 멈췄다 돌아오면 밀린 음을 한꺼번에 내지 않음
    while(this.nextT<now+0.12){ tr.step(this.step,this.nextT,sp,this.gain,this.loop); this.step=(this.step+1)%64; if(!this.step) this.loop++; this.nextT+=sp; } }
};
