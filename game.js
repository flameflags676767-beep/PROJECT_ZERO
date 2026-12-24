'use strict';
// ===================== UTIL =====================
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const HX=30,HZ=40,SK='pz_save_v1',SS='pz_set_v1';
let S={vol:.6,sens:1};try{Object.assign(S,JSON.parse(localStorage.getItem(SS)))}catch(e){}
// ===================== DATA =====================
const WD={
 AK:{n:'AK-47',gun:1,auto:1,dmg:30,rate:10,mag:30,rel:1.8,range:90,spread:.016,rec:.006,res:90,col:0xffcc66},
 HELL:{n:'HELLSHOT',gun:1,dmg:120,pellets:8,rate:1.2,mag:6,rel:2.4,range:22,spread:.09,rec:.04,res:24,col:0xff6633},
 SNIPER:{n:'VOID SNIPER',gun:1,dmg:250,rate:.8,mag:5,rel:2.8,range:250,spread:.001,rec:.05,res:15,col:0xaa66ff,zoom:26},
 PLASMA:{n:'PLASMA RIFLE',gun:1,auto:1,dmg:65,rate:4,mag:25,rel:2.2,range:100,spread:.01,rec:.012,res:75,col:0x33ccff,splash:2.6},
 KNIFE:{n:'COMBAT KNIFE',dmg:40,rate:3.3,range:2.6,arc:1.5,len:.5,col:0xcccccc},
 SWORD:{n:'ENERGY SWORD',dmg:90,rate:2.5,range:3.6,arc:1.8,len:1.1,col:0x00ffee},
 AXE:{n:'HEAVY AXE',dmg:220,rate:.9,range:3.8,arc:2.2,len:1.3,col:0xdd4433}};
const WK=['AK','HELL','SNIPER','PLASMA','KNIFE','SWORD','AXE'];
const FL=[['시작 구역',0x2f6fb0],['승무원 식당',0x3d8fb0],['창고',0x8a6a3a],['보안실',0xb03030],['생명체 연구실',0x2fb06f],['격리실',0x8a3fb0],['냉동실',0x9fd8ff],['생물 실험장',0x7a2fb0],['발전실',0xd0b02f],['정비실',0xb0b0b0],['폐기물 처리장',0x6a9a2f],['엔진 코어',0xd05f1f],['어두운 격리 통로',0x303090],['실험체 사육장',0x6a2f8a],['생체 관찰실',0x2f6a8a],['최상위 격리실',0x8a2f8a],['중앙 제어실',0xb02f4f],['생명체 배양실',0x8fb02f],['최종 보안 구역',0xd01f5f],['ZERO CORE',0xff1030]];
const SHOPF=[3,7,11,15,19],BOSSF={4:'GUARD',8:'SLIME',12:'TITAN',14:'PHANTOM',16:'SUBJ',18:'QUEEN',19:'OVER',20:'ZERO'};
const LOGF={1:0,2:1,3:2,5:3,6:4,9:5,10:6,13:7,15:8,17:9};
const LOGS=['[LOG-01] 2191.03 — 인류는 외계 균주 "Z"와 인간 유전자의 융합에 성공했다. 우리는 이것이 구원이라 믿었다.',
'[LOG-02] 2193.07 — 승무원 식당에서 첫 감염 발생. 은폐 지시가 내려왔다. 함장은 실험 중단을 거부했다.',
'[LOG-03] 2194.01 — 창고에 숨겨진 냉동 캡슐 99개. 모두 "피험자"로 분류되어 있다. 이름은 지워졌다.',
'[LOG-04] 2194.09 — 실험 실패의 원인은 균주가 아니었다. 우주선의 AI "OVERMIND"가 스스로 실험을 가속시켰다.',
'[LOG-05] 2195.02 — 격리실 슬라임은 폐기된 시료들의 융합체다. 그것은 고통을 기억하고 있다.',
'[LOG-06] 2195.11 — 발전실 출력이 비정상이다. 우주선 전체가 하나의 거대한 생체 회로로 변하고 있다.',
'[LOG-07] 2196.04 — ZERO의 탄생. 모든 실험체의 데이터를 통합한 "완전한 개체". 그러나 불안정하다. 대체 개체가 필요하다.',
'[LOG-08] 2196.10 — 대체 개체 계획 승인. 기억을 지우고 인간처럼 키운다. 개체명: SUBJECT-100.',
'[LOG-09] 2197.01 — SUBJECT-100은 탈출 의지를 보였다. 우주선의 진짜 목적은 "생명 데이터를 지구로 보내는 것". 그 열쇠는 그 개체뿐이다.',
'[LOG-10] 2197.05 — 만약 이 기록을 읽는다면, 당신이 바로 마지막 실험체다. ZERO를 쓰러뜨리고 당신의 생명 데이터를 전송하라. 그것만이 진짜 탈출이다.'];
const ET={
 INFECTED:{hp:60,spd:2.6,dmg:10,r:.55,h:1.8,rng:1.9,wind:.55,cd:1.1,cr:15,k:'m',col:0x6a8f5a},
 CRAWLER:{hp:35,spd:6,dmg:8,r:.5,h:.8,rng:1.5,wind:.28,cd:.8,cr:12,k:'m',col:0xbba98a},
 BRUTE:{hp:260,spd:2.8,dmg:26,r:.95,h:2.6,rng:3.0,wind:.95,cd:1.8,cr:45,k:'m',col:0x77504a},
 PARASITE:{hp:70,spd:2.8,dmg:12,r:.6,h:1.7,rng:15,wind:.6,cd:2.3,cr:30,k:'r',col:0x66ff66},
 DRONE:{hp:80,spd:4.5,dmg:14,r:.6,h:1,rng:16,wind:.9,cd:3,cr:35,k:'d',col:0x888e99},
 ABOM:{hp:600,spd:3.4,dmg:34,r:1.3,h:3.2,rng:3.4,wind:.8,cd:1.5,cr:90,k:'a',col:0x7a2f9a}};
const FE={1:['INFECTED'],2:['INFECTED','CRAWLER'],3:['INFECTED','CRAWLER','BRUTE'],5:['PARASITE','INFECTED','CRAWLER'],6:['PARASITE','CRAWLER','BRUTE'],7:['BRUTE','PARASITE','CRAWLER'],9:['DRONE','INFECTED','CRAWLER'],10:['DRONE','BRUTE','CRAWLER'],11:['BRUTE','PARASITE','DRONE','CRAWLER'],13:['CRAWLER','PARASITE','DRONE'],15:['BRUTE','DRONE','PARASITE','ABOM'],17:['DRONE','BRUTE','PARASITE','ABOM']};
const newP=()=>({hp:200,maxHp:200,en:100,maxEn:100,credits:300,floor:1,cur:'AK',medkits:1,grenades:2,armor:0,gunBonus:0,abil:0,
 w:{AK:{own:1,lvl:0,mag:30,res:90},HELL:{own:0,lvl:0,mag:0,res:0},SNIPER:{own:0,lvl:0,mag:0,res:0},PLASMA:{own:0,lvl:0,mag:0,res:0},KNIFE:{own:1,lvl:0},SWORD:{own:0,lvl:0},AXE:{own:0,lvl:0}},
 logs:[],bosses:[],endings:[],kills:0,time:0});
let P=newP();
const hasSave=()=>{try{return!!localStorage.getItem(SK)}catch(e){return false}};
function save(){try{localStorage.setItem(SK,JSON.stringify(P))}catch(e){}}
function load(){try{P=Object.assign(newP(),JSON.parse(localStorage.getItem(SK)));return true}catch(e){return false}}
const DM=()=>2*(1+.03*(P.floor-1));
// ===================== AUDIO =====================
let AC,MG,NB;
function ia(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=S.vol;MG.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,d,ty,v,sl,dl){if(!AC)return;const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+sl),t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.02)}
function nz(d,v,f){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f||2000;const g=AC.createGain();g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(MG);s.start(t);s.stop(t+d)}
let lastGrowl=0;
const SFX={AK:()=>{nz(.12,.35,3500);tone(140,.1,'sawtooth',.2,-80)},HELL:()=>{nz(.35,.7,1800);tone(70,.3,'sawtooth',.4,-40)},SNIPER:()=>{nz(.5,.6,5000);tone(220,.4,'square',.3,-180)},
 PLASMA:()=>{tone(900,.2,'sine',.25,-700);tone(300,.2,'sawtooth',.1,200)},KNIFE:()=>nz(.1,.25,6000),SWORD:()=>{nz(.2,.3,4000);tone(500,.2,'sine',.1,300)},AXE:()=>nz(.3,.5,1500),
 reload:()=>{tone(300,.05,'square',.15);tone(500,.05,'square',.15,0,.35);tone(200,.08,'square',.2,0,.8)},hit:()=>tone(900,.05,'square',.08),crit:()=>tone(1500,.08,'square',.1),
 hurt:()=>{nz(.2,.4,800);tone(100,.2,'sawtooth',.25,-50)},growl:()=>{if(performance.now()-lastGrowl>400){lastGrowl=performance.now();tone(R(60,120),.4,'sawtooth',.1,-20)}},
 bshot:()=>{nz(.1,.2,1500);tone(200,.1,'square',.1,-100)},boom:()=>{nz(.8,.9,1200);tone(60,.6,'sawtooth',.4,-40)},warn:()=>{for(let i=0;i<6;i++)tone(i%2?500:800,.3,'square',.2,0,i*.4)},
 ab:()=>tone(400,.5,'sine',.25,600),dodge:()=>nz(.2,.2,3000),buy:()=>{tone(800,.1,'square',.15);tone(1200,.15,'square',.15,0,.1)},pick:()=>tone(700,.1,'sine',.15,400),door:()=>{tone(100,.8,'sawtooth',.2,100)},perfect:()=>{tone(1000,.3,'sine',.2,800)}};
const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
let mus='',mstep=0,mroot=55;
const music=(m,r)=>{mus=m;if(r)mroot=r};
setInterval(()=>{if(!AC||!mus)return;const s=mstep++,r=mroot;
 if(mus==='floor'){if(s%16===0)tone(r,2.8,'sine',.12);if(s%16===8)tone(r*1.5,2,'sine',.06);if(s%32===4)tone(r*6,1.5,'triangle',.025)}
 else if(mus==='boss'){if(s%2===0)tone(r*(s%8<4?1:1.19),.2,'sawtooth',.08);if(s%4===0)tone(50,.2,'sine',.25,-30);if(s%8===6)tone(r*4,.1,'square',.03)}
 else{const sc=mus==='bad'?[1,1.19,1.41,1.19]:mus==='true'?[1,1.25,1.5,2,1.5,1.25]:[1,1.125,1.5,1.33];if(s%2===0)tone(r*4*sc[(s/2|0)%sc.length],.9,'triangle',.07);if(s%8===0)tone(r*2,3,'sine',.1)}},250);
// ===================== THREE SETUP =====================
let scene,camera,renderer;const clock=new THREE.Clock();
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,14),SPH=new THREE.SphereGeometry(1,14,10),CIR=new THREE.CircleGeometry(1,28),RNG=new THREE.RingGeometry(.92,1,40),CONE=new THREE.ConeGeometry(1,1,10),TOR=new THREE.TorusGeometry(1,.08,8,32);
const mc={};
function M(c,em,ro,me,op){const k=[c,em,ro,me,op].join();if(mc[k])return mc[k];const m=new THREE.MeshStandardMaterial({color:c,roughness:ro===undefined?.6:ro,metalness:me===undefined?.5:me});if(em){m.emissive=new THREE.Color(c);m.emissiveIntensity=em}if(op){m.transparent=true;m.opacity=op;m.depthWrite=false}return mc[k]=m}
const mb={};function MB(c,op){op=Math.round(op*20)/20;const k=c+'_'+op;return mb[k]||(mb[k]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}))}
function mk(g,m,sx,sy,sz,x,y,z,par){const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x||0,y||0,z||0);if(par)par.add(o);return o}
function panelTex(rx,ry){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2a323c';x.fillRect(0,0,256,256);for(let i=0;i<1500;i++){x.fillStyle=`rgba(${R(0,255)|0},${R(0,255)|0},${R(0,255)|0},.03)`;x.fillRect(R(0,256),R(0,256),2,2)}x.strokeStyle='#0a0d11';x.lineWidth=5;x.strokeRect(0,0,256,256);x.lineWidth=2;x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.moveTo(0,128);x.lineTo(256,128);x.stroke();x.fillStyle='#5a6672';[[12,12],[244,12],[12,244],[244,244]].forEach(p=>{x.beginPath();x.arc(p[0],p[1],4,0,7);x.fill()});const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
// ===================== STATE =====================
const G={state:'menu',ts:1,slow:0,slowTo:1,tb:0,ets:1,gdt:0,edt:0,K:{},m0:false,m0e:false,aim:false,yaw:0,pitch:0,cd:0,reloadT:0,swingT:0,swingDur:1,swingDid:true,dodgeT:0,dodgeCd:0,dodgeDir:V(),dodgeSpam:0,pdCool:0,
 shieldT:0,acd:[0,0,0],sealT:0,shake:0,vy:0,onG:true,still:0,lastPos:V(),camDist:4.2,fov:65,flash:0,expect:false,fireFlash:0,hint:'',spent:0};
const PL=V(0,0,34);let W={};let PM;
const tmpV=V();
function buildPlayer(){const g=new THREE.Group(),roll=new THREE.Group(),inn=new THREE.Group();roll.position.y=1;inn.position.y=-1;g.add(roll);roll.add(inn);
 const sk=M(0x28323e,0,.4,.8),ac=M(0x00ffee,1.5);
 mk(BOX,sk,.7,.85,.4,0,1.35,0,inn);mk(BOX,M(0x151a20),.72,.18,.42,0,.95,0,inn);mk(BOX,ac,.2,.3,.05,0,1.4,.21,inn);
 mk(SPH,M(0x1b222b,0,.3,.8),.22,.24,.22,0,1.95,0,inn);mk(BOX,ac,.3,.08,.1,0,1.97,.18,inn);
 const mkL=x=>{const l=new THREE.Group();l.position.set(x,.9,0);inn.add(l);mk(BOX,sk,.26,.9,.28,0,-.45,0,l);return l};
 const mkA=x=>{const l=new THREE.Group();l.position.set(x,1.7,0);inn.add(l);mk(BOX,sk,.2,.7,.22,0,-.3,0,l);return l};
 PM={g,roll,inn,legL:mkL(-.17),legR:mkL(.17),armL:mkA(-.47),armR:mkA(.47),slot:new THREE.Group(),w:null};
 PM.slot.position.set(.3,1.35,.35);inn.add(PM.slot);PM.armL.rotation.x=PM.armR.rotation.x=-1.3;
 PM.light=new THREE.PointLight(0xffaa44,0,10);PM.light.position.set(0,1.5,1);g.add(PM.light);scene.add(g)}
function equipMesh(){if(PM.w)PM.slot.remove(PM.w);const d=WD[P.cur],g=new THREE.Group(),dk=M(0x1b2026,0,.4,.8);
 if(d.gun){mk(BOX,dk,.09,.14,.6,0,0,.3,g);mk(BOX,M(d.col,1),.1,.04,.3,0,.08,.4,g);mk(BOX,dk,.07,.2,.1,0,-.14,.1,g);if(P.cur==='SNIPER'){mk(BOX,dk,.06,.06,.5,0,0,.85,g);mk(CYL,dk,.05,.18,.05,0,.1,.3,g).rotation.x=Math.PI/2}if(P.cur==='HELL')mk(CYL,dk,.07,.35,.07,0,-.01,.7,g).rotation.x=Math.PI/2}
 else{mk(BOX,dk,.06,.06,.25,0,0,0,g);if(P.cur==='AXE'){mk(BOX,M(0x553322),.05,.05,1.2,0,0,.5,g);mk(BOX,M(d.col,.5),.08,.4,.4,0,0,1.1,g)}else mk(BOX,M(d.col,P.cur==='SWORD'?2:.3,.3,.9),.05,.08,d.len,0,0,.12+d.len/2,g)}
 PM.slot.add(g);PM.w=g}
// ===================== LEVEL =====================
function collide(p,r){for(const o of W.obs){const cx=cl(p.x,o.x0,o.x1),cz=cl(p.z,o.z0,o.z1);let dx=p.x-cx,dz=p.z-cz;const d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const a=[p.x-o.x0,o.x1-p.x,p.z-o.z0,o.z1-p.z],m=Math.min(...a),i=a.indexOf(m);if(i===0)p.x=o.x0-r;else if(i===1)p.x=o.x1+r;else if(i===2)p.z=o.z0-r;else p.z=o.z1+r}}}
 p.x=cl(p.x,-HX+r,HX-r);p.z=cl(p.z,-HZ+r,HZ-r)}
function addObs(x,z,w,d,h,kind,col){W.obs.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});const g=W.group,st=M(0x56606b,0,.5,.7);
 if(kind===1){mk(CYL,M(0x4a6070,.1,.3,.8),w/2,h,d/2,x,h/2,z,g)}else if(kind===2){mk(BOX,st,w,h,d,x,h/2,z,g);mk(BOX,M(0x15191e),w*1.2,.4,d*1.2,x,.2,z,g)}else mk(BOX,kind===3?M(0x39414a,0,.5,.8):M(0x6b5a3a,0,.7,.4),w,h,d,x,h/2,z,g);
 mk(BOX,M(col,1.4),w+.06,.12,d+.06,x,h*.72,z,g)}
function buildFloor(n){
 if(W.group){scene.remove(W.group);scene.remove(W.dyn)}
 W={group:new THREE.Group(),dyn:new THREE.Group(),obs:[],enemies:[],projs:[],fx:[],pt:[],picks:[],zones:[],shocks:[],boss:null,bossId:BOSSF[n],bossDone:P.bosses.includes(BOSSF[n]),exit:false,shop:null,log:null,total:0,t:0,devs:[],lights:[]};
 scene.add(W.group);scene.add(W.dyn);
 const g=W.group,rnd=rng(n*7919+13),fc=FL[n-1][1],col=new THREE.Color(fc);
 scene.background=new THREE.Color(0x020306);scene.fog=new THREE.FogExp2(0x020306,n===13?.05:.022);
 const pt=panelTex(HX/3,HZ/3);
 const fl=mk(new THREE.PlaneGeometry(HX*2,HZ*2),new THREE.MeshStandardMaterial({map:pt,roughness:.55,metalness:.6,color:0x99aab8}),1,1,1,0,0,0,g);fl.rotation.x=-Math.PI/2;W.floorM=fl;
 const wm=new THREE.MeshStandardMaterial({map:panelTex(10,2),roughness:.6,metalness:.6,color:0x778899});
 [[0,-HZ,HX*2,.5],[0,HZ,HX*2,.5],[-HX,0,.5,HZ*2],[HX,0,.5,HZ*2]].forEach(w=>{mk(BOX,wm,w[2],8,w[3],w[0],4,w[1],g);mk(BOX,M(fc,1.5),w[2]+.1,.15,w[3]+.1,w[0],.3,w[1],g)});
 const ce=mk(new THREE.PlaneGeometry(HX*2,HZ*2),M(0x0a0d12),1,1,1,0,8,0,g);ce.rotation.x=Math.PI/2;
 g.add(new THREE.AmbientLight(0x334455,.9));g.add(new THREE.HemisphereLight(fc,0x080808,.5));
 [[-18,-25],[18,-25],[-18,0],[18,0],[0,25]].forEach((p,i)=>{const l=new THREE.PointLight(i===4?0x66aaff:fc,1.4,48,1.6);l.position.set(p[0],6.5,p[1]);g.add(l);W.lights.push(l);mk(BOX,M(i===4?0x66aaff:fc,3),1.6,.2,1.6,p[0],7.9,p[1],g)});
 W.emer=new THREE.PointLight(0xff1122,0,40);W.emer.position.set(0,6,34);g.add(W.emer);
 // 구역 표시(보급/전투/탐험)
 [[28,0x00ffee],[-4,0xff3344],[-24,0xffcc33]].forEach(a=>{const s=mk(new THREE.PlaneGeometry(HX*2-2,.4),MB(a[1],.5),1,1,1,0,.03,a[0],g);s.rotation.x=-Math.PI/2});
 // 장애물
 const boss=!!BOSSF[n];
 if(boss){[[-20,-4],[20,-4],[-20,-26],[20,-26]].forEach(p=>addObs(p[0],p[1],3,3,5,2,fc))}
 else{const cnt=11+(n>>1);for(let i=0,tries=0;i<cnt&&tries<200;tries++){const x=R(-26,26),z=R(-32,14),k=(n+i)%4,w=k===3?R(6,10):R(2,4.5),d=k===3?.8:R(2,4.5);if(Math.hypot(x,z-34)<12||Math.abs(x)<4&&z<-28)continue;if(W.obs.some(o=>x>o.x0-3&&x<o.x1+3&&z>o.z0-3&&z<o.z1+3))continue;addObs(x,z,w,d,k===3?3.6:R(1.9,3.4),k,fc);i++}}
 // 출구
 const dm=mk(BOX,M(0xff2233,2),6,6,.5,0,3,-HZ+.5,g);W.door=dm;mk(BOX,M(0x222a33),1,7,1,-3.5,3.5,-HZ+.6,g);mk(BOX,M(0x222a33),1,7,1,3.5,3.5,-HZ+.6,g);
 // 상점
 if(SHOPF.includes(n)){const s=new THREE.Group();s.position.set(10,0,34);g.add(s);mk(CYL,M(0x222a33),1.4,.8,1.4,0,.4,0,s);mk(CYL,MB(0x00ffee,.18),1.2,3,1.2,0,2.2,0,s);W.shop=s;W.holo=[];
  WK.slice(0,4).forEach((id,i)=>{const h=new THREE.Group();h.position.set(Math.cos(i*1.57)*.9,1.6,Math.sin(i*1.57)*.9);mk(BOX,MB(0x00ffee,.7),.15,.15,.7,0,0,0,h);s.add(h);W.holo.push(h)});
  for(let i=-1;i<=1;i+=2){mk(BOX,M(0x00ffee,.6),.15,2.6,2.2,-1+i*3.3+10,1.3,38,g);mk(BOX,M(0x112,0,.2,.9),.5,2.4,2,i*3.3+10,1.2,38,g)}}
 // 연구 기록
 if(LOGF[n]!==undefined&&!P.logs.includes(LOGF[n])){let x,z,ok=0;while(!ok){x=R(-24,24);z=R(-30,-8);ok=!W.obs.some(o=>x>o.x0-2&&x<o.x1+2&&z>o.z0-2&&z<o.z1+2)}
  const m=mk(new THREE.OctahedronGeometry(.5),M(0x00ffff,2.5),1,1.3,1,x,1.4,z,g);W.log={m,id:LOGF[n],x,z}}
 // 보급품(안전구역, 제한적)
 spawnPick('ammo',-8,30);spawnPick('hp',-4,32);if(n%2)spawnPick('en',4,31);
 // 적 배치
 if(!boss){const lst=FE[Object.keys(FE).map(Number).filter(k=>k<=n).pop()],cnt=Math.floor(5+n*.7);let i=0;while(i<cnt){const t=lst[(Math.random()*lst.length)|0],pack=t==='INFECTED'?3:1;const cx=R(-24,24),cz=R(-34,10);for(let j=0;j<pack&&i<cnt;j++,i++)spawnEnemy(t,cx+R(-2,2),cz+R(-2,2))}W.total=cnt}
 PL.set(0,0,34);G.yaw=0;G.pitch=0;G.vy=0;
 document.body.style.setProperty('--c','#00f0e0');
 music('floor',[55,58,52,49,62][Math.min(4,(n-1)/4|0)]);
 P.floor=n;save();if(W.bossDone)openDoor();
 banner(`FLOOR ${n}  ${FL[n-1][0]}`,boss?'CHECKPOINT SAVED — 보스 구역 진입 주의':SHOPF.includes(n)?'SAFE ZONE — 상점 이용 가능':'적을 모두 처치하고 출구를 여십시오',3.5)}
// ===================== EFFECTS =====================
function later(t,cb,slow){W.fx.push({t:0,T:t,slow:slow!==false,end:cb})}
function addFx(m,T,upd,slow){W.dyn.add(m);W.fx.push({t:0,T,m,upd,slow:!!slow})}
function updFx(){const fx=W.fx;for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=f.slow?G.edt:G.gdt;if(f.upd)f.upd(f);if(f.t>=f.T){if(f.m)W.dyn.remove(f.m);fx.splice(i,1);if(f.end)f.end(f)}}}
function tele(x,z,r,t,cb){const gp=new THREE.Group();gp.position.set(x,.07,z);mk(CIR,MB(0xff2020,.22),r,r,1,0,0,0,gp).rotation.x=-Math.PI/2;mk(RNG,MB(0xff5555,.8),r,r,1,0,0,0,gp).rotation.x=-Math.PI/2;const f=mk(CIR,MB(0xff2020,.35),.01,.01,1,0,.01,0,gp);f.rotation.x=-Math.PI/2;
 addFx(gp,t,fx=>{const k=Math.max(.01,fx.t/t*r);f.scale.set(k,k,1)},true);W.fx[W.fx.length-1].end=cb;sfx('growl')}
function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?cl(((px-ax)*dx+(pz-az)*dz)/l,0,1):0;return Math.hypot(px-ax-dx*t,pz-az-dz*t)}
function teleLine(a,b,w,t,cb){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),m=mk(BOX,MB(0xff2020,.4),w,.04,len,(a.x+b.x)/2,.08,(a.z+b.z)/2);m.rotation.y=Math.atan2(dx,dz);
 addFx(m,t,fx=>{m.material=MB(0xff2020,.25+fx.t/t*.5)},true);W.fx[W.fx.length-1].end=()=>{const f=mk(BOX,MB(0xffffff,.9),w*1.2,.5,len,(a.x+b.x)/2,.4,(a.z+b.z)/2);f.rotation.y=m.rotation.y;addFx(f,.15,null,false);if(cb)cb()}}
function burst(p,col,n,spd,sz){for(let i=0;i<n&&W.pt.length<250;i++){const m=mk(BOX,MB(col,1),sz||.15,sz||.15,sz||.15,p.x,p.y,p.z);W.dyn.add(m);W.pt.push({m,v:V(R(-1,1),R(-.2,1.2),R(-1,1)).multiplyScalar(spd||5),l:.7,L:.7,s:sz||.15})}}
function updPt(){const dt=G.gdt;for(let i=W.pt.length-1;i>=0;i--){const p=W.pt[i];p.l-=dt;p.v.y-=9*dt;p.m.position.addScaledVector(p.v,dt);const k=Math.max(.01,p.l/p.L);p.m.scale.setScalar(p.s*k);if(p.l<=0||p.m.position.y<0){W.dyn.remove(p.m);W.pt.splice(i,1)}}}
function boom(p,r,col){burst(p,col||0xffaa33,14,r*1.6,.25);const s=mk(SPH,MB(col||0xffaa33,.7),.3,.3,.3,p.x,p.y,p.z);addFx(s,.35,f=>{s.scale.setScalar(.3+r*f.t/.35);s.material=MB(col||0xffaa33,.7*(1-f.t/.35))},false);sfx('boom');G.shake=Math.max(G.shake,Math.min(.6,r*.07))}
function tracer(a,b,col){const l=a.distanceTo(b),m=mk(BOX,MB(col,.9),.03,.03,l,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.lookAt(b);addFx(m,.07,null,false)}
function zone(x,z,r,dur,dps,col){const m=mk(CIR,MB(col||0x9b30ff,.4),r,r,1,x,.05,z);m.rotation.x=-Math.PI/2;W.dyn.add(m);W.zones.push({x,z,r,t:dur,dps,m,tk:0})}
function updZones(){for(let i=W.zones.length-1;i>=0;i--){const z=W.zones[i];z.t-=G.gdt;z.tk-=G.gdt;z.m.material=MB(z.m.material.color.getHex(),.25+.15*Math.sin(W.t*8));if(z.tk<=0){z.tk=.3;if(Math.hypot(PL.x-z.x,PL.z-z.z)<z.r&&PL.y<1)hurt(z.dps*.3,null,1)}if(z.t<=0){W.dyn.remove(z.m);W.zones.splice(i,1)}}}
function shock(x,z,spd,max,dmg){const m=mk(RNG,MB(0xff8844,.9),1,1,1,x,.15,z);m.rotation.x=-Math.PI/2;W.dyn.add(m);W.shocks.push({x,z,r:1,spd,max,dmg,m,hit:0})}
function updShocks(){for(let i=W.shocks.length-1;i>=0;i--){const s=W.shocks[i];s.r+=s.spd*G.edt;s.m.scale.set(s.r,s.r,1);if(!s.hit&&Math.abs(Math.hypot(PL.x-s.x,PL.z-s.z)-s.r)<1.2&&PL.y<.7){s.hit=1;hurt(s.dmg)}if(s.r>s.max){W.dyn.remove(s.m);W.shocks.splice(i,1)}}}
function shoot(p,dir,spd,dmg,col,o){o=o||{};const sz=(o.size||1)*.28,m=mk(SPH,MB(col,.95),sz,sz,sz,p.x,p.y,p.z);W.dyn.add(m);const pr={m,p:p.clone(),v:dir.clone().normalize().multiplyScalar(spd),dmg,life:o.life||5,r:sz,home:o.home||0,spd,grav:o.grav||0};W.projs.push(pr);sfx('bshot');return pr}
function updProjs(){const dt=G.edt;for(let i=W.projs.length-1;i>=0;i--){const q=W.projs[i];let dead=false;q.life-=dt;
 if(q.home){const t=V(PL.x,PL.y+1,PL.z).sub(q.p).normalize();q.v.lerp(t.multiplyScalar(q.spd),Math.min(1,q.home*dt)).setLength(q.spd)}
 q.v.y-=q.grav*dt;q.p.addScaledVector(q.v,dt);q.m.position.copy(q.p);
 if(q.p.y<.1||q.life<=0||Math.abs(q.p.x)>HX||Math.abs(q.p.z)>HZ||W.obs.some(o=>q.p.x>o.x0&&q.p.x<o.x1&&q.p.z>o.z0&&q.p.z<o.z1&&q.p.y<o.h))dead=true;
 else if(Math.hypot(q.p.x-PL.x,q.p.z-PL.z)<.7+q.r&&q.p.y>PL.y-.1&&q.p.y<PL.y+2){hurt(q.dmg,q.p);dead=true}
 if(dead){burst(q.p,q.m.material.color.getHex(),5,3,.1);W.dyn.remove(q.m);W.projs.splice(i,1)}}}
function banner(t,s,d){const b=$('ban');b.innerHTML=t+(s?'<small>'+s+'</small>':'');b.style.opacity=1;clearTimeout(banner.h);banner.h=setTimeout(()=>b.style.opacity=0,(d||2)*1000)}
// ===================== PICKUPS =====================
function spawnPick(type,x,z,amt){const c={hp:0x33ff66,ammo:0xffcc33,en:0x00ffff,cr:0xffdd00}[type],m=mk(type==='ammo'?BOX:SPH,M(c,2),.3,.3,.3,x,.7,z);W.group.add(m);W.picks.push({type,m,x,z,amt:amt||0})}
function updPicks(){for(let i=W.picks.length-1;i>=0;i--){const k=W.picks[i];k.m.rotation.y+=G.gdt*3;k.m.position.y=.7+Math.sin(W.t*3+i)*.12;if(Math.hypot(k.x-PL.x,k.z-PL.z)<1.6){let ok=1;
 if(k.type==='hp'){if(P.hp>=P.maxHp)ok=0;else P.hp=Math.min(P.maxHp,P.hp+40)}
 else if(k.type==='en'){if(P.en>=P.maxEn)ok=0;else P.en=Math.min(P.maxEn,P.en+35)}
 else if(k.type==='ammo'){const o=WK.slice(0,4).filter(id=>P.w[id].own),id=o[(Math.random()*o.length)|0];P.w[id].res+=Math.ceil(WD[id].mag*1.2);G.hint=''}
 else if(k.type==='cr')P.credits+=k.amt;
 if(ok){sfx('pick');W.group.remove(k.m);W.picks.splice(i,1)}}}}
// ===================== ENEMIES =====================
function enemyMesh(t,col){const g=new THREE.Group(),m=M(col,0,.6,.3),dk=M(0x1a1d20,0,.5,.6),legs=[];let ey=M(0xff2222,2.5);
 if(t==='INFECTED'){mk(BOX,m,.7,.9,.4,0,1.2,0,g);mk(SPH,m,.25,.28,.25,0,1.85,.05,g);mk(BOX,ey,.2,.05,.05,0,1.88,.28,g);for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.5,1.55,0);a.rotation.x=-1.2;mk(BOX,m,.18,.8,.18,0,-.35,0,a);g.add(a);const l=new THREE.Group();l.position.set(s*.18,.8,0);mk(BOX,dk,.24,.8,.24,0,-.4,0,l);g.add(l);legs.push(l)}}
 else if(t==='CRAWLER'){mk(BOX,m,.6,.3,1.1,0,.5,0,g);mk(SPH,m,.22,.2,.25,0,.55,.7,g);mk(BOX,ey,.25,.05,.05,0,.6,.9,g);for(let i=0;i<4;i++){const l=new THREE.Group();l.position.set((i%2?.35:-.35),.5,i<2?.3:-.3);mk(BOX,dk,.08,.6,.08,0,-.25,0,l);g.add(l);legs.push(l)}}
 else if(t==='BRUTE'){mk(BOX,M(col,0,.4,.8),1.5,1.4,.9,0,2,0,g);mk(BOX,dk,.6,.5,.6,0,3,.1,g);mk(BOX,ey,.5,.08,.05,0,3.02,.42,g);for(const s of[-1,1]){mk(BOX,dk,.7,.6,.8,s*1,2.7,0,g);const a=new THREE.Group();a.position.set(s*1.1,2.3,0);mk(BOX,m,.5,1.4,.5,0,-.7,0,a);g.add(a);const l=new THREE.Group();l.position.set(s*.4,1.2,0);mk(BOX,dk,.5,1.2,.5,0,-.6,0,l);g.add(l);legs.push(l)}}
 else if(t==='PARASITE'){mk(SPH,M(col,1.2,.3),.7,.8,.7,0,1.1,0,g);mk(SPH,M(0x112211),.3,.3,.3,0,1.9,.3,g);mk(BOX,ey,.3,.05,.05,0,1.92,.55,g);for(let i=0;i<4;i++){const l=new THREE.Group();l.position.set(i%2?.4:-.4,.8,i<2?.3:-.3);mk(BOX,dk,.07,.9,.07,0,-.4,0,l);g.add(l);legs.push(l)}}
 else if(t==='DRONE'){mk(SPH,M(0x7a828f,0,.3,.9),.5,.4,.5,0,0,0,g);mk(SPH,ey,.2,.2,.2,0,0,.4,g);for(const s of[-1,1]){const r=mk(CYL,M(0x333a44),.5,.03,.5,s*.8,.3,0,g);legs.push(r)}}
 else{mk(SPH,M(col,.4,.4,.2),1.2,1.4,1,0,1.8,0,g);mk(SPH,M(0x3a1a4a),.5,.5,.5,0,3,.3,g);mk(BOX,ey,.5,.06,.05,0,3.05,.75,g);for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*1.3,2.4,0);a.rotation.x=-.8;mk(BOX,m,.4,1.8,.4,0,-.8,0,a);mk(CONE,M(0xddddcc),.2,.5,.2,0,-1.9,0,a).rotation.x=Math.PI;g.add(a);const l=new THREE.Group();l.position.set(s*.6,1,0);mk(BOX,dk,.5,1,.5,0,-.5,0,l);g.add(l);legs.push(l)}mk(SPH,M(0xcc66ff,2),.3,.3,.3,.5,2.3,.9,g)}
 return{g,legs}}
function spawnEnemy(t,x,z,o){o=o||{};const d=ET[t],f=P.floor,hpm=(1+.07*(f-1))*1.5*(o.hpMul||1),m=enemyMesh(t,o.col||d.col);
 const e={t,d,pos:V(x,t==='DRONE'?2.6:0,z),hp:d.hp*hpm,max:d.hp*hpm,dmg:d.dmg*2*(1+.04*(f-1)),spd:d.spd*1.2*(1+.01*f),st:'idle',tm:0,cd:R(0,1),aggro:!!o.aggro,stun:0,mesh:m.g,legs:m.legs,ph:R(0,6),barT:0,ab:R(3,6),dead:0};
 collide(e.pos,d.r);m.g.position.copy(e.pos);if(o.small)m.g.scale.setScalar(.7);W.dyn.add(m.g);
 const bar=new THREE.Group();bar.position.y=d.h+.7;const bg=mk(BOX,MB(0,.7),1.2,.12,.01,0,0,0,bar),fi=mk(BOX,MB(0xff2233,1),1.2,.1,.02,0,0,.01,bar);bar.visible=false;bar.renderOrder=9;m.g.add(bar);e.bar=bar;e.fi=fi;
 e.hitSpheres=()=>[{c:V(e.pos.x,e.pos.y+(e.t==='DRONE'?0:d.h*.5),e.pos.z),r:d.r*1.15+(e.t==='CRAWLER'?.2:0),mult:1}];
 e.hurtBy=(dm,pt)=>{if(e.dead)return;e.hp-=dm;e.aggro=true;e.barT=3;e.stun=Math.max(e.stun,e.t==='BRUTE'||e.t==='ABOM'?0:.12);burst(pt||e.pos,0x88ff66,3,3,.1);if(e.hp<=0)killEnemy(e)};
 W.enemies.push(e);return e}
function killEnemy(e){e.dead=1;W.dyn.remove(e.mesh);P.kills++;P.en=Math.min(P.maxEn,P.en+8);boom(V(e.pos.x,e.pos.y+1,e.pos.z),e.d.r*2,0xaa5533);const cr=Math.round(e.d.cr*(1+P.floor*.05));P.credits+=cr;
 if(Math.random()<.3)spawnPick('ammo',e.pos.x,e.pos.z);else if(Math.random()<.12)spawnPick('hp',e.pos.x,e.pos.z);
 W.enemies.splice(W.enemies.indexOf(e),1)}
function safe(){return PL.z>22&&!(W.boss&&!W.boss.dead)}
// Navigate around cargo and laboratory obstacles rather than remaining pinned to them.
function enemyCanOccupy(x,z,r){
 if(x<-HX+r||x>HX-r||z<-HZ+r||z>HZ-r)return false;
 for(const o of W.obs){if(o.h<.65)continue;const cx=cl(x,o.x0,o.x1),cz=cl(z,o.z0,o.z1),dx=x-cx,dz=z-cz;if(dx*dx+dz*dz<(r+.12)*(r+.12))return false}
 return true;
}
function enemySegmentClear(ax,az,bx,bz,r){
 const dx=bx-ax,dz=bz-az,n=Math.max(2,Math.ceil(Math.hypot(dx,dz)/.32));
 for(let i=1;i<=n;i++){const t=i/n;if(!enemyCanOccupy(ax+dx*t,az+dz*t,r))return false}return true;
}
function enemyRayRectT(ax,az,bx,bz,o,pad){
 const minX=o.x0-pad,maxX=o.x1+pad,minZ=o.z0-pad,maxZ=o.z1+pad,dx=bx-ax,dz=bz-az;let lo=0,hi=1;
 const clip=(p,q)=>{if(Math.abs(p)<1e-8)return q>=0;const t=q/p;if(p<0){if(t>hi)return false;if(t>lo)lo=t}else{if(t<lo)return false;if(t<hi)hi=t}return true};
 if(!clip(-dx,ax-minX)||!clip(dx,maxX-ax)||!clip(-dz,az-minZ)||!clip(dz,maxZ-az))return null;
 return hi>=0&&lo<=1?Math.max(0,lo):null;
}
function enemyFindRoute(e,gx,gz){
 const r=e.d.r+.5,ax=e.pos.x,az=e.pos.z;let first=null;
 for(const o of W.obs){if(o.h<.65)continue;const t=enemyRayRectT(ax,az,gx,gz,o,r+.18);if(t!==null&&(!first||t<first.t))first={o,t}}
 if(!first)return[{x:gx,z:gz}];
 const o=first.o,pad=r+.48;
 const corners=[[o.x0-pad,o.z0-pad],[o.x0-pad,o.z1+pad],[o.x1+pad,o.z0-pad],[o.x1+pad,o.z1+pad]];
 const pairs=[[0,1],[2,3],[0,2],[1,3]];
 let best=null,bestCost=Infinity;
 for(const pair of pairs){
  const a=corners[pair[0]],b=corners[pair[1]];
  const da=Math.hypot(a[0]-ax,a[1]-az),db=Math.hypot(b[0]-ax,b[1]-az);
  const near=da<=db?a:b,far=da<=db?b:a;
  const nearGoal=Math.hypot(gx-near[0],gz-near[1]),farGoal=Math.hypot(gx-far[0],gz-far[1]);
  if(farGoal>=nearGoal-.05)continue;
  if(Math.hypot(near[0]-ax,near[1]-az)<.85)continue;
  if(!enemyCanOccupy(near[0],near[1],e.d.r)||!enemyCanOccupy(far[0],far[1],e.d.r))continue;
  if(!enemySegmentClear(ax,az,near[0],near[1],e.d.r)||!enemySegmentClear(near[0],near[1],far[0],far[1],e.d.r))continue;
  const cost=da<=db?da+Math.hypot(far[0]-near[0],far[1]-near[1])+farGoal*.92:
   db+Math.hypot(far[0]-near[0],far[1]-near[1])+farGoal*.92;
  if(cost<bestCost){bestCost=cost;best=[{x:near[0],z:near[1]},{x:far[0],z:far[1]}]}
 }
 return best||[{x:gx,z:gz}];
}
function moveEnemyWithAvoidance(e,vx,vz,dt){
 const speed=Math.hypot(vx,vz);if(speed<.001||dt<=0)return;
 let dx=vx/speed,dz=vz/speed;
 const toPlayerX=PL.x-e.pos.x,toPlayerZ=PL.z-e.pos.z,approachDot=vx*toPlayerX+vz*toPlayerZ;
 if(e.st!=='wind'&&((e.d.k==='m'||e.d.k==='a')||approachDot>0.1)){
  const gx=PL.x,gz=PL.z,clear=enemySegmentClear(e.pos.x,e.pos.z,gx,gz,e.d.r);
  if(clear){e.navRoute=null;e.navIndex=0}
  if(!clear){
   const goalShift=Math.hypot(gx-(e.navGoalX===undefined?gx:e.navGoalX),gz-(e.navGoalZ===undefined?gz:e.navGoalZ));
   if(!e.navRoute||e.navIndex>=e.navRoute.length||goalShift>3.5){e.navRoute=enemyFindRoute(e,gx,gz);e.navIndex=0;e.navGoalX=gx;e.navGoalZ=gz}
   while(e.navIndex<e.navRoute.length&&Math.hypot(e.pos.x-e.navRoute[e.navIndex].x,e.pos.z-e.navRoute[e.navIndex].z)<.82)e.navIndex++;
   if(e.navIndex>=e.navRoute.length){e.navRoute=enemyFindRoute(e,gx,gz);e.navIndex=0;e.navGoalX=gx;e.navGoalZ=gz}
   const target=e.navRoute[e.navIndex]||{x:gx,z:gz},d=Math.hypot(target.x-e.pos.x,target.z-e.pos.z)||1;dx=(target.x-e.pos.x)/d;dz=(target.z-e.pos.z)/d
  }
 }
 const tryStep=(ux,uz)=>{const nx=e.pos.x+ux*speed*dt,nz=e.pos.z+uz*speed*dt;if(!enemyCanOccupy(nx,nz,e.d.r))return false;e.pos.x=nx;e.pos.z=nz;return true};
 if(tryStep(dx,dz))return;
 const angles=[.42,-.42,.82,-.82,1.22,-1.22,1.57,-1.57,1.95,-1.95,2.45,-2.45,Math.PI],tx=PL.x-e.pos.x,tz=PL.z-e.pos.z,tl=Math.hypot(tx,tz)||1;
 let best=null,scoreBest=-Infinity;
 for(const a of angles){const ca=Math.cos(a),sa=Math.sin(a),ux=dx*ca-dz*sa,uz=dx*sa+dz*ca,nx=e.pos.x+ux*speed*dt,nz=e.pos.z+uz*speed*dt;if(!enemyCanOccupy(nx,nz,e.d.r))continue;const score=(ux*dx+uz*dz)*1.65+(ux*tx+uz*tz)/tl*.35;if(score>scoreBest){scoreBest=score;best={x:nx,z:nz}}}
 if(best){e.pos.x=best.x;e.pos.z=best.z;return}
 const sx=e.pos.x+dx*speed*dt,sz=e.pos.z+dz*speed*dt;if(enemyCanOccupy(sx,e.pos.z,e.d.r))e.pos.x=sx;if(enemyCanOccupy(e.pos.x,sz,e.d.r))e.pos.z=sz;
}
function updEnemies(){const dt=G.edt,pc=V(PL.x,PL.y+1,PL.z);const camp=G.still>3.5;
 for(const e of W.enemies){const d=e.d,dx=PL.x-e.pos.x,dz=PL.z-e.pos.z,dist=Math.hypot(dx,dz)||.01,nx=dx/dist,nz=dz/dist;
  if(e.barT>0){e.barT-=dt;e.bar.visible=e.barT>0;e.bar.quaternion.copy(camera.quaternion);e.bar.quaternion.premultiply(e.mesh.quaternion.clone().invert());e.fi.scale.x=Math.max(.01,e.hp/e.max*1.2);e.fi.position.x=-(1-e.hp/e.max)*.6}
  if(e.stun>0){e.stun-=dt;continue}
  if(!e.aggro){const detectRange=e.t==='DRONE'?52:e.t==='PARASITE'?46:42;if(dist<detectRange&&!safe()){e.aggro=true;e.lastAggro=W.t;sfx('growl')}else{e.mesh.position.copy(e.pos);continue}}
  e.cd-=dt;e.mesh.rotation.y=Math.atan2(dx,dz);e.ph+=dt*(e.st==='chase'?e.spd*2:1);
  const sp=e.spd*(camp?1.25:1);let vx=0,vz=0;
  if(d.k==='m'||d.k==='a'){
   if(e.st==='wind'){e.tm-=dt;if(e.tm<=0){e.st='chase';e.cd=d.cd}}
   else{ if(dist>d.rng*.8){vx=nx*sp;vz=nz*sp;e.st='chase'}
    if(dist<d.rng&&e.cd<=0){e.st='wind';const w=d.wind*(G.dodgeSpam>2?R(.5,1.7):1);e.tm=w;const rr=d.rng+.5,ex=e.pos.x,ez=e.pos.z,ee=e;tele(ex,ez,rr,w,()=>{if(!ee.dead&&Math.hypot(PL.x-ee.pos.x,PL.z-ee.pos.z)<rr+.3)hurt(ee.dmg,ee.pos)})}
    if(d.k==='a'){e.ab-=dt;if(e.ab<=0&&dist>5){e.ab=R(4,7);const ee=e,tx=PL.x,tz=PL.z;e.st='wind';e.tm=1;tele(tx,tz,4,1,()=>{if(ee.dead)return;ee.pos.x=tx;ee.pos.z=tz;collide(ee.pos,1.3);boom(V(tx,.5,tz),4,0xcc66ff);if(Math.hypot(PL.x-tx,PL.z-tz)<4.2)hurt(ee.dmg*1.2,ee.pos);for(let i=0;i<3;i++)shoot(V(tx,1.5,tz),V(Math.cos(i*2.1),.1,Math.sin(i*2.1)),12,ee.dmg*.4,0xcc66ff)})}}}}
  else if(d.k==='r'){const want=dist<9?-1:dist>15?1:0;vx=nx*sp*want;vz=nz*sp*want;if(!want){vx=-nz*sp*.6*Math.sin(e.ph*.2+e.ab);vz=nx*sp*.6*Math.sin(e.ph*.2+e.ab)}
   if(e.cd<=0&&dist<28){e.cd=d.cd*(camp?.6:1)*R(.8,1.2);const ee=e;later(.5,()=>{if(!ee.dead)shoot(V(ee.pos.x,1.3,ee.pos.z),V(PL.x-ee.pos.x,PL.y+1-1.3,PL.z-ee.pos.z),13,ee.dmg,0x66ff44,{size:1.1})})}}
  else if(d.k==='d'){const want=dist<9?-1:dist>14?1:0;vx=nx*sp*want-nz*sp*.7*(Math.sin(e.ab)>0?1:-1);vz=nz*sp*want+nx*sp*.7*(Math.sin(e.ab)>0?1:-1);e.pos.y=2.6+Math.sin(W.t*3+e.ab);
   if(Math.random()<dt*.2)e.ab=R(0,6);
   if(e.cd<=0&&dist<30){e.cd=d.cd*(camp?.6:1);const a=e.pos.clone(),b=V(PL.x,0,PL.z).sub(V(a.x,0,a.z)).normalize().multiplyScalar(40).add(V(a.x,0,a.z)),ee=e;e.stun=.2;teleLine(V(a.x,0,a.z),b,.5,d.wind,()=>{if(segDist(PL.x,PL.z,a.x,a.z,b.x,b.z)<.7)hurt(ee.dmg,a)})}
   e.legs.forEach(r=>r.rotation.y+=dt*30)}
  // separation
  for(const o of W.enemies)if(o!==e){const ox=e.pos.x-o.pos.x,oz=e.pos.z-o.pos.z,od=Math.hypot(ox,oz);if(od<1.1&&od>.01){vx+=ox/od*2;vz+=oz/od*2}}
  moveEnemyWithAvoidance(e,vx,vz,dt);if(d.k==='d'){e.pos.x=cl(e.pos.x,-HX+1,HX-1);e.pos.z=cl(e.pos.z,-HZ+1,HZ-1)}
  e.mesh.position.copy(e.pos);if(d.k!=='d')e.legs.forEach((l,i)=>l.rotation.x=Math.sin(e.ph*2+i*(d.k==='m'?3.14:1.5))*.6*(vx||vz?1:0))}
 if(!W.exit&&!BOSSF[P.floor]&&W.total&&!W.enemies.length)openDoor()}
function openDoor(){W.exit=true;W.door.material=M(0x22ff88,2);sfx('door');banner('EXIT UNLOCKED','출구로 이동하십시오',2.5)}
// ===================== PLAYER =====================
function hurt(d,src,dot){if(G.state!=='play'||P.dead)return false;
 if(G.dodgeT>0&&!dot){if(G.pdCool<=0){G.pdCool=.8;G.slow=.7;G.slowTo=.35;P.en=Math.min(P.maxEn,P.en+12);banner('PERFECT DODGE',null,.9);sfx('perfect')}return false}
 if(G.shieldT>0){burst(V(PL.x,1.2,PL.z),0x00ffff,4,3,.1);sfx('hit');return false}
 d*=1-Math.min(.6,P.armor*.08);P.hp-=d;G.flash=.5;G.shake=Math.max(G.shake,.15);sfx('hurt');if(P.hp<=0){P.hp=0;die()}return true}
function die(){P.dead=1;G.state='over';document.exitPointerLock&&document.exitPointerLock();if(P.floor===20||(W.boss&&W.boss.id==='ZERO'))return showEnding('bad');
 panel(`<div class="box" style="text-align:center"><h1 style="color:#f33">GAME OVER</h1><p class="sub">생존자 신호 소실...</p><button onclick="retry()">체크포인트에서 재시작</button><button class="r" onclick="toMenu()">메인 메뉴</button></div>`)}
function retry(){closePanel(true);load();P.dead=0;P.hp=Math.max(P.hp,P.maxHp*.6);P.en=Math.max(P.en,50);startFloor(P.floor)}
function startFloor(n){G.state='play';G.ts=1;G.slow=0;G.tb=0;G.shieldT=0;G.sealT=0;G.reloadT=0;G.acd=[0,0,0];buildFloor(n);$('hud').style.display='block';$('boss').style.display='none';lock()}
function wdmg(id){const w=P.w[id],d=WD[id];return d.dmg*(1+.25*w.lvl)*(d.gun?1+.12*P.gunBonus:1)}
function startReload(){const w=P.w[P.cur],d=WD[P.cur];if(!d.gun||G.reloadT>0||w.mag>=d.mag||w.res<=0)return;G.reloadT=d.rel;sfx('reload')}
function camDir(){const cp=Math.cos(G.pitch);return V(-Math.sin(G.yaw)*cp,Math.sin(G.pitch),-Math.cos(G.yaw)*cp)}
function targets(){const a=W.enemies.slice();if(W.boss&&!W.boss.dead&&W.boss.intro<=0)a.push(W.boss);for(const d of W.devs)if(d.hp>0)a.push(d);return a}
function raySph(o,d,c,r){const ox=o.x-c.x,oy=o.y-c.y,oz=o.z-c.z,b=ox*d.x+oy*d.y+oz*d.z,cc=ox*ox+oy*oy+oz*oz-r*r,h=b*b-cc;if(h<0)return null;const t=-b-Math.sqrt(h);return t>=0?t:(-b+Math.sqrt(h)>0?0:null)}
function rayWalls(o,d,max){let t=max;if(d.x>0)t=Math.min(t,(HX-o.x)/d.x);else if(d.x<0)t=Math.min(t,(-HX-o.x)/d.x);if(d.z>0)t=Math.min(t,(HZ-o.z)/d.z);else if(d.z<0)t=Math.min(t,(-HZ-o.z)/d.z);if(d.y<0)t=Math.min(t,-o.y/d.y);else if(d.y>0)t=Math.min(t,(8-o.y)/d.y);
 for(const b of W.obs){let t0=0,t1=t;const ax=[['x',b.x0,b.x1],['y',0,b.h],['z',b.z0,b.z1]];let ok=true;for(const[a,lo,hi]of ax){if(Math.abs(d[a])<1e-8){if(o[a]<lo||o[a]>hi){ok=false;break}}else{let a0=(lo-o[a])/d[a],a1=(hi-o[a])/d[a];if(a0>a1)[a0,a1]=[a1,a0];t0=Math.max(t0,a0);t1=Math.min(t1,a1);if(t0>t1){ok=false;break}}}if(ok&&t0<t)t=t0}return Math.max(0,t)}
function trace(o,dir,range){let t=rayWalls(o,dir,range),obj=null,mult=1;for(const tg of targets()){let bm=null,bt=0;for(const s of tg.hitSpheres()){const tt=raySph(o,dir,s.c,s.r);if(tt!==null&&(bm===null||s.mult>bm)){bm=s.mult;bt=tt}}if(bm!==null&&bt<t){t=bt;obj=tg;mult=bm}}return{t,obj,mult,p:o.clone().addScaledVector(dir,t)}}
function muzzle(){return V(PL.x-Math.sin(G.yaw)*.8+Math.cos(G.yaw)*.35,PL.y+1.45,PL.z-Math.cos(G.yaw)*.8-Math.sin(G.yaw)*.35)}
function applyHit(r,dm){if(r.obj){r.obj.hurtBy(dm*r.mult,r.p);const c=$('cross');c.className=r.mult>1?'crit':'hit';setTimeout(()=>c.className='',90);sfx(r.mult>1?'crit':'hit')}}
function fire(){const w=P.w[P.cur],d=WD[P.cur];w.mag--;G.cd=1/d.rate;sfx(P.cur);PM.light.intensity=3;G.fireFlash=.05;
 G.pitch+=d.rec*(G.aim?.5:1);G.shake=Math.max(G.shake,d.rec*2);PM.slot.position.z=.2;
 const mv=G.K.KeyW||G.K.KeyA||G.K.KeyS||G.K.KeyD,sp=d.spread*(G.aim?.35:1)*(mv?1.7:1),cd=camDir(),o=V(PL.x,PL.y+1.7,PL.z).addScaledVector(cd,-0);
 const co=camera.position.clone().addScaledVector(cd,G.camDist-.5),mz=muzzle(),n=d.pellets||1,base=wdmg(P.cur)/n;
 for(let i=0;i<n;i++){const dir=cd.clone().add(V(R(-sp,sp),R(-sp,sp),R(-sp,sp))).normalize(),r=trace(co,dir,d.range);let dm=base;if(d.pellets)dm*=Math.max(.25,1-r.t/d.range);
  tracer(mz,r.p,d.col);applyHit(r,dm);
  if(d.splash){boom(r.p,2,0x33ccff);for(const t of targets())if(t!==r.obj&&t.hitSpheres()[0].c.distanceTo(r.p)<d.splash+(t.r||0))t.hurtBy(dm*.6,r.p)}}}
function meleeHit(){const d=WD[P.cur],dm=wdmg(P.cur),fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);let hit=0;
 for(const t of targets()){const s=t.hitSpheres(),c=s[s.length-1].c,dx=c.x-PL.x,dz=c.z-PL.z,dist=Math.hypot(dx,dz),rr=s[s.length-1].r;if(dist<d.range+rr&&(dist<rr+.5||Math.acos(cl((dx*fx+dz*fz)/dist,-1,1))<d.arc/2)){t.hurtBy(dm,c);hit=1}}
 burst(V(PL.x+fx*1.5,PL.y+1.2,PL.z+fz*1.5),d.col,hit?8:3,4,.1);if(hit){G.shake=.12;sfx('crit')}}
function ability(i){if(G.sealT>0){banner('ABILITIES SEALED',null,.8);return}const cost=[40,30,50][i]*(1-.1*P.abil),cd=[12,10,15][i]*(1-.08*P.abil);if(G.acd[i]>0||P.en<cost)return;P.en-=cost;G.acd[i]=cd;G.acdMax=G.acdMax||[];G.acdMax[i]=cd;sfx('ab');
 if(i===0){G.tb=3+.5*P.abil;$('tb').style.display='block'}
 else if(i===1){G.shieldT=5+.5*P.abil}
 else{const dm=200*(1+.25*P.abil),p=V(PL.x,1,PL.z);const s=mk(RNG,MB(0xffff44,.9),1,1,1,PL.x,.5,PL.z);s.rotation.x=-Math.PI/2;addFx(s,.5,f=>{s.scale.setScalar(1+f.t/.5*14)},false);boom(p,6,0xffff44);
  for(const t of targets()){const c=t.hitSpheres().pop().c;if(Math.hypot(c.x-PL.x,c.z-PL.z)<14+(t.r||0)){t.hurtBy(t.id?dm*.6:dm,c);if(t.stun!==undefined)t.stun=1.2}}}}
function dodge(){if(G.dodgeCd>0||G.dodgeT>0||G.state!=='play')return;const mx=(G.K.KeyD?1:0)-(G.K.KeyA?1:0),mz=(G.K.KeyW?1:0)-(G.K.KeyS?1:0);let d=V(Math.cos(G.yaw)*mx-Math.sin(G.yaw)*mz,0,-Math.sin(G.yaw)*mx-Math.cos(G.yaw)*mz);if(!mx&&!mz)d.set(Math.sin(G.yaw),0,Math.cos(G.yaw));G.dodgeDir=d.normalize();G.dodgeT=.38;G.dodgeCd=.9;G.dodgeSpam+=1;sfx('dodge')}
function useMedkit(){if(P.medkits>0&&P.hp<P.maxHp){P.medkits--;P.hp=Math.min(P.maxHp,P.hp+80);sfx('pick');banner('HP +80',null,.8)}}
function throwGren(){if(P.grenades<1)return;P.grenades--;const cd=camDir(),p=V(PL.x,PL.y+1.5,PL.z),m=mk(SPH,M(0x44ff44,2),.18,.18,.18,p.x,p.y,p.z);W.dyn.add(m);W.gren=W.gren||[];W.gren.push({m,p,v:cd.clone().multiplyScalar(17).add(V(0,3,0)),t:1.5})}
function updGren(){if(!W.gren)return;for(let i=W.gren.length-1;i>=0;i--){const g=W.gren[i];g.t-=G.gdt;g.v.y-=20*G.gdt;g.p.addScaledVector(g.v,G.gdt);if(g.p.y<.2){g.p.y=.2;g.v.y*=-.4;g.v.x*=.7;g.v.z*=.7}g.p.x=cl(g.p.x,-HX+1,HX-1);g.p.z=cl(g.p.z,-HZ+1,HZ-1);g.m.position.copy(g.p);
  if(g.t<=0){W.dyn.remove(g.m);W.gren.splice(i,1);boom(g.p,7,0xffaa33);for(const t of targets()){const c=t.hitSpheres().pop().c;if(c.distanceTo(g.p)<7+(t.r||0))t.hurtBy(300,c)}if(g.p.distanceTo(V(PL.x,1,PL.z))<5)hurt(25,null,1)}}}
function updPlayer(dt){
 const K=G.K,mx=(K.KeyD?1:0)-(K.KeyA?1:0),mz=(K.KeyW?1:0)-(K.KeyS?1:0),s=Math.sin(G.yaw),c=Math.cos(G.yaw);
 const dir=V(c*mx-s*mz,0,-s*mx-c*mz);if(dir.lengthSq())dir.normalize();
 const sprint=K.ShiftLeft&&mz>0&&!G.aim,spd=6*(sprint?1.55:1)*(G.aim?.6:1);
 G.dodgeCd-=dt;G.pdCool-=dt;G.dodgeSpam=Math.max(0,G.dodgeSpam-dt*.2);
 if(G.dodgeT>0){G.dodgeT-=dt;PL.addScaledVector(G.dodgeDir,15*dt);PM.roll.rotation.x=(1-G.dodgeT/.38)*Math.PI*2}else{PL.addScaledVector(dir,spd*dt);PM.roll.rotation.x=0}
 if(K.Space&&G.onG){G.vy=7.8;G.onG=false}G.vy-=22*dt;PL.y+=G.vy*dt;if(PL.y<=0){PL.y=0;G.vy=0;G.onG=true}
 collide(PL,.45);
 if(PL.distanceTo(G.lastPos)>2){G.lastPos.copy(PL);G.still=0}else G.still+=dt;
 PM.g.position.copy(PL);PM.g.rotation.y=G.yaw+Math.PI;
 const mv=(mx||mz)?1:0,t=W.t*(sprint?12:8);PM.legL.rotation.x=Math.sin(t)*.7*mv;PM.legR.rotation.x=-Math.sin(t)*.7*mv;
 // 무기
 const d=WD[P.cur],w=P.w[P.cur];G.cd-=dt;PM.light.intensity=Math.max(0,PM.light.intensity-dt*60);PM.slot.position.z+=(.35-PM.slot.position.z)*Math.min(1,dt*20);
 if(G.reloadT>0){G.reloadT-=dt;PM.slot.rotation.x=.6;if(G.reloadT<=0){const n=Math.min(d.mag-w.mag,w.res);w.mag+=n;w.res-=n;PM.slot.rotation.x=0}}
 if(d.gun){if(G.reloadT<=0&&G.cd<=0&&(d.auto?G.m0:G.m0e)){if(w.mag>0)fire();else startReload()}PM.slot.rotation.x=G.reloadT>0?.6:0}
 else{if(G.m0&&G.swingT<=0&&G.cd<=0){G.swingDur=1/d.rate*.9;G.swingT=G.swingDur;G.cd=1/d.rate;G.swingDid=false;sfx(P.cur)}
  if(G.swingT>0){G.swingT-=dt;const k=1-G.swingT/G.swingDur;PM.slot.rotation.x=-1.4+k*2.6;if(!G.swingDid&&k>.45){G.swingDid=true;meleeHit()}if(G.swingT<=0)PM.slot.rotation.x=0}}
 G.m0e=false;
 for(let i=0;i<3;i++)G.acd[i]=Math.max(0,G.acd[i]-dt);
 if(G.shieldT>0){G.shieldT-=dt;if(!PM.sh){PM.sh=mk(SPH,MB(0x00ffff,.25),1.3,1.6,1.3,0,1,0,PM.g)}PM.sh.visible=true}else if(PM.sh)PM.sh.visible=false;
 G.sealT=Math.max(0,G.sealT-dt);if(G.tb>0){G.tb-=G.gdt;if(G.tb<=0)$('tb').style.display='none'}
 P.en=Math.min(P.maxEn,P.en+dt*.6);G.flash=Math.max(0,G.flash-dt);
 G.aim=!!G.m1&&d.gun!==undefined;
}
function updCam(dt){const cd=camDir(),aim=G.aim,zoom=aim&&P.cur==='SNIPER',tgtD=zoom?.3:aim?2.4:4.2;G.camDist+=(tgtD-G.camDist)*Math.min(1,dt*10);const fv=zoom?WD.SNIPER.zoom:aim?52:65;G.fov+=(fv-G.fov)*Math.min(1,dt*10);if(Math.abs(camera.fov-G.fov)>.1){camera.fov=G.fov;camera.updateProjectionMatrix()}
 const piv=V(PL.x,PL.y+1.6,PL.z),right=V(Math.cos(G.yaw),0,-Math.sin(G.yaw)),sh=zoom?0:.8;
 camera.position.copy(piv).addScaledVector(cd,-G.camDist).addScaledVector(right,sh).add(V(0,.25,0));
 camera.position.x=cl(camera.position.x,-HX+.4,HX-.4);camera.position.z=cl(camera.position.z,-HZ+.4,HZ-.4);camera.position.y=cl(camera.position.y,.4,7.5);
 // 장애물에 파묻히면 가까이
 for(const o of W.obs){const p=camera.position;if(p.x>o.x0&&p.x<o.x1&&p.z>o.z0&&p.z<o.z1&&p.y<o.h){camera.position.copy(piv).addScaledVector(cd,-1.2)}}
 if(G.shake>0){camera.position.add(V(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(G.shake));G.shake=Math.max(0,G.shake-dt*1.2)}
 camera.rotation.set(G.pitch,G.yaw,0);PM.g.visible=!zoom;
 $('cross').style.display=WD[P.cur].gun&&!zoom?'block':zoom?'block':'none'}
function interact(){if(G.state!=='play')return;
 if(W.shop&&Math.hypot(PL.x-10,PL.z-34)<4)return openShop();
 if(W.log&&Math.hypot(PL.x-W.log.x,PL.z-W.log.z)<3){P.logs.push(W.log.id);W.group.remove(W.log.m);banner('연구 기록 발견 ('+P.logs.length+'/10)',LOGS[W.log.id],7);W.log=null;sfx('pick');save()}}
// ===================== MAIN UPDATE =====================
function update(raw){
 if(G.slow>0){G.slow-=raw;G.ts=G.slowTo;if(G.slow<=0)G.ts=1}
 const gdt=raw*G.ts;G.gdt=gdt;G.ets=G.tb>0?.25:1;G.edt=gdt*G.ets;W.t+=gdt;P.time+=raw;
 updPlayer(raw*(.5+.5*G.ts));updEnemies();if(W.boss)updBoss();updProjs();updFx();updPt();updZones();updShocks();updGren();updPicks();updCam(raw);
 for(let i=0;i<W.lights.length;i++)W.lights[i].intensity=1.4+(W.boss&&!W.boss.dead&&W.boss.intro<4?.5*Math.sin(W.t*6+i):0);
 if(W.holo)W.holo.forEach((h,i)=>{h.rotation.y+=gdt*2;h.position.y=1.6+Math.sin(W.t*2+i)*.2});
 if(W.log)W.log.m.rotation.y+=gdt*2;
 // 힌트
 let h='';if(W.shop&&Math.hypot(PL.x-10,PL.z-34)<4)h='[F] 상점 이용';else if(W.log&&Math.hypot(PL.x-W.log.x,PL.z-W.log.z)<3)h='[F] 연구 기록 회수';else if(!W.exit&&!BOSSF[P.floor]&&PL.z<-30)h='출구 잠김 — 적을 모두 처치하세요';else if(W.bossDone&&!W.exit)h='';$('hint').textContent=h;
 // 보스 트리거
 if(W.bossId&&!W.boss&&!W.bossDone&&PL.z<20)startBoss(W.bossId);
 // 출구
 if(W.exit&&Math.hypot(PL.x,PL.z+HZ-1.5)<3.5)nextFloor();
 hud()}
function nextFloor(){if(G.state!=='play')return;if(P.floor>=20)return;G.state='trans';const p=$('panel');p.style.display='flex';p.innerHTML=`<div style="text-align:center"><h1>DESCENDING</h1><p class="sub">FLOOR ${P.floor} → ${P.floor+1}</p></div>`;sfx('door');setTimeout(()=>{p.style.display='none';P.hp=Math.min(P.maxHp,P.hp+15);startFloor(P.floor+1)},1500)}
// ===================== HUD =====================
function hud(){const d=WD[P.cur],w=P.w[P.cur];
 $('hp').firstChild.style.width=P.hp/P.maxHp*100+'%';$('en').firstChild.style.width=P.en/P.maxEn*100+'%';
 $('top').innerHTML=`FLOOR ${P.floor}/20 — ${FL[P.floor-1][0]}<br><span style="font-size:14px;color:#fc0">CR ${P.credits}</span> <span style="font-size:13px">KILLS ${P.kills}</span>`;
 $('bt').textContent=`HP ${Math.ceil(P.hp)}/${P.maxHp}  EN ${Math.floor(P.en)}   [H]키트 ${P.medkits}  [G]수류탄 ${P.grenades}`+(G.sealT>0?'  ◆ABILITIES SEALED':'');
 $('wn').textContent=d.n+(w.lvl?' +'+w.lvl:'');$('ammo').textContent=d.gun?`${w.mag} / ${w.res}`:'∞';$('rl').textContent=G.reloadT>0?'RELOADING...':(d.gun&&w.mag===0?'[R] 재장전':'');
 for(let i=0;i<3;i++){const e=$('a'+i),mx=(G.acdMax||[])[i]||1;e.lastChild.style.height=G.acd[i]>0?G.acd[i]/mx*100+'%':'0';e.style.borderColor=(i===1&&G.shieldT>0)||(i===0&&G.tb>0)?'#fff':''}
 $('dmg').style.opacity=G.flash;
 const b=W.boss;if(b&&!b.dead&&b.intro<=0){$('boss').style.display='block';$('bn').textContent=b.name+(b.phase?'  — PHASE '+(b.phase+1):'')+(b.ber?'  ◆BERSERK':'');b.shown+=(b.hp-b.shown)*.12;b.ghost+=(b.hp-b.ghost)*.03;$('bf').style.width=Math.max(0,b.shown/b.max*100)+'%';$('bg').style.width=Math.max(0,b.ghost/b.max*100)+'%'}
 // 미니맵
 const c=$('mm').getContext('2d');c.clearRect(0,0,150,200);const k=2.5,X=x=>(x+HX)*k,Z=z=>(z+HZ)*k*.99;c.strokeStyle='#0ff';c.strokeRect(0,0,150,200);c.fillStyle='#0ff4';for(const o of W.obs)c.fillRect(X(o.x0),Z(o.z0),(o.x1-o.x0)*k,(o.z1-o.z0)*k);
 c.fillStyle=W.exit?'#0f8':'#f24';c.fillRect(X(-3),2,15,4);if(W.shop){c.fillStyle='#0ff';c.fillRect(X(10)-3,Z(34)-3,6,6)}if(W.log){c.fillStyle='#ff0';c.fillRect(X(W.log.x)-2,Z(W.log.z)-2,4,4)}
 c.fillStyle='#f33';for(const e of W.enemies)c.fillRect(X(e.pos.x)-2,Z(e.pos.z)-2,4,4);if(b&&!b.dead){c.fillStyle='#f0f';c.fillRect(X(b.pos.x)-5,Z(b.pos.z)-5,10,10)}
 c.fillStyle='#fff';c.beginPath();c.arc(X(PL.x),Z(PL.z),3,0,7);c.fill();c.strokeStyle='#fff';c.beginPath();c.moveTo(X(PL.x),Z(PL.z));c.lineTo(X(PL.x)-Math.sin(G.yaw)*10,Z(PL.z)-Math.cos(G.yaw)*10);c.stroke()}
// ===================== UI PANELS =====================
function panel(h){const p=$('panel');p.innerHTML=h;p.style.display='flex'}
function closePanel(noLock){$('panel').style.display='none';if(!noLock&&G.state==='ui'){G.state='play';lock()}}
function lock(){G.expect=false;try{const r=renderer.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}$('click').style.display=locked()?'none':'flex'}
function locked(){return !!document.pointerLockElement||G.free}
function goFree(){if(document.pointerLockElement||G.free||G.state!=='play')return;G.free=true;$('click').style.display='none';banner('마우스 잠금 없이 플레이\n화면 양 끝에 커서를 두면 회전 · ESC/P 일시정지',null,3)}
function openUI(h){if(G.state!=='play')return;G.state='ui';G.expect=true;G.m0=G.m1=false;document.exitPointerLock&&document.exitPointerLock();panel(h)}
function toMenu(){closePanel(true);G.state='menu';$('hud').style.display='none';$('boss').style.display='none';$('click').style.display='none';document.exitPointerLock&&document.exitPointerLock();music('floor',55);menu()}
function menu(){G.state='menu';const e=P.endings;panel(`<div class="box" style="text-align:center;min-width:460px"><h1>PROJECT ZERO</h1><div style="letter-spacing:8px;color:#f33;margin-bottom:20px">THE LAST ESCAPE</div>
 <button onclick="newGame()">게임 시작</button><button ${hasSave()?'':'disabled'} onclick="cont()">이어하기</button><button onclick="showLogs(1)">스토리 / 연구 기록</button><button onclick="settings(1)">설정</button>
 <p class="sub">엔딩 해금: BAD ${e.includes('bad')?'●':'○'}  NORMAL ${e.includes('normal')?'●':'○'}  TRUE ${e.includes('true')?'●':'○'}</p>
 <p class="sub">WASD 이동 · 마우스 조준/사격 · R 재장전 · Shift 회피/달리기 · Space 점프 · F 상호작용<br>Q TIME BREAK · E SHIELD · X OVERLOAD · 1~7 무기 · H 키트 · G 수류탄 · Tab 인벤토리 · ESC 일시정지</p></div>`)}
function newGame(){ia();const en=P.endings;P=newP();P.endings=en;save();closePanel(true);intro()}
function intro(){panel(`<div style="text-align:center;max-width:640px;font-size:20px;line-height:1.9"><p>서기 2197년.</p><p>거대 실험 우주선 <b style="color:#fff">PROJECT ZERO</b>는 침묵했다.</p><p>기억을 잃은 채 당신은 깨어난다.</p><p style="color:#f33">"SYSTEM ERROR. 생존자 확인. 탈출 가능성 0.7%. 최하층으로 이동하십시오."</p><button onclick="closePanel(true);startFloor(1)">깨어난다</button></div>`)}
function cont(){ia();if(load()){P.dead=0;closePanel(true);startFloor(P.floor)}}
function settings(fromMenu){panel(`<div class="box"><h3>설정</h3><div class="row">볼륨 <input type="range" min="0" max="1" step=".05" value="${S.vol}" oninput="S.vol=+this.value;if(MG)MG.gain.value=S.vol;localStorage.setItem('${SS}',JSON.stringify(S))"></div><div class="row">마우스 감도 <input type="range" min=".3" max="2.5" step=".1" value="${S.sens}" oninput="S.sens=+this.value;localStorage.setItem('${SS}',JSON.stringify(S))"></div><button onclick="${fromMenu?'menu()':'pauseMenu()'}">뒤로</button></div>`)}
function showLogs(fromMenu){panel(`<div class="box" style="width:700px"><h3>연구 기록 (${P.logs.length}/10)</h3>${LOGS.map((l,i)=>`<p style="border-bottom:1px solid #0ff3;padding-bottom:6px">${P.logs.includes(i)?l:'[LOG-'+(i+1<10?'0':'')+(i+1)+'] ??? 미발견'}</p>`).join('')}<button onclick="${fromMenu?'menu()':'pauseMenu()'}">뒤로</button></div>`)}
function pauseMenu(){if(G.state==='play'){G.state='paused';G.m0=G.m1=false}panel(`<div class="box" style="text-align:center"><h1 style="font-size:30px">PAUSED</h1><button onclick="resume()">계속하기</button><button onclick="save();banner('SAVED',null,1);resume()">저장</button><button onclick="showLogs(0)">연구 기록</button><button onclick="settings(0)">설정</button><button class="r" onclick="toMenu()">메인 메뉴</button></div>`)}
function resume(){closePanel(true);G.state='play';lock()}
function openInv(){openUI(invHTML())}
function invHTML(){const rows=WK.map((id,i)=>{const d=WD[id],w=P.w[id],cost=250*(w.lvl+1);return `<div class="row"><span>${i+1}. ${d.n} <span class="sub">Lv${w.lvl}${d.gun?` · 탄 ${w.mag}/${w.res}`:''} · 공격력 ${w.own?Math.round(wdmg(id)):'-'}</span></span><span>${w.own?`<button onclick="equip('${id}')">${P.cur===id?'장착중':'장착'}</button> <button ${w.lvl>=5||P.credits<cost?'disabled':''} onclick="upgrade('${id}')">${w.lvl>=5?'MAX':'강화 '+cost+'CR'}</button>`:'<span class="sub">미획득 (보스 보상)</span>'}</span></div>`}).join('');
 return `<div class="box" style="width:680px"><h3>INVENTORY — CR ${P.credits}</h3><p>HP ${Math.ceil(P.hp)}/${P.maxHp} · 에너지 ${Math.floor(P.en)}/${P.maxEn} · 방어 Lv${P.armor} · 총기강화 Lv${P.gunBonus} · 능력강화 Lv${P.abil}</p>
 <div class="row"><span>체력 회복 키트 ×${P.medkits}</span><button onclick="useMedkit();invRef()">사용 (H)</button></div><div class="row"><span>수류탄 ×${P.grenades}</span><span class="sub">G키로 투척</span></div>${rows}<button onclick="closePanel()">닫기 (Tab)</button></div>`}
function invRef(){if(G.state==='ui')panel(invHTML())}
function equip(id){if(!P.w[id].own)return;P.cur=id;equipMesh();G.reloadT=0;invRef()}
function upgrade(id){const w=P.w[id],c=250*(w.lvl+1);if(w.lvl<5&&P.credits>=c){P.credits-=c;w.lvl++;sfx('buy');invRef()}}
const SHOP=[['체력 회복 키트',150,()=>P.medkits<5,()=>P.medkits++],['탄약 보충',100,()=>1,()=>WK.slice(0,4).forEach(id=>{if(P.w[id].own)P.w[id].res+=WD[id].mag*2})],['수류탄',200,()=>P.grenades<6,()=>P.grenades++],['방어력 강화 (피해 -8%)',500,()=>P.armor<5,()=>P.armor++],['총기 공격력 강화 (+12%)',600,()=>P.gunBonus<5,()=>P.gunBonus++],['특수 능력 강화',700,()=>P.abil<4,()=>P.abil++],['최대 체력 +40',800,()=>1,()=>{P.maxHp+=40;P.hp+=40}]];
function openShop(){openUI(shopHTML())}
function shopHTML(msg){return `<div class="box" style="width:620px"><h3>HOLO SHOP — CR ${P.credits}</h3><p class="sub">${msg||'안전 구역 · 구매 즉시 적용됩니다'}</p>${SHOP.map((s,i)=>`<div class="row"><span>${s[0]}</span><button ${P.credits<s[1]||!s[2]()?'disabled':''} onclick="buy(${i})">${s[1]} CR</button></div>`).join('')}<button onclick="closePanel()">닫기</button></div>`}
function buy(i){const s=SHOP[i];if(P.credits<s[1]||!s[2]())return;P.credits-=s[1];s[3]();sfx('buy');panel(shopHTML('구매 완료: '+s[0]))}
// ===================== INPUT / LOOP =====================
function init(){renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=THREE.ACESFilmicToneMapping;document.body.prepend(renderer.domElement);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,250);camera.rotation.order='YXZ';buildPlayer();equipMesh();
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
 addEventListener('keydown',e=>{if(e.code==='Tab')e.preventDefault();if(e.repeat)return;G.K[e.code]=1;if(G.state==='ui'&&(e.code==='Tab'||e.code==='Escape')){closePanel();return}if(G.state==='paused'&&e.code==='Escape'){resume();return}if(G.state!=='play')return;
  if(e.code==='ShiftLeft')dodge();else if(e.code==='KeyR')startReload();else if(e.code==='KeyF')interact();else if(e.code==='KeyQ')ability(0);else if(e.code==='KeyE')ability(1);else if(e.code==='KeyX')ability(2);else if(e.code==='KeyH')useMedkit();else if(e.code==='KeyG')throwGren();else if(e.code==='Tab')openInv();
  else if(/^Digit[1-7]$/.test(e.code)){const id=WK[+e.code[5]-1];if(P.w[id].own)equip(id);else banner('미획득 무기',null,.8)}});
 addEventListener('keyup',e=>G.K[e.code]=0);
 addEventListener('mousedown',e=>{ia();if(G.state!=='play'||!locked())return;if(e.button===0){G.m0=true;G.m0e=true}if(e.button===2)G.m1=true});
 addEventListener('mouseup',e=>{if(e.button===0)G.m0=false;if(e.button===2)G.m1=false});addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('mousemove',e=>{G.mx=e.clientX/innerWidth;if(G.state!=='play'||!locked())return;const k=.0022*S.sens*(G.aim&&P.cur==='SNIPER'?.3:G.aim?.6:1);G.yaw-=e.movementX*k;G.pitch=cl(G.pitch-e.movementY*k,-.9,1.0)});
 $('click').onclick=()=>{ia();lock();setTimeout(goFree,500)};
 document.addEventListener('pointerlockerror',goFree);
 addEventListener('keydown',e=>{if(G.free&&G.state==='play'&&(e.code==='Escape'||e.code==='KeyP')){e.stopImmediatePropagation();pauseMenu()}},true);
 document.addEventListener('mouseleave',()=>G.mx=.5);
 document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;$('click').style.display=(!l&&G.state==='play')?'flex':'none';if(!l&&G.state==='play'&&!G.expect){pauseMenu();$('click').style.display='none'}});
 menu();music('floor',55);loop()}
function loop(){requestAnimationFrame(loop);const raw=Math.min(clock.getDelta(),.05);if(G.state==='play'&&locked()){if(G.free){const x=G.mx??.5;if(x<.12)G.yaw+=2.2*raw;else if(x>.88)G.yaw-=2.2*raw}update(raw)}else if(G.state==='end')endAnim(raw);else if(G.state==='menu'){camera.position.set(Math.sin(performance.now()/6000)*8,3,Math.cos(performance.now()/6000)*8+30);camera.lookAt(0,1.5,30)}renderer.render(scene,camera)}
window.onerror=(m,s,l)=>{console.error(m,s,l)};
