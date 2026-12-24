/* PROJECT ZERO — MAIN MENU / TITLE PRESENTATION */
(() => {
'use strict';
const css=[
'#panel.pz-main-menu{display:flex!important;align-items:stretch;justify-content:flex-start;padding:clamp(14px,2.7vw,42px);overflow:hidden;background:linear-gradient(90deg,rgba(1,5,12,.96) 0%,rgba(2,9,18,.9) 25%,rgba(2,9,18,.46) 48%,rgba(1,4,10,.08) 74%,rgba(1,4,10,.12) 100%);backdrop-filter:none}',
'#panel.pz-main-menu:before{content:"";position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,#37c8ff 0%,#2476a6 28%,transparent 65%,#ff3155 100%);opacity:.9}',
'#panel.pz-main-menu .pz-menu-shell{position:relative;z-index:2;width:min(470px,37vw);min-width:350px;max-width:92vw;height:100%;max-height:100%;overflow:auto;padding:clamp(22px,2.2vw,34px);border:1px solid rgba(83,190,242,.46);border-left:3px solid #2cbcff;background:linear-gradient(145deg,rgba(3,14,26,.96),rgba(3,8,16,.93) 68%,rgba(14,8,17,.92));box-shadow:0 20px 70px rgba(0,0,0,.55),inset 0 0 45px rgba(0,118,190,.09);clip-path:polygon(0 0,96% 0,100% 4%,100% 100%,4% 100%,0 96%);color:#e7f7ff}',
'#panel.pz-main-menu .pz-menu-shell:after{content:"";pointer-events:none;position:absolute;right:0;top:0;width:34%;height:2px;background:linear-gradient(90deg,transparent,#ff3155)}',
'#panel.pz-main-menu .pz-kicker{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#75cbed;font-size:10px;letter-spacing:2.2px;font-weight:800}',
'#panel.pz-main-menu .pz-live{display:inline-flex;align-items:center;gap:7px;color:#ff899a;font-size:9px;letter-spacing:1.5px;white-space:nowrap}',
'#panel.pz-main-menu .pz-live i{width:7px;height:7px;border-radius:50%;background:#ff3155;box-shadow:0 0 10px #ff3155;display:inline-block}',
'#panel.pz-main-menu .pz-logo{margin-top:24px;font-size:clamp(34px,3.5vw,51px);font-weight:950;line-height:.9;letter-spacing:-1.8px;color:#f3f8ff;text-shadow:0 3px 0 #182b3b,0 0 24px rgba(45,175,255,.28);font-style:italic}',
'#panel.pz-main-menu .pz-logo em{color:#ff3859;font-style:italic;text-shadow:0 0 20px rgba(255,35,72,.35)}',
'#panel.pz-main-menu .pz-subtitle{margin-top:10px;color:#9eb7c8;font-size:10px;font-weight:800;letter-spacing:7px}',
'#panel.pz-main-menu .pz-alert{display:flex;align-items:center;gap:10px;margin:24px 0 20px;padding:12px 13px;border:1px solid rgba(255,55,83,.35);background:linear-gradient(90deg,rgba(92,13,29,.3),rgba(16,17,27,.16));color:#ff9aa7;font-size:10px;font-weight:800;letter-spacing:1.45px}',
'#panel.pz-main-menu .pz-alert b{color:#fff;font-size:10px}',
'#panel.pz-main-menu .pz-alert .pz-warning{font-size:20px;color:#ff4968;text-shadow:0 0 12px #ff3458}',
'#panel.pz-main-menu .pz-section{margin:0 0 9px;color:#7e9aac;font-size:9px;font-weight:800;letter-spacing:2.8px}',
'#panel.pz-main-menu .pz-primary{position:relative;width:100%;min-height:54px;margin:0;padding:0 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid #54d2ff;background:linear-gradient(100deg,#11678f,#07304b 65%,#071c30);color:#fff;font-size:13px;font-weight:900;letter-spacing:2px;text-align:left;box-shadow:0 0 24px rgba(23,169,230,.2),inset 0 0 18px rgba(88,213,255,.11)}',
'#panel.pz-main-menu .pz-primary span:last-child{font-size:22px;color:#8be4ff}',
'#panel.pz-main-menu .pz-primary:hover{background:linear-gradient(100deg,#1d8fba,#0a4262);color:#fff;transform:translateY(-1px)}',
'#panel.pz-main-menu .pz-secondary{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:9px}',
'#panel.pz-main-menu .pz-secondary button{width:100%;min-height:43px;margin:0;padding:9px 11px;border:1px solid rgba(112,172,202,.38);background:rgba(9,27,42,.8);color:#b9d4e2;font-size:10px;font-weight:800;letter-spacing:1.2px;text-align:left}',
'#panel.pz-main-menu .pz-secondary button:disabled{opacity:.28}',
'#panel.pz-main-menu .pz-secondary button:hover:not(:disabled){border-color:#4bcaff;background:rgba(14,67,93,.86);color:#fff}',
'#panel.pz-main-menu .pz-save{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin-top:18px;padding:12px 13px;border:1px solid rgba(79,155,190,.28);background:rgba(5,22,34,.68)}',
'#panel.pz-main-menu .pz-save small{display:block;color:#7798ab;font-size:8px;letter-spacing:2px;font-weight:800}',
'#panel.pz-main-menu .pz-save strong{display:block;margin-top:5px;color:#e5f7ff;font-size:14px;letter-spacing:1px}',
'#panel.pz-main-menu .pz-save .pz-save-value{color:#53d5ff;font-size:12px;font-weight:900;text-align:right}',
'#panel.pz-main-menu .pz-objective{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}',
'#panel.pz-main-menu .pz-objective div{padding:10px 7px;border-top:1px solid rgba(64,170,216,.4);background:linear-gradient(180deg,rgba(10,37,55,.45),transparent);color:#83a8bd;font-size:8px;line-height:1.6;letter-spacing:1.1px}',
'#panel.pz-main-menu .pz-objective b{display:block;margin-bottom:4px;color:#dff7ff;font-size:9px;letter-spacing:1.3px}',
'#panel.pz-main-menu .pz-controls{margin-top:17px;padding-top:13px;border-top:1px solid rgba(100,160,190,.2);color:#7594a7;font-size:9px;line-height:1.9;letter-spacing:.4px}',
'#panel.pz-main-menu .pz-controls strong{color:#c4e7f7;letter-spacing:1px}',
'#panel.pz-main-menu .pz-bottom{display:flex;justify-content:space-between;gap:10px;margin-top:15px;color:#496b80;font-size:8px;letter-spacing:1.6px}',
'#panel.pz-main-menu .pz-intel{position:absolute;z-index:1;right:clamp(18px,3vw,44px);bottom:clamp(18px,3vw,42px);width:min(310px,28vw);padding:15px 17px;border:1px solid rgba(74,174,218,.38);border-right:3px solid #ff3858;background:linear-gradient(120deg,rgba(2,13,24,.84),rgba(3,7,14,.72));box-shadow:0 12px 38px rgba(0,0,0,.3);color:#cde8f5}',
'#panel.pz-main-menu .pz-intel-head{display:flex;justify-content:space-between;color:#75c8e7;font-size:9px;font-weight:900;letter-spacing:2px}',
'#panel.pz-main-menu .pz-intel h3{margin:10px 0 7px;color:#fff;font-size:17px;letter-spacing:1.5px}',
'#panel.pz-main-menu .pz-intel p{margin:0;color:#8da9ba;font-size:9px;line-height:1.7}',
'#panel.pz-main-menu .pz-intel-line{height:3px;margin-top:12px;background:linear-gradient(90deg,#ff3455 0 71%,rgba(255,255,255,.13) 71%)}',
'@media(max-width:800px){#panel.pz-main-menu{padding:10px;background:linear-gradient(90deg,rgba(1,6,13,.96),rgba(1,7,15,.78))}#panel.pz-main-menu .pz-menu-shell{width:min(430px,100%);min-width:0;padding:20px}#panel.pz-main-menu .pz-intel{display:none}#panel.pz-main-menu .pz-logo{font-size:38px}}',
'@media(max-height:670px){#panel.pz-main-menu .pz-menu-shell{padding:15px 20px}#panel.pz-main-menu .pz-logo{margin-top:12px;font-size:34px}#panel.pz-main-menu .pz-alert{margin:12px 0}#panel.pz-main-menu .pz-save{margin-top:10px}#panel.pz-main-menu .pz-controls{margin-top:10px}}'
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
   '<div class="pz-logo">PROJECT <em>ZERO</em></div>'+
   '<div class="pz-subtitle">THE LAST ESCAPE</div>'+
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
   '<div class="pz-controls"><strong>FIELD CONTROLS</strong><br>WASD MOVE &nbsp; · &nbsp; MOUSE AIM / FIRE &nbsp; · &nbsp; R RELOAD<br>SHIFT DODGE &nbsp; · &nbsp; SPACE JUMP &nbsp; · &nbsp; F INTERACT<br>Q TIME BREAK &nbsp; · &nbsp; E SHIELD &nbsp; · &nbsp; X OVERLOAD</div>'+
   '<div class="pz-bottom"><span>PROJECT ZERO / INTERNAL USE</span><span>ENDINGS '+endings+'/3 · LOGS '+logs+'/10</span></div>'+
  '</section>'+
  '<aside class="pz-intel"><div class="pz-intel-head"><span>LIVE SHIP STATUS</span><span>2197.05</span></div><h3>SECTOR B1 — STORAGE BAY</h3><p>POWER GRID: UNSTABLE<br>CREW TRANSPONDERS: 04 SIGNALS<br>BIOSIGNATURES: MULTIPLE HOSTILE CONTACTS</p><div class="pz-intel-line"></div></aside>';
 node.classList.add('pz-main-menu');node.style.display='flex';
};
const baseLoop=loop;
loop=function(){
 baseLoop();
 if(G&&G.state==='menu'&&renderer&&camera){
  const t=performance.now()*.00012;
  camera.fov=52;camera.updateProjectionMatrix();
  camera.position.set(1.6+Math.sin(t)*1.4,7.2+Math.sin(t*.7)*.18,55.5);
  camera.lookAt(1.4,3.55,31.4);
  renderer.render(scene,camera);
 }
};
})();