/* PROJECT ZERO — IMMERSIVE REALISM LAYER
   Adds restrained environmental motion, wet surface response, hit feedback,
   landing dust and a low-volume ship ambience bed. Core combat and saves stay intact. */
(()=>{
  'use strict';
  if(window.__pzImmersiveRealism) return;
  window.__pzImmersiveRealism=true;

  const FX={group:null,vents:[],motes:null,moteData:[],puddles:[],lamps:[],
    audio:null,lastFloor:0,lastLanding:0,step:0};
  const profile=()=>window.PZGraphics?window.PZGraphics.profile:'HIGH';
  const quality=()=>profile()==='PERFORMANCE'?.45:profile()==='HIGH'?.8:1;
  const colorFor=n=>n>=13?0x75d8ee:(FL[n-1]||FL[0])[1];

  const wetMaterial=new THREE.MeshPhysicalMaterial({
    color:0x263a46,metalness:.38,roughness:.16,clearcoat:.95,
    clearcoatRoughness:.08,transparent:true,opacity:.28,depthWrite:false
  });
  const ventMetal=new THREE.MeshStandardMaterial({color:0x26323a,metalness:.86,roughness:.34});
  const ventEdge=new THREE.MeshStandardMaterial({color:0x70808b,metalness:.9,roughness:.25});
  const glowMat=new THREE.MeshBasicMaterial({color:0x65cde5,transparent:true,opacity:.72});
  let steamTexture=null;

  function makeSteamTexture(){
    if(steamTexture)return steamTexture;
    const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
    const ctx=canvas.getContext('2d');
    const grad=ctx.createRadialGradient(32,32,2,32,32,30);
    grad.addColorStop(0,'rgba(220,245,255,.38)');
    grad.addColorStop(.45,'rgba(190,220,235,.17)');
    grad.addColorStop(1,'rgba(170,205,220,0)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
    steamTexture=new THREE.CanvasTexture(canvas);
    if(THREE.SRGBColorSpace)steamTexture.colorSpace=THREE.SRGBColorSpace;
    return steamTexture;
  }

  function blocked(x,z,pad){
    return (W.obs||[]).some(o=>x>o.x0-pad&&x<o.x1+pad&&z>o.z0-pad&&z<o.z1+pad);
  }

  function addWetPatches(n){
    const count=Math.round(3*quality())+(n>=5?2:0);
    let made=0,tries=0;
    while(made<count&&tries++<45){
      const x=R(-24,24),z=R(-31,24);
      if(Math.hypot(x,z-34)<9||blocked(x,z,1.4))continue;
      const radius=R(.75,1.8);
      const material=wetMaterial.clone();
      const mesh=new THREE.Mesh(new THREE.CircleGeometry(radius,24),material);
      mesh.rotation.x=-Math.PI/2;
      mesh.rotation.z=R(0,Math.PI);
      mesh.position.set(x,.018,z);
      mesh.scale.set(1,R(.35,.72),1);
      mesh.receiveShadow=false;
      FX.group.add(mesh);
      FX.puddles.push({mesh,phase:R(0,6.28),base:mesh.material.opacity});
      made++;
    }
  }

  function addVent(x,z,n,index){
    const root=new THREE.Group();
    root.position.set(x,.04,z);
    FX.group.add(root);

    const base=new THREE.Mesh(new THREE.CylinderGeometry(.48,.52,.09,20),ventMetal);
    base.position.y=.05;root.add(base);
    const inner=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.095,20),ventEdge);
    inner.position.y=.105;root.add(inner);
    for(let i=0;i<5;i++){
      const bar=new THREE.Mesh(new THREE.BoxGeometry(.055,.025,.58),ventMetal);
      bar.position.set((i-2)*.13,.16,0);root.add(bar);
    }
    const lamp=new THREE.PointLight(n>=13?0x5ed7ff:colorFor(n),.28,6,2);
    lamp.position.set(0,.3,0);root.add(lamp);
    FX.lamps.push({light:lamp,phase:index*1.9,base:.28});

    const amount=Math.round(quality()*10);
    const geometry=new THREE.BufferGeometry(),positions=new Float32Array(amount*3);
    const data=[];
    for(let i=0;i<amount;i++){
      const p={x:R(-.22,.22),y:R(.15,1.1),z:R(-.22,.22),
        vx:R(-.08,.08),vy:R(.12,.32),vz:R(-.08,.08),life:R(0,1)};
      data.push(p);positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;
    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({
      color:0xb9dce8,size:.58,transparent:true,opacity:.18,
      map:makeSteamTexture(),depthWrite:false,sizeAttenuation:true
    }));
    points.position.set(x,.12,z);FX.group.add(points);
    FX.vents.push({points,data,phase:index*2.3,enabled:n%3!==1});
  }

  function addAtmosphericMotes(n){
    const amount=Math.round((n>=13?34:20)*quality());
    const geometry=new THREE.BufferGeometry(),positions=new Float32Array(amount*3);
    FX.moteData=[];
    for(let i=0;i<amount;i++){
      const p={x:R(-28,28),y:R(.35,7.3),z:R(-38,38),
        vx:R(-.12,.12),vy:R(-.025,.035),vz:R(-.12,.12),phase:R(0,6.28)};
      FX.moteData.push(p);
      positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;
    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const material=new THREE.PointsMaterial({
      color:n>=13?0x75d8c9:0xb5d2df,size:.035,transparent:true,
      opacity:.33,depthWrite:false,sizeAttenuation:true
    });
    FX.motes=new THREE.Points(geometry,material);
    FX.motes.name='PZ_SUSPENDED_PARTICLES';
    FX.group.add(FX.motes);
  }

  function disposeImmersion(){
    if(!FX.group)return;
    const materials=new Set();
    FX.group.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){
        const list=Array.isArray(object.material)?object.material:[object.material];
        list.forEach(material=>materials.add(material));
      }
    });
    materials.forEach(material=>material.dispose());
    if(FX.group.parent)FX.group.parent.remove(FX.group);
    FX.group=null;FX.vents=[];FX.lamps=[];FX.puddles=[];FX.moteData=[];FX.motes=null;
  }

  function buildImmersion(n){
    FX.group=new THREE.Group();FX.group.name='PZ_IMMERSIVE_ENVIRONMENT';
    W.group.add(FX.group);
    FX.vents=[];FX.lamps=[];FX.puddles=[];FX.moteData=[];FX.motes=null;
    addWetPatches(n);
    const ventZ=[-23,-5,14];
    ventZ.forEach((z,i)=>{
      const side=i%2===0?-1:1;
      const x=side*26.7;
      if(!blocked(x,z,1.1))addVent(x,z,n,i);
    });
    addAtmosphericMotes(n);
    FX.lastFloor=n;
  }

  function updateImmersion(dt){
    if(!FX.group||!W||!W.group||FX.group.parent!==W.group)return;
    const t=W.t||0;
    for(const vent of FX.vents){
      const a=vent.points.geometry.attributes.position.array;
      vent.data.forEach((p,i)=>{
        p.life+=dt;
        p.y+=p.vy*dt;
        p.x+=p.vx*dt+Math.sin(t*1.4+p.life*2+vent.phase)*dt*.035;
        p.z+=p.vz*dt;
        if(p.y>1.65||p.life>5){
          p.x=R(-.2,.2);p.y=.12;p.z=R(-.2,.2);p.life=0;
          p.vx=R(-.08,.08);p.vy=R(.12,.32);p.vz=R(-.08,.08);
        }
        a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z;
      });
      vent.points.geometry.attributes.position.needsUpdate=true;
      vent.points.visible=vent.enabled;
    }
    FX.lamps.forEach(item=>{
      const unstable=[4,8,12,16,19,20].includes(P.floor);
      const pulse=unstable?.72+.28*Math.max(0,Math.sin(t*7+item.phase)):0.92+.08*Math.sin(t*1.7+item.phase);
      item.light.intensity=item.base*pulse;
    });
    FX.puddles.forEach(p=>{
      p.mesh.material.opacity=p.base*(.92+.08*Math.sin(t*.7+p.phase));
    });
    if(FX.motes){
      const a=FX.motes.geometry.attributes.position.array;
      FX.moteData.forEach((p,i)=>{
        p.x+=p.vx*dt+Math.sin(t*.4+p.phase)*dt*.02;
        p.y+=p.vy*dt;p.z+=p.vz*dt;
        if(p.x>29)p.x=-29;if(p.x< -29)p.x=29;
        if(p.z>39)p.z=-39;if(p.z< -39)p.z=39;
        if(p.y>7.7)p.y=.35;if(p.y<.25)p.y=7.5;
        a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z;
      });
      FX.motes.geometry.attributes.position.needsUpdate=true;
    }
  }

  function spawnImpact(point,critical){
    if(!point||!W||!W.dyn||!W.fx||W.fx.length>150)return;
    const group=new THREE.Group();
    const tint=critical?0xffd47b:0x90e7f4;
    const material=new THREE.MeshBasicMaterial({
      color:tint,transparent:true,opacity:.9,
      blending:THREE.AdditiveBlending,depthWrite:false
    });
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.09,.018,5,14),material);
    ring.position.copy(point);ring.lookAt(camera.position);group.add(ring);
    const sparks=[];
    for(let i=0;i<4;i++){
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(.025,6,5),material);
      mesh.position.copy(point);group.add(mesh);
      const a=i*Math.PI/2+R(-.35,.35);
      sparks.push({mesh,vx:Math.cos(a)*R(1.1,2.6),vy:R(.35,1.8),vz:Math.sin(a)*R(1.1,2.6)});
    }
    W.dyn.add(group);
    W.fx.push({
      t:0,T:.22,m:group,slow:false,
      upd:f=>{
        const p=f.t/.22;
        ring.scale.setScalar(1+p*2.6);
        material.opacity=Math.max(0,.9*(1-p));
        sparks.forEach(s=>{
          s.mesh.position.x+=s.vx*G.gdt;s.mesh.position.y+=s.vy*G.gdt;
          s.mesh.position.z+=s.vz*G.gdt;s.vy-=2.8*G.gdt;
          s.mesh.scale.setScalar(Math.max(.02,1-p));
        });
      },
      end:()=>{
        group.traverse(o=>{if(o.geometry)o.geometry.dispose()});
        material.dispose();
      }
    });
  }

  function attachHitFeedback(target){
    if(!target||target.__pzImmersiveHit||typeof target.hurtBy!=='function')return;
    const previous=target.hurtBy;
    target.hurtBy=function(damage,point){
      const before=typeof this.hp==='number'?this.hp:null;
      const result=previous.apply(this,arguments);
      if(before!==null&&typeof this.hp==='number'&&this.hp<before){
        spawnImpact(point||this.pos,!!(this.mult>1));
      }
      return result;
    };
    target.__pzImmersiveHit=true;
  }

  function buildShipAmbience(){
    if(FX.audio||typeof AC==='undefined'||!AC||!NB)return;
    try{
      const filter=AC.createBiquadFilter();filter.type='lowpass';filter.frequency.value=155;
      const gain=AC.createGain();gain.gain.value=.0001;
      const source=AC.createBufferSource();source.buffer=NB;source.loop=true;
      const hum=AC.createOscillator();hum.type='sine';hum.frequency.value=47;
      const humGain=AC.createGain();humGain.gain.value=.22;
      source.connect(filter);filter.connect(gain);gain.connect(MG||AC.destination);
      hum.connect(humGain);humGain.connect(gain);
      source.start();hum.start();
      FX.audio={gain,hum,source,filter};
    }catch(e){FX.audio=null}
  }

  function updateShipAmbience(){
    if(typeof AC==='undefined'||!AC||AC.state!=='running')return;
    buildShipAmbience();
    if(!FX.audio)return;
    const active=G.state==='play';
    const boss=active&&W&&W.boss&&!W.boss.dead;
    const target=active?(boss?.026:.014):.0001;
    FX.audio.gain.gain.setTargetAtTime(target,AC.currentTime,.8);
    FX.audio.hum.frequency.setTargetAtTime(
      P.floor>=13?61:P.floor>=7?53:47,AC.currentTime,1.2
    );
  }

  const originalBuildFloor=buildFloor;
  buildFloor=function(n){
    disposeImmersion();
    originalBuildFloor.apply(this,arguments);
    try{buildImmersion(n)}catch(error){console.warn('[PZ immersion] Environment:',error)}
  };

  const originalSpawnEnemy=spawnEnemy;
  spawnEnemy=function(){
    const enemy=originalSpawnEnemy.apply(this,arguments);
    attachHitFeedback(enemy);
    return enemy;
  };

  const originalStartBoss=startBoss;
  startBoss=function(){
    const result=originalStartBoss.apply(this,arguments);
    attachHitFeedback(W&&W.boss);
    return result;
  };

  const originalUpdate=update;
  update=function(raw){
    originalUpdate.apply(this,arguments);
    try{
      updateImmersion(Math.min(raw||0,.05));
      updateShipAmbience();
    }catch(error){console.warn('[PZ immersion] Update:',error)}
  };

  const originalPlayerUpdate=updPlayer;
  updPlayer=function(dt){
    const airborne=!G.onG;
    const oldY=PL.y;
    const result=originalPlayerUpdate.apply(this,arguments);
    if(airborne&&G.onG&&oldY>.45&&performance.now()-FX.lastLanding>350){
      FX.lastLanding=performance.now();
      if(typeof burst==='function')burst(V(PL.x,.12,PL.z),0x9ab7c2,5,1.8,.07);
      G.shake=Math.max(G.shake||0,.055);
    }
    return result;
  };

  // A restrained breath sway while standing still; aiming and sprinting remain unchanged.
  const originalCameraUpdate=updCam;
  updCam=function(dt){
    const result=originalCameraUpdate.apply(this,arguments);
    if(G.state==='play'&&!G.aim&&!G.K.ShiftLeft&&G.still>.5&&PM&&PM.inn){
      const breathe=Math.sin((W.t||0)*1.25)*.006;
      PM.inn.position.y=-1+breathe;
    }
    return result;
  };

  window.PZImmersiveRealism={
    version:'1.0.0',
    get profile(){return profile()},
    get activeFloor(){return FX.lastFloor}
  };
  window.addEventListener('beforeunload',()=>{
    if(!FX.audio)return;
    try{FX.audio.source.stop();FX.audio.hum.stop()}catch(e){}
  });
  console.info('[PROJECT ZERO] Immersive realism layer loaded');
})();
