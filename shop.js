/* PROJECT ZERO — HOLO TRADE TERMINAL
   B opens the physical safe-zone vendor. Purchases persist in the existing save. */
(() => {
'use strict';

const shopCSS=[
'#panel.pz-shop-screen{align-items:center;justify-content:center;padding:18px;background:radial-gradient(ellipse at 50% 25%,rgba(16,71,103,.38),rgba(0,4,10,.94) 70%),linear-gradient(140deg,rgba(1,8,16,.96),rgba(2,7,14,.98));backdrop-filter:blur(7px)}',
'#panel.pz-shop-screen .pz-shop-window{width:min(1020px,96vw);max-height:94vh;overflow:auto;border:1px solid rgba(83,194,239,.62);border-top:2px solid #43caff;background:linear-gradient(145deg,rgba(5,20,33,.98),rgba(3,9,17,.98) 70%,rgba(15,8,19,.98));box-shadow:0 24px 90px rgba(0,0,0,.75),0 0 45px rgba(0,145,210,.14);color:#eaf8ff;clip-path:polygon(0 0,98.6% 0,100% 2.4%,100% 100%,1.4% 100%,0 97.6%)}',
'#panel.pz-shop-screen .pz-shop-header{display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center;padding:22px 26px 18px;border-bottom:1px solid rgba(93,169,201,.22);background:linear-gradient(90deg,rgba(11,46,66,.54),rgba(5,18,30,.16))}',
'#panel.pz-shop-screen .pz-shop-kicker{color:#6dbedc;font-size:9px;font-weight:900;letter-spacing:3px}',
'#panel.pz-shop-screen .pz-shop-title{margin-top:6px;color:#f1faff;font-size:clamp(23px,3vw,34px);font-weight:950;letter-spacing:2.5px;text-shadow:0 0 22px rgba(53,184,236,.25)}',
'#panel.pz-shop-screen .pz-shop-title em{color:#39c8ff;font-style:normal}',
'#panel.pz-shop-screen .pz-shop-desc{margin-top:5px;color:#83a2b5;font-size:10px;letter-spacing:.8px}',
'#panel.pz-shop-screen .pz-shop-wallet{min-width:155px;padding:12px 15px;border:1px solid rgba(255,205,90,.38);background:rgba(47,34,12,.35);text-align:right}',
'#panel.pz-shop-screen .pz-shop-wallet small{display:block;color:#c5a966;font-size:8px;font-weight:900;letter-spacing:2px}',
'#panel.pz-shop-screen .pz-shop-wallet strong{display:block;margin-top:4px;color:#ffd36d;font-size:23px;letter-spacing:1px}',
'#panel.pz-shop-screen .pz-shop-wallet span{font-size:10px;color:#ae9b6b}',
'#panel.pz-shop-screen .pz-shop-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 24px;border-bottom:1px solid rgba(93,169,201,.18)}',
'#panel.pz-shop-screen .pz-shop-tabs{display:flex;flex-wrap:wrap;gap:7px}',
'#panel.pz-shop-screen .pz-shop-tab{width:auto;min-width:90px;margin:0;padding:9px 13px;border:1px solid rgba(86,164,198,.29);background:rgba(8,28,42,.68);color:#8db8cb;font-size:9px;font-weight:900;letter-spacing:1.2px}',
'#panel.pz-shop-screen .pz-shop-tab.active{border-color:#3fc7ff;background:linear-gradient(100deg,rgba(14,90,125,.85),rgba(9,39,58,.9));color:#fff;box-shadow:0 0 15px rgba(37,178,230,.16)}',
'#panel.pz-shop-screen .pz-shop-key{color:#7394a9;font-size:9px;letter-spacing:1.5px;white-space:nowrap}',
'#panel.pz-shop-screen .pz-shop-key b{display:inline-block;padding:4px 7px;border:1px solid #52caff;color:#c7f2ff;background:rgba(14,76,103,.3);font-size:10px}',
'#panel.pz-shop-screen .pz-shop-content{padding:20px 24px 23px}',
'#panel.pz-shop-screen .pz-shop-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}',
'#panel.pz-shop-screen .pz-shop-card{position:relative;min-height:194px;padding:15px;border:1px solid rgba(94,158,187,.25);background:linear-gradient(145deg,rgba(13,33,48,.94),rgba(5,14,24,.94));box-shadow:inset 0 0 22px rgba(0,127,180,.045);display:flex;flex-direction:column;gap:9px}',
'#panel.pz-shop-screen .pz-shop-card:before{content:"";position:absolute;left:0;top:0;width:42px;height:2px;background:#3fcaff}',
'#panel.pz-shop-screen .pz-shop-card.owned{border-color:rgba(75,195,148,.4)}',
'#panel.pz-shop-screen .pz-shop-card.owned:before{background:#55d5a5}',
'#panel.pz-shop-screen .pz-shop-card.locked{opacity:.62}',
'#panel.pz-shop-screen .pz-shop-card-top{display:flex;justify-content:space-between;align-items:center;gap:8px}',
'#panel.pz-shop-screen .pz-shop-icon{width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(67,188,230,.28);background:radial-gradient(circle,rgba(19,106,141,.35),rgba(3,15,25,.75));color:#75dcff;font-size:20px}',
'#panel.pz-shop-screen .pz-shop-tag{color:#6eabc4;font-size:8px;font-weight:900;letter-spacing:1.6px;text-align:right}',
'#panel.pz-shop-screen .pz-shop-card h3{margin:1px 0 0;color:#eaf8ff;font-size:13px;letter-spacing:1.1px}',
'#panel.pz-shop-screen .pz-shop-card p{margin:0;min-height:34px;color:#88a5b7;font-size:9px;line-height:1.65}',
'#panel.pz-shop-screen .pz-shop-card .pz-shop-stat{color:#b8d5e2;font-size:9px;letter-spacing:.4px}',
'#panel.pz-shop-screen .pz-shop-card-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:8px;border-top:1px solid rgba(91,150,179,.17)}',
'#panel.pz-shop-screen .pz-shop-price{color:#ffd16a;font-size:12px;font-weight:950;white-space:nowrap}',
'#panel.pz-shop-screen .pz-shop-buy{width:auto;min-width:88px;margin:0;padding:8px 10px;border:1px solid #3fc5f5;background:linear-gradient(100deg,#116689,#082e46);color:#e8faff;font-size:9px;font-weight:900;letter-spacing:1px}',
'#panel.pz-shop-screen .pz-shop-buy:disabled{border-color:rgba(123,153,168,.2);background:rgba(30,44,54,.65);color:#688090;opacity:1}',
'#panel.pz-shop-screen .pz-shop-buy:hover:not(:disabled){background:linear-gradient(100deg,#1a8cb6,#0b4867);color:#fff}',
'#panel.pz-shop-screen .pz-shop-footer{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:18px;padding-top:15px;border-top:1px solid rgba(91,150,179,.2);color:#688a9e;font-size:9px;letter-spacing:1px}',
'#panel.pz-shop-screen .pz-shop-exit{width:auto;min-width:130px;margin:0;padding:10px 17px;border:1px solid rgba(255,75,101,.55);background:rgba(69,13,26,.42);color:#ff9aa9;font-size:10px;font-weight:900;letter-spacing:1.4px}',
'#panel.pz-shop-screen .pz-shop-exit:hover{background:#81203a;color:#fff}',
'#panel.pz-shop-screen .pz-shop-message{min-height:17px;margin-top:7px;color:#70d9ff;font-size:10px;letter-spacing:.8px}',
'@media(max-width:760px){#panel.pz-shop-screen .pz-shop-header{padding:16px;grid-template-columns:1fr auto}#panel.pz-shop-screen .pz-shop-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#panel.pz-shop-screen .pz-shop-content{padding:14px}#panel.pz-shop-screen .pz-shop-toolbar{padding:10px 14px}#panel.pz-shop-screen .pz-shop-key{display:none}}',
'@media(max-width:480px){#panel.pz-shop-screen{padding:6px}#panel.pz-shop-screen .pz-shop-grid{grid-template-columns:1fr}#panel.pz-shop-screen .pz-shop-card{min-height:166px}#panel.pz-shop-screen .pz-shop-wallet{min-width:100px;padding:8px}#panel.pz-shop-screen .pz-shop-wallet strong{font-size:18px}#panel.pz-shop-screen .pz-shop-tabs{gap:4px}#panel.pz-shop-screen .pz-shop-tab{min-width:0;padding:8px;font-size:8px}}'
].join('\n');
const style=document.createElement('style');style.id='pz-holo-shop-style';style.textContent=shopCSS;document.head.appendChild(style);

const categories=[
 {id:'all',label:'ALL STOCK'},
 {id:'weapons',label:'WEAPONS'},
 {id:'supplies',label:'SUPPLIES'},
 {id:'upgrades',label:'UPGRADES'}
];
let activeCategory='all',shopMessage='',shopOpen=false;
const items=[
 {id:'hell',cat:'weapons',icon:'▰',tag:'SHOTGUN / CLOSE RANGE',name:'HELLSHOT',desc:'근거리에서 큰 피해를 주는 다중 산탄 무기. 탄약 6발이 지급됩니다.',price:700,stock:()=>P.w.HELL.own?'OWNED':'LICENSE',can:()=>!P.w.HELL.own&&P.floor>=3,locked:()=>P.floor<3,action:()=>unlock('HELL'),stat:'DAMAGE 120  ·  MAG 6  ·  RANGE 22',min:3},
 {id:'plasma',cat:'weapons',icon:'ϟ',tag:'ENERGY / AUTOMATIC',name:'PLASMA RIFLE',desc:'빠른 연사와 작은 폭발 범위를 가진 에너지 무기.',price:950,stock:()=>P.w.PLASMA.own?'OWNED':'LICENSE',can:()=>!P.w.PLASMA.own&&P.floor>=7,locked:()=>P.floor<7,action:()=>unlock('PLASMA'),stat:'DAMAGE 65  ·  MAG 25  ·  SPLASH',min:7},
 {id:'sniper',cat:'weapons',icon:'⌖',tag:'PRECISION / LONG RANGE',name:'VOID SNIPER',desc:'먼 거리의 적을 정밀하게 공격하는 고위력 저격총.',price:1200,stock:()=>P.w.SNIPER.own?'OWNED':'LICENSE',can:()=>!P.w.SNIPER.own&&P.floor>=11,locked:()=>P.floor<11,action:()=>unlock('SNIPER'),stat:'DAMAGE 250  ·  MAG 5  ·  RANGE 250',min:11},
 {id:'sword',cat:'weapons',icon:'╱',tag:'MELEE / ENERGY EDGE',name:'ENERGY SWORD',desc:'빠르게 휘둘러 근접 적을 베는 에너지 검.',price:850,stock:()=>P.w.SWORD.own?'OWNED':'LICENSE',can:()=>!P.w.SWORD.own&&P.floor>=7,locked:()=>P.floor<7,action:()=>unlock('SWORD'),stat:'DAMAGE 90  ·  RANGE 3.6',min:7},
 {id:'axe',cat:'weapons',icon:'⚒',tag:'MELEE / HEAVY',name:'HEAVY AXE',desc:'느리지만 강력한 일격을 가하는 중량 도끼.',price:1050,stock:()=>P.w.AXE.own?'OWNED':'LICENSE',can:()=>!P.w.AXE.own&&P.floor>=11,locked:()=>P.floor<11,action:()=>unlock('AXE'),stat:'DAMAGE 220  ·  RANGE 3.8',min:11},
 {id:'medkit',cat:'supplies',icon:'✚',tag:'MEDICAL / FIELD SUPPLY',name:'FIELD MEDKIT',desc:'응급 회복 키트 1개를 보급합니다. 사용하면 체력을 80 회복합니다.',price:150,stock:()=>P.medkits+'/5',can:()=>P.medkits<5,action:()=>P.medkits++,stat:()=> 'INVENTORY  '+P.medkits+' / 5'},
 {id:'ammo',cat:'supplies',icon:'▤',tag:'AMMUNITION / RESUPPLY',name:'FULL AMMO PACK',desc:'보유한 모든 총기의 예비 탄약을 탄창 2개 분량씩 보충합니다.',price:120,stock:()=>'OWNED WEAPONS',can:()=>WK.slice(0,4).some(id=>P.w[id].own),action:()=>WK.slice(0,4).forEach(id=>{if(P.w[id].own)P.w[id].res+=WD[id].mag*2}),stat:'ALL OWNED GUNS  ·  +2 MAGAZINES'},
 {id:'grenade',cat:'supplies',icon:'◉',tag:'EXPLOSIVE / THROWABLE',name:'FRAG GRENADE',desc:'폭발 범위 안의 적에게 큰 피해를 주는 수류탄 1개.',price:200,stock:()=>P.grenades+'/6',can:()=>P.grenades<6,action:()=>P.grenades++,stat:()=> 'INVENTORY  '+P.grenades+' / 6'},
 {id:'repair',cat:'supplies',icon:'♥',tag:'MEDICAL / INSTANT',name:'EMERGENCY REPAIR',desc:'현재 체력을 80 회복합니다. 체력이 가득 차 있으면 구매할 수 없습니다.',price:180,stock:()=>Math.ceil(P.hp)+' / '+P.maxHp,can:()=>P.hp<P.maxHp,action:()=>P.hp=Math.min(P.maxHp,P.hp+80),stat:'RESTORE  +80 HP'},
 {id:'armor',cat:'upgrades',icon:'⬡',tag:'SUIT / DEFENSE',name:'REINFORCED ARMOR',desc:'받는 피해를 8% 줄입니다. 최대 5단계까지 강화할 수 있습니다.',price:500,stock:()=>'LEVEL '+P.armor+'/5',can:()=>P.armor<5,action:()=>P.armor++,stat:()=> 'DAMAGE REDUCTION  '+(P.armor*8)+'%'},
 {id:'gun',cat:'upgrades',icon:'⌁',tag:'WEAPON / DAMAGE',name:'BALLISTIC CALIBRATION',desc:'총기 공격력을 12% 높입니다. 최대 5단계까지 강화할 수 있습니다.',price:600,stock:()=>'LEVEL '+P.gunBonus+'/5',can:()=>P.gunBonus<5,action:()=>P.gunBonus++,stat:()=> 'GUN DAMAGE  +'+(P.gunBonus*12)+'%'},
 {id:'ability',cat:'upgrades',icon:'ϟ',tag:'SUIT / ABILITY CORE',name:'ABILITY CORE',desc:'특수 능력의 지속 시간을 늘리고 에너지 소모량과 재사용 대기시간을 줄입니다.',price:700,stock:()=>'LEVEL '+P.abil+'/4',can:()=>P.abil<4,action:()=>P.abil++,stat:()=> 'CORE LEVEL  '+P.abil+'/4'},
 {id:'health',cat:'upgrades',icon:'＋',tag:'VITAL / CAPACITY',name:'VITAL CAPACITY',desc:'최대 체력을 40 늘리고 늘어난 체력만큼 즉시 회복합니다.',price:800,stock:()=>'MAX HP '+P.maxHp,can:()=>P.maxHp<400,action:()=>{P.maxHp=Math.min(400,P.maxHp+40);P.hp=Math.min(P.maxHp,P.hp+40)},stat:()=> 'MAX HP  '+P.maxHp+'  →  '+Math.min(400,P.maxHp+40)},
 {id:'weaponupgrade',cat:'upgrades',icon:'⌗',tag:'WEAPON / CURRENT LOADOUT',name:'CURRENT WEAPON TUNE',desc:'현재 장착 중인 무기의 레벨을 올려 공격력을 강화합니다.',price:()=>250*((P.w[P.cur]&&P.w[P.cur].lvl||0)+1),stock:()=>P.cur+'  ·  LV '+(P.w[P.cur]&&P.w[P.cur].lvl||0)+'/5',can:()=>!!P.w[P.cur]&&P.w[P.cur].own&&P.w[P.cur].lvl<5,action:()=>P.w[P.cur].lvl++,stat:()=> 'DAMAGE  '+Math.round(wdmg(P.cur))+'  →  '+Math.round(WD[P.cur].dmg*(1+.25*((P.w[P.cur].lvl||0)+1))*(WD[P.cur].gun?1+.12*P.gunBonus:1))}
];

function priceOf(item){return typeof item.price==='function'?item.price():item.price}
function countLabel(item){return typeof item.stock==='function'?item.stock():item.stock}
function statLabel(item){return typeof item.stat==='function'?item.stat():item.stat}
function unlock(id){
 const w=P.w[id],d=WD[id];if(!w||w.own)return;
 w.own=1;if(d.gun){w.mag=d.mag;w.res=d.res}
 P.cur=id;if(typeof equipMesh==='function')equipMesh();
}
function itemState(item){
 const stock=countLabel(item);
 if(stock==='OWNED'||(item.owned&&item.owned()))return{disabled:true,label:'OWNED',tag:'OWNED'};
 if(item.locked&&item.locked())return{disabled:true,label:'LOCKED · FLOOR '+item.min,tag:'REQUIRES FLOOR '+item.min};
 if(!item.can())return{disabled:true,label:'UNAVAILABLE',tag:stock};
 if(P.credits<priceOf(item))return{disabled:true,label:'INSUFFICIENT CR',tag:stock};
 return{disabled:false,label:'PURCHASE',tag:stock};
}
function renderShop(message){
 const list=activeCategory==='all'?items:items.filter(v=>v.cat===activeCategory);
 const cards=list.map(item=>{
  const state=itemState(item),owned=state.label==='OWNED';
  return '<article class="pz-shop-card '+(owned?'owned':state.disabled?'locked':'')+'">'+
   '<div class="pz-shop-card-top"><span class="pz-shop-icon">'+item.icon+'</span><span class="pz-shop-tag">'+item.tag+'</span></div>'+
   '<h3>'+item.name+'</h3><p>'+item.desc+'</p>'+
   '<div class="pz-shop-stat">'+statLabel(item)+'</div>'+
   '<div class="pz-shop-card-foot"><span class="pz-shop-price">'+(state.disabled&&state.label.startsWith('LOCKED')?'FLOOR '+item.min:priceOf(item)+' CR')+'</span>'+
   '<button class="pz-shop-buy" '+(state.disabled?'disabled':'')+' onclick="pzShopBuy(\''+item.id+'\')">'+state.label+'</button></div></article>';
 }).join('');
 return '<div class="pz-shop-window">'+
  '<div class="pz-shop-header"><div><div class="pz-shop-kicker">PROJECT ZERO  /  SAFE-ZONE SUPPLY NETWORK</div><div class="pz-shop-title">HOLO <em>TRADE</em> TERMINAL</div><div class="pz-shop-desc">AUTHORIZED SURVIVOR SUPPLIES · SECURE TRANSACTION CHANNEL</div></div>'+
  '<div class="pz-shop-wallet"><small>AVAILABLE CREDITS</small><strong>'+P.credits.toLocaleString('en-US')+'</strong><span>CR  /  BALANCE</span></div></div>'+
  '<div class="pz-shop-toolbar"><div class="pz-shop-tabs">'+categories.map(cat=>'<button class="pz-shop-tab '+(activeCategory===cat.id?'active':'')+'" onclick="pzShopTab(\''+cat.id+'\')">'+cat.label+'</button>').join('')+'</div><div class="pz-shop-key">TOGGLE <b>B</b> &nbsp; CLOSE <b>ESC</b></div></div>'+
  '<div class="pz-shop-content"><div class="pz-shop-grid">'+cards+'</div><div class="pz-shop-message">'+(message||shopMessage||'거래는 즉시 적용되고 체크포인트 저장 데이터에 기록됩니다.')+'</div>'+
  '<div class="pz-shop-footer"><span>SECTOR '+String(P.floor).padStart(2,'0')+'  /  '+FL[P.floor-1][0]+'<br>TRANSACTION SECURE · NO REFUNDS</span><button class="pz-shop-exit" onclick="pzShopClose()">CLOSE TERMINAL  ×</button></div></div></div>';
}
function nearTerminal(){return !!(W&&W.shop)&&Math.hypot(PL.x-10,PL.z-34)<5.5}
function openVendor(){
 if(!G||G.state!=='play')return;
 if(!W||!W.shop){banner('상점은 보급 구역에서만 이용할 수 있습니다',null,1.5);return}
 if(!nearTerminal()){banner('HOLO SHOP — 단말기에 가까이 다가가십시오',null,1.5);return}
 activeCategory='all';shopMessage='';shopOpen=true;
 openUI(renderShop('거래 시작 · 구매할 물품을 선택하십시오'));
 const node=$('panel');node.classList.add('pz-shop-screen');
}
function closeVendor(){if(shopOpen){shopOpen=false;closePanel();}}
function buyVendor(id){
 if(!shopOpen||G.state!=='ui')return;
 const item=items.find(v=>v.id===id);if(!item)return;
 if(item.locked&&item.locked()){shopMessage='해당 물품은 FLOOR '+item.min+'부터 구매할 수 있습니다.';panel(renderShop(shopMessage));$('panel').classList.add('pz-shop-screen');return}
 if(!item.can()){shopMessage='구매 한도 또는 보유 조건을 확인하십시오.';panel(renderShop(shopMessage));$('panel').classList.add('pz-shop-screen');return}
 const price=priceOf(item);
 if(P.credits<price){shopMessage='크레딧이 부족합니다. 적을 처치해 크레딧을 모으십시오.';panel(renderShop(shopMessage));$('panel').classList.add('pz-shop-screen');return}
 P.credits-=price;item.action();shopMessage='TRANSACTION COMPLETE  /  '+item.name+' 구매 완료';
 sfx('buy');save();if(typeof hud==='function')hud();
 panel(renderShop(shopMessage));$('panel').classList.add('pz-shop-screen');
}
window.pzShopBuy=buyVendor;
window.pzShopTab=function(category){if(!categories.some(c=>c.id===category))return;activeCategory=category;shopMessage='';panel(renderShop());$('panel').classList.add('pz-shop-screen')};
window.pzShopClose=closeVendor;
window.pzShopOpen=openVendor;

const oldShopHtml=shopHTML;
shopHTML=function(msg){shopMessage=msg||'';return renderShop(msg)};
openShop=openVendor;
const oldClose=closePanel;
closePanel=function(noLock){
 if(shopOpen){shopOpen=false;const node=$('panel');if(node)node.classList.remove('pz-shop-screen')}
 return oldClose(noLock);
};

const oldBuildFloor=buildFloor;
buildFloor=function(n){
 oldBuildFloor(n);
 if(!W.shop)return;
 const s=W.shop;
 const frame=new THREE.MeshStandardMaterial({color:0x152c3d,metalness:.88,roughness:.24});
 const edge=new THREE.MeshStandardMaterial({color:0x42caff,emissive:0x1599cc,emissiveIntensity:1.5,metalness:.55,roughness:.2});
 const glass=new THREE.MeshBasicMaterial({color:0x06253b,transparent:true,opacity:.88});
 const backing=new THREE.Mesh(new THREE.BoxGeometry(3.35,1.9,.2),frame);backing.position.set(0,3.45,.9);s.add(backing);
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(3.12,1.65),glass);screen.position.set(0,3.45,1.015);s.add(screen);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;
 const ctx=canvas.getContext('2d'),grad=ctx.createLinearGradient(0,0,768,384);
 grad.addColorStop(0,'#071c2c');grad.addColorStop(.65,'#0b3149');grad.addColorStop(1,'#210e20');
 ctx.fillStyle=grad;ctx.fillRect(0,0,768,384);
 ctx.strokeStyle='#37caff';ctx.lineWidth=5;ctx.strokeRect(12,12,744,360);
 ctx.fillStyle='#75ddff';ctx.font='bold 27px Arial';ctx.fillText('PZ SUPPLY NETWORK  /  2197',40,72);
 ctx.fillStyle='#f3faff';ctx.font='900 66px Arial';ctx.fillText('HOLO TRADE',40,166);
 ctx.fillStyle='#ff536d';ctx.fillRect(42,194,170,8);
 ctx.fillStyle='#9ac7dc';ctx.font='bold 25px Arial';ctx.fillText('PRESS  [ B ]  TO ACCESS',42,263);
 ctx.fillStyle='#67a7c4';ctx.font='19px Arial';ctx.fillText('AUTHORIZED SAFE-ZONE TERMINAL',42,319);
 const map=new THREE.CanvasTexture(canvas);map.anisotropy=4;
 const poster=new THREE.Mesh(new THREE.PlaneGeometry(3.05,1.53),new THREE.MeshBasicMaterial({map}));poster.position.set(0,3.45,1.035);s.add(poster);
 for(const x of [-1.55,1.55]){const bar=new THREE.Mesh(new THREE.BoxGeometry(.055,1.95,.07),edge);bar.position.set(x,3.45,1.1);s.add(bar)}
 const top=new THREE.Mesh(new THREE.BoxGeometry(3.35,.055,.08),edge);top.position.set(0,4.4,1.1);s.add(top);
 const light=new THREE.PointLight(0x21bfff,2.1,11,2);light.position.set(0,3.6,1.3);s.add(light);
 const foot=new THREE.Mesh(new THREE.TorusGeometry(1.05,.035,8,48),edge);foot.rotation.x=Math.PI/2;foot.position.y=.09;s.add(foot);
 s.userData.pzShopRing=foot;s.userData.pzShopLight=light;
};

// The existing update loop owns hint text; only replace the shop hint string.
const oldUpdate=update;
update=function(raw){
 oldUpdate(raw);
 if(G&&G.state==='play'&&W&&W.shop&&nearTerminal())$('hint').textContent='[B] HOLO TRADE TERMINAL  /  상점 열기';
};
const oldInit=init;
init=function(){
 oldInit();
 addEventListener('keydown',function(e){
  if(e.code!=='KeyB'||e.repeat)return;
  if(shopOpen&&G.state==='ui'){e.preventDefault();e.stopImmediatePropagation();closeVendor();return}
  if(G.state!=='play')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!W||!W.shop){banner('보급 상점은 안전 구역에서만 이용할 수 있습니다',null,1.5);return}
  if(!nearTerminal()){banner('상점 단말기에 가까이 다가가십시오',null,1.2);return}
  openVendor();
 });
};
})();