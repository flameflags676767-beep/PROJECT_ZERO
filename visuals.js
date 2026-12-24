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

  // Dedicated 3D roster hangar for the title screen.
  // It is cosmetic only and stays hidden during actual gameplay.
  let PZ_TITLE_SCENE=null, PZ_TITLE_ANIM=[];
  function titleHumanoid(parent,x,z,kind,accent,scale){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale||1);parent.add(g);
    const suit=mat(0x141e29,.08,1,.9,.26),plate=mat(0x45596a,.08,1,.86,.3),light=glow(accent);
    sphere(g,suit,[0,1.83,0],[.22,.26,.22]);
    sphere(g,mat(0x071827,.7,1,.95,.12),[0,1.85,.16],[.19,.12,.09]);
    box(g,light,[0,1.88,.25],[.24,.04,.025]);
    box(g,suit,[0,1.27,0],[.58,.72,.34]);
    box(g,plate,[0,1.47,.18],[.49,.3,.12]);
    box(g,light,[0,1.43,.25],[.22,.04,.025]);
    box(g,suit,[0,1.23,-.25],[.45,.5,.2]);
    box(g,plate,[0,1.04,.19],[.38,.12,.08]);
    box(g,suit,[0,1.43,-.32],[.44,.58,.23]);
    for(const s of [-1,1]){
      box(g,suit,[s*.39,1.36,0],[.25,.42,.28],[0,0,s*.12]);
      box(g,plate,[s*.39,1.19,.12],[.21,.13,.2]);
      box(g,suit,[s*.17,.56,0],[.24,.72,.25]);
      box(g,plate,[s*.17,.3,.13],[.25,.2,.29]);
      box(g,light,[s*.17,.49,.28],[.1,.045,.02]);
      box(g,suit,[s*.17,.07,.11],[.34,.14,.46]);
      box(g,plate,[s*.16,1.43,-.46],[.065,.36,.03]);
      box(g,light,[s*.16,1.43,-.48],[.033,.24,.015]);
    }
    if(kind==='medic'){
      box(g,glow(0xe8f7ff),[.34,1.33,.14],[.1,.24,.04]);
      box(g,glow(0xff4561),[.34,1.33,.17],[.035,.13,.02]);
    }
    if(kind==='captain') box(g,plate,[0,2.02,0],[.34,.07,.3]);
    const ring=torus(g,glow(accent),[0,.12,0],[.68,.68,.68],[Math.PI/2,0,0]);
    PZ_TITLE_ANIM.push({kind:'ring',mesh:ring,phase:Math.random()*6});
    return g;
  }
  function titleCreature(parent,x,z,type,scale){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale||1);parent.add(g);
    const hide=mat(0x171d27,.07,1,.85,.38),flesh=mat(0x392b36,.08,1,.72,.36),red=glow(0xff3157);
    if(type==='crawler'){
      sphere(g,hide,[0,.58,0],[.72,.37,.96]);
      sphere(g,flesh,[0,.82,.57],[.36,.32,.4]);
      sphere(g,red,[0,.87,.9],[.19,.12,.08]);
      for(let i=0;i<4;i++){
        const side=i%2?1:-1,front=i<2?1:-1;
        const leg=new THREE.Group();leg.position.set(side*.4,.53,front*.35);g.add(leg);
        box(leg,flesh,[side*.3,-.04,front*.27],[.12,.12,.58],[front*.2,0,side*.3]);
        sphere(leg,hide,[side*.62,-.12,front*.55],[.13,.11,.14]);
      }
    }else if(type==='drone'){
      sphere(g,hide,[0,1.5,0],[.52,.48,.52]);
      sphere(g,red,[0,1.5,.47],[.23,.23,.12]);
      torus(g,flesh,[0,1.5,0],[.82,.82,.82],[Math.PI/2,0,0]);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        box(g,flesh,[Math.cos(a)*.82,1.48,Math.sin(a)*.82],[.14,.12,.66],[0,-a,0]);
      }
    }else{
      sphere(g,hide,[0,1.7,0],[.68,.96,.5]);
      sphere(g,flesh,[0,2.57,.05],[.43,.46,.4]);
      sphere(g,red,[0,2.6,.42],[.25,.12,.08]);
      for(const s of [-1,1]){
        box(g,flesh,[s*.76,1.72,0],[.4,1.1,.4],[0,0,s*.18]);
        box(g,hide,[s*.28,.54,0],[.35,.9,.4]);
      }
      if(type==='brute') box(g,flesh,[0,1.72,.42],[.85,.48,.18]);
    }
    const base=add(g,new THREE.CylinderGeometry(.92,.98,.24,24),mat(0x152a38,.06,1,.88,.28),[0,.12,0],[1,1,1]);
    const halo=torus(g,glow(0xff3a5e),[0,.27,0],[1,.94,1],[Math.PI/2,0,0]);
    PZ_TITLE_ANIM.push({kind:'ring',mesh:halo,phase:Math.random()*6});
    return g;
  }
  function buildPZTitleScene(){
    if(PZ_TITLE_SCENE)return;
    const root=new THREE.Group();PZ_TITLE_SCENE=root;scene.add(root);
    const floor=mat(0x0b1722,.04,1,.92,.23),steel=mat(0x1c2b39,.05,1,.9,.28);
    const cyan=glow(0x38bdff),pink=glow(0xff315b);
    add(root,new THREE.PlaneGeometry(34,24),floor,[0,0,30],[1,1,1],[-Math.PI/2,0,0]);
    for(let x=-16;x<=16;x+=2)box(root,mat(0x243645),[x,.018,30],[.025,.025,23]);
    for(let z=19;z<=41;z+=2)box(root,mat(0x243645),[0,.02,z],[33,.025,.025]);
    // Hangar wall, ceiling ribs and overhead strip lights.
    box(root,steel,[0,5.4,42],[34,10.8,.6]);
    box(root,mat(0x101c29),[0,10.9,35],[34,.35,14]);
    for(let x=-15;x<=15;x+=5){
      box(root,steel,[x,6.3,41.5],[.32,8.5,.32]);
      box(root,cyan,[x,10.65,41.15],[1.6,.06,.08]);
      box(root,steel,[x,10.35,31],[.18,.18,20]);
      box(root,cyan,[x,10.22,31],[1.35,.035,.28]);
    }
    box(root,steel,[0,9.1,41.4],[31,.26,.5]);
    box(root,pink,[0,9.25,41.08],[7,.05,.04]);
    // Logo sign generated as a texture so it remains crisp at different sizes.
    const c=document.createElement('canvas');c.width=1024;c.height=256;
    const ctx=c.getContext('2d'),grad=ctx.createLinearGradient(0,0,1024,0);
    grad.addColorStop(0,'#061522');grad.addColorStop(.72,'#0b1b2a');grad.addColorStop(1,'#260b19');
    ctx.fillStyle=grad;ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#46bfff';ctx.lineWidth=6;ctx.strokeRect(8,8,1008,240);
    ctx.fillStyle='#f1f7ff';ctx.font='italic 900 104px Arial';ctx.fillText('PROJECT ZERO',38,132);
    ctx.fillStyle='#ff3157';ctx.fillRect(815,50,142,12);ctx.fillRect(854,75,104,12);
    ctx.fillStyle='#9cdfff';ctx.font='bold 36px Arial';ctx.fillText('THE LAST ESCAPE',46,196);
    const logo=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));
    logo.position.set(0,7.65,41.12);root.add(logo);
    // Lighting: cool blue hangar light with one red boss accent.
    root.add(new THREE.HemisphereLight(0x6999c8,0x080b12,1.15));
    for(const [x,color,intensity] of [[-12,0x2e9fff,2.8],[0,0x9edfff,3.4],[12,0x2e9fff,2.7],[8,0xff3157,2.1]]){
      const light=new THREE.PointLight(color,intensity,25,1.7);light.position.set(x,7,29);root.add(light);
      const lamp=box(root,glow(color),[x,10.15,29],[1.7,.07,.55]);
      PZ_TITLE_ANIM.push({kind:'lamp',mesh:lamp,phase:Math.random()*6});
    }
    // Crew / player character lineup.
    const captain=titleHumanoid(root,-5.6,29.5,'captain',0x32bfff,1.22);
    const medic=titleHumanoid(root,-2.9,31.4,'medic',0x8ceaff,.92);
    const engineer=titleHumanoid(root,-8.0,31.9,'engineer',0xffbd62,.91);
    captain.rotation.y=.16;medic.rotation.y=-.1;engineer.rotation.y=.2;
    // Monster lineup and a large multi-tentacle final entity.
    titleCreature(root,1.2,29.4,'crawler',1.05);
    titleCreature(root,4.0,30.2,'brute',1.08);
    titleCreature(root,6.1,30.6,'drone',.92);
    titleCreature(root,2.6,34.2,'crawler',.76);
    const boss=new THREE.Group();boss.position.set(8.5,0,34.4);boss.scale.setScalar(1.42);root.add(boss);
    const shell=mat(0x21131f,.12,1,.82,.28);
    sphere(boss,shell,[0,3.15,0],[1.2,1.5,.95]);
    sphere(boss,shell,[0,4.65,.04],[.7,.75,.62]);
    sphere(boss,pink,[0,4.47,.76],[.48,.48,.22]);
    torus(boss,pink,[0,4.47,.76],[.78,.78,.78],[Math.PI/2,0,0]);
    for(let i=0;i<8;i++){
      const a=i/8*Math.PI*2,tentacle=new THREE.Group();
      tentacle.position.set(Math.cos(a)*.82,3.2,Math.sin(a)*.68);boss.add(tentacle);
      const points=[
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(Math.cos(a)*.55,.42,Math.sin(a)*.4),
        new THREE.Vector3(Math.cos(a)*1.12,.88,Math.sin(a)*.72),
        new THREE.Vector3(Math.cos(a)*1.72,.15,Math.sin(a)*1.05)
      ];
      const curve=new THREE.CatmullRomCurve3(points);
      tentacle.add(new THREE.Mesh(new THREE.TubeGeometry(curve,18,.13,8,false),shell));
      sphere(tentacle,pink,points[3].toArray(),[.13,.13,.13]);
      PZ_TITLE_ANIM.push({kind:'tentacle',mesh:tentacle,phase:a});
    }
    // Glowing display rings and subtle pools reflect the characters on the floor.
    for(const [x,z,color,size] of [[-5.6,29.5,0x29aaff,1.4],[1.2,29.4,0xff4261,1],[4,30.2,0xff4261,1],[8.5,34.4,0xff3157,2.4]]){
      const ring=torus(root,glow(color),[x,.12,z],[size,size,size],[Math.PI/2,0,0]);
      PZ_TITLE_ANIM.push({kind:'ring',mesh:ring,phase:Math.random()*6});
    }
    const pool=add(root,new THREE.CircleGeometry(7,48),new THREE.MeshBasicMaterial({color:0x164c70,transparent:true,opacity:.13,depthWrite:false}),[0,.035,30],[1,1,1],[-Math.PI/2,0,0]);
    const redPool=add(root,new THREE.CircleGeometry(4,40),new THREE.MeshBasicMaterial({color:0x74152b,transparent:true,opacity:.18,depthWrite:false}),[8.5,.04,34.4],[1,1,1],[-Math.PI/2,0,0]);
    PZ_TITLE_ANIM.push({kind:'pool',mesh:pool,phase:0},{kind:'pool',mesh:redPool,phase:2});
    root.visible=true;
  }
  const pzInitBeforeTitle=init;
  init=function(){pzInitBeforeTitle();try{buildPZTitleScene();}catch(err){console.warn('PZ title scene:',err);}};
  const pzMenuBeforeTitle=menu;
  menu=function(){pzMenuBeforeTitle();if(PZ_TITLE_SCENE)PZ_TITLE_SCENE.visible=true;};
  const pzStartFloorBeforeTitle=startFloor;
  startFloor=function(n){if(PZ_TITLE_SCENE)PZ_TITLE_SCENE.visible=false;pzStartFloorBeforeTitle(n);};
  const pzLoopBeforeTitle=loop;
  loop=function(){
    if(PZ_TITLE_SCENE&&PZ_TITLE_SCENE.visible){
      const t=performance.now()*.001;
      for(const item of PZ_TITLE_ANIM){
        if(item.kind==='ring')item.mesh.rotation.z=t*.42+item.phase;
        else if(item.kind==='tentacle'){item.mesh.rotation.x=Math.sin(t*1.4+item.phase)*.13;item.mesh.rotation.z=Math.cos(t*1.1+item.phase)*.12;}
        else if(item.kind==='lamp')item.mesh.material.opacity=.68+.22*Math.sin(t*2.2+item.phase);
        else if(item.kind==='pool')item.mesh.material.opacity=.11+.05*Math.sin(t*1.5+item.phase);
      }
    }
    pzLoopBeforeTitle();
    // Keep the title-stage camera after the base game's menu camera update.
    if(PZ_TITLE_SCENE&&PZ_TITLE_SCENE.visible){
      const t=performance.now()*.001,a=t*.15;
      camera.position.set(Math.sin(a)*6,3.5+Math.sin(a*.7)*.35,39+Math.cos(a)*1.1);
      camera.lookAt(0,2.5,31);
      renderer.render(scene,camera);
    }
  };
