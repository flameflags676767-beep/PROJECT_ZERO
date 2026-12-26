// PROJECT ZERO — BOSS PHASE PRESENTATION + ULTIMATE ABILITY UPGRADES
// Loaded after upgrade.js, boss.js and the core game scripts.
(()=>{
  'use strict';
  if (window.__pzBossUltimateLoaded) return;
  window.__pzBossUltimateLoaded = true;

  const ultimateLevel = key => Math.max(0, Math.min(5, Number(P.perks && P.perks[key]) || 0));

  // Q: extend the time-break window. E: extend the shield window.
  // X: amplify the overload pulse while preserving the game's own target logic.
  const originalAbility = ability;
  ability = function (index) {
    const keys = ['ultTime', 'ultShield', 'ultOverload'];
    const level = ultimateLevel(keys[index]);
    const costs = [40, 30, 50];
    const canActivate = index >= 0 && index <= 2 &&
      G.sealT <= 0 && G.acd[index] <= 0 &&
      P.en >= costs[index] * (1 - 0.1 * P.abil);

    if (!canActivate) return originalAbility.apply(this, arguments);

    if (index === 2 && level > 0) {
      const affected = targets();
      const restore = [];
      affected.forEach(target => {
        if (!target || typeof target.hurtBy !== 'function') return;
        const originalHurtBy = target.hurtBy;
        restore.push([target, originalHurtBy]);
        target.hurtBy = function (damage, point) {
          return originalHurtBy.call(this, damage * (1 + 0.20 * level), point);
        };
      });

      try {
        return originalAbility.apply(this, arguments);
      } finally {
        restore.forEach(([target, originalHurtBy]) => {
          target.hurtBy = originalHurtBy;
        });
      }
    }

    const cooldownBefore = G.acd[index] || 0;
    const result = originalAbility.apply(this, arguments);
    if ((G.acd[index] || 0) > cooldownBefore) {
      if (index === 0 && G.tb > 0) G.tb += level * 1.0;
      if (index === 1 && G.shieldT > 0) G.shieldT += level * 1.0;
    }
    return result;
  };

  const BOSS_STYLES = {
    GUARD:   { color: 0xff5938, rings: 2, spin: 2.4, vertical: true,  kind: 'armor',  label: 'ARMOR OVERDRIVE' },
    SLIME:   { color: 0xb76cff, rings: 3, spin: -1.8, vertical: false, kind: 'bio',    label: 'BIO-MASS SURGE' },
    TITAN:   { color: 0x47cfff, rings: 4, spin: 1.4, vertical: true,  kind: 'storm',  label: 'TITAN CORE IGNITION' },
    PHANTOM: { color: 0x7df5ff, rings: 2, spin: 3.4, vertical: true,  kind: 'ghost',  label: 'PHASE SHIFT' },
    SUBJ:    { color: 0xff4ca8, rings: 3, spin: -2.5, vertical: false, kind: 'mutate', label: 'MUTATION CASCADE' },
    QUEEN:   { color: 0xa7ff55, rings: 3, spin: 1.7, vertical: false, kind: 'brood',  label: 'BROOD AWAKENING' },
    OVER:    { color: 0x20ffe2, rings: 4, spin: -2.8, vertical: true,  kind: 'system', label: 'SYSTEM OVERRIDE' },
    ZERO:    { color: 0xff286f, rings: 5, spin: 3.1, vertical: true,  kind: 'zero',   label: 'ZERO EVOLUTION' }
  };

  const flash = document.createElement('div');
  flash.id = 'pz-boss-phase-flash';
  flash.style.cssText =
    'position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;' +
    'background:radial-gradient(ellipse at center,transparent 35%,rgba(255,255,255,.2));' +
    'mix-blend-mode:screen;transition:opacity .16s ease';
  document.body.appendChild(flash);

  function pulseFlash(color) {
    flash.style.background =
      'radial-gradient(ellipse at center,transparent 24%,#' +
      color.toString(16).padStart(6, '0') + '55 100%)';
    flash.style.opacity = '.8';
    setTimeout(() => { flash.style.opacity = '0'; }, 90);
  }

  function addBossPhaseVisual(boss, phase) {
    if (!boss || !W || !W.dyn) return;
    const style = BOSS_STYLES[boss.id] || BOSS_STYLES.ZERO;
    const berserk = phase === 'berserk';
    const color = berserk ? 0xffb12e : style.color;
    const ringCount = Math.min(7, style.rings + (berserk ? 1 : Math.max(0, phase - 1)));
    const group = new THREE.Group();
    group.name = 'PZ_BOSS_PHASE_' + boss.id;
    group.position.set(boss.pos.x, 0.12, boss.pos.z);

    for (let i = 0; i < ringCount; i++) {
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const radius = Math.max(1.2, boss.r * (0.75 + i * 0.28));
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.055 + (i % 2) * 0.035, 8, 48),
        material
      );
      ring.rotation.x = (i % 2 === 0 || !style.vertical) ? -Math.PI / 2 : 0;
      ring.rotation.z = i * 0.34;
      ring.position.y = (i % 3) * 0.16;
      group.add(ring);
    }

    // Each boss receives a distinctive secondary motif in its phase transition.
    if (style.kind === 'bio' || style.kind === 'brood' || style.kind === 'mutate') {
      const count = style.kind === 'brood' ? 8 : 6;
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2;
        const size = style.kind === 'mutate' ? 0.32 : 0.24;
        const orb = new THREE.Mesh(
          style.kind === 'brood'
            ? new THREE.ConeGeometry(size, size * 2.4, 7)
            : new THREE.IcosahedronGeometry(size, 1),
          new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0.9,
            blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        orb.position.set(Math.cos(a) * boss.r * 1.7, 0.8 + (i % 3) * 0.42,
          Math.sin(a) * boss.r * 1.7);
        group.add(orb);
      }
    } else if (style.kind === 'storm' || style.kind === 'system' || style.kind === 'zero') {
      for (let i = 0; i < 4; i++) {
        const beam = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 4 + i * 0.5, 0.09),
          new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0.82,
            blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        const a = i * Math.PI / 2 + 0.35;
        beam.position.set(Math.cos(a) * boss.r * 1.45, 2.4, Math.sin(a) * boss.r * 1.45);
        group.add(beam);
      }
    } else if (style.kind === 'ghost' || style.kind === 'armor') {
      for (let i = 0; i < 3; i++) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(boss.r * 2.8, 0.07, 0.12),
          new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0.78,
            blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        bar.position.set(0, 1.1 + i * 0.65, 0);
        bar.rotation.y = i * Math.PI / 3;
        group.add(bar);
      }
    }

    const duration = berserk ? 2.0 : 1.7;
    addFx(group, duration, fx => {
      const progress = Math.min(1, fx.t / duration);
      group.position.set(boss.pos.x, 0.12, boss.pos.z);
      group.scale.setScalar(0.55 + progress * 1.9);
      group.rotation.y += G.gdt * style.spin;
      group.children.forEach((mesh, index) => {
        mesh.material.opacity = Math.max(0, 0.92 * (1 - progress));
        mesh.rotation.z += G.gdt * (index % 2 ? -1 : 1) * (0.7 + index * 0.12);
      });
    }, false);

    burst(V(boss.pos.x, Math.max(1, boss.cy), boss.pos.z), color,
      berserk ? 34 : 24, berserk ? 10 : 8, 0.2);
    G.shake = Math.max(G.shake || 0, berserk ? 0.65 : 0.45);
    pulseFlash(color);
    if (typeof banner === 'function') {
      banner(berserk ? 'BERSERK LINK' : style.label,
        boss.name + ' · PHASE ' + (berserk ? 'MAX' : phase + 1), 1.8);
    }
  }

  const hudStyle=document.createElement('style');
  hudStyle.id='pz-boss-readout-style';
  hudStyle.textContent=[
    '#pz-boss-readout{display:flex;justify-content:space-between;gap:12px;margin:0 0 5px;color:#d9efff;font:800 10px/1.3 Segoe UI,Malgun Gothic,sans-serif;letter-spacing:1.2px;text-shadow:0 2px 5px #000}',
    '#pz-boss-readout .pz-boss-state{color:#ff9aab}',
    '#pz-boss-phase-marker{position:absolute;top:-4px;height:24px;width:2px;background:#fff;box-shadow:0 0 7px #fff;z-index:4;pointer-events:none}',
    '#pz-boss-phase-marker span{position:absolute;top:25px;left:50%;transform:translateX(-50%);font:800 8px Segoe UI,sans-serif;color:#dcecf4;white-space:nowrap;text-shadow:0 1px 4px #000}'
  ].join('\n');
  document.head.appendChild(hudStyle);

  function ensureBossReadout(boss){
    const panel=document.getElementById('boss');
    const bar=document.getElementById('bb');
    if(!panel||!bar)return;
    let readout=document.getElementById('pz-boss-readout');
    if(!readout){
      readout=document.createElement('div');
      readout.id='pz-boss-readout';
      panel.insertBefore(readout,bar);
    }
    let markers=bar.querySelectorAll('#pz-boss-phase-marker');
    markers.forEach(marker=>marker.remove());
    const thresholds=(boss.phases||[]).map((ratio,index)=>({
      ratio,label:'PHASE '+(index+2)
    }));
    thresholds.push({ratio:.2,label:'BERSERK'});
    thresholds.forEach(item=>{
      if(item.ratio<=0||item.ratio>=1)return;
      const marker=document.createElement('div');
      marker.id='pz-boss-phase-marker';
      marker.style.left=((1-item.ratio)*100)+'%';
      const label=document.createElement('span');
      label.textContent=item.label;
      marker.appendChild(label);bar.appendChild(marker);
    });
  }

  function renderBossReadout(boss){
    const readout=document.getElementById('pz-boss-readout');
    if(!readout||!boss)return;
    const hp=Math.max(0,Math.ceil(boss.hp));
    const max=Math.max(1,Math.ceil(boss.max));
    const percent=Math.max(0,Math.ceil(hp/max*100));
    let state='PHASE '+(boss.phase+1);
    if(boss.inv||boss.invT>0)state+=' · SHIELD';
    if(boss.ber)state+=' · BERSERK';
    const value='HP '+hp.toLocaleString()+' / '+max.toLocaleString()+
      ' · '+percent+'%|'+state;
    if(readout.dataset.value===value)return;
    readout.dataset.value=value;
    readout.innerHTML='<span>HP '+hp.toLocaleString()+' / '+max.toLocaleString()+
      ' · '+percent+'%</span><span class="pz-boss-state">'+state+'</span>';
  }

  const originalStartBoss = startBoss;
  startBoss = function () {
    const result = originalStartBoss.apply(this, arguments);
    const boss = W && W.boss;
    if (!boss) return result;
    ensureBossReadout(boss);
    renderBossReadout(boss);
    if (boss.__pzPhaseHook) return result;

    const originalPhase = boss.onPhase;
    boss.onPhase = function (currentBoss, phase) {
      if (typeof originalPhase === 'function') {
        originalPhase.call(this, currentBoss, phase);
      }
      addBossPhaseVisual(currentBoss, phase);
    };
    boss.__pzPhaseHook = true;
    return result;
  };

  // Detect the existing berserk threshold without changing boss balance or AI.
  const originalUpdateBoss = updBoss;
  updBoss = function () {
    const boss = W && W.boss;
    const wasBerserk = !!(boss && boss.ber);
    const result = originalUpdateBoss.apply(this, arguments);
    if (boss && !wasBerserk && boss.ber) addBossPhaseVisual(boss, 'berserk');
    if (boss && !boss.dead) renderBossReadout(boss);
    return result;
  };

  console.info('[PROJECT ZERO] Boss phase visuals and ultimate ability upgrades online');
})();
