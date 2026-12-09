// ---------- 시작 화면 (시작 / 환경설정) ----------
const START={balls:[],run:false,last:0};
function startCanvasFit(){ const cv=document.getElementById('startCv'), d=window.devicePixelRatio||1;
  cv.width=innerWidth*d; cv.height=innerHeight*d; return d; }
function startMakeBalls(){ const d=startCanvasFit(), cv=document.getElementById('startCv'), out=[];
  const pool=[1,2,3,4,5,2].map(g=>{ const ds=BALLS.filter(b=>b.grade===g); return ds[Math.floor(Math.random()*ds.length)]; }).filter(Boolean);
  for(const b of pool){ const r=(24+Math.random()*18)*d, a=Math.random()*Math.PI*2, v=(50+Math.random()*60)*d;
    out.push({x:r+Math.random()*(cv.width-2*r),y:r+Math.random()*(cv.height-2*r),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,col:b.color}); }
  START.balls=out; }
function startLoop(now){ if(!START.run) return;
  const cv=document.getElementById('startCv'), c=cv.getContext('2d'), dt=Math.min(0.05,(now-START.last)/1000); START.last=now;
  c.clearRect(0,0,cv.width,cv.height);
  for(const b of START.balls){ b.x+=b.vx*dt; b.y+=b.vy*dt;
    if(b.x<b.r){ b.x=b.r; b.vx=Math.abs(b.vx); } if(b.x>cv.width-b.r){ b.x=cv.width-b.r; b.vx=-Math.abs(b.vx); }
    if(b.y<b.r){ b.y=b.r; b.vy=Math.abs(b.vy); } if(b.y>cv.height-b.r){ b.y=cv.height-b.r; b.vy=-Math.abs(b.vy); }
    c.save(); c.globalAlpha=0.85; c.shadowColor=b.col; c.shadowBlur=b.r*0.8; c.fillStyle=b.col; c.beginPath(); c.arc(b.x,b.y,b.r,0,Math.PI*2); c.fill();
    c.shadowBlur=0; c.globalAlpha=0.35; c.fillStyle='#fff'; c.beginPath(); c.arc(b.x-b.r*0.3,b.y-b.r*0.35,b.r*0.35,0,Math.PI*2); c.fill(); c.restore(); }
  requestAnimationFrame(startLoop); }
function showStart(){ document.getElementById('start').style.display='flex'; startMakeBalls(); if(typeof BGM!=='undefined') BGM.play('title');
  if(!START.run){ START.run=true; START.last=performance.now(); requestAnimationFrame(startLoop); } }
function hideStart(){ document.getElementById('start').style.display='none'; START.run=false; }
function toTitle(){ hideModal(); G=null; showStart(); }   // showStart가 타이틀 음악으로 넘겨줌
document.getElementById('startBtn').onclick=()=>{ if(typeof SND!=='undefined') SND.ensure(); newGame(); };
document.getElementById('startSetBtn').onclick=()=>openSettings();
addEventListener('resize',()=>{ if(START.run) startMakeBalls(); });
