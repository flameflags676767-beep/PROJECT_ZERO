/* PROJECT ZERO — DEFINITIVE COMBAT PHYSICS
   Readable hit reactions, weapon switching, and directional damage feedback.
   This module changes presentation only; damage numbers and combat balance remain intact. */
(()=>{
  'use strict';
  if(window.__pzCombatPhysics)return;
  window.__pzCombatPhysics=true;

  const state={
    enemies:new Set(),bosses:new Set(),switchTime:0,switchDuration:.34,
    switchY:0,switchRoll:0,lastWeapon:null,damageUntil:0,
    damageAngle:0,damageNode:null
  };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  function ensureDamageIndicator(){
    if(state.damageNode)return;
    const hud=document.getElementById('hud');
    if(!hud)return;
    const node=document.createElement('div');
    node.id='pz-damage-direction';
    node.textContent='▲';
    node.style.cssText=[
      'position:absolute;left:50%;top:50%;width:34px;height:34px',
      'margin:-17px 0 0 -17px;display:flex;align-items:center;justify-content:center',
      'font:900 28px/1 Segoe UI,sans-serif;color:#ff526d',
      'text-shadow:0 0 8px #ff1e49,0 2px 7px #000',
      'pointer-events:none;opacity:0;z-index:4',
      'transition:opacity .12s'
    ].join(';');
    hud.appendChild(node);state.damageNode=node;
  }

  function showDamageDirection(source){
    if(!source||typeof source.x!=='number'||typeof source.z!=='number')return;
    const dx=source.x-PL.x,dz=source.z-PL.z;
    if(Math.hypot(dx,dz)<.01)return;
    // Zero degrees is straight ahead; positive angles point right.
    const relative=Math.atan2(dx,-dz)+G.yaw;
    state.damageAngle=Math.atan2(Math.sin(relative),Math.cos(relative));
    state.damageUntil=performance.now()+720;
    ensureDamageIndicator();
    if(!state.damageNode)return;
    state.damageNode.style.transform='rotate('+state.damageAngle+'rad) translateY(-94px)';
    state.damageNode.style.opacity='1';
  }

  function attachEnemyReaction(enemy){
    if(!enemy||enemy.__pzCombatReaction||!enemy.mesh||typeof enemy.hurtBy!=='function')return;
    const data={
      scale:enemy.mesh.scale.clone(),
      rotationZ:enemy.mesh.rotation.z,
      pulse:0,
      direction:0
    };
    const original=enemy.hurtBy;
    enemy.hurtBy=function(damage,point){
      const before=this.hp;
      const result=original.apply(this,arguments);
      if(!this.dead&&typeof before==='number'&&this.hp<before){
        data.pulse=Math.min(1,data.pulse+.72);
        if(point&&typeof point.x==='number'){
          data.direction=point.x<this.pos.x?1:-1;
        }
      }
      return result;
    };
    enemy.__pzCombatReaction=data;
    state.enemies.add(enemy);
  }

  function attachBossReaction(boss){
    if(!boss||boss.__pzCombatReaction||typeof boss.hurtBy!=='function')return;
    const light=new THREE.PointLight(0xff8b79,0,Math.max(7,boss.r*4),2);
    light.position.set(0,boss.cy||2,0);
    boss.m.add(light);
    const data={pulse:0,light,rotationZ:boss.m.rotation.z};
    const original=boss.hurtBy;
    boss.hurtBy=function(damage,point){
      const before=this.hp;
      const result=original.apply(this,arguments);
      if(!this.dead&&typeof before==='number'&&this.hp<before)data.pulse=Math.min(1,data.pulse+.55);
      return result;
    };
    boss.__pzCombatReaction=data;
    state.bosses.add(boss);
  }

  // Damage feedback is shown only when the hit actually reduced player health.
  const originalHurt=hurt;
  hurt=function(damage,source,dot){
    const hpBefore=P.hp;
    const result=originalHurt.apply(this,arguments);
    if(P.hp<hpBefore){
      showDamageDirection(source);
      G.shake=Math.max(G.shake||0,.16);
    }
    return result;
  };

  const originalSpawn=spawnEnemy;
  spawnEnemy=function(){
    const enemy=originalSpawn.apply(this,arguments);
    attachEnemyReaction(enemy);
    return enemy;
  };

  const originalBossStart=startBoss;
  startBoss=function(){
    const result=originalBossStart.apply(this,arguments);
    attachBossReaction(W&&W.boss);
    return result;
  };

  const originalEquip=equip;
  equip=function(id){
    const previous=P.cur;
    const result=originalEquip.apply(this,arguments);
    if(P.cur!==previous)state.switchTime=state.switchDuration;
    return result;
  };

  // Keep first-person weapon switch offsets reversible so they never accumulate.
  const originalPlayerUpdate=updPlayer;
  let switchAppliedY=0,switchAppliedRoll=0;
  updPlayer=function(dt){
    if(PM&&PM.slot){
      PM.slot.position.y-=switchAppliedY;
      PM.slot.rotation.z-=switchAppliedRoll;
    }
    switchAppliedY=0;switchAppliedRoll=0;
    const result=originalPlayerUpdate.apply(this,arguments);
    if(PM&&PM.slot&&state.switchTime>0&&G.reloadT<=0){
      state.switchTime=Math.max(0,state.switchTime-dt);
      const p=1-state.switchTime/state.switchDuration;
      const envelope=Math.sin(p*Math.PI);
      switchAppliedY=-.20*envelope;
      switchAppliedRoll=(P.cur==='SNIPER'?.08:.045)*envelope;
      PM.slot.position.y+=switchAppliedY;
      PM.slot.rotation.z+=switchAppliedRoll;
    }
    return result;
  };

  const originalUpdate=update;
  update=function(raw){
    const result=originalUpdate.apply(this,arguments);
    const dt=Math.min(Math.max(raw||0,0),.05);

    state.enemies.forEach(enemy=>{
      const data=enemy.__pzCombatReaction;
      if(!data||enemy.dead||!enemy.mesh){state.enemies.delete(enemy);return}
      data.pulse=Math.max(0,data.pulse-dt*4.2);
      const kick=Math.sin(data.pulse*Math.PI)*.085;
      enemy.mesh.scale.copy(data.scale).multiplyScalar(1+kick*.55);
      enemy.mesh.rotation.z=data.rotationZ+data.direction*kick;
    });

    state.bosses.forEach(boss=>{
      const data=boss.__pzCombatReaction;
      if(!data||boss.dead){state.bosses.delete(boss);return}
      data.pulse=Math.max(0,data.pulse-dt*3.2);
      data.light.intensity=2.6*data.pulse;
      boss.m.rotation.z=data.rotationZ+Math.sin(data.pulse*Math.PI)*.025;
    });

    if(state.damageNode){
      if(G.state!=='play'||performance.now()>state.damageUntil){
        state.damageNode.style.opacity='0';
      }
    }
    return result;
  };

  window.PZCombatPhysics={
    version:'1.0.0',
    get reactingEnemies(){return state.enemies.size},
    get reactingBosses(){return state.bosses.size}
  };
  console.info('[PROJECT ZERO] Definitive combat physics online');
})();
