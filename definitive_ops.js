/* PROJECT ZERO — DEFINITIVE OPERATIONS LAYER
   Versioned save backup/recovery + live mission telemetry.
   Keeps the existing primary save key and game progression model intact. */
(()=>{
  'use strict';
  if(window.__pzDefinitiveOps)return;
  window.__pzDefinitiveOps=true;

  const BACKUP_KEY=SK+'_backup_v2';
  const SAVE_INTERVAL=24;
  const state={
    saveClock:0,lastHud:0,lastSavedAt:0,saveState:'READY',
    hud:null,progress:null,objective:null,logs:null,bosses:null,saveLabel:null,
    recovered:false
  };

  function safeText(value){
    return String(value==null?'':value).replace(/[&<>"']/g,char=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[char]));
  }

  function normalizeSave(saved){
    if(!saved||typeof saved!=='object'||Array.isArray(saved))return false;
    const defaults=newP();
    const next=Object.assign(defaults,saved);
    next.w=Object.assign(defaults.w,saved.w&&typeof saved.w==='object'?saved.w:{});
    for(const id of Object.keys(defaults.w)){
      next.w[id]=Object.assign(defaults.w[id],next.w[id]||{});
    }
    next.perks=Object.assign({},saved.perks||{});
    next.perkSeen=Array.isArray(saved.perkSeen)?saved.perkSeen:[];
    next.logs=Array.isArray(saved.logs)?saved.logs:[];
    next.bosses=Array.isArray(saved.bosses)?saved.bosses:[];
    next.endings=Array.isArray(saved.endings)?saved.endings:[];
    next.floor=cl(Number(next.floor)||1,1,20);
    next.maxHp=Math.max(1,Number(next.maxHp)||200);
    next.maxEn=Math.max(1,Number(next.maxEn)||100);
    next.hp=cl(Number(next.hp)||0,0,next.maxHp);
    next.en=cl(Number(next.en)||0,0,next.maxEn);
    next.credits=Math.max(0,Number(next.credits)||0);
    next.kills=Math.max(0,Number(next.kills)||0);
    next.time=Math.max(0,Number(next.time)||0);
    P=next;
    return true;
  }

  function backupEnvelope(raw){
    return JSON.stringify({
      version:2,
      savedAt:Date.now(),
      payload:raw
    });
  }

  function setSaveState(status){
    state.saveState=status;
    state.lastSavedAt=Date.now();
    renderSaveState();
  }

  function persistNow(){
    let raw;
    try{raw=JSON.stringify(P)}catch(error){
      setSaveState('SAVE ERROR');return false;
    }
    let primaryOK=false,backupOK=false;
    try{localStorage.setItem(SK,raw);primaryOK=true}catch(error){}
    try{localStorage.setItem(BACKUP_KEY,backupEnvelope(raw));backupOK=true}catch(error){}
    if(primaryOK&&backupOK)setSaveState('SAVE SECURED');
    else if(backupOK)setSaveState('BACKUP ONLY');
    else setSaveState('SAVE ERROR');
    return primaryOK||backupOK;
  }

  function restoreBackup(){
    try{
      const envelope=JSON.parse(localStorage.getItem(BACKUP_KEY)||'null');
      if(!envelope||envelope.version!==2||!envelope.payload)return false;
      const saved=typeof envelope.payload==='string'
        ?JSON.parse(envelope.payload):envelope.payload;
      if(!normalizeSave(saved))return false;
      const raw=JSON.stringify(P);
      try{localStorage.setItem(SK,raw)}catch(error){}
      setSaveState('BACKUP RESTORED');
      state.recovered=true;
      return true;
    }catch(error){return false}
  }

  const originalSave=save;
  save=function(){
    // Preserve the game's save call contract while adding a second recoverable copy.
    try{originalSave.apply(this,arguments)}catch(error){}
    return persistNow();
  };

  const originalLoad=load;
  load=function(){
    try{
      const loaded=originalLoad.apply(this,arguments);
      if(loaded){
        normalizeSave(P);
        persistNow();
        return true;
      }
    }catch(error){}
    return restoreBackup();
  };

  const originalHasSave=hasSave;
  hasSave=function(){
    try{
      if(originalHasSave())return true;
      return !!localStorage.getItem(BACKUP_KEY);
    }catch(error){return false}
  };

  function ensureHud(){
    if(state.hud)return;
    const hud=document.getElementById('hud');
    if(!hud)return;
    const style=document.createElement('style');
    style.id='pz-definitive-ops-style';
    style.textContent=[
      '#pz-ops{position:absolute;right:18px;top:232px;width:220px;padding:10px 12px;border:1px solid rgba(85,205,230,.34);background:linear-gradient(145deg,rgba(2,13,22,.9),rgba(4,19,29,.76));box-shadow:0 8px 24px #0005;color:#dceef7;pointer-events:none;backdrop-filter:blur(7px);font:10px/1.55 Segoe UI,Malgun Gothic,sans-serif;letter-spacing:1px}',
      '#pz-ops .pz-ops-head{display:flex;justify-content:space-between;align-items:center;color:#78d9ee;font-weight:900;font-size:9px;letter-spacing:2px}',
      '#pz-ops .pz-ops-objective{margin-top:7px;color:#fff;font-size:12px;font-weight:800;line-height:1.45}',
      '#pz-ops .pz-ops-meta{display:flex;justify-content:space-between;gap:6px;margin-top:6px;color:#9eb7c4;font-size:9px}',
      '#pz-ops .pz-ops-track{height:3px;background:#fff2;margin-top:8px;overflow:hidden}',
      '#pz-ops .pz-ops-fill{height:100%;width:0;background:#4fd7e6;transition:width .2s}',
      '#pz-ops .pz-ops-save{margin-top:8px;padding-top:6px;border-top:1px solid #83d8e022;color:#78d9a8;font-size:8px;letter-spacing:1.4px}',
      '@media(max-width:760px){#pz-ops{right:10px;top:228px;width:176px;padding:8px 9px}#pz-ops .pz-ops-objective{font-size:10px}}',
      '@media(max-width:480px){#pz-ops{top:220px;width:150px;font-size:8px}#pz-ops .pz-ops-meta{font-size:8px}}'
    ].join('\n');
    document.head.appendChild(style);

    const root=document.createElement('section');
    root.id='pz-ops';
    root.innerHTML=
      '<div class="pz-ops-head"><span>SHIP OPERATIONS</span><span id="pz-ops-floor">01/20</span></div>'+
      '<div id="pz-ops-objective" class="pz-ops-objective">SYSTEM STANDBY</div>'+
      '<div class="pz-ops-meta"><span id="pz-ops-logs">DATA 0/10</span><span id="pz-ops-bosses">BOSSES 0/8</span></div>'+
      '<div class="pz-ops-track"><div id="pz-ops-fill" class="pz-ops-fill"></div></div>'+
      '<div id="pz-ops-save" class="pz-ops-save">SAVE READY</div>';
    hud.appendChild(root);
    state.hud=root;
    state.progress=root.querySelector('#pz-ops-fill');
    state.objective=root.querySelector('#pz-ops-objective');
    state.logs=root.querySelector('#pz-ops-logs');
    state.bosses=root.querySelector('#pz-ops-bosses');
    state.saveLabel=root.querySelector('#pz-ops-save');
  }

  function missionStatus(){
    if(!W)return 'SHIP SYSTEM INITIALIZING';
    if(W.boss&&!W.boss.dead)return 'BOSS ENGAGED · '+(W.boss.name||W.boss.id);
    if(W.bossId&&!W.bossDone&&!W.boss)return 'BOSS SIGNAL · APPROACH THE ARENA';
    if(W.exit)return 'EXTRACTION ROUTE OPEN';
    if(W.pzRelay&&!W.pzRelay.used)return 'OPTIONAL · RESTORE EMERGENCY RELAY';
    const remaining=(W.enemies||[]).length;
    if(remaining>0)return 'HOSTILE CONTACTS · '+remaining+' REMAINING';
    if(W.log)return 'OPTIONAL · RECOVER RESEARCH DATA';
    return 'SECTOR SEARCH · SECURE THE AREA';
  }

  function renderSaveState(){
    if(!state.saveLabel)return;
    const palette={
      'SAVE SECURED':'#78d9a8',
      'BACKUP ONLY':'#ffd07a',
      'BACKUP RESTORED':'#83dcff',
      'SAVE ERROR':'#ff7589',
      'READY':'#9eb7c4'
    };
    state.saveLabel.textContent=state.saveState+
      (state.lastSavedAt?' · '+new Date(state.lastSavedAt).toLocaleTimeString():'');
    state.saveLabel.style.color=palette[state.saveState]||'#9eb7c4';
  }

  function renderHud(){
    ensureHud();
    if(!state.hud)return;
    const active=G.state==='play'||G.state==='paused';
    state.hud.style.display=active?'block':'none';
    if(!active)return;
    const floor=cl(Number(P.floor)||1,1,20);
    const logCount=P.logs.length,bossCount=P.bosses.length;
    state.hud.querySelector('#pz-ops-floor').textContent=String(floor).padStart(2,'0')+'/20';
    state.objective.textContent=missionStatus();
    state.logs.textContent='DATA '+logCount+'/10';
    state.bosses.textContent='BOSSES '+bossCount+'/8';
    state.progress.style.width=(floor/20*100)+'%';
    renderSaveState();
  }

  const originalStartFloor=startFloor;
  startFloor=function(){
    const result=originalStartFloor.apply(this,arguments);
    state.saveClock=0;
    save();
    renderHud();
    return result;
  };

  const originalStartBoss=startBoss;
  startBoss=function(){
    const result=originalStartBoss.apply(this,arguments);
    save();
    renderHud();
    return result;
  };

  const originalUpdate=update;
  update=function(raw){
    const result=originalUpdate.apply(this,arguments);
    const dt=Math.min(Math.max(raw||0,0),.05);
    if(G.state==='play'){
      state.saveClock+=dt;
      if(state.saveClock>=SAVE_INTERVAL){
        state.saveClock=0;
        save();
      }
    }
    if(state.lastHud===0||performance.now()-state.lastHud>350){
      state.lastHud=performance.now();
      renderHud();
    }
    return result;
  };

  function saveOnExit(){
    if(G.state==='play'||G.state==='paused'||G.state==='over')save();
  }
  window.addEventListener('pagehide',saveOnExit);
  window.addEventListener('beforeunload',saveOnExit);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)saveOnExit();
  });

  window.PZDefinitiveOps={
    version:'1.0.0',
    get saveState(){return state.saveState},
    get backupKey(){return BACKUP_KEY},
    forceSave:()=>save()
  };

  renderHud();
  console.info('[PROJECT ZERO] Definitive operations and save recovery online');
})();
