/* PROJECT ZERO — DEFINITIVE EDITION / COMBAT PRESENTATION
   Weapon muzzle flash, ejected casings, responsive ammo telemetry and cleanup.
   This is a presentation-only layer; hit logic, ammo economy and balancing are unchanged. */
(()=>{
  'use strict';
  if(window.__pzDefinitiveEdition)return;
  window.__pzDefinitiveEdition=true;

  const FX={
    world:null,casings:[],flashes:[],ammoRoot:null,ammoFill:null,ammoText:null,
    casingMaterial:new THREE.MeshStandardMaterial({
      color:0xb58a45,metalness:.88,roughness:.24
    })
  };
  const quality=()=>window.PZGraphics&&window.PZGraphics.profile==='PERFORMANCE'?.5:1;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  function ensureAmmoTelemetry(){
    if(FX.ammoRoot)return;
    const wp=document.getElementById('wp');
    if(!wp)return;
    const root=document.createElement('div');
    root.id='pz-ammo-telemetry';
    root.style.cssText=[
      'width:190px;margin-top:7px;padding:7px 9px',
      'border:1px solid rgba(119,200,225,.28)',
      'background:rgba(1,10,18,.82);backdrop-filter:blur(5px)',
      'text-align:left;font:800 9px/1.4 Segoe UI,Malgun Gothic,sans-serif',
      'letter-spacing:1.5px;color:#9ac6d7;opacity:.9'
    ].join(';');
    const label=document.createElement('div');
    label.style.cssText='display:flex;justify-content:space-between;gap:8px';
    const title=document.createElement('span');
    title.textContent='MAGAZINE STATUS';
    const status=document.createElement('span');
    status.textContent='READY';
    label.append(title,status);
    const track=document.createElement('div');
    track.style.cssText='height:3px;margin-top:6px;background:#ffffff20;overflow:hidden';
    const fill=document.createElement('div');
    fill.style.cssText='height:100%;width:100%;background:#63d9ea;transition:width .12s,background .12s';
    track.appendChild(fill);
    root.append(label,track);
    wp.appendChild(root);
    FX.ammoRoot=root;FX.ammoText=status;FX.ammoFill=fill;
  }

  function updateAmmoTelemetry(){
    ensureAmmoTelemetry();
    if(!FX.ammoRoot||!G||G.state!=='play') {
      if(FX.ammoRoot)FX.ammoRoot.style.display='none';
      return;
    }
    FX.ammoRoot.style.display='block';
    const definition=WD[P.cur],weapon=P.w[P.cur];
    if(!definition||!definition.gun||!weapon){
      FX.ammoText.textContent='MELEE CONFIG';
      FX.ammoFill.style.width='100%';
      FX.ammoFill.style.background='#56d7cc';
      return;
    }
    const ratio=cl(weapon.mag/Math.max(1,definition.mag),0,1);
    FX.ammoFill.style.width=(ratio*100)+'%';
    FX.ammoFill.style.background=ratio<=.2?'#ff4d69':ratio<=.45?'#ffbf63':'#63d9ea';
    if(G.reloadT>0)FX.ammoText.textContent='RELOADING';
    else if(weapon.mag===0)FX.ammoText.textContent='EMPTY · [R] RELOAD';
    else if(ratio<=.2)FX.ammoText.textContent='LOW AMMO';
    else FX.ammoText.textContent='READY';
    FX.ammoText.style.color=ratio<=.2?'#ff788b':'#9ac6d7';
  }

  function removeCasing(item){
    if(item.mesh.parent)item.mesh.parent.remove(item.mesh);
    if(item.mesh.geometry)item.mesh.geometry.dispose();
  }
  function removeFlash(item){
    if(item.group.parent)item.group.parent.remove(item.group);
    item.group.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material&&object.material!==FX.casingMaterial)object.material.dispose();
    });
  }
  function clearEffects(){
    FX.casings.forEach(removeCasing);FX.casings.length=0;
    FX.flashes.forEach(removeFlash);FX.flashes.length=0;
  }
  function attachWorld(){
    if(FX.world===W)return;
    clearEffects();
    FX.world=W;
  }

  function spawnMuzzleFlash(definition){
    if(!W||!W.dyn||!definition)return;
    const origin=muzzle();
    const group=new THREE.Group();
    group.position.copy(origin);
    group.rotation.y=G.yaw;
    const flashMaterial=new THREE.MeshBasicMaterial({
      color:definition.col||0xffb65d,transparent:true,opacity:.9,
      blending:THREE.AdditiveBlending,depthWrite:false
    });
    const core=new THREE.Mesh(new THREE.SphereGeometry(.095,8,6),flashMaterial);
    core.scale.set(.75,.75,1.65);
    group.add(core);
    const halo=new THREE.Mesh(
      new THREE.TorusGeometry(.12,.018,5,14),
      new THREE.MeshBasicMaterial({
        color:definition.col||0xffb65d,transparent:true,opacity:.78,
        blending:THREE.AdditiveBlending,depthWrite:false
      })
    );
    halo.position.z=.08;group.add(halo);
    const light=new THREE.PointLight(definition.col||0xffb65d,2.1,6,2);
    light.position.z=.15;group.add(light);
    W.dyn.add(group);
    FX.flashes.push({group,core,halo,light,life:0,duration:.075});
  }

  function spawnCasing(){
    if(!W||!W.dyn)return;
    const right=V(Math.cos(G.yaw),0,-Math.sin(G.yaw));
    const forward=V(-Math.sin(G.yaw),0,-Math.cos(G.yaw));
    const mesh=new THREE.Mesh(
      new THREE.CylinderGeometry(.022,.026,.092,8),
      FX.casingMaterial
    );
    mesh.position.set(PL.x,PL.y+1.38,PL.z);
    mesh.position.addScaledVector(right,.39);
    mesh.position.addScaledVector(forward,.19);
    mesh.rotation.set(R(-1,1),R(0,6.28),Math.PI*.5+R(-.3,.3));
    mesh.castShadow=false;mesh.receiveShadow=false;
    W.dyn.add(mesh);
    FX.casings.push({
      mesh,life:0,v: right.clone().multiplyScalar(R(1.15,2.15))
        .add(forward.clone().multiplyScalar(R(-.15,.55)))
        .add(V(0,R(1.1,2.25),0)),
      spin:V(R(-13,13),R(-13,13),R(-13,13))
    });
    const maximum=Math.round(12*quality());
    while(FX.casings.length>maximum)removeCasing(FX.casings.shift());
  }

  const originalFire=fire;
  fire=function(){
    const id=P.cur,definition=WD[id],ammoBefore=P.w[id]&&P.w[id].mag;
    const result=originalFire.apply(this,arguments);
    if(definition&&definition.gun&&P.w[id]&&P.w[id].mag<ammoBefore){
      spawnMuzzleFlash(definition);
      if(['AK','HELL','SNIPER'].includes(id))spawnCasing();
    }
    return result;
  };

  function updateEffects(dt){
    const step=Math.min(Math.max(dt||0,0),.05);
    for(let i=FX.flashes.length-1;i>=0;i--){
      const item=FX.flashes[i];item.life+=step;
      const ratio=cl(item.life/item.duration,0,1);
      item.core.scale.set(.75*(1-ratio),.75*(1-ratio),1.65*(1-ratio));
      item.light.intensity=2.1*(1-ratio);
      item.halo.scale.setScalar(1+ratio*2);
      item.halo.rotation.z+=step*8;
      item.halo.material.opacity=.78*(1-ratio);
      if(ratio>=1){removeFlash(item);FX.flashes.splice(i,1)}
    }
    for(let i=FX.casings.length-1;i>=0;i--){
      const item=FX.casings[i],mesh=item.mesh;
      item.life+=step;
      item.v.y-=9.8*step;
      mesh.position.addScaledVector(item.v,step);
      mesh.rotation.x+=item.spin.x*step;
      mesh.rotation.y+=item.spin.y*step;
      mesh.rotation.z+=item.spin.z*step;
      if(mesh.position.y<.045){
        mesh.position.y=.045;
        if(Math.abs(item.v.y)>.35)item.v.y*=-.24;
        else item.v.y=0;
        item.v.x*=Math.pow(.35,step);
        item.v.z*=Math.pow(.35,step);
        item.spin.multiplyScalar(.9);
      }
      if(item.life>2.8||item.v.length()<.08&&item.life>.9){
        removeCasing(item);FX.casings.splice(i,1);
      }
    }
  }

  const originalBuildFloor=buildFloor;
  buildFloor=function(){
    clearEffects();
    const result=originalBuildFloor.apply(this,arguments);
    FX.world=W;
    return result;
  };

  const originalUpdate=update;
  update=function(raw){
    const result=originalUpdate.apply(this,arguments);
    if(FX.world!==W)attachWorld();
    updateEffects(raw);
    updateAmmoTelemetry();
    return result;
  };

  window.PZDefinitiveEdition={
    version:'1.0.0',
    get casingsOnGround(){return FX.casings.length},
    get activeMuzzleFlashes(){return FX.flashes.length}
  };
  console.info('[PROJECT ZERO] DEFINITIVE EDITION combat presentation online');
})();
