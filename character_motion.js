/* PROJECT ZERO — CHARACTER HAND & INTERACTION ANIMATION
   Non-weapon character motion: locomotion, landing, dodge, and device interaction. */
(() => {
'use strict';
if (window.__PZ_CHARACTER_MOTION__) return;
window.__PZ_CHARACTER_MOTION__ = true;

const state={time:0,action:0,actionKind:'scan',lastY:0,wasGrounded:true,landing:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const accents=[];
const mat=(color,emissive=0)=>new THREE.MeshStandardMaterial({
 color,metalness:.72,roughness:.3,emissive:color,emissiveIntensity:emissive
});
function decorateArms(){
 if(!(typeof PM!=='undefined'?PM:null)||!PM.armL||!PM.armR)return;
 if(PM.__pzDecorated)return;
 PM.__pzDecorated=true;
 const cuff=mat(0x263b48,.22),glow=mat(0x00e9df,1.1);
 [PM.armL,PM.armR].forEach((arm,i)=>{
  const band=new THREE.Mesh(new THREE.BoxGeometry(.215,.12,.235),cuff);
  band.position.set(0,-.12,.005);arm.add(band);
  const strip=new THREE.Mesh(new THREE.BoxGeometry(.222,.025,.242),glow);
  strip.position.set(0,-.13,.012);arm.add(strip);
  const knuckle=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.2),mat(0x354956,.15));
  knuckle.position.set(0,-.66,.015);arm.add(knuckle);
  accents.push({arm,band,strip,knuckle,side:i?1:-1});
 });
}
function trigger(kind){
 state.action=.72;
 state.actionKind=kind;
}
addEventListener('keydown',e=>{
 if(e.repeat||!(typeof G!=='undefined'?G:null)||G.state!=='play')return;
 if(e.code==='KeyF')trigger('interact');
 else if(e.code==='KeyH')trigger('med');
 else if(e.code==='Space')trigger('jump');
 else if(e.code==='ShiftLeft')trigger('dodge');
});
function animate(dt){
 if(!(typeof PM!=='undefined'?PM:null)||!PM.armL||!PM.armR||!(typeof G!=='undefined'?G:null))return;
 decorateArms();
 const g=G,walking=!!(g.K&&(g.K.KeyW||g.K.KeyA||g.K.KeyS||g.K.KeyD));
 const sprint=walking&&!!(g.K.KeyShiftLeft||g.K.ShiftLeft);
 const t=state.time;
 state.action=Math.max(0,state.action-dt);
 const pulse=Math.sin(t*(sprint?15:walking?10:2.2));
 const idle=Math.sin(t*1.35)*.018;
 const bob=walking?pulse*(sprint?.19:.11):idle;
 const dodge=g.dodgeT>0,air=(typeof PL!=='undefined'&&PL.y>.08);
 if(!state.wasGrounded&&!air)state.landing=.22;
 state.wasGrounded=!air;
 state.landing=Math.max(0,state.landing-dt);
 const land=state.landing>0?Math.sin((.22-state.landing)/.22*Math.PI)*.2:0;
 let lx=-1.3+(walking?-bob:bob*.25)-land;
 let rx=-1.3+(walking?bob:-bob*.25)-land;
 let lz=-.04+(walking?-.08:0),rz=.04+(walking?.08:0);
 if(sprint){lx-=.12;rx-=.12}
 if(dodge){lx-=.42;rx-=.32;lz-=.18;rz+=.18}
 if(air){lx-=.16;rx-=.16}
 const a=state.action/.72,ease=a*a*(3-2*a);
 if(state.actionKind==='interact'){
  rx+=ease*1.15;rz-=ease*.16;lx+=ease*.12;
 }else if(state.actionKind==='med'){
  lx+=ease*.75;rx+=ease*.75;rz-=ease*.1;
 }else if(state.actionKind==='jump'){
  lx-=ease*.25;rx-=ease*.25;
 }else if(state.actionKind==='dodge'){
  lx-=ease*.3;rx-=ease*.3;
 }
 PM.armL.rotation.x+=(lx-PM.armL.rotation.x)*Math.min(1,dt*13);
 PM.armR.rotation.x+=(rx-PM.armR.rotation.x)*Math.min(1,dt*13);
 PM.armL.rotation.z+=(lz-PM.armL.rotation.z)*Math.min(1,dt*13);
 PM.armR.rotation.z+=(rz-PM.armR.rotation.z)*Math.min(1,dt*13);
 PM.armL.rotation.y+=(-.025-PM.armL.rotation.y)*Math.min(1,dt*8);
 PM.armR.rotation.y+=(.025-PM.armR.rotation.y)*Math.min(1,dt*8);
 accents.forEach((o,i)=>{
  o.strip.material.emissiveIntensity=.75+.25*Math.sin(t*3+i);
 });
}
const oldBuild=window.buildPlayer;
if(typeof oldBuild==='function')window.buildPlayer=function(){
 const result=oldBuild.apply(this,arguments);decorateArms();return result;
};
const oldUpdate=window.update;
if(typeof oldUpdate==='function')window.update=function(raw){
 const result=oldUpdate.apply(this,arguments);
 if(G&&G.state==='play'){
  const dt=Math.min(raw||0,.05);state.time+=dt;animate(dt);
 }
 return result;
};
console.info('[PROJECT ZERO] Character hand and interaction animation online');
})();