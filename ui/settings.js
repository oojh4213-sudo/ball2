// ---------- 환경설정 (테마·볼륨), localStorage 저장 ----------
const SET_KEY='ballbattle.settings.v1';
const SET_DEFAULT={theme:'a',master:80,sfx:80,bgm:50,mute:false};
const THEMES=['a','b','c','d'];
function loadSettings(){
  const s=Object.assign({},SET_DEFAULT);
  try{
    const raw=JSON.parse(localStorage.getItem(SET_KEY)||'{}')||{};
    if(THEMES.includes(raw.theme)) s.theme=raw.theme;
    for(const k of ['master','sfx','bgm']){ const v=raw[k]; if(typeof v==='number'&&isFinite(v)) s[k]=Math.max(0,Math.min(100,Math.round(v))); }
    if(typeof raw.mute==='boolean') s.mute=raw.mute;
  }catch(e){}
  return s;
}
function saveSettings(){ try{ localStorage.setItem(SET_KEY,JSON.stringify(SET)); }catch(e){} }
let SET=loadSettings();
const THEME_ARENA={a:{grid:'rgba(180,120,255,.10)',border:'#7c4dff'},b:{grid:null,border:'#2ec5ff'},c:{grid:'rgba(120,160,255,.08)',border:'#48dbfb'},d:{grid:'rgba(90,209,255,.08)',border:'#5ad1ff'}};
function applyTheme(id){ if(!THEMES.includes(id)) id='a';
  for(const t of THEMES) document.body.classList.remove('theme-'+t);
  document.body.classList.add('theme-'+id);
  ARENA=Object.assign({bg:null},THEME_ARENA[id]);
  if(typeof G!=='undefined'&&G&&G.phase==='prep'&&typeof drawPrep==='function') drawPrep(); }
applyTheme(SET.theme);
function setSetting(key,value){ SET[key]=value; saveSettings();
  if(key==='theme'&&typeof applyTheme==='function') applyTheme(value);
  if(['master','sfx','bgm','mute'].includes(key)&&typeof applyVolumes==='function') applyVolumes(); }

// ---------- 환경설정 창 ----------
const SET_EL=id=>document.getElementById(id);
const VOL_IDS={master:'volMaster',sfx:'volSfx',bgm:'volBgm'};
function applyVolumes(){ if(typeof SND!=='undefined') SND.setVolumes(SET); }
function settingsOpen(){ const el=SET_EL('settings'); return !!el&&el.style.display==='flex'; }
function syncSettingsUI(){
  document.querySelectorAll('#settings [data-theme]').forEach(b=>b.classList.toggle('on',b.dataset.theme===SET.theme));
  for(const k in VOL_IDS){ SET_EL(VOL_IDS[k]).value=SET[k]; SET_EL(VOL_IDS[k]+'V').textContent=SET[k]; }
  SET_EL('volMute').checked=SET.mute; }
function openSettings(){ syncSettingsUI(); SET_EL('settings').style.display='flex'; }
function closeSettings(){ SET_EL('settings').style.display='none'; }
document.querySelectorAll('#settings [data-theme]').forEach(b=>b.onclick=()=>{ setSetting('theme',b.dataset.theme); syncSettingsUI(); });
for(const k in VOL_IDS) SET_EL(VOL_IDS[k]).addEventListener('input',e=>{ setSetting(k,+e.target.value); SET_EL(VOL_IDS[k]+'V').textContent=SET[k]; });
SET_EL('volMute').addEventListener('change',e=>setSetting('mute',e.target.checked));
SET_EL('setClose').onclick=closeSettings;
applyVolumes();
SET_EL('settings').addEventListener('pointerdown',e=>{ if(e.target.id==='settings') closeSettings(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&settingsOpen()) closeSettings(); });
