/* PROJECT: FLUX — playable magnetic racing prototype
 * Three.js global build; local AI opponents. Online multiplayer requires a signaling/game server.
 */
(()=>{
'use strict';
const root=document.getElementById('game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x050713);scene.fog=new THREE.FogExp2(0x050713,.012);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x8beaff,0x101020,1.25));
const keyLight=new THREE.DirectionalLight(0xffffff,1.4);keyLight.position.set(30,60,20);keyLight.castShadow=true;scene.add(keyLight);
const cyan=new THREE.MeshStandardMaterial({color:0x14dfff,emissive:0x087baf,emissiveIntensity:1.5,metalness:.6,roughness:.25});
const pink=new THREE.MeshStandardMaterial({color:0xff3eb5,emissive:0x9e145f,emissiveIntensity:1.3,metalness:.5,roughness:.3});
const dark=new THREE.MeshStandardMaterial({color:0x111a2c,metalness:.85,roughness:.25});
const white=new THREE.MeshStandardMaterial({color:0xd9f8ff,metalness:.7,roughness:.2});
const lime=new THREE.MeshStandardMaterial({color:0xb8ff4a,emissive:0x4e8b12,emissiveIntensity:1.1});
const TRACK_W=15, SEG=420, R=94;
const curve=new THREE.CatmullRomCurve3(Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return new THREE.Vector3(Math.cos(a)*R,Math.sin(a*2)*11+Math.sin(a*3)*3,Math.sin(a)*R)}),true,'catmullrom',.5);
const frames=curve.computeFrenetFrames(SEG,true);
function bankAt(t){let a=t*Math.PI*2;return Math.sin(a*2+.5)*.82+Math.sin(a*5)*.24}
function basis(t){const u=((t%1)+1)%1,idx=Math.min(SEG-1,Math.floor(u*SEG)),f=u*SEG-idx;const tangent=curve.getTangentAt(u).normalize();const normal=frames.normals[idx].clone().lerp(frames.normals[idx+1],f).normalize();const binormal=new THREE.Vector3().crossVectors(tangent,normal).normalize();const b=bankAt(u);const up=normal.clone().multiplyScalar(Math.cos(b)).add(binormal.clone().multiplyScalar(Math.sin(b))).normalize();const side=new THREE.Vector3().crossVectors(tangent,up).normalize();return {p:curve.getPointAt(u),tangent,up,side,bank:b};}
const trackGroup=new THREE.Group();scene.add(trackGroup);
const roadGeo=new THREE.BufferGeometry(),verts=[],cols=[],indices=[];
for(let i=0;i<=SEG;i++){const t=i/SEG,b=basis(t);for(let s of [-1,1]){const p=b.p.clone().addScaledVector(b.side,s*TRACK_W/2);p.addScaledVector(b.up,-.9);verts.push(p.x,p.y,p.z);cols.push(.02,.12,.2)}}
for(let i=0;i<SEG;i++){let n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2)}
roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roadGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();
const road=new THREE.Mesh(roadGeo,new THREE.MeshStandardMaterial({color:0x102338,vertexColors:false,metalness:.75,roughness:.32,side:THREE.DoubleSide}));road.receiveShadow=true;trackGroup.add(road);
function makeRail(sign,material){const pts=[];for(let i=0;i<=SEG;i++){const b=basis(i/SEG);pts.push(b.p.clone().addScaledVector(b.side,sign*(TRACK_W/2+.25)).addScaledVector(b.up,-.35))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),SEG,sign===-1?.24:.24,8,true);const m=new THREE.Mesh(g,material);trackGroup.add(m)}
makeRail(-1,cyan);makeRail(1,pink);
// lane stripes and magnetic field ribs
const ribMat=new THREE.MeshBasicMaterial({color:0x1a7194,transparent:true,opacity:.42});
for(let i=0;i<84;i++){const b=basis(i/84);const g=new THREE.BoxGeometry(TRACK_W-.7,.07,.16);const m=new THREE.Mesh(g,ribMat);m.position.copy(b.p).addScaledVector(b.up,-.82);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.side,b.up,b.tangent));trackGroup.add(m)}
// city skyline
const city=new THREE.Group();scene.add(city);for(let i=0;i<110;i++){const a=i*2.399,rad=150+(i%7)*16,h=12+(i*37%65);const geo=new THREE.BoxGeometry(7+(i%4)*2,h,7+(i%3)*3);const mat=new THREE.MeshStandardMaterial({color:i%3===0?0x15152e:0x0b2034,emissive:i%4===0?0x071b38:0x020713,metalness:.6,roughness:.5});const m=new THREE.Mesh(geo,mat);m.position.set(Math.cos(a)*rad,h/2-10,Math.sin(a)*rad);city.add(m);for(let y=-h/2+4;y<h/2;y+=5){const win=new THREE.Mesh(new THREE.BoxGeometry(.18,1.1,geo.parameters.depth+.02),i%2?cyan:pink);win.position.set(m.position.x,y+m.position.y,m.position.z);city.add(win)}}
// distant neon ring landmarks
for(let i=0;i<8;i++){const a=i*Math.PI/4;const ring=new THREE.Mesh(new THREE.TorusGeometry(5, .16,8,64),i%2?cyan:pink);ring.position.set(Math.cos(a)*160,10,Math.sin(a)*160);ring.lookAt(0,10,0);scene.add(ring)}
function makeCar(colorMat,glowMat){const group=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.35,.72,4.4),colorMat);body.castShadow=true;group.add(body);const nose=new THREE.Mesh(new THREE.ConeGeometry(1.05,2.1,4),colorMat);nose.rotation.x=-Math.PI/2;nose.position.z=-2.65;group.add(nose);const canopy=new THREE.Mesh(new THREE.BoxGeometry(1.35,.55,1.7),new THREE.MeshStandardMaterial({color:0x07121f,emissive:0x06415b,metalness:.8,roughness:.12}));canopy.position.set(0,.55,-.25);group.add(canopy);for(let x of [-1.18,1.18])for(let z of [-1.25,1.35]){const pod=new THREE.Mesh(new THREE.CylinderGeometry(.25,.32,.7,12),dark);pod.rotation.z=Math.PI/2;pod.position.set(x,-.05,z);group.add(pod);const glow=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),glowMat);glow.position.set(x,-.05,z);group.add(glow)}const tail=new THREE.Mesh(new THREE.BoxGeometry(1.6,.13,.5),glowMat);tail.position.set(0,-.1,2.25);group.add(tail);return group}
const player=makeCar(dark,cyan);scene.add(player);
const racers=[{obj:player,progress:0,lane:0,speed:0,energy:100,isPlayer:true},{obj:makeCar(pink,pink),progress:-.012,lane:-3,speed:0,energy:100,name:'NOVA'},{obj:makeCar(white,lime),progress:-.024,lane:3,speed:0,energy:100,name:'KITE'},{obj:makeCar(new THREE.MeshStandardMaterial({color:0x342044,metalness:.8,roughness:.2}),cyan),progress:-.036,lane:1.5,speed:0,energy:100,name:'ZERO'}];racers.slice(1).forEach(r=>scene.add(r.obj));
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=false);
let running=false,finished=false,elapsed=0,last=performance.now(),lap=1,boosting=false,playerProgress=0,playerSpeed=0,playerLane=0,energy=100,flashUntil=0;
const totalLaps=2,trackLength=curve.getLength();
const $=id=>document.getElementById(id);
function fmt(t){let m=Math.floor(t/60),s=(t%60).toFixed(2);return String(m).padStart(2,'0')+':'+String(s).padStart(5,'0')}
function poseRacer(r,dt){const b=basis(r.progress),p=b.p.clone().addScaledVector(b.side,r.lane).addScaledVector(b.up,.1);r.obj.position.copy(p);const mat=new THREE.Matrix4().makeBasis(b.side,b.up,b.tangent);r.obj.quaternion.setFromRotationMatrix(mat);r.obj.rotateY(Math.sin(r.progress*60)*.018);return b}
function updateCamera(b,dt){const desired=player.position.clone().addScaledVector(b.tangent,-13).addScaledVector(b.up,6.5).addScaledVector(b.side,playerLane*.18);camera.position.lerp(desired,1-Math.pow(.001,dt));const look=player.position.clone().addScaledVector(b.tangent,12).addScaledVector(b.up,1);camera.up.lerp(b.up,.16);camera.lookAt(look)}
function surfaceName(bank){const deg=Math.abs(bank)*180/Math.PI;if(deg>43)return 'WALL RIDE';if(deg>18)return 'BANKED';return 'GROUND'}
function drawMap(){const c=$('minimap'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.strokeStyle='#1b6680';ctx.lineWidth=10;ctx.beginPath();for(let i=0;i<=160;i++){const p=curve.getPointAt(i/160);let x=140+p.x*.55,y=100+p.z*.55;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.stroke();racers.forEach((r,i)=>{const p=curve.getPointAt((r.progress%1+1)%1);ctx.fillStyle=i===0?'#b8ff4a':['#ff3eb5','#eafcff','#36f6ff'][i-1];ctx.beginPath();ctx.arc(140+p.x*.55,100+p.z*.55,6,0,Math.PI*2);ctx.fill()})}
function start(){running=true;finished=false;elapsed=0;lap=1;playerProgress=0;playerSpeed=0;playerLane=0;energy=100;racers.forEach((r,i)=>{r.progress=-i*.012;r.speed=0});$('start').style.display='none';$('finish').style.display='none';$('countdown').textContent='3';let n=3;const timer=setInterval(()=>{n--; $('countdown').textContent=n>0?String(n):n===0?'GO!':'';if(n<0){clearInterval(timer);$('countdown').textContent=''}},700)}
$('startBtn').onclick=start;$('againBtn').onclick=start;
function endRace(){running=false;finished=true;$('finish').style.display='flex';$('resultTime').textContent=fmt(elapsed);const rank=racers.slice().sort((a,b)=>b.progress-a.progress).indexOf(racers[0])+1;$('resultText').textContent=rank===1?'챔피언! 자기장의 흐름을 완벽하게 지배했다.':'레이스 완료! 코너 진입과 FLUX 에너지 관리를 연습해 다시 도전하라.'}
function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;if(running){elapsed+=dt;const accel=(keys.ArrowUp||keys.KeyW)?1:0,brake=(keys.ArrowDown||keys.KeyS)?1:0,steer=(keys.ArrowLeft||keys.KeyA?-1:0)+(keys.ArrowRight||keys.KeyD?1:0);boosting=(keys.ShiftLeft||keys.ShiftRight||keys.Space)&&energy>1;if(boosting)energy=Math.max(0,energy-27*dt);else energy=Math.min(100,energy+10*dt);
const max=boosting?112:82;playerSpeed=THREE.MathUtils.clamp(playerSpeed+(accel*34-brake*58-8+(boosting?36:0))*dt,0,max);if(!accel&&!brake)playerSpeed=Math.max(0,playerSpeed-10*dt);playerLane=THREE.MathUtils.clamp(playerLane+steer*dt*13,-5.4,5.4);
const b=basis(playerProgress);const speedFactor=playerSpeed/Math.max(1,82);playerProgress+=playerSpeed*dt/trackLength*.48;
racers[0].progress=playerProgress;racers[0].lane=playerLane;racers[0].speed=playerSpeed;racers[0].energy=energy;
racers.slice(1).forEach((r,i)=>{const target=65+[0,4,1][i];r.speed+=(target-r.speed)*dt*.35;r.progress+=r.speed*dt/trackLength*.48;r.lane=[-3,3,1.5][i]+Math.sin(elapsed*(.8+i*.2)+i)*.8});
racers.forEach(r=>poseRacer(r,dt));const pb=basis(playerProgress);updateCamera(pb,dt);
const bank=Math.abs(pb.bank);$('mode').textContent=surfaceName(pb.bank);$('mode').style.color=bank>.5?'#ff3eb5':'#36f6ff';$('status').textContent=boosting?'FLUX BURST ACTIVE':energy<20?'CORE CHARGE LOW':'MAGNETIC LOCK: STABLE';$('speed').textContent=String(Math.round(playerSpeed*4.2)).padStart(3,'0');$('energy').style.width=energy+'%';$('lap').textContent=Math.min(totalLaps,Math.floor(playerProgress)+1)+' / '+totalLaps;$('timer').textContent=fmt(elapsed);const rank=racers.slice().sort((a,b)=>b.progress-a.progress).indexOf(racers[0])+1;$('position').textContent=rank+' / 4';drawMap();if(playerProgress>=totalLaps)endRace();
}
renderer.render(scene,camera)}
requestAnimationFrame(tick);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
})();
