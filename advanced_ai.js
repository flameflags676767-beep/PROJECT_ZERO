/* PROJECT ZERO — ADVANCED THREAT DIRECTOR
   Sight, cover, sound propagation, last-known-position search, pack tactics,
   elite mutations and reactive encounter feedback. */
(() => {
'use strict';
const AI={
 noise:null,serial:0,spawnId:0,stepMeter:0,lastPlayer:new THREE.Vector3(),
 lastAlarm:0,eliteCount:0,
 hearing:{gun:48,shotgun:39,plasma:35,sniper:58,melee:8,grenade:56,sprint:22,walk:12,ability:44},
 memory:6.5,search:2.1,packRadius:13,flankDistance:9,eliteChance:.075
};
window.PZThreatDirector=AI;
const style=document.createElement('style');
style.id='pz-threat-director-style';
style.textContent=[
'.pz-combat-alert{position:fixed;z-index:9;left:50%;top:14%;transform:translate(-50%,-8px);padding:9px 15px;border:1px solid rgba(255,69,95,.45);background:linear-gradient(90deg,rgba(35,4,14,.2),rgba(24,4,13,.88),rgba(35,4,14,.2));color:#ff9aa9;font-size:10px;font-weight:950;letter-spacing:2.5px;text-shadow:0 0 14px rgba(255,47,82,.4);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none}',
'.pz-combat-alert.show{opacity:1;transform:translate(-50%,0)}',
'.pz-combat-alert small{display:block;margin-top:4px;color:#9a7481;font-size:8px;letter-spacing:1.5px;text-align:center}',
'@media(max-width:640px){.pz-combat-alert{top:10%;font-size:8px;letter-spacing:1px}}'
].join('\n');
document.head.appendChild(style);
function d2(ax,az,bx,bz){const x=ax-bx,z=az-bz;return x*x+z*z}
function alert(text,sub){
 let el=document.getElementById('pz-combat-alert');
 if(!el){el=document.createElement('div');el.id='pz-combat-alert';el.className='pz-combat-alert';el.innerHTML='<span id="pz-alert-title"></span><small id="pz-alert-sub"></small>';document.body.appendChild(el)}
 const title=document.getElementById('pz-alert-title'),detail=document.getElementById('pz-alert-sub');
 if(title)title.textContent=text||'HOSTILE UNIT ALERT';if(detail)detail.textContent=sub||'AUDIO SIGNATURE DETECTED';
 el.classList.add('show');clearTimeout(alert.timer);alert.timer=setTimeout(()=>el.classList.remove('show'),2100);
}
function noise(x,z,radius,type){
 if(!W||G.state!=='play')return;
 AI.noise={x,z,radius,type,serial:++AI.serial,time:W.t||0,expires:(W.t||0)+2.6};
}
window.pzReportNoise=noise;
function coverAmount(ax,az,bx,bz){
 let cover=0;
 for(const o of W.obs||[]){
  if(o.h<1.2)continue;
  const t=enemyRayRectT(ax,az,bx,bz,o,.08);
  if(t!==null&&t>.02&&t<.98)cover+=o.h>3?.46:.22;
 }
 return Math.min(.78,cover);
}
function canSee(e){
 if(!e||e.dead||!e.pos)return false;
 const dx=PL.x-e.pos.x,dz=PL.z-e.pos.z,dist=Math.hypot(dx,dz);
 const range=e.t==='DRONE'?50:e.t==='PARASITE'?43:e.t==='ABOM'?40:e.t==='CRAWLER'?28:36;
 if(dist>range||dist<.1)return false;
 if(e.t!=='DRONE'){
  const fx=Math.sin(e.mesh.rotation.y),fz=Math.cos(e.mesh.rotation.y);
  const dot=(fx*dx+fz*dz)/dist;
  const fov=e.t==='PARASITE'?.12:e.t==='BRUTE'?.02:-.08;
  if(dot<fov)return false;
 }
 for(const o of W.obs||[]){
  if(o.h<1.5)continue;
  const hit=enemyRayRectT(e.pos.x,e.pos.z,PL.x,PL.z,o,.035);
  if(hit!==null&&hit>.015&&hit<.985)return false;
 }
 return true;
}
const originalSafe=safe;
safe=function(){
 if(originalSafe())return true;
 if(!W||!W.enemies||!W.enemies.length)return true;
 for(const e of W.enemies)if(!e.aggro&&canSee(e))return false;
 return true;
};
function noiseReach(e,n){
 const raw=Math.sqrt(d2(e.pos.x,e.pos.z,n.x,n.z));
 const loss=coverAmount(e.pos.x,e.pos.z,n.x,n.z);
 return {distance:raw,attenuated:raw/(1-loss*.62)};
}
function processNoise(){
 if(!AI.noise||!W||!W.enemies||(W.t||0)>AI.noise.expires)return;
 const n=AI.noise;
 for(const e of W.enemies){
  if(e.dead||e.pzNoiseSerial===n.serial)continue;
  if(noiseReach(e,n).attenuated<=n.radius){
   e.pzNoiseSerial=n.serial;e.aggro=true;e.lastAggro=W.t;
   e.pzLastX=n.x;e.pzLastZ=n.z;e.pzMemory=AI.memory*.72;e.pzSearch=AI.search;
   if(e.st!=='wind')e.st='chase';
  }
 }
 if(!n.announced&&n.radius>30){n.announced=true;alert('AUDIO SIGNATURE DETECTED',n.type.toUpperCase()+' / HOSTILE UNITS RESPONDING')}
}
function updateMemory(dt){
 if(!W||!W.enemies)return;
 for(const e of W.enemies){
  if(e.dead)continue;
  if(canSee(e)){
   e.pzLastX=PL.x;e.pzLastZ=PL.z;e.pzMemory=AI.memory;e.pzSearch=AI.search;
  }else if(e.pzMemory>0)e.pzMemory=Math.max(0,e.pzMemory-dt);
 }
}
function eliteVisual(e){
 if(!e||!e.mesh||e.pzEliteVisual)return;
 const root=new THREE.Group();root.name='PZ_ELITE_MUTATION';
 const color=e.t==='DRONE'?0x36dfff:0xff3d63;
 const glow=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.82});
 const armor=new THREE.MeshStandardMaterial({color:0x202d39,metalness:.78,roughness:.28,emissive:color,emissiveIntensity:.25});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(e.d.r*1.18,.035,7,28),glow);
 ring.rotation.x=Math.PI/2;ring.position.y=.13;root.add(ring);
 const crown=new THREE.Mesh(new THREE.OctahedronGeometry(.18,1),armor);
 crown.position.set(0,e.d.h+.18,0);crown.rotation.z=.18;root.add(crown);
 const core=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),glow);
 core.position.set(0,e.d.h+.2,.16);root.add(core);
 // A small in-world identification plate, not a DOM node inside the Three.js scene.
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
 const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(21,4,12,.9)';ctx.fillRect(0,0,256,64);
 ctx.strokeStyle='#ff5673';ctx.lineWidth=4;ctx.strokeRect(2,2,252,60);
 ctx.fillStyle='#ffd8df';ctx.font='900 26px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('ELITE MUTATION',128,42);
 const tex=new THREE.CanvasTexture(canvas);
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.34),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 plate.position.set(0,e.d.h+.56,.02);root.add(plate);
 e.mesh.add(root);
 e.pzEliteVisual={root,ring,crown,core,plate,phase:Math.random()*6.28};
}
function makeElite(e){
 if(!e||e.pzElite||P.floor<8||Math.random()>AI.eliteChance)return;
 e.pzElite=true;AI.eliteCount++;
 e.d=Object.assign({},e.d,{cr:Math.round(e.d.cr*1.9)});
 e.hp*=1.42;e.max*=1.42;e.dmg*=1.12;e.spd*=1.08;
 eliteVisual(e);
}
const originalSpawn=spawnEnemy;
spawnEnemy=function(type,x,z,options){
 const e=originalSpawn(type,x,z,options);
 if(!e)return e;
 e.pzId=++AI.spawnId;
 e.pzSlot=(e.pzId*2.399963229728653)%(Math.PI*2);
 e.pzLastX=PL.x;e.pzLastZ=PL.z;e.pzMemory=0;e.pzSearch=0;e.pzNoiseSerial=0;
 e.pzBaseScale=e.mesh.scale.clone();
 makeElite(e);
 const damage=e.hurtBy;
 e.hurtBy=function(value,point){
  e.pzHitFlash=.2;e.pzLastX=PL.x;e.pzLastZ=PL.z;e.pzMemory=AI.memory;e.pzSearch=AI.search;
  e.aggro=true;e.lastAggro=W.t;
  for(const ally of W.enemies){
   if(ally===e||ally.dead||ally.aggro)continue;
   if(d2(ally.pos.x,ally.pos.z,e.pos.x,e.pos.z)<AI.packRadius*AI.packRadius){
    ally.aggro=true;ally.lastAggro=W.t;ally.pzLastX=e.pos.x;ally.pzLastZ=e.pos.z;ally.pzMemory=AI.memory*.65;
   }
  }
  return damage.call(e,value,point);
 };
 return e;
};
function ringTarget(e){
 const radius=Math.max(.75,(e.d.rng||2)*.62),a=e.pzSlot||0;
 return{x:PL.x+Math.sin(a)*radius,z:PL.z+Math.cos(a)*radius};
}
const originalMove=moveEnemyWithAvoidance;
moveEnemyWithAvoidance=function(e,vx,vz,dt){
 if(!e||e.dead)return originalMove(e,vx,vz,dt);
 const visible=canSee(e);
 let tx=PL.x,tz=PL.z;
 if(visible){
  e.pzLastX=PL.x;e.pzLastZ=PL.z;e.pzMemory=AI.memory;
 }else if(e.pzMemory>0){
  tx=e.pzLastX;tz=e.pzLastZ;
  const lost=Math.hypot(e.pos.x-tx,e.pos.z-tz);
  if(lost<1.25)e.pzSearch=Math.max(0,(e.pzSearch||AI.search)-dt);
  else e.pzSearch=AI.search;
  if(e.pzMemory<=dt&&e.pzSearch<=dt){
   e.aggro=false;e.st='idle';e.navRoute=null;e.pzMemory=0;return;
  }
 }else if(e.aggro){
  e.aggro=false;e.st='idle';e.navRoute=null;return;
 }
 // Melee packs occupy different approach positions rather than forming one column.
 if((e.d.k==='m'||e.d.k==='a')&&visible&&Math.hypot(PL.x-e.pos.x,PL.z-e.pos.z)<AI.flankDistance&&e.st!=='wind'){
  const target=ringTarget(e);tx=target.x;tz=target.z;
 }
 const dx=tx-e.pos.x,dz=tz-e.pos.z,len=Math.hypot(dx,dz);
 let mx=vx,mz=vz;
 if(len>.85){const speed=Math.max(.1,Math.hypot(vx,vz)||e.spd);mx=dx/len*speed;mz=dz/len*speed}
 else{mx=0;mz=0}
 const px=PL.x,pz=PL.z;PL.x=tx;PL.z=tz;
 try{originalMove(e,mx,mz,dt)}finally{PL.x=px;PL.z=pz}
};

const originalFire=fire;
fire=function(){
 originalFire();
 const kind=P.cur==='HELL'?'shotgun':P.cur==='SNIPER'?'sniper':P.cur==='PLASMA'?'plasma':'gun';
 noise(PL.x,PL.z,AI.hearing[kind]||AI.hearing.gun,kind+' report');
};
const originalGrenade=throwGren;
throwGren=function(){
 const before=P.grenades;originalGren();
 if(P.grenades<before)noise(PL.x,PL.z,AI.hearing.grenade,'grenade detonation');
};
const originalMelee=meleeHit;
meleeHit=function(){originalMelee();noise(PL.x,PL.z,AI.hearing.melee,'melee impact')};
const originalAbility=ability;
ability=function(i){const before=P.en;originalAbility(i);if(i===2&&P.en<before)noise(PL.x,PL.z,AI.hearing.ability,'energy discharge')};

function footsteps(){
 const dx=PL.x-AI.lastPlayer.x,dz=PL.z-AI.lastPlayer.z,moved=Math.hypot(dx,dz);
 AI.lastPlayer.set(PL.x,PL.y,PL.z);
 if(G.state!=='play'||moved<.002)return;
 AI.stepMeter+=moved;
 const sprint=!!G.K.ShiftLeft,threshold=sprint?.92:1.48;
 if(AI.stepMeter>=threshold){
  AI.stepMeter=0;noise(PL.x,PL.z,sprint?AI.hearing.sprint:AI.hearing.walk,sprint?'sprint':'footstep');
 }
}
function animate(dt){
 if(!W||!W.enemies)return;
 const t=W.t||0;
 for(const e of W.enemies){
  if(e.dead)continue;
  if(e.pzHitFlash>0){
   e.pzHitFlash=Math.max(0,e.pzHitFlash-dt);
   const k=e.pzHitFlash/.2,s=1+k*.055;
   e.mesh.scale.set(e.pzBaseScale.x*s,e.pzBaseScale.y*(1-k*.025),e.pzBaseScale.z*s);
  }else if(e.pzBaseScale)e.mesh.scale.copy(e.pzBaseScale);
  if(e.pzEliteVisual){
   const q=e.pzEliteVisual,p=t+q.phase;
   q.root.rotation.y+=dt*.8;q.ring.rotation.z=p*.5;
   q.crown.rotation.x=Math.sin(p*1.7)*.16;
   q.core.material.opacity=.5+.35*(.5+.5*Math.sin(p*3));
   q.plate.quaternion.copy(camera.quaternion);
  }
 }
}
const originalUpdate=update;
update=function(raw){
 if(G.state==='play'){
  footsteps();processNoise();updateMemory(raw);
 }
 originalUpdate(raw);
 animate(Math.min(raw,.05));
};
const originalStartFloor=startFloor;
startFloor=function(n){
 AI.noise=null;AI.stepMeter=0;AI.lastPlayer.set(PL.x,PL.y,PL.z);
 originalStartFloor(n);
 AI.lastPlayer.set(PL.x,PL.y,PL.z);
};

const originalBossStart=startBoss;
startBoss=function(id){
 originalBossStart(id);
 const b=W&&W.boss;
 if(b)alert('CRITICAL THREAT / '+b.name,'BIO-SIGNATURE LOCKED · COMBAT PROTOCOL ACTIVE');
};
console.info('[PROJECT ZERO] Threat director online · sight / sound / pack tactics');
})();