/* PROJECT ZERO — MONSTER REALISM LAYER
   Procedural 3D creature models; original combat, hit checks and AI are preserved. */
(() => {
'use strict';
const style=document.createElement('style');
style.textContent=[
'#boss{background:linear-gradient(90deg,rgba(35,2,12,.92),rgba(6,4,13,.8));border-color:rgba(255,42,82,.95);box-shadow:0 0 28px rgba(255,25,70,.28)}',
'#boss h2{color:#ff8294;text-shadow:0 0 12px #ff204a,0 0 26px rgba(255,20,65,.4)}',
'#bb{height:15px;border-color:#ff4968;box-shadow:0 0 12px rgba(255,35,76,.28)}',
'#bf{background:linear-gradient(90deg,#690b22,#ff3155,#ff8a9d)}'
].join('\n');
document.head.appendChild(style);

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cache={};
function tex(kind,seed){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let s=seed>>>0;
 const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 if(kind==='flesh'){
  x.fillStyle='#827174';x.fillRect(0,0,256,256);
  for(let i=0;i<240;i++){const a=rnd()*256,b=rnd()*256,r=4+rnd()*24,q=.04+rnd()*.13,g=x.createRadialGradient(a,b,1,a,b,r);g.addColorStop(0,rnd()>.5?'rgba(220,180,170,'+q+')':'rgba(28,5,16,'+q+')');g.addColorStop(1,'rgba(20,0,8,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
  for(let i=0;i<26;i++){let a=rnd()*256,b=rnd()*256;x.strokeStyle='rgba(65,8,25,'+(.12+rnd()*.25)+')';x.lineWidth=.6+rnd()*1.5;x.beginPath();x.moveTo(a,b);for(let k=0;k<5;k++){a+=(rnd()-.5)*28;b+=rnd()*20;x.lineTo(a,b)}x.stroke()}
 }else if(kind==='shell'){
  x.fillStyle='#272d36';x.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=32)for(let a=0;a<256;a+=32){x.fillStyle=rnd()>.5?'#454852':'#1b2029';x.beginPath();x.moveTo(a+3,y+3);x.lineTo(a+26,y);x.lineTo(a+31,y+25);x.lineTo(a+8,y+31);x.closePath();x.fill();x.strokeStyle='rgba(185,195,205,.22)';x.stroke()}
  for(let i=0;i<900;i++){x.fillStyle=rnd()>.5?'rgba(240,240,240,.08)':'rgba(0,0,0,.12)';x.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3)}
 }else{
  x.fillStyle='#464b52';x.fillRect(0,0,256,256);
  for(let i=0;i<1800;i++){const a=80+(rnd()*100|0);x.fillStyle='rgba('+a+','+a+','+a+','+(.15+rnd()*.25)+')';x.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2)}
 }
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
const fleshMap=tex('flesh',711),shellMap=tex('shell',1907),metalMap=tex('metal',509);
function mat(key,color,type,rough,metal,em){
 if(cache[key])return cache[key];
 const map=type==='flesh'?fleshMap:type==='shell'?shellMap:type==='metal'?metalMap:null;
 return cache[key]=new THREE.MeshStandardMaterial({color,map,bumpMap:map||undefined,bumpScale:type==='flesh'?.13:type==='shell'?.2:.07,roughness:rough,metalness:metal,emissive:em?color:0,emissiveIntensity:em||0});
}
const F=mat('flesh',0xffffff,'flesh',.74,.03,0),F2=mat('flesh2',0x8d7777,'flesh',.72,.04,0),S=mat('shell',0xffffff,'shell',.4,.46,0),S2=mat('shell2',0x45434d,'shell',.38,.5,0),M=mat('metal',0xffffff,'metal',.3,.88,0),D=mat('dark',0x111820,'metal',.28,.94,0),B=mat('bone',0xb8b1a6,'flesh',.8,.02,0);
const EYE=new THREE.MeshBasicMaterial({color:0xff214b}),BLUE=new THREE.MeshBasicMaterial({color:0x38caff});
function sphere(parent,m,p,sc,rough=true){const g=new THREE.SphereGeometry(1,32,24),a=g.attributes.position;if(rough){for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=1+.045*(Math.sin(x*17+y*9)*Math.cos(z*13-y*7)+.4*Math.sin(z*23+x*19));a.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals()}const o=new THREE.Mesh(g,m);o.position.set(p[0],p[1],p[2]);o.scale.set(sc[0],sc[1],sc[2]);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function box(parent,m,p,sc,rot){const o=new THREE.Mesh(new THREE.BoxGeometry(sc[0],sc[1],sc[2]),m);o.position.set(p[0],p[1],p[2]);if(rot)o.rotation.set(rot[0],rot[1],rot[2]);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function seg(parent,a,b,r1,r2,m){const av=V(...a),bv=V(...b),d=bv.clone().sub(av),o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),12,1),m);o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function tube(parent,points,r,m){const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p))),o=new THREE.Mesh(new THREE.TubeGeometry(curve,26,r,10,false),m);o.castShadow=true;parent.add(o);return o}
function spike(parent,a,b,r,m){const av=V(...a),bv=V(...b),d=bv.clone().sub(av),o=new THREE.Mesh(new THREE.ConeGeometry(r,d.length(),10),m);o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;parent.add(o);return o}
function ring(parent,p,r,m){const o=new THREE.Mesh(new THREE.TorusGeometry(r,r*.075,8,36),m);o.position.set(...p);parent.add(o);return o}
function makeCore(parent,p,size){
 const g=new THREE.Group();g.position.set(...p);parent.add(g);sphere(g,EYE,[0,0,0],[size,size,size],false);
 const r1=ring(g,[0,0,0],size*1.45,EYE),r2=ring(g,[0,0,0],size*1.12,BLUE);r2.rotation.y=.9;
 return {group:g,r1,r2,size};
}
function claws(parent,p,side,k=1){
 for(let i=0;i<3;i++){const x=p[0]+(i-1)*.13*k,y=p[1],z=p[2];seg(parent,[x,y,z],[x+(i-1)*.18*k,y-.2*k,z+.17*k],.04*k,.012*k,B);spike(parent,[x+(i-1)*.18*k,y-.2*k,z+.17*k],[x+(i-1)*.2*k,y-.34*k,z+.3*k],.05*k,B)}
 spike(parent,[p[0]-side*.14*k,p[1],p[2]],[p[0]-side*.28*k,p[1]-.17*k,p[2]+.2*k],.06*k,B);
}
function attachLimb(parent,s,y,z,arm=false){
 const g=new THREE.Group();g.position.set(s,y,z);parent.add(g);
 if(arm){seg(g,[0,0,0],[s*.12,-.42,.06],.13,.1,F);sphere(g,S,[s*.12,-.42,.12],[.15,.17,.16]);seg(g,[s*.12,-.42,.06],[s*.22,-.78,.22],.1,.065,F);claws(g,[s*.22,-.78,.23],s,.72)}
 else{seg(g,[0,0,0],[s*.04,-.4,.02],.16,.12,F);sphere(g,S,[s*.04,-.4,.11],[.15,.13,.17]);seg(g,[s*.04,-.4,.02],[s*.08,-.78,.12],.11,.08,F);sphere(g,S,[s*.08,-.81,.24],[.18,.1,.28])}
 return g;
}
function coreAccent(root,p,size){return makeCore(root,p,size)}
function buildInfected(root){
 const m={legs:[],arms:[],core:null};
 // Readable bipedal infected silhouette: hunched torso, distinct skull, jaw,
 // long asymmetrical arms, digitigrade legs and visible claws.
 sphere(root,F2,[0,1.18,0],[.43,.58,.3]);
 sphere(root,F,[0,1.48,-.035],[.37,.36,.29]);
 sphere(root,S,[0,1.3,-.245],[.36,.42,.11]);
 // Neck and elongated skull
 seg(root,[0,1.55,0],[0,1.76,.025],.16,.12,F);
 sphere(root,F,[0,1.91,.035],[.255,.32,.235]);
 sphere(root,D,[0,1.78,.215],[.205,.105,.075],false);
 // Split jaw and teeth
 sphere(root,F2,[0,1.69,.24],[.19,.095,.105]);
 for(let i=0;i<5;i++)spike(root,[(i-2)*.065,1.72,.31],[(i-2)*.065,1.65,.34],.022,B);
 // Deep-set glowing eyes, brow ridges and crown spines
 for(const side of [-1,1]){
  sphere(root,D,[side*.112,1.96,.225],[.09,.075,.055],false);
  sphere(root,EYE,[side*.112,1.96,.272],[.043,.036,.022],false);
  seg(root,[side*.055,2.045,.2],[side*.19,2.02,.19],.045,.035,F2);
  spike(root,[side*.16,2.12,.02],[side*.29,2.38,-.08],.065,B);
 }
 // Rib cage and exposed sternum
 for(let i=0;i<4;i++){
  const y=1.05+i*.14;
  seg(root,[-.34,y,.08],[-.055,y-.035,.27],.04,.027,B);
  seg(root,[.34,y,.08],[.055,y-.035,.27],.04,.027,B);
 }
 seg(root,[0,.98,.19],[0,1.45,.29],.055,.035,B);
 // Long, jointed arms with oversized hands and hooked fingers
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.34,1.48,0);root.add(arm);
  seg(arm,[0,0,0],[side*.13,-.38,.035],.135,.105,F);
  sphere(arm,S,[side*.13,-.39,.1],[.14,.16,.15]);
  seg(arm,[side*.13,-.39,.035],[side*.22,-.78,.17],.105,.075,F2);
  sphere(arm,F2,[side*.22,-.79,.19],[.12,.14,.13]);
  for(let j=0;j<4;j++){
   const x=side*.22+(j-1.5)*.065;
   seg(arm,[x,-.82,.2],[x+side*.035,-1.02,.31],.035,.018,F);
   spike(arm,[x+side*.035,-1.02,.31],[x+side*.055,-1.15,.4],.035,B);
  }
  spike(arm,[side*.12,-.87,.2],[side*.02,-1.02,.36],.055,B);
  m.arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.17,.82,0);root.add(leg);
  seg(leg,[0,0,0],[side*.035,-.37,-.015],.17,.125,F2);
  sphere(leg,S,[side*.035,-.38,.025],[.145,.14,.15]);
  seg(leg,[side*.035,-.38,-.015],[side*.075,-.76,.11],.12,.075,F);
  sphere(leg,F2,[side*.075,-.79,.18],[.17,.095,.26]);
  for(let j=0;j<3;j++)spike(leg,[side*.075+(j-1)*.075,-.82,.34],[side*.075+(j-1)*.095,-.88,.49],.035,B);
  m.legs.push(leg);
 }
 // Ragged dorsal growths make the outline unmistakably monstrous.
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.115;
  spike(root,[x,1.35,-.22],[x*1.25,1.58+(i%2)*.14,-.52],.065,S);
 }
 m.core=coreAccent(root,[0,1.22,.305],.085);
 return m;
}
function buildCrawler(root){
 const m={legs:[],feelers:[],core:null};
 sphere(root,F2,[0,.58,-.04],[.47,.34,.88]);sphere(root,S,[0,.72,-.18],[.57,.35,.76]);sphere(root,F,[0,.72,.58],[.35,.27,.38]);sphere(root,S2,[0,.8,.79],[.32,.22,.24]);
 for(let i=0;i<6;i++){const z=.45-i*.19; sphere(root,S2,[0,.91,z],[.32-i*.025,.12,.22],false);spike(root,[0,.93,z],[0,1.15+(i%3)*.05,z-.07],.09,S)}
 for(let i=0;i<6;i++){const side=i%2?1:-1,row=Math.floor(i/2),z=.42-row*.48,g=new THREE.Group();g.position.set(side*.32,.58,z);root.add(g);sphere(g,S2,[0,0,0],[.15,.14,.16],false);seg(g,[0,0,0],[side*.28,-.13,.06],.12,.085,S);sphere(g,F,[side*.28,-.13,.06],[.105,.1,.11],false);seg(g,[side*.28,-.13,.06],[side*.5,-.38,.22],.075,.035,S2);spike(g,[side*.5,-.38,.22],[side*.68,-.48,.42],.06,B);m.legs.push(g)}
 for(const side of [-1,1]){sphere(root,EYE,[side*.16,.83,1.005],[.075,.07,.045],false);tube(root,[[side*.13,.62,.83],[side*.25,.48,1.02],[side*.36,.37,1.12]],.05,B,12)}
 m.core=coreAccent(root,[0,.68,1.01],.09);return m;
}
function buildBrute(root){
 const m={legs:[],arms:[],core:null};
 sphere(root,F2,[0,1.82,0],[.84,.92,.58]);sphere(root,F,[0,2.45,.02],[.61,.48,.48]);sphere(root,S,[0,1.9,-.36],[.67,.76,.3]);
 for(const side of [-1,1]){sphere(root,S2,[side*.64,2.43,.02],[.48,.42,.48]);sphere(root,S,[side*.48,1.83,.43],[.36,.45,.13]);const arm=new THREE.Group();arm.position.set(side*.72,2.35,0);root.add(arm);sphere(arm,F2,[side*.16,-.35,0],[.32,.56,.32]);sphere(arm,S,[side*.2,-.38,.12],[.35,.33,.34]);seg(arm,[side*.2,-.55,0],[side*.34,-1.05,.12],.23,.17,F);sphere(arm,F,[side*.34,-1.05,.12],[.24,.23,.25]);claws(arm,[side*.34,-1.15,.25],side,.95);m.arms.push(arm);const leg=new THREE.Group();leg.position.set(side*.42,.95,0);root.add(leg);seg(leg,[0,0,0],[side*.05,-.53,0],.29,.24,F);sphere(leg,S2,[side*.05,-.48,.12],[.29,.24,.28]);seg(leg,[side*.05,-.55,0],[side*.08,-.88,.08],.22,.18,F);sphere(leg,S,[side*.08,-.9,.2],[.31,.16,.42]);m.legs.push(leg);sphere(root,EYE,[side*.19,3.1,.43],[.105,.1,.055],false);spike(root,[side*.28,3.32,.16],[side*.48,3.88,.03],.13,B);spike(root,[side*.16,3.38,.25],[side*.2,3.78,.44],.085,S)}
 sphere(root,F,[0,3.08,.12],[.42,.52,.38]);sphere(root,S,[0,3.35,.18],[.48,.22,.39]);sphere(root,D,[0,2.85,.43],[.2,.13,.07]);for(let i=0;i<5;i++)spike(root,[(i-2)*.07,2.83,.48],[(i-2)*.08,2.68,.59],.035,B);
 for(let i=0;i<6;i++)spike(root,[(i-2.5)*.2,2.2,-.4],[(i-2.5)*.25,2.7+(i%2)*.25,-.65],.105,B);
 m.core=coreAccent(root,[0,1.95,.59],.2);return m;
}
function buildParasite(root){
 const m={feelers:[],core:null};sphere(root,F2,[0,1.05,0],[.57,.74,.55]);sphere(root,S,[0,1.24,-.2],[.63,.54,.45]);sphere(root,F,[0,1.55,.32],[.32,.34,.3]);sphere(root,EYE,[0,1.58,.59],[.22,.19,.09],false);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2,x=Math.cos(a),z=Math.sin(a),g=new THREE.Group();g.position.set(x*.37,.92,z*.37);root.add(g);tube(g,[[0,0,0],[x*.14,-.22,z*.14],[x*.22,-.55,z*.26],[x*.1,-.95,z*.4]],.075,F2);sphere(g,S,[x*.22,-.55,z*.26],[.12,.13,.12],false);spike(g,[x*.1,-.95,z*.4],[x*.18,-1.16,z*.53],.07,B);m.feelers.push(g)}
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;sphere(root,S,[Math.cos(a)*.4,1.25,Math.sin(a)*.38],[.26,.2,.12],false)}
 for(const side of [-1,1])tube(root,[[side*.12,1.7,.2],[side*.27,1.98,.3],[side*.35,2.1,.16]],.045,B,12);
 m.core=coreAccent(root,[0,1.13,.57],.15);return m;
}
function buildDrone(root){
 const m={rotors:[],core:null};sphere(root,D,[0,0,0],[.58,.48,.55],false);sphere(root,M,[0,.02,0],[.52,.4,.52],false);sphere(root,EYE,[0,.02,.48],[.23,.22,.1],false);
 for(let i=0;i<4;i++){const a=i*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a),arm=new THREE.Group();arm.position.set(dx*.36,0,dz*.36);root.add(arm);seg(arm,[0,0,0],[dx*.62,.1,dz*.62],.09,.06,M);sphere(arm,S,[dx*.62,.1,dz*.62],[.22,.14,.22],false);const rotor=new THREE.Group();rotor.position.set(dx*.85,.12,dz*.85);arm.add(rotor);ring(rotor,[0,0,0],.26,M);for(let j=0;j<3;j++){const blade=new THREE.Group();blade.rotation.y=j*Math.PI*2/3;rotor.add(blade);box(blade,D,[0,0,.24],[.09,.04,.42],[0,0,.12])}m.rotors.push(rotor)}
 const r=ring(root,[0,0,0],.88,BLUE);r.rotation.x=Math.PI/2;m.ring=r;
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;sphere(root,M,[Math.cos(a)*.57,Math.sin(a)*.42,Math.sin(a)*.57],[.1,.1,.1],false)}
 m.core=coreAccent(root,[0,.02,.51],.12);return m;
}
function buildAbom(root){
 const m={legs:[],arms:[],tendrils:[],core:null};sphere(root,F2,[0,1.85,0],[.94,1.1,.68]);sphere(root,S,[0,2.25,-.18],[.88,.82,.48]);sphere(root,F,[0,2.95,.04],[.55,.55,.48]);sphere(root,S,[0,3.22,.14],[.59,.25,.4]);
 for(const side of [-1,1]){sphere(root,EYE,[side*.23,3.02,.43],[.12,.1,.06],false);spike(root,[side*.3,3.25,.1],[side*.72,4.02,-.12],.16,B);sphere(root,S,[side*.7,2.32,.2],[.38,.65,.32]);const arm=new THREE.Group();arm.position.set(side*.82,2.42,0);root.add(arm);seg(arm,[0,0,0],[side*.12,-.55,.04],.29,.22,F2);sphere(arm,S,[side*.12,-.55,.14],[.31,.27,.33]);seg(arm,[side*.12,-.55,.04],[side*.3,-1.25,.2],.2,.13,F2);claws(arm,[side*.3,-1.25,.2],side,1.1);m.arms.push(arm);const leg=new THREE.Group();leg.position.set(side*.43,1.05,0);root.add(leg);seg(leg,[0,0,0],[side*.12,-.55,0],.34,.24,F2);sphere(leg,S,[side*.12,-.55,.1],[.32,.28,.32]);seg(leg,[side*.12,-.55,0],[side*.18,-.98,.1],.23,.16,F2);sphere(leg,S,[side*.18,-1.02,.27],[.38,.18,.48]);m.legs.push(leg)}
 for(let i=0;i<6;i++){const side=i%2?1:-1,g=new THREE.Group();g.position.set(side*.45,2.5,-.5-Math.floor(i/2)*.12);root.add(g);tube(g,[[0,0,0],[side*.45,.18,-.3],[side*.7,-.08,-.75],[side*.58,-.5,-1.05]],.11,F2,20);spike(g,[side*.58,-.5,-1.05],[side*.62,-.72,-1.3],.1,B);m.tendrils.push(g)}
 for(let i=0;i<7;i++){const x=(i-3)*.18;spike(root,[x,2.4,-.5],[x*1.2,2.9+(i%2)*.2,-.9],.12,S)}
 m.core=coreAccent(root,[0,2.02,.68],.22);return m;
}
function hideOld(e){for(const c of e.mesh.children)if(c!==e.bar)c.visible=false}
function attachEnemy(e){
 if(!e||!e.mesh||e.__pzReal)return;hideOld(e);
 const root=new THREE.Group();root.name='PZ_HIGH_DETAIL_CREATURE';e.mesh.add(root);
 let model;
 switch(e.t){case 'CRAWLER':model=buildCrawler(root);break;case 'BRUTE':model=buildBrute(root);break;case 'PARASITE':model=buildParasite(root);break;case 'DRONE':model=buildDrone(root);break;case 'ABOM':model=buildAbom(root);break;default:model=buildInfected(root)}
 e.__pzReal={root,model,phase:Math.random()*6};
}
const oldSpawn=spawnEnemy;
spawnEnemy=function(t,x,z,o){const e=oldSpawn(t,x,z,o);try{attachEnemy(e)}catch(err){console.warn('PZ creature build',t,err)}return e};

function bossTentacle(parent,a,len,r,material){
 const g=new THREE.Group();g.position.set(Math.cos(a)*1.9,3.7,Math.sin(a)*1.5);g.rotation.y=-a;parent.add(g);
 const x=Math.cos(a),z=Math.sin(a),p=[[0,0,0],[x*.7,.6,z*.5],[x*1.4,1.15,z*.85],[x*len,1+Math.sin(a*2)*.5,z*len*.7],[x*(len+.7),.3,z*(len+.85)]];
 tube(g,p,r,material,32);
 for(let i=1;i<4;i++){const q=p[i];sphere(g,material,q,[.16,.16,.16],false);if(i===2)spike(g,q,[q[0]+x*.45,q[1]+.42,q[2]+z*.42],.11,B)}
 spike(g,p[4],[p[4][0]+x*.46,p[4][1]-.23,p[4][2]+z*.36],r*.7,B);return g;
}
function buildZero(b){
 const outer=new THREE.Group();outer.name='ZERO_FINAL_MONSTER_FORM';b.m.add(outer);
 const a=new THREE.Group(),phase2=new THREE.Group();outer.add(a,phase2);
 // Massive body, layered chitin plates and exposed rib structures.
 sphere(a,F2,[0,3.5,0],[2.15,2.85,1.72]);sphere(a,D,[0,4.2,-.72],[2.45,2.15,.88]);sphere(a,S,[0,5.45,.08],[1.3,1.25,1.15]);sphere(a,D,[0,6.25,.03],[1.42,.58,1]);
 for(const side of [-1,1]){sphere(a,S,[side*.98,4.35,1.08],[.9,1.15,.36]);sphere(a,S2,[side*1.53,4.9,.38],[.78,.8,.53]);sphere(a,EYE,[side*.38,5.52,.98],[.18,.16,.12],false);spike(a,[side*1.18,5.8,.1],[side*2.25,6.55,-.48],.32,B);spike(a,[side*.68,6.1,.42],[side*.78,7.05,.12],.22,S)}
 const mainCore=makeCore(a,[0,3.8,1.62],.58);
 for(let i=0;i<5;i++){const y=2.55+i*.32;seg(a,[-.85,y,.75],[-.16,y-.1,1.28],.075,.05,B);seg(a,[.85,y,.75],[.16,y-.1,1.28],.075,.05,B)}
 for(let i=0;i<7;i++){const x=(i-3)*.32;spike(a,[x,2.55,-.55],[x*1.18,2.05-(i%2)*.24,-1.1],.13,S)}
 const tentacles=[];for(let i=0;i<10;i++)tentacles.push(bossTentacle(a,i*Math.PI*2/10+.15,3.15+(i%3)*.5,.16+(i%2)*.035,S));
 const legs=[];for(const side of [-1,1])for(let i=0;i<2;i++){const g=new THREE.Group();g.position.set(side*(.88+i*.38),2.35,-.1-i*.45);a.add(g);seg(g,[0,0,0],[side*.72,-.65,-.18],.25,.2,D);sphere(g,S,[side*.72,-.65,-.18],[.29,.25,.27]);seg(g,[side*.72,-.65,-.18],[side*1.35,-1.65,.34],.17,.085,S);spike(g,[side*1.35,-1.65,.34],[side*1.72,-1.96,.7],.13,B);legs.push(g)}
 // Humanoid armored phase retains the red central organ and clawed limbs.
 sphere(phase2,S,[0,4.25,0],[1.65,2.45,1.1]);sphere(phase2,D,[0,6.25,.06],[.78,.93,.75]);sphere(phase2,EYE,[0,6.25,.72],[.29,.3,.12],false);
 const phaseCore=makeCore(phase2,[0,4.9,1.02],.38),arms=[];
 for(const side of [-1,1]){sphere(phase2,S,[side*1.15,4.8,.18],[.68,1.15,.55]);const g=new THREE.Group();g.position.set(side*.85,4.55,.06);phase2.add(g);seg(g,[0,0,0],[side*.6,-1.1,.36],.28,.19,S);claws(g,[side*.6,-1.1,.36],side,1.5);arms.push(g);spike(phase2,[side*.35,6.75,-.1],[side*.72,7.75,-.5],.2,B)}
 phase2.visible=false;
 // Preserve original weak-point objects for existing damage registration.
 const prior=b.onPhase;
 b.onPhase=function(ref,p){if(prior)prior(ref,p);if(b.g1)b.g1.visible=false;if(b.g2)b.g2.visible=false;a.visible=p===0;phase2.visible=p>=1};
 for(const child of b.m.children)if(child!==outer)child.visible=false;
 if(b.g1)b.g1.visible=false;if(b.g2)b.g2.visible=false;
 return {outer,a,phase2,mainCore,phaseCore,tentacles,legs,arms};
}
function buildQueen(b){
 const root=new THREE.Group();b.m.add(root);const m={legs:[],tendrils:[]};
 sphere(root,F2,[0,2.6,-.25],[2.5,1.8,3.1]);sphere(root,S,[0,3.1,-.5],[2.4,1.1,2.65]);sphere(root,F2,[0,3.25,1.75],[1.5,1.25,1.55]);sphere(root,S,[0,4.05,2.22],[1.3,.52,1.2]);sphere(root,EYE,[0,3.4,3],[.52,.4,.2],false);m.core=makeCore(root,[0,3.1,2.92],.4);
 for(let i=0;i<8;i++){const side=i%2?1:-1,row=Math.floor(i/2),g=new THREE.Group();g.position.set(side*1.5,2.5,1.2-row*1.15);root.add(g);seg(g,[0,0,0],[side*.85,-.45,.12],.25,.16,S);sphere(g,S,[side*.85,-.45,.12],[.22,.2,.2]);seg(g,[side*.85,-.45,.12],[side*1.45,-1.5,.42],.14,.055,S);spike(g,[side*1.45,-1.5,.42],[side*1.62,-1.78,.75],.1,B);m.legs.push(g)}
 for(let i=0;i<6;i++)m.tendrils.push(bossTentacle(root,i/6*Math.PI*2,2.7,.13,S));
 return {root,...m};
}
function buildSubject(b){
 const root=new THREE.Group();b.m.add(root);const m={arms:[],legs:[],tendrils:[]};
 sphere(root,F2,[0,3.05,0],[1.55,2.25,1.12]);sphere(root,S,[0,3.9,-.35],[1.55,1.2,.72]);sphere(root,F,[0,5.35,.08],[.78,.88,.7]);sphere(root,S,[0,5.58,.42],[.81,.4,.46]);sphere(root,EYE,[0,5.43,.73],[.33,.2,.11],false);m.core=makeCore(root,[0,3.55,1],.34);
 for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*1.18,4.2,0);root.add(arm);seg(arm,[0,0,0],[side*.28,-.75,.12],.32,.23,F2);seg(arm,[side*.28,-.75,.12],[side*.48,-1.48,.4],.22,.13,S);claws(arm,[side*.48,-1.48,.4],side,1.2);m.arms.push(arm);const leg=new THREE.Group();leg.position.set(side*.62,1.55,0);root.add(leg);seg(leg,[0,0,0],[side*.08,-.72,.12],.32,.22,F2);seg(leg,[side*.08,-.72,.12],[side*.18,-1.4,.38],.2,.12,S);m.legs.push(leg)}
 for(let i=0;i<8;i++)m.tendrils.push(bossTentacle(root,i/8*Math.PI*2,3.4,.12,S));
 return {root,...m};
}
function buildOvermind(b){
 const root=new THREE.Group();b.m.add(root);const m={rings:[],satellites:[]};
 sphere(root,D,[0,5,0],[2.25,2.25,2.25],false);sphere(root,M,[0,5,0],[1.92,1.92,1.92],false);
 for(let i=0;i<3;i++){const r=ring(root,[0,5,0],2.45+i*.55,i%2?BLUE:EYE);r.rotation.set(Math.PI/2+i*.48,.25*i,.15*i);m.rings.push(r)}
 m.core=makeCore(root,[0,5,2],.5);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2,p=[Math.cos(a)*2.25,5+Math.sin(a)*1.85,Math.sin(a)*2.25];sphere(root,S,p,[.35,.38,.35],false);sphere(root,i%2?BLUE:EYE,[p[0],p[1],p[2]+.22],[.16,.16,.16],false)}
 for(let i=0;i<4;i++){const a=i*Math.PI/2,g=new THREE.Group();g.position.set(Math.cos(a)*4.5,5,Math.sin(a)*4.5);root.add(g);sphere(g,S,[0,0,0],[.5,.62,.5],false);ring(g,[0,0,0],.74,BLUE);m.satellites.push(g)}
 return {root,...m};
}
function bossGeneric(b){const root=new THREE.Group();b.m.add(root);sphere(root,F2,[0,2.8,0],[1.6,2.1,1.2]);sphere(root,S,[0,3.7,-.35],[1.6,1.1,.7]);const c=makeCore(root,[0,3.1,1],.32);for(const side of [-1,1]){sphere(root,S,[side*1.05,3.9,.1],[.7,.75,.45]);spike(root,[side*.75,4.25,0],[side*1.2,5.15,-.3],.18,B)}return {root,core:c}}


function bossGuard(b){
 const root=new THREE.Group();b.m.add(root);const m={arms:[],legs:[],core:null};
 const armor=M,metalDark=D,redEye=EYE;
 // Broad armored chest and segmented pelvis.
 sphere(root,metalDark,[0,3.3,0],[1.65,1.7,1.15],false);
 sphere(root,M,[0,3.65,.1],[1.82,1.3,1.15],false);
 box(root,S,[0,3.35,.85],[1.65,.76,.18]);
 box(root,metalDark,[0,2.2,.08],[1.22,.66,.85]);
 box(root,S2,[0,2.08,.52],[1.12,.34,.22]);
 // Head, reinforced brow, red eye slit and cheek guards.
 sphere(root,metalDark,[0,5.25,.05],[.72,.87,.7],false);
 box(root,S,[0,5.63,.55],[1.1,.24,.32]);
 box(root,redEye,[0,5.39,.7],[.67,.08,.045]);
 for(const side of [-1,1]){
  sphere(root,M,[side*.86,4.7,0],[.65,.77,.72],false);
  box(root,S,[side*.78,5.04,.38],[.52,.36,.38],[0,0,side*.18]);
  spike(root,[side*.45,5.74,-.02],[side*.88,6.5,-.45],.19,B);
  const arm=new THREE.Group();arm.position.set(side*1.2,4.2,0);root.add(arm);
  sphere(arm,M,[side*.18,-.25,0],[.48,.54,.46],false);
  box(arm,S,[side*.2,-.38,.2],[.65,.45,.5]);
  seg(arm,[side*.2,-.5,0],[side*.35,-1.18,.08],.34,.24,M);
  sphere(arm,metalDark,[side*.35,-1.18,.08],[.39,.3,.42],false);
  box(arm,S,[side*.35,-1.2,.34],[.42,.28,.12]);
  for(let i=0;i<3;i++)spike(arm,[side*.25+(i-1)*.14,-1.34,.4],[side*.28+(i-1)*.18,-1.7,.7],.075,B);
  m.arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.62,2.0,0);root.add(leg);
  seg(leg,[0,0,0],[side*.08,-.65,0],.4,.32,metalDark);
  sphere(leg,S,[side*.08,-.65,.13],[.43,.3,.47],false);
  seg(leg,[side*.08,-.65,0],[side*.12,-1.3,.08],.29,.22,M);
  box(leg,S,[side*.12,-1.38,.25],[.68,.3,.95]);
  m.legs.push(leg);
 }
 // Shoulder-mounted reactor housings and power conduits.
 for(const side of [-1,1]){
  const pod=new THREE.Group();pod.position.set(side*1.55,4.7,-.2);root.add(pod);
  sphere(pod,S,[0,0,0],[.48,.48,.62],false);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.9,16),metalDark);
  barrel.rotation.x=Math.PI/2;barrel.position.z=-.55;pod.add(barrel);
  ring(pod,[0,0,-.98],.24,redEye);
 }
 const chest=makeCore(root,[0,3.6,1.08],.28);m.core=chest;
 return {root,...m};
}
function bossSlime(b){
 const root=new THREE.Group();b.m.add(root);const m={feelers:[],core:null};
 const goo=new THREE.MeshPhysicalMaterial({color:0x7731a0,roughness:.12,metalness:.04,transparent:true,opacity:.78,transmission:.28,thickness:1.2,clearcoat:1,clearcoatRoughness:.08});
 const inner=new THREE.MeshPhysicalMaterial({color:0xc28be6,roughness:.2,transparent:true,opacity:.56,transmission:.4,thickness:.8});
 sphere(root,goo,[0,2.2,0],[2.6,2.15,2.5]);
 sphere(root,inner,[0,2.4,.35],[1.65,1.45,1.55]);
 // Layered lobes and suspended specimen fragments.
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,x=Math.cos(a),z=Math.sin(a);
  sphere(root,goo,[x*1.85,1.1+(i%4)*.55,z*1.65],[.62,.74,.62]);
  sphere(root,inner,[x*1.35,2.1+(i%3)*.35,z*1.2],[.28,.32,.28],false);
 }
 const c=makeCore(root,[0,2.25,1.95],.52);m.core=c;
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2,g=new THREE.Group();g.position.set(Math.cos(a)*1.75,1.8,Math.sin(a)*1.5);root.add(g);
  tube(g,[[0,0,0],[Math.cos(a)*.4,-.4,Math.sin(a)*.3],[Math.cos(a)*.8,-.8,Math.sin(a)*.7],[Math.cos(a)*1.2,-.65,Math.sin(a)*1.1]],.13,goo,28);
  m.feelers.push(g);
 }
 return {root,...m};
}
function bossTitan(b){
 const root=new THREE.Group();b.m.add(root);const m={arms:[],legs:[],cores:[]};
 const plateMetal=metal(0x343e49),darkPlate=metal(0x18212a),glowMat=EYE;
 sphere(root,darkPlate,[0,4.35,0],[2.0,2.55,1.3],false);
 box(root,plateMetal,[0,4.25,.42],[3.55,2.0,.75]);
 box(root,darkPlate,[0,3.0,.2],[2.2,.85,1.2]);
 sphere(root,darkPlate,[0,6.3,.05],[.88,.9,.8],false);
 box(root,plateMetal,[0,6.5,.5],[1.4,.35,.4]);
 box(root,glowMat,[0,6.25,.78],[.75,.12,.05]);
 // Layered chest armor and paired shoulder shields.
 for(let i=0;i<4;i++){
  const y=4.9-i*.44;
  box(root,plateMetal,[0,y,.85],[2.2-i*.16,.32,.16]);
 }
 const c=makeCore(root,[0,4.25,1.0],.4);m.cores.push(c);
 for(const side of [-1,1]){
  sphere(root,plateMetal,[side*1.95,5.6,0],[1.0,1.05,1.1],false);
  plate(root,[side*2.08,5.7,.25],[.9,1.0,.5],darkPlate,side*.14);
  for(let i=0;i<3;i++)spike(root,[side*(1.45+i*.27),6.25,-.1],[side*(2.1+i*.5),7.25+i*.18,-.38],.2,plateMetal);
  const arm=new THREE.Group();arm.position.set(side*1.65,4.85,0);root.add(arm);
  seg(arm,[0,0,0],[side*.35,-.85,.08],.5,.38,darkPlate);
  sphere(arm,plateMetal,[side*.35,-.85,.15],[.62,.48,.55],false);
  seg(arm,[side*.35,-.85,.08],[side*.55,-1.65,.25],.38,.27,darkPlate);
  sphere(arm,plateMetal,[side*.55,-1.65,.34],[.52,.4,.58],false);
  for(let i=0;i<4;i++)spike(arm,[side*.44+(i-1.5)*.17,-1.8,.48],[side*.5+(i-1.5)*.21,-2.25,.78],.1,B);
  m.arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.8,2.7,0);root.add(leg);
  seg(leg,[0,0,0],[side*.15,-.95,0],.48,.38,darkPlate);
  sphere(leg,plateMetal,[side*.15,-.95,.16],[.5,.42,.56],false);
  seg(leg,[side*.15,-.95,0],[side*.2,-1.75,.1],.35,.26,darkPlate);
  box(leg,plateMetal,[side*.2,-1.82,.4],[.78,.36,1.05]);
  m.legs.push(leg);
 }
 return {root,...m};
}
function bossPhantom(b){
 const root=new THREE.Group();b.m.add(root);const m={arms:[],legs:[],core:null};
 const ghost=new THREE.MeshPhysicalMaterial({color:0x3a7188,roughness:.18,metalness:.28,transparent:true,opacity:.48,transmission:.18,thickness:.8,emissive:0x0d2736,emissiveIntensity:.7,side:THREE.DoubleSide,depthWrite:false});
 const darkGhost=new THREE.MeshStandardMaterial({color:0x162c3a,roughness:.25,metalness:.5,transparent:true,opacity:.8});
 // Thin elongated floating torso and smooth featureless skull.
 sphere(root,ghost,[0,2.4,0],[.66,1.35,.4]);
 sphere(root,darkGhost,[0,3.65,.02],[.48,.62,.42]);
 box(root,glow(0x68e7ff),[0,3.69,.42],[.44,.055,.035]);
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.55,3.25,0);root.add(arm);
  tube(arm,[[0,0,0],[side*.28,-.55,.03],[side*.42,-1.15,.16],[side*.3,-1.6,.28]],.12,ghost,24);
  claws(arm,[side*.3,-1.6,.28],side,.82,ghost);m.arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.25,1.55,0);root.add(leg);
  tube(leg,[[0,0,0],[side*.15,-.65,.02],[side*.3,-1.25,.13],[side*.23,-1.8,.32]],.14,darkGhost,24);
  spike(leg,[side*.23,-1.8,.32],[side*.36,-2.05,.6],.09,ghost);m.legs.push(leg);
 }
 m.core=makeCore(root,[0,2.45,.42],.26);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,t=bossTentacle(root,a,2.1,.07,ghost);m.arms.push(t);
 }
 return {root,...m};
}

const oldStartBoss=startBoss;
startBoss=function(id){oldStartBoss(id);const b=W&&W.boss;if(!b||b.__pzReal)return;try{let model;if(id==='ZERO')model=buildZero(b);else if(id==='QUEEN')model=buildQueen(b);else if(id==='SUBJ')model=buildSubject(b);else if(id==='OVER')model=buildOvermind(b);else if(id==='GUARD')model=bossGuard(b);else if(id==='SLIME')model=bossSlime(b);else if(id==='TITAN')model=bossTitan(b);else if(id==='PHANTOM')model=bossPhantom(b);else model=bossGeneric(b);const keep=model.outer||model.root;for(const child of b.m.children){if(child!==keep){const isWeakPoint=(b.weak||[]).some(w=>w.m===child);child.visible=!!isWeakPoint}}const points=(b.weak||[]).map(w=>w.m);const setPoint=(i,x,y,z)=>{if(points[i])points[i].position.set(x,y,z)};if(id==='ZERO'){setPoint(0,0,3.8,1.62);setPoint(1,0,4.9,1.02)}else if(id==='GUARD')setPoint(0,0,3.6,1.08);else if(id==='SLIME')setPoint(0,0,2.25,1.95);else if(id==='TITAN'){setPoint(0,-1.95,5.6,.55);setPoint(1,1.95,5.6,.55)}else if(id==='PHANTOM')setPoint(0,0,2.45,.42);else if(id==='SUBJ')setPoint(0,0,3.55,1);else if(id==='OVER')setPoint(0,0,5,2);else if(id==='QUEEN'){setPoint(0,-.55,3.55,2.7);setPoint(1,0,3.75,3);setPoint(2,.55,3.55,2.7)}b.__pzReal={id,model,phase:Math.random()*6}}catch(e){console.warn('PZ realistic boss build',id,e)}};

const oldUpdate=update;
update=function(raw){
 oldUpdate(raw);
 const t=W&&W.t||0;
 if(W&&W.enemies)for(const e of W.enemies){const r=e.__pzReal;if(!r)continue;const m=r.model,p=(e.ph||0)+t*1.25+r.phase,stride=Math.min(1,(e.spd||1)/5);
 for(let i=0;i<(m.legs||[]).length;i++)m.legs[i].rotation.x=Math.sin(p+i*Math.PI)*.34*stride;
 for(let i=0;i<(m.arms||[]).length;i++)m.arms[i].rotation.x=Math.sin(p*.7+i*2)*.13;
 for(let i=0;i<(m.feelers||[]).length;i++){m.feelers[i].rotation.x=Math.sin(p+i)*.18;m.feelers[i].rotation.z=Math.cos(p*.8+i)*.14}
 for(let i=0;i<(m.tendrils||[]).length;i++){m.tendrils[i].rotation.x=Math.sin(p*.8+i)*.12;m.tendrils[i].rotation.z=Math.cos(p*.7+i)*.11}
 for(let i=0;i<(m.rotors||[]).length;i++)m.rotors[i].rotation.y+=raw*(i%2?8:-8);
 if(m.ring)m.ring.rotation.z+=raw*.7;
 if(m.core&&m.core.group){const q=1+.1*Math.sin(p*2);m.core.group.scale.setScalar(q);m.core.r1.rotation.z+=raw*1.8;m.core.r2.rotation.x+=raw*1.2}
 }
 if(W&&W.boss&&W.boss.__pzReal){const b=W.boss,m=b.__pzReal.model,p=t*1.35+b.__pzReal.phase;
 for(const q of (m.tentacles||m.tendrils||[])){q.rotation.x=Math.sin(p+q.position.x)*.16;q.rotation.z=Math.cos(p*.8+q.position.z)*.14}
 for(const q of (m.legs||[]))q.rotation.x=Math.sin(p+q.position.z)*.08;
 for(const q of (m.arms||[]))q.rotation.z=Math.sin(p+q.position.x)*.08;
 for(let i=0;i<(m.rings||[]).length;i++){m.rings[i].rotation.x+=raw*(.35+i*.12);m.rings[i].rotation.y+=raw*(.55-i*.08)}
 for(let i=0;i<(m.satellites||[]).length;i++){m.satellites[i].rotation.y+=raw*(i%2?1.1:-1.1);m.satellites[i].position.y=5+Math.sin(p+i)*.24}
 for(const q of [m.core,m.mainCore,m.phaseCore])if(q&&q.group){q.group.scale.setScalar(1+.09*Math.sin(p*2));q.r1.rotation.z+=raw*1.4;q.r2.rotation.x+=raw}
 if(m.a&&m.phase2){m.a.visible=b.phase===0;m.phase2.visible=b.phase>=1}
 if(m.outer)m.outer.rotation.y=Math.sin(p*.28)*.035
 }
};
})();