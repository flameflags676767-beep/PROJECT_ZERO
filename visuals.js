/* PROJECT ZERO — VISUAL UPGRADE
   Cosmetic-only pass: armored character details, sci-fi facility dressing,
   crew silhouettes, creature cores, boss presentation and HUD styling.
   Existing gameplay, controls and combat logic are intentionally untouched. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = [
    ':root{--c:#39caff;--r:#ff3156;--bg:#03070d}',
    'body{background:#02050a;color:#dceeff}',
    '#panel{background:radial-gradient(ellipse at 50% 36%,rgba(18,66,105,.43),transparent 54%),linear-gradient(135deg,rgba(2,8,17,.96),rgba(3,10,18,.94)),repeating-linear-gradient(0deg,transparent 0 39px,rgba(50,160,255,.045) 40px)}',
    '#panel .box{position:relative;border:1px solid rgba(74,190,255,.9);background:linear-gradient(145deg,rgba(5,20,34,.97),rgba(2,7,14,.98));box-shadow:0 0 28px rgba(0,157,255,.23),inset 0 0 32px rgba(0,135,220,.10);backdrop-filter:blur(8px);clip-path:polygon(0 0,97% 0,100% 5%,100% 100%,3% 100%,0 95%)}',
    '#panel .box:before{content:"";position:absolute;left:0;top:0;width:100%;height:3px;background:linear-gradient(90deg,#2ccfff,transparent 72%,#ff3156)}',
    '#panel h1{letter-spacing:5px;text-shadow:0 0 18px rgba(45,180,255,.65),3px 3px 0 #761c36}',
    '#panel button{border:1px solid rgba(54,190,255,.85);background:linear-gradient(100deg,rgba(5,47,72,.95),rgba(3,19,32,.95));color:#a8eaff;box-shadow:inset 0 0 15px rgba(0,150,255,.08);transition:transform .16s,box-shadow .16s,background .16s}',
    '#panel button:hover:not(:disabled){transform:translateY(-1px);background:linear-gradient(100deg,#1479a9,#07354d);color:#fff;box-shadow:0 0 18px rgba(0,174,255,.3)}',
    '#panel button.r{border-color:#ff4563;color:#ff9bab}',
    '#hud{color:#dff6ff;text-shadow:0 0 8px rgba(30,170,255,.75)}',
    '#top{padding:10px 14px;border:1px solid rgba(62,179,255,.55);background:linear-gradient(90deg,rgba(2,13,26,.88),rgba(4,20,33,.48));border-left:3px solid #38bdff;box-shadow:0 0 18px rgba(0,130,255,.13);letter-spacing:1.6px}',
    '.bar{height:13px;border:1px solid rgba(75,205,255,.9);background:rgba(0,7,15,.82);box-shadow:0 0 12px rgba(0,160,255,.2)}',
    '#hp i{background:linear-gradient(90deg,#9b132b,#ff4162)}',
    '#en i{background:linear-gradient(90deg,#075d9b,#35d7ff)}',
    '#mm{border:1px solid rgba(68,192,255,.85);box-shadow:0 0 18px rgba(0,132,255,.18)}',
    '#boss{padding:8px 12px;border:1px solid rgba(255,55,86,.9);background:linear-gradient(90deg,rgba(30,2,12,.86),rgba(4,4,12,.68));box-shadow:0 0 24px rgba(255,25,70,.2)}',
    '#boss h2{font-size:18px;letter-spacing:5px}',
    '#bb{height:13px}',
    '#abil .ab{border-color:rgba(64,188,255,.85);background:linear-gradient(145deg,rgba(4,26,42,.9),rgba(1,7,14,.92));box-shadow:0 0 12px rgba(0,150,255,.12)}',
    '#click{font-weight:700;letter-spacing:3px;text-shadow:0 0 18px #21baff;background:radial-gradient(ellipse at center,rgba(0,22,42,.25),rgba(0,0,0,.82))}',
    '.pz-stamp{margin:2px 0 18px;color:#7acfff;font-size:11px;letter-spacing:5px}',
    '.pz-status{margin-top:18px;padding:11px;border:1px solid rgba(68,183,255,.28);color:#8caabd;font-size:11px;letter-spacing:2px;background:rgba(0,30,50,.24)}',
    '@media(max-width:640px){#top{font-size:12px;left:8px;top:8px;padding:7px}.bar{left:10px;width:42vw}#mm{width:112px;height:150px;right:8px;top:8px}#boss{width:80vw}#boss h2{font-size:14px}}'
  ].join('\n');
  document.head.appendChild(style);

  const mat = (color, emissive = 0, opacity = 1, metalness = .72, roughness = .3) =>
    new THREE.MeshStandardMaterial({
      color, metalness, roughness, transparent: opacity < 1, opacity,
      emissive: emissive ? color : 0x000000, emissiveIntensity: emissive,
      depthWrite: opacity >= 1
    });
  const glow = color => new THREE.MeshBasicMaterial({color, transparent:true, opacity:.94});
  const add = (parent, geometry, material, position, scale, rotation) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0],position[1],position[2]);
    mesh.scale.set(scale[0],scale[1],scale[2]);
    if(rotation) mesh.rotation.set(rotation[0],rotation[1],rotation[2]);
    parent.add(mesh);
    return mesh;
  };
  const box = (p,m,pos,size,rot) => add(p,new THREE.BoxGeometry(1,1,1),m,pos,size,rot);
  const sphere = (p,m,pos,size) => add(p,new THREE.SphereGeometry(1,18,14),m,pos,size);
  const torus = (p,m,pos,size,rot) => add(p,new THREE.TorusGeometry(1,.055,8,36),m,pos,size,rot);

  // Player suit: layered dark alloy armor and cyan status lighting.
  const baseBuildPlayer = buildPlayer;
  buildPlayer = function() {
    baseBuildPlayer();
    try {
      const p = PM.inn;
      const alloy = mat(0x17232e, .08, 1, .88, .28);
      const edge = mat(0x536575, .05, 1, .86, .34);
      const cyan = glow(0x20cfff);
      const visor = mat(0x061a2c, 1.9, 1, .95, .12);
      const trim = mat(0x1b536a, .38, 1, .8, .26);
      box(p,alloy,[0,1.43,.235],[.66,.58,.22]);
      box(p,edge,[0,1.73,.26],[.48,.13,.12]);
      box(p,trim,[0,1.47,.36],[.34,.055,.035]);
      box(p,cyan,[0,1.48,.385],[.21,.028,.018]);
      for(const s of [-1,1]) {
        box(p,edge,[s*.22,1.34,.34],[.11,.25,.065],[0,0,s*.12]);
        box(p,alloy,[s*.49,1.69,0],[.36,.3,.36],[0,0,s*.08]);
        sphere(p,trim,[s*.50,1.70,.07],[.2,.17,.17]);
        box(p,cyan,[s*.50,1.70,.235],[.19,.035,.025]);
      }
      box(p,alloy,[0,1.42,-.30],[.46,.62,.25]);
      box(p,edge,[0,1.73,-.31],[.5,.11,.28]);
      for(const s of [-1,1]) {
        box(p,trim,[s*.16,1.43,-.445],[.075,.36,.035]);
        box(p,cyan,[s*.16,1.43,-.468],[.035,.27,.018]);
      }
      sphere(p,alloy,[0,2.0,0],[.31,.34,.3]);
      sphere(p,visor,[0,1.99,.19],[.255,.13,.115]);
      box(p,cyan,[0,2.0,.292],[.26,.045,.025]);
      for(const s of [-1,1]) {
        box(p,edge,[s*.29,1.98,.03],[.08,.22,.21]);
        box(p,cyan,[s*.32,2.0,.08],[.035,.09,.08]);
      }
      for(const arm of [PM.armL,PM.armR]) {
        box(arm,alloy,[0,-.37,.145],[.25,.34,.27]);
        box(arm,edge,[0,-.52,.19],[.2,.11,.045]);
        box(arm,cyan,[0,-.52,.218],[.12,.025,.018]);
      }
      for(const leg of [PM.legL,PM.legR]) {
        box(leg,alloy,[0,-.38,.145],[.29,.37,.3]);
        box(leg,edge,[0,-.18,.16],[.25,.13,.31]);
        box(leg,cyan,[0,-.38,.302],[.12,.035,.02]);
        box(leg,alloy,[0,-.79,.08],[.34,.18,.42]);
      }
      PM.__pzArmor = {cyan,alloy};
    } catch(err) { console.warn('PZ suit visuals:',err); }
  };

  function signTexture(title,subtitle) {
    const c=document.createElement('canvas'); c.width=768; c.height=192;
    const x=c.getContext('2d');
    const grad=x.createLinearGradient(0,0,768,192);
    grad.addColorStop(0,'#071a2c'); grad.addColorStop(.65,'#0a2438'); grad.addColorStop(1,'#210b19');
    x.fillStyle=grad; x.fillRect(0,0,768,192);
    x.strokeStyle='#35baff'; x.lineWidth=5; x.strokeRect(8,8,752,176);
    x.fillStyle='#effaff'; x.font='bold 52px Segoe UI, sans-serif'; x.fillText(title,34,88);
    x.fillStyle='#6ed7ff'; x.font='22px Segoe UI, sans-serif'; x.fillText(subtitle,38,133);
    x.fillStyle='#ff3658'; x.fillRect(650,28,72,8); x.fillRect(680,46,42,8);
    return new THREE.CanvasTexture(c);
  }

  function makeContainer(parent,x,z,w,d,h,accent) {
    const g=new THREE.Group(); g.position.set(x,0,z); parent.add(g);
    const body=mat(0x202b36,0,1,.78,.42), rib=mat(0x394958,0,1,.82,.4);
    const stripe=mat(accent,1.1,1,.4,.32);
    box(g,body,[0,h/2,0],[w,h,d]);
    for(let i=0;i<12;i++) {
      const xx=-w/2+.18+i*(w-.36)/11;
      box(g,rib,[xx,h/2,d/2+.025],[.055,h-.16,.055]);
    }
    for(const s of [-1,1]) {
      box(g,stripe,[s*(w/2-.12),h/2,d/2+.06],[.08,h-.1,.035]);
      box(g,rib,[s*(w/2-.12),h/2,-d/2-.04],[.08,h-.1,.05]);
    }
    box(g,mat(0x111923),[0,.14,d/2+.07],[w-.24,.18,.06]);
    return g;
  }

  function makeCrew(parent,x,z,role,uniform,accent) {
    const g=new THREE.Group(); g.position.set(x,0,z); parent.add(g);
    const cloth=mat(uniform,0,1,.38,.5), armor=mat(0x283744,.05,1,.8,.34);
    box(g,cloth,[0,1.15,0],[.55,.78,.3]);
    box(g,armor,[0,1.4,.17],[.48,.36,.09]);
    sphere(g,armor,[0,1.83,0],[.19,.22,.19]);
    box(g,glow(accent),[0,1.84,.18],[.21,.045,.03]);
    for(const s of [-1,1]) {
      box(g,cloth,[s*.37,1.14,0],[.17,.65,.18],[0,0,s*.08]);
      box(g,armor,[s*.17,.48,0],[.2,.68,.22]);
      box(g,armor,[s*.13,.08,.06],[.3,.16,.38]);
    }
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
    const cx=canvas.getContext('2d');cx.fillStyle='#061522';cx.fillRect(0,0,256,64);
    cx.strokeStyle='#43c9ff';cx.strokeRect(1,1,254,62);
    cx.fillStyle='#effaff';cx.font='bold 24px Segoe UI';cx.textAlign='center';cx.fillText(role,128,40);
    const label=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.31),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true}));
    label.position.set(0,2.35,.03);g.add(label);
    return g;
  }

  // Facility dressing is decorative and excluded from collision data.
  const baseBuildFloor = buildFloor;
  buildFloor = function(n) {
    baseBuildFloor(n);
    try {
      const g=W.group,accent=(n>=12?0xff385f:n>=4?0x35caff:0xffad45);
      const soft=mat(0x33495c,.12,1,.82,.34);
      W.__pzVisual={guides:[],rings:[]};
      box(g,soft,[0,5.15,-10],[39,.22,1.4]);
      box(g,soft,[0,6.2,-10],[39,.12,.12]);
      for(const s of [-1,1]) {
        box(g,soft,[s*19.1,2.7,-10],[.34,5.4,.34]);
        box(g,soft,[s*19.1,5.7,-10],[.18,.9,.18]);
      }
      for(let i=0;i<7;i++) {
        const x=-16+i*5.3;
        box(g,mat(0x172632),[x,7.72,-25],[2.2,.18,.75]);
        box(g,glow(i%2?0x35aaff:0x9ddfff),[x,7.61,-25],[1.5,.035,.28]);
        box(g,mat(0x172632),[x,7.72,3],[2.2,.18,.75]);
        box(g,glow(i%2?0x35aaff:0x9ddfff),[x,7.61,3],[1.5,.035,.28]);
      }
      makeContainer(g,-23,-13,8,4,3.2,accent);
      makeContainer(g,23,5,8,4,3.2,accent);
      if(n>=3) makeContainer(g,-22,13,7,3.5,2.8,accent);
      for(const x of [-1.45,1.45]) {
        const line=box(g,glow(0x1baeff),[x,.035,-2],[.07,.025,62]);
        W.__pzVisual.guides.push(line);
      }
      for(let i=0;i<8;i++) {
        const z=26-i*8;
        const arrow=new THREE.Group(); arrow.position.set(0,.045,z); g.add(arrow);
        box(arrow,glow(0x38caff),[0,0,0],[.13,.025,1.2]);
        box(arrow,glow(0x38caff),[-.27,0,-.25],[.13,.025,.55],[0,.48,0]);
        box(arrow,glow(0x38caff),[.27,0,-.25],[.13,.025,.55],[0,-.48,0]);
        W.__pzVisual.guides.push(arrow);
      }
      for(let i=0;i<16;i++) {
        const stripe=box(g,glow(i%2?0x17212a:0xffb52f),[-5.6+i*.75,.045,-34],[.38,.025,.18]);
        W.__pzVisual.guides.push(stripe);
      }
      const signMat=new THREE.MeshBasicMaterial({map:signTexture(
        n===2?'B1  /  STORAGE BAY':n===3?'B3  /  RESEARCH WING':'PROJECT ZERO',
        n>=4?'RESTRICTED BIOLOGICAL CONTAINMENT':'THE LAST ESCAPE  •  SURVIVE  •  FIND THE EXIT'
      )});
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(13,3.25),signMat);
      sign.position.set(0,6.45,-39.35); g.add(sign);
      box(g,soft,[0,8.12,-39.43],[13.5,.14,.16]);
      if(n>=4) for(const x of [-23,23]) {
        const pod=new THREE.Group(); pod.position.set(x,0,-21); g.add(pod);
        const frame=mat(0x263744,.08,1,.88,.26);
        const glass=mat(0x45cfff,.55,.22,.45,.12);
        add(pod,new THREE.CylinderGeometry(.82,.82,3.4,24),frame,[0,1.72,0],[1,1,1]);
        add(pod,new THREE.CylinderGeometry(.65,.65,2.8,24),glass,[0,1.78,0],[1,1,1]);
        add(pod,new THREE.CylinderGeometry(.92,.92,.22,24),glow(0x32caff),[0,.18,0],[1,1,1]);
        add(pod,new THREE.CylinderGeometry(.92,.92,.22,24),glow(0x32caff),[0,3.34,0],[1,1,1]);
        box(pod,mat(0x12202c),[0,1.65,.05],[.38,1.5,.25]);
        W.__pzVisual.rings.push(pod);
      }
      if(n===1||n===9) {
        makeCrew(g,-12,25,'CAPTAIN',0x182431,0x35caff);
        makeCrew(g,-17,29,'MEDIC',0xc6d8e2,0x65e8ff);
        makeCrew(g,16,25,'ENGINEER',0x65717d,0xffbd62);
      }
      if(n===19||n===20) {
        const frame=mat(0x263747,.15,1,.9,.25);
        box(g,frame,[0,5.2,-39.2],[18,8,.35]);
        box(g,glow(0x1c82cc),[0,5.2,-38.98],[17.3,7.3,.035]);
        sphere(g,mat(0x173d71,.35,1,.35,.3),[0,8,-46],[5.8,5.8,1.5]);
        for(let i=0;i<5;i++) box(g,glow(0x6acbff),[-7+i*3.5,5.2,-38.9],[.025,6.8,.025]);
      }
    } catch(err) { console.warn('PZ facility visuals:',err); }
  };

  // Cosmetic creature accents only; movement and behavior remain unchanged.
  const baseSpawnEnemy=spawnEnemy;
  spawnEnemy=function(type,x,z,options) {
    const e=baseSpawnEnemy(type,x,z,options);
    try {
      if(!e||!e.mesh||e.dead) return e;
      const y=type==='CRAWLER' ? .54 : type==='DRONE' ? .02 : type==='BRUTE' ? 2.05 : type==='PARASITE' ? 1.12 : type==='ABOM' ? 1.85 : 1.3;
      const zf=type==='CRAWLER' ? .82 : type==='DRONE' ? .43 : type==='BRUTE' ? .48 : type==='PARASITE' ? .58 : type==='ABOM' ? .76 : .28;
      const core=sphere(e.mesh,glow(0xff334e),[0,y,zf],[type==='BRUTE'?.28:.19,type==='BRUTE'?.32:.19,.1]);
      const halo=torus(e.mesh,glow(0xff6680),[0,y,zf],[.32,.32,.32],[Math.PI/2,0,0]);
      if(type==='CRAWLER'||type==='PARASITE') {
        for(let i=0;i<3;i++) sphere(e.mesh,glow(0xff5368),[(i-1)*.16,y+.1,zf+.08],[.055,.055,.045]);
      }
      if(type==='DRONE') torus(e.mesh,glow(0xff3656),[0,.03,0],[.68,.68,.68],[Math.PI/2,0,0]);
      e.__pzVisual={core,halo,phase:Math.random()*6,baseScale:core.scale.clone()};
    } catch(err) { console.warn('PZ creature visuals:',err); }
    return e;
  };

  const baseStartBoss=startBoss;
  startBoss=function(id) {
    baseStartBoss(id);
    try {
      const b=W.boss;
      if(!b||!b.m) return;
      const y=id==='ZERO' ? 3.65 : Math.max(1.4,b.cy*.78);
      const z=id==='ZERO' ? 3.25 : Math.max(.8,b.r*.48);
      const core=sphere(b.m,glow(0xff315b),[0,y,z],[id==='ZERO'?.88:.58,id==='ZERO'?.88:.58,.3]);
      const ring1=torus(b.m,glow(0xff456b),[0,y,z],[id==='ZERO'?1.28:.9,id==='ZERO'?1.28:.9,id==='ZERO'?1.28:.9],[Math.PI/2,0,0]);
      const ring2=torus(b.m,glow(0x4fcaff),[0,y,z],[id==='ZERO'?1.58:1.12,id==='ZERO'?1.58:1.12,id==='ZERO'?1.58:1.12],[.35,0,.7]);
      b.__pzVisual={core,ring1,ring2,phase:Math.random()*6};
    } catch(err) { console.warn('PZ boss visuals:',err); }
  };

  const baseMenu=menu;
  menu=function() {
    baseMenu();
    const panel=document.getElementById('panel');
    const card=panel&&panel.querySelector('.box');
    if(card&&!card.querySelector('.pz-stamp')) {
      const h=card.querySelector('h1');
      if(h) {
        const stamp=document.createElement('div');
        stamp.className='pz-stamp';
        stamp.textContent='SURVIVE  •  FIND THE CREW  •  ESCAPE';
        h.insertAdjacentElement('afterend',stamp);
      }
      const status=document.createElement('div');
      status.className='pz-status';
      status.textContent='ORBITAL RESEARCH VESSEL  /  SECTOR STATUS: CRITICAL  /  EVACUATION ROUTE: ACTIVE';
      card.appendChild(status);
    }
  };

  const baseUpdate=update;
  update=function(raw) {
    baseUpdate(raw);
    try {
      if(W&&W.__pzVisual) {
        const t=W.t||0;
        for(const guide of W.__pzVisual.guides||[]) {
          if(guide.material&&guide.material.color) guide.material.opacity=.56+.28*Math.sin(t*2.3);
          if(guide.children&&guide.children.length) guide.rotation.y=Math.sin(t*.6)*.025;
        }
      }
      if(W&&W.enemies) for(const e of W.enemies) if(e.__pzVisual) {
        const v=e.__pzVisual,p=(W.t||0)*2+v.phase;
        const pulse=1+.12*Math.sin(p); v.core.scale.copy(v.baseScale).multiplyScalar(pulse);
        v.halo.rotation.z=p*.3;
      }
      if(W&&W.boss&&W.boss.__pzVisual) {
        const v=W.boss.__pzVisual,p=(W.t||0)*2.5+v.phase;
        const pulse=1+.12*Math.sin(p);
        v.core.scale.set(pulse,pulse,.34);
        v.ring1.rotation.z=p*.25; v.ring2.rotation.x+=raw*.45; v.ring2.rotation.y+=raw*.65;
      }
    } catch(err) { /* cosmetic animation only */ }
  };
})();


  // 3D title-screen hangar: a dedicated roster showcase matching the reference art.
  // It is visible only on menus; the original playable scene remains untouched.
  let PZ_MENU=null, PZ_MENU_BITS=[];
  function pzMenuFigure(parent,x,z,kind,accent=0x28caff,scale=1) {
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
    const armor=mat(0x111a24,.08,1,.9,.24),edge=mat(0x485969,.05,1,.84,.28);
    const lit=glow(accent),dark=mat(0x080f18,.15,1,.8,.22);
    const head=sphere(g,armor,[0,1.83,0],[.22,.26,.22]);
    sphere(g,dark,[0,1.86,.16],[.19,.12,.09]);
    box(g,lit,[0,1.88,.245],[.25,.045,.025]);
    box(g,armor,[0,1.28,0],[.58,.72,.34]);
    box(g,edge,[0,1.48,.18],[.48,.28,.12]);
    box(g,lit,[0,1.44,.25],[.22,.045,.025]);
    box(g,armor,[0,1.22,-.24],[.46,.5,.2]);
    for(const s of [-1,1]){
      box(g,armor,[s*.39,1.36,0],[.25,.42,.28],[0,0,s*.12]);
      box(g,edge,[s*.39,1.2,.11],[.2,.14,.22]);
      box(g,armor,[s*.17,.56,0],[.24,.72,.25]);
      box(g,edge,[s*.17,.29,.13],[.25,.2,.29]);
      box(g,lit,[s*.17,.48,.265],[.1,.05,.02]);
      box(g,dark,[s*.17,.07,.13],[.34,.14,.48]);
    }
    box(g,edge,[0,1.02,.19],[.38,.12,.08]);
    const pack=box(g,armor,[0,1.42,-.31],[.43,.57,.24]);
    box(g,lit,[-.15,1.43,-.445],[.045,.34,.025]);
    box(g,lit,[.15,1.43,-.445],[.045,.34,.025]);
    if(kind==='medic'){
      box(g,glow(0xe9f5ff),[.31,1.35,.16],[.08,.22,.035]);
      box(g,glow(0xff405f),[.31,1.35,.19],[.035,.12,.02]);
    }
    if(kind==='engineer'){
      box(g,glow(0xffbd53),[-.31,1.4,.16],[.1,.15,.05]);
    }
    if(kind==='captain'){
      box(g,edge,[0,1.96,0],[.32,.06,.29]);
    }
    const plinth=new THREE.Group();plinth.position.set(0,0,0);g.add(plinth);
    const ring=torus(g,glow(accent),[0,.12,0],[.68,.68,.68],[Math.PI/2,0,0]);
    PZ_MENU_BITS.push({type:'ring',mesh:ring,phase:Math.random()*6});
    return g;
  }
  function pzMenuCreature(parent,x,z,type,scale=1) {
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
    const hide=mat(0x171c25,.08,1,.82,.4),plate=mat(0x3b2833,.12,1,.7,.35);
    const red=glow(0xff3157),violet=glow(0xb746ff);
    if(type==='crawler'){
      sphere(g,hide,[0,.62,0],[.75,.38,1.0]);
      sphere(g,plate,[0,.83,.55],[.35,.34,.42]);
      sphere(g,red,[0,.88,.89],[.2,.12,.08]);
      for(let i=0;i<4;i++){
        const side=i%2?1:-1,front=i<2?1:-1;
        const leg=new THREE.Group();leg.position.set(side*.42,.58,front*.35);g.add(leg);
        box(leg,plate,[side*.34,-.05,front*.3],[.12,.12,.62],[front*.2,0,side*.28]);
        sphere(leg,hide,[side*.66,-.12,front*.62],[.14,.12,.15]);
      }
    } else if(type==='drone'){
      sphere(g,hide,[0,1.45,0],[.53,.5,.53]);
      sphere(g,red,[0,1.45,.48],[.24,.24,.12]);
      torus(g,plate,[0,1.45,0],[.83,.83,.83],[Math.PI/2,0,0]);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        box(g,plate,[Math.cos(a)*.85,1.42,Math.sin(a)*.85],[.16,.13,.7],[0,-a,0]);
      }
    } else {
      sphere(g,hide,[0,1.65,0],[.68,.95,.48]);
      sphere(g,plate,[0,2.56,.05],[.43,.48,.4]);
      sphere(g,red,[0,2.58,.43],[.26,.12,.08]);
      for(const s of [-1,1]){
        box(g,plate,[s*.75,1.7,0],[.38,1.1,.38],[0,0,s*.18]);
        box(g,hide,[s*.27,.55,0],[.36,.9,.4]);
      }
      if(type==='brute'){
        box(g,plate,[0,1.65,.42],[.85,.48,.18]);
        sphere(g,violet,[0,1.83,.54],[.24,.18,.08]);
      }
    }
    const podium=add(g,new THREE.CylinderGeometry(.9,.98,.25,24),mat(0x152b3a,.08,1,.84,.25),[0,.12,0],[1,1,1]);
    torus(g,glow(type==='drone'?0xff3157:0x31bcff),[0,.27,0],[1,.94,1],[Math.PI/2,0,0]);
    return g;
  }
  function pzBuildTitleHangar() {
    if(PZ_MENU)return;
    PZ_MENU=new THREE.Group();scene.add(PZ_MENU);
    const floor=mat(0x0b141d,.04,1,.9,.24),steel=mat(0x1d2b38,.04,1,.88,.3);
    const cyan=glow(0x27bfff),red=glow(0xff3157);
    // Wide reflective deck and modular floor plating.
    add(PZ_MENU,new THREE.PlaneGeometry(34,24),floor,[0,0,30],[1,1,1],[-Math.PI/2,0,0]);
    for(let x=-16;x<=16;x+=2){
      box(PZ_MENU,mat(0x263746),[x,.018,30],[.025,.025,23]);
    }
    for(let z=19;z<=41;z+=2){
      box(PZ_MENU,mat(0x263746),[0,.02,z],[33,.025,.025]);
    }
    // Back wall, overhead trusses and luminous ceiling strips.
    box(PZ_MENU,steel,[0,5.5,42],[34,11,.55]);
    box(PZ_MENU,mat(0x0b1521),[0,11,35],[34,.35,14]);
    for(let x=-15;x<=15;x+=5){
      box(PZ_MENU,steel,[x,6.8,41.55],[.34,8.8,.3]);
      box(PZ_MENU,cyan,[x,10.8,41.3],[1.5,.07,.08]);
      box(PZ_MENU,steel,[x,10.4,31],[.2,.18,20]);
    }
    box(PZ_MENU,steel,[0,9.1,41.4],[31,.26,.5]);
    box(PZ_MENU,red,[0,9.25,41.1],[8,.05,.04]);
    // PROJECT ZERO title sign.
    const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
    const cx=cv.getContext('2d');
    const grad=cx.createLinearGradient(0,0,1024,0);
    grad.addColorStop(0,'#061523');grad.addColorStop(.72,'#0b1a29');grad.addColorStop(1,'#230b18');
    cx.fillStyle=grad;cx.fillRect(0,0,1024,256);
    cx.strokeStyle='#46bfff';cx.lineWidth=6;cx.strokeRect(8,8,1008,240);
    cx.fillStyle='#f2f8ff';cx.font='italic 900 104px Arial';cx.fillText('PROJECT ZERO',38,132);
    cx.fillStyle='#ff3157';cx.fillRect(805,50,150,12);cx.fillRect(852,75,105,12);
    cx.fillStyle='#9cdfff';cx.font='bold 36px Arial';cx.fillText('THE LAST ESCAPE',46,195);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
    sign.position.set(0,7.7,41.15);PZ_MENU.add(sign);
    // Blue-white stage lighting.
    const amb=new THREE.HemisphereLight(0x6597c7,0x080b12,1.25);PZ_MENU.add(amb);
    for(const [x,color,power] of [[-12,0x2b9fff,2.8],[0,0xa3dfff,3.5],[12,0x2b9fff,2.8],[7,0xff3157,2.2]]){
      const l=new THREE.PointLight(color,power,24,1.7);l.position.set(x,7,29);PZ_MENU.add(l);
      const lamp=box(PZ_MENU,glow(color),[x,10.25,29],[1.6,.07,.55]);
      PZ_MENU_BITS.push({type:'lamp',mesh:lamp,phase:Math.random()*6});
    }
    // Hero and crew lineup on the left side of the hangar.
    const hero=pzMenuFigure(PZ_MENU,-5.2,29.4,'captain',0x28caff,1.28);
    const medic=pzMenuFigure(PZ_MENU,-2.8,31.5,'medic',0x8beaff,.93);
    const engineer=pzMenuFigure(PZ_MENU,-7.5,32,'engineer',0xffb653,.92);
    hero.rotation.y=.15;medic.rotation.y=-.12;engineer.rotation.y=.2;
    // Creature lineup on the right, with the final entity towering behind them.
    pzMenuCreature(PZ_MENU,1.5,29.5,'crawler',1.05);
    pzMenuCreature(PZ_MENU,4.0,30.2,'brute',1.08);
    pzMenuCreature(PZ_MENU,6.1,30.6,'drone',.9);
    pzMenuCreature(PZ_MENU,2.8,34.2,'crawler',.78);
    const boss=new THREE.Group();boss.position.set(8.2,0,34.5);boss.scale.setScalar(1.45);PZ_MENU.add(boss);
    const shell=mat(0x21131f,.12,1,.82,.28),core=glow(0xff2552);
    sphere(boss,shell,[0,3.1,0],[1.2,1.5,.95]);
    sphere(boss,shell,[0,4.65,.05],[.7,.75,.62]);
    sphere(boss,core,[0,4.45,.76],[.48,.48,.22]);
    torus(boss,red,[0,4.45,.76],[.78,.78,.78],[Math.PI/2,0,0]);
    for(let i=0;i<8;i++){
      const a=i/8*Math.PI*2;
      const tent=new THREE.Group();tent.position.set(Math.cos(a)*.82,3.2,Math.sin(a)*.68);boss.add(tent);
      const pts=[
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(Math.cos(a)*.55,.45,Math.sin(a)*.4),
        new THREE.Vector3(Math.cos(a)*1.15,.9,Math.sin(a)*.7),
        new THREE.Vector3(Math.cos(a)*1.75,.15,Math.sin(a)*1.05)
      ];
      const curve=new THREE.CatmullRomCurve3(pts);
      const limb=new THREE.Mesh(new THREE.TubeGeometry(curve,18,.13,8,false),shell);
      tent.add(limb);
      sphere(tent,core,pts[3].toArray(),[.13,.13,.13]);
      PZ_MENU_BITS.push({type:'tentacle',mesh:tent,phase:a});
    }
    // Character and boss display rings.
    for(const [x,z,color,s] of [[-5.2,29.4,0x2aaeff,1.4],[1.5,29.5,0xff4261,1],[4,30.2,0xff4261,1],[8.2,34.5,0xff3157,2.5]]){
      const r=torus(PZ_MENU,glow(color),[x,.12,z],[s,s,s],[Math.PI/2,0,0]);
      PZ_MENU_BITS.push({type:'ring',mesh:r,phase:Math.random()*6});
    }
    // Atmosphere / radial bloom pools are subtle and do not affect collision.
    const pool=add(PZ_MENU,new THREE.CircleGeometry(7,48),new THREE.MeshBasicMaterial({color:0x164c70,transparent:true,opacity:.13,depthWrite:false}),[0,.035,30],[1,1,1],[-Math.PI/2,0,0]);
    const redPool=add(PZ_MENU,new THREE.CircleGeometry(4,40),new THREE.MeshBasicMaterial({color:0x74152b,transparent:true,opacity:.18,depthWrite:false}),[8.2,.04,34.5],[1,1,1],[-Math.PI/2,0,0]);
    PZ_MENU_BITS.push({type:'pool',mesh:pool,phase:0},{type:'pool',mesh:redPool,phase:2});
    PZ_MENU.visible=true;
  }
  const pzBaseInit=init;
  init=function(){
    pzBaseInit();
    try{pzBuildTitleHangar();}catch(err){console.warn('PZ title hangar:',err);}
  };
  const pzBaseMenu=menu;
  menu=function(){
    pzBaseMenu();
    if(PZ_MENU)PZ_MENU.visible=true;
  };
  const pzBaseStartFloor=startFloor;
  startFloor=function(n){
    if(PZ_MENU)PZ_MENU.visible=false;
    pzBaseStartFloor(n);
  };
  const pzBaseLoop=loop;
  loop=function(){
    if(PZ_MENU&&PZ_MENU.visible){
      const t=performance.now()*.001;
      for(const b of PZ_MENU_BITS){
        if(b.type==='ring')b.mesh.rotation.z=t*.42+b.phase;
        else if(b.type==='tentacle'){b.mesh.rotation.x=Math.sin(t*1.4+b.phase)*.13;b.mesh.rotation.z=Math.cos(t*1.1+b.phase)*.12;}
        else if(b.type==='lamp')b.mesh.material.opacity=.68+.22*Math.sin(t*2.2+b.phase);
        else if(b.type==='pool')b.mesh.material.opacity=.11+.05*Math.sin(t*1.5+b.phase);
      }
    }
    pzBaseLoop();
    // The original loop writes its own menu camera before rendering; render the
    // dedicated hangar view afterward so it is the visible title-screen camera.
    if(PZ_MENU&&PZ_MENU.visible){
      const t=performance.now()*.001,camT=t*.15;
      camera.position.set(Math.sin(camT)*6,3.5+Math.sin(camT*.7)*.35,39+Math.cos(camT)*1.1);
      camera.lookAt(0,2.5,31);
      renderer.render(scene,camera);
    }
  };
