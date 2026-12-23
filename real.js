// ===== 사실감 강화 =====
(()=>{
function canvas(draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
const dots=(x,n,r0,r1,f)=>{for(let i=0;i<n;i++){x.fillStyle=f();x.beginPath();x.arc(Math.random()*256,Math.random()*256,r0+Math.random()*(r1-r0),0,7);x.fill()}};
// 피부: 얼룩 + 핏줄 + 요철
const skinMap=canvas(x=>{x.fillStyle='#b9a8a4';x.fillRect(0,0,256,256);dots(x,900,1,9,()=>`rgba(${60+Math.random()*120|0},${30+Math.random()*50|0},${40+Math.random()*50|0},.22)`);
 x.strokeStyle='rgba(90,10,25,.55)';for(let i=0;i<45;i++){let a=Math.random()*256,b=Math.random()*256;x.lineWidth=.5+Math.random()*2;x.beginPath();x.moveTo(a,b);for(let k=0;k<6;k++){a+=Math.random()*30-15;b+=Math.random()*30-8;x.lineTo(a,b)}x.stroke()}});
const skinBump=canvas(x=>{x.fillStyle='#777';x.fillRect(0,0,256,256);dots(x,2200,1,5,()=>Math.random()<.5?'rgba(255,255,255,.3)':'rgba(0,0,0,.35)')});
const metalBump=canvas(x=>{x.fillStyle='#888';x.fillRect(0,0,256,256);x.strokeStyle='#333';x.lineWidth=3;for(let i=0;i<14;i++)x.strokeRect(Math.random()*220,Math.random()*220,20+Math.random()*80,15+Math.random()*60);dots(x,120,1,3,()=>'#ddd')});
const ribBump=canvas(x=>{for(let i=0;i<256;i++){const v=128+110*Math.sin(i/256*Math.PI*20)|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,0,1,256)}});

// 울퉁불퉁한 유기체 형상
function lumpy(geo,amt){const p=geo.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+amt*(Math.sin(v.x*13+v.y*7)*Math.sin(v.y*11+v.z*9)+.5*Math.sin(v.z*23+v.x*19));p.setXYZ(i,v.x*k,v.y*(1+(k-1)*.3),v.z*k)}geo.computeVertexNormals();return geo}
const lathe=pr=>new THREE.LatheGeometry(pr.map(a=>new THREE.Vector2(...a)),20);
const limb=lumpy(lathe([[0,-.55],[.25,-.5],[.3,-.3],[.42,-.12],[.3,.04],[.4,.2],[.62,.34],[.45,.5],[0,.56]]),.09);
const torso=lumpy(lathe([[0,-.55],[.34,-.45],[.3,-.2],[.46,.05],[.66,.28],[.5,.46],[0,.55]]),.1);
const blob=lumpy(new THREE.SphereGeometry(1,28,20),.11);
const plated=lathe([[0,-.52],[.4,-.5],[.46,-.3],[.56,.3],[.5,.48],[0,.52]]);
const cache=new Map();
function skin(m){if(!cache.has(m)){const s=new THREE.MeshStandardMaterial({color:m.color.clone().lerp(new THREE.Color(0x5a3a3c),.5),map:skinMap,bumpMap:skinBump,bumpScale:.5,roughness:.38,metalness:.08});cache.set(m,s)}return cache.get(m)}
const glow=m=>m.emissive&&m.emissive.getHex()&&m.emissiveIntensity>1.4;

// 보스 촉수·살점 질감
const sb=startBoss;startBoss=function(id){sb(id);const b=W.boss;if(!b)return;b.m.traverse(o=>{if(!o.isMesh||glow(o.material))return;if(o.geometry===SPH)o.geometry=blob;if(o.geometry===BOX)o.geometry=torso;o.material=skin(o.material)})};

// 컨테이너 골판, 녹슨 바닥
const bf=buildFloor;buildFloor=function(n){bf(n);W.group.traverse(o=>{const m=o.material;if(!o.isMesh||o.geometry!==BOX||!m.isMeshStandardMaterial||glow(m)||m.bumpMap)return;const s=o.scale;if(s.x>1&&s.y>1&&s.z>1){m.bumpMap=ribBump;m.bumpScale=1.2;m.needsUpdate=true}});
 const f=W.floorM.material;f.bumpMap=metalBump;f.bumpScale=.25;f.needsUpdate=true};

})();
