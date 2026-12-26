// PROJECT ZERO: THE LAST ESCAPE
// Floor perks, kill combo and floating damage numbers.
// Loaded after the core gameplay scripts so these wrappers extend the final functions.
(()=>{
  if (window.__pzPerkUpgradeLoaded) return;
  window.__pzPerkUpgradeLoaded = true;

  const PERKS = [
    ['dmg', '화력 증폭', '직접 명중 피해 +12%'],
    ['armor', '나노 장갑', '받는 피해 -8%'],
    ['leech', '생체 흡수', '처치할 때 체력 +5'],
    ['credit', '회수 프로토콜', '처치 크레딧 +25%'],
    ['energy', '과충전 코어', '최대 에너지 +20'],
    ['heal', '응급 재생', '체력 60 즉시 회복'],
    ['boss', '보스 분석기', '보스에게 주는 피해 +10%'],
    ['regen', '나노 재생', '전투 중 매초 체력 +1'],
    ['ultTime', 'TIME EXTENDER', 'Q 시간 정지 지속시간 +1초'],
    ['ultShield', 'AEGIS AMPLIFIER', 'E 보호막 지속시간 +1초'],
    ['ultOverload', 'CORE OVERLOAD', 'X 광역 공격 피해 +20%']
  ];

  const level = key => (P.perks && P.perks[key]) || 0;
  let combo = 0;
  let comboExpiresAt = 0;

  const comboBox = document.createElement('div');
  comboBox.style.cssText =
    'position:absolute;right:26px;top:240px;width:190px;text-align:right;color:#fc0;' +
    'font-weight:800;font-size:28px;text-shadow:0 0 10px #f60';
  document.getElementById('hud').appendChild(comboBox);

  const comboTrack = document.createElement('div');
  comboTrack.style.cssText = 'height:4px;margin-top:5px;background:#ffffff30;overflow:hidden';
  const comboFill = document.createElement('div');
  comboFill.style.cssText = 'height:100%;width:0;background:#fc0;transition:width .15s linear';
  comboTrack.appendChild(comboFill);
  comboBox.appendChild(comboTrack);

  const perkBox = document.createElement('div');
  perkBox.style.cssText =
    'position:absolute;right:26px;top:325px;width:190px;padding:9px 11px;' +
    'border:1px solid #00e8df88;background:#020a0dcc;color:#bceff0;' +
    'font:11px/1.7 Segoe UI,Malgun Gothic,sans-serif;text-align:right;display:none';
  document.getElementById('hud').appendChild(perkBox);

  function showCombo() {
    comboBox.firstChild && (comboBox.firstChild.textContent = combo > 1
      ? combo + ' COMBO · 피해 +' + Math.min(30, combo * 3) + '%'
      : '');
  }

  const comboLabel = document.createElement('div');
  comboBox.insertBefore(comboLabel, comboTrack);
  function renderPerks() {
    const active = PERKS.filter(perk => perk[0] !== 'heal' && level(perk[0]) > 0);
    perkBox.style.display = active.length && G.state === 'play' ? 'block' : 'none';
    perkBox.innerHTML = active.length
      ? '<b style="color:#00f0e0;letter-spacing:2px">ACTIVE PERKS</b><br>' +
        active.map(perk => perk[1] + ' Lv.' + level(perk[0])).join('<br>')
      : '';
  }

  setInterval(() => {
    if (combo && P && P.time > comboExpiresAt) {
      combo = 0;
      showCombo();
    }
    const remaining = combo ? Math.max(0, comboExpiresAt - P.time) : 0;
    comboFill.style.width = (remaining / 4 * 100) + '%';
    renderPerks();
  }, 200);

  setInterval(() => {
    if (G.state === 'play' && level('regen') > 0 && P.hp < P.maxHp) {
      P.hp = Math.min(P.maxHp, P.hp + level('regen'));
    }
  }, 1000);

  function showDamageNumber(position, damage, critical) {
    if (!position || !camera) return;

    const screen = position.clone().project(camera);
    if (screen.z > 1 || screen.z < -1 ||
        Math.abs(screen.x) > 1.15 || Math.abs(screen.y) > 1.15) return;

    const number = document.createElement('div');
    number.textContent = Math.round(damage) + (critical ? '!' : '');
    number.style.cssText =
      'position:fixed;pointer-events:none;z-index:3;font-weight:800;' +
      'text-shadow:0 0 4px #000,0 0 4px #000;transition:transform .6s,opacity .6s;' +
      'color:' + (critical ? '#fc0' : '#fff') + ';font-size:' +
      (critical ? '26px' : '18px') + 'px;left:' +
      ((screen.x + 1) / 2 * innerWidth + Math.random() * 30 - 15) +
      'px;top:' + ((1 - screen.y) / 2 * innerHeight) + 'px';

    document.body.appendChild(number);
    requestAnimationFrame(() => {
      number.style.transform = 'translateY(-50px)';
      number.style.opacity = '0';
    });
    setTimeout(() => number.remove(), 650);
  }

  // Damage dealt: perk bonus and current combo bonus.
  const originalApplyHit = applyHit;
  applyHit = function (result, damage) {
    const bossBonus = result && result.obj && result.obj.id ? 0.10 * level('boss') : 0;
    const multiplier =
      (1 + 0.12 * level('dmg') + bossBonus) +
      Math.min(0.30, combo * 0.03);

    if (result && result.obj && result.p) {
      showDamageNumber(result.p, damage * multiplier * (result.mult || 1),
        (result.mult || 1) > 1);
    }
    return originalApplyHit(result, damage * multiplier);
  };

  // Damage received: each armor perk level reduces incoming damage by 8%.
  const originalHurt = hurt;
  hurt = function (damage, source, damageOverTime) {
    const hpBefore = P.hp;
    const result = originalHurt(
      damage * Math.pow(0.92, level('armor')),
      source,
      damageOverTime
    );

    if (P.hp < hpBefore && !damageOverTime) {
      combo = 0;
      showCombo();
    }
    return result;
  };

  // Boss defeats also extend combos and trigger the same kill rewards.
  const originalKillBoss = killBoss;
  killBoss = function (boss) {
    const creditsBefore = P.credits;
    originalKillBoss(boss);
    combo++;
    comboExpiresAt = P.time + 4;
    showCombo();
    const earned = P.credits - creditsBefore;
    P.credits += Math.round(earned * (0.25 * level('credit') + Math.min(0.5, combo * 0.05)));
    if (level('leech')) P.hp = Math.min(P.maxHp, P.hp + 5 * level('leech'));
    save();
  };

  // Kills build a combo, grant perk bonuses and restore health when applicable.
  const originalKillEnemy = killEnemy;
  killEnemy = function (enemy) {
    const creditsBefore = P.credits;
    originalKillEnemy(enemy);

    combo++;
    comboExpiresAt = P.time + 4;
    showCombo();

    const creditsEarned = P.credits - creditsBefore;
    const creditBonus =
      0.25 * level('credit') + Math.min(0.5, combo * 0.05);
    P.credits += Math.round(creditsEarned * creditBonus);

    if (level('leech')) {
      P.hp = Math.min(P.maxHp || 100, P.hp + 5 * level('leech'));
    }
  };

  window.pickPerk = function (key) {
    P.perks = P.perks || {};

    if (key === 'heal') {
      P.hp = Math.min(P.maxHp || 100, P.hp + 60);
    } else {
      const ultimateKeys = ['ultTime', 'ultShield', 'ultOverload'];
      if (ultimateKeys.includes(key) && level(key) >= 5) {
        closePanel();
        return;
      }
      P.perks[key] = level(key) + 1;
      if (key === 'energy') {
        P.maxEn += 20;
        P.en = Math.min(P.maxEn, P.en + 20);
      }
    }

    save();
    renderPerks();
    closePanel();
  };

  function offerPerk(floorNumber) {
    P.perkSeen = P.perkSeen || [];
    if (G.state !== 'play' || P.perkSeen.includes(floorNumber)) return;

    P.perkSeen.push(floorNumber);
    const ultimateKeys = ['ultTime', 'ultShield', 'ultOverload'];
    const available = PERKS.filter(perk =>
      !ultimateKeys.includes(perk[0]) || level(perk[0]) < 5
    );
    const choices = available
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    openUI(
      '<div class="box"><h3>강화 선택</h3>' +
      '<p class="sub">하나를 고르면 이번 게임 동안 유지됩니다.</p>' +
      choices.map(perk =>
        '<button onclick="pickPerk(\'' + perk[0] + '\')">' +
        perk[1] +
        (level(perk[0]) ? ' Lv.' + (level(perk[0]) + 1) : '') +
        '<br><small>' + perk[2] + '</small></button>'
      ).join('') +
      '</div>'
    );
  }

  // Offer one perk choice on each eligible floor.
  const originalStartFloor = startFloor;
  startFloor = function (floorNumber) {
    originalStartFloor(floorNumber);
    combo = 0;
    showCombo();
    setTimeout(() => offerPerk(floorNumber), 700);
  };
})();
