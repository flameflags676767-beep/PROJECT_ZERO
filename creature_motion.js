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
  const hp=this.hp;
  const result=old.apply(this,arguments);
  if(this.hp<hp&&!this.dead){
   const s=this.__pzMotion||(this.__pzMotion={});
   s.hit=.2;
  }
  return result;
 };
 e.__pzMotionHook=true;
}
if(typeof originalSpawn==='function'){
 window.spawnEnemy=function(){
  const e=originalSpawn.apply(this,arguments);
  installHitFeedback(e);
  return e;
 };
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
}
const previousUpdate=window.update;
if(typeof previousUpdate==='function'){
 window.update=function(raw){
  const result=previousUpdate.apply(this,arguments);
  if(typeof G!=='undefined'&&G.state==='play'&&typeof W!=='undefined'&&W.enemies){
   const dt=cl(raw||0,0,.05),time=W.t||0;
   for(const e of W.enemies){installHitFeedback(e);animateCreature(e,dt,time)}
  }
  return result;
 };
}
console.info('[PROJECT ZERO] Detailed creature motion online');
})();