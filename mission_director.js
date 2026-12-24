/* PROJECT ZERO — TACTICAL MISSION HUD
   Adds a live objective tracker without replacing the core game loop. */
(() => {
'use strict';
if (window.__PZ_MISSION_HUD__) return;
window.__PZ_MISSION_HUD__ = true;

const style = document.createElement('style');
style.id = 'pz-mission-hud-style';
style.textContent = `
#pz-mission{
 position:fixed;z-index:3;left:18px;top:104px;width:min(310px,calc(100vw - 36px));
 padding:13px 15px 12px;border:1px solid rgba(74,211,244,.42);
 background:linear-gradient(115deg,rgba(3,12,20,.94),rgba(5,19,29,.72));
 box-shadow:0 8px 30px rgba(0,0,0,.35),inset 0 0 22px rgba(0,184,224,.055);
 color:#e8f8ff;pointer-events:none;backdrop-filter:blur(8px);
 opacity:0;transform:translateX(-8px);transition:opacity .22s,transform .22s;
}
#pz-mission.visible{opacity:1;transform:translateX(0)}
#pz-mission .pz-m-eyebrow{font:900 9px/1.4 'Segoe UI',sans-serif;letter-spacing:2.5px;color:#56dafa}
#pz-mission .pz-m-floor{margin-top:3px;font:800 16px/1.35 'Segoe UI','Malgun Gothic',sans-serif;letter-spacing:.7px}
#pz-mission .pz-m-objective{margin-top:9px;font:700 12px/1.6 'Segoe UI','Malgun Gothic',sans-serif;color:#fff}
#pz-mission .pz-m-detail{margin-top:3px;font:10px/1.5 'Segoe UI','Malgun Gothic',sans-serif;color:#91aab8}
#pz-mission .pz-m-rule{height:1px;margin:9px 0;background:linear-gradient(90deg,rgba(70,215,245,.55),transparent)}
#pz-mission .pz-m-side{font:10px/1.5 'Segoe UI','Malgun Gothic',sans-serif;color:#e7d58c}
#pz-mission .pz-m-dot{display:inline-block;width:6px;height:6px;margin-right:7px;border-radius:50%;background:#46e5b1;box-shadow:0 0 9px #46e5b1}
@media(max-width:640px){
 #pz-mission{top:88px;left:10px;width:min(255px,calc(100vw - 20px));padding:10px 12px}
 #pz-mission .pz-m-floor{font-size:14px}
}
@media(prefers-reduced-motion:reduce){#pz-mission{transition:none}}
`;
document.head.appendChild(style);

function ensure(){
 let el=document.getElementById('pz-mission');
 if(el)return el;
 el=document.createElement('section');
 el.id='pz-mission';
 el.setAttribute('aria-live','polite');
 el.innerHTML='<div class="pz-m-eyebrow">MISSION CONTROL / LIVE</div><div class="pz-m-floor" id="pz-m-floor"></div><div class="pz-m-rule"></div><div class="pz-m-objective" id="pz-m-objective"></div><div class="pz-m-detail" id="pz-m-detail"></div><div class="pz-m-rule" id="pz-m-side-rule" style="display:none"></div><div class="pz-m-side" id="pz-m-side" style="display:none"></div>';
 document.body.appendChild(el);
 return el;
}
let tick=0,lastKey='';
function render(){
 const el=ensure();
 if(typeof G==='undefined'||typeof P==='undefined'||typeof W==='undefined')return;
 const active=G.state==='play'||G.state==='paused';
 el.classList.toggle('visible',active);
 if(!active)return;
 const floorName=(typeof FL!=='undefined'&&FL[P.floor-1])?FL[P.floor-1][0]:'UNKNOWN SECTOR';
 const bossId=W.bossId;
 let objective='',detail='',key='';
 if(bossId&&!W.bossDone){
  if(W.boss&&!W.boss.dead){
   objective='최우선 목표: 보스 무력화';
   detail=(W.boss.name||bossId)+' · 생명체 위협 감지';
   key='boss-live-'+bossId;
  }else{
   objective='격리 구역으로 진입';
   detail='보스 조우가 예상됩니다. 장비와 에너지를 확인하세요.';
   key='boss-await-'+bossId;
  }
 }else if(W.exit){
  objective='출구로 이동';
  detail='구역 확보 완료 · 북쪽 출구가 개방되었습니다.';
  key='exit-'+P.floor;
 }else{
  const count=Array.isArray(W.enemies)?W.enemies.length:0;
  objective='구역 내 위협 제거';
  detail=count>0?'잔여 위협 '+count+'개체':'주변을 수색하고 출구 개방을 기다리세요.';
  key='clear-'+P.floor+'-'+count;
 }
 const floor=document.getElementById('pz-m-floor');
 const obj=document.getElementById('pz-m-objective');
 const det=document.getElementById('pz-m-detail');
 if(floor)floor.textContent='FLOOR '+P.floor+' / 20  —  '+floorName;
 if(obj)obj.textContent=objective;
 if(det)det.textContent=detail;
 const sideRule=document.getElementById('pz-m-side-rule');
 const side=document.getElementById('pz-m-side');
 if(W.log){
  if(sideRule)sideRule.style.display='block';
  if(side){side.style.display='block';side.innerHTML='<span class="pz-m-dot"></span>보조 목표: 연구 기록 회수 [F]';}
 }else{
  if(sideRule)sideRule.style.display='none';
  if(side)side.style.display='none';
 }
 if(key!==lastKey){
  el.dataset.objective=key;
  lastKey=key;
 }
}
const baseUpdate=window.update;
if(typeof baseUpdate==='function'){
 window.update=function(raw){
  baseUpdate(raw);
  tick+=raw;
  if(tick>=.18){tick=0;render()}
 };
}
const baseStartFloor=window.startFloor;
if(typeof baseStartFloor==='function'){
 window.startFloor=function(n){
  const result=baseStartFloor.apply(this,arguments);
  lastKey='';
  render();
  return result;
 };
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
console.info('[PROJECT ZERO] Tactical mission HUD loaded');
})();
