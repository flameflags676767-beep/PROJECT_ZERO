/* PROJECT ZERO — COMBAT & CINEMATIC PRESENTATION PASS
   Cosmetic-only enemy attack posing, camera-space hands, reload choreography,
   and independent sector lighting. No gameplay damage or enemy AI rules changed. */
(() => {
'use strict';
if (window.__PZ_COMBAT_POLISH__) return;
window.__PZ_COMBAT_POLISH__ = true;

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mat=(color,metalness=.55,roughness=.38,emissive=0,ei=0)=>{
 const m=new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:ei});
 return m;
};
const box=(parent,geoMat,scale,pos)=>{
 const m=new THREE.Mesh(new THREE.BoxGeometry(...scale),geoMat);
 m.position.set(...pos);parent.add(m);return m;
};
const cyl=(parent,geoMat,rt,rb,h,pos,seg=12)=>{
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),geoMat);
 m.position.set(...pos);parent.add(m);return m;
};
const sph=(parent,geoMat,scale,pos)=>{
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),geoMat);
 m.scale.set(...scale);m.position.set(...pos);parent.add(m);return m;
};

/* ---------- First-person view model ---------- */
let viewRoot=null, viewWeapon=null, leftArm=null, rightArm=null, magazine=null, slide=null;
let currentWeapon='', lastReload=0, reloadStart=0, reloadDuration=1, weaponSwap=0;
let bobClock=0, fireKick=0, lastFloor=-1;
const vmMats={
 suit:mat(0x18232d,.78,.3,0x06121a,.2),
 glove:mat(0x263744,.62,.34,0x0a1b25,.12),
 trim:mat(0x4c6472,.85,.22,0x163746,.3),
 cyan:mat(0x25dfff,.42,.22,0x12cfff,2.1),
 amber:mat(0xffb34d,.48,.24,0xff6a18,1.1),
 dark:mat(0x090f16,.82,.3),
 steel:mat(0x778b9a,.9,.24),
};
function makeHand(side){
 const g=new THREE.Group();
 const sleeve=box(g,vmMats.suit,[.19,.38,.2],[0,-.17,0]);
 sleeve.rotation.z=side*.12;
 const cuff=box(g,vmMats.trim,[.205,.07,.21],[0,-.31,-.005]);
 const palm=sph(g,vmMats.glove,[.105,.09,.13],[0,.035,-.04]);
 const fingers=[];
 for(let i=0;i<4;i++){
  const f=box(g,vmMats.glove,[.035,.105,.045],[-.066+i*.044,-.045,-.135]);
  f.rotation.x=-.18;fingers.push(f);
 }
 const thumb=box(g,vmMats.glove,[.045,.09,.05],[side*.12,.005,-.07]);thumb.rotation.z=-side*.55;
 const knuckle=sph(g,vmMats.trim,[.11,.025,.035],[0,.075,-.1]);
 g.userData={sleeve,cuff,palm,fingers,thumb,knuckle,side};
 return g;
}
function makeViewWeapon(id){
 const g=new THREE.Group(),d=WD[id]||WD.AK;
 const accent=id==='PLASMA'?vmMats.cyan:id==='HELL'?vmMats.amber:vmMats.trim;
 const body=mat(id==='SNIPER'?0x222638:id==='PLASMA'?0x132b38:0x202932,.84,.27);
 box(g,body,[.16,.16,.56],[0,0,-.12]);
 box(g,vmMats.dark,[.19,.09,.28],[0,-.09,-.06]);
 box(g,vmMats.steel,[.17,.035,.23],[0,.09,-.12]);
 const muzzle=cyl(g,vmMats.dark,.047,.058,.26,[0,.005,-.48],16);muzzle.rotation.x=Math.PI/2;
 cyl(g,accent,.065,.065,.035,[0,.005,-.61],16).rotation.x=Math.PI/2;
 box(g,accent,[.025,.025,.31],[0,.095,-.24]);
 box(g,vmMats.dark,[.09,.2,.13],[0,-.17,.035]).rotation.x=-.18;
 magazine=box(g,vmMats.dark,[.095,.18,.12],[0,-.19,-.13]);
 box(g,vmMats.trim,[.1,.025,.18],[0,.13,-.13]);
 if(id==='SNIPER'){
  cyl(g,vmMats.dark,.075,.075,.24,[0,.19,-.1],16);
  box(g,vmMats.cyan,[.07,.018,.018],[0,.27,-.1]);
 }else if(id==='PLASMA'){
  for(let i=0;i<3;i++){const ring=cyl(g,vmMats.cyan,.095,.095,.035,[0,.015,-.19-i*.12],20);ring.rotation.x=Math.PI/2;}
  box(g,vmMats.cyan,[.04,.035,.22],[.11,.015,-.2]);
 }else if(id==='HELL'){
  for(let i=0;i<2;i++)cyl(g,vmMats.steel,.045,.045,.34,[i?-.055:.055,-.005,-.39],12).rotation.x=Math.PI/2;
 }
 const rail=box(g,vmMats.trim,[.035,.035,.36],[.095,.11,-.12]);
 const sight=sph(g,accent,[.035,.025,.035],[0,.17,-.12]);
 g.userData={id,body,muzzle,magazine,rail,sight,accent};
 return g;
}
function initViewModel(){
 if(!camera||viewRoot)return;
 viewRoot=new THREE.Group();viewRoot.name='PZ_FIRST_PERSON_ARMS';
 leftArm=makeHand(-1);rightArm=makeHand(1);
 leftArm.position.set(-.37,-.34,-.78);
 rightArm.position.set(.39,-.32,-.72);
 viewRoot.add(leftArm,rightArm);
 viewWeapon=makeViewWeapon(P.cur||'AK');
 viewWeapon.position.set(.22,-.27,-.83);
 viewWeapon.rotation.set(-.025,-.035,-.025);
 viewRoot.add(viewWeapon);
 camera.add(viewRoot);
 viewRoot.visible=false;
}
function swapViewWeapon(){
 if(!viewRoot||!camera)return;
 if(viewWeapon)viewRoot.remove(viewWeapon);
 viewWeapon=makeViewWeapon(P.cur||'AK');
 viewWeapon.position.set(.22,-.27,-.83);
 viewWeapon.rotation.set(-.025,-.035,-.025);
 viewRoot.add(viewWeapon);
 currentWeapon=P.cur;
 weaponSwap=.22;
}
function animateViewModel(dt){
 if(!viewRoot||!camera||!G||!P)return;
 const d=WD[P.cur]||WD.AK;
 const firstPerson=!!(G.state==='play'&&G.aim&&d.gun);
 viewRoot.visible=firstPerson;
 if(firstPerson){
  // Switch to a true eye-level camera only while aiming; restore the shoulder camera otherwise.
  camera.position.set(PL.x,PL.y+1.62,PL.z);
  camera.rotation.set(G.pitch,G.yaw,0);
  if(PM&&PM.g)PM.g.visible=false;
 }else if(PM&&PM.g){PM.g.visible=true}
 if(P.cur!==currentWeapon)swapViewWeapon();
 if(!firstPerson)return;
 const moving=!!(G.K.KeyW||G.K.KeyA||G.K.KeyS||G.K.KeyD);
 bobClock+=dt*(moving?10:2);
 weaponSwap=Math.max(0,weaponSwap-dt);
 const bob=moving?Math.sin(bobClock)*.012:Math.sin(bobClock)*.003;
 viewRoot.position.set(0,bob,0);
 viewRoot.rotation.set(moving?Math.sin(bobClock*.5)*.012:0,0,moving?Math.cos(bobClock)*.009:0);
 fireKick=Math.max(0,fireKick-dt*5.8);
 const kick=fireKick;
 if(viewWeapon){
  viewWeapon.position.z=-.83+kick*.075;
  viewWeapon.rotation.x=-.025-kick*.11;
  viewWeapon.rotation.y=-.035;
 }
 if(G.fireFlash>0)fireKick=Math.max(fireKick,.34);
 const reload=G.reloadT>0;
 if(reload){
  const p=clamp(1-G.reloadT/Math.max(.1,reloadDuration),0,1);
  const drop=Math.sin(clamp(p/.34,0,1)*Math.PI*.5);
  const insert=clamp((p-.48)/.32,0,1);
  const settle=clamp((p-.8)/.2,0,1);
  if(viewWeapon){
   viewWeapon.rotation.x=-.025-drop*.42+settle*.42;
   viewWeapon.rotation.z=-.025-drop*.16+settle*.16;
   viewWeapon.position.y=-.27-drop*.11+settle*.11;
   const mag=viewWeapon.userData.magazine;
   if(mag){mag.position.y=-.19-drop*.2+insert*.2;mag.rotation.x=drop*.45*(1-insert);}
  }
  leftArm.position.x=-.37+Math.sin(p*Math.PI)*.11;
  leftArm.position.y=-.34-drop*.08+insert*.08;
  leftArm.rotation.x=-.12+Math.sin(p*Math.PI)*.18;
  rightArm.rotation.x=-.04+drop*.08;
 }else{
  if(viewWeapon){viewWeapon.rotation.x+=( -.025-viewWeapon.rotation.x)*Math.min(1,dt*12);viewWeapon.rotation.z+=( -.025-viewWeapon.rotation.z)*Math.min(1,dt*12);viewWeapon.position.y+=(-.27-viewWeapon.position.y)*Math.min(1,dt*12)}
  leftArm.position.x+=(-.37-leftArm.position.x)*Math.min(1,dt*10);
  leftArm.position.y+=(-.34-leftArm.position.y)*Math.min(1,dt*10);
  leftArm.rotation.x+=(-.08-leftArm.rotation.x)*Math.min(1,dt*10);
  rightArm.rotation.x+=(-.04-rightArm.rotation.x)*Math.min(1,dt*10);
 }
}
function animateThirdPersonReload(){
 if(!PM||!PM.slot||!PM.armL||!PM.armR)return;
 if(G.reloadT>0){
  const p=clamp(1-G.reloadT/Math.max(.1,reloadDuration),0,1);
  PM.armL.rotation.x=-1.3-Math.sin(p*Math.PI)*.45;
  PM.armR.rotation.x=-1.3+Math.sin(p*Math.PI)*.12;
  PM.slot.rotation.z=-Math.sin(p*Math.PI)*.12;
 }else{
  PM.armL.rotation.x+=(-1.3-PM.armL.rotation.x)*.2;
  PM.armR.rotation.x+=(-1.3-PM.armR.rotation.x)*.2;
  PM.slot.rotation.z*=.8;
 }
}

/* ---------- Per-archetype monster attack posing ---------- */
const enemyRig=new WeakMap();
function attachEnemyRig(e){
 if(!e||!e.mesh||enemyRig.has(e))return;
 const root=new THREE.Group();root.name='PZ_CREATURE_ANIMATION_RIG';
 const organic=mat(e.t==='DRONE'?0x394653:0x493b3d,.52,.44,e.d.col||0x557766,.12);
 const edge=mat(0x202a31,.82,.28,e.d.col||0x335544,.35);
 const arms=[];
 if(e.t==='DRONE'){
  const rotor=new THREE.Group();root.add(rotor);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2;
   const blade=box(rotor,edge,[.55,.035,.09],[Math.cos(a)*.52,.12,Math.sin(a)*.52]);
   blade.rotation.y=-a;
  }
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.68,.035,8,28),new THREE.MeshBasicMaterial({color:0x64eaff,transparent:true,opacity:.7}));
  halo.rotation.x=Math.PI/2;root.add(halo);
  enemyRig.set(e,{root,rotor,halo,arms,organic,edge});
 }else{
  const count=e.t==='ABOM'?4:2;
  for(let i=0;i<count;i++){
   const side=i%2?1:-1,upper=new THREE.Group();
   upper.position.set(side*(e.t==='CRAWLER'?.38:e.d.r*.68),e.t==='CRAWLER'?.42:e.d.h*.68,0);
   const length=e.t==='BRUTE'||e.t==='ABOM'?.9:.58;
   box(upper,organic,[.22,length,.24],[0,-length*.48,0]);
   sph(upper,edge,[.16,.17,.16],[0,-length,0]);
   const claw=box(upper,edge,[.16,.28,.17],[side*.04,-length-.18,.03]);
   claw.rotation.x=-.22;
   e.mesh.add(upper);arms.push(upper);
  }
  const core=sph(root,mat(e.d.col||0x779966,.2,.4,e.d.col||0x446644,.55),[.13,.13,.13],[0,e.t==='CRAWLER'?.65:e.d.h*.54,.12]);
  const jaw=box(root,edge,[.22,.08,.13],[0,e.t==='CRAWLER'?.48:e.d.h*.82,.2]);
  enemyRig.set(e,{root,arms,core,jaw,organic,edge});
 }
 e.mesh.add(root);
}
function animateEnemyRig(dt){
 if(!W||!W.enemies)return;
 for(const e of W.enemies){
  if(e.dead)continue;
  let rig=enemyRig.get(e);if(!rig){attachEnemyRig(e);rig=enemyRig.get(e)}
  if(!rig)continue;
  const t=W.t||0,wind=e.st==='wind',moving=e.st==='chase';
  if(e.t==='DRONE'){
   rig.rotor.rotation.y+=dt*(wind?17: moving?12:7);
   rig.halo.rotation.z+=dt*1.2;
   rig.root.position.y=Math.sin(t*5+e.ph)*.055;
   rig.root.rotation.z=wind?Math.sin(t*18)*.22:Math.sin(t*2+e.ph)*.06;
   continue;
  }
  const phase=wind?1:0,walk=moving?Math.sin(e.ph*2.1):Math.sin(t*1.4+e.ph)*.08;
  if(e.t==='CRAWLER'){
   rig.root.rotation.x=wind?-.48+Math.sin(t*22)*.08:walk*.09;
   rig.root.scale.set(1+(wind?.12:0),1-(wind?.18:0),1+(wind?.12:0));
   rig.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.2+walk*.35+phase*.55);a.rotation.x=wind?-.75:walk*.22});
  }else if(e.t==='BRUTE'){
   rig.root.rotation.x=wind?-.28:walk*.035;
   rig.arms.forEach((a,i)=>{a.rotation.x=wind?-.95+Math.sin(t*17)*.08:walk*.22;a.rotation.z=(i?1:-1)*(wind?-.48:.08+walk*.1)});
  }else if(e.t==='PARASITE'){
   rig.root.rotation.y=Math.sin(t*3+e.ph)*.16;
   rig.root.scale.setScalar(1+(wind?.1:Math.sin(t*5)*.025));
   rig.arms.forEach((a,i)=>{a.rotation.x=wind?-.65:Math.sin(t*4+i)*.24;a.rotation.z=(i?1:-1)*(.2+Math.sin(t*3+i)*.16)});
  }else if(e.t==='ABOM'){
   rig.root.rotation.x=wind?-.2:walk*.04;
   rig.arms.forEach((a,i)=>{a.rotation.x=wind?-.85+Math.sin(t*14+i)*.13:Math.sin(t*2.8+i*1.7)*.35;a.rotation.z=(i%2?1:-1)*(.2+Math.sin(t*2+i)*.18)});
  }else{
   rig.root.rotation.x=wind?-.24:walk*.045;
   rig.arms.forEach((a,i)=>{a.rotation.x=wind?-.78:walk*.38;a.rotation.z=(i?1:-1)*(.12+walk*.2)});
  }
  if(rig.core)rig.core.scale.setScalar(1+(wind?.28:.08*Math.sin(t*4)));
  if(rig.jaw)rig.jaw.rotation.x=wind?-.25:Math.sin(t*2+e.ph)*.05;
 }
}
const baseSpawnEnemy=window.spawnEnemy;
if(typeof baseSpawnEnemy==='function'){
 window.spawnEnemy=function(){const e=baseSpawnEnemy.apply(this,arguments);if(e)attachEnemyRig(e);return e};
}

/* ---------- Sector-specific lighting and atmosphere ---------- */
const sectorThemes=[
 [0x4c9cff,0x17304a,0x79d8ff],[0x46d8ed,0x103c4a,0x9cf4ff],
 [0xffb45c,0x4a2814,0xffd29a],[0xff3f52,0x3b1018,0xff8990],
 [0x58ff9a,0x103d2b,0x9bffc0],[0xb46cff,0x29113f,0xe1baff],
 [0x9deaff,0x183b52,0xd4f7ff],[0xb14cff,0x321044,0xe4a8ff],
 [0xffd34d,0x4b3510,0xffed9a],[0xc4d3df,0x293746,0xffffff],
 [0x9edb4b,0x263b12,0xd8ff8a],[0xff783c,0x4b1b0b,0xffb27c],
 [0x5267ff,0x101338,0x9ca8ff],[0xb64de0,0x30113e,0xe9a7ff],
 [0x54cde0,0x123642,0xb1f5ff],[0xe64ca4,0x45102e,0xffa0d3],
 [0xff4c6c,0x43101d,0xffa2ae],[0xc7e84c,0x35400e,0xf0ff9a],
 [0xff3150,0x4a0717,0xff9aa8],[0xff174f,0x390015,0xffa3c2]
];
function buildSectorLighting(n){
 if(!W||!W.group)return;
 const theme=sectorThemes[(n||1)-1]||sectorThemes[0],group=new THREE.Group();
 group.name='PZ_SECTOR_LIGHT_RIG';W.group.add(group);
 const lights=[],beams=[],pools=[];
 const positions=[[-19,-24],[19,-24],[-19,1],[19,1],[0,27]];
 positions.forEach((p,i)=>{
  const color=i===4?theme[2]:theme[0];
  const light=new THREE.PointLight(color,i===4?2.2:1.35,i===4?34:27,1.7);
  light.position.set(p[0],6.2,p[1]);group.add(light);lights.push(light);
  const fixture=box(group,mat(0x202b35,.8,.3,color,1.4),[1.35,.12,1.1],[p[0],7.95,p[1]]);
  const lamp=box(group,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),[.9,.025,.72],[p[0],7.86,p[1]]);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(3.2,7,20,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide}));
  cone.position.set(p[0],4.15,p[1]);cone.rotation.x=Math.PI;group.add(cone);beams.push(cone);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(2.8,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.075,depthWrite:false}));
  pool.rotation.x=-Math.PI/2;pool.position.set(p[0],.025,p[1]);group.add(pool);pools.push(pool);
 });
 const ambient=new THREE.AmbientLight(theme[1],n===13?.2:n===20?.28:.32);
 group.add(ambient);
 const hemi=new THREE.HemisphereLight(theme[2],theme[1],.28);group.add(hemi);
 W.pzLighting={group,lights,beams,pools,theme,ambient,hemi,seed:n};
 // Keep a darker silhouette profile in the stealth corridor and final core.
 if(n===13){scene.fog.density=.052;scene.fog.color.set(theme[1]);}
 else if(n===20){scene.fog.density=.034;scene.fog.color.set(theme[1]);}
 else{scene.fog.density=.022;scene.fog.color.set(0x020306);}
}
function animateSectorLighting(dt){
 const rig=W&&W.pzLighting;if(!rig)return;
 const t=W.t||0,n=rig.seed;
 rig.lights.forEach((l,i)=>{
  const pulse=.91+.09*Math.sin(t*(i%2?2.1:1.4)+i*1.7);
  const flicker=(n===4||n===9||n===12||n===20)&&Math.sin(t*17+i*8)> .985?.62:1;
  l.intensity=(i===4?2.2:1.35)*pulse*flicker;
 });
 rig.beams.forEach((b,i)=>{b.material.opacity=.032+.014*(.5+.5*Math.sin(t*1.5+i));b.rotation.y=Math.sin(t*.2+i)*.04});
 rig.pools.forEach((p,i)=>{p.material.opacity=.055+.025*(.5+.5*Math.sin(t*1.2+i))});
}

/* ---------- Hooks into existing game lifecycle ---------- */
const baseInit=window.init;
if(typeof baseInit==='function'){
 window.init=function(){const r=baseInit.apply(this,arguments);initViewModel();return r};
}
const baseStartReload=window.startReload;
if(typeof baseStartReload==='function'){
 window.startReload=function(){
  const before=G.reloadT,weapon=P.cur,d=WD[weapon];
  baseStartReload.apply(this,arguments);
  if(G.reloadT>before){reloadDuration=d.rel;reloadStart=G.reloadT;lastReload=G.reloadT;}
 };
}
const baseFire=window.fire;
if(typeof baseFire==='function'){
 window.fire=function(){baseFire.apply(this,arguments);fireKick=.38};
}
const baseBuildFloor=window.buildFloor;
if(typeof baseBuildFloor==='function'){
 window.buildFloor=function(n){const r=baseBuildFloor.apply(this,arguments);buildSectorLighting(n);return r};
}
const baseStartBoss=window.startBoss;
if(typeof baseStartBoss==='function'){
 window.startBoss=function(){const r=baseStartBoss.apply(this,arguments);if(W.boss){W.boss.pzPulse=0;W.boss.m.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){o.userData.pzBaseEmissive=o.material.emissive.clone()}})}return r};
}
const baseUpdate=window.update;
if(typeof baseUpdate==='function'){
 window.update=function(raw){
  const r=baseUpdate.apply(this,arguments);
  const dt=Math.min(raw||0,.05);
  if(G&&G.state==='play'){
   animateViewModel(dt);animateThirdPersonReload();animateEnemyRig(dt);animateSectorLighting(dt);
   if(W&&W.boss&&!W.boss.dead){
    const b=W.boss;
    if(b.gen){b.pzPulse=Math.min(1,(b.pzPulse||0)+dt*2.8);b.m.rotation.x=Math.sin((W.t||0)*8)*.025}
    else{b.pzPulse=Math.max(0,(b.pzPulse||0)-dt*3);b.m.rotation.x*=.85}
   }
  }else if(viewRoot)viewRoot.visible=false;
  return r;
 };
}
console.info('[PROJECT ZERO] Combat polish / sector lighting online');
})();