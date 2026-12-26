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
    ['heal', '응급 재생', '체력 60 즉시 회복']
  ];

  const level = key => (P.perks && P.perks[key]) || 0;
  let combo = 0;
  let comboExpiresAt = 0;

  const comboBox = document.createElement('div');
  comboBox.style.cssText =
    'position:absolute;right:26px;top:240px;text-align:right;color:#fc0;' +
    'font-weight:800;font-size:30px;text-shadow:0 0 10px #f60';
  document.getElementById('hud').appendChild(comboBox);

  function showCombo() {
    comboBox.innerHTML = combo > 1
      ? combo + ' COMBO<div style="font-size:14px">피해 +' +
        Math.min(30, combo * 3) + '%</div>'
      : '';
  }

  setInterval(() => {
    if (combo && P && P.time > comboExpiresAt) {
      combo = 0;
      showCombo();
    }
  }, 200);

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
    const multiplier =
      (1 + 0.12 * level('dmg')) +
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
      P.perks[key] = level(key) + 1;
      if (key === 'energy') {
        P.maxEn += 20;
        P.en = Math.min(P.maxEn, P.en + 20);
      }
    }

    save();
    closePanel();
  };

  function offerPerk(floorNumber) {
    P.perkSeen = P.perkSeen || [];
    if (G.state !== 'play' || !P.kills ||
        P.perkSeen.includes(floorNumber)) return;

    P.perkSeen.push(floorNumber);
    const choices = PERKS.slice()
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
