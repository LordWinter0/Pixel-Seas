'use strict';
/* ===================== MAIN LOOP & PHYSICS ===================== */
let lastTime = performance.now();
let saveAccum = 0;
let seaBeastTimer = 0;
window.worldTime = 0;
window.nightAlpha = 0;
window.isNightTime = false;
window.isFullMoon = false;

function update(dt) {
  if (!state) return;
  state.playtimeSec += dt;
  saveAccum += dt;
  if (saveAccum > 15) { saveAccum = 0; SaveManager.save(); }

  // Day & Night Cycle (240s total: 0-140s Day, 140-240s Night, every 3rd night = Full Moon)
  window.worldTime = (window.worldTime + dt) % 240;
  const wt = window.worldTime;
  const wasNight = window.isNightTime;
  window.isNightTime = wt >= 140;
  const nightNum = Math.floor((state.playtimeSec || 0) / 240) + 1;
  window.isFullMoon = window.isNightTime && (nightNum % 3 === 0);
  if (wt < 130) window.nightAlpha = 0;
  else if (wt < 150) window.nightAlpha = ((wt - 130) / 20) * 0.42;
  else if (wt < 225) window.nightAlpha = 0.42;
  else window.nightAlpha = ((240 - wt) / 15) * 0.42;
  if (!wasNight && window.isNightTime) {
    UIManager.toast(window.isFullMoon ? '🌕 A Full Moon rises over the sea!' : '🌙 Night has fallen!');
  }

  // Sea Beast Encounter in Sea 2 open ocean
  if (state.currentSea === 2 && state.inBoat && !getCurrentIsland()) {
    seaBeastTimer += dt;
    if (seaBeastTimer > 45) {
      seaBeastTimer = 0;
      if (!enemies.some(e => e.typeKey === 'SeaBeast' && e.hp > 0)) {
        const sb = BOSS_TYPES.SeaBeast;
        enemies.push({
          id: `boss_SeaBeast_${Date.now()}`, isBoss: true, summonedOnly: true, typeKey: 'SeaBeast', islandId: 'kingdom_of_rose',
          name: sb.name, lv: sb.lv, maxHp: Math.floor(sb.hp * 2.4), hp: Math.floor(sb.hp * 2.4), dmg: Math.floor(sb.dmg * 1.25),
          xp: sb.xp, beli: sb.beli * 2, color: sb.color, spd: 140, size: sb.size,
          homeX: player.x + 220, homeY: player.y - 160, x: player.x + 220, y: player.y - 160,
          vx: 0, vy: 0, atkCd: 0, specCd: 2.5, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
        });
        UIManager.toast('🌊 A Sea Beast [Lv 1000] surfaced nearby!');
      }
    }
  } else {
    seaBeastTimer = Math.max(0, seaBeastTimer - dt * 0.5);
  }

  const d = getDerivedStats();
  player.animTime += dt;
  if (player.atkCd > 0) player.atkCd = Math.max(0, player.atkCd - dt);
  if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
  if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);
  if (player.swingTimer > 0) player.swingTimer = Math.max(0, player.swingTimer - dt);
  if (player.raceBuffTimer > 0) player.raceBuffTimer = Math.max(0, player.raceBuffTimer - dt);
  if (player.overheatTimer > 0) player.overheatTimer = Math.max(0, player.overheatTimer - dt);
  if (player.ghostReviveCd > 0) player.ghostReviveCd = Math.max(0, player.ghostReviveCd - dt);
  if (player.screenShake > 0) player.screenShake = Math.max(0, player.screenShake - dt * 24);
  if (player.buddhaTimer > 0 && player.transformForm === 'buddha') { player.buddhaTimer -= dt; if (player.buddhaTimer <= 0) { player.buddhaForm = false; player.transformForm = null; } }
  if (player.portalTpCd > 0) player.portalTpCd = Math.max(0, player.portalTpCd - dt);
  if (player.portalEscape > 0) {
    player.portalEscape = Math.max(0, player.portalEscape - dt);
    document.getElementById('dimOverlay').className = player.portalEscape > 0 ? 'parallel' : ((player.portalRift && player.portalRift.active) ? 'rift' : '');
  }
  if (state.equippedFruit === 'Dragon') {
    if (!player.transformForm) player.fury = Math.min(100, player.fury + 3.5 * dt);
    else player.fury = Math.max(0, player.fury - 1.4 * dt);
    if (player.fury <= 0 && player.transformForm) {
      player.transformForm = null; player.flight = null;
      UIManager.toast('Dragon Fury depleted! Returned to Human form.');
    }
  }
  if (player.controlRoom && player.controlRoom.purpleTimer > 0) player.controlRoom.purpleTimer = Math.max(0, player.controlRoom.purpleTimer - dt);
  Object.keys(player.cds).forEach(k => { if (player.cds[k] > 0) player.cds[k] = Math.max(0, player.cds[k] - dt); });
  Object.values(player.toolCds).forEach(m => Object.keys(m).forEach(k => { if (m[k] > 0) m[k] = Math.max(0, m[k] - dt); }));

  if (player.dashTimer > 0) player.dashTimer = Math.max(0, player.dashTimer - dt);
  state.hp = Math.min(d.maxHp, state.hp + d.maxHp * 0.015 * dt);
  state.energy = Math.min(d.maxEn, state.energy + (2.5 + d.maxEn * 0.01) * d.rPass.regenMult * dt);

  if (state.haki.obsUnlocked && state.haki.obsCharges < state.haki.obsMax) {
    player.obsRechargeTimer += dt;
    if (player.obsRechargeTimer >= 12) { player.obsRechargeTimer = 0; state.haki.obsCharges++; }
  }

  let mx = 0, my = 0;
  if (keys['w'] || keys['arrowup']) my -= 1;
  if (keys['s'] || keys['arrowdown']) my += 1;
  if (keys['a'] || keys['arrowleft']) mx -= 1;
  if (keys['d'] || keys['arrowright']) mx += 1;
  if (joyVec.active) { mx = joyVec.x; my = joyVec.y; }

  const mLen = Math.hypot(mx, my);
  if (mLen > 0) {
    mx /= mLen; my /= mLen;
    player.faceX = mx; player.faceY = my;
    if (!mouse.down) { player.dirX = mx; player.dirY = my; }
    player.walkBob += dt * 12;
    if (state.tutorialPhase && state.tutorialStep === 0) advanceTutorial(0);
  }


  ['burn', 'poison', 'freeze', 'shock'].forEach(sk => {
    if (player.statuses[sk] > 0) {
      player.statuses[sk] = Math.max(0, player.statuses[sk] - dt);
      if ((sk === 'burn' || sk === 'poison') && Math.random() < dt * 2.2) {
        const dot = Math.max(2, Math.floor(getDerivedStats().maxHp * 0.025));
        state.hp -= dot;
        const col = sk === 'burn' ? '#f97316' : '#a855f7';
        spawnParticle(player.x, player.y, (Math.random()-0.5)*50, -55, col, 5, 0.3);
        spawnFloatingText(player.x, player.y - 22, `-${dot} ${sk.toUpperCase()}`, col, 11);
      }
    }
  });

  const curIsl = getCurrentIsland();
  const _inSecret = secretZones.some(sz => Math.abs(player.x - sz.inX) <= sz.w / 2 + 45 && Math.abs(player.y - sz.inY) <= sz.h / 2 + 45);
  const inWater = !curIsl && !bossRush.active && !(window.fruitRaid && window.fruitRaid.active) && !_inSecret && player.z === 0 && state.equippedFruit !== 'Ice';
  if (curIsl && curIsl.id !== 'tutorial_cove' && !state.discoveredIslands.includes(curIsl.id)) {
    state.discoveredIslands.push(curIsl.id);
    UIManager.toast(`Entered ${curIsl.name}`);
    SaveManager.save();
  }

  let moveSpd = d.speed;
  if (player.flight) {
    moveSpd = Math.max(moveSpd, player.flight.speed);
    player.z = Math.max(player.z, 26);
    state.energy = Math.max(0, state.energy - 3.5 * dt);
    if (player.flight.healSec > 0) state.hp = Math.min(d.maxHp, state.hp + d.maxHp * player.flight.healSec * dt);
    if (Math.random() < 0.65) spawnParticle(player.x - player.dirX*14, player.y - player.dirY*14, (Math.random()-0.5)*45, (Math.random()-0.5)*45, player.flight.color, 6, 0.32);
    player.flight.tickCd -= dt;
    if (player.flight.tickCd <= 0) {
      player.flight.tickCd = 0.28;
      if (player.flight.dropBombs) {
        aoeZones.push({ x: player.x, y: player.y + 18, r: 58, color: '#94a3b8', dmg: player.flight.dmg, life: 0.25, maxLife: 0.25, hitSet: new Set(), src: 'fruit', toolKey: state.equippedFruit });
      } else if (player.flight.trailDmg) {
        enemies.forEach(e => {
          if (e.respawn === 0 && Math.hypot(e.x - player.x, e.y - player.y) <= e.size + 55) damageEnemy(e, player.flight.dmg * 0.65, 'fruit', 60, state.equippedFruit);
        });
      }
    }
    if (state.energy <= 1) { player.flight = null; UIManager.toast('Energy depleted — flight ended.'); }
  }
  if (state.inBoat) {
    const b = BOATS.find(x => x.id === state.equippedBoat) || BOATS[0];
    if (!player.boatMaxHp) { player.boatMaxHp = b.hp; player.boatHp = b.hp; }
    if (curIsl && player.boatHp < player.boatMaxHp) player.boatHp = Math.min(player.boatMaxHp, player.boatHp + player.boatMaxHp * 0.12 * dt);
    const bSpd = state.debugSpeed ? Math.max(1500, b.speed * 2.5) : b.speed;
    moveSpd = (curIsl ? bSpd * 0.45 : bSpd) * (window.__wxBoat || 1);
    if (mLen > 0 && !curIsl && Math.random() < 0.45) {
      spawnParticle(player.x - mx*18, player.y - my*18, -mx*35, -my*35, '#e0f2fe', 4, 0.4);
    }
  } else if (inWater) {
    moveSpd *= (d.rPass.swimMult || 0.72);
    if (state.equippedFruit) {
      player._waterT = (player._waterT || 0) + dt;
      while (player._waterT >= 0.5) {
        player._waterT -= 0.5;
        const wd = d.maxHp * 0.15 * d.rPass.waterDmgMult;
        state.hp -= wd; player.hitFlash = 0.15;
        spawnFloatingText(player.x, player.y - 34, '-' + Math.round(wd), '#38bdf8', 13);
      }
    }
  }

  if (player.portalRift && player.portalRift.active) {
    const rf = player.portalRift;
    rf.age += dt;
    document.getElementById('dimOverlay').className = 'rift';
    state.energy = Math.max(0, state.energy - 5 * dt);
    rf.tickCd -= dt;
    if (rf.tickCd <= 0) {
      rf.tickCd = 0.8;
      rf.trapped.forEach(e => { if (e.respawn === 0) damageEnemy(e, d.fruitPower * 0.45, 'fruit', 20, 'Portal'); });
    }
    const distFromCenter = Math.hypot(player.x - rf.x, player.y - rf.y);
    if (distFromCenter > rf.r - 24) {
      const a = Math.atan2(player.y - rf.y, player.x - rf.x);
      player.x = rf.x + Math.cos(a) * (rf.r - 24); player.y = rf.y + Math.sin(a) * (rf.r - 24);
    }
    rf.trapped.forEach(e => {
      if (e.respawn === 0) {
        const ed = Math.hypot(e.x - rf.x, e.y - rf.y);
        if (ed > rf.r - 40) { const a = Math.atan2(e.y - rf.y, e.x - rf.x); e.x = rf.x + Math.cos(a)*(rf.r - 40); e.y = rf.y + Math.sin(a)*(rf.r - 40); }
      }
    });
    if (rf.age > 1.3 && distFromCenter < 38) exitPortalRift();
    if (state.energy <= 1) exitPortalRift();
  }
  if (player.quantumPortals) {
    const qp = player.quantumPortals;
    qp.life -= dt;
    if (qp.life <= 0) player.quantumPortals = null;
    else {
      if (player.portalTpCd <= 0) {
        if (Math.hypot(player.x - qp.a.x, player.y - qp.a.y) < 34) { player.x = qp.b.x; player.y = qp.b.y; player.portalTpCd = 0.7; AudioManager.play('click'); }
        else if (Math.hypot(player.x - qp.b.x, player.y - qp.b.y) < 34) { player.x = qp.a.x; player.y = qp.a.y; player.portalTpCd = 0.7; AudioManager.play('click'); }
      }
      enemies.forEach(e => {
        if (e.respawn === 0 && (!e._qCd || e._qCd <= 0)) {
          if (Math.hypot(e.x - qp.a.x, e.y - qp.a.y) < 36) { e.x = qp.b.x; e.y = qp.b.y; e._qCd = 1.0; damageEnemy(e, qp.dmg * 0.5, 'fruit', 30, 'Portal'); }
          else if (Math.hypot(e.x - qp.b.x, e.y - qp.b.y) < 36) { e.x = qp.a.x; e.y = qp.a.y; e._qCd = 1.0; damageEnemy(e, qp.dmg * 0.5, 'fruit', 30, 'Portal'); }
        } else if (e._qCd > 0) e._qCd -= dt;
      });
    }
  }
  if (player.cds.dash > 0) player.cds.dash = Math.max(0, player.cds.dash - dt);
  if (player.comboTimer > 0) {
    player.comboTimer -= dt;
    if (player.comboTimer <= 0) { player.hitStreak = 0; player.comboDmg = 0; }
  }
  if (player.statuses.freeze > 0) moveSpd *= 0.55;
  const accel = Math.min(1, dt * 16);
  player.moveVx += (mx * moveSpd - player.moveVx) * accel;
  player.moveVy += (my * moveSpd - player.moveVy) * accel;
  player.x = Math.max(30, Math.min(WORLD_W - 30, player.x + (player.moveVx + player.vx) * dt));
  player.y = Math.max(30, Math.min(WORLD_H - 30, player.y + (player.moveVy + player.vy) * dt));
  if (bossRush.active) {
    const _adx = player.x - BOSS_ARENA.x, _ady = player.y - BOSS_ARENA.y, _ad = Math.hypot(_adx, _ady);
    if (_ad > BOSS_ARENA.r - 28) {
      const _aa = Math.atan2(_ady, _adx);
      player.x = BOSS_ARENA.x + Math.cos(_aa) * (BOSS_ARENA.r - 28);
      player.y = BOSS_ARENA.y + Math.sin(_aa) * (BOSS_ARENA.r - 28);
    }
  }
  if (window.fruitRaid && window.fruitRaid.active && typeof RAID_ISLANDS !== 'undefined') {
    const _ri = RAID_ISLANDS[Math.max(0, Math.min(4, (window.fruitRaid.island || 1) - 1))];
    if (_ri) {
      const _rdx = player.x - _ri.x, _rdy = player.y - _ri.y, _rd = Math.hypot(_rdx, _rdy);
      if (_rd > _ri.r - 28) {
        const _ra = Math.atan2(_rdy, _rdx);
        player.x = _ri.x + Math.cos(_ra) * (_ri.r - 28);
        player.y = _ri.y + Math.sin(_ra) * (_ri.r - 28);
      }
    }
  }
  if (state.tutorialPhase) {
    // Keep player inside Training Grounds during tutorial phase
    const distTut = Math.hypot(player.x - TUTORIAL_ISLAND.x, player.y - TUTORIAL_ISLAND.y);
    if (distTut > TUTORIAL_ISLAND.r - 20) {
      const ang = Math.atan2(player.y - TUTORIAL_ISLAND.y, player.x - TUTORIAL_ISLAND.x);
      player.x = TUTORIAL_ISLAND.x + Math.cos(ang) * (TUTORIAL_ISLAND.r - 20);
      player.y = TUTORIAL_ISLAND.y + Math.sin(ang) * (TUTORIAL_ISLAND.r - 20);
    }
  }
  resolveEntityCollisions(player, player.buddhaForm ? 26 : 16);

  player.vx *= Math.pow(0.01, dt); player.vy *= Math.pow(0.01, dt);
  state.x = player.x; state.y = player.y;

  if (player.z > 0 || player.vz !== 0) {
    player.z += player.vz * dt; player.vz -= 680 * dt;
    if (player.z <= 0) { player.z = 0; player.vz = 0; player.geppoLeft = 4 + (d.rPass.extraGeppo || 0); }
  }

  if (mouse.down) performBasicAttack();

  chests.forEach(c => { if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dt); });
  worldProps.forEach(p => { if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt); });
  if (!state.tutorialPhase) {
    _fruitSpawnTimer -= dt;
    if (_fruitSpawnTimer <= 0) { _fruitSpawnTimer = 90; spawnWorldFruit(true); }
  }
  destructibles.forEach(ds => {
    if (ds.hitFlash > 0) ds.hitFlash = Math.max(0, ds.hitFlash - dt);
    if (ds.respawn > 0) {
      ds.respawn = Math.max(0, ds.respawn - dt);
      if (ds.respawn === 0) ds.hp = ds.maxHp;
    }
  });

  enemies.forEach(e => {
    if (e.respawn > 0) {
      e.respawn = Math.max(0, e.respawn - dt);
      if (e.respawn === 0) { e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; e.aggro = false; e.announced = false; }
      return;
    }
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
    if (e.atkCd > 0) e.atkCd = Math.max(0, e.atkCd - dt);
    if (e.typeKey === 'SaberExpert' && (!state.saberPuzzle || state.saberPuzzle.step < 5)) { e.aggro = false; return; }
    if (e.isRushBoss) {
      e.aggro = true;
      const _bdx = e.x - BOSS_ARENA.x, _bdy = e.y - BOSS_ARENA.y, _bd = Math.hypot(_bdx, _bdy);
      if (_bd > BOSS_ARENA.r - 40) {
        const _ba = Math.atan2(_bdy, _bdx);
        e.x = BOSS_ARENA.x + Math.cos(_ba) * (BOSS_ARENA.r - 40);
        e.y = BOSS_ARENA.y + Math.sin(_ba) * (BOSS_ARENA.r - 40);
      }
    }
    if (e.spd === 0) return;

    if (!e.role) {
      if (e.isBoss) e.role = 'boss';
      else if (/DesertOfficer|DarkMaster|MilitarySpy|Shanda|GalleyCaptain|FishmanWarrior/.test(e.typeKey)) e.role = 'ranger';
      else if (/Monkey|SkyBandit|TogaWarrior|ChiefPetty|Fishman$/.test(e.typeKey)) e.role = 'skirmisher';
      else if (/Gorilla|Brute|Snowman|Gladiator|DangerPrisoner|GodsGuard/.test(e.typeKey)) e.role = 'bruiser';
      else e.role = 'fighter';
      e.strafeDir = (Math.random() < 0.5 ? 1 : -1);
      e.strafeTimer = 1.2 + Math.random() * 1.4;
      e.patrolTimer = Math.random() * 2.0;
    }

    const distToPlayer = Math.hypot(player.x - e.x, player.y - e.y);
    const distHome = Math.hypot(e.homeX - e.x, e.homeY - e.y);

    if (!e.aggro && distToPlayer < (e.isBoss ? 430 : 300) && distHome < 640) {
      e.aggro = true;
      spawnFloatingText(e.x, e.y - 32, '!', '#fde047', 15);
      if (!e.isBoss) {
        enemies.forEach(ally => {
          if (ally !== e && ally.respawn === 0 && !ally.aggro && ally.spd > 0 && ally.islandId === e.islandId && Math.hypot(ally.x - e.x, ally.y - e.y) < 200) {
            ally.aggro = true;
            spawnFloatingText(ally.x, ally.y - 30, '!', '#fde047', 13);
          }
        });
      }
    } else if (distHome > 680 || distToPlayer > 720) {
      e.aggro = false;
      e.windup = null;
    }

    if (e.telegraph) {
      e.telegraph.t -= dt;
      if (e.telegraph.t <= 0) {
        if (Math.hypot(player.x - e.telegraph.x, player.y - e.telegraph.y) <= e.telegraph.r) {
          const bStat = e.typeKey === 'MagmaAdmiral' ? 'burn' : e.typeKey === 'Yeti' ? 'freeze' : e.typeKey === 'ThunderGod' ? 'shock' : null;
          damagePlayer(e.dmg * (e.telegraph.mult || 1), e, { guardBreak: true, antiParry: true, antiDodge: e.isBoss, status: bStat });
        }
        for (let i = 0; i < 14; i++) {
          const a = (Math.PI * 2 * i) / 14;
          spawnParticle(e.telegraph.x, e.telegraph.y, Math.cos(a)*130, Math.sin(a)*130, '#ef4444', 5, 0.35);
        }
        e.telegraph = null;
      }
      return;
    }

    if (e.statuses) {
      if (e.statuses.burn > 0) {
        e.statuses.burn -= dt; e._burnTick = (e._burnTick || 0) + dt;
        if (e._burnTick >= 0.5) {
          e._burnTick = 0;
          const bd = Math.max(4, Math.floor(e.maxHp * 0.025));
          spawnFloatingText(e.x, e.y - 24, `-${bd} BURN`, '#f97316', 11);
          spawnParticle(e.x, e.y, 0, -50, '#f97316', 5, 0.3);
          if (e.hp - bd <= 0 && typeof damageEnemy === 'function') damageEnemy(e, bd + 5, 'fruit', 0, state.equippedFruit);
          else e.hp = Math.max(0, e.hp - bd);
        }
      }
      if (e.statuses.poison > 0) {
        e.statuses.poison -= dt; e._poisTick = (e._poisTick || 0) + dt;
        if (e._poisTick >= 0.5) {
          e._poisTick = 0;
          const pd = Math.max(4, Math.floor(e.maxHp * 0.028));
          spawnFloatingText(e.x, e.y - 24, `-${pd} POISON`, '#a855f7', 11);
          spawnParticle(e.x, e.y, 0, -45, '#a855f7', 5, 0.3);
          if (e.hp - pd <= 0 && typeof damageEnemy === 'function') damageEnemy(e, pd + 5, 'fruit', 0, state.equippedFruit);
          else e.hp = Math.max(0, e.hp - pd);
        }
      }
      if (e.statuses.freeze > 0) e.statuses.freeze -= dt;
      if (e.statuses.shock > 0) { e.statuses.shock -= dt; e.stunTimer = Math.max(e.stunTimer || 0, 0.25); }
    }
    if (e.isBoss || e.lv >= 45) {
      e.blkCd = (e.blkCd || 5) - dt;
      if (e.blkCd <= 0 && e.aggro && !e.telegraph && !e.windup && (e.stunTimer || 0) <= 0) {
        e.blkTime = 1.25; e.blkCd = 7.5;
      }
      if (e.blkTime > 0) e.blkTime -= dt;
    }
    if (e.stunTimer > 0) {
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      e.windup = null;
      e.vx *= Math.pow(0.05, dt); e.vy *= Math.pow(0.05, dt);
      return;
    }

    if (e.aggro) {
      const ang = Math.atan2(player.y - e.y, player.x - e.x);
      const enraged = e.isBoss && e.hp < e.maxHp * 0.5;
      if (enraged && !e.enragedNotif) {
        e.enragedNotif = true;
        spawnFloatingText(e.x, e.y - 44, 'PHASE 2 ENRAGE!', '#ef4444', 15);
      }
      if (e.m1Cd > 0) e.m1Cd -= dt;
      if (e.dashCd > 0) e.dashCd -= dt;
      if (e.evadeCd > 0) e.evadeCd -= dt;
      e.strafeTimer = (e.strafeTimer || 0) - dt;
      if (e.strafeTimer <= 0) {
        e.strafeDir = -(e.strafeDir || 1);
        e.strafeTimer = 1.2 + Math.random() * 1.4;
      }

      // Resolve active telegraphed windup (gives player a readable window to Parry/Dash/Sidestep)
      if (e.windup) {
        e.windup.t -= dt;
        e.faceX = Math.cos(e.windup.ang); e.faceY = Math.sin(e.windup.ang);
        if (e.windup.t <= 0) {
          const wa = e.windup.ang;
          if (e.windup.isRanged) {
            const pSpd = 380 + Math.min(140, e.lv * 0.25);
            projectiles.push({
              x: e.x + Math.cos(wa)*18, y: e.y + Math.sin(wa)*18,
              vx: Math.cos(wa)*pSpd, vy: Math.sin(wa)*pSpd,
              r: 8, color: e.color, dmg: e.dmg * 0.88, life: 1.5, owner: 'enemy', attacker: e, dmgType: 'bullet'
            });
            AudioManager.play('fruit');
          } else {
            const reach = e.size + (e.windup.isFin ? 46 : 36);
            slashVFX.push({ x: e.x + Math.cos(wa)*16, y: e.y + Math.sin(wa)*16, ang: wa, r: reach, color: e.windup.isFin ? '#ef4444' : e.color, life: 0.16, maxLife: 0.16, kind: e.windup.isFin ? 'ring' : 'arc' });
            AudioManager.play('punch');
            if (Math.hypot(player.x - e.x, player.y - e.y) <= reach + 12) {
              damagePlayer(e.dmg * (e.windup.isFin ? 0.98 : 0.68), e, { guardBreak: e.windup.isFin && (e.isBoss || e.role === 'bruiser') });
            }
            if (e.windup.isFin && e.role === 'fighter') {
              e.vx -= Math.cos(wa) * 210; e.vy -= Math.sin(wa) * 210;
            }
          }
          e.windup = null;
        }
      } else {
        const _frz = (e.statuses && e.statuses.freeze > 0) ? 0.52 : 1;
        const _spM = enraged ? 1.28 : (e.role === 'skirmisher' ? 1.18 : e.role === 'bruiser' ? 0.86 : 1);
        const moveSpd = e.spd * _spM * _frz;
        e.faceX = Math.cos(ang); e.faceY = Math.sin(ang);

        if (e.role === 'ranger') {
          // Ranger keeps 185-275px spacing, kites backward if rushed, strafes while aiming
          if (distToPlayer < 145) {
            const kAng = ang + Math.PI + (e.strafeDir * 0.45);
            e.x += Math.cos(kAng) * moveSpd * 0.95 * dt; e.y += Math.sin(kAng) * moveSpd * 0.95 * dt;
            if ((e.dashCd || 0) <= 0 && distToPlayer < 95) {
              e.dashCd = 3.8;
              e.vx -= Math.cos(ang) * 340; e.vy -= Math.sin(ang) * 340;
            }
          } else if (distToPlayer > 275) {
            e.x += Math.cos(ang) * moveSpd * dt; e.y += Math.sin(ang) * moveSpd * dt;
          } else {
            const sAng = ang + (Math.PI / 2) * e.strafeDir;
            e.x += Math.cos(sAng) * moveSpd * 0.65 * dt; e.y += Math.sin(sAng) * moveSpd * 0.65 * dt;
          }
          if ((e.m1Cd || 0) <= 0 && distToPlayer < 360) {
            e.m1Cd = 1.65 + Math.random() * 0.45;
            e.windup = { t: 0.36, max: 0.36, ang, isRanged: true };
          }
        } else {
          // Melee / Skirmisher / Bruiser / Boss movement
          const meleeRange = e.size + 32;
          if (distToPlayer > meleeRange) {
            const flankOffset = e.role === 'skirmisher' ? e.strafeDir * 0.62 : e.role === 'fighter' ? e.strafeDir * 0.32 : 0;
            const moveAng = ang + flankOffset;
            e.x += Math.cos(moveAng) * moveSpd * dt; e.y += Math.sin(moveAng) * moveSpd * dt;
            if ((e.dashCd || 0) <= 0 && distToPlayer > 110 && distToPlayer < 310 && (e.isBoss || e.role === 'skirmisher' || e.lv >= 25)) {
              e.dashCd = enraged ? 2.5 : (e.role === 'skirmisher' ? 3.0 : 4.2);
              e.vx += Math.cos(ang) * 420; e.vy += Math.sin(ang) * 420;
              spawnParticle(e.x, e.y, -Math.cos(ang)*60, -Math.sin(ang)*60, e.color, 7, 0.28);
            }
            if (e.isBoss && e.atkCd <= 0 && distToPlayer < 240) {
              e.atkCd = enraged ? 2.3 : 3.2;
              const tt = enraged ? 0.45 : 0.55;
              e.telegraph = { x: player.x, y: player.y, r: enraged ? 86 : 74, t: tt, maxT: tt, mult: enraged ? 1.4 : 1.25 };
            }
          } else {
            // In melee range: circle slightly & sidestep player swings if fighter/skirmisher
            if ((e.role === 'skirmisher' || e.role === 'fighter') && player.swingTimer > 0 && (e.evadeCd || 0) <= 0) {
              e.evadeCd = 2.8;
              const evAng = ang + (Math.PI / 2) * e.strafeDir;
              e.vx += Math.cos(evAng) * 280; e.vy += Math.sin(evAng) * 280;
            }
            if ((e.m1Cd || 0) <= 0) {
              e.m1Combo = ((e.m1Combo || 0) + 1) % 3;
              const isFin = e.m1Combo === 2;
              e.m1Cd = isFin ? (enraged ? 1.15 : 1.5) : (e.isBoss ? 0.65 : 0.92);
              const wt = e.role === 'bruiser' ? 0.42 : (e.isBoss ? 0.28 : 0.32);
              e.windup = { t: wt, max: wt, ang, isFin, isRanged: false };
            }
            if (e.atkCd <= 0 && (e.isBoss || e.role === 'bruiser')) {
              e.atkCd = enraged ? 2.4 : (e.isBoss ? 3.2 : 4.2);
              const tt = enraged ? 0.44 : (e.isBoss ? 0.52 : 0.48);
              e.telegraph = { x: player.x, y: player.y, r: e.isBoss ? 76 : 62, t: tt, maxT: tt, mult: e.isBoss ? 1.3 : 1.15 };
            }
          }
        }
      }
      if (e.isBoss) {
        e.specCd -= dt;
        if (e.specCd <= 0 && distToPlayer < 380) {
          e.specCd = enraged ? 3.8 : 5.2;
          const cnt = enraged ? 8 : 6;
          for (let i = 0; i < cnt; i++) {
            const ba = enraged ? (i / cnt) * Math.PI * 2 : ang + (i - 2.5) * 0.38;
            projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ba)*320, vy: Math.sin(ba)*320, r: 9, color: enraged ? '#ef4444' : e.color, dmg: e.dmg * 0.92, life: 1.4, owner: 'enemy', antiDodge: true, attacker: e, dmgType: e.typeKey === 'ThunderGod' ? 'lightning' : 'boss_proj' });
          }
        }
      }
    } else {
      // Idle patrol around homeX/homeY instead of standing frozen
      if (distHome > 130) {
        const ang = Math.atan2(e.homeY - e.y, e.homeX - e.x);
        e.faceX = Math.cos(ang); e.faceY = Math.sin(ang);
        e.x += e.faceX * e.spd * 0.55 * dt; e.y += e.faceY * e.spd * 0.55 * dt;
      } else {
        e.patrolTimer = (e.patrolTimer || 0) - dt;
        if (e.patrolTimer <= 0) {
          if (e.patrolGoal) {
            e.patrolGoal = null;
            e.patrolTimer = 1.1 + Math.random() * 1.8;
          } else {
            const pa = Math.random() * Math.PI * 2, pr = 35 + Math.random() * 75;
            e.patrolGoal = { x: e.homeX + Math.cos(pa) * pr, y: e.homeY + Math.sin(pa) * pr };
            e.patrolTimer = 1.6 + Math.random() * 1.2;
          }
        }
        if (e.patrolGoal) {
          const pdx = e.patrolGoal.x - e.x, pdy = e.patrolGoal.y - e.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist > 8) {
            const pa = Math.atan2(pdy, pdx);
            e.faceX = Math.cos(pa); e.faceY = Math.sin(pa);
            e.x += e.faceX * e.spd * 0.32 * dt; e.y += e.faceY * e.spd * 0.32 * dt;
          } else {
            e.patrolGoal = null;
          }
        }
      }
    }

    e.x += e.vx * dt; e.y += e.vy * dt;
    e.vx *= Math.pow(0.01, dt); e.vy *= Math.pow(0.01, dt);
    resolveEntityCollisions(e, e.size);
  });

  // Lightweight pairwise separation so aggroed mobs don't stack on the exact same pixel
  for (let i = 0; i < enemies.length; i++) {
    const e1 = enemies[i];
    if (e1.respawn > 0 || e1.spd === 0) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const e2 = enemies[j];
      if (e2.respawn > 0 || e2.spd === 0) continue;
      const dx = e2.x - e1.x, dy = e2.y - e1.y;
      const minD = (e1.size || 20) + (e2.size || 20) + 10;
      if (Math.abs(dx) > minD || Math.abs(dy) > minD) continue;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < minD) {
        const push = (minD - d) * 0.35;
        const nx = dx / d, ny = dy / d;
        e1.x -= nx * push; e1.y -= ny * push;
        e2.x += nx * push; e2.y += ny * push;
      } else if (d <= 0.01) {
        e1.x -= 4; e2.x += 4;
      }
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    spawnParticle(p.x, p.y, 0, 0, p.color, p.r * 0.45, 0.16);
    let remove = p.life <= 0;
    if (p.owner === 'player') {
      for (const e of enemies) {
        if (e.respawn === 0 && Math.hypot(e.x - p.x, e.y - p.y) <= e.size + p.r) {
          damageEnemy(e, p.dmg, p.src || 'fruit', 100, p.toolKey); remove = true; break;
        }
      }
      if (!remove) {
        for (const ds of destructibles) {
          if (ds.respawn === 0 && Math.hypot(ds.x - p.x, ds.y - p.y) <= ds.r + p.r) {
            damageDestructible(ds, p.dmg); remove = true; break;
          }
        }
      }
    } else if (Math.hypot(player.x - p.x, player.y - p.y) <= 18 + p.r) {
      damagePlayer(p.dmg, p.attacker || null, { antiDodge: !!p.antiDodge, isProj: true, dmgType: p.dmgType }); remove = true;
    }
    if (remove) projectiles.splice(i, 1);
  }

  for (let i = aoeZones.length - 1; i >= 0; i--) {
    const a = aoeZones[i]; a.life -= dt;
    enemies.forEach(e => {
      if (e.respawn === 0 && !a.hitSet.has(e.id) && Math.hypot(e.x - a.x, e.y - a.y) <= a.r + e.size) {
        a.hitSet.add(e.id); damageEnemy(e, a.dmg, a.src || 'fruit', 150, a.toolKey);
      }
    });
    destructibles.forEach(ds => {
      if (ds.respawn === 0 && !a.hitSet.has(ds.id) && Math.hypot(ds.x - a.x, ds.y - a.y) <= a.r + ds.r) {
        a.hitSet.add(ds.id); damageDestructible(ds, a.dmg);
      }
    });
    if (a.life <= 0) aoeZones.splice(i, 1);
  }

  for (let i = slashVFX.length - 1; i >= 0; i--) { slashVFX[i].life -= dt; if (slashVFX[i].life <= 0) slashVFX.splice(i, 1); }
  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx*dt; p.y += p.vy*dt; p.life -= dt; if (p.life <= 0) particles.splice(i, 1); }
  if (window.OnlineManager) OnlineManager.tick(dt);
  for (let i = floatingTexts.length - 1; i >= 0; i--) { const f = floatingTexts[i]; f.y += f.vy*dt; f.life -= dt; if (f.life <= 0) floatingTexts.splice(i, 1); }

  if (state.hp <= 0) {
    if (state.equippedFruit === 'Ghost' && player.ghostReviveCd <= 0) {
      player.ghostReviveCd = 120; state.hp = d.maxHp * 0.5;
      UIManager.toast('Ghost Fruit: Second Wind Revive!');
    } else {
      if (bossRush.active) {
        bossRush.active = false;
        for (let i = enemies.length - 1; i >= 0; i--) { if (enemies[i].isRushBoss) enemies.splice(i, 1); }
      }
      state.hp = d.maxHp; state.energy = d.maxEn; state.inBoat = false;
      if (window.fruitRaid && window.fruitRaid.active) {
        window.fruitRaid.active = false;
        for (let i = enemies.length - 1; i >= 0; i--) { if (enemies[i].isRaidMob || enemies[i].isRaidBoss) enemies.splice(i, 1); }
        UIManager.toast('Fruit Raid failed! Returned to spawn.');
      }
      const safe = state.tutorialPhase ? TUTORIAL_ISLAND : (ISLANDS.find(i => i.id === state.spawnIsland) || ISLANDS[0]);
      player.x = safe.x; player.y = safe.y + 80;
      UIManager.toast(`Respawned at ${safe.name}.`);
    }
  }
}

function damagePlayer(rawDmg, attacker, opts = {}) {
  if (player.invuln > 0 && !opts.antiDodge) return;
  const hasHaki = attacker && (attacker.isBoss || ENEMY_TYPES[attacker.typeKey]?.hasHaki);
  if (state.equippedFruit === 'Rubber' && (opts.status === 'shock' || opts.dmgType === 'lightning' || opts.dmgType === 'bullet')) {
    spawnFloatingText(player.x, player.y - 24, 'Rubber Immunity!', '#fb7185', 12);
    return;
  }
  const _isSwordHit = !opts.isProj && attacker && /Pirate|DesertOfficer|ChiefPetty|DarkMaster|TogaWarrior|Gladiator|GalleyPirate/.test(attacker.typeKey || '');
  if (!opts.antiDodge && state.equippedFruit === 'Blade' && !hasHaki && _isSwordHit) {
    spawnFloatingText(player.x, player.y - 24, 'Blade Immunity!', '#cbd5e1', 12);
    return;
  }
  if (!opts.antiDodge && attacker && !hasHaki && state.equippedFruit && FRUITS[state.equippedFruit]?.elemental && state.level > attacker.lv) {
    const fCol = FRUITS[state.equippedFruit].color;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      spawnParticle(player.x, player.y, Math.cos(a)*90, Math.sin(a)*90, fCol, 5, 0.3);
    }
    spawnFloatingText(player.x, player.y - 24, 'Elemental Dodge!', fCol, 12);
    return;
  }
  if (!opts.antiDodge && state.haki.obsActive && state.haki.obsCharges > 0) {
    state.haki.obsCharges--; player.invuln = 0.4;
    spawnFloatingText(player.x, player.y - 24, 'Instinct Dodge!', '#fde047', 12); return;
  }
  const d = getDerivedStats();
  const dmg = Math.max(1, Math.floor(rawDmg * (1 - d.dmgReduction)));
  if (state.inBoat && player.boatHp > 0) {
    player.boatHp = Math.max(0, player.boatHp - dmg);
    player.hitFlash = 0.14; player.invuln = 0.22;
    spawnFloatingText(player.x, player.y - 22, `-${dmg} Hull`, '#fb923c', 13);
    if (player.boatHp <= 0) {
      state.inBoat = false;
      UIManager.toast('Your boat was sunk! Re-board to deploy a repaired vessel.');
    }
    return;
  }
  state.hp -= dmg; player.hitFlash = 0.18; player.invuln = 0.25;
  player.screenShake = Math.max(player.screenShake, 4);
  spawnFloatingText(player.x, player.y - 22, `-${dmg}`, '#ef4444', 13);
  if (opts.status) {
    player.statuses[opts.status] = Math.max(player.statuses[opts.status] || 0, opts.status === 'freeze' ? 2.4 : 3.0);
    spawnFloatingText(player.x, player.y - 38, opts.status.toUpperCase() + '!', '#f97316', 12);
  }
}

{const _upd=update;update=function(dt){_upd(dt);VFX.update(dt);updateAutoFarm(dt)};}
