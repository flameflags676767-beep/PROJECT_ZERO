/* PROJECT ZERO — SHIP SYSTEMS / EMERGENCY RELAY
   A reusable, per-sector utility station with animated diagnostics and interaction. */
(()=>{
  'use strict';
  if(window.__pzShipSystems)return;
  window.__pzShipSystems=true;

  const state={phase:0,lastHint:0};
  const metal=new THREE.MeshStandardMaterial({color:0x253540,metalness:.86,roughness:.31});
  const edge=new THREE.MeshStandardMaterial({color:0x83959f,metalness:.9,roughness:.24});
  const dark=new THREE.MeshStandardMaterial({color:0x080e14,metalness:.48,roughness:.52});
  const activeScreen=new THREE.MeshStandardMaterial({
    color:0x44d9e9,emissive:0x1a99ad,emissiveIntensity:1.3,
    metalness:.32,roughness:.22
  });
  const usedScreen=new THREE.MeshStandardMaterial({
    color:0x42515a,emissive:0x1a252a,emissiveIntensity:.22,
    metalness:.38,roughness:.48
  });

  function makeLabelTexture(title,subtitle){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d');
    const gradient=ctx.createLinearGradient(0,0,512,256);
    gradient.addColorStop(0,'#061521');gradient.addColorStop(1,'#132b38');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);
    ctx.strokeStyle='#63dced';ctx.lineWidth=5;ctx.strokeRect(8,8,496,240);
    ctx.fillStyle='#a6eff7';ctx.font='bold 34px Segoe UI, sans-serif';
    ctx.fillText(title,28,78);
    ctx.fillStyle='#e9f9ff';ctx.font='bold 21px Segoe UI, sans-serif';
    ctx.fillText(subtitle,28,128);
    ctx.fillStyle='#4be0a8';ctx.fillRect(28,162,456,8);
    ctx.fillStyle='#507b8b';ctx.font='bold 15px Segoe UI, sans-serif';
    ctx.fillText('PZ-2197  /  AUXILIARY SYSTEMS',28,212);
    const texture=new THREE.CanvasTexture(canvas);
    if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  }

  function findPosition(){
    const candidates=[[-18,31],[18,31],[-23,24],[23,24],[0,27]];
    for(const [x,z] of candidates){
      const blocked=(W.obs||[]).some(o=>{
        const px=cl(x,o.x0,o.x1),pz=cl(z,o.z0,o.z1);
        return Math.hypot(x-px,z-pz)<2.1;
      });
      if(!blocked&&(!W.shop||Math.hypot(x-10,z-34)>5)&&
        (!W.log||Math.hypot(x-W.log.x,z-W.log.z)>4))return{x,z};
    }
    return{x:-18,z:30};
  }

  function createRelay(){
    if(!W||!W.group)return;
    const position=findPosition();
    const root=new THREE.Group();
    root.name='PZ_EMERGENCY_RELAY';
    root.position.set(position.x,0,position.z);
    W.group.add(root);

    const base=new THREE.Mesh(new THREE.BoxGeometry(1.55,.22,1.15),metal);
    base.position.y=.12;base.castShadow=true;base.receiveShadow=true;root.add(base);
    const pedestal=new THREE.Mesh(new THREE.BoxGeometry(1.05,.95,.72),dark);
    pedestal.position.set(0,.68,0);pedestal.castShadow=true;root.add(pedestal);
    const front=new THREE.Mesh(new THREE.BoxGeometry(.98,.72,.07),edge);
    front.position.set(0,1.02,.38);root.add(front);
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(.82,.56),activeScreen);
    screen.position.set(0,1.05,.423);root.add(screen);

    const label=new THREE.Mesh(
      new THREE.PlaneGeometry(1.38,.53),
      new THREE.MeshBasicMaterial({
        map:makeLabelTexture('EMERGENCY RELAY','LIFE SUPPORT / POWER GRID'),
        transparent:false
      })
    );
    label.position.set(0,1.88,0);label.rotation.x=-.23;root.add(label);

    const ring=new THREE.Mesh(
      new THREE.TorusGeometry(.61,.035,8,36),
      new THREE.MeshBasicMaterial({color:0x42e5ea,transparent:true,opacity:.9})
    );
    ring.position.set(0,.28,0);ring.rotation.x=Math.PI/2;root.add(ring);

    const indicator=new THREE.Mesh(
      new THREE.SphereGeometry(.07,12,10),
      new THREE.MeshBasicMaterial({color:0x52ffbd})
    );
    indicator.position.set(.39,1.42,.44);root.add(indicator);

    const light=new THREE.PointLight(0x3ed6ed,.75,8,2);
    light.position.set(0,1.4,.7);root.add(light);
    const sideBars=[];
    for(let i=0;i<3;i++){
      const bar=new THREE.Mesh(new THREE.BoxGeometry(.09,.18,.035),activeScreen);
      bar.position.set(-.3+i*.3,.62,.395);root.add(bar);sideBars.push(bar);
    }
    W.pzRelay={
      root,screen,ring,indicator,light,sideBars,
      x:position.x,z:position.z,used:false,phase:R(0,6.28),texture:label.material.map
    };
  }

  function setUsed(relay){
    relay.used=true;
    const hpGain=Math.min(24,Math.max(0,P.maxHp-P.hp));
    const energyGain=Math.min(35,Math.max(0,P.maxEn-P.en));
    P.hp=Math.min(P.maxHp,P.hp+hpGain);
    P.en=Math.min(P.maxEn,P.en+energyGain);
    if(hpGain===0&&energyGain===0)P.credits+=35;
    relay.screen.material=usedScreen;
    relay.indicator.material.color.set(0x67747c);
    relay.light.color.set(0x64727b);
    relay.light.intensity=.16;
    relay.sideBars.forEach(bar=>bar.material=usedScreen);
    const reward=hpGain||energyGain
      ? 'HP +'+hpGain+' · EN +'+energyGain
      : '보급 크레딧 +35';
    banner('RELAY ACTIVATED',reward+' · 생명유지 장치 안정화',2.6);
    sfx('pick');
    burst(V(relay.x,1.05,relay.z),0x62e9d8,16,3,.09);
    relay.root.rotation.y+=Math.PI*.04;
    save();
  }

  const previousInteract=interact;
  interact=function(){
    const relay=W&&W.pzRelay;
    if(relay&&!relay.used&&G.state==='play'&&
      Math.hypot(PL.x-relay.x,PL.z-relay.z)<3.1){
      setUsed(relay);return;
    }
    return previousInteract.apply(this,arguments);
  };

  function disposeRelay(){
    const relay=W&&W.pzRelay;
    if(!relay||!relay.root)return;
    relay.root.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){
        const materials=Array.isArray(object.material)?object.material:[object.material];
        materials.forEach(material=>{
          if(material.map)material.map.dispose();
          material.dispose();
        });
      }
    });
    if(relay.root.parent)relay.root.parent.remove(relay.root);
    W.pzRelay=null;
  }

  const previousBuild=buildFloor;
  buildFloor=function(){
    disposeRelay();
    const result=previousBuild.apply(this,arguments);
    try{createRelay()}catch(error){console.warn('[PZ relay] Build:',error)}
    return result;
  };

  const previousUpdate=update;
  update=function(raw){
    const result=previousUpdate.apply(this,arguments);
    const relay=W&&W.pzRelay;
    if(!relay||!relay.root||!W.group||relay.root.parent!==W.group)return result;

    const dt=Math.min(Math.max(raw||0,0),.05);
    const t=(W.t||0)+relay.phase;
    relay.ring.rotation.z+=dt*(relay.used?.35:1.15);
    relay.ring.material.opacity=relay.used?.16:.62+.25*Math.sin(t*2.4);
    if(!relay.used){
      relay.light.intensity=.62+.18*Math.sin(t*2.1);
      relay.indicator.scale.setScalar(.9+.15*Math.sin(t*4));
      relay.sideBars.forEach((bar,i)=>{
        bar.material.emissiveIntensity=.75+.55*Math.max(0,Math.sin(t*2+i*.9));
      });
      const distance=Math.hypot(PL.x-relay.x,PL.z-relay.z);
      if(distance<3.1&&G.state==='play'&&!relay.used){
        const hint=$('hint');
        if(hint&&!hint.textContent)hint.textContent='[F] EMERGENCY RELAY — 보조 전력 및 생명유지 장치 가동';
      }
    }
    return result;
  };

  window.PZShipSystems={version:'1.0.0',get active(){return !!(W&&W.pzRelay&&!W.pzRelay.used)}};
  console.info('[PROJECT ZERO] Emergency ship relay online');
})();
