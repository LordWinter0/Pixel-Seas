'use strict';
/* ===================== AUDIO MANAGER ===================== */
const AudioManager = {
  ctx: null, muted: false, vol: 0.4,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(()=>{});
  },
  getNoiseBuffer() {
    if (this._noiseBuf || !this.ctx) return this._noiseBuf;
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  },
  playNoise(dur, freq, q, volScale) {
    const buf = this.getNoiseBuffer();
    if (!buf) return;
    const now = this.ctx.currentTime;
    const srcNode = this.ctx.createBufferSource();
    srcNode.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.setValueAtTime(freq, now); filter.Q.setValueAtTime(q, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(this.vol * volScale, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    srcNode.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    srcNode.start(now); srcNode.stop(now + dur);
  },
  play(type) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const jit = 0.92 + Math.random() * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain); gain.connect(this.ctx.destination);
      const v = this.vol * 0.25;
      if (type === 'punch') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(190 * jit, now);
        osc.frequency.exponentialRampToValueAtTime(55 * jit, now + 0.09);
        gain.gain.setValueAtTime(v, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.09);
        this.playNoise(0.06, 420 * jit, 1.2, 0.12);
      } else if (type === 'sword') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(520 * jit, now);
        osc.frequency.exponentialRampToValueAtTime(160 * jit, now + 0.12);
        gain.gain.setValueAtTime(v * 0.7, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.12);
      } else if (type === 'fruit') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(320 * jit, now);
        osc.frequency.exponentialRampToValueAtTime(760 * jit, now + 0.18);
        gain.gain.setValueAtTime(v, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'hit') {
        osc.type = 'square'; osc.frequency.setValueAtTime(120 * jit, now);
        osc.frequency.exponentialRampToValueAtTime(45 * jit, now + 0.07);
        gain.gain.setValueAtTime(v * 0.5, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now); osc.stop(now + 0.07);
        this.playNoise(0.08, 280 * jit, 0.9, 0.14);
      } else if (type === 'levelup' || type === 'quest') {
        [523, 659, 784, 1046].forEach((f, i) => {
          const o = this.ctx.createOscillator(), g = this.ctx.createGain();
          o.connect(g); g.connect(this.ctx.destination);
          o.type = 'triangle'; o.frequency.setValueAtTime(f, now + i * 0.07);
          g.gain.setValueAtTime(v, now + i * 0.07); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
          o.start(now + i * 0.07); o.stop(now + i * 0.07 + 0.22);
        });
      } else if (type === 'boss') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(70, now + 0.45);
        gain.gain.setValueAtTime(v, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now); osc.stop(now + 0.45);
      } else if (type === 'chest' || type === 'click') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(type === 'chest' ? 740 : 440, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'chest' ? 1120 : 540, now + 0.1);
        gain.gain.setValueAtTime(v * 0.6, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
      }
    } catch {}
  }
};

/* ===================== GAME STATE & SAVE MANAGER ===================== */
function xpForLevel(lv) {
  if (lv >= MAX_LEVEL) return 999999999;
  if (lv < 100) return Math.floor(180 + Math.pow(lv, 1.98) * 1.75);           // ~2.5 lv/quest
  if (lv < 700) return Math.floor(15000 + Math.pow(lv - 90, 2.18) * 1.32);     // ~2.0 -> 1.5 lv/quest
  const t = (lv - 700) / 800;                                                  // Sea 2: ~1.5 -> 1.2 lv/quest
  return Math.floor(1750000 * Math.pow(1 + t * 3.55, 1.95));
}
function masteryXpForLevel(lv) {
  if (lv >= 600) return 999999999;
  return Math.floor(40 + Math.pow(lv, 1.55) * 12);
}

function applyMaxMastery(targetState) {
  if (!targetState) return targetState;
  targetState.styleMastery = targetState.styleMastery || {};
  targetState.swordMastery = targetState.swordMastery || {};
  targetState.fruitMastery = targetState.fruitMastery || {};
  Object.keys(STYLES).forEach(k => { targetState.styleMastery[k] = { lv: 600, xp: 0 }; });
  Object.keys(SWORDS).forEach(k => { targetState.swordMastery[k] = { lv: 600, xp: 0 }; });
  Object.keys(FRUITS).forEach(k => { targetState.fruitMastery[k] = { lv: 600, xp: 0 }; });
  return targetState;
}

function createFreshState() {
  const raceKeys = Object.keys(RACES).filter(k => RACES[k].sea1);
  const assignedRace = raceKeys[Math.floor(Math.random() * raceKeys.length)];
  const fresh = {
    version: 2,
    race: assignedRace,
    raceTier: 1,
    level: 1,
    xp: 0,
    beli: 0,
    totalBeliEarned: 0,
    debugSpeed: false,
    statPoints: 0,
    stats: { melee: 1, defense: 1, sword: 1, fruit: 1, gun: 1 },
    x: TUTORIAL_ISLAND.x, y: TUTORIAL_ISLAND.y + 180,
    tutorialPhase: true,
    tutorialStep: 0,
    hp: 100, energy: 100,
    activeMode: 'style',
    ownedGuns: [], equippedGun: null, gunMastery: {}, faction: null, worldScale: WORLD_SCALE,
    equippedStyle: 'Combat',
    ownedStyles: ['Combat'],
    styleMastery: { Combat: { lv: 1, xp: 0 } },
    equippedSword: null,
    ownedSwords: [],
    swordMastery: {},
    equippedFruit: null,
    dragonVariant: 'west',
    fruitMastery: {},
    physicalFruits: [],
    equippedAccessory: null,
    ownedAccessories: [],
    materials: {},
    haki: {
      enhUnlocked: false, enhActive: false, enhLv: 1, enhXp: 0,
      obsUnlocked: false, obsActive: false, obsCharges: 3, obsMax: 3, obsLv: 1, obsXp: 0,
      geppoUnlocked: false, geppoMax: 4,
      flashUnlocked: false, soruUnlocked: false
    },
    ownedBoats: [],
    equippedBoat: null,
    inBoat: false,
    activeQuest: null,
    completedQuests: [],
    discoveredIslands: ['starter_pirate'],
    bossesDefeated: {},
    fruitsDiscovered: [],
    gachaNextTime: 0,
    playtimeSec: 0,
    bounty: 0,
    spawnIsland: 'starter_pirate',
    swordUpgrades: {},
    autoRepeatQuest: false,
    compassMode: 'quest',
    saberPuzzle: { buttons: [false,false,false,false,false], step: 0 },
    firstSeaCompleted: false,
    currentSea: 1,
    sea2Unlocked: false,
    sea2QuestStep: 0,
    fragments: 0,
    ectoplasm: 0,
    raceTier: 1,
    awakenedMoves: {},
    keys: { libraryKey: false, hiddenKey: false, waterKey: false, fistOfDarkness: false, fireEssence: false, hellfireTorch: false, coreBrain: false },
    flowers: { red: false, blue: false, yellow: false },
    flowerQuestActive: false,
    swanUnlocked: false,
    s2ChestsCollected: 0,
    s2KillsForV3: 0,
    ghoulNightKills: 0,
    factoryNextAt: 0,
    ownedHakiColors: ['Default'],
    hakiColor: 'Default',
    equippedTitle: '',
    loadouts: [null, null, null],
    raidsCleared: 0,
    appearance: { skin: '#f5cfa0', hairStyle: 'bacon', hair: '#7a4a1e', shirt: '#0284c7', pants: '#1f2a44' },
    friends: [],
    settings: { muted: false, vol: 0.4, mobileControls: 'auto', particles: true, remoteVfx: true }
  };
  return fresh;
}

let state = null;

const SaveManager = {
  hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } },
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.level !== 'number' || !RACES[parsed.race]) return null;
      const merged = Object.assign(createFreshState(), parsed);
      merged.fruitMastery = merged.fruitMastery || {};
      merged.stats = Object.assign({ melee: 1, defense: 1, sword: 1, fruit: 1, gun: 1 }, merged.stats);
      merged.ownedGuns = merged.ownedGuns || []; merged.gunMastery = merged.gunMastery || {};
      merged.flowers = Object.assign({ red: false, blue: false, yellow: false }, merged.flowers || {});
      merged.ownedHakiColors = merged.ownedHakiColors || ['Default'];
      merged.hakiColor = merged.hakiColor || 'Default';
      merged.loadouts = Array.isArray(merged.loadouts) ? merged.loadouts : [null, null, null];
      if (!merged.faction && !merged.tutorialPhase) merged.faction = merged.spawnIsland === 'starter_marine' ? 'marine' : 'pirate';
      if (merged.currentSea === 2 && typeof setActiveSea === 'function') setActiveSea(2);
      if (merged.worldScale !== WORLD_SCALE) {
        merged.worldScale = WORLD_SCALE;
        if (!merged.tutorialPhase) { const _i = ISLANDS.find(i => i.id === merged.spawnIsland) || ISLANDS[0]; merged.x = _i.x; merged.y = _i.y + 80; merged.inBoat = false; }
      }
      return merged;
    } catch { return null; }
  },
  save(silent = true) {
    if (!state) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (window.OnlineManager) OnlineManager.saveCloud(state, !silent);
      if (!silent) UIManager.toast('Game saved!');
    } catch {}
  },
  exportJSON() { return JSON.stringify(state, null, 2); },
  importJSON(str) {
    try {
      const parsed = JSON.parse(str);
      if (!parsed || typeof parsed.level !== 'number' || !RACES[parsed.race]) {
        UIManager.toast('Invalid save file.'); return false;
      }
      state = Object.assign(createFreshState(), parsed);
      SaveManager.save();
      UIManager.toast('Save imported!');
      return true;
    } catch { UIManager.toast('Failed to parse JSON.'); return false; }
  }
};

/* ===================== DEALER & FRUIT & GACHA ===================== */
const DealerManager = {
  getSlotIndex() { return Math.floor(Date.now() / STOCK_INTERVAL_MS); },
  getCountdownMs() { return (this.getSlotIndex() + 1) * STOCK_INTERVAL_MS - Date.now(); },
  seededRand(seed) {
    let s = (seed ^ 0x5f3759df) >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  },
  getCurrentStock() {
    const rand = this.seededRand(this.getSlotIndex());
    const keys = Object.keys(FRUITS);
    const targetCount = 6 + Math.floor(rand() * 3);
    const stock = new Set();
    const starters = keys.filter(k => (FRUITS[k].stockWeight || 0) >= 25);
    if (starters.length) stock.add(starters[Math.floor(rand() * starters.length)]);
    const pool = keys.map(k => ({ k, w: FRUITS[k].stockWeight || 5 }));
    let guard = 0;
    while (stock.size < targetCount && guard++ < 80) {
      const totalW = pool.reduce((s, p) => s + (stock.has(p.k) ? 0 : p.w), 0);
      if (totalW <= 0) break;
      let r = rand() * totalW;
      for (const p of pool) {
        if (stock.has(p.k)) continue;
        r -= p.w;
        if (r <= 0) { stock.add(p.k); break; }
      }
    }
    return stock;
  },
  buyFruit(key) {
    const f = FRUITS[key];
    if (!f || !this.getCurrentStock().has(key)) { UIManager.toast('Out of stock!'); return; }
    if (state.beli < f.price) { UIManager.toast('Not enough Beli!'); return; }
    if (key === 'Dragon') {
      window._pendingDragonAction = { type: 'buy', price: f.price };
      closeModal('npcModal');
      document.getElementById('dragonVariantModal').classList.add('open');
      return;
    }
    state.beli -= f.price;
    FruitManager.equipFruit(key);
    UIManager.toast(`Purchased & equipped ${f.name} Fruit!`);
    AudioManager.play('levelup');
    SaveManager.save();
  }
};

const FruitManager = {
  equipFruit(key) {
    state.equippedFruit = key;
    if (!state.fruitMastery[key]) state.fruitMastery[key] = { lv: 1, xp: 0 };
    if (!state.fruitsDiscovered.includes(key)) state.fruitsDiscovered.push(key);
    player.buddhaForm = false; player.buddhaTimer = 0;
    player.transformForm = null; player.flight = null;
    player.portalEscape = 0; player.portalRift = null; player.controlRoom = null;
    player.fury = 100;
  },
  addPhysicalFruit(key) {
    const id = 'pf_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
    state.physicalFruits.push({ id, fruitKey: key });
    if (!state.fruitsDiscovered.includes(key)) state.fruitsDiscovered.push(key);
  },
  consumePhysicalFruit(id) {
    const idx = state.physicalFruits.findIndex(p => p.id === id);
    if (idx === -1) return;
    const item = state.physicalFruits[idx];
    if (item.fruitKey === 'Dragon') {
      window._pendingDragonAction = { type: 'consume', id };
      closeModal('mainModal');
      document.getElementById('dragonVariantModal').classList.add('open');
      return;
    }
    state.physicalFruits.splice(idx, 1);
    this.equipFruit(item.fruitKey);
    for (let i = 0; i < 34; i++) {
      const ang = (Math.PI * 2 * i) / 34;
      spawnParticle(player.x, player.y, Math.cos(ang)*180, Math.sin(ang)*180, FRUITS[item.fruitKey].color, 6, 0.7);
    }
    AudioManager.play('levelup');
    UIManager.toast(`Consumed ${FRUITS[item.fruitKey].name} Fruit!`);
    SaveManager.save();
  },
  addMasteryXp(amt) { awardMasteryXp('fruit', state.equippedFruit, amt); }
};

const GachaManager = {
  getPrice() { return 25000 + state.level * 350; },
  roll() {
    if (state.level < 15) { UIManager.toast('Requires Level 15!'); return; }
    const now = Date.now();
    if (now < state.gachaNextTime) { UIManager.toast(`Cooldown: ${Math.ceil((state.gachaNextTime - now)/1000)}s`); return; }
    const price = this.getPrice();
    if (state.beli < price) { UIManager.toast('Not enough Beli!'); return; }
    state.beli -= price;
    state.gachaNextTime = now + 45000;
    const r = Math.random() * 100;
    let rarity = 'Common';
    if (r >= 99) rarity = 'Mythical';
    else if (r >= 92) rarity = 'Legendary';
    else if (r >= 75) rarity = 'Rare';
    else if (r >= 45) rarity = 'Uncommon';
    const pool = Object.keys(FRUITS).filter(k => FRUITS[k].rarity === rarity);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    FruitManager.addPhysicalFruit(chosen);
    SaveManager.save();
    AudioManager.play('levelup');
    const f = FRUITS[chosen];
    document.getElementById('gachaFruitIcon').textContent = f.icon;
    document.getElementById('gachaFruitName').textContent = `${f.name} Fruit`;
    document.getElementById('gachaFruitRarity').textContent = f.rarity.toUpperCase();
    document.getElementById('gachaFruitRarity').style.color = RARITY_COLORS[f.rarity];
    document.getElementById('gachaFruitDesc').textContent = `${f.cat} type · Stored in your Physical Fruit Inventory!`;
    document.getElementById('gachaRevealModal').style.display = 'flex';
  }
};

