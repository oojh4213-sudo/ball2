// ---------- 연출 (모든 테마 공통, 색은 테마 변수) ----------
// FX_OFF(자동 테스트)나 batching(빠른 계산) 중엔 아무것도 안 만듦. 만든 DOM은 setTimeout으로 스스로 지움.
const FX={last:null,bTok:0,
  off(){ return !!window.FX_OFF||batching; },
  add(cls,x,y,ms){ const el=document.createElement('div'); el.className=cls; el.style.left=x+'px'; el.style.top=y+'px';
    document.getElementById('fxLayer').appendChild(el); setTimeout(()=>el.remove(),ms); return el; },
  unitRect(uid){ const el=document.querySelector(`.unit[data-uid="${uid}"]`); if(el) return el.getBoundingClientRect();
    const u=me().board.find(x=>x.uid===uid); if(!u||!u.pos) return null; const r=document.getElementById('cv').getBoundingClientRect();
    const x=r.left+u.pos.x/W*r.width, y=r.top+u.pos.y/H*r.height; return {left:x-14,top:y-14,width:28,height:28}; },
  fly(from,uid,color){ if(this.off()||!from) return; const to=this.unitRect(uid); if(!to) return;
    const x0=from.left+from.width/2, y0=from.top+from.height/2, dx=to.left+to.width/2-x0, dy=to.top+to.height/2-y0;
    const el=this.add('fx-fly',x0,y0,450); el.style.background=color; el.style.boxShadow=`0 0 14px ${color}`;
    el.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${dx*0.5}px),calc(-50% + ${dy*0.5-80}px)) scale(1.25)`},
      {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`,opacity:0.3}],{duration:350,easing:'ease-in-out',fill:'forwards'}); },
  flipShop(){ if(this.off()) return; document.querySelectorAll('#shopRow .card').forEach((c,i)=>{ c.style.animationDelay=(i*40)+'ms'; c.classList.add('fx-flip'); }); },
  merge(uid){ if(this.off()) return; const r=this.unitRect(uid); if(!r) return; const x=r.left+r.width/2, y=r.top+r.height/2;
    const u=unitsOf(me()).find(v=>v.uid===uid), col=u?BY[u.id].color:'#fff';
    [[-70,-30],[70,-30],[0,70]].forEach(([ox,oy])=>{ const b=this.add('fx-merge fx-mball',x,y,800); b.style.background=col; b.style.boxShadow=`0 0 10px ${col}`;
      b.animate([{transform:`translate(calc(-50% + ${ox}px),calc(-50% + ${oy}px))`,opacity:0.2},{transform:'translate(-50%,-50%)',opacity:1,offset:0.4},{transform:'translate(-50%,-50%) scale(.2)',opacity:0}],{duration:520,easing:'ease-in',fill:'forwards'}); });
    const ring=this.add('fx-merge fx-ring',x,y,900);
    ring.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:'translate(-50%,-50%) scale(.3)',opacity:1,offset:0.35},{transform:'translate(-50%,-50%) scale(4)',opacity:0}],{duration:800,easing:'ease-out',fill:'forwards'});
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, s=this.add('fx-merge fx-star',x,y,900); s.textContent='★';
      s.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:0.4},
        {transform:`translate(calc(-50% + ${Math.cos(a)*60}px),calc(-50% + ${Math.sin(a)*60}px)) scale(.6)`,opacity:0}],{duration:800,easing:'ease-out',fill:'forwards'}); } },
  banner(html,kind,ms){ if(this.off()) return; const b=document.getElementById('banner'), tok=++this.bTok;
    b.innerHTML=`<div class="bn bn-${kind}">${html}</div>`; if(ms>0) setTimeout(()=>{ if(this.bTok===tok) b.innerHTML=''; },ms); },
  numbers(v){ const prev=this.last; this.last=v; if(!prev||this.off()) return;
    for(const [k,id] of [['life','lifeTxt'],['gold','goldTxt'],['level','lvTxt']]){ if(v[k]===prev[k]) continue;
      const el=document.getElementById(id); el.classList.remove('fx-up','fx-down'); void el.offsetWidth; el.classList.add(v[k]>prev[k]?'fx-up':'fx-down'); } }
};
