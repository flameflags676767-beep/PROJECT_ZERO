/* PROJECT ZERO — IMMERSIVE WEAPON HANDLING & SPATIAL CUES
   Procedural first-person weapon response, floor-aware footsteps,
   camera inertia and directional proximity feedback. */
(()=>{
  'use strict';
  if(window.__pzImmersiveControls)return;
  window.__pzImmersiveControls=true;

  const state={
    recoil:0,stepDistance:0,bobPhase:0,previousPosition:null,
    lastThreatSound:0,lastThreatId:'',threatRoot:null,threatMarker:null,
    threatLabel:null,threatVisible:false
  };
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

  function createThreatIndicator(){
    if(state.threatRoot)return;
    const hud=document.getElementById('hud');
    if(!hud)return;
    const root=document.createElement('div');
    root.id='pz-directional-threat';
    root.style.cssText=[
      'position:absolute;left:50%;top:calc(50% - 76px);width:250px;height:30px',
      'transform:translateX(-50%);pointer-events:none;opacity:0;transition:opacity .16s',
      'z-index:2;font:800 10px/1.2 Segoe UI,Malgun Gothic,sans-serif',
      'letter-spacing:2px;text-shadow:0 2px 6px #000'
    ].join(';');
    const marker=document.createElement('div');
    marker.style.cssText=[
      'position:absolute;top:0;left:50%;transform:translateX(-50%)',
      'padding:5px 9px;border:1px solid #ff596f99',
      'background:#10080dd9;color:#ff8495;white-space:nowrap',
      'box-shadow:0 0 14px #ff334433'
    ].join(';');
    const label=document.createElement('span');
    marker.appendChild(label);
    root.appendChild(marker);
    hud.appendChild(root);
    state.threatRoot=root;state.threatMarker=marker;state.threatLabel=label;
  }

  function nearestThreat(){
    if(!W)return null;
    let best=null,bestDistance=Infinity;
    const entities=(W.enemies||[]).filter(e=>e&&!e.dead);
    if(W.boss&&!W.boss.dead&&W.boss.intro<=0)entities.push(W.boss);
    for(const entity of entities){
      if(!entity.pos)continue;
      const distance=Math.hypot(entity.pos.x-PL.x,entity.pos.z-PL.z);
      const limit=entity===W.boss?32:18;
      if(distance<limit&&distance<bestDistance){best=entity;bestDistance=distance}
    }
    return best?{entity:best,distance:bestDistance}:null;
  }

  function updateThreatIndicator(){
    createThreatIndicator();
    if(!state.threatRoot)return;
    const found=nearestThreat();
    if(!found){state.threatRoot.style.opacity='0';state.threatVisible=false;return;}
    const dx=found.entity.pos.x-PL.x,dz=found.entity.pos.z-PL.z;
    // Zero degrees is straight ahead; positive angles point to the player's right.
    const angle=Math.atan2(dx,-dz)+G.yaw;
    const wrapped=Math.atan2(Math.sin(angle),Math.cos(angle));
    const horizontal=cl(Math.sin(wrapped)*94,-94,94);
    const behind=Math.cos(wrapped)<0;
    const direction=horizontal<-10?'◀':horizontal>10?'▶':'◆';
    const name=found.entity.name||found.entity.t||'HOSTILE';
    state.threatLabel.textContent=direction+'  '+(behind?'BEHIND · ':'CONTACT · ')+
      name+'  '+found.distance.toFixed(1)+'m';
    state.threatMarker.style.left='calc(50% + '+horizontal+'px)';
    state.threatMarker.style.borderColor=found.distance<7?'#ff405c':'#ff596f99';
    state.threatMarker.style.color=found.distance<7?'#ff435f':'#ff9aa8';
    state.threatRoot.style.opacity='1';
    state.threatVisible=true;
    playDirectionalCue(wrapped,found.distance);
  }

  function playDirectionalCue(relativeAngle,distance){
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!MG)return;
    const now=performance.now();
    const id=nearestThreat()?.entity;
    const token=id?(id.id||id.name||id.t||'enemy'):'';
    if(now-state.lastThreatSound<1900||
      (token===state.lastThreatId&&now-state.lastThreatSound<2500))return;
    state.lastThreatSound=now;state.lastThreatId=token;
    try{
      const osc=AC.createOscillator(),filter=AC.createBiquadFilter();
      const pan=AC.createStereoPanner(),gain=AC.createGain(),time=AC.currentTime;
      const proximity=1-clamp(distance/18,0,1);
      osc.type='sine';osc.frequency.setValueAtTime(112+proximity*58,time);
      osc.frequency.exponentialRampToValueAtTime(72+proximity*35,time+.16);
      filter.type='lowpass';filter.frequency.value=420;
      pan.pan.setValueAtTime(clamp(Math.sin(relativeAngle),-1,1),time);
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.007+proximity*.009,time+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,time+.2);
      osc.connect(filter);filter.connect(pan);pan.connect(gain);gain.connect(MG);
      osc.start(time);osc.stop(time+.22);
      osc.onended=()=>{osc.disconnect();filter.disconnect();pan.disconnect();gain.disconnect()};
    }catch(error){/* Audio is optional; visual cues continue without it. */}
  }

  function playFootstep(sprinting){
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!MG||!NB)return;
    const floor=P.floor||1;
    const surface=floor<=4?'metal':floor<=8?'bio':floor<=12?'grit':'wet-metal';
    const settings={
      metal:{filter:1900,frequency:78,gain:.014},
      bio:{filter:720,frequency:48,gain:.012},
      grit:{filter:1100,frequency:92,gain:.013},
      'wet-metal':{filter:1350,frequency:62,gain:.012}
    }[surface];
    const now=AC.currentTime;
    try{
      const source=AC.createBufferSource(),filter=AC.createBiquadFilter();
      const gain=AC.createGain(),pan=AC.createStereoPanner();
      source.buffer=NB;source.playbackRate.value=sprinting?.82:1;
      filter.type='lowpass';filter.frequency.value=settings.filter;
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(settings.gain*(sprinting?1.25:1),now+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.085);
      pan.pan.value=0;
      source.connect(filter);filter.connect(pan);pan.connect(gain);gain.connect(MG);
      const maxOffset=Math.max(0,NB.duration-.1);
      source.start(now,Math.random()*maxOffset,.09);
      source.onended=()=>{source.disconnect();filter.disconnect();pan.disconnect();gain.disconnect()};

      const thud=AC.createOscillator(),thudGain=AC.createGain();
      thud.type='sine';thud.frequency.setValueAtTime(settings.frequency,now);
      thud.frequency.exponentialRampToValueAtTime(Math.max(24,settings.frequency*.55),now+.07);
      thudGain.gain.setValueAtTime(.0001,now);
      thudGain.gain.exponentialRampToValueAtTime(settings.gain*(sprinting?.8:.65),now+.006);
      thudGain.gain.exponentialRampToValueAtTime(.0001,now+.075);
      thud.connect(thudGain);thudGain.connect(MG);
      thud.start(now);thud.stop(now+.08);
      thud.onended=()=>{thud.disconnect();thudGain.disconnect()};
    }catch(error){/* Avoid interrupting gameplay if an audio device is unavailable. */}
  }

  function detectSteps(before,after,dt){
    if(!before||!after||!G.onG||PL.y>.06||G.dodgeT>0)return;
    // Footstep cadence follows horizontal travel only; vertical jumps/landings
    // must not create false extra steps.
    const moved=Math.hypot(after.x-before.x,after.z-before.z);
    if(moved<.0005)return;
    state.stepDistance+=moved;
    const sprint=!!G.K.ShiftLeft&&!G.aim&&!!G.K.KeyW;
    const threshold=sprint?.88:1.24;
    if(state.stepDistance>=threshold){
      state.stepDistance%=threshold;
      playFootstep(sprint);
    }
  }

  const appliedSlot={z:0,y:0,rx:0,ry:0,rz:0};
  const appliedArms={lx:0,lz:0,rx:0,rz:0};

  function restoreWeaponOffsets(){
    if(!PM||!PM.slot)return;
    PM.slot.position.z-=appliedSlot.z;
    PM.slot.position.y-=appliedSlot.y;
    PM.slot.rotation.x-=appliedSlot.rx;
    PM.slot.rotation.y-=appliedSlot.ry;
    PM.slot.rotation.z-=appliedSlot.rz;
    appliedSlot.z=appliedSlot.y=appliedSlot.rx=appliedSlot.ry=appliedSlot.rz=0;
  }

  function restoreArmOffsets(){
    if(!PM||!PM.armL||!PM.armR)return;
    PM.armL.rotation.x-=appliedArms.lx;
    PM.armL.rotation.z-=appliedArms.lz;
    PM.armR.rotation.x-=appliedArms.rx;
    PM.armR.rotation.z-=appliedArms.rz;
    appliedArms.lx=appliedArms.lz=appliedArms.rx=appliedArms.rz=0;
  }

  const originalPlayerUpdate=updPlayer;
  updPlayer=function(dt){
    restoreWeaponOffsets();
    const before=PL.clone();
    const selected=P.cur;
    const weapon=WD[selected];
    const ammoBefore=weapon&&weapon.gun&&P.w[selected]?P.w[selected].mag:null;
    const result=originalPlayerUpdate.apply(this,arguments);
    const ammoAfter=weapon&&weapon.gun&&P.w[selected]?P.w[selected].mag:null;

    if(ammoBefore!==null&&ammoAfter!==null&&ammoAfter<ammoBefore){
      const strength=weapon.rec||.02;
      state.recoil=cl(state.recoil+Math.max(.045,strength*2.6),0,.24);
    }

    state.recoil=Math.max(0,state.recoil-Math.max(0,dt)*1.45);
    if(PM&&PM.slot){
      appliedSlot.z=-state.recoil*.42;
      appliedSlot.rx=-state.recoil*.34;
      if(G.reloadT>0&&weapon&&weapon.gun){
        const progress=cl(1-G.reloadT/Math.max(.01,weapon.rel),0,1);
        const envelope=Math.sin(progress*Math.PI);
        appliedSlot.y=envelope*.045;
        appliedSlot.ry=envelope*.055;
        appliedSlot.rz=Math.sin(progress*Math.PI*2)*.025;
      }
      PM.slot.position.z+=appliedSlot.z;
      PM.slot.position.y+=appliedSlot.y;
      PM.slot.rotation.x+=appliedSlot.rx;
      PM.slot.rotation.y+=appliedSlot.ry;
      PM.slot.rotation.z+=appliedSlot.rz;
    }

    detectSteps(before,PL.clone(),dt);
    return result;
  };

  const originalUpdate=update;
  update=function(raw){
    restoreArmOffsets();
    const result=originalUpdate.apply(this,arguments);
    if(G.state!=='play'){
      restoreArmOffsets();
      if(state.threatRoot)state.threatRoot.style.opacity='0';
      return result;
    }

    const dt=Math.min(Math.max(raw||0,0),.05);
    const moving=!!(G.K.KeyW||G.K.KeyA||G.K.KeyS||G.K.KeyD);
    const sprinting=moving&&!!G.K.ShiftLeft&&!G.aim;
    const phase=(W.t||0)*(sprinting?13:moving?8:1.5);
    state.bobPhase+=(phase-state.bobPhase)*Math.min(1,dt*7);

    // updCam solves a fresh camera position every frame, so these small offsets
    // are applied once after that solve and cannot accumulate.
    if(camera&&moving){
      const intensity=G.aim?.35:1;
      camera.position.y+=Math.abs(Math.sin(state.bobPhase))*(sprinting?.025:.012)*intensity;
      camera.position.x+=Math.sin(state.bobPhase*.5)*.012*intensity;
      if(G.K.KeyA||G.K.KeyD){
        const roll=(G.K.KeyA?-.003:G.K.KeyD?.003:0)*intensity;
        camera.rotation.z+=roll;
      }
    }

    if(PM&&PM.armL&&PM.armR&&G.reloadT>0&&WD[P.cur]&&WD[P.cur].gun){
      const progress=cl(1-G.reloadT/Math.max(.01,WD[P.cur].rel),0,1);
      const beat=Math.sin(progress*Math.PI);
      appliedArms.lx=-beat*.22;
      appliedArms.lz=-beat*.12;
      appliedArms.rx=-beat*.06;
      PM.armL.rotation.x+=appliedArms.lx;
      PM.armL.rotation.z+=appliedArms.lz;
      PM.armR.rotation.x+=appliedArms.rx;
    }

    updateThreatIndicator();
    return result;
  };

  window.PZImmersiveControls={
    version:'1.0.0',
    get threatVisible(){return state.threatVisible}
  };
  console.info('[PROJECT ZERO] Immersive weapon handling and spatial cues online');
})();
