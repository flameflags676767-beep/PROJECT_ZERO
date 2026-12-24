/* PROJECT ZERO — ULTRA REALISM / AAA PRESENTATION LAYER
   Rendering pipeline tuning, physically-based surface detail, modular ship dressing,
   atmospheric particulate, reactive lighting, weapon detailing, locomotion feedback
   and adaptive quality profiles. Additive layer; core combat/save systems are retained. */
(() => {
'use strict';

const PROFILE_KEY='pz_visual_profile_v2';
const DEFAULT_PROFILE=(()=> {
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 const cores=navigator.hardwareConcurrency||4;
 return mobile||cores<=4?'HIGH':'ULTRA';
})();
let profile=DEFAULT_PROFILE;
try{profile=localStorage.getItem(PROFILE_KEY)||DEFAULT_PROFILE}catch(e){}
const CFG={
 PERFORMANCE:{pixelRatio:1,shadow:false,shadowSize:512,dust:24,lights:1,detail:.45},
 HIGH:{pixelRatio:1.45,shadow:true,shadowSize:1024,dust:72,lights:2,detail:.78},
 ULTRA:{pixelRatio:2,shadow:true,shadowSize:2048,dust:156,lights:3,detail:1}
};
if(!CFG[profile])profile=DEFAULT_PROFILE;

const FX={
 root:null,lights:[],dust:null,dustData:[],dustClock:0,ambience:0,
 stepDistance:0,lastEnemyAudio:0,lastCameraMove:0,
 materials:{},textures:{},props:[],anim:[],weapon:null,
 lowHealth:false,postReady:false,lastProfile:''
};
window.PZGraphics={
 get profile(){return profile},
 setProfile:setProfile,
 profiles:Object.keys(CFG),
 version:'2.0.0'
};

const style=document.createElement('style');
style.id='pz-ultra-realism-style';
style.textContent=[
':root{--pz-cyan:#54d7ff;--pz-red:#ff3b5d;--pz-ice:#dff7ff}',
'body.pz-low-health #hud:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 42%,rgba(145,0,18,.12) 69%,rgba(180,0,24,.46) 100%);animation:pzHeartPulse 1.9s ease-in-out infinite}',
'#hud:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.13;background:linear-gradient(90deg,transparent 49.9%,rgba(90,205,255,.3) 50%,transparent 50.1%),linear-gradient(transparent 49.9%,rgba(90,205,255,.22) 50%,transparent 50.1%);background-size:100% 100%;mix-blend-mode:screen}',
'#top{backdrop-filter:blur(8px);background:linear-gradient(100deg,rgba(2,12,23,.9),rgba(3,18,32,.48));border:1px solid rgba(83,204,245,.36);box-shadow:0 8px 30px rgba(0,0,0,.24),inset 0 0 20px rgba(48,182,255,.08)}',
'.bar{overflow:hidden;border-radius:2px;box-shadow:0 3px 15px rgba(0,0,0,.4),0 0 13px rgba(37,190,255,.2)}',
'.bar i{position:relative;box-shadow:inset 0 1px 2px rgba(255,255,255,.3);transition:width .14s linear}',
'#wp{padding:13px 16px;border:1px solid rgba(90,190,225,.25);background:linear-gradient(135deg,rgba(2,14,25,.78),rgba(2,8,15,.55));backdrop-filter:blur(7px);text-shadow:0 2px 6px #000}',
'#ammo{font-variant-numeric:tabular-nums;text-shadow:0 0 20px rgba(115,223,255,.35)}',
'#abil .ab{border-radius:3px;backdrop-filter:blur(7px);box-shadow:0 5px 18px rgba(0,0,0,.4),inset 0 0 16px rgba(58,178,230,.1)}',
'#cross{box-shadow:0 0 8px rgba(72,220,255,.35);transition:transform .07s,border-color .07s}',
'#boss{backdrop-filter:blur(8px);border-radius:3px}',
'#hint{font-weight:700;text-shadow:0 2px 8px #000,0 0 18px rgba(37,190,255,.5);letter-spacing:1.2px}',
'.pz-gfx-card{margin-top:16px;padding:14px;border:1px solid rgba(86,190,225,.28);background:linear-gradient(120deg,rgba(8,34,51,.92),rgba(3,13,23,.92));}',
'.pz-gfx-head{display:flex;justify-content:space-between;align-items:center;gap:10px;color:#8bdfff;font-size:11px;font-weight:900;letter-spacing:2px}',
'.pz-gfx-options{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px}',
'.pz-gfx-options button{margin:0;padding:9px 6px;font-size:10px;letter-spacing:1px}',
'.pz-gfx-options button.active{border-color:#a5ecff;background:linear-gradient(100deg,#167ba3,#0b3b56);color:#fff;box-shadow:0 0 14px rgba(48,187,235,.22)}',
'.pz-gfx-note{margin-top:9px;color:#779aad;font-size:10px;line-height:1.6}',
'@keyframes pzHeartPulse{0%,100%{opacity:.5}50%{opacity:1}}',
'@media(prefers-reduced-motion:reduce){body.pz-low-health #hud:after{animation:none}}'
].join('\n');
document.head.appendChild(style);

function mat(key,color,emissive,rough,metal,opacity){
 if(FX.materials[key])return FX.materials[key];
 const m=new THREE.MeshStandardMaterial({
  color:color===undefined?0xffffff:color,
  emissive:emissive||0,
  emissiveIntensity:emissive?1:0,
  roughness:rough===undefined?.68:rough,
  metalness:metal===undefined?.35:metal,
  transparent:opacity!==undefined,
  opacity:opacity===undefined?1:opacity,
  depthWrite:opacity===undefined||opacity>.92
 });
 FX.materials[key]=m;return m;
}
function basic(color,opacity){
 return new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity>=1,side:THREE.DoubleSide});
}
function box(parent,material,pos,size,rot){
 const m=new THREE.Mesh(new THREE.BoxGeometry(size[0],size[1],size[2]),material);
 m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);
 m.castShadow=true;m.receiveShadow=true;m.userData.pzCastShadow=size[1]>.35&&size[0]>.24&&size[2]>.24;parent.add(m);return m;
}
function sphere(parent,material,pos,size,segments){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments||16,segments||12),material);
 m.position.set(pos[0],pos[1],pos[2]);m.scale.set(size[0],size[1],size[2]);
 m.castShadow=false;m.receiveShadow=true;parent.add(m);return m;
}
function cylinder(parent,material,pos,radius,length,axis,segments){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,segments||12),material);
 m.position.set(pos[0],pos[1],pos[2]);
 if(axis==='x')m.rotation.z=Math.PI/2;
 if(axis==='z')m.rotation.x=Math.PI/2;
 m.castShadow=true;m.receiveShadow=true;m.userData.pzCastShadow=length>.7;parent.add(m);return m;
}
function tube(parent,points,radius,material,segments){
 const pts=points.map(p=>new THREE.Vector3(p[0],p[1],p[2]));
 const curve=new THREE.CatmullRomCurve3(pts);
 const m=new THREE.Mesh(new THREE.TubeGeometry(curve,segments||28,radius,8,false),material);
 m.castShadow=false;parent.add(m);return m;
}
function textureCanvas(key,draw,size){
 if(FX.textures[key])return FX.textures[key];
 const c=document.createElement('canvas');c.width=c.height=size||512;
 const ctx=c.getContext('2d');draw(ctx,c.width,c.height);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.anisotropy=Math.min(8,renderer&&renderer.capabilities?renderer.capabilities.getMaxAnisotropy():4);
 if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;
 FX.textures[key]=t;return t;
}
function makeMicroSurface(){
 const bump=textureCanvas('microBump',(x,w,h)=>{
  x.fillStyle='#858585';x.fillRect(0,0,w,h);
  for(let i=0;i<22000;i++){
   const g=90+Math.random()*90;x.fillStyle='rgba('+g+','+g+','+g+','+(.06+Math.random()*.2)+')';
   x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2);
  }
  for(let i=0;i<95;i++){
   x.strokeStyle='rgba(20,25,30,.28)';x.lineWidth=.5+Math.random()*1.2;
   const a=Math.random()*w,b=Math.random()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+(Math.random()-.5)*45,b+(Math.random()-.5)*4);x.stroke();
  }
 });
 const metal=textureCanvas('metalPanel',(x,w,h)=>{
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#343f49');g.addColorStop(.45,'#59636c');g.addColorStop(1,'#202a34');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=64){x.fillStyle='rgba(0,0,0,.24)';x.fillRect(0,y,w,3);x.fillStyle='rgba(210,235,245,.12)';x.fillRect(0,y+4,w,1)}
  for(let i=0;i<2300;i++){x.fillStyle=Math.random()>.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.1)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}
  x.strokeStyle='rgba(4,8,13,.85)';x.lineWidth=8;x.strokeRect(5,5,w-10,h-10);
 });
 const rough=textureCanvas('roughnessSurface',(x,w,h)=>{
  x.fillStyle='#b0b0b0';x.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){const v=80+Math.random()*170;x.fillStyle='rgba('+v+','+v+','+v+','+(.1+Math.random()*.18)+')';x.fillRect(Math.random()*w,Math.random()*h,2,2)}
 });
 return {bump,metal,rough};
}
function applySurfaceMaterials(){
 const t=makeMicroSurface();
 if(W&&W.floorM&&W.floorM.material){
  const m=W.floorM.material;m.bumpMap=t.bump;m.bumpScale=.12;m.roughnessMap=t.rough;m.roughness=.74;m.metalness=.38;m.needsUpdate=true;
 }
 if(W&&W.group){
  W.group.traverse(o=>{
   if(!o.isMesh||!o.material||Array.isArray(o.material)||o.material.map) return;
   if(o.material.isMeshStandardMaterial&&o.material.roughness>.42&&o.material.metalness>.25){
    o.material.bumpMap=t.bump;o.material.bumpScale=.035;o.material.needsUpdate=true;
   }
  });
 }
}
function setProfile(next){
 if(!CFG[next])return;
 profile=next;try{localStorage.setItem(PROFILE_KEY,next)}catch(e){}
 FX.lastProfile=next;
 if(renderer)configureRenderer();
 if(typeof W!=='undefined'&&W&&W.group)refreshShadowFlags();
 const p=$('panel');if(p&&p.querySelector('.pz-gfx-card'))renderGraphicsPanel(p);
}
window.pzSetGraphicsProfile=setProfile;

function configureRenderer(){
 if(!renderer)return;
 const c=CFG[profile];
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,c.pixelRatio));
 renderer.setSize(innerWidth,innerHeight,false);
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=profile==='ULTRA'?1.12:1.04;
 if(THREE.SRGBColorSpace&&'outputColorSpace'in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
 if(renderer.shadowMap){
  renderer.shadowMap.enabled=c.shadow;
  if(THREE.PCFSoftShadowMap!==undefined)renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 }
 renderer.physicallyCorrectLights=true;
 FX.postReady=true;
}
function refreshShadowFlags(){
 if(!renderer||!renderer.shadowMap)return;
 const enabled=CFG[profile].shadow;
 if(W&&W.group)W.group.traverse(o=>{
  if(o.isMesh){o.receiveShadow=enabled;o.castShadow=enabled&&!!o.userData.pzCastShadow}
 });
 if(W&&W.__pzKeyLight&&W.__pzKeyLight.shadow){const k=W.__pzKeyLight;k.shadow.mapSize.set(CFG[profile].shadowSize,CFG[profile].shadowSize);k.shadow.camera.updateProjectionMatrix();k.castShadow=enabled}
 if(W&&W.dyn)W.dyn.traverse(o=>{
  if(o.isMesh){o.castShadow=enabled&&!!o.userData.pzCastShadow;o.receiveShadow=false}
 });
}

/* ---------- Modular ship interior construction ---------- */
function makeWarningTexture(title,subtitle,accent){
 return textureCanvas('sign_'+title+'_'+accent,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#061522');g.addColorStop(.68,'#112536');g.addColorStop(1,'#210d18');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='#4dc7ef';x.lineWidth=8;x.strokeRect(9,9,w-18,h-18);
  x.fillStyle='#e9f7ff';x.font='900 42px Segoe UI,Arial';x.fillText(title,26,86);
  x.fillStyle='#73c7e8';x.font='bold 21px Segoe UI,Arial';x.fillText(subtitle,28,132);
  x.fillStyle=accent==='#ff365b'?'#ff365b':'#44d5ff';
  for(let i=0;i<5;i++)x.fillRect(w-155+i*22,24,13,8);
  x.fillStyle='rgba(255,255,255,.12)';for(let y=158;y<h-15;y+=12)x.fillRect(20,y,w-40,1);
 });
}
function addSign(parent,x,y,z,rot,title,subtitle,accent){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);
 box(g,mat('signHousing',0x111e2b,0,.82,.55),[0,0,0],[5.2,1.8,.22]);
 const tex=makeWarningTexture(title,subtitle,accent);
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(4.9,1.5),new THREE.MeshBasicMaterial({map:tex}));
 screen.position.z=.121;g.add(screen);
 const led=sphere(g,mat('signLed_'+accent,accent==='red'?0xff254d:0x27cfff,accent==='red'?0x9b0823:0x087b9b,.3,.3),[2.32,.62,.14],[.06,.06,.035],12);
 FX.anim.push({kind:'sign',mesh:led,phase:Math.random()*6});
 return g;
}
function addBolt(parent,x,y,z,r){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.035,8),mat('boltMetal',0x8d9ba5,0,.38,.82));
 m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.castShadow=true;parent.add(m);
 box(parent,mat('boltSlot',0x101820,0,.8,.2),[x,y,z+.02],[r*1.25,.018,.012]);
}
function addFloorGrate(parent,x,z,w,d){
 const g=new THREE.Group();g.position.set(x,.025,z);parent.add(g);
 box(g,mat('grateFrame',0x1c2832,0,.5,.78),[0,0,0],[w,.08,d]);
 box(g,mat('grateDark',0x080e14,0,.8,.35),[0,.045,0],[w-.12,.018,d-.12]);
 const bars=Math.max(5,Math.floor(w/.18));
 for(let i=0;i<bars;i++){
  const xx=-w/2+.08+i*(w-.16)/(bars-1);
  box(g,mat('grateBar',0x6e7a82,0,.38,.8),[xx,.065,0],[.035,.035,d-.16]);
 }
 for(const sx of [-1,1])for(const sz of [-1,1])addBolt(g,sx*(w/2-.12),.075,sz*(d/2-.12),.045);
 return g;
}
function addMaintenanceHatch(parent,x,z,size,accent){
 const g=new THREE.Group();g.position.set(x,.035,z);parent.add(g);
 box(g,mat('hatchBase',0x17232d,0,.5,.8),[0,0,0],[size,.12,size]);
 box(g,mat('hatchInset',0x0a1119,0,.64,.7),[0,.065,0],[size-.2,.035,size-.2]);
 for(let i=-2;i<=2;i++){
  box(g,mat('hatchRib',0x52616d,0,.4,.78),[i*size*.15,.09,0],[.045,.025,size-.32]);
 }
 const edge=mat('hatchAccent_'+accent,accent,accent,.28,.4);
 for(const s of [-1,1]){
  box(g,edge,[s*(size/2-.07),.105,0],[.045,.025,size-.15]);
  box(g,edge,[0,.105,s*(size/2-.07)],[size-.15,.025,.045]);
 }
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)addBolt(g,i*(size/2-.18),.12,j*(size/2-.18),.055);
 return g;
}
function addPipe(parent,a,b,r,material){
 const av=new THREE.Vector3(a[0],a[1],a[2]),bv=new THREE.Vector3(b[0],b[1],b[2]),d=bv.clone().sub(av);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),10),material);
 m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;m.userData.pzCastShadow=d.length()>.7;parent.add(m);return m;
}
function addWallMachinery(parent,n,accent){
 const steel=mat('machinerySteel',0x293844,0,.46,.84),dark=mat('machineryDark',0x0b151e,0,.7,.52);
 const glowMat=mat('machineryGlow_'+accent,accent,accent,.25,.45);
 // Long wall service rails and modular maintenance panels.
 for(const side of [-1,1]){
  for(let z=-34;z<=30;z+=8){
   const x=side*29.5;
   const panel=new THREE.Group();panel.position.set(x,3.6,z);panel.rotation.y=side<0?Math.PI/2:-Math.PI/2;parent.add(panel);
   box(panel,steel,[0,0,0],[4.4,3.2,.26]);
   box(panel,dark,[0,.05,.15],[3.85,2.65,.07]);
   for(let i=0;i<5;i++){
    const yy=-1.0+i*.5;
    box(panel,mat('machineRib_'+i,0x53636e,0,.48,.78),[0,yy,.2],[3.55,.045,.035]);
   }
   box(panel,glowMat,[0,1.28,.22],[3.8,.055,.055]);
   box(panel,dark,[0,-1.28,.22],[3.8,.06,.05]);
   for(let sx of [-1,1])for(let sy of [-1,1])addBolt(panel,sx*1.94,sy*1.37,.24,.055);
   if((z+34)%16===0)addSign(parent,side*29.32,6.35,z,side<0?Math.PI/2:-Math.PI/2,
     'SECTOR '+String(n).padStart(2,'0'),n>=13?'BIO CONTAINMENT / LOCKED':'SHIP SYSTEMS / ONLINE',
     n>=13?'#ff365b':'#39caff');
  }
 }
 // Ceiling service pipes, cable trays and braces.
 const pipeA=mat('pipePrimary',0x566874,0,.32,.88);
 const pipeB=mat('pipeSecondary',0x283944,0,.44,.83);
 const cable=mat('cableBlack',0x101820,0,.78,.25);
 for(const s of [-1,1]){
  addPipe(parent,[s*27.5,7.25,-36],[s*27.5,7.25,36],.16,pipeA);
  addPipe(parent,[s*26.8,7.0,-36],[s*26.8,7.0,36],.085,pipeB);
  addPipe(parent,[s*26.1,7.4,-36],[s*26.1,7.4,36],.045,cable);
  for(let z=-32;z<=32;z+=8){
   box(parent,pipeB,[s*27.1,7.15,z],[1.25,.12,.22]);
   box(parent,pipeA,[s*29.1,4.1,z],[.08,3.7,.12]);
  }
 }
 // Ceiling struts, lamps and cable suspension brackets.
 for(let z=-32;z<=32;z+=8){
  box(parent,steel,[0,7.7,z],[56,.18,.2]);
  box(parent,glowMat,[0,7.62,z],[5.6,.06,.13]);
  for(const s of [-1,1]){
   box(parent,steel,[s*18,7.48,z],[.17,.5,.2]);
   addPipe(parent,[s*18,7.2,z],[s*18,6.8,z],.045,cable);
  }
 }
}
function addCeilingLamps(parent,n,accent){
 for(let x=-22;x<=22;x+=11){
  for(let z=-28;z<=28;z+=14){
   const g=new THREE.Group();g.position.set(x,7.75,z);parent.add(g);
   const frame=mat('lampFrame',0x1a2731,0,.38,.82);
   box(g,frame,[0,0,0],[3.2,.18,1.1]);
   box(g,mat('lampDiffuser',0x9cddf0,0x4592ac,.24,.12),[0,-.105,0],[2.55,.035,.68]);
   for(const s of [-1,1])box(g,mat('lampEnd',accent,accent,.24,.35),[s*1.48,-.12,0],[.12,.06,.82]);
   if(FX.lights.length<CFG[profile].lights&&((x===-22||x===0||x===22)&&(z===-28||z===0||z===28))){const light=new THREE.PointLight(accent,n>=13?.72:.48,15,2.1);light.position.set(0,-.28,0);g.add(light);FX.lights.push({light,phase:Math.random()*10,base:light.intensity,kind:n>=13?'unstable':'steady'})}
  }
 }
}
function addFloorDetails(parent,n,accent){
 // Main service hatches and traction strips.
 addMaintenanceHatch(parent,0,-15,5.5,accent);
 addMaintenanceHatch(parent,-18,14,3.6,accent);
 addMaintenanceHatch(parent,18,-2,3.6,accent);
 addFloorGrate(parent,-25,-24,3.6,2.8);
 addFloorGrate(parent,25,17,3.6,2.8);
 addFloorGrate(parent,-25,24,3.6,2.8);
 // Recessed hazard striping around access and combat lanes.
 const yellow=mat('hazardYellow',0xdcae3c,0,.56,.48);
 const black=mat('hazardBlack',0x101820,0,.66,.28);
 for(let side of [-1,1]){
  box(parent,yellow,[side*27,.025,0],[.22,.035,70]);
  for(let z=-33;z<34;z+=1.3)box(parent,black,[side*27,.047,z],[.25,.015,.62],[0,0,side*.18]);
 }
 for(const z of [-4,25]){
  box(parent,mat('zoneAccent_'+z,accent,accent,.3,.35),[0,.028,z],[54,.025,.09]);
  for(let x=-26;x<=26;x+=3){
   box(parent,black,[x,.045,z+.18],[1.1,.018,.05]);
  }
 }
 // Small bolts and floor panel seams, intentionally kept away from main movement lane.
 const boltMat=mat('floorBolt',0x84939e,0,.3,.86);
 for(let x=-24;x<=24;x+=8){
  for(let z=-32;z<=32;z+=8){
   cylinder(parent,boltMat,[x,.028,z],.065,.035,'y',8);
   box(parent,mat('floorBoltSlot',0x1a252e,0,.65,.55),[x,.05,z],[.08,.012,.018]);
  }
 }
 // Service drains with a subtle metallic lip.
 for(const z of [-30,0,30]){
  box(parent,black,[0,.026,z],[8,.04,.6]);
  for(let x=-3.6;x<=3.6;x+=.3)box(parent,boltMat,[x,.055,z],[.035,.025,.52]);
 }
}
function addBioResidue(parent,n,accent){
 if(n<8)return;
 const bio=mat('bioFilm',0x163c38,0x063e38,.18,.02,.42);
 const vein=mat('bioVein',accent,accent,.28,.1,.58);
 for(let side of [-1,1]){
  for(let z=-27;z<=24;z+=17){
   const x=side*(25+Math.sin(z)*1.4);
   const g=new THREE.Group();g.position.set(x,.09,z);parent.add(g);
   const w=2.1+(n%4)*.35;
   const patch=new THREE.Mesh(new THREE.CircleGeometry(w,24),bio);patch.rotation.x=-Math.PI/2;patch.scale.set(1,.52,1);g.add(patch);
   for(let k=0;k<4;k++){
    const s=k%2?1:-1;
    tube(g,[[0,.012,0],[s*.45,.025,-.3],[s*.78,.02,-.85],[s*1.35,.015,-1.25]],.018,vein,16).rotation.x=-Math.PI/2;
   }
   for(let k=0;k<5;k++){
    const node=sphere(g,vein,[Math.sin(k*2)*w*.45,.04,Math.cos(k*1.7)*w*.34],[.06,.025,.09],10);
    FX.anim.push({kind:'bio',mesh:node,phase:Math.random()*6});
   }
  }
 }
}
function addAtmosphere(parent,n){
 const c=CFG[profile],count=c.dust;
 const geo=new THREE.BufferGeometry(),pos=new Float32Array(count*3);
 FX.dustData=[];
 for(let i=0;i<count;i++){
  const x=(Math.random()-.5)*58,y=.35+Math.random()*7.2,z=(Math.random()-.5)*78;
  pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
  FX.dustData.push({x,y,z,vx:(Math.random()-.5)*.11,vy:.025+Math.random()*.06,vz:(Math.random()-.5)*.11,phase:Math.random()*6.28});
 }
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0x9bdcf0,size:.045,transparent:true,opacity:.38,depthWrite:false,sizeAttenuation:true}));
 points.name='PZ_ATMOSPHERIC_DUST';parent.add(points);FX.dust=points;
 if(n>=13){
  const mistGeo=new THREE.BufferGeometry(),arr=[];
  for(let i=0;i<44;i++)arr.push((Math.random()-.5)*45,.3+Math.random()*1.4,(Math.random()-.5)*70);
  mistGeo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
  const mist=new THREE.Points(mistGeo,new THREE.PointsMaterial({color:0x4ca3b7,size:.22,transparent:true,opacity:.12,depthWrite:false}));
  mist.name='PZ_LOW_CONTAINMENT_MIST';parent.add(mist);FX.props.push(mist);
 }
}
function buildEnvironment(n){
 if(!W||!W.group)return;
 FX.root=W.group;FX.lights=[];FX.anim=[];FX.props=[];FX.dust=null;FX.dustData=[];
 const accent=FL[n-1][1];
 const profileColor=n>=13?0xff385a:accent;
 addWallMachinery(W.group,n,profileColor);
 addCeilingLamps(W.group,n,profileColor);
 addFloorDetails(W.group,n,profileColor);
 addBioResidue(W.group,n,profileColor);
 addAtmosphere(W.group,n);
 applySurfaceMaterials();
 // One broad key light makes props and creature forms read with depth.
 if(profile!=='PERFORMANCE'){
  const key=new THREE.DirectionalLight(0x9ec9e6,n>=13?1.05:.82);
  key.position.set(-16,22,23);key.target.position.set(0,0,0);W.group.add(key);W.group.add(key.target);
  key.castShadow=CFG[profile].shadow;
  key.shadow.mapSize.set(CFG[profile].shadowSize,CFG[profile].shadowSize);
  key.shadow.camera.left=-34;key.shadow.camera.right=34;
  key.shadow.camera.top=46;key.shadow.camera.bottom=-46;
  key.shadow.camera.near=.5;key.shadow.camera.far=70;
  key.shadow.bias=-.00035;key.shadow.normalBias=.035;key.shadow.radius=3;key.shadow.camera.updateProjectionMatrix();
  W.__pzKeyLight=key;
 }
 refreshShadowFlags();
}
function updateEnvironment(dt){
 if(!W||!W.group||!FX.root||FX.root!==W.group)return;
 const t=W.t||0,n=P.floor;
 for(const q of FX.lights){
  const flicker=q.kind==='unstable'?(.74+.26*Math.sin(t*7+q.phase)*Math.sin(t*1.7+q.phase)):1;
  q.light.intensity=q.base*flicker;
 }
 if(W.emer&&n>=8){
  const pulse=.35+.3*(.5+.5*Math.sin(t*2.1));
  W.emer.intensity=Math.max(W.emer.intensity,pulse);
 }
 if(FX.dust&&FX.dust.geometry){
  const a=FX.dust.geometry.attributes.position.array;
  for(let i=0;i<FX.dustData.length;i++){
   const p=FX.dustData[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   p.x+=Math.sin(t*.55+p.phase)*dt*.025;
   if(p.y>7.8){p.y=.25;p.x=(Math.random()-.5)*58;p.z=(Math.random()-.5)*78}
   if(p.x>30)p.x=-30;if(p.x<-30)p.x=30;
   if(p.z>40)p.z=-40;if(p.z<-40)p.z=40;
   a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z;
  }
  FX.dust.geometry.attributes.position.needsUpdate=true;
 }
 for(const a of FX.anim){
  if(!a.mesh||!a.mesh.material)continue;
  if(a.kind==='bio')a.mesh.material.emissiveIntensity=.5+.22*Math.sin(t*1.7+a.phase);
  if(a.kind==='sign')a.mesh.material.emissiveIntensity=.55+.18*Math.sin(t*2+a.phase);
 }
}

/* ---------- Player weapon craftsmanship ---------- */
function weaponDetail(){
 if(!PM||!PM.w||!WD[P.cur])return;
 const w=PM.w,d=WD[P.cur];
 const steel=mat('weaponSteel',0x34434d,0,.28,.91);
 const edge=mat('weaponEdge',0x82939c,0,.24,.94);
 const dark=mat('weaponDark',0x101820,0,.54,.72);
 const emissive=mat('weaponEnergy_'+P.cur,d.col,d.col,.2,.55);
 if(d.gun){
  // Raised top rail with repeating slots.
  box(w,steel,[0,.115,.33],[.12,.045,.67]);
  for(let i=0;i<8;i++)box(w,edge,[0,.143,.08+i*.072],[.14,.018,.022]);
  // Barrel jacket, muzzle ring and inner dark bore.
  cylinder(w,steel,[0,.005,.72],.066,.48,'z',12);
  cylinder(w,edge,[0,.005,.96],.078,.06,'z',16);
  cylinder(w,dark,[0,.005,.996],.043,.012,'z',12);
  // Magazine and grip housing.
  box(w,dark,[0,-.18,.24],[.13,.28,.18]);
  box(w,steel,[0,-.31,.24],[.11,.12,.14]);
  // Side ejection panel and visible fasteners.
  box(w,edge,[.055,.035,.23],[.018,.12,.23]);
  for(const z of [.11,.34,.55])sphere(w,edge,[.073,.04,z],[.018,.018,.018],8);
  // Small illuminated status line.
  box(w,emissive,[-.065,.095,.32],[.012,.023,.34]);
  if(P.cur==='SNIPER'){
   cylinder(w,dark,[0,.22,.37],.075,.42,'z',12);
   cylinder(w,edge,[0,.22,.16],.105,.055,'z',16);
   box(w,emissive,[0,.29,.37],[.028,.014,.3]);
   for(const s of [-1,1])box(w,steel,[s*.09,.2,.37],[.025,.09,.42]);
  }
  if(P.cur==='HELL'){
   for(let i=0;i<3;i++)cylinder(w,steel,[(i-1)*.07,-.02,.73],.035,.42,'z',10);
   box(w,dark,[0,.19,.3],[.26,.1,.27]);
  }
  if(P.cur==='PLASMA'){
   const coil=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,8,20),emissive);
   coil.position.set(0,.11,.48);coil.rotation.x=Math.PI/2;w.add(coil);
   for(let i=0;i<4;i++)box(w,emissive,[0,-.02,.17+i*.13],[.17,.035,.025]);
  }
 }else{
  box(w,steel,[0,0,.24],[.09,.1,.48]);
  box(w,dark,[0,-.02,.43],[.07,.16,.24]);
  if(P.cur==='SWORD'){
   const blade=new THREE.Mesh(new THREE.BoxGeometry(.035,.045,d.len*.72),emissive);
   blade.position.set(0,.025,.72);w.add(blade);
   const guard=new THREE.Mesh(new THREE.BoxGeometry(.32,.07,.09),steel);guard.position.set(0,0,.48);w.add(guard);
  }else if(P.cur==='AXE'){
   const blade=new THREE.Mesh(new THREE.ConeGeometry(.25,.42,4),edge);blade.rotation.z=Math.PI/2;blade.position.set(.18,0,.85);w.add(blade);
   box(w,dark,[0,-.12,.28],[.075,.14,.28]);
  }
 }
 FX.weapon=w;
}
const baseEquipMesh=equipMesh;
equipMesh=function(){baseEquipMesh();try{weaponDetail()}catch(e){console.warn('PZ weapon details:',e)}};

/* ---------- Locomotion, camera and combat feedback ---------- */
function footstep(speed){
 if(typeof AC==='undefined'||!AC)return;
 try{
  if(speed>1){nz(.075,.075,420);tone(speed>8?68:48,.075,'sine',.035,-17)}
  else{nz(.045,.035,900)}
 }catch(e){}
}
const oldPlayerUpdate=updPlayer;
updPlayer=function(dt){
 const before=PL.clone(),was=G.K.KeyW||G.K.KeyA||G.K.KeyS||G.K.KeyD;
 oldPlayerUpdate(dt);
 const moved=before.distanceTo(PL);
 if(was&&moved>.002&&G.state==='play'){
  FX.stepDistance+=moved;
  const sprint=!!G.K.ShiftLeft,threshold=sprint?.95:1.36;
  if(FX.stepDistance>=threshold){FX.stepDistance=0;footstep(sprint?10:5)}
 }else FX.stepDistance=Math.max(0,FX.stepDistance-dt*.5);
 if(PM&&PM.slot&&G.state==='play'){
  const moving=was?1:0,phase=(W.t||0)*(G.K.ShiftLeft?12:8);
  PM.slot.rotation.y=Math.sin(phase*.5)*.022*moving+(G.aim?-.035:0);
  PM.slot.rotation.z=Math.sin(phase)*.018*moving;
  PM.slot.position.y=1.35+Math.abs(Math.sin(phase))*.012*moving;
 }
 if(PM&&PM.__pzArmor){
  const glowAmt=.62+.22*Math.sin((W.t||0)*2.4);
  PM.__pzArmor.cyan.emissiveIntensity=glowAmt;
 }
};
const oldCamUpdate=updCam;
updCam=function(dt){
 oldCamUpdate(dt);
 const moving=G.K.KeyW||G.K.KeyA||G.K.KeyS||G.K.KeyD;
 if(moving&&G.state==='play'){
  const phase=(W.t||0)*(G.K.ShiftLeft?12:8);
  camera.position.y+=Math.abs(Math.sin(phase))*(G.K.ShiftLeft?.045:.022);
  camera.rotation.z+=(G.K.KeyA?-.006:G.K.KeyD?.006:0);
 }
 // A subtle suit-mounted light spill, dimmed when not aiming.
 if(PM&&PM.light)PM.light.intensity=Math.max(PM.light.intensity,G.aim?.16:.035);
};

/* ---------- Audio ambience and threat proximity ---------- */
function updateAudio(dt){
 if(G.state!=='play'||typeof AC==='undefined'||!AC)return;
 FX.ambience-=dt;
 if(FX.ambience<=0){
  FX.ambience=8+Math.random()*9;
  try{
   const f=P.floor>=13?39:P.floor>=7?47:56;
   tone(f,2.5,'sine',.018,-5);
   if(P.floor>=8)tone(f*2.04,1.35,'triangle',.012,4,.16);
  }catch(e){}
 }
 const now=performance.now();
 if(W&&W.enemies&&now-FX.lastEnemyAudio>2400){
  let nearest=null,dist=999;
  for(const e of W.enemies){const d=Math.hypot(e.pos.x-PL.x,e.pos.z-PL.z);if(d<dist){dist=d;nearest=e}}
  if(nearest&&dist<9){
   FX.lastEnemyAudio=now;
   if(dist<5&&Math.random()<.6)sfx('growl');
   else if(Math.random()<.35){try{tone(52+Math.random()*22,.32,'sawtooth',.025,-15)}catch(e){}}
  }
 }
 if(P.hp/P.maxHp<.24){
  if(!FX.lowHealth){FX.lowHealth=true;document.body.classList.add('pz-low-health')}
 }else if(FX.lowHealth){FX.lowHealth=false;document.body.classList.remove('pz-low-health')}
}

/* ---------- Graphics profile controls ---------- */
function renderGraphicsPanel(panelNode){
 const node=panelNode||$('panel');if(!node)return;
 let old=node.querySelector('.pz-gfx-card');if(old)old.remove();
 const target=node.querySelector('.box');if(!target)return;
 const card=document.createElement('section');card.className='pz-gfx-card';
 card.innerHTML='<div class="pz-gfx-head"><span>ADVANCED RENDERING</span><span id="pz-gfx-current">'+profile+'</span></div>'+
 '<div class="pz-gfx-options">'+
 '<button data-mode="PERFORMANCE">PERFORMANCE</button>'+
 '<button data-mode="HIGH">HIGH</button>'+
 '<button data-mode="ULTRA">ULTRA</button></div>'+
 '<div class="pz-gfx-note" id="pz-gfx-note">ULTRA는 고해상도 그림자와 세밀한 표면 효과를 사용합니다. 기기가 느려지면 HIGH를 선택하세요.</div>';
 target.appendChild(card);
 card.querySelectorAll('button[data-mode]').forEach(b=>{
  b.classList.toggle('active',b.dataset.mode===profile);
  b.onclick=()=>setProfile(b.dataset.mode);
 });
}
const baseSettings=settings;
settings=function(fromMenu){
 baseSettings(fromMenu);
 renderGraphicsPanel($('panel'));
};
const baseInit=init;
init=function(){
 baseInit();
 configureRenderer();
 if(renderer&&renderer.shadowMap)renderer.shadowMap.enabled=CFG[profile].shadow;
};
const baseBuildFloor=buildFloor;
buildFloor=function(n){
 baseBuildFloor(n);
 try{buildEnvironment(n)}catch(e){console.warn('PZ environment build:',e)}
};
const baseUpdate=update;
update=function(raw){
 baseUpdate(raw);
 const dt=Math.min(raw,.05);
 updateEnvironment(dt);
 updateAudio(dt);
};
const baseResize=window.onresize;
window.addEventListener('resize',()=>{
 if(renderer){renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,CFG[profile].pixelRatio))}
});
window.addEventListener('beforeunload',()=>{try{document.body.classList.remove('pz-low-health')}catch(e){}});
console.info('[PROJECT ZERO] Ultra realism layer loaded · profile:',profile);
})();