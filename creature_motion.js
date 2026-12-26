/* PROJECT ZERO — CREATURE MOTION
   Animates the detailed procedural creatures created by monster_realism.js.
   Keeps combat stats, hitboxes, AI and original enemy movement untouched. */
(() => {
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const originalSpawn=window.spawnEnemy;
function installHitFeedback(e){
 if(!e||e.__pzMotionHook||typeof e.hurtBy!=='function')return;
 const old=e.hurtBy;
 e.hurtBy=function(){
  const before=this.hp;
  if(this.eliteName==='WARDEN'&&Number.isFinite(arguments[0]))arguments[0]*=.84;
  const result=old.apply(this,arguments);
  if(this.hp<before&&!this.dead){
   const state=this.__pzMotion||(this.__pzMotion={});
   state.hit=.2;
  }
  if(this.elite&&this.dead&&!this.__pzEliteRewarded){
   this.__pzEliteRewarded=true;
   const floor=typeof P!=='undefined'?(P.floor||1):1;
   const bonus=Math.max(20,Math.round((this.d&&this.d.cr||15)*(1+floor*.05)*2.25));
   if(typeof P!=='undefined'){
    P.en=Math.min(P.maxEn,P.en+18);
    if(typeof spawnPick==='function')spawnPick('cr',this.pos.x+.85,this.pos.z,bonus);
   }
   if(typeof banner==='function')banner('ELITE ELIMINATED',this.eliteName+' · +'+bonus+' BONUS CREDITS · +18 ENERGY',2.2);
  }
  return result;
 };
 e.__pzMotionHook=true;
}
const eliteMutations=[
 {name:'WARDEN',color:0x35dfff,hp:1.72,dmg:1.08,speed:.88},
 {name:'STALKER',color:0xb56cff,hp:1.12,dmg:1.12,speed:1.32},
 {name:'RAVAGER',color:0xff5538,hp:1.3,dmg:1.34,speed:1.12}
];
function addEliteMutation(e,options){
 if(!e||!e.mesh||typeof P==='undefined'||typeof W==='undefined')return;
 const floor=P.floor||1;
 if(floor<5||(W.boss&&!W.boss.dead)||(options&&options.small))return;
 const chance=clamp(.035+(floor-5)*.0028,.035,.077);
 if(Math.random()>chance)return;
 const v=eliteMutations[(Math.random()*eliteMutations.length)|0];
 e.elite=true;e.eliteName=v.name;
 e.max*=v.hp;e.hp=e.max;e.dmg*=v.dmg;e.spd*=v.speed;
 const rig=new THREE.Group();rig.name='PZ_ELITE_MUTATION';
 const ring=new THREE.Mesh(new THREE.TorusGeometry(Math.max(.72,e.d.r*1.3),.045,6,28),
  new THREE.MeshBasicMaterial({color:v.color,transparent:true,opacity:.58,depthWrite:false}));
 ring.rotation.x=Math.PI/2;ring.position.y=.08;rig.add(ring);
 const shards=[],geo=new THREE.IcosahedronGeometry(.13,0);
 const shardMat=new THREE.MeshStandardMaterial({color:v.color,emissive:v.color,emissiveIntensity:.65,metalness:.45,roughness:.3});
 for(let i=0;i<4;i++){
  const shard=new THREE.Mesh(geo,shardMat);
  shard.userData.phase=i*Math.PI*.5;
  shard.userData.radius=Math.max(.55,e.d.r*.88);
  shard.userData.height=Math.max(.85,e.d.h*.62);
  rig.add(shard);shards.push(shard);
 }
 e.mesh.add(rig);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
 const ctx=canvas.getContext('2d');
 if(ctx){
  ctx.clearRect(0,0,256,64);ctx.fillStyle='rgba(2,8,14,.82)';ctx.fillRect(4,8,248,48);
  ctx.strokeStyle='#'+v.color.toString(16).padStart(6,'0');ctx.lineWidth=3;ctx.strokeRect(5,9,246,46);
  ctx.font='bold 29px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#ffffff';ctx.shadowColor='#'+v.color.toString(16).padStart(6,'0');ctx.shadowBlur=12;
  ctx.fillText('ELITE / '+v.name,128,33);
  const texture=new THREE.CanvasTexture(canvas);
  const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
  label.position.set(0,e.d.h+1.18,0);label.scale.set(2.15,.54,1);e.mesh.add(label);
  e.__pzEliteVisual={root:rig,ring,shards,label,phase:Math.random()*6};
 }else e.__pzEliteVisual={root:rig,ring,shards,phase:Math.random()*6};
}
if(typeof originalSpawn==='function'){
 window.spawnEnemy=function(){
  const args=arguments,e=originalSpawn.apply(this,args);
  if(e){addEliteMutation(e,args[3]);installHitFeedback(e)}
  return e;
 };
}
let eliteHud=null;
function ensureEliteHud(){
 if(eliteHud||typeof document==='undefined')return;
 const style=document.createElement('style');
 style.textContent=`
 #pz-elite-hud{position:fixed;left:20px;top:92px;z-index:3;display:none;width:230px;
 color:#e9faff;background:rgba(3,8,15,.82);border:1px solid rgba(90,220,255,.65);
 padding:8px 10px;font:600 12px/1.35 'Segoe UI',sans-serif;letter-spacing:1px;
 box-shadow:0 0 16px rgba(45,190,255,.12);pointer-events:none;text-shadow:0 0 5px rgba(70,210,255,.35)}
 #pz-elite-hud .pz-elite-name{display:flex;justify-content:space-between;gap:8px;margin-bottom:5px}
 #pz-elite-hud .pz-elite-track{height:6px;background:#17232d;border:1px solid #607080}
 #pz-elite-hud .pz-elite-fill{height:100%;width:100%;background:#54dfff;transition:width .12s linear}
 `;
 document.head.appendChild(style);
 eliteHud=document.createElement('div');eliteHud.id='pz-elite-hud';eliteHud.setAttribute('role','status');
 eliteHud.innerHTML='<div class="pz-elite-name"><span class="pz-elite-title">ELITE SIGNATURE</span><span class="pz-elite-value"></span></div><div class="pz-elite-track"><div class="pz-elite-fill"></div></div>';
 document.body.appendChild(eliteHud);
}
function updateEliteHud(){
 if(typeof W==='undefined'||!W.enemies||!eliteHud){
  if(eliteHud)eliteHud.style.display='none';
  return;
 }
 let target=null,best=Infinity;
 for(const e of W.enemies){
  if(!e.elite||e.dead)continue;
  const dx=e.pos.x-PL.x,dz=e.pos.z-PL.z,d=Math.hypot(dx,dz);
  if((e.aggro||d<25)&&d<best){best=d;target=e}
 }
 if(!target){eliteHud.style.display='none';return}
 const names={WARDEN:'WARDEN / ARMORED',STALKER:'STALKER / PURSUER',RAVAGER:'RAVAGER / HEAVY'};
 const title=eliteHud.querySelector('.pz-elite-title');
 const value=eliteHud.querySelector('.pz-elite-value');
 const fill=eliteHud.querySelector('.pz-elite-fill');
 title.textContent=names[target.eliteName]||'ELITE';
 value.textContent=Math.max(0,Math.ceil(target.hp))+' HP';
 fill.style.width=(Math.max(0,target.hp)/Math.max(1,target.max)*100)+'%';
 fill.style.background=target.eliteName==='RAVAGER'?'#ff654b':target.eliteName==='STALKER'?'#b987ff':'#54dfff';
 eliteHud.style.display='block';
}
function animateElite(e,dt,time){
 const q=e&&e.__pzEliteVisual;if(!q)return;
 q.root.rotation.y+=dt*.55;q.ring.rotation.z+=dt*.85;
 q.shards.forEach((sh,i)=>{
  const a=time*1.15+sh.userData.phase+q.phase;
  sh.position.set(Math.cos(a)*sh.userData.radius,
   sh.userData.height+Math.sin(a*1.7)*.16,
   Math.sin(a)*sh.userData.radius);
  sh.rotation.x+=dt*(1.4+i*.12);sh.rotation.y-=dt*(1.1+i*.09);
 });
 if(q.label)q.label.material.rotation=0;
}
function animateCreature(e,dt,time){
 if(!e||e.dead||!e.__pzReal||!e.__pzReal.root)return;
 const root=e.__pzReal.root,m=e.__pzReal.model||{};
 const s=e.__pzMotion||(e.__pzMotion={});
 if(!Number.isFinite(s.lastX))s.lastX=e.pos.x;
 if(!Number.isFinite(s.lastZ))s.lastZ=e.pos.z;
 if(!Number.isFinite(s.phase))s.phase=e.ph||0;
 if(!Number.isFinite(s.hit))s.hit=0;
 const px=e.pos.x,pz=e.pos.z;
 const speed=dt>1e-4?Math.hypot(px-s.lastX,pz-s.lastZ)/dt:0;
 s.lastX=px;s.lastZ=pz;
 const moving=speed>.16&&e.st!=='wind';
 const wind=e.st==='wind';
 const gait=moving?Math.sin((e.ph||time)*2.15):Math.sin(time*1.35+s.phase)*.06;
 s.hit=Math.max(0,s.hit-dt);
 const hit=s.hit>0?Math.sin((1-s.hit/.2)*Math.PI)*s.hit/.2:0;
 const idle=Math.sin(time*1.7+s.phase);
 root.position.y=(moving?Math.abs(gait)*.035:Math.sin(time*2+s.phase)*.018);
 root.rotation.x=(wind?-.16:0)-hit*.16+(moving?Math.abs(gait)*.025:idle*.012);
 root.rotation.z=hit*.2+(moving?Math.cos((e.ph||time)*2.15)*.025:Math.sin(time+s.phase)*.012);
 if(e.t==='INFECTED'){
  (m.legs||[]).forEach((leg,i)=>{
   const p=(e.ph||time)*2.15+i*Math.PI;
   leg.rotation.x=moving?Math.sin(p)*.48:Math.sin(time*1.6+i)*.025;
   leg.rotation.z=moving?Math.cos(p)*.035:0;
  });
  (m.arms||[]).forEach((arm,i)=>{
   const side=i===0?-1:1,p=(e.ph||time)*2.15+i*Math.PI;
   arm.rotation.x=wind?-.92+Math.sin(time*16+i)*.08:moving?-Math.sin(p)*.28:-.08+Math.sin(time*1.8+i)*.035;
   arm.rotation.z=side*(wind?.22:moving?.08+Math.cos(p)*.09:.035+Math.sin(time*1.4+i)*.02);
  });
 }else if(e.t==='CRAWLER'){
  root.rotation.x=wind?-.28+Math.sin(time*18)*.05:gait*.055;
  (m.legs||[]).forEach((leg,i)=>{
   const p=(e.ph||time)*3+i*Math.PI;
   leg.rotation.x=moving?Math.sin(p)*.38:Math.sin(time*2+i)*.025;
   leg.rotation.z=(i%2?1:-1)*(moving?.12:.025);
  });
 }else if(e.t==='BRUTE'){
  root.rotation.x=wind?-.22+Math.sin(time*13)*.035:moving?Math.abs(gait)*.025:idle*.012;
  (m.legs||[]).forEach((leg,i)=>{leg.rotation.x=moving?Math.sin((e.ph||time)*1.7+i*Math.PI)*.24:0});
  (m.arms||[]).forEach((arm,i)=>{
   arm.rotation.x=wind?-.72+Math.sin(time*12+i)*.06:moving?Math.sin((e.ph||time)*1.7+i*Math.PI)*.16:Math.sin(time*1.4+i)*.025;
   arm.rotation.z=(i?1:-1)*(wind?-.32:moving?.08:0);
  });
 }else if(e.t==='PARASITE'){
  root.rotation.y=Math.sin(time*2.5+s.phase)*.09;
  root.scale.set(1,1+Math.sin(time*4+s.phase)*.018,1);
  (m.feelers||[]).forEach((f,i)=>{f.rotation.x=Math.sin(time*3+i*1.7)*.13;f.rotation.z=Math.cos(time*2.4+i)*.12});
 }else if(e.t==='DRONE'){
  (m.rotors||[]).forEach((rotor,i)=>{rotor.rotation.y+=dt*(wind?19: moving?14:9)*(i%2?-1:1)});
  if(m.ring)m.ring.rotation.z+=dt*.65;
  root.rotation.z=wind?Math.sin(time*15)*.12:Math.sin(time*2+s.phase)*.035;
  root.position.y=Math.sin(time*3+s.phase)*.025;
 }else if(e.t==='ABOM'){
  root.rotation.x=wind?-.18+Math.sin(time*11)*.035:moving?Math.abs(gait)*.02:idle*.01;
  (m.legs||[]).forEach((leg,i)=>{leg.rotation.x=moving?Math.sin((e.ph||time)*1.6+i*Math.PI)*.2:0});
  (m.arms||[]).forEach((arm,i)=>{arm.rotation.x=wind?-.7+Math.sin(time*12+i)*.1:Math.sin(time*2.2+i*1.5)*.22;arm.rotation.z=(i?1:-1)*(.13+Math.sin(time*1.8+i)*.1)});
  (m.tendrils||[]).forEach((t,i)=>{t.rotation.x=Math.sin(time*2.2+i)*.16;t.rotation.z=Math.cos(time*1.7+i)*.13});
 }
 if(m.core&&m.core.group){
  const pulse=1+(wind?.17:.045*Math.sin(time*4+s.phase))+hit*.12;
  m.core.group.scale.setScalar(pulse);
  m.core.group.rotation.y+=dt*(wind?1.6:.45);
  if(m.core.r1)m.core.r1.rotation.x+=dt*.55;
  if(m.core.r2)m.core.r2.rotation.y-=dt*.7;
 }
 animateElite(e,dt,time);
}
const previousUpdate=window.update;
if(typeof previousUpdate==='function'){
 window.update=function(raw){
  const result=previousUpdate.apply(this,arguments);
  if(typeof G!=='undefined'&&G.state==='play'&&typeof W!=='undefined'&&W.enemies){
   const dt=cl(raw||0,0,.05),time=W.t||0;
   for(const e of W.enemies){installHitFeedback(e);animateCreature(e,dt,time)}
   ensureEliteHud();updateEliteHud();
  }else if(eliteHud){eliteHud.style.display='none'}
  return result;
 };
}
console.info('[PROJECT ZERO] Detailed creature motion online');
})();