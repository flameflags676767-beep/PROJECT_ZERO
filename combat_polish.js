/* PROJECT ZERO — CREATURE ANIMATION & SECTOR LIGHTING
   Visual-only procedural creature posing and independent room atmospheres. */
(() => {
'use strict';
if (window.__PZ_CREATURE_LIGHTING__) return;
window.__PZ_CREATURE_LIGHTING__ = true;

const mat=(c,metal=.45,rough=.42,glow=0)=>new THREE.MeshStandardMaterial({
 color:c,metalness:metal,roughness:rough,emissive:c,emissiveIntensity:glow
});
const addBox=(p,m,s,pos)=>{
 const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.position.set(...pos);p.add(o);return o;
};
const addSphere=(p,m,s,pos)=>{
 const o=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),m);o.scale.set(...s);o.position.set(...pos);p.add(o);return o;
};

/* Individual creature rigs: silhouettes and timing are cosmetic only. */
const rigs=new WeakMap();
function attachRig(e){
 if(!e||!e.mesh||rigs.has(e)||e.__pzReal)return;
 const root=new THREE.Group();root.name='PZ_CREATURE_POSE_RIG';
 const skin=mat(e.d.col||0x718b72,.3,.62,.12),armor=mat(0x222d36,.82,.28,.28);
 const arms=[];
 if(e.t==='DRONE'){
  const rotor=new THREE.Group();root.add(rotor);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,b=addBox(rotor,armor,[.58,.035,.09],[Math.cos(a)*.5,.12,Math.sin(a)*.5]);
   b.rotation.y=-a;
  }
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.7,.035,8,28),
   new THREE.MeshBasicMaterial({color:0x67eaff,transparent:true,opacity:.72}));
  halo.rotation.x=Math.PI/2;root.add(halo);
  e.mesh.add(root);rigs.set(e,{root,rotor,halo,arms});return;
 }
 const count=e.t==='ABOM'?4:2;
 for(let i=0;i<count;i++){
  const side=i%2?1:-1,a=new THREE.Group();
  a.position.set(side*(e.t==='CRAWLER'?.38:e.d.r*.68),e.t==='CRAWLER'?.42:e.d.h*.68,0);
  const len=e.t==='BRUTE'||e.t==='ABOM'?.9:.58;
  addBox(a,skin,[.22,len,.24],[0,-len*.48,0]);
  addSphere(a,armor,[.16,.17,.16],[0,-len,0]);
  const tip=addBox(a,armor,[.16,.28,.17],[side*.04,-len-.18,.03]);tip.rotation.x=-.22;
  e.mesh.add(a);arms.push(a);
 }
 const core=addSphere(root,mat(e.d.col||0x779966,.2,.4,.4),[.13,.13,.13],[0,e.t==='CRAWLER'?.65:e.d.h*.54,.12]);
 const jaw=addBox(root,armor,[.22,.08,.13],[0,e.t==='CRAWLER'?.48:e.d.h*.82,.2]);
 e.mesh.add(root);rigs.set(e,{root,arms,core,jaw});
}
function animateCreatures(dt){
 if(!W||!W.enemies)return;
 for(const e of W.enemies){
  if(e.dead)continue;
  let r=rigs.get(e);if(!r){attachRig(e);r=rigs.get(e)}if(!r)continue;
  const t=W.t||0,wind=e.st==='wind',moving=e.st==='chase';
  if(e.t==='DRONE'){
   r.rotor.rotation.y+=dt*(wind?17:moving?12:7);
   r.halo.rotation.z+=dt*1.2;
   r.root.position.y=Math.sin(t*5+e.ph)*.055;
   r.root.rotation.z=wind?Math.sin(t*18)*.22:Math.sin(t*2+e.ph)*.06;
   continue;
  }
  const walk=moving?Math.sin(e.ph*2.1):Math.sin(t*1.4+e.ph)*.08;
  if(e.t==='CRAWLER'){
   r.root.rotation.x=wind?-.48+Math.sin(t*22)*.08:walk*.09;
   r.root.scale.set(1+(wind?.12:0),1-(wind?.18:0),1+(wind?.12:0));
   r.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.2+walk*.35+(wind?.55:0));a.rotation.x=wind?-.75:walk*.22});
  }else if(e.t==='BRUTE'){
   r.root.rotation.x=wind?-.28:walk*.035;
   r.arms.forEach((a,i)=>{a.rotation.x=wind?-.95+Math.sin(t*17)*.08:walk*.22;a.rotation.z=(i?1:-1)*(wind?-.48:.08+walk*.1)});
  }else if(e.t==='PARASITE'){
   r.root.rotation.y=Math.sin(t*3+e.ph)*.16;
   r.root.scale.setScalar(1+(wind?.1:Math.sin(t*5)*.025));
   r.arms.forEach((a,i)=>{a.rotation.x=wind?-.65:Math.sin(t*4+i)*.24;a.rotation.z=(i?1:-1)*(.2+Math.sin(t*3+i)*.16)});
  }else if(e.t==='ABOM'){
   r.root.rotation.x=wind?-.2:walk*.04;
   r.arms.forEach((a,i)=>{a.rotation.x=wind?-.85+Math.sin(t*14+i)*.13:Math.sin(t*2.8+i*1.7)*.35;a.rotation.z=(i%2?1:-1)*(.2+Math.sin(t*2+i)*.18)});
  }else{
   r.root.rotation.x=wind?-.24:walk*.045;
   r.arms.forEach((a,i)=>{a.rotation.x=wind?-.78:walk*.38;a.rotation.z=(i?1:-1)*(.12+walk*.2)});
  }
  if(r.core)r.core.scale.setScalar(1+(wind?.28:.08*Math.sin(t*4)));
  if(r.jaw)r.jaw.rotation.x=wind?-.25:Math.sin(t*2+e.ph)*.05;
 }
}

/* Each floor gets its own palette, light placement, fog, and subtle flicker. */
const themes=[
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
 const theme=themes[(n||1)-1]||themes[0],group=new THREE.Group();
 group.name='PZ_SECTOR_LIGHT_RIG';W.group.add(group);
 const lights=[],beams=[],pools=[];
 const points=[[-19,-24],[19,-24],[-19,1],[19,1],[0,27]];
 points.forEach((p,i)=>{
  const color=i===4?theme[2]:theme[0];
  const light=new THREE.PointLight(color,i===4?2.2:1.35,i===4?34:27,1.7);
  light.position.set(p[0],6.2,p[1]);group.add(light);lights.push(light);
  addBox(group,mat(0x202b35,.8,.3,color),[1.35,.12,1.1],[p[0],7.95,p[1]]);
  addBox(group,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),[.9,.025,.72],[p[0],7.86,p[1]]);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(3.2,7,20,1,true),
   new THREE.MeshBasicMaterial({color,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide}));
  cone.position.set(p[0],4.15,p[1]);cone.rotation.x=Math.PI;group.add(cone);beams.push(cone);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(2.8,32),
   new THREE.MeshBasicMaterial({color,transparent:true,opacity:.075,depthWrite:false}));
  pool.rotation.x=-Math.PI/2;pool.position.set(p[0],.025,p[1]);group.add(pool);pools.push(pool);
 });
 group.add(new THREE.AmbientLight(theme[1],n===13?.2:n===20?.28:.32));
 group.add(new THREE.HemisphereLight(theme[2],theme[1],.28));
 W.pzLighting={lights,beams,pools,seed:n};
 if(n===13){scene.fog.density=.052;scene.fog.color.set(theme[1]);}
 else if(n===20){scene.fog.density=.034;scene.fog.color.set(theme[1]);}
 else{scene.fog.density=.022;scene.fog.color.set(0x020306);}
}
function animateSectorLighting(){
 const r=W&&W.pzLighting;if(!r)return;const t=W.t||0,n=r.seed;
 r.lights.forEach((l,i)=>{
  const pulse=.91+.09*Math.sin(t*(i%2?2.1:1.4)+i*1.7);
  const flicker=[4,9,12,20].includes(n)&&Math.sin(t*17+i*8)>.985?.62:1;
  l.intensity=(i===4?2.2:1.35)*pulse*flicker;
 });
 r.beams.forEach((b,i)=>{b.material.opacity=.032+.014*(.5+.5*Math.sin(t*1.5+i));b.rotation.y=Math.sin(t*.2+i)*.04});
 r.pools.forEach((p,i)=>{p.material.opacity=.055+.025*(.5+.5*Math.sin(t*1.2+i))});
}

const oldSpawn=window.spawnEnemy;
if(typeof oldSpawn==='function')window.spawnEnemy=function(){
 const e=oldSpawn.apply(this,arguments);if(e)attachRig(e);return e;
};
const oldBuild=window.buildFloor;
if(typeof oldBuild==='function')window.buildFloor=function(n){
 const r=oldBuild.apply(this,arguments);buildSectorLighting(n);return r;
};
const oldUpdate=window.update;
if(typeof oldUpdate==='function')window.update=function(raw){
 const r=oldUpdate.apply(this,arguments);
 if(G&&G.state==='play'){animateCreatures(Math.min(raw||0,.05));animateSectorLighting();}
 return r;
};
console.info('[PROJECT ZERO] Creature animation and sector lighting online');
})();