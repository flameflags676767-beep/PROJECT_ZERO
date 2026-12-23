'use strict';
// ===================== BOSS HELPERS =====================
const pcv=()=>V(PL.x,PL.y+1.1,PL.z);
const faceP=b=>{b.m.rotation.y=Math.atan2(PL.x-b.pos.x,PL.z-b.pos.z)};
const bmuz=(b,up)=>V(b.pos.x+Math.sin(b.m.rotation.y)*b.r*.8,b.pos.y+(up||b.cy),b.pos.z+Math.cos(b.m.rotation.y)*b.r*.8);
const aimv=(f,sp)=>pcv().sub(f).add(V(R(-sp,sp),R(-sp,sp),R(-sp,sp))).normalize();
const bclamp=b=>{b.pos.x=cl(b.pos.x,-HX+b.r,HX-b.r);b.pos.z=cl(b.pos.z,-HZ+b.r,HZ-b.r)};
const hitA=(x,z,r,d)=>{burst(V(x,.5,z),0xff6633,8,5);if(Math.hypot(PL.x-x,PL.z-z)<r&&PL.y<.5)hurt(d,V(x,0,z))};
const dirP=b=>{const dx=PL.x-b.pos.x,dz=PL.z-b.pos.z,l=Math.hypot(dx,dz)||1;return V(dx/l,0,dz/l)};
function* leap(b,tx,tz,dur,h){const sx=b.pos.x,sz=b.pos.z;let t=0;while(t<dur){t+=G.edt;const k=Math.min(1,t/dur);b.pos.x=sx+(tx-sx)*k;b.pos.z=sz+(tz-sz)*k;b.pos.y=Math.sin(k*Math.PI)*h;yield 0}b.pos.y=0}
function summon(t,n,b,o){if(W.enemies.length>8)return;for(let i=0;i<n;i++){const e=spawnEnemy(t,b.pos.x+R(-5,5),b.pos.z+R(-5,5),Object.assign({aggro:true},o||{}));e.summoned=1;burst(e.pos,0xaa66ff,5,3)}}
// ===================== ATTACKS =====================
const A={};
A.gun=function*(b){for(let i=0;i<(b.ber?20:14);i++){faceP(b);shoot(bmuz(b),aimv(bmuz(b),.07),24,7*DM(),0xffaa33);yield .1}};
A.missile=function*(b){faceP(b);const n=b.ber?7:5;for(let i=0;i<n;i++){shoot(bmuz(b,b.cy+1.5),V(R(-.6,.6),1,R(-.6,.6)),11,14*DM(),0xff4422,{home:2.5,life:6,size:1.5});yield .25}yield .6};
A.charge=function*(b){faceP(b);const d=dirP(b);teleLine(b.pos,V(b.pos.x+d.x*34,0,b.pos.z+d.z*34),b.r*1.4,1,null);yield 1;b.noFace=true;let t=0,hit=0;while(t<.9){const dt=G.edt;t+=dt;b.pos.addScaledVector(d,26*dt);bclamp(b);if(!hit&&Math.hypot(PL.x-b.pos.x,PL.z-b.pos.z)<b.r+.8&&PL.y<1.5){hit=1;hurt(28*DM(),b.pos)}yield 0}b.noFace=false;yield .5};
A.acid=function*(b){for(let i=0;i<(b.ber?9:6);i++){const x=cl(PL.x+R(-3,3),-HX+3,HX-3),z=cl(PL.z+R(-3,3),-HZ+3,HZ-3);tele(x,z,3.2,1.1,()=>{hitA(x,z,3.2,18*DM());zone(x,z,3.2,4,9*DM(),0x9b30ff)});yield .45}yield 1};
A.jump=function*(b){faceP(b);const tx=PL.x,tz=PL.z;tele(tx,tz,5,1.1,()=>{hitA(tx,tz,5,30*DM());shock(tx,tz,12,14,16*DM())});yield* leap(b,tx,tz,1.1,5);yield .8};
A.split=function*(b){summon('CRAWLER',4,b,{col:0xaa44ff,hpMul:.6,small:true});yield 1.6};
A.sweep=function*(b){faceP(b);const a0=Math.atan2(PL.x-b.pos.x,PL.z-b.pos.z),dr=Math.random()<.5?1:-1,s=a0-dr*1,L=46;teleLine(b.pos,V(b.pos.x+Math.sin(s)*L,0,b.pos.z+Math.cos(s)*L),.8,1,null);yield 1;
 const m=mk(BOX,MB(0xff3366,.8),1.4,.6,L,0,1,0);W.dyn.add(m);let t=0,tk=0;b.noFace=true;while(t<2.2){t+=G.edt;tk-=G.edt;const a=s+dr*2*(t/2.2),ex=b.pos.x+Math.sin(a)*L,ez=b.pos.z+Math.cos(a)*L;m.position.set((b.pos.x+ex)/2,1,(b.pos.z+ez)/2);m.rotation.y=a;b.m.rotation.y=a;
  if(tk<=0&&segDist(PL.x,PL.z,b.pos.x,b.pos.z,ex,ez)<1.1&&PL.y<1.6){tk=.25;hurt(13*DM(),b.pos)}yield 0}b.noFace=false;W.dyn.remove(m);yield .5};
A.stomp=function*(b){const x=b.pos.x,z=b.pos.z;tele(x,z,6,.9,()=>{hitA(x,z,6,28*DM());shock(x,z,13,28,20*DM())});yield 1.9};
A.field=function*(b){for(let i=0;i<4;i++){const x=cl(PL.x+R(-8,8),-HX+3,HX-3),z=cl(PL.z+R(-8,8),-HZ+3,HZ-3);tele(x,z,3.5,1.3,()=>zone(x,z,3.5,9,22*DM(),0x44aaff));yield .4}yield 1.5};
A.blink=function*(b,n){b.vis&&b.vis(0);const dx=Math.sin(G.yaw),dz=Math.cos(G.yaw);b.pos.set(PL.x+dx*3,0,PL.z+dz*3);bclamp(b);burst(V(b.pos.x,1,b.pos.z),0x66aaff,8,4);yield .3;faceP(b);const d=dirP(b),x=b.pos.x+d.x*1.6,z=b.pos.z+d.z*1.6;tele(x,z,3.2,.55,()=>hitA(x,z,3.2,26*DM()));yield .6;b.weakT=2.4;yield 2};
A.triple=function*(b){for(let i=0;i<3;i++){b.vis&&b.vis(0);const a=R(0,6.28);b.pos.set(PL.x+Math.cos(a)*3.5,0,PL.z+Math.sin(a)*3.5);bclamp(b);faceP(b);yield .25;const d=dirP(b),x=b.pos.x+d.x*1.6,z=b.pos.z+d.z*1.6;tele(x,z,3,.4,()=>hitA(x,z,3,22*DM()));yield .5}b.weakT=2.2;yield 2};
A.ambush=function*(b){for(let i=0;i<3;i++){const a=R(0,6.28);b.pos.set(PL.x+Math.cos(a)*10,0,PL.z+Math.sin(a)*10);bclamp(b);faceP(b);yield .35;for(let j=-1;j<=1;j++){const d=aimv(bmuz(b),0).applyAxisAngle(V(0,1,0),j*.18);shoot(bmuz(b),d,20,10*DM(),0x66ddff)}yield .5}b.weakT=1.6;yield 1.5};
A.tent=function*(b){faceP(b);const d=dirP(b);for(let i=1;i<=(b.phase?9:7);i++){const x=b.pos.x+d.x*i*3.2+R(-1,1),z=b.pos.z+d.z*i*3.2+R(-1,1);tele(x,z,2.3,.7,()=>hitA(x,z,2.3,22*DM()));yield .16}yield 1.2};
A.toxic=function*(b){const x=b.pos.x,z=b.pos.z;tele(x,z,10,1.4,()=>{hitA(x,z,10,34*DM());zone(x,z,6,5,10*DM(),0x66ff33)});yield 2};
A.rain=function*(b){for(let i=0;i<10;i++){const x=cl(i%3===0?PL.x+R(-2,2):R(-HX+4,HX-4),-HX+3,HX-3),z=cl(i%3===0?PL.z+R(-2,2):R(-HZ+4,HZ-4),-HZ+3,HZ-3);tele(x,z,3.2,1.1,()=>hitA(x,z,3.2,20*DM()));yield .28}yield 1};
A.eggs=function*(b){for(let i=0;i<5;i++){const x=cl(b.pos.x+R(-14,14),-HX+2,HX-2),z=cl(b.pos.z+R(-6,16),-HZ+2,HZ-2),e=mk(SPH,M(0xddddaa,.3),.6,.9,.6,x,.8,z);W.dyn.add(e);later(2.6,()=>{W.dyn.remove(e);if(W.enemies.length<10){const c=spawnEnemy('CRAWLER',x,z,{aggro:true,hpMul:.8});c.summoned=1}burst(V(x,.5,z),0xddddaa,8,4)});yield .25}yield 1.2};
A.spray=function*(b){faceP(b);const a0=Math.atan2(PL.x-b.pos.x,PL.z-b.pos.z);for(let k=0;k<3;k++){for(let j=-4;j<=4;j++){const a=a0+j*.13;shoot(bmuz(b,b.cy+1),V(Math.sin(a),-.05,Math.cos(a)),15,8*DM(),0x88ff33)}yield .6}yield .6};
A.tail=function*(b){const x=b.pos.x,z=b.pos.z;tele(x,z,9,1,()=>hitA(x,z,9,34*DM()));yield 1.2;tele(x,z,14,.9,()=>hitA(x,z,14,22*DM()));yield 1.8};
A.brood=function*(b){summon('CRAWLER',4,b,{hpMul:.8});yield 1.6};
A.laser=function*(b){faceP(b);for(let k=0;k<3;k++){const o=V(b.pos.x,0,b.pos.z),t=V(PL.x+R(-3,3),0,PL.z+R(-3,3)),d=t.clone().sub(o).normalize().multiplyScalar(50).add(o);teleLine(o,d,1.2,1,()=>{if(segDist(PL.x,PL.z,o.x,o.z,d.x,d.z)<1.2)hurt(20*DM(),o)});yield .7}yield 1.2};
A.drones=function*(b){summon('DRONE',2,b,{});yield 1.8};
A.hack=function*(b){G.sealT=8;banner('SYSTEM HACKED','특수 능력 8초 봉인',2.5);for(let i=0;i<14;i++){const a=i/14*6.28;shoot(bmuz(b),V(Math.cos(a),0,Math.sin(a)),12,9*DM(),0x00ffee)}yield 2};
A.burst=function*(b){for(let i=0;i<44;i++){const a=i*.4;shoot(bmuz(b,b.cy),V(Math.cos(a),0,Math.sin(a)),13,7*DM(),0xff44aa);if(i%2)shoot(bmuz(b,b.cy),V(Math.cos(-a),0,Math.sin(-a)),10,7*DM(),0xaa44ff);yield .07}yield .8};
A.pulse=function*(b){for(let i=0;i<5;i++){const x=Math.abs(PL.x)<28&&i%2?PL.x:R(-27,27),a=V(x,0,-HZ),c=V(x,0,HZ);teleLine(a,c,2.2,1,()=>{if(segDist(PL.x,PL.z,a.x,a.z,c.x,c.z)<1.8)hurt(30*DM(),a)});yield .5}yield 1.2};
// ===================== BOSS DEFS =====================
const BD={
GUARD:{name:'GUARD-01',hp:1500,r:2.2,cy:2.8,pref:10,spd:3,base:1.3,ph:[.5],atk:[A.gun,A.missile,A.charge],drop:'HELL',
 build(b){const g=b.m,st=M(0x4b535c,0,.4,.8),dk=M(0x22272d,0,.5,.7);mk(BOX,st,3,3,2,0,3.2,0,g);mk(BOX,dk,1.4,1,1.4,0,5.1,.1,g);mk(BOX,M(0xff2a2a,2),1.1,.2,.2,0,5.15,.8,g);
  for(const s of[-1,1]){mk(BOX,dk,.9,2.6,1,s*1,1.3,0,g);mk(BOX,st,1,1,1,s*2.1,3.6,0,g);mk(CYL,dk,.3,2,.3,s*2.1,3.4,1,g).rotation.x=Math.PI/2}
  b.weak.push({m:mk(SPH,M(0xff2020,2.5),.6,.6,.6,0,3.5,-1.1,g),r:.85,mult:2.5})},onPhase(b){b.ber=true;b.m.children[0].material=M(0x6b2a2a,.3,.4,.8)}},
SLIME:{name:'SLIME-09',hp:3000,r:3,cy:2.4,pref:9,spd:2.4,base:1.2,ph:[.5],atk:[A.acid,A.jump,A.split],drop:'SWORD',
 build(b){const g=b.m;mk(SPH,M(0x8a2be2,.4,.2,.1,.6),3,2.6,3,0,2.4,0,g);b.weak.push({m:mk(SPH,M(0xffffaa,3),.8,.8,.8,0,2.4,0,g),r:1.1,mult:2.5});for(let i=0;i<6;i++)mk(SPH,M(0xcc88ff,.8,.2,.1,.7),.4,.4,.4,R(-1.5,1.5),R(1,3.5),R(-1.5,1.5),g)},onPhase(b){b.atk=[A.acid,A.jump,A.split,A.acid]}},
TITAN:{name:'TITAN-X',hp:4500,r:3.4,cy:3.5,pref:14,spd:2.4,base:1.3,ph:[.5],atk:[A.sweep,A.missile,A.stomp,A.field],drop:'SNIPER',
 build(b){const g=b.m,st=M(0x5a636d,0,.4,.8),dk=M(0x1e2329,0,.5,.7);mk(BOX,st,4.4,4,3,0,5,0,g);mk(BOX,dk,1.6,1.2,1.6,0,7.6,.2,g);mk(BOX,M(0xff3322,2),1.4,.25,.1,0,7.7,1.05,g);
  for(const s of[-1,1]){mk(BOX,dk,1.4,3.2,1.6,s*1.6,1.6,0,g);mk(BOX,st,1.6,1.6,2,s*3,6.6,0,g);b.weak.push({m:mk(SPH,M(0x44ccff,3),.7,.7,.7,s*3,7.7,0,g),r:1,mult:2.5});mk(CYL,dk,.4,3,.4,s*3.4,4.5,1.2,g).rotation.x=Math.PI/2}}},
PHANTOM:{name:'PHANTOM',hp:5000,r:1.7,cy:1.7,pref:7,spd:5,base:1.0,ph:[.5],atk:[A.blink,A.triple,A.ambush],drop:'PLASMA',
 build(b){const g=b.m,pm=new THREE.MeshStandardMaterial({color:0x3a6a7a,transparent:true,opacity:.1,emissive:0x112a33,depthWrite:false});b.pm=pm;mk(BOX,pm,.9,1.5,.5,0,2,0,g);mk(SPH,pm,.35,.4,.4,0,3.1,.1,g);
  for(const s of[-1,1]){mk(BOX,pm,.2,1.8,.2,s*.7,1.9,.2,g).rotation.x=-.5;mk(CONE,pm,.15,.7,.15,s*.7,.9,.9,g).rotation.x=Math.PI/2;mk(BOX,pm,.28,1.6,.28,s*.3,.8,0,g)}
  b.heart=mk(SPH,M(0xff2244,3),.35,.35,.35,0,2.2,.3,g);b.heart.visible=false;b.weak.push({m:b.heart,r:.8,mult:3,on:()=>b.weakT>0});b.bm=()=>b.weakT>0?1:.5;
  b.tick=(b,dt)=>{b.weakT-=dt;pm.opacity=b.weakT>0?.8:.1+.05*Math.sin(W.t*8);b.heart.visible=b.weakT>0}}},
SUBJ:{name:'SUBJECT-099',hp:7500,r:2.8,cy:2.6,pref:9,spd:3.4,base:1.1,ph:[.3],atk:[A.tent,A.charge,A.toxic],drop:'AXE',
 build(b){const g=b.m,sk=M(0x8a4a5a,.2,.5,.2);b.sk=sk;mk(SPH,sk,2,2.4,1.7,0,3,0,g);mk(SPH,sk,.8,.9,.8,0,5.2,.2,g);mk(BOX,M(0xffee44,2),.6,.1,.1,0,5.3,.9,g);b.tents=[];
  for(let i=0;i<6;i++){const t=new THREE.Group();t.position.set(Math.cos(i)*1.5,2.5+i%2,Math.sin(i)*1.3);t.rotation.y=i;mk(CYL,sk,.18,3.4,.18,0,0,1.6,t).rotation.x=Math.PI/2.2;g.add(t);b.tents.push(t)}
  b.weak.push({m:mk(SPH,M(0xff44aa,3),.65,.65,.65,0,3.2,.95,g),r:.95,mult:2.5});b.anim=(b,t)=>b.tents.forEach((x,i)=>x.rotation.x=Math.sin(t*2+i)*.4)},
 onPhase(b){b.m.scale.setScalar(1.3);b.r*=1.3;b.cy*=1.3;b.sk.color.set(0xaa2233);b.sk.emissive.set(0x550011);b.sk.emissiveIntensity=.8;b.atk=[A.tent,A.toxic,A.charge,A.rain];b.spd=4.6}},
QUEEN:{name:'NEST QUEEN',hp:9000,r:3.6,cy:2.6,pref:13,spd:2.4,base:1.1,ph:[.5],atk:[A.eggs,A.spray,A.tail,A.brood],drop:null,
 build(b){const g=b.m,sk=M(0x2a3a22,.1,.4,.5);mk(SPH,sk,3,2,4,0,2.8,-2.5,g);mk(SPH,sk,2,1.7,2,0,3,.5,g);mk(CONE,sk,1.4,2.6,1.4,0,3.8,2.4,g).rotation.x=Math.PI/2;
  for(let i=0;i<5;i++)mk(SPH,sk,.6-i*.08,.6-i*.08,1.2,0,2.4-i*.2,-6.2-i*1.2,g);
  for(let i=-1;i<=1;i++)b.weak.push({m:mk(SPH,M(0x88ff33,3),.4,.4,.4,i*.9,4.4,2.6-Math.abs(i)*.3,g),r:.7,mult:2.5});
  for(const s of[-1,1])for(let j=0;j<3;j++)mk(CYL,sk,.15,3,.15,s*(2.4+j*.3),1.4,-1-j*1.8,g).rotation.z=s*.3},onPhase(b){b.atk=[A.eggs,A.spray,A.tail,A.brood,A.spray]}},
OVER:{name:'OVERMIND',hp:12000,r:2.6,cy:5,pref:20,spd:0,base:1.2,ph:[.5],atk:[A.laser,A.drones,A.hack],drop:null,
 build(b){const g=b.m;b.pos.set(0,0,-18);mk(SPH,M(0x112a33,1,.2,.9),1.6,1.6,1.6,0,5,0,g);b.rings=[1,2,3].map(i=>{const r=mk(TOR,M(i%2?0x00ffee:0xff2244,2),2+i*.5,2+i*.5,2+i*.5,0,5,0,g);return r});
  b.weak.push({m:mk(SPH,M(0xff2244,3),.7,.7,.7,0,5,1.3,g),r:1.1,mult:2});b.shield=mk(SPH,MB(0x00ffee,.25),3.5,3.5,3.5,0,5,0,g);b.invf=()=>W.devs.some(d=>d.hp>0);
  [[-18,-8],[18,-8],[0,-32]].forEach(p=>{const m=new THREE.Group();m.position.set(p[0],0,p[1]);mk(CYL,M(0x222a33,0,.3,.9),1,2.4,1,0,1.2,0,m);mk(SPH,M(0x00ffee,3),.7,.7,.7,0,2.8,0,m);W.dyn.add(m);
   const d={hp:600,max:600,r:1.4,m,cd:R(1,3),hitSpheres:()=>[{c:V(p[0],1.8,p[1]),r:1.6,mult:1}],hurtBy:(dm,pt)=>{if(d.hp<=0)return;d.hp-=dm;burst(pt,0x00ffee,4,4);if(d.hp<=0){boom(V(p[0],1.5,p[1]),4,0x00ffee);W.dyn.remove(m);banner('CONTROL DEVICE DESTROYED',W.devs.filter(x=>x.hp>0).length+' 남음',1.5)}}};W.devs.push(d)});
  b.tick=(b,dt)=>{b.shield.visible=b.invf();b.rings.forEach((r,i)=>{r.rotation.x+=dt*(i+1)*.8;r.rotation.y+=dt*(3-i)*.6});b.pos.y=Math.sin(W.t)*.4;for(const d of W.devs)if(d.hp>0){d.cd-=dt;if(d.cd<=0){d.cd=3.2;shoot(V(d.m.position.x,2.8,d.m.position.z),aimv(V(d.m.position.x,2.8,d.m.position.z),.05),14,10*DM(),0x00ffee,{home:.8,life:5})}}}},
 onPhase(b){b.atk=[A.laser,A.drones,A.hack,A.rain]}},
ZERO:{name:'ZERO',hp:25000,r:4,cy:3.5,pref:12,spd:2.6,base:1.0,ph:[.66,.33],atk:[A.tent,A.rain,A.toxic],drop:null,
 build(b){const g=b.m,fl=M(0x3a1030,.4,.5,.3);b.g1=new THREE.Group();b.g2=new THREE.Group();g.add(b.g1);g.add(b.g2);b.tents=[];
  mk(SPH,fl,4,3.4,4,0,3.5,0,b.g1);for(let i=0;i<9;i++){const t=new THREE.Group();t.position.set(Math.cos(i*.7)*2.8,2.5,Math.sin(i*.7)*2.8);t.rotation.y=-i*.7;mk(CYL,fl,.3,5,.3,0,0,2.4,t).rotation.x=Math.PI/2.4;b.g1.add(t);b.tents.push(t)}
  b.weak.push({m:mk(SPH,M(0xff2060,3),.9,.9,.9,0,3.6,3.4,b.g1),r:1.3,mult:3,on:()=>b.g1.visible});mk(SPH,M(0xff2060,3),.5,.5,.5,1.3,4.6,3.4,b.g1);
  const hm=M(0x2a1a3a,.3,.4,.6);mk(BOX,hm,2,3.4,1.2,0,4.4,0,b.g2);mk(SPH,hm,.7,.8,.7,0,6.6,0,b.g2);mk(BOX,M(0xff2060,3),.8,.12,.1,0,6.7,.7,b.g2);for(const s of[-1,1]){mk(BOX,hm,.6,3.4,.6,s*1.5,4.4,0,b.g2);mk(BOX,hm,.8,3.2,.8,s*.6,1.6,0,b.g2)}
  b.weak.push({m:mk(SPH,M(0xff2060,3),.6,.6,.6,0,4.8,.7,b.g2),r:1.1,mult:3,on:()=>b.g2.visible});b.g2.visible=false;b.anim=(b,t)=>b.tents.forEach((x,i)=>x.rotation.x=Math.sin(t*2+i)*.35);
  b.tick=(b,dt)=>{if(b.phase>=2){W.lights.forEach((l,i)=>l.color.setHSL((W.t*.12+i*.2)%1,1,.5));scene.fog.color.setHSL((W.t*.05)%1,.6,.05);W.floorM.material.emissive.setHSL((W.t*.2)%1,1,.12)}}},
 onPhase(b,p){if(p===1){b.g1.visible=false;b.g2.visible=true;b.atk=[A.blink,A.burst,A.charge,A.rain];b.pref=9;b.spd=5}else{b.g1.visible=true;b.m.scale.setScalar(1.15);b.atk=[A.sweep,A.pulse,A.spray,A.burst,A.blink,A.tent,A.toxic];b.r*=1.1;b.spd=4;banner('SHIP FUSION','우주선과 융합 — 전장이 변화한다',3)}}}};
// ===================== BOSS CORE =====================
function startBoss(id){const c=BD[id],b={id,name:c.name,hp:c.hp,max:c.hp,shown:c.hp,ghost:c.hp,r:c.r,cy:c.cy,pos:V(0,0,-14),m:new THREE.Group(),weak:[],base:c.base,pref:c.pref,spd:c.spd,phase:0,phases:c.ph,atk:c.atk.slice(),intro:4,cd:1,gen:null,wait:0,ber:false,inv:false,invT:0,weakT:0,dead:false,strafe:1,last:-1,onPhase:c.onPhase,def:c};
 c.build(b);W.dyn.add(b.m);b.m.position.copy(b.pos);
 b.hitSpheres=()=>{const a=[];for(const w of b.weak){if(w.on&&!w.on())continue;const p=V();w.m.getWorldPosition(p);a.push({c:p,r:w.r,mult:w.mult})}a.push({c:V(b.pos.x,b.pos.y+b.cy,b.pos.z),r:b.r,mult:b.bm?b.bm():1});return a};
 b.hurtBy=(d,pt)=>{if(b.dead||b.intro>0||b.invT>0||b.inv){burst(pt,0x88ccff,3,3,.1);return}b.hp-=d;burst(pt,0xff5533,4,4,.12);if(b.hp<=0)killBoss(b)};
 W.boss=b;banner('WARNING: HIGH THREAT DETECTED',b.name,4);sfx('warn');G.shake=.5;music('boss',[55,58,52,49][Math.min(3,(P.floor-4)/5|0)]);
 W.lights.forEach(l=>l.color.set(0xff2020));W.emer.intensity=3;scene.fog.color.set(0x180203);scene.background=new THREE.Color(0x180203);$('bn').textContent=b.name}
function updBoss(){const b=W.boss,gd=G.gdt,dt=G.edt;
 if(b.dead){b.dd-=gd;if(b.dd<0&&b.m.parent)W.dyn.remove(b.m);else if(!b.m.parent){}return}
 if(b.intro>0){b.intro-=gd;const k=Math.min(1,(1-b.intro/4)*1.6);b.m.position.set(b.pos.x,-b.cy*2*(1-k),b.pos.z);G.shake=Math.max(G.shake,.12*(1-k));faceP(b);if(b.intro<=0){W.emer.intensity=1.2;b.m.position.copy(b.pos)}return}
 b.invT-=gd;const ratio=b.hp/b.max;
 while(b.phase<b.phases.length&&ratio<=b.phases[b.phase]){b.phase++;b.invT=1.5;b.gen=null;b.cd=1.2;b.noFace=false;b.pos.y=0;banner('PHASE '+(b.phase+1),b.name,2);sfx('warn');G.shake=.5;burst(V(b.pos.x,b.cy,b.pos.z),0xffffff,20,10,.3);if(b.onPhase)b.onPhase(b,b.phase)}
 if(!b.ber&&ratio<=.2){b.ber=true;banner('BERSERK',b.name+' 광폭화',2);sfx('warn');G.shake=.4}
 b.inv=b.invf?b.invf():false;
 if(b.gen){b.wait-=dt;if(b.wait<=0){const r=b.gen.next();if(r.done){b.gen=null;b.cd=b.base*(b.ber?.55:1)}else b.wait=r.value||0}}
 else{b.cd-=dt;if(b.spd){const dx=PL.x-b.pos.x,dz=PL.z-b.pos.z,d=Math.hypot(dx,dz)||1,sp=b.spd*(b.ber?1.3:1)*dt,w=d>b.pref+2?1:d<b.pref-3?-1:0;if(Math.random()<dt*.4)b.strafe*=-1;b.pos.x+=dx/d*sp*w-dz/d*sp*.5*b.strafe;b.pos.z+=dz/d*sp*w+dx/d*sp*.5*b.strafe;bclamp(b)}
  if(b.cd<=0){const n=b.atk.length;let i;do{i=(Math.random()*n)|0}while(n>1&&i===b.last);b.last=i;b.gen=b.atk[i](b);b.wait=0}}
 if(!b.noFace&&!b.gen)faceP(b);else if(!b.noFace&&b.gen){const a=Math.atan2(PL.x-b.pos.x,PL.z-b.pos.z);b.m.rotation.y+=Math.atan2(Math.sin(a-b.m.rotation.y),Math.cos(a-b.m.rotation.y))*Math.min(1,dt*6)}
 if(b.tick)b.tick(b,dt);b.m.position.copy(b.pos);if(b.anim)b.anim(b,W.t)}
function killBoss(b){b.dead=true;b.dd=2.6;b.gen=null;G.slow=2.6;G.slowTo=.25;P.bosses.push(b.id);W.projs.forEach(q=>W.dyn.remove(q.m));W.projs=[];W.zones.forEach(z=>W.dyn.remove(z.m));W.zones=[];W.shocks.forEach(z=>W.dyn.remove(z.m));W.shocks=[];W.devs=[];
 W.enemies.slice().forEach(e=>{if(e.summoned)killEnemy(e)});for(let i=0;i<10;i++)later(i*.15,()=>boom(V(b.pos.x+R(-b.r,b.r),b.cy+R(-1,2),b.pos.z+R(-b.r,b.r)),b.r*1.2,i%2?0xff6622:0xffdd44),false);
 const cr=800+P.floor*150;P.credits+=cr;P.en=P.maxEn;let msg=`+${cr} CREDITS`;const dr=b.def.drop;if(dr&&!P.w[dr].own){const w=P.w[dr];w.own=1;if(WD[dr].gun){w.mag=WD[dr].mag;w.res=WD[dr].res}msg+=` · 신규 무기: ${WD[dr].n}`}
 banner('TARGET ELIMINATED — '+b.name,msg,5);W.bossDone=true;$('boss').style.display='none';W.emer.intensity=0;
 if(b.id==='ZERO'){setTimeout(()=>{if(G.state==='play')showEnding(P.logs.length>=10?'true':'normal')},3800)}
 else{openDoor();music('floor',55);W.lights.forEach(l=>l.color.set(FL[P.floor-1][1]));scene.fog.color.set(0x020306);scene.background=new THREE.Color(0x020306)}save()}
// ===================== ENDINGS =====================
const ENDS={
 bad:{t:'BAD END',c:'rgba(60,0,0,.78)',m:'bad',l:['ZERO의 촉수가 당신을 감싼다...','의식이 흐려진다. 몸이 변이를 시작한다.','당신은 새로운 실험체가 되었다.','SYSTEM: 실험체 ZERO-02 가동. 실험을 재개합니다.']},
 normal:{t:'NORMAL END',c:'rgba(0,25,40,.7)',m:'normal',l:['ZERO가 쓰러졌다. 우주선이 흔들린다.','당신은 탈출선에 올라 우주선을 빠져나간다.','PROJECT ZERO는 폭발했다.','그러나... 당신의 정체는 여전히 의문으로 남아 있다.']},
 true:{t:'TRUE END',c:'rgba(255,255,255,.35)',m:'true',l:['10개의 연구 기록이 하나로 이어진다.','당신은 마지막 실험체. 우주선이 만든 마지막 희망.','생명 데이터를 지구로 전송한다 — 100%','진정한 탈출. 인류는 다음 세대를 얻었다.']}};
let EN_T=0,EN_K='';
function showEnding(kind){G.state='end';document.exitPointerLock&&document.exitPointerLock();const e=ENDS[kind];EN_K=kind;EN_T=0;if(!P.endings.includes(kind))P.endings.push(kind);save();$('hud').style.display='none';$('boss').style.display='none';music(e.m,kind==='bad'?44:kind==='true'?65:55);
 const p=$('panel');p.style.display='flex';p.style.background=e.c;p.innerHTML=`<div id="et" style="text-align:center;max-width:720px;font-size:24px;line-height:2;color:#fff;text-shadow:0 0 10px #000"></div>`;let i=0;
 const step=()=>{if(G.state!=='end')return;const et=$('et');if(i<e.l.length){et.innerHTML=`<p style="opacity:0;transition:opacity 1.5s" id="el">${e.l[i++]}</p>`;setTimeout(()=>{const l=$('el');if(l)l.style.opacity=1},50);setTimeout(step,4200)}
  else{p.style.background='';et.innerHTML=`<div class="box"><h1>${e.t}</h1><p>처치한 적 ${P.kills} · 연구 기록 ${P.logs.length}/10 · 플레이 시간 ${Math.floor(P.time/60)}분 ${Math.floor(P.time%60)}초</p><p class="sub">해금 엔딩: BAD ${P.endings.includes('bad')?'●':'○'} NORMAL ${P.endings.includes('normal')?'●':'○'} TRUE ${P.endings.includes('true')?'●':'○'}</p>${kind==='normal'&&P.logs.length<10?'<p class="sub">연구 기록 10개를 모두 모아 ZERO를 쓰러뜨리면 TRUE END...</p>':''}${kind==='bad'?'<button onclick="P.dead=0;retry()">체크포인트에서 재도전</button>':''}<button class="r" onclick="$(\'panel\').style.background=\'\';toMenu()">메인 메뉴</button></div>`}};
 step()}
function endAnim(dt){EN_T+=dt;const a=EN_T*.25;camera.position.set(Math.cos(a)*34,10+Math.sin(a*.7)*5,Math.sin(a)*34);camera.lookAt(0,3,0);if(W.lights)W.lights.forEach((l,i)=>l.color.setHSL(EN_K==='true'?.12:EN_K==='bad'?0:.55,.9,.5+.1*Math.sin(EN_T*2+i)))}
