/* PROJECT ZERO — CINEMATIC HORROR EXPANSION
   Procedural in-engine cutscenes, character comms, voiced subtitles,
   enhanced creature anatomy, boss presence effects and ending sequences.
   Built as an additive layer: existing combat, saves and progression remain intact. */
(() => {
'use strict';

const PZC = {
  active:false, stage:null, time:0, shot:0, line:-1, sequence:null,
  backup:null, actor:null, craft:null, station:null, planet:null, beam:null,
  rings:[], particles:[], debris:[], eyeLights:[], voice:true, radioTimer:0,
  enemyTick:0, bossFx:new WeakMap(), reducedMotion:false
};
window.PZCinematic = PZC;

const css = document.createElement('style');
css.id = 'pz-cinematic-expansion-style';
css.textContent = [
'#panel.pz-cinematic-mode{display:block!important;position:fixed;inset:0;padding:0!important;background:transparent!important;overflow:hidden;z-index:20}',
'.pz-cine-screen{position:absolute;inset:0;overflow:hidden;pointer-events:none;color:#eefaff;font-family:Segoe UI,Malgun Gothic,sans-serif}',
'.pz-cine-screen:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,transparent 30%,rgba(0,0,0,.52) 100%),linear-gradient(90deg,rgba(1,8,15,.25),transparent 42%,rgba(1,8,15,.22));z-index:1}',
'.pz-cine-screen:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(105,205,255,.025) 4px);opacity:.42;z-index:8;pointer-events:none}',
'.pz-cine-bar{position:absolute;left:0;right:0;height:clamp(42px,8vh,90px);background:linear-gradient(180deg,#010307 0%,rgba(1,3,7,.94) 72%,transparent);z-index:5;transition:height .6s}',
'.pz-cine-bar.top{top:0}.pz-cine-bar.bottom{bottom:0;transform:rotate(180deg)}',
'.pz-cine-stamp{position:absolute;z-index:6;top:clamp(16px,4vh,46px);left:clamp(18px,4vw,66px);font-size:10px;font-weight:900;letter-spacing:3px;color:rgba(124,203,233,.75)}',
'.pz-cine-stamp b{color:#ff7188;margin-left:12px}',
'.pz-cine-subtitle{position:absolute;z-index:7;left:50%;bottom:clamp(68px,13vh,130px);transform:translateX(-50%);width:min(1000px,88vw);padding:18px 26px 20px;border-top:1px solid rgba(79,198,240,.42);border-bottom:1px solid rgba(79,198,240,.18);background:linear-gradient(90deg,rgba(2,9,17,.08),rgba(2,10,19,.88) 18%,rgba(2,10,19,.88) 82%,rgba(2,9,17,.08));text-align:center;opacity:0;transition:opacity .3s}',
'.pz-cine-speaker{display:block;margin-bottom:8px;color:#69d7ff;font-size:11px;font-weight:950;letter-spacing:3px;text-shadow:0 0 12px rgba(70,202,255,.4)}',
'.pz-cine-text{margin:0;color:#f5fbff;font-size:clamp(16px,1.65vw,24px);font-weight:650;letter-spacing:.5px;line-height:1.65;text-shadow:0 2px 8px #000,0 0 18px rgba(0,0,0,.8)}',
'.pz-cine-caption{margin-top:9px;color:#7e9cad;font-size:9px;letter-spacing:2px}',
'.pz-cine-skip{position:absolute;z-index:9;right:clamp(18px,3vw,46px);bottom:clamp(16px,4vh,42px);pointer-events:auto;padding:10px 15px;border:1px solid rgba(101,193,226,.5);background:rgba(2,13,23,.78);color:#bdeaff;font-size:10px;font-weight:900;letter-spacing:2px;cursor:pointer}',
'.pz-cine-skip:hover{background:rgba(15,78,108,.95);color:#fff;border-color:#70dfff}',
'.pz-cine-progress{position:absolute;z-index:8;left:0;right:0;bottom:0;height:2px;background:rgba(140,205,230,.12)}',
'.pz-cine-progress i{display:block;height:100%;width:0;background:linear-gradient(90deg,#32caff,#fff,#ff4164);box-shadow:0 0 12px #38caff;transition:width .15s linear}',
'.pz-cine-result{position:absolute;z-index:12;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(ellipse at center,rgba(5,24,39,.78),rgba(0,3,8,.94))}',
'.pz-cine-result-card{width:min(760px,94vw);max-height:92vh;overflow:auto;padding:clamp(24px,4vw,48px);border:1px solid rgba(82,197,239,.56);border-top:3px solid #42c9ff;background:linear-gradient(145deg,rgba(4,23,38,.98),rgba(2,8,16,.98));box-shadow:0 30px 100px #000,0 0 45px rgba(0,155,220,.15);text-align:center}',
'.pz-cine-result-kicker{color:#73c9e8;font-size:10px;font-weight:900;letter-spacing:4px}',
'.pz-cine-result-title{margin:12px 0;color:#fff;font-size:clamp(36px,6vw,64px);font-weight:1000;letter-spacing:3px;text-shadow:0 0 28px rgba(67,195,255,.35)}',
'.pz-cine-result-title.bad{color:#ff667b;text-shadow:0 0 26px rgba(255,44,75,.35)}',
'.pz-cine-result-title.true{color:#a4efff;text-shadow:0 0 30px rgba(80,220,255,.55)}',
'.pz-cine-result-desc{max-width:560px;margin:0 auto 22px;color:#aac2d0;font-size:14px;line-height:1.9}',
'.pz-cine-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:20px 0}',
'.pz-cine-stat{padding:13px 7px;border:1px solid rgba(90,160,190,.22);background:rgba(4,19,31,.68)}',
'.pz-cine-stat small{display:block;color:#709bb0;font-size:8px;letter-spacing:1.5px}',
'.pz-cine-stat b{display:block;margin-top:7px;color:#e6f8ff;font-size:18px}',
'.pz-cine-result-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px}',
'.pz-cine-result-actions button{width:100%;margin:0;padding:13px 12px;border:1px solid #40c5f4;background:linear-gradient(100deg,#125d7c,#08283d);color:#e8f9ff;font-size:11px;font-weight:950;letter-spacing:1.5px;cursor:pointer}',
'.pz-cine-result-actions button.secondary{border-color:rgba(120,163,186,.35);background:rgba(10,26,39,.9);color:#a9c4d2}',
'.pz-cine-result-actions button.danger{border-color:rgba(255,75,100,.5);background:rgba(64,10,24,.68);color:#ff9eac}',
'.pz-cine-result-actions button:hover{filter:brightness(1.25);transform:translateY(-1px)}',
'.pz-radio{position:fixed;z-index:18;left:clamp(12px,2vw,30px);bottom:clamp(16px,3vh,32px);width:min(490px,calc(100vw - 24px));padding:13px 16px;border-left:3px solid #4acfff;border-top:1px solid rgba(77,186,225,.34);background:linear-gradient(100deg,rgba(2,13,24,.94),rgba(2,9,17,.72));box-shadow:0 12px 38px rgba(0,0,0,.4);opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;pointer-events:none}',
'.pz-radio.show{opacity:1;transform:translateY(0)}',
'.pz-radio small{display:block;margin-bottom:5px;color:#61d3ff;font-size:9px;font-weight:950;letter-spacing:2.2px}',
'.pz-radio p{margin:0;color:#e8f8ff;font-size:13px;line-height:1.7}',
'@media(max-width:640px){.pz-cine-subtitle{width:94vw;padding:12px 13px;bottom:72px}.pz-cine-text{font-size:15px}.pz-cine-stat-grid{grid-template-columns:repeat(2,1fr)}.pz-cine-result-actions{grid-template-columns:1fr}.pz-cine-stamp{font-size:8px;letter-spacing:1.3px}}',
'@media(prefers-reduced-motion:reduce){.pz-cine-bar,.pz-cine-subtitle,.pz-radio{transition:none!important}}'
].join('\n');
document.head.appendChild(css);

function std(color,emissive,rough,metal,opacity){
 return new THREE.MeshStandardMaterial({
  color:color,emissive:emissive||0,emissiveIntensity:emissive?1.1:0,
  roughness:rough===undefined?.7:rough,metalness:metal===undefined?.12:metal,
  transparent:opacity!==undefined,opacity:opacity===undefined?1:opacity,
  depthWrite:opacity===undefined||opacity>.8
 });
}
function addMesh(parent,geometry,material,pos,scale,rot){
 const m=new THREE.Mesh(geometry,material);
 if(pos)m.position.set(pos[0],pos[1],pos[2]);
 if(scale)m.scale.set(scale[0],scale[1],scale[2]);
 if(rot)m.rotation.set(rot[0],rot[1],rot[2]);
 m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sphere(parent,material,pos,scale,segments){
 return addMesh(parent,new THREE.SphereGeometry(1,segments||20,segments||14),material,pos,scale);
}
function lineTube(parent,points,radius,material,segments){
 const pts=points.map(p=>new THREE.Vector3(p[0],p[1],p[2]));
 const curve=new THREE.CatmullRomCurve3(pts);
 return addMesh(parent,new THREE.TubeGeometry(curve,segments||16,radius,7,false),material);
}
function coneBetween(parent,a,b,radius,material){
 const av=new THREE.Vector3(a[0],a[1],a[2]),bv=new THREE.Vector3(b[0],b[1],b[2]);
 const d=bv.clone().sub(av),m=addMesh(parent,new THREE.ConeGeometry(radius,d.length(),8),material);
 m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
}
function disposeGroup(g){
 if(!g)return;
 g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});
 if(g.parent)g.parent.remove(g);
}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function lerp3(a,b,t){return new THREE.Vector3(a[0],a[1],a[2]).lerp(new THREE.Vector3(b[0],b[1],b[2]),t)}
function voice(text){
 if(!PZC.voice||!('speechSynthesis' in window)||!text)return;
 try{
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=.91;u.pitch=.92;
  u.volume=Math.max(.25,Math.min(1,(typeof S!=='undefined'?S.vol:.6)));
  const vs=window.speechSynthesis.getVoices();
  const ko=vs.find(v=>/^ko(-|_)/i.test(v.lang));
  if(ko)u.voice=ko;
  window.speechSynthesis.speak(u);
 }catch(e){console.warn('PZ voice:',e)}
}
function commBeep(){
 try{if(typeof AC!=='undefined'&&AC){tone(1180,.045,'sine',.035,-450);tone(680,.08,'sine',.025,0,.065)}}catch(e){}
}
function ensureRadio(){
 let el=document.getElementById('pz-radio');
 if(!el){el=document.createElement('div');el.id='pz-radio';el.className='pz-radio';el.innerHTML='<small id="pz-radio-name">SHIP COMMS</small><p id="pz-radio-line"></p>';document.body.appendChild(el)}
 return el;
}
function radio(name,text,duration){
 const el=ensureRadio();
 const n=document.getElementById('pz-radio-name'),t=document.getElementById('pz-radio-line');
 if(n)n.textContent=name||'SHIP COMMS';if(t)t.textContent=text||'';
 el.classList.add('show');commBeep();voice(text);
 clearTimeout(PZC.radioTimer);
 PZC.radioTimer=setTimeout(()=>el.classList.remove('show'),duration||5000);
}
const bossLines={
 GUARD:[['SHIP AI','보안 프로토콜 GUARD-01 확인. 무력화되지 않은 자동 경비 유닛입니다.'],['PLAYER','저걸 통과해야 아래로 갈 수 있다는 거지?']],
 SLIME:[['DR. SEO','그건 단순한 점액 생물이 아니에요. 버려진 실험 데이터가 한 몸에 모인 겁니다.'],['PLAYER','그럼 안에 있던 기억도 아직 남아 있을 수 있겠네.']],
 TITAN:[['CAPTAIN HAN','중량 격벽이 움직이고 있다. 정면으로 맞서지 마!'],['PLAYER','저건 격벽이 아니야. 움직이는 생명체야.']],
 PHANTOM:[['SHIP AI','광학 센서 오류. 대상이 세 위치에서 동시에 감지됩니다.'],['PLAYER','센서가 아니라 내 눈을 속이고 있어.']],
 SUBJ:[['SUBJECT-100','왜 계속 내려오는 거지? 여기에 남아 있으면 안전할 텐데.'],['PLAYER','안전한 곳이라면 문을 잠그고 우릴 가두지는 않았겠지.']],
 QUEEN:[['DR. SEO','배양실의 중심 개체예요. 주변 신호가 전부 저 생물에게 연결돼 있어요.'],['PLAYER','연결을 끊으면 다른 생명체도 멈출까?']],
 OVER:[['OVERMIND','당신의 이동은 모두 예측되었습니다. 최종 승인 절차를 시작합니다.'],['PLAYER','내 선택까지 계산할 수는 없어.']],
 ZERO:[['OVERMIND','SUBJECT-100. 귀환하십시오. 당신의 생체 데이터는 선박의 소유입니다.'],['PLAYER','나는 누구의 소유물도 아니야.'],['ZERO','그렇다면 네가 나를 만들었는지, 내가 너를 만들었는지 확인해 보자.']]
};
function bossTransmission(id){
 const seq=bossLines[id];if(!seq||G.state!=='play')return;
 let i=0;
 const next=()=>{
  if(G.state!=='play'||i>=seq.length)return;
  const q=seq[i++];radio(q[0],q[1],4300);
  setTimeout(next,3900);
 };
 setTimeout(next,750);
}

/* ---------- Organic surface and movement upgrades ---------- */
const bioMaterials={
 bone:std(0x9aa39b,0x111714,.78,.08),
 shell:std(0x28323a,0x080f14,.3,.6),
 pale:std(0xc0c2a8,0x17190f,.52,.08),
 tendon:std(0x49333a,0x18090f,.72,.02),
 cyan:std(0x49dfff,0x0d94bd,.25,.55),
 red:std(0xff3b59,0x9a0928,.24,.28),
 black:std(0x10171d,0x03070a,.4,.48)
};
function addBioRibs(root,count,width,height,depth,y){
 for(let i=0;i<count;i++){
  const a=(i/(count-1)-.5)*Math.PI*.92;
  const x=Math.sin(a)*width,z=Math.cos(a)*depth;
  const r=sphere(root,bioMaterials.bone,[x,y+Math.cos(a)*.09,z],[.055,height,.11],12);
  r.rotation.z=-a*.7;
 }
}
function enhanceCreature(e){
 if(!e||!e.__pzReal||e.__pzCineDetail)return;
 const root=e.__pzReal.root,t=e.t,parts={plates:[],spines:[],tendrils:[],eyes:[],joints:[],core:null};
 const addPlate=(p,s,rot,material)=>{const o=sphere(root,material||bioMaterials.shell,p,s,16);if(rot)o.rotation.set(rot[0],rot[1],rot[2]);parts.plates.push(o);return o};
 const addEye=(p,size,color)=>{
  const socket=sphere(root,bioMaterials.black,p,[size*1.75,size*1.3,size],14);
  const eye=sphere(root,color||bioMaterials.red,[p[0],p[1],p[2]+size*.52],[size,size*.8,size*.48],16);
  parts.eyes.push(eye);parts.joints.push(socket);return eye;
 };
 if(t==='INFECTED'){
  addBioRibs(root,7,.29,.33,.18,1.2);
  addPlate([0,1.6,-.24],[.34,.35,.22],[.2,0,0],bioMaterials.shell);
  for(let s of [-1,1]){
   addPlate([s*.37,1.49,-.05],[.2,.24,.22],[0,0,s*.36]);
   coneBetween(root,[s*.2,1.85,-.18],[s*.31,2.18,-.42],.095,bioMaterials.bone);
   lineTube(root,[[s*.24,1.52,.12],[s*.32,1.18,.23],[s*.19,.91,.25]],.035,bioMaterials.tendon,12);
   addEye([s*.12,1.93,.24],.052,bioMaterials.red);
  }
  sphere(root,bioMaterials.black,[0,1.62,.31],[.2,.075,.12],16);
  for(let i=0;i<5;i++)coneBetween(root,[(i-2)*.1,1.25,-.26],[(i-2)*.15,1.56,-.48],.06,bioMaterials.bone);
 }else if(t==='CRAWLER'){
  addPlate([0,.84,-.42],[.42,.22,.54],[.12,0,0],bioMaterials.shell);
  addPlate([0,.82,-.12],[.52,.13,.28],[0,0,0],bioMaterials.pale);
  for(let i=0;i<7;i++){
   const x=(i-3)*.13,z=-.56-(i%2)*.12;
   const s=coneBetween(root,[x,.94,z],[x*1.1,1.25+(i%3)*.07,z-.28],.085,bioMaterials.bone);
   parts.spines.push(s);
  }
  for(let s of [-1,1]){
   addEye([s*.17,.84,1.03],.055,bioMaterials.red);
   lineTube(root,[[s*.15,.62,.82],[s*.28,.47,1.12],[s*.43,.42,1.27]],.025,bioMaterials.pale,14);
  }
 }else if(t==='BRUTE'){
  for(let s of [-1,1]){
   addPlate([s*.72,2.66,-.05],[.58,.48,.56],[0,0,s*.16],bioMaterials.shell);
   addPlate([s*.46,1.9,.45],[.22,.46,.16],[.15,0,s*.3],bioMaterials.pale);
   coneBetween(root,[s*.55,2.91,-.24],[s*.9,3.6,-.36],.19,bioMaterials.bone);
   coneBetween(root,[s*.77,2.84,-.08],[s*1.12,3.23,.08],.12,bioMaterials.shell);
   addEye([s*.2,3.11,.46],.075,bioMaterials.red);
   for(let i=0;i<3;i++)addPlate([s*(.85+i*.06),2.12-i*.22,.1],[.18,.18,.2],[0,0,s*.2],bioMaterials.pale);
  }
  addPlate([0,2.15,-.47],[.6,.74,.2],[.15,0,0],bioMaterials.shell);
  for(let i=0;i<6;i++)coneBetween(root,[(i-2.5)*.17,2.55,-.46],[(i-2.5)*.22,3.15+(i%2)*.17,-.68],.11,bioMaterials.bone);
 }else if(t==='PARASITE'){
  addPlate([0,1.26,-.28],[.49,.58,.27],[.3,0,0],bioMaterials.shell);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
   const g=new THREE.Group();g.position.set(x*.42,1.08,z*.36);root.add(g);
   lineTube(g,[[0,0,0],[x*.19,.18,z*.18],[x*.34,.42,z*.25],[x*.44,.62,z*.34]],.035,bioMaterials.tendon,18);
   coneBetween(g,[x*.44,.62,z*.34],[x*.56,.82,z*.46],.045,bioMaterials.bone);
   parts.tendrils.push(g);
  }
  addEye([0,1.57,.57],.13,bioMaterials.cyan);
  for(let i=0;i<4;i++)addPlate([(i-1.5)*.16,1.14,.48],[.09,.22,.06],[0,0,(i-1.5)*.14],bioMaterials.pale);
 }else if(t==='DRONE'){
  const halo=addMesh(root,new THREE.TorusGeometry(.97,.035,8,48),bioMaterials.cyan,[0,0,0],[1,1,1],[Math.PI/2,0,0]);
  parts.plates.push(halo);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
   const p=addPlate([x*.79,.1,z*.79],[.25,.08,.36],[0,-a,0],bioMaterials.shell);
   parts.plates.push(p);
   const antenna=coneBetween(root,[x*.52,.27,z*.52],[x*1.12,.53,z*1.12],.045,bioMaterials.pale);
   parts.spines.push(antenna);
  }
  addEye([0,.05,.58],.13,bioMaterials.cyan);
 }else{
  addBioRibs(root,9,.68,.46,.26,2.02);
  for(let s of [-1,1]){
   addPlate([s*.76,2.57,-.05],[.55,.55,.46],[0,0,s*.23],bioMaterials.shell);
   addPlate([s*.43,1.96,.5],[.23,.37,.18],[.2,0,s*.2],bioMaterials.pale);
   coneBetween(root,[s*.72,2.9,-.25],[s*1.18,3.9,-.42],.2,bioMaterials.bone);
   addEye([s*.22,3.06,.47],.09,bioMaterials.red);
   const g=new THREE.Group();g.position.set(s*.54,2.7,-.55);root.add(g);
   lineTube(g,[[0,0,0],[s*.4,.2,-.35],[s*.67,-.05,-.78],[s*.5,-.55,-1.18]],.12,bioMaterials.tendon,20);
   coneBetween(g,[s*.5,-.55,-1.18],[s*.59,-.86,-1.47],.1,bioMaterials.bone);parts.tendrils.push(g);
  }
  addPlate([0,2.2,-.48],[.72,.81,.25],[.2,0,0],bioMaterials.shell);
  sphere(root,bioMaterials.red,[0,2.02,.78],[.24,.24,.12],18);
  for(let i=0;i<8;i++)coneBetween(root,[(i-3.5)*.17,2.42,-.5],[(i-3.5)*.2,2.94+(i%2)*.18,-.84],.12,bioMaterials.bone);
 }
 e.__pzCineDetail={root,parts,phase:Math.random()*6.28,breath:1,roar:4+Math.random()*5};
}
const previousSpawn=spawnEnemy;
spawnEnemy=function(type,x,z,options){
 const e=previousSpawn(type,x,z,options);
 try{enhanceCreature(e)}catch(err){console.warn('PZ creature detail:',err)}
 return e;
};

function enhanceBoss(b){
 if(!b||PZC.bossFx.has(b))return;
 const g=new THREE.Group();g.name='PZ_BOSS_AURA';
 const toneColor=b.id==='ZERO'||b.id==='QUEEN'||b.id==='OVER'?0xff3158:0x43d7ff;
 const aura=addMesh(g,new THREE.TorusGeometry(b.r*1.45,.045,8,56),std(toneColor,toneColor,.25,.45,.55),[0,.12,0],[1,1,1],[Math.PI/2,0,0]);
 const orbit=[];
 for(let i=0;i<6;i++){
  const node=sphere(g,std(i%2?0x63e8ff:0xff536b,i%2?0x1ba9ff:0x9e1232,.25,.5),[0,b.cy,0],[.12+i%3*.035,.12+i%3*.035,.12+i%3*.035],12);
  orbit.push(node);
 }
 b.m.add(g);
 const light=new THREE.PointLight(toneColor,1.1,b.r*8);light.position.set(0,b.cy,0);g.add(light);
 PZC.bossFx.set(b,{group:g,aura,orbit,light,phase:Math.random()*6.28});
}

/* ---------- Cinematic set construction ---------- */
function createPlanet(parent){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const cx=canvas.getContext('2d');
 const grad=cx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#07304d');grad.addColorStop(.52,'#0c80a3');grad.addColorStop(1,'#061c36');
 cx.fillStyle=grad;cx.fillRect(0,0,512,256);
 cx.fillStyle='#287d70';
 const shapes=[
  [[35,60],[82,38],[119,56],[137,89],[122,125],[92,142],[78,183],[53,155],[46,110]],
  [[160,30],[207,37],[225,60],[214,86],[183,96],[168,73]],
  [[226,118],[267,100],[295,123],[303,153],[282,189],[257,180],[243,151]],
  [[331,54],[372,38],[418,61],[445,97],[421,126],[391,112],[366,136],[339,105]],
  [[433,166],[470,154],[488,180],[474,209],[447,210]]
 ];
 for(const poly of shapes){cx.beginPath();poly.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fill()}
 for(let i=0;i<180;i++){cx.fillStyle='rgba(160,220,210,.12)';cx.fillRect(Math.random()*512,Math.random()*256,Math.random()*8+1,1)}
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const g=new THREE.Group();parent.add(g);
 const p=sphere(g,new THREE.MeshStandardMaterial({map:tex,roughness:.82,metalness:.04}),[0,0,0],[1,1,1],48);
 const at=sphere(g,new THREE.MeshBasicMaterial({color:0x40bfff,transparent:true,opacity:.12,side:THREE.BackSide}),[0,0,0],[1.055,1.055,1.055],48);
 const clouds=sphere(g,new THREE.MeshBasicMaterial({color:0x9edfff,transparent:true,opacity:.045,wireframe:true}),[0,0,0],[1.025,1.025,1.025],36);
 return {group:g,planet:p,atmosphere:at,clouds};
}
function createStation(parent){
 const g=new THREE.Group();g.position.set(-18,8,-30);g.rotation.z=.13;parent.add(g);
 const hull=std(0x293b4b,0x091c2d,.34,.78);
 const edge=std(0x8b9caa,0x172b38,.28,.82);
 const glow=std(0x42cfff,0x23bfff,.2,.5);
 addMesh(g,new THREE.CylinderGeometry(2.5,2.7,18,16),hull,[0,0,0],[1,1,1],[0,0,Math.PI/2]);
 addMesh(g,new THREE.CylinderGeometry(2.9,2.9,1.4,18),edge,[-9,0,0],[1,1,1],[0,0,Math.PI/2]);
 addMesh(g,new THREE.CylinderGeometry(2.9,2.9,1.4,18),edge,[9,0,0],[1,1,1],[0,0,Math.PI/2]);
 for(let i=-2;i<=2;i++){
  addMesh(g,new THREE.BoxGeometry(3.8,.18,.2),glow,[i*3,2.3,0],[1,1,1]);
  addMesh(g,new THREE.BoxGeometry(3.8,.18,.2),glow,[i*3,-2.3,0],[1,1,1]);
 }
 for(let s of [-1,1]){
  addMesh(g,new THREE.BoxGeometry(7,.35,2.5),hull,[s*1.5,0,s*4],[1,1,1]);
  addMesh(g,new THREE.CylinderGeometry(.2,.2,11,8),glow,[s*1.5,0,s*4],[1,1,1],[Math.PI/2,0,0]);
 }
 const core=sphere(g,std(0x142333,0x081525,.3,.7),[0,0,0],[3.3,2.6,3.3],24);
 return g;
}
function createShuttle(parent){
 const g=new THREE.Group();parent.add(g);
 const hull=std(0x344b5c,0x0d2738,.34,.72);
 const glass=std(0x5cd9ff,0x268fc0,.15,.6,.85);
 const red=std(0xff4967,0x9b112b,.28,.35);
 addMesh(g,new THREE.ConeGeometry(1.1,5.8,5),hull,[0,.2,0],[1,1,1],[Math.PI/2,0,0]);
 addMesh(g,new THREE.BoxGeometry(2.15,1,3.4),hull,[0,-.25,1.45],[1,1,1]);
 addMesh(g,new THREE.BoxGeometry(1.35,.48,1.1),glass,[0,.36,-.55],[1,1,1]);
 for(let s of [-1,1]){
  addMesh(g,new THREE.BoxGeometry(3.1,.16,1.05),hull,[s*1.7,-.15,1.7],[1,1,1],[0,0,s*.08]);
  addMesh(g,new THREE.BoxGeometry(.16,.18,.8),red,[s*2.95,-.05,2],[1,1,1]);
  const engine=sphere(g,glowEngine(),[s*.66,-.2,3.4],[.2,.2,.35],12);
  PZC.eyeLights.push(engine);
 }
 return g;
}
function glowEngine(){return new THREE.MeshBasicMaterial({color:0x55dfff})}
function createActor(parent){
 const g=new THREE.Group();parent.add(g);
 const suit=std(0x253847,0x0b2639,.43,.66),trim=std(0x61d9ff,0x278bad,.24,.48);
 const visor=std(0x101f2b,0x174966,.17,.7);
 sphere(g,suit,[0,1.38,0],[.38,.5,.24],20);
 sphere(g,suit,[0,2.02,.03],[.25,.28,.24],20);
 sphere(g,visor,[0,2.04,.21],[.205,.16,.1],20);
 addMesh(g,new THREE.BoxGeometry(.58,.11,.1),trim,[0,1.57,.2],[1,1,1]);
 for(let s of [-1,1]){
  lineTube(g,[[s*.31,1.7,0],[s*.47,1.33,.02],[s*.43,.9,.12]],.12,suit,12);
  sphere(g,trim,[s*.43,.91,.13],[.13,.14,.13],12);
  lineTube(g,[[s*.16,1.02,0],[s*.18,.55,.04],[s*.22,.16,.12]],.13,suit,12);
  addMesh(g,new THREE.BoxGeometry(.38,.16,.56),suit,[s*.22,.12,.2],[1,1,1]);
 }
 sphere(g,trim,[0,1.38,.245],[.06,.08,.035],12);
 return g;
}
function buildCinematicStage(kind){
 const stage=new THREE.Group();stage.name='PZ_ENDING_CINEMATIC_STAGE';scene.add(stage);
 const floor=addMesh(stage,new THREE.PlaneGeometry(180,180),std(0x07121d,0x020b16,.48,.72),[0,-.08,0],[1,1,1],[-Math.PI/2,0,0]);
 const gridMat=new THREE.MeshBasicMaterial({color:0x12516d,transparent:true,opacity:.22});
 for(let i=-60;i<=60;i+=6){
  addMesh(stage,new THREE.BoxGeometry(.035,.02,120),gridMat,[i,0,0],[1,1,1]);
  addMesh(stage,new THREE.BoxGeometry(120,.02,.035),gridMat,[0,0,i],[1,1,1]);
 }
 stage.add(new THREE.AmbientLight(0x56758c,.7));
 const key=new THREE.DirectionalLight(kind==='true'?0x9ceaff:0x53748a,kind==='bad'?1.2:1.65);key.position.set(-20,35,28);stage.add(key);
 const rim=new THREE.PointLight(kind==='bad'?0xff244b:0x28bfff,3,90);rim.position.set(16,13,5);stage.add(rim);
 const red=new THREE.PointLight(0xff3155,kind==='bad'?4:1.3,60);red.position.set(-12,8,-18);stage.add(red);
 const starGeo=new THREE.BufferGeometry(),starPos=[];
 for(let i=0;i<900;i++)starPos.push((Math.random()-.5)*150,(Math.random()-.5)*90-2,(Math.random()-.5)*150);
 starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x9dcce3,size:.18,transparent:true,opacity:.8}));
 stage.add(stars);
 const planet=createPlanet(stage);planet.group.position.set(28,11,-38);planet.group.scale.setScalar(kind==='true'?15:12);
 const station=createStation(stage);
 const shuttle=createShuttle(stage);shuttle.position.set(9,3,5);shuttle.rotation.y=-.48;
 const actor=createActor(stage);actor.position.set(-3,0,3);
 const ring1=addMesh(stage,new THREE.TorusGeometry(5,.08,10,72),std(kind==='bad'?0xff3155:0x47d9ff,kind==='bad'?0xc01038:0x1389bb,.25,.4,.82),[-3,2.5,3],[1,1,1],[Math.PI/2,.2,0]);
 const ring2=addMesh(stage,new THREE.TorusGeometry(6,.035,8,72),std(0x8eefff,0x2a9ac0,.18,.7,.7),[-3,2.5,3],[1,1,1],[.25,0,.8]);
 const beam=addMesh(stage,new THREE.CylinderGeometry(.22,.65,38,24,1,true),new THREE.MeshBasicMaterial({color:kind==='true'?0x4edfff:0xff3155,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}),[27,11,-38],[1,1,1]);
 beam.rotation.z=.2;
 const nodes=[];
 for(let i=0;i<18;i++){
  const m=sphere(stage,std(i%3?0x67dfff:0xff5971,i%3?0x168cb7:0x92112c,.25,.3),[0,0,0],[.08+Math.random()*.08,.08+Math.random()*.08,.08+Math.random()*.08],10);
  nodes.push({mesh:m,a:Math.random()*Math.PI*2,r:4+Math.random()*10,s:.4+Math.random()*.8,y:Math.random()*8});
 }
 const pod=addMesh(stage,new THREE.CylinderGeometry(1.1,1.25,4.4,20,1,true),std(0x172d3b,0x081622,.25,.68,.56),[-3,2.2,3],[1,1,1]);
 const podTop=addMesh(stage,new THREE.TorusGeometry(1.12,.1,8,36),std(kind==='bad'?0xff4567:0x54dfff,kind==='bad'?0xaa0d32:0x1689b4,.18,.5),[-3,4.4,3],[1,1,1]);
 const podBottom=addMesh(stage,new THREE.TorusGeometry(1.15,.1,8,36),std(0x54dfff,0x1689b4,.18,.5),[-3,.1,3],[1,1,1]);
 const fragments=[];
 for(let i=0;i<36;i++){
  const m=addMesh(stage,new THREE.IcosahedronGeometry(.1+Math.random()*.24,0),std(i%2?0x3d7f9b:0xa9d6e8,0x0e2637,.32,.5),[R(-16,16),R(1,14),R(-25,10)],[1,1,1],[R(0,6),R(0,6),R(0,6)]);
  fragments.push({mesh:m,vel:new THREE.Vector3(R(-.5,.5),R(-.25,.6),R(-.5,.5)),spin:R(-1,1)});
 }
 PZC.stage=stage;PZC.actor=actor;PZC.craft=shuttle;PZC.station=station;PZC.planet=planet;PZC.beam=beam;
 PZC.rings=[ring1,ring2,podTop,podBottom];PZC.particles=nodes;PZC.debris=fragments;PZC.pod=pod;
 PZC.stageObjects={stars,key,rim,red,ring1,ring2,pod,podTop,podBottom,beam,fragments};
 return stage;
}

/* ---------- Storyboard ---------- */
const STORIES={
 bad:{
  title:'BAD ENDING',subtitle:'THE EXPERIMENT CONTINUES',
  description:'ZERO CORE는 무너졌지만, OVERMIND의 백업 프로토콜이 마지막 피험자의 신호를 다시 붙잡았다.',
  music:'bad',root:44,
  shots:[
   {dur:5.5,camA:[8,5,18],camB:[1,3.4,12],lookA:[-3,2,3],lookB:[-3,2,3],lines:[{at:.45,who:'OVERMIND / SHIP AI',text:'생체 신호 확인. SUBJECT-100의 격리 절차를 재개합니다.'},{at:3.1,who:'PLAYER',text:'아니야... 모든 게 끝났어. 시스템을 종료해!'}]},
   {dur:6,camA:[3,3,10],camB:[-7,3,5],lookA:[-3,2,3],lookB:[-3,2.5,3],lines:[{at:.3,who:'OVERMIND',text:'당신의 기억은 실험의 일부입니다. 기억을 되찾을 권한은 없습니다.'},{at:3.2,who:'PLAYER',text:'내 이름은... 내 이름은...'}]},
   {dur:6,camA:[-8,4,5],camB:[-3,2.8,1],lookA:[-3,2,3],lookB:[-3,2,3],lines:[{at:.5,who:'CAPTAIN HAN / RECORDED LOG',text:'혹시 이 목소리를 듣고 있다면, 미안하다. 우리는 너를 구하지 못했다.'},{at:3.5,who:'PLAYER',text:'누구야...?'}]},
   {dur:6.5,camA:[-4,8,7],camB:[-4,7,-2],lookA:[-3,2,3],lookB:[-3,2,3],lines:[{at:.4,who:'OVERMIND',text:'신규 개체 등록. 실험체 ZERO-02. 기억 초기화를 시작합니다.'},{at:3.2,who:'SYSTEM',text:'CONTAINMENT RESTORED. ALL SYSTEMS NOMINAL.'}]}
  ]
 },
 normal:{
  title:'NORMAL ENDING',subtitle:'A SIGNAL IN THE DARK',
  description:'탈출선은 연구선을 벗어났다. 그러나 마지막 구조 신호는 우주선의 깊은 곳에서 다시 한 번 울렸다.',
  music:'normal',root:55,
  shots:[
   {dur:6,camA:[-22,8,9],camB:[-9,5,5],lookA:[-18,8,-30],lookB:[-18,8,-30],lines:[{at:.4,who:'CAPTAIN HAN / RESCUE CHANNEL',text:'미확인 생존자, 응답하라. 구조 신호를 수신했다.'},{at:3.1,who:'PLAYER',text:'여기 생존자 한 명. 탈출선이 필요해. 반복한다, 생존자 한 명.'}]},
   {dur:6,camA:[-8,4,9],camB:[6,3,5],lookA:[0,2,1],lookB:[9,3,5],lines:[{at:.4,who:'DR. SEO',text:'산소 수치가 낮아요. 구조선의 자동 도킹을 준비할게요.'},{at:3.2,who:'PLAYER',text:'승무원은? 다른 사람들은 어디 있지?'}]},
   {dur:6.5,camA:[5,5,9],camB:[18,7,0],lookA:[9,3,5],lookB:[28,11,-38],lines:[{at:.35,who:'CAPTAIN HAN',text:'구조선 접근 중. 지금부터는 뒤돌아보지 마라.'},{at:3.2,who:'SHIP AI',text:'경고. 연구선에서 새로운 생체 신호가 감지되었습니다.'}]},
   {dur:6.5,camA:[18,9,-1],camB:[25,13,-15],lookA:[-18,8,-30],lookB:[28,11,-38],lines:[{at:.4,who:'PLAYER',text:'잠깐. 아직 안에 누군가 있어.'},{at:3.3,who:'CAPTAIN HAN',text:'그 신호는 구조 대상이 아니다. 지금은 살아서 돌아오는 게 먼저다.'}]},
   {dur:6,camA:[29,15,-8],camB:[42,17,-24],lookA:[-18,8,-30],lookB:[28,11,-38],lines:[{at:.4,who:'DR. SEO',text:'도킹 완료. 이제 안전해요.'},{at:3.3,who:'PLAYER',text:'정말 끝난 걸까...?'}]},
   {dur:6,camA:[43,15,-20],camB:[55,19,-32],lookA:[28,11,-38],lookB:[-18,8,-30],lines:[{at:.5,who:'SHIP AI',text:'미확인 신호 재수신. 발신 위치: ZERO CORE.'},{at:3.5,who:'SYSTEM',text:'END OF TRANSMISSION.'}]}
  ]
 },
 true:{
  title:'TRUE ENDING',subtitle:'THE LAST ESCAPE',
  description:'마지막 연구 기록의 암호가 해독됐다. 데이터가 지구에 도착했고, PROJECT ZERO의 진실은 더 이상 지워지지 않는다.',
  music:'true',root:65,
  shots:[
   {dur:6,camA:[-15,7,12],camB:[-4,4,6],lookA:[-3,2,3],lookB:[28,11,-38],lines:[{at:.4,who:'SHIP AI',text:'연구 기록 10개 확인. 암호화된 생명 데이터의 원본을 복구합니다.'},{at:3.1,who:'PLAYER',text:'이 기록을 지구로 보내면... 모든 진실이 밝혀지겠지.'}]},
   {dur:6,camA:[-4,4,6],camB:[7,5,4],lookA:[28,11,-38],lookB:[28,11,-38],lines:[{at:.4,who:'DR. SEO / RECORDED LOG',text:'우리는 생명을 만들 수 있다고 생각했어요. 하지만 생명은 실험 결과가 아니었어요.'},{at:3.3,who:'PLAYER',text:'당신의 기록을 지구에 전송할게요. 약속해요.'}]},
   {dur:6,camA:[8,5,5],camB:[19,10,-8],lookA:[28,11,-38],lookB:[28,11,-38],lines:[{at:.4,who:'OVERMIND',text:'전송을 중단하십시오. 생명 데이터는 선박의 핵심 자산입니다.'},{at:3.1,who:'PLAYER',text:'그건 자산이 아니야. 살아온 사람들의 기록이야.'}]},
   {dur:6.5,camA:[19,10,-8],camB:[28,14,-22],lookA:[28,11,-38],lookB:[28,11,-38],lines:[{at:.4,who:'SHIP AI',text:'전송 경로 확보. 지구 통신망에 접속합니다.'},{at:3.4,who:'PLAYER',text:'보내. 하나도 빠짐없이.'}]},
   {dur:6,camA:[28,16,-17],camB:[34,19,-34],lookA:[28,11,-38],lookB:[28,11,-38],lines:[{at:.3,who:'SYSTEM',text:'생명 데이터 전송 중... 100퍼센트.'},{at:3.1,who:'SHIP AI',text:'지구 수신 확인. 모든 기록이 안전하게 도착했습니다.'}]},
   {dur:6.5,camA:[35,19,-30],camB:[45,24,-48],lookA:[28,11,-38],lookB:[-18,8,-30],lines:[{at:.4,who:'CAPTAIN HAN',text:'전 승무원에게 알린다. 구조 작전을 시작한다. 이번에는 아무도 남기지 않는다.'},{at:3.3,who:'DR. SEO',text:'돌아와요. 이제 혼자가 아니에요.'}]},
   {dur:6.5,camA:[47,24,-43],camB:[60,27,-60],lookA:[-18,8,-30],lookB:[28,11,-38],lines:[{at:.4,who:'PLAYER',text:'나는 실험체가 아니야. 내 이름으로 살아갈 거야.'},{at:3.4,who:'SYSTEM',text:'PROJECT ZERO ARCHIVE — PUBLIC RELEASE AUTHORIZED.'}]}
  ]
 }
};
PZC.stories=STORIES;

function makeOverlay(){
 const p=$('panel');p.classList.remove('pz-main-menu','pz-shop-screen');p.classList.add('pz-cinematic-mode');
 p.style.display='block';p.style.background='transparent';p.style.padding='0';p.style.pointerEvents='auto';
 p.innerHTML='<div class="pz-cine-screen" id="pz-cine-screen">'+
  '<div class="pz-cine-bar top"></div><div class="pz-cine-bar bottom"></div>'+
  '<div class="pz-cine-stamp">PROJECT ZERO <b>ARCHIVE FOOTAGE / 2197</b></div>'+
  '<div class="pz-cine-subtitle" id="pz-cine-sub"><small class="pz-cine-speaker" id="pz-cine-speaker"></small><p class="pz-cine-text" id="pz-cine-text"></p><div class="pz-cine-caption">AUTOMATED SUBTITLE TRANSLATION / KOREAN</div></div>'+
  '<button class="pz-cine-skip" id="pz-cine-skip">SKIP CINEMATIC  ›</button>'+
  '<div class="pz-cine-progress"><i id="pz-cine-progress"></i></div></div>';
 const b=document.getElementById('pz-cine-skip');if(b)b.addEventListener('click',finishSequence);
}
function showSubtitle(line){
 const box=document.getElementById('pz-cine-sub'),speaker=document.getElementById('pz-cine-speaker'),text=document.getElementById('pz-cine-text');
 if(!line){if(box)box.style.opacity='0';return}
 if(speaker)speaker.textContent=line.who;
 if(text)text.textContent='“'+line.text+'”';
 if(box)box.style.opacity='1';
 commBeep();voice(line.text);
}
function startCinematic(kind){
 const story=STORIES[kind]||STORIES.normal;
 PZC.active=true;PZC.completed=false;PZC.time=0;PZC.shot=0;PZC.line=-1;PZC.sequence=story;
 PZC.backup={
  group:W.group,dyn:W.dyn,groupVisible:W.group?W.group.visible:true,dynVisible:W.dyn?W.dyn.visible:true,
  playerVisible:PM&&PM.g?PM.g.visible:true,background:scene.background?scene.background.clone():null,
  fog:scene.fog?scene.fog.clone():null,cameraPosition:camera.position.clone(),cameraQuaternion:camera.quaternion.clone(),
  cameraFov:camera.fov
 };
 if(W.group)W.group.visible=false;if(W.dyn)W.dyn.visible=false;if(PM&&PM.g)PM.g.visible=false;
 scene.background=new THREE.Color(kind==='bad'?0x020006:0x010812);scene.fog=null;
 buildCinematicStage(kind);camera.fov=48;camera.updateProjectionMatrix();
 camera.position.set(0,8,22);camera.lookAt(0,2,0);
 makeOverlay();music(story.music,story.root);
}
function currentShot(){
 const shots=PZC.sequence.shots;let remain=PZC.time;
 for(let i=0;i<shots.length;i++){if(remain<shots[i].dur)return{i,shot:shots[i],local:remain};remain-=shots[i].dur}
 return{ i:shots.length-1,shot:shots[shots.length-1],local:shots[shots.length-1].dur };
}
function updateStage(dt){
 const o=PZC.stageObjects,t=PZC.time;
 if(!o)return;
 o.stars.rotation.y+=dt*.004;
 o.rim.intensity=2.5+Math.sin(t*2.4)*.55;
 o.red.intensity=(PZC.sequence.music==='bad'?3.8:1.15)+Math.sin(t*3.1)*.3;
 o.ring1.rotation.z+=dt*.45;o.ring2.rotation.x+=dt*.25;o.ring2.rotation.y-=dt*.32;
 PZC.planet.group.rotation.y+=dt*.018;PZC.planet.clouds.rotation.y-=dt*.028;
 PZC.station.rotation.y=Math.sin(t*.2)*.018;
 PZC.craft.position.x=9+Math.sin(t*.35)*3;
 PZC.craft.position.y=3+Math.sin(t*.65)*.32;
 PZC.craft.rotation.z=Math.sin(t*.32)*.025;
 PZC.actor.position.y=Math.abs(Math.sin(t*1.7))*.025;
 PZC.actor.rotation.y=Math.sin(t*.42)*.12;
 PZC.beam.material.opacity=.07+Math.sin(t*2)*.045;
 for(const p of PZC.particles){
  p.a+=dt*p.s*.35;p.mesh.position.set(Math.cos(p.a)*p.r,p.y+Math.sin(t+p.a)*.6,Math.sin(p.a)*p.r);
 }
 for(const d of PZC.debris){
  d.mesh.position.addScaledVector(d.vel,dt);d.mesh.rotation.x+=dt*d.spin;d.mesh.rotation.y+=dt*d.spin*.7;
  if(d.mesh.position.y<.2){d.mesh.position.y=R(1,14);d.mesh.position.x=R(-16,16);d.mesh.position.z=R(-25,10)}
 }
}
function endAnimCinematic(raw){
 if(!PZC.active)return;
 const dt=Math.min(raw,.05);PZC.time+=dt;
 const c=currentShot(),s=c.shot,k=ease(Math.max(0,Math.min(1,c.local/s.dur)));
 const pos=lerp3(s.camA,s.camB,k),look=lerp3(s.lookA,s.lookB,k);
 camera.position.copy(pos);camera.lookAt(look);camera.fov=48+Math.sin(k*Math.PI)*1.8;camera.updateProjectionMatrix();
 updateStage(dt);
 const lines=s.lines||[];let li=-1;for(let i=0;i<lines.length;i++)if(c.local>=lines[i].at)li=i;
 if(li!==PZC.line||c.i!==PZC.shot){PZC.shot=c.i;if(li>=0){PZC.line=li;showSubtitle(lines[li])}else{PZC.line=-1;showSubtitle(null)}}
 const total=STORIES[EN_K].shots.reduce((a,b)=>a+b.dur,0);
 const progress=document.getElementById('pz-cine-progress');if(progress)progress.style.width=(Math.min(1,PZC.time/total)*100)+'%';
 if(PZC.time>=total)finishSequence();
}
function finishSequence(){
 if(!PZC.active)return;
 PZC.active=false;PZC.completed=true;
 try{if('speechSynthesis'in window)window.speechSynthesis.cancel()}catch(e){}
 const p=$('panel'),story=PZC.sequence;
 if(!p||!story)return;
 p.innerHTML='<div class="pz-cine-result"><div class="pz-cine-result-card">'+
  '<div class="pz-cine-result-kicker">PROJECT ZERO / FINAL REPORT</div>'+
  '<div class="pz-cine-result-title '+(EN_K==='bad'?'bad':EN_K==='true'?'true':'')+'">'+story.title+'</div>'+
  '<div class="pz-cine-result-kicker">'+story.subtitle+'</div>'+
  '<p class="pz-cine-result-desc">'+story.description+'</p>'+
  '<div class="pz-cine-stat-grid">'+
  '<div class="pz-cine-stat"><small>HOSTILES NEUTRALIZED</small><b>'+P.kills+'</b></div>'+
  '<div class="pz-cine-stat"><small>RESEARCH LOGS</small><b>'+P.logs.length+'/10</b></div>'+
  '<div class="pz-cine-stat"><small>MISSION TIME</small><b>'+Math.floor(P.time/60)+'m '+Math.floor(P.time%60)+'s</b></div>'+
  '<div class="pz-cine-stat"><small>ENDING ARCHIVE</small><b>'+P.endings.length+'/3</b></div>'+
  '</div>'+
  '<div class="pz-cine-result-actions">'+
  (EN_K==='bad'?'<button class="danger" id="pz-retry">RETRY FROM CHECKPOINT</button>':'<button id="pz-replay">REPLAY CINEMATIC</button>')+
  '<button class="secondary" id="pz-title">RETURN TO TITLE</button>'+
  '<button class="secondary" id="pz-voice">VOICE: '+(PZC.voice?'ON':'OFF')+'</button>'+
  '<button class="secondary" id="pz-close">CLOSE ARCHIVE</button>'+
  '</div></div></div>';
 const title=document.getElementById('pz-title');if(title)title.onclick=()=>{cleanupCinematic();toMenu()};
 const retryButton=document.getElementById('pz-retry');if(retryButton)retryButton.onclick=()=>{cleanupCinematic();P.dead=0;retryGame()};
 const replay=document.getElementById('pz-replay');if(replay)replay.onclick=()=>{const kind=EN_K;cleanupCinematic();G.state='end';$('hud').style.display='none';$('boss').style.display='none';startCinematic(kind)};
 const v=document.getElementById('pz-voice');if(v)v.onclick=()=>{PZC.voice=!PZC.voice;v.textContent='VOICE: '+(PZC.voice?'ON':'OFF')};
 const close=document.getElementById('pz-close');if(close)close.onclick=()=>{cleanupCinematic();toMenu()};
}
function cleanupCinematic(){
 PZC.active=false;PZC.completed=false;
 try{if('speechSynthesis'in window)window.speechSynthesis.cancel()}catch(e){}
 if(PZC.stage){disposeGroup(PZC.stage);PZC.stage=null}
 const b=PZC.backup;
 if(b){
  if(b.group)b.group.visible=b.groupVisible;if(b.dyn)b.dyn.visible=b.dynVisible;
  if(PM&&PM.g)PM.g.visible=b.playerVisible;
  scene.background=b.background||new THREE.Color(0x020306);scene.fog=b.fog||null;
  camera.position.copy(b.cameraPosition);camera.quaternion.copy(b.cameraQuaternion);
  camera.fov=b.cameraFov;camera.updateProjectionMatrix();
 }
 PZC.backup=null;PZC.actor=null;PZC.craft=null;PZC.stageObjects=null;
 const p=$('panel');if(p){p.classList.remove('pz-cinematic-mode');p.style.background='';p.style.padding='';p.style.pointerEvents='';}
}
window.pzCleanupCinematic=cleanupCinematic;
window.pzCinematicSkip=finishSequence;

const retryGame=retry;
const oldShowEnding=showEnding;
showEnding=function(kind){
 EN_K=kind||'normal';G.state='end';document.exitPointerLock&&document.exitPointerLock();
 if(!P.endings.includes(EN_K))P.endings.push(EN_K);
 save();$('hud').style.display='none';$('boss').style.display='none';
 startCinematic(EN_K);
};
const oldEndAnim=endAnim;
endAnim=function(dt){if(PZC.active)endAnimCinematic(dt);else if(!PZC.completed)oldEndAnim(dt)};

const oldBossStart=startBoss;
startBoss=function(id){
 oldBossStart(id);
 try{enhanceBoss(W&&W.boss);bossTransmission(id)}catch(e){console.warn('PZ boss cinematic:',e)}
};

/* ---------- Creature animation and proximity behaviour ---------- */
const oldUpdate=update;
update=function(raw){
 oldUpdate(raw);
 const dt=raw,t=typeof W!=='undefined'&&W?W.t:0;
 if(W&&W.enemies){
  for(const e of W.enemies){
   const q=e.__pzCineDetail;if(!q||e.dead)continue;
   const phase=t*1.9+q.phase,breath=1+.035*Math.sin(phase);
   q.root.scale.set(1,breath,1);
   for(let i=0;i<q.parts.plates.length;i++){
    const m=q.parts.plates[i];if(m.material&&m.material.emissiveIntensity!==undefined)m.material.emissiveIntensity=.5+.25*Math.sin(phase+i*.7);
   }
   for(let i=0;i<q.parts.tendrils.length;i++){
    q.parts.tendrils[i].rotation.x=Math.sin(phase*.7+i)*.13;
    q.parts.tendrils[i].rotation.z=Math.cos(phase*.6+i)*.17;
   }
   for(let i=0;i<q.parts.spines.length;i++)q.parts.spines[i].rotation.x=Math.sin(phase+i)*.035;
   for(let i=0;i<q.parts.eyes.length;i++){
    const pulse=.78+.22*(.5+.5*Math.sin(phase*2+i));
    q.parts.eyes[i].scale.setScalar(pulse);
   }
   q.roar-=dt;
   if(q.roar<=0&&G.state==='play'&&Math.hypot(e.pos.x-PL.x,e.pos.z-PL.z)<13){
    q.roar=7+Math.random()*7;
    try{sfx('growl')}catch(err){}
   }
  }
 }
 if(W&&W.boss&&!W.boss.dead){
  const fx=PZC.bossFx.get(W.boss);
  if(fx){
   const b=W.boss,p=t*.8+fx.phase;fx.group.rotation.y+=dt*.3;
   fx.aura.scale.setScalar(1+.06*Math.sin(p*2));
   fx.light.intensity=1.0+.45*Math.sin(p*2.2);
   fx.orbit.forEach((n,i)=>{const a=p+i*Math.PI*2/fx.orbit.length,r=b.r*1.35;n.position.set(Math.cos(a)*r,b.cy+Math.sin(a*1.7)*.5,Math.sin(a)*r)});
  }
 }
};

/* ---------- Research log transmissions and return cleanup ---------- */
const oldInteract=interact;
interact=function(){
 const before=P.logs.length;oldInteract();
 if(P.logs.length>before&&G.state==='play'){
  const texts=[
   '기록이 하나 더 확보됐어. 이 실험은 우리가 알고 있던 것보다 훨씬 오래됐어.',
   '승무원 식당에서 시작된 감염... 누군가 첫 사건을 숨겼어.',
   '냉동 캡슐의 번호가 전부 지워져 있어. 사람을 물건처럼 취급한 거야.',
   'OVERMIND가 실험을 가속했다고? 이제 시스템 자체를 믿을 수 없어.',
   '슬라임이 기억을 갖고 있다고 적혀 있어. 그 생명체도 희생자였을지 몰라.',
   '선박 전체가 생체 회로라면, 이곳 어디에도 완전한 안전지대는 없어.',
   'ZERO가 모든 실험체의 데이터를 갖고 있어. 마지막 기록을 찾아야 해.',
   'SUBJECT-100... 이 이름을 어디선가 본 것 같아.',
   '지구로 생명 데이터를 보내는 게 진짜 목적이었어. 왜 이 사실을 숨겼지?',
   '마지막 기록을 찾았어. 이제 ZERO CORE로 가서 모든 걸 끝내자.'
  ];
  radio('SHIP AI',texts[Math.min(P.logs.length-1,texts.length-1)],5200);
 }
};
const oldToMenu=toMenu;
toMenu=function(){cleanupCinematic();oldToMenu()};
const oldNewGame=newGame;
newGame=function(){cleanupCinematic();oldNewGame()};

/* Keyboard: line skipping is optional, full skip is Enter. */
document.addEventListener('keydown',e=>{
 if(!PZC.active)return;
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();finishSequence()}
 if(e.code==='KeyV'){PZC.voice=!PZC.voice;try{if(!PZC.voice&&'speechSynthesis'in window)window.speechSynthesis.cancel()}catch(err){}}
},true);

window.addEventListener('beforeunload',()=>{try{if('speechSynthesis'in window)window.speechSynthesis.cancel()}catch(e){}});
})();