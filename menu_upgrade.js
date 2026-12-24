/* PROJECT ZERO — ULTRA-WIDE MISSION CONTROL
   Expanded cinematic title screen and responsive ship-status dashboard. */
(() => {
'use strict';
const css = [
'#panel.pz-main-menu{position:fixed;inset:0;display:flex!important;align-items:center;justify-content:center;padding:clamp(12px,2.5vw,42px);overflow:hidden;background:radial-gradient(ellipse at 76% 45%,rgba(0,111,164,.2),transparent 42%),radial-gradient(ellipse at 18% 82%,rgba(255,40,78,.09),transparent 34%),linear-gradient(120deg,#020711 0%,#041321 48%,#030812 100%);backdrop-filter:none}',
'#panel.pz-main-menu:before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(22,173,231,.08) 1px,transparent 1px),linear-gradient(rgba(22,173,231,.055) 1px,transparent 1px);background-size:64px 64px;mask-image:linear-gradient(90deg,#000,transparent 95%);opacity:.46}',
'#panel.pz-main-menu:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(110,205,255,.025) 4px);mix-blend-mode:screen;opacity:.45}',
'#panel.pz-main-menu .pz-menu-shell{position:relative;z-index:2;width:min(1540px,96vw);height:min(1020px,95vh);min-height:650px;max-height:96vh;overflow:auto;padding:clamp(22px,3.1vw,48px);display:grid;grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto auto;gap:clamp(13px,1.55vw,23px);border:1px solid rgba(83,190,242,.48);border-left:4px solid #2cbcff;background:linear-gradient(135deg,rgba(3,16,29,.97),rgba(3,9,18,.96) 60%,rgba(13,8,18,.96));box-shadow:0 28px 100px rgba(0,0,0,.65),0 0 70px rgba(0,145,220,.12),inset 0 0 70px rgba(0,118,190,.08);clip-path:polygon(0 0,97.8% 0,100% 2.5%,100% 100%,2.2% 100%,0 97.5%);color:#e7f7ff}',
'#panel.pz-main-menu .pz-menu-shell:before{content:"";position:absolute;inset:0;pointer-events:none;border:1px solid rgba(120,220,255,.07);background:radial-gradient(ellipse at 85% 12%,rgba(36,164,218,.09),transparent 38%);}',
'#panel.pz-main-menu .pz-menu-shell:after{content:"";pointer-events:none;position:absolute;right:0;top:0;width:37%;height:3px;background:linear-gradient(90deg,transparent,#ff3155 72%,#ff3155);box-shadow:0 0 18px rgba(255,49,85,.5)}',
'#panel.pz-main-menu .pz-kicker{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;color:#75cbed;font-size:clamp(10px,.78vw,13px);letter-spacing:clamp(1.6px,.22vw,3.5px);font-weight:900}',
'#panel.pz-main-menu .pz-live{display:inline-flex;align-items:center;gap:10px;color:#ff899a;font-size:clamp(9px,.72vw,12px);letter-spacing:2px;white-space:nowrap}',
'#panel.pz-main-menu .pz-live i{width:10px;height:10px;border-radius:50%;background:#ff3155;box-shadow:0 0 9px #ff3155,0 0 22px rgba(255,49,85,.65);display:inline-block;animation:pzPulse 1.4s ease-in-out infinite}',
'#panel.pz-main-menu .pz-brand{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:space-between;gap:22px;padding:2px 0 18px;border-bottom:1px solid rgba(92,169,204,.22)}',
'#panel.pz-main-menu .pz-logo{font-size:clamp(56px,7vw,104px);font-weight:1000;line-height:.82;letter-spacing:-.065em;color:#f3f8ff;text-shadow:0 4px 0 #182b3b,0 0 38px rgba(45,175,255,.3);font-style:italic;white-space:nowrap}',
'#panel.pz-main-menu .pz-logo em{color:#ff3859;font-style:italic;text-shadow:0 0 28px rgba(255,35,72,.42)}',
'#panel.pz-main-menu .pz-subtitle{margin-top:17px;color:#9eb7c8;font-size:clamp(11px,1.05vw,16px);font-weight:900;letter-spacing:clamp(5px,.78vw,11px)}',
'#panel.pz-main-menu .pz-brand-mark{flex:0 0 auto;text-align:right;color:#41657b;font-weight:900;letter-spacing:3px;font-size:clamp(9px,.75vw,12px);line-height:1.9}',
'#panel.pz-main-menu .pz-brand-mark strong{display:block;color:rgba(108,196,229,.22);font-size:clamp(36px,5vw,68px);line-height:.95;letter-spacing:-3px}',
'#panel.pz-main-menu .pz-overview{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1.16fr) minmax(330px,.84fr);gap:clamp(16px,1.8vw,28px);min-height:0}',
'#panel.pz-main-menu .pz-main-column{min-width:0;display:flex;flex-direction:column;gap:clamp(12px,1.2vw,18px)}',
'#panel.pz-main-menu .pz-alert{position:relative;display:flex;align-items:center;gap:17px;padding:clamp(15px,1.7vw,24px);border:1px solid rgba(255,55,83,.46);background:linear-gradient(105deg,rgba(92,13,29,.38),rgba(16,17,27,.38));color:#ff9aa7;font-size:clamp(11px,.9vw,14px);font-weight:850;letter-spacing:1.7px;line-height:1.6;box-shadow:inset 0 0 28px rgba(255,35,65,.045)}',
'#panel.pz-main-menu .pz-alert:after{content:"";position:absolute;right:14px;top:12px;width:7px;height:7px;border-radius:50%;background:#ff3859;box-shadow:0 0 12px #ff3859}',
'#panel.pz-main-menu .pz-alert b{color:#fff;font-size:clamp(12px,1vw,16px);letter-spacing:2.5px}',
'#panel.pz-main-menu .pz-alert .pz-warning{flex:0 0 auto;font-size:clamp(28px,3vw,42px);color:#ff4968;text-shadow:0 0 20px #ff3458}',
'#panel.pz-main-menu .pz-section{margin:2px 0 0;color:#7e9aac;font-size:clamp(10px,.8vw,13px);font-weight:900;letter-spacing:3.2px}',
'#panel.pz-main-menu .pz-primary{position:relative;width:100%;min-height:clamp(74px,8vh,100px);margin:0;padding:0 clamp(20px,2.4vw,36px);display:flex;align-items:center;justify-content:space-between;gap:15px;border:1px solid #54d2ff;background:linear-gradient(105deg,#137da8,#09405e 58%,#071c30);color:#fff;font-size:clamp(17px,1.55vw,24px);font-weight:950;letter-spacing:3.2px;text-align:left;box-shadow:0 0 34px rgba(23,169,230,.2),inset 0 0 26px rgba(88,213,255,.13);transition:transform .18s,filter .18s,box-shadow .18s}',
'#panel.pz-main-menu .pz-primary:before{content:"";position:absolute;inset:5px;border:1px solid rgba(168,236,255,.2);pointer-events:none}',
'#panel.pz-main-menu .pz-primary span:last-child{font-size:clamp(28px,3vw,42px);color:#9ceaff;text-shadow:0 0 16px rgba(90,220,255,.75)}',
'#panel.pz-main-menu .pz-primary:hover{background:linear-gradient(105deg,#1c9ac5,#0b5278);color:#fff;transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 0 42px rgba(23,169,230,.32),inset 0 0 26px rgba(88,213,255,.2)}',
'#panel.pz-main-menu .pz-secondary{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin:0}',
'#panel.pz-main-menu .pz-secondary button{width:100%;min-height:clamp(56px,6vh,72px);margin:0;padding:12px 16px;border:1px solid rgba(112,172,202,.4);background:linear-gradient(100deg,rgba(9,31,48,.92),rgba(5,17,29,.92));color:#c2deeb;font-size:clamp(11px,.9vw,14px);font-weight:900;letter-spacing:1.8px;text-align:left;transition:all .16s}',
'#panel.pz-main-menu .pz-secondary button:disabled{opacity:.28}',
'#panel.pz-main-menu .pz-secondary button:hover:not(:disabled){border-color:#4bcaff;background:linear-gradient(100deg,rgba(14,82,113,.94),rgba(7,35,54,.96));color:#fff;transform:translateY(-1px);box-shadow:0 0 18px rgba(30,170,225,.12)}',
'#panel.pz-main-menu .pz-save{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;margin-top:auto;padding:clamp(15px,1.5vw,21px);border:1px solid rgba(79,155,190,.34);background:linear-gradient(100deg,rgba(5,26,41,.83),rgba(4,15,25,.74))}',
'#panel.pz-main-menu .pz-save small{display:block;color:#7798ab;font-size:clamp(9px,.72vw,11px);letter-spacing:2.6px;font-weight:900}',
'#panel.pz-main-menu .pz-save strong{display:block;margin-top:7px;color:#e5f7ff;font-size:clamp(15px,1.45vw,22px);letter-spacing:1.4px}',
'#panel.pz-main-menu .pz-save .pz-save-value{color:#53d5ff;font-size:clamp(12px,1.1vw,17px);font-weight:950;text-align:right;white-space:nowrap}',
'#panel.pz-main-menu .pz-objective{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}',
'#panel.pz-main-menu .pz-objective div{min-height:95px;padding:clamp(11px,1.1vw,16px);border:1px solid rgba(64,170,216,.15);border-top:2px solid rgba(64,190,240,.57);background:linear-gradient(180deg,rgba(10,44,66,.54),rgba(3,12,21,.35));color:#91b2c5;font-size:clamp(9px,.72vw,11px);line-height:1.7;letter-spacing:1px}',
'#panel.pz-main-menu .pz-objective b{display:block;margin-bottom:7px;color:#e4f8ff;font-size:clamp(10px,.85vw,13px);letter-spacing:1.4px}',
'#panel.pz-main-menu .pz-side-column{display:grid;grid-template-rows:1fr auto;gap:12px;min-width:0}',
'#panel.pz-main-menu .pz-intel{position:relative;overflow:hidden;padding:clamp(18px,1.8vw,27px);border:1px solid rgba(74,174,218,.42);border-right:3px solid #ff3858;background:radial-gradient(ellipse at 82% 32%,rgba(0,162,220,.15),transparent 45%),linear-gradient(135deg,rgba(3,22,37,.9),rgba(3,9,18,.92));box-shadow:0 12px 38px rgba(0,0,0,.3);color:#cde8f5}',
'#panel.pz-main-menu .pz-intel-head{display:flex;justify-content:space-between;gap:10px;color:#75c8e7;font-size:clamp(10px,.82vw,13px);font-weight:950;letter-spacing:2.4px}',
'#panel.pz-main-menu .pz-intel h3{margin:13px 0 5px;color:#fff;font-size:clamp(17px,1.65vw,25px);letter-spacing:1.8px}',
'#panel.pz-main-menu .pz-intel p{margin:10px 0 0;color:#91afc0;font-size:clamp(10px,.82vw,13px);line-height:2;letter-spacing:1.1px}',
'#panel.pz-main-menu .pz-radar{position:relative;width:min(190px,44%);aspect-ratio:1;float:right;margin:9px 0 14px 14px;border:1px solid rgba(65,198,245,.4);border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 20%,rgba(60,188,238,.12) 20.5% 21%,transparent 21.5% 40%),linear-gradient(90deg,transparent 49.5%,rgba(75,203,246,.3) 50%,transparent 50.5%),linear-gradient(transparent 49.5%,rgba(75,203,246,.3) 50%,transparent 50.5%);box-shadow:0 0 28px rgba(0,160,225,.1),inset 0 0 25px rgba(0,170,220,.08)}',
'#panel.pz-main-menu .pz-radar:before{content:"";position:absolute;inset:7%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 76%,rgba(51,218,255,.27) 88%,transparent 100%);animation:pzRadar 5s linear infinite}',
'#panel.pz-main-menu .pz-radar:after{content:"";position:absolute;left:64%;top:31%;width:7px;height:7px;border-radius:50%;background:#ff4364;box-shadow:0 0 12px 3px #ff3155,0 0 28px #ff3155}',
'#panel.pz-main-menu .pz-intel-line{height:5px;margin-top:16px;background:linear-gradient(90deg,#ff3455 0 71%,rgba(255,255,255,.13) 71%);box-shadow:0 0 12px rgba(255,45,77,.18)}',
'#panel.pz-main-menu .pz-telemetry{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:13px}',
'#panel.pz-main-menu .pz-telemetry div{padding:10px 11px;border:1px solid rgba(77,162,195,.2);background:rgba(4,18,30,.58)}',
'#panel.pz-main-menu .pz-telemetry small{display:block;color:#6f9db2;font-size:8px;font-weight:900;letter-spacing:1.8px}',
'#panel.pz-main-menu .pz-telemetry b{display:block;margin-top:5px;color:#d8f5ff;font-size:clamp(13px,1.15vw,17px);letter-spacing:1px}',
'#panel.pz-main-menu .pz-directive{padding:15px 17px;border:1px solid rgba(85,163,194,.24);background:linear-gradient(110deg,rgba(5,24,39,.74),rgba(4,12,22,.74))}',
'#panel.pz-main-menu .pz-directive small{color:#70b8d6;font-size:9px;letter-spacing:2.2px;font-weight:950}',
'#panel.pz-main-menu .pz-directive strong{display:block;margin-top:5px;color:#e9f8ff;font-size:14px;letter-spacing:1.1px}',
'#panel.pz-main-menu .pz-directive p{margin:5px 0 0;color:#7f9bac;font-size:10px;line-height:1.6}',
'#panel.pz-main-menu .pz-controls{position:relative;z-index:1;margin-top:0;padding:14px 0 0;border-top:1px solid rgba(100,160,190,.22);color:#86a7b8;font-size:clamp(9px,.75vw,12px);line-height:1.9;letter-spacing:.6px}',
'#panel.pz-main-menu .pz-controls strong{color:#d0effc;letter-spacing:2px}',
'#panel.pz-main-menu .pz-bottom{position:relative;z-index:1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:4px;color:#52768b;font-size:clamp(8px,.64vw,10px);letter-spacing:2px}',
'@keyframes pzPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.78)}}',
'@keyframes pzRadar{to{transform:rotate(360deg)}}',
'@media(max-width:980px){#panel.pz-main-menu .pz-menu-shell{width:min(980px,97vw);height:96vh;min-height:0;padding:22px;gap:13px}#panel.pz-main-menu .pz-overview{grid-template-columns:minmax(0,1fr) minmax(270px,.75fr)}#panel.pz-main-menu .pz-brand-mark{display:none}}',
'@media(max-width:760px){#panel.pz-main-menu{padding:7px}#panel.pz-main-menu .pz-menu-shell{width:100%;height:98vh;max-height:98vh;padding:19px 15px;gap:12px;clip-path:none}#panel.pz-main-menu .pz-overview{grid-template-columns:1fr;gap:12px}#panel.pz-main-menu .pz-side-column{grid-template-columns:1fr 1fr;grid-template-rows:auto;gap:9px}#panel.pz-main-menu .pz-logo{font-size:clamp(44px,10vw,68px)}#panel.pz-main-menu .pz-intel{padding:14px}#panel.pz-main-menu .pz-radar{width:34%}#panel.pz-main-menu .pz-intel p{font-size:9px}#panel.pz-main-menu .pz-directive{align-self:stretch;display:flex;flex-direction:column;justify-content:center}}',
'@media(max-width:480px){#panel.pz-main-menu .pz-menu-shell{padding:15px 11px}#panel.pz-main-menu .pz-kicker{font-size:8px;letter-spacing:1px}#panel.pz-main-menu .pz-live{font-size:8px;letter-spacing:1px}#panel.pz-main-menu .pz-logo{font-size:clamp(39px,10vw,50px)}#panel.pz-main-menu .pz-subtitle{font-size:9px;letter-spacing:4px;margin-top:11px}#panel.pz-main-menu .pz-alert{padding:12px;gap:10px;font-size:9px;letter-spacing:.8px}#panel.pz-main-menu .pz-alert b{font-size:10px}#panel.pz-main-menu .pz-secondary{gap:7px}#panel.pz-main-menu .pz-secondary button{min-height:48px;padding:9px 8px;font-size:9px;letter-spacing:.7px}#panel.pz-main-menu .pz-save{padding:12px}#panel.pz-main-menu .pz-save strong{font-size:12px}#panel.pz-main-menu .pz-save .pz-save-value{font-size:10px}#panel.pz-main-menu .pz-objective{gap:5px}#panel.pz-main-menu .pz-objective div{min-height:75px;padding:8px 6px;font-size:8px;letter-spacing:0}#panel.pz-main-menu .pz-objective b{font-size:8px;letter-spacing:.4px}#panel.pz-main-menu .pz-side-column{grid-template-columns:1fr}#panel.pz-main-menu .pz-intel{min-height:180px}#panel.pz-main-menu .pz-directive{display:none}#panel.pz-main-menu .pz-controls{font-size:8px;line-height:1.7}#panel.pz-main-menu .pz-bottom{font-size:7px;letter-spacing:1px}}',
'@media(max-height:760px) and (min-width:761px){#panel.pz-main-menu .pz-menu-shell{height:96vh;min-height:0;padding:18px 28px;gap:10px}#panel.pz-main-menu .pz-logo{font-size:clamp(48px,5.5vw,72px)}#panel.pz-main-menu .pz-subtitle{margin-top:9px}#panel.pz-main-menu .pz-primary{min-height:58px}#panel.pz-main-menu .pz-secondary button{min-height:46px}#panel.pz-main-menu .pz-objective div{min-height:70px;padding:8px}#panel.pz-main-menu .pz-intel{padding:14px}#panel.pz-main-menu .pz-controls{padding-top:8px}}'
].join('\n');
const style=document.createElement('style');style.id='pz-menu-upgrade-style';style.textContent=css;document.head.appendChild(style);
const basePanel=panel;
panel=function(html){const node=$('panel');if(node)node.classList.remove('pz-main-menu');basePanel(html)};
const baseMenu=menu;
menu=function(){
 baseMenu();
 const node=$('panel');if(!node)return;
 let save={};try{save=JSON.parse(localStorage.getItem(SK)||'{}')||{}}catch(e){}
 const saved=hasSave(),floor=Math.max(1,Math.min(20,Number(save.floor)||1));
 const kills=Math.max(0,Number(save.kills)||0),logs=Array.isArray(save.logs)?save.logs.length:0;
 const endings=Array.isArray(save.endings)?save.endings.length:0;
 node.innerHTML=
  '<section class="pz-menu-shell">'+
   '<div class="pz-kicker"><span>ORBITAL RESEARCH VESSEL / PZ-2197</span><span class="pz-live"><i></i> CONTAINMENT FAILURE</span></div>'+
   '<header class="pz-brand"><div><div class="pz-logo">PROJECT <em>ZERO</em></div><div class="pz-subtitle">THE LAST ESCAPE</div></div><div class="pz-brand-mark">CLASSIFIED RESEARCH DIVISION<strong>2197</strong>FACILITY STATUS / CRITICAL</div></header>'+
   '<div class="pz-overview">'+
    '<section class="pz-main-column">'+
     '<div class="pz-alert"><span class="pz-warning">▲</span><span><b>CRITICAL SYSTEM ALERT</b><br>UNKNOWN ORGANIC SIGNAL DETECTED · EVACUATION ROUTE OPEN</span></div>'+
     '<div class="pz-section">MISSION CONTROL / SELECT OPERATION</div>'+
     '<button class="pz-primary" onclick="newGame()"><span>▶ &nbsp; NEW OPERATION</span><span>↗</span></button>'+
     '<div class="pz-secondary">'+
      '<button onclick="cont()" '+(saved?'':'disabled')+'>⟳ &nbsp; CONTINUE</button>'+
      '<button onclick="showLogs(1)">▤ &nbsp; RESEARCH LOGS</button>'+
      '<button onclick="settings(1)">⚙ &nbsp; SYSTEM SETTINGS</button>'+
      '<button onclick="showLogs(1)">◈ &nbsp; DATABASE</button>'+
     '</div>'+
     '<div class="pz-save"><div><small>'+(saved?'LAST KNOWN CHECKPOINT':'NO ACTIVE SAVE DATA')+'</small><strong>'+(saved?'SECTOR '+String(floor).padStart(2,'0')+' / '+(floor===20?'ZERO CORE':'RESEARCH DECK'):'READY FOR FIRST DEPLOYMENT')+'</strong></div><div class="pz-save-value">'+(saved?'KILLS '+kills:'NEW GAME')+'</div></div>'+
     '<div class="pz-objective"><div><b>01 / SURVIVE</b>Hostile lifeforms detected</div><div><b>02 / INVESTIGATE</b>Recover crew research logs</div><div><b>03 / ESCAPE</b>Reach the lower deck</div></div>'+
    '</section>'+
    '<aside class="pz-side-column">'+
     '<div class="pz-intel"><div class="pz-intel-head"><span>LIVE SHIP STATUS</span><span>2197.05</span></div><div class="pz-radar"></div><h3>SECTOR B1 — STORAGE BAY</h3><p>POWER GRID: UNSTABLE<br>CREW TRANSPONDERS: 04 SIGNALS<br>BIOSIGNATURES: MULTIPLE HOSTILE CONTACTS</p><div class="pz-intel-line"></div><div class="pz-telemetry"><div><small>REACTOR OUTPUT</small><b>37.8 MW</b></div><div><small>HULL INTEGRITY</small><b>64.2%</b></div><div><small>OXYGEN SUPPLY</small><b>02:41:09</b></div><div><small>THREAT LEVEL</small><b style="color:#ff7890">SEVERE</b></div></div></div>'+
     '<div class="pz-directive"><small>PRIORITY DIRECTIVE / 01</small><strong>LOCATE THE EVACUATION LIFT</strong><p>Recover crew data, secure the research sector, and reach the lower deck before containment collapses.</p></div>'+
    '</aside>'+
   '</div>'+
   '<div class="pz-controls"><strong>FIELD CONTROLS</strong><br>WASD MOVE &nbsp; · &nbsp; MOUSE AIM / FIRE &nbsp; · &nbsp; R RELOAD &nbsp; · &nbsp; SHIFT DODGE<br>SPACE JUMP &nbsp; · &nbsp; F INTERACT &nbsp; · &nbsp; Q TIME BREAK &nbsp; · &nbsp; E SHIELD &nbsp; · &nbsp; X OVERLOAD</div>'+
   '<div class="pz-bottom"><span>PROJECT ZERO / INTERNAL USE ONLY</span><span>ENDINGS '+endings+'/3 · RESEARCH LOGS '+logs+'/10</span><span>VESSEL ID / PZ-2197</span></div>'+
  '</section>';
 node.classList.add('pz-main-menu');node.style.display='flex';
};
const baseLoop=loop;
loop=function(){
 baseLoop();
 if(G&&G.state==='menu'&&renderer&&camera){
  const t=performance.now()*.00012;
  camera.fov=54;camera.updateProjectionMatrix();
  camera.position.set(1.6+Math.sin(t)*1.4,7.2+Math.sin(t*.7)*.18,55.5);
  camera.lookAt(1.4,3.55,31.4);
  renderer.render(scene,camera);
 }
};
})();