// ===== 고퀄 그래픽 팩 =====
(()=>{
const std=(c,r=.35,m=.85,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e||0,emissiveIntensity:e?2:0});
const armor=std(0x2a3442),plate=std(0x465468,.28),blue=std(0x22aaff,.3,.2,0x1188ff),red=std(0xff2233,.3,.2,0xff0018),flesh=std(0x3a1218,.45,.3),bone=std(0x9a8f88,.6,.1);
const ICO=new THREE.IcosahedronGeometry(1,1),CAP=new THREE.CylinderGeometry(.75,1,1,10),SPIKE=new THREE.ConeGeometry(1,1,6);
function tube(par,pts,r,mat){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const o=new THREE.Mesh(new THREE.TubeGeometry(c,16,r,7),mat);par.add(o);
 const tip=mk(SPIKE,mat,r*1.2,r*7,r*1.2,...pts[pts.length-1],par);tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),c.getTangent(1));return o}

// 몬스터: 근육, 붉은 핵, 가시, 촉수
const em=enemyMesh;enemyMesh=function(t,col){const r=em(t,col),g=r.g;
 if(t==='DRONE'){mk(ICO,flesh,.62,.5,.55,0,0,-.1,g);mk(SPH,red,.22,.22,.18,0,0,.47,g);for(let i=0;i<5;i++){const x=(i-2)*.22;tube(g,[[x,-.3,0],[x*1.6,-.8,.1],[x*1.2,-1.3,-.1]],.05,flesh)}return r}
 const h={BRUTE:2.2,CRAWLER:.6,PARASITE:1.2,INFECTED:1.35}[t]||2,w={BRUTE:1,CRAWLER:.5,PARASITE:.6,INFECTED:.45}[t]||1.1;
 mk(ICO,flesh,w*.75,w*.6,w*.55,0,h,0,g);mk(SPH,red,w*.17,w*.17,w*.12,0,h,w*.55,g);
 for(const s of[-1,1]){mk(ICO,flesh,w*.4,w*.35,w*.4,s*w*.65,h+w*.35,0,g);
  for(let i=0;i<3;i++){const c=mk(SPIKE,bone,w*.08,w*.55,w*.08,s*w*(.25+i*.2),h+w*(.65-i*.08),-w*.3,g);c.rotation.set(-.6,0,-s*(.2+i*.3))}
  if(t!=='INFECTED')tube(g,[[s*w*.3,h,-w*.4],[s*w*1.3,h+w*.8,-w*.5],[s*w*1.6,h-w*.2,w*.3]],w*.07,flesh)}
 return r};

// 보스: 거대 촉수 + 붉은 눈
const sb=startBoss;startBoss=function(id){sb(id);const b=W.boss;if(!b)return;const R0=b.r||2,y=b.cy||2.5,m=b.m;
 mk(SPH,red,R0*.22,R0*.22,R0*.16,0,y+R0*.25,R0*.95,m);
 const ring=mk(new THREE.TorusGeometry(1,.14,8,24),flesh,R0*.36,R0*.36,R0*.36,0,y+R0*.25,R0*.93,m);
 for(let i=0;i<8;i++){const s=i%2?1:-1,k=i>>1;tube(m,[[s*R0*.4,y,-R0*.3],[s*R0*(1.3+k*.2),y+R0*(1.1-k*.35),-R0*.3+k*.2],[s*R0*(1.8+k*.2),y*.5+R0*(.6-k*.3),R0*(k*.3)],[s*R0*(1.5+k*.35),.1,R0*(.3+k*.25)]],R0*.09,flesh)}
 const l=new THREE.PointLight(0xff1838,3,R0*14,1.5);l.position.set(0,y,R0*1.6);m.add(l)};

// 창고 맵: 컨테이너, 2층 난간, 조명 띠, 구역 표지
function sign(txt){const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');x.fillStyle='#cfe0f0';x.font='bold 120px sans-serif';x.textAlign='center';x.fillText(txt,128,125);
 return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.75})}
const box=std(0x303a46,.55,.7),box2=std(0x2a3038,.5,.7),yellow=std(0x8a6a18,.5,.6),lamp=std(0xbfe0ff,.4,0,0x88bbee);
const bf=buildFloor;buildFloor=function(n){bf(n);const g=W.group,label=sign('B'+n),rn=rng(n*31+5);const d=new THREE.DirectionalLight(0x9fc4ff,1.1);d.position.set(4,7,10);g.add(d,new THREE.AmbientLight(0x6080a0,.8));
 W.floorM.material.roughness=.36;W.floorM.material.metalness=.8;
 for(const s of[-1,1]){
  for(let z=-HZ+5,i=0;z<HZ-4;z+=7.5,i++){const x=s*(HX-1.6),m=i%2?box:box2,tall=rn()>.4;
   for(let k=0;k<(tall?2:1);k++){mk(BOX,m,2.4,2.3,5.6,x,1.18+k*2.35,z,g);for(let j=-2;j<=2;j++)mk(BOX,box2,.08,2.1,.18,x-s*1.23,1.18+k*2.35,z+j,g)}
   if(i%3===0)mk(new THREE.PlaneGeometry(2.6,1.6),label,1,1,1,x-s*1.32,1.5,z,g).rotation.y=-s*Math.PI/2}
  mk(BOX,box2,3,.2,HZ*2,s*(HX-1.6),5,0,g);mk(BOX,yellow,.1,.1,HZ*2,s*(HX-3.1),6,0,g);
  for(let z=-HZ+2;z<HZ;z+=3)mk(BOX,yellow,.08,1,.08,s*(HX-3.1),5.5,z,g);
  mk(BOX,lamp,.12,.04,HZ*2-4,s*5,.02,0,g).material=yellow}
 for(let z=-HZ+6;z<HZ;z+=10){for(const x of[-9,9])mk(BOX,lamp,.35,.08,3.5,x,7.9,z,g);mk(BOX,box2,HX*2,.35,.35,0,7.6,z+5,g)}};

// 블룸(빛 번짐)
const bl=document.createElement('canvas'),bx=bl.getContext('2d');bl.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;filter:brightness(.65) contrast(2.4) blur(9px)';
const it=init;init=function(){it();const c=renderer.domElement;c.after(bl);const rr=renderer.render.bind(renderer);
 renderer.render=(s,cam)=>{rr(s,cam);const w=c.width>>2,h=c.height>>2;if(bl.width!==w){bl.width=w;bl.height=h}bx.drawImage(c,0,0,w,h)};renderer.toneMappingExposure=1.55};

// HUD 스타일
const st=document.createElement('style');st.textContent=`#hud{text-shadow:0 0 4px #000}
#hud:before{content:'';position:absolute;inset:0;box-shadow:inset 0 0 180px #000c}
.bar{border-color:#4ab8ff;height:14px;background:#04101ecc}#en i{background:linear-gradient(90deg,#0a58c8,#35c8ff)}
#wp{bottom:108px;background:linear-gradient(135deg,#0a1c30ee,#06101acc);border:1px solid #2f8fe0;padding:8px 18px;min-width:190px;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}
.ab{transform:rotate(45deg);margin:8px;border-color:#4ab8ff;background:#061426dd;display:flex;align-items:center;justify-content:center;font-size:0;padding:0}.ab b{transform:rotate(-45deg);font-size:20px}
#mm{border-radius:12px;border-color:#2f8fe0;box-shadow:0 0 14px #2f8fe088}#bb{height:18px;transform:skewX(-20deg);box-shadow:0 0 12px #f23}`;document.head.append(st);
})();
