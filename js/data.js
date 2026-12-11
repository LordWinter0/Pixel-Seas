'use strict';
/* ===================== CONSTANTS & DATA ===================== */
const MAX_LEVEL = 1500;
const WORLD_SCALE = 3; // layout version: bump to re-place old saves after moving islands
const WORLD_W = 78790;
const WORLD_H = 59449;
const BOSS_ARENA = { x: 10500, y: 17200, r: 920 };
const RAID_ISLANDS = [
  { id:'raid_1', name:'Raid Island 1', x:3600,  y:21500, r:560, color:'#334155', accent:'#f97316' },
  { id:'raid_2', name:'Raid Island 2', x:5600,  y:21500, r:560, color:'#1e293b', accent:'#38bdf8' },
  { id:'raid_3', name:'Raid Island 3', x:7600,  y:21500, r:560, color:'#312e81', accent:'#a855f7' },
  { id:'raid_4', name:'Raid Island 4', x:9600,  y:21500, r:560, color:'#450a0a', accent:'#ef4444' },
  { id:'raid_5', name:'Raid Island 5', x:11600, y:21500, r:640, color:'#1e1b4b', accent:'#fde047' },
];
const bossRush = { active: false, mode: 'all', queue: [], idx: 0, returnX: 0, returnY: 0, kills: 0, startTime: 0 };
const STOCK_INTERVAL_MS = 15 * 60 * 1000;
const SAVE_KEY = 'bloxfruits_firstsea_save_v1';


const HAKI_COLORS = {
  Default:       { name:'Obsidian (Default)', color:'#1e1b4b', glow:'#7c3aed', rarity:'Common',    cost:0 },
  BrightYellow:  { name:'Bright Yellow',      color:'#facc15', glow:'#fde047', rarity:'Common',    cost:500 },
  OrangeSoda:    { name:'Orange Soda',        color:'#f97316', glow:'#fb923c', rarity:'Common',    cost:500 },
  Emerald:       { name:'Emerald',            color:'#16a34a', glow:'#4ade80', rarity:'Rare',      cost:800 },
  Aquamarine:    { name:'Aquamarine',         color:'#0891b2', glow:'#22d3ee', rarity:'Rare',      cost:800 },
  PureRed:       { name:'Pure Red',           color:'#dc2626', glow:'#f87171', rarity:'Legendary', cost:1500 },
  SnowWhite:     { name:'Snow White',         color:'#e2e8f0', glow:'#ffffff', rarity:'Legendary', cost:1500 },
  WinterSky:     { name:'Winter Sky',         color:'#ec4899', glow:'#f9a8d4', rarity:'Legendary', cost:1500 },
  RainbowSavior: { name:'Rainbow Savior',     color:'#ec4899', glow:'#38bdf8', rarity:'Mythical',  cost:3000, rainbow:true }
};

const TITLES = [
  { id:'pirate',     name:'The Pirate',               color:'#fde047', check: s => s.faction !== 'marine' },
  { id:'marine',     name:'The Marine',               color:'#93c5fd', check: s => s.faction === 'marine' },
  { id:'explorer',   name:'The Explorer',             color:'#4ade80', check: s => (s.discoveredIslands?.length || 0) >= 10 },
  { id:'bounty',     name:'Bounty Hunter',            color:'#fb923c', check: s => (s.bounty || 0) >= 100000 },
  { id:'warlord',    name:'Warlord of the Sea',       color:'#f97316', check: s => (s.bounty || 0) >= 500000 },
  { id:'emperor',    name:'Emperor of the Sea',       color:'#ef4444', check: s => (s.bounty || 0) >= 1000000 },
  { id:'pirate_king',name:'King of the Pirates',      color:'#facc15', check: s => (s.bounty || 0) >= 2500000 },
  { id:'richest',    name:'The Richest in the World', color:'#22c55e', check: s => (s.beli || 0) >= 5000000 },
  { id:'sword_mst',  name:'Sword Master',             color:'#38bdf8', check: s => Object.values(s.swordMastery || {}).some(m => m.lv >= 300) },
  { id:'elem_mst',   name:'Master of Elements',       color:'#a855f7', check: s => Object.values(s.fruitMastery || {}).some(m => m.lv >= 300) },
  { id:'awakened',   name:'Awakened',                 color:'#c084fc', check: s => Object.values(s.awakenedMoves || {}).some(a => a && a.length > 0) },
  { id:'full_power', name:'Full Power',               color:'#fde047', check: s => (s.raceTier || 1) >= 3 },
  { id:'swan_nem',   name:"Swan's Nemesis",           color:'#f472b6', check: s => (s.bossesDefeated?.DonSwan || 0) > 0 },
  { id:'dark_ruler', name:'Ruler of the Dark',        color:'#818cf8', check: s => (s.bossesDefeated?.Darkbeard || 0) > 0 },
  { id:'undead',     name:'The Undead',               color:'#a855f7', check: s => s.race === 'Ghoul' },
  { id:'cyborg_t',   name:'The Cyborg',               color:'#22d3ee', check: s => s.race === 'Cyborg' },
  { id:'raid_mst',   name:'Raid Master',              color:'#f97316', check: s => (s.raidsCleared || 0) >= 3 },
  { id:'peak',       name:'Peak Performance',         color:'#fde047', check: s => (s.level || 1) >= MAX_LEVEL }
];

const RARITY_COLORS = {
  Common: '#9ca3af',
  Uncommon: '#4ade80',
  Rare: '#38bdf8',
  Legendary: '#c084fc',
  Mythical: '#f43f5e'
};

const RACES = {
  Human: {
    name: 'Human', color: '#fbbf24', skin: '#f5cfa0', hair: '#3b2414', icon: '🧑', sea1: true,
    desc: 'Balanced warriors with +10% all damage (V1).',
    tiers: { 1: 'V1: +10% All Damage', 2: 'V2 (Sea 2): +Flash Step range & faster cooldowns', 3: 'V3 (Sea 2): Last Resort (+30% DMG)' },
    passive: () => ({ dmgMult: 1.10, speedMult: 1, regenMult: 1, waterDmgMult: 1 }),
    abilityName: 'Last Resort', abilityDesc: 'Unleash fierce focus: +30% all damage for 8s.', cd: 28, unlockLv: 150
  },
  Mink: {
    name: 'Mink', color: '#38bdf8', skin: '#f1d4b3', hair: '#e2e8f0', icon: '⚡', sea1: true,
    desc: 'Agile tribe with +22% movement speed (V1).',
    tiers: { 1: 'V1: +22% Move Speed', 2: 'V2 (Sea 2): +40% Speed & half Dash energy', 3: 'V3 (Sea 2): Agility (+55% Speed)' },
    passive: () => ({ dmgMult: 1, speedMult: 1.22, regenMult: 1.05, waterDmgMult: 1 }),
    abilityName: 'Agility', abilityDesc: 'Surge with lightning speed (+55% speed & reduced dash CD) for 7s.', cd: 22, unlockLv: 150
  },
  Sharkman: {
    name: 'Sharkman', color: '#0ea5e9', skin: '#67b7d1', hair: '#0f172a', icon: '🦈', sea1: true,
    desc: 'Oceanborn fighters: 80% reduced water damage, +40% swim speed, +10% Max HP (V1).',
    tiers: { 1: 'V1: Water Resistance & +10% HP', 2: 'V2 (Sea 2): Full Water Immunity & faster swim', 3: 'V3 (Sea 2): Water Body (-60% DMG taken)' },
    passive: () => ({ dmgMult: 1, speedMult: 1, regenMult: 1, waterDmgMult: 0.2, hpMult: 1.10, swimMult: 1.4 }),
    abilityName: 'Water Body', abilityDesc: 'Harden scales: take 60% less damage for 6s.', cd: 26, unlockLv: 150
  },
  Angel: {
    name: 'Angel', color: '#fde047', skin: '#fce3c2', hair: '#fef08a', icon: '🪽', sea1: true,
    desc: 'Skyborn guardians with +35% Energy regen and +2 Geppo air jumps (V1).',
    tiers: { 1: 'V1: +35% Energy Regen & +2 Air Jumps', 2: 'V2 (Sea 2): Higher Sky Jump & gliding', 3: 'V3 (Sea 2): Heavenly Blood (Heal + DEF)' },
    passive: () => ({ dmgMult: 1, speedMult: 1.05, regenMult: 1.35, extraGeppo: 2, waterDmgMult: 1 }),
    abilityName: 'Heavenly Blood', abilityDesc: 'Restore 25% HP & Energy and gain +20% defense for 6s.', cd: 30, unlockLv: 150
  },
  Ghoul: {
    name: 'Ghoul', color: '#a855f7', skin: '#cbd5e1', hair: '#1e1b4b', icon: '🦇', sea1: false, sea2Only: true,
    desc: 'Sea 2 Race (Locked in First Sea).',
    tiers: { 1: 'V1 (Sea 2): Melee Lifesteal', 2: 'V2 (Sea 2): Enhanced Lifesteal', 3: 'V3 (Sea 2): Heightened Senses' },
    passive: () => ({ dmgMult: 1, speedMult: 1, regenMult: 1, waterDmgMult: 1 }),
    abilityName: 'Heightened Senses', abilityDesc: 'Sea 2 Race Ability.', cd: 25, unlockLv: 999
  },
  Cyborg: {
    name: 'Cyborg', color: '#22d3ee', skin: '#94a3b8', hair: '#0f172a', icon: '🤖', sea1: false, sea2Only: true,
    desc: 'Mechanical warriors unlocked at the Hot & Cold Raid Lab in Second Sea.',
    tiers: { 1: 'V1: +10% Defense & Energy', 2: 'V2: Energy Regen on hit', 3: 'V3: Energy Core Overload' },
    passive: (t=1) => ({ dmgMult: 1 + (t>=2?0.08:0), speedMult: 1.05, regenMult: 1.2, waterDmgMult: 1 }),
    abilityName: 'Energy Core', abilityDesc: '+30% Defense & shockwave aura for 6s.', cd: 25, unlockLv: 700
  },
  Ghoul: {
    name: 'Ghoul', color: '#a855f7', skin: '#cbd5e1', hair: '#1e1b4b', icon: '🦇', sea1: false, sea2Only: true,
    desc: 'Night-stalkers unlocked on the Cursed Ship (100 Ectoplasm + Hellfire Torch).',
    tiers: { 1: 'V1: +15% Speed & Life Steal', 2: 'V2: +20% Melee Life Steal', 3: 'V3: Heightened Senses' },
    passive: (t=1) => ({ dmgMult: 1 + (t>=3?0.12:0.05), speedMult: 1.15, regenMult: 1.15, waterDmgMult: 1 }),
    abilityName: 'Heightened Senses', abilityDesc: '+25% Damage, +30% Speed & -20% Cooldowns for 7s.', cd: 25, unlockLv: 1000
  }
};

const BOATS = [
  { id: 'dinghy', name: 'Wooden Dinghy', price: 0, speed: 280, hp: 200, color: '#a16207', size: 24 },
  { id: 'sloop', name: 'Pirate Sloop', price: 5000, speed: 380, hp: 400, color: '#b45309', size: 28 },
  { id: 'brig', name: 'Marine Brigantine', price: 25000, speed: 490, hp: 750, color: '#cbd5e1', size: 32 },
  { id: 'galleon', name: 'Grand Galleon', price: 100000, speed: 620, hp: 1400, color: '#f59e0b', size: 38 }
];

const FRUITS = {
  // Common (7)
  Rocket:   { name:'Rocket',   cat:'Natural',   rarity:'Common',    price:5000,    color:'#94a3b8', icon:'🚀', stockWeight:25, m1:false,
    skills:[
      {key:'Z', name:'Missile Fist', type:'proj', cd:2.5, en:12, dmg:1.2, req:1, desc:'Fires an explosive rocket fist.'},
      {key:'X', name:'Air Strike', type:'aoe', cd:5, en:20, dmg:1.55, req:20, desc:'Calls down a cluster of rockets.'},
      {key:'C', name:'Rocket Crash', type:'dash', cd:6, en:22, dmg:1.8, req:50, desc:'Propel forward and slam the ground.'},
      {key:'F', name:'Blast Off', type:'flight', speed:420, cd:4, en:10, dmg:0.8, req:75, desc:'Ignite thrusters to fly rapidly across the map.'}
    ]},
  Spin:     { name:'Spin',     cat:'Natural',   rarity:'Common',    price:7500,    color:'#a3e635', icon:'🌀', stockWeight:22, m1:false,
    skills:[
      {key:'Z', name:'Razor Wind', type:'proj', cd:2.4, en:12, dmg:1.15, req:1, desc:'Launches spinning wind blades.'},
      {key:'X', name:'Tornado Assault', type:'nova', cd:5, en:20, dmg:1.55, req:50, desc:'Whirlwind assault around yourself.'},
      {key:'C', name:'Spinning Bomber', type:'aoe', cd:7.5, en:28, dmg:1.95, req:90, desc:'Spin and slam down with an explosive shockwave.'},
      {key:'F', name:'Helicopter Flight', type:'flight', speed:380, cd:4, en:8, dmg:0.7, req:25, desc:'Spin your limbs like a helicopter to fly.'}
    ]},
  Blade:    { name:'Blade',    cat:'Natural',   rarity:'Common',    price:30000,   color:'#e2e8f0', icon:'🗡️', stockWeight:20, m1:false, passive:'Immune to non-Haki sword hits',
    skills:[
      {key:'Z', name:'Smooth Slash', type:'proj', cd:2.5, en:14, dmg:1.25, req:1, desc:'Sends a sharp crescent blade slash.'},
      {key:'X', name:'Razor Cyclone', type:'nova', cd:5, en:22, dmg:1.6, req:25, desc:'Spinning cyclone of razor blades.'},
      {key:'C', name:'Blade Dance', type:'barrage', cd:6, en:24, dmg:1.75, req:50, desc:'Dash and unleash a dancing flurry of slashes.'},
      {key:'V', name:'Saw Shredder', type:'aoe', cd:9, en:34, dmg:2.15, req:80, desc:'Summon giant spinning saw-blades that shred foes.'},
      {key:'F', name:'Turbine Flight', type:'flight', speed:430, cd:3.5, en:10, dmg:0.9, req:15, desc:'Spinning blade turbine flight.'}
    ]},
  Spring:   { name:'Spring',   cat:'Natural',   rarity:'Common',    price:60000,   color:'#fb923c', icon:'➰', stockWeight:18, m1:false,
    skills:[
      {key:'Z', name:'Knock', type:'proj', cd:2.5, en:14, dmg:1.2, req:1, desc:'Coiled spring punch projectile.'},
      {key:'X', name:'Spring Snipe', type:'beam', cd:5.5, en:22, dmg:1.65, req:20, desc:'High-velocity spring-launched strike.'},
      {key:'C', name:'Spring Cannon', type:'aoe', cd:7.5, en:28, dmg:2.05, req:50, desc:'Ricochet slam with heavy shockwave.'},
      {key:'V', name:'Spring Emperor', type:'nova', cd:10, en:36, dmg:2.4, req:125, desc:'Shockwave of violent spring rebounds.'},
      {key:'F', name:'Spring Leap', type:'dash', cd:3.2, en:14, dmg:1.3, req:75, desc:'Rapid spring-powered mobility leap.'}
    ]},
  Bomb:     { name:'Bomb',     cat:'Natural',   rarity:'Common',    price:80000,   color:'#f87171', icon:'💣', stockWeight:18, m1:false,
    skills:[
      {key:'Z', name:'Targeted Bomb', type:'proj', cd:2.8, en:15, dmg:1.3, req:1, desc:'Throws an explosive bomb.'},
      {key:'X', name:'Bomb Grab', type:'dash', cd:6, en:24, dmg:1.7, req:25, desc:'Dash and detonate on impact.'},
      {key:'C', name:'Land Mines', type:'aoe', cd:7.5, en:28, dmg:1.95, req:55, desc:'Drops explosive charges at cursor.'},
      {key:'V', name:'Self Destruct', type:'nova', cd:11, en:38, dmg:2.5, req:90, desc:'Huge fiery blast around you.'},
      {key:'F', name:'Blast Leap', type:'dash', cd:4, en:14, dmg:1.2, req:15, desc:'Propel yourself forward with a small blast.'}
    ]},
  Smoke:    { name:'Smoke',    cat:'Elemental', rarity:'Common',    price:100000,  color:'#cbd5e1', icon:'💨', stockWeight:16, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Smoke Slam', type:'proj', cd:2.6, en:14, dmg:1.3, req:1, desc:'Fires condensed smoke blasts.'},
      {key:'X', name:'Smoke Blast', type:'aoe', cd:6, en:24, dmg:1.7, req:20, desc:'Explosive smoke cloud at cursor.'},
      {key:'C', name:'Smoke Liberation', type:'nova', cd:7.5, en:28, dmg:2.0, req:50, desc:'Expands a choking smoke shockwave.'},
      {key:'F', name:'Smoke Bomber', type:'flight', speed:390, cd:3.5, en:8, dmg:0.95, req:10, dropBombs:true, desc:'Fly as a smoke cloud dropping bombs below!'}
    ]},
  Spike:    { name:'Spike',    cat:'Natural',   rarity:'Common',    price:180000,  color:'#64748b', icon:'✴️', stockWeight:15, m1:false,
    skills:[
      {key:'Z', name:'Spike Summon', type:'aoe', cd:3.2, en:16, dmg:1.35, req:1, desc:'Erupts sharp iron spikes at target.'},
      {key:'X', name:'Whirlwind', type:'nova', cd:6, en:24, dmg:1.75, req:25, desc:'Spinning spikes damage nearby foes.'},
      {key:'C', name:'Spiky Ball', type:'dash', cd:6.5, en:26, dmg:2.05, req:50, desc:'Roll forward as a giant spiked sphere.'},
      {key:'V', name:'Spike Barrage', type:'barrage', cd:9, en:32, dmg:2.3, req:75, desc:'Fires a storm of iron spikes.'}
    ]},
  // Uncommon (6)
  Flame:    { name:'Flame',    cat:'Elemental', rarity:'Uncommon',  price:250000,  color:'#f97316', icon:'🔥', stockWeight:13, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Fire Bullets', type:'proj', cd:2.4, en:15, dmg:1.35, req:1, desc:'Volley of searing fireballs.'},
      {key:'X', name:'Burning Blast', type:'aoe', cd:6, en:26, dmg:1.85, req:25, desc:'Creates a scorching fire pillar.'},
      {key:'C', name:'Fire Column', type:'dash', cd:5.5, en:20, dmg:1.7, req:50, desc:'Blaze forward leaving fire.'},
      {key:'V', name:'Flame Destroyer', type:'nova', fxStyle:'meteor_rain', cd:11, en:42, dmg:2.65, req:100, desc:'Summons a giant sun explosion.'},
      {key:'F', name:'Fire Flight', type:'flight', speed:470, cd:3, en:8, dmg:0, req:10, desc:'Propel through the sky on twin flame jets.'}
    ]},
  Falcon:   { name:'Eagle',    cat:'Beast',     rarity:'Uncommon',  price:300000,  color:'#d97706', icon:'🦅', stockWeight:12, m1:true,
    skills:[
      {key:'Z', name:'Wind Burst', type:'proj', cd:2.5, en:15, dmg:1.35, req:1, desc:'Fires pressurized wind & razor feathers.'},
      {key:'X', name:'Feather Storm', type:'nova', cd:5.5, en:24, dmg:1.8, req:50, desc:'Spherical whirlwind of slashing feathers.'},
      {key:'C', name:'Bone Crusher', type:'dash', cd:6.5, en:26, dmg:2.05, req:100, desc:'Aerial grab & dive-bomb slam.'},
      {key:'V', name:'Soaring Talon', type:'aoe', cd:10, en:38, dmg:2.45, req:150, desc:'Devastating talon shockwave impact.'},
      {key:'F', name:'Soaring Flight', type:'flight', speed:520, cd:3, en:7, dmg:0, req:15, desc:'Spread eagle wings for fast aerial flight.'}
    ]},
  Ice:      { name:'Ice',      cat:'Elemental', rarity:'Uncommon',  price:350000,  color:'#38bdf8', icon:'❄️', stockWeight:12, elemental:true, m1:true, passive:'Walk on water',
    skills:[
      {key:'Z', name:'Ice Spears', type:'proj', cd:2.5, en:16, dmg:1.35, req:1, desc:'Throws piercing ice lances.'},
      {key:'X', name:'Ice Surge', type:'beam', cd:6, en:26, dmg:1.85, req:25, desc:'Sends jagged ice spikes forward.'},
      {key:'C', name:'Ice Bird', type:'proj', cd:5.5, en:22, dmg:1.9, req:55, desc:'Launches a freezing ice phoenix.'},
      {key:'V', name:'Glacial Epoch', type:'nova', fxStyle:'frost_pillars', cd:11, en:42, dmg:2.6, req:100, desc:'Freezes everything in a wide radius.'},
      {key:'F', name:'Ice Skating', type:'flight', speed:460, cd:3, en:6, dmg:0.4, req:15, desc:'Glide swiftly on a trail of frost.'}
    ]},
  Sand:     { name:'Sand',     cat:'Elemental', rarity:'Uncommon',  price:420000,  color:'#eab308', icon:'⏳', stockWeight:11, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Desert Spada', type:'beam', cd:2.8, en:16, dmg:1.4, req:1, desc:'Slices ground with sand blade.'},
      {key:'X', name:'Sand Coffin', type:'aoe', cd:6.5, en:28, dmg:1.9, req:30, desc:'Crushes enemies in quicksand.'},
      {key:'C', name:'Sand Tornado', type:'dash', cd:6, en:24, dmg:1.75, req:60, desc:'Become a sweeping sandstorm.'},
      {key:'V', name:'Heavy Sand', type:'nova', cd:11, en:42, dmg:2.55, req:105, desc:'Massive desert collapse.'},
      {key:'F', name:'Sand Flight', type:'flight', speed:430, cd:3.5, en:8, dmg:0, req:20, desc:'Turn into a sandstorm to fly.'}
    ]},
  Dark:     { name:'Dark',     cat:'Elemental', rarity:'Uncommon',  price:500000,  color:'#7e22ce', icon:'🌑', stockWeight:10, elemental:true, m1:true,
    skills:[
      {key:'Z', name:'Dark Rocks', type:'proj', cd:2.6, en:16, dmg:1.4, req:1, desc:'Hurls gravity-warping dark orbs.'},
      {key:'X', name:'Black Hole', type:'aoe', fxStyle:'black_hole', cd:7, en:30, dmg:2.0, req:30, desc:'Pulls & crushes foes in darkness.'},
      {key:'C', name:'Black Spiral', type:'nova', cd:8, en:32, dmg:2.2, req:60, desc:'Vortex of dark gravity.'},
      {key:'V', name:'Endless Hole', type:'nova', cd:11.5, en:44, dmg:2.65, req:110, desc:'Abyssal void eruption.'},
      {key:'F', name:'Dark Step', type:'dash', cd:3.5, en:14, dmg:1.2, req:20, desc:'Shadow-blink teleport dash.'}
    ]},
  Diamond:  { name:'Diamond',  cat:'Natural',   rarity:'Uncommon',  price:600000,  color:'#67e8f9', icon:'💎', stockWeight:10, m1:false, passive:'+15% Damage Reduction',
    skills:[
      {key:'Z', name:'Encrust', type:'nova', cd:4, en:18, dmg:1.5, req:1, desc:'Coat yourself in diamond armor & burst.'},
      {key:'X', name:'Beaming Tackle', type:'dash', cd:5.5, en:22, dmg:1.85, req:60, desc:'Dazzling armored diamond tackle.'},
      {key:'C', name:'Diamond Hail', type:'aoe', cd:7.5, en:30, dmg:2.2, req:110, desc:'Drops sharp crystal shards from above.'},
      {key:'V', name:'Solar Flare', type:'beam', cd:10.5, en:40, dmg:2.65, req:180, desc:'Blinding refracted prism flare.'}
    ]},
  // Rare (4)
  Light:    { name:'Light',    cat:'Elemental', rarity:'Rare',      price:650000,  color:'#fde047', icon:'✨', stockWeight:8, elemental:true, m1:true,
    skills:[
      {key:'Z', name:'Light Ray', type:'beam', cd:2.3, en:16, dmg:1.5, req:1, desc:'Instant laser beam of light.'},
      {key:'X', name:'Barrage of Light', type:'barrage', cd:6, en:28, dmg:2.1, req:30, desc:'Rapid-fire photon volley.'},
      {key:'C', name:'Reflection Kick', type:'dash', cd:4.5, en:20, dmg:1.85, req:60, desc:'Hypersonic light-speed kick.'},
      {key:'V', name:'Sky Beam Barrage', type:'aoe', fxStyle:'orbital_beams', cd:11, en:45, dmg:2.85, req:110, desc:'Devastating orbital light pillars.'},
      {key:'F', name:'Light Flight', type:'flight', speed:760, cd:2.5, en:8, dmg:0, req:10, desc:'Transform into a beam of light for ultra-fast flight!'}
    ]},
  Rubber:   { name:'Rubber',   cat:'Natural',   rarity:'Rare',      price:750000,  color:'#fb7185', icon:'🥊', stockWeight:7, m1:false, passive:'Immune to Lightning & Bullets',
    skills:[
      {key:'Z', name:'Pistol', type:'beam', cd:2.2, en:15, dmg:1.45, req:1, desc:'Long-range stretched rubber punch.'},
      {key:'X', name:'Cannon', type:'proj', cd:5, en:22, dmg:1.85, req:25, desc:'Twin-palm rubber cannon blast.'},
      {key:'C', name:'Smash', type:'aoe', cd:6.5, en:28, dmg:2.2, req:125, desc:'Giant stretched axe-kick ground smash.'},
      {key:'V', name:'Rush', type:'barrage', cd:10, en:42, dmg:2.8, req:225, desc:'Gear 2 rapid-punch Gatling rush.'},
      {key:'F', name:'Slingshot', type:'dash', cd:3.5, en:15, dmg:1.4, req:80, desc:'Stretch and launch forward like a cannon.'}
    ]},
  Ghost:    { name:'Ghost',    cat:'Natural',   rarity:'Rare',      price:940000,  color:'#a5b4fc', icon:'👻', stockWeight:6, m1:false, passive:'Second Wind revive once per 120s',
    skills:[
      {key:'Z', name:'Shivering Bolt', type:'proj', cd:2.5, en:16, dmg:1.5, req:1, desc:'Chilling spectral projectile.'},
      {key:'X', name:'Soul Haunt', type:'aoe', cd:6.5, en:28, dmg:2.05, req:30, desc:'Wails that drain nearby foes.'},
      {key:'C', name:'Spectral Slash', type:'barrage', cd:7, en:30, dmg:2.25, req:60, desc:'Multi-hit spectral burst.'},
      {key:'V', name:'Ghost Busters', type:'nova', cd:11, en:44, dmg:2.75, req:110, desc:'Summons spectral clones to explode.'},
      {key:'F', name:'Ghostly Glide', type:'flight', speed:460, cd:3.5, en:8, dmg:0, req:20, desc:'Phase through the air as a spirit.'}
    ]},
  Magma:    { name:'Magma',    cat:'Elemental', rarity:'Rare',      price:960000,  color:'#ea580c', icon:'🌋', stockWeight:6, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Magma Clap', type:'proj', cd:2.6, en:18, dmg:1.65, req:1, desc:'Hurls molten magma fists.'},
      {key:'X', name:'Magma Eruption', type:'aoe', cd:6.5, en:32, dmg:2.35, req:35, desc:'Volcanic geyser erupts under foes.'},
      {key:'C', name:'Magma Fist', type:'dash', cd:6, en:26, dmg:2.1, req:70, desc:'Blazing molten charge.'},
      {key:'V', name:'Magma Meteors', type:'aoe', fxStyle:'meteor_rain', cd:12, en:50, dmg:3.2, req:120, desc:'Rains cataclysmic magma meteors.'},
      {key:'F', name:'Magma Floor', type:'flight', speed:410, cd:3.5, en:10, dmg:1.05, req:25, trailDmg:true, desc:'Surf on molten lava damaging enemies below!'}
    ]},
  // Legendary (11)
  Barrier:  { name:'Barrier',  cat:'Natural',   rarity:'Legendary', price:800000,  color:'#4ade80', icon:'🛡️', stockWeight:5, m1:true,
    skills:[
      {key:'Z', name:'Barrier Wall', type:'proj', cd:3, en:16, dmg:1.55, req:1, desc:'Fires a knocking force wall.'},
      {key:'X', name:'Surprise Attack', type:'aoe', cd:6, en:26, dmg:2.0, req:30, desc:'Crushes target between barriers.'},
      {key:'C', name:'Barrier Crash', type:'dash', cd:6, en:24, dmg:1.9, req:60, desc:'Charge inside an invincible sphere.'},
      {key:'V', name:'Barrier Prison', type:'nova', cd:11, en:42, dmg:2.7, req:110, desc:'Shattering dome explosion.'},
      {key:'F', name:'Barrier Stairs', type:'flight', speed:420, cd:3.5, en:8, dmg:0, req:20, desc:'Create floating barrier platforms to travel.'}
    ]},
  Quake:    { name:'Quake',    cat:'Natural',   rarity:'Legendary', price:1000000, color:'#60a5fa', icon:'🌊', stockWeight:4, m1:false,
    skills:[
      {key:'Z', name:'Quake Punch', type:'proj', cd:2.8, en:18, dmg:1.7, req:1, desc:'Cracks the air with a tremor shockwave.'},
      {key:'X', name:'Quake Wave', type:'beam', fxStyle:'quake_cracks', cd:6.5, en:30, dmg:2.25, req:50, desc:'Sends a shattering seismic wave forward.'},
      {key:'C', name:'Quake Erupt', type:'aoe', fxStyle:'quake_cracks', cd:8, en:34, dmg:2.6, req:100, desc:'Erupts the ground in a violent tremor.'},
      {key:'V', name:'Dual Tsunami', type:'nova', fxStyle:'tsunami', cd:12.5, en:52, dmg:3.25, req:150, desc:'Summons twin towering tsunami shockwaves.'}
    ]},
  Buddha:   { name:'Buddha',   cat:'Beast',     rarity:'Legendary', price:1200000, color:'#facc15', icon:'🌟', stockWeight:4, m1:true, transformType:'buddha',
    skills:[
      {key:'Z', name:'Transform', type:'transform', cd:2.5, en:20, dmg:0, req:1, desc:'Giant golden Buddha form: +45% Defense & +70% Melee/Sword reach!'},
      {key:'X', name:'Impact', type:'nova', fxStyle:'quake_cracks', cd:5.0, en:22, dmg:1.9, req:50, desc:'Golden ground-slam shockwave.'},
      {key:'C', name:'Buddha Leap', type:'dash', cd:6.0, en:24, dmg:2.1, req:100, desc:'Leap high and crash down with golden light.'},
      {key:'V', name:'Buddha Explosion', type:'nova', fxStyle:'palm_judgment', cd:10.0, en:40, dmg:2.8, req:200, desc:'Radiant golden energy explosion.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Shift', type:'transform', cd:2.0, en:10, dmg:0, req:1, desc:'Revert to human size.'},
      {key:'X', name:'Heavenly Impact', type:'nova', fxStyle:'quake_cracks', cd:5.0, en:24, dmg:2.7, req:50, desc:'Colossal golden shockwave shattering the earth.'},
      {key:'C', name:'Light of Annihilation', type:'beam', fxStyle:'orbital_beams', cd:6.5, en:30, dmg:3.0, req:100, desc:'Concentrated golden light beam & explosion.'},
      {key:'V', name:'Twilight of the Gods', type:'aoe', fxStyle:'palm_judgment', cd:11.0, en:48, dmg:3.8, req:200, desc:'Barrage of golden rays & colossal heavenly palm!'},
      {key:'F', name:'Retribution Dash', type:'dash', fxStyle:'quake_cracks', cd:4.2, en:18, dmg:2.3, req:1, desc:'Awakened giant golden colossus grab-dash.'}
    ]},
  Love:     { name:'Love',     cat:'Natural',   rarity:'Legendary', price:1300000, color:'#f472b6', icon:'💖', stockWeight:4, m1:false,
    skills:[
      {key:'Z', name:'Heart Shot', type:'proj', cd:2.4, en:16, dmg:1.6, req:1, desc:'Fires piercing cupid arrows.'},
      {key:'X', name:'Cupid Arrow', type:'barrage', cd:6, en:28, dmg:2.2, req:35, desc:'Shower of explosive hearts.'},
      {key:'C', name:'Irresistible', type:'nova', cd:11.5, en:46, dmg:3.0, req:115, desc:'Charm shockwave damaging all foes.'},
      {key:'V', name:'Besto Friendo', type:'aoe', cd:12, en:45, dmg:2.85, req:130, desc:'Summons a heart storm burst.'},
      {key:'F', name:'Flamingo Ride', type:'flight', speed:510, cd:3, en:8, dmg:0, req:20, desc:'Ride a pink flamingo across the sky.'}
    ]},
  Spider:   { name:'Spider',   cat:'Natural',   rarity:'Legendary', price:1500000, color:'#e2e8f0', icon:'🕸️', stockWeight:4, m1:false,
    skills:[
      {key:'Z', name:'Spider Thread', type:'beam', cd:2.5, en:17, dmg:1.65, req:1, desc:'Slicing razor-sharp silk beam.'},
      {key:'X', name:'Overheated', type:'barrage', cd:6, en:30, dmg:2.3, req:35, desc:'Whip-like multi-string barrage.'},
      {key:'C', name:'Silk Prison', type:'aoe', cd:8, en:34, dmg:2.5, req:75, desc:'Traps and shreds enemies in webs.'},
      {key:'V', name:'Eternal White', type:'nova', cd:12, en:48, dmg:3.15, req:120, desc:'Awakened silk storm.'},
      {key:'F', name:'Spider Highway', type:'flight', speed:540, cd:3, en:8, dmg:0, req:25, desc:'Swing across razor silk threads at high speed.'}
    ]},
  Sound:    { name:'Sound',    cat:'Natural',   rarity:'Legendary', price:1700000, color:'#f43f5e', icon:'🎵', stockWeight:3, m1:false,
    skills:[
      {key:'Z', name:'Rhapsody Notes', type:'proj', cd:2.4, en:17, dmg:1.65, req:1, desc:'Fires homing musical notes.'},
      {key:'X', name:'Tempo Swing', type:'aoe', cd:6, en:28, dmg:2.25, req:40, desc:'Resonating sonic blast.'},
      {key:'C', name:'Fortissimo', type:'dash', cd:5.5, en:24, dmg:2.05, req:80, desc:'Sonic dash burst.'},
      {key:'V', name:'Glorious Harmony', type:'nova', cd:12, en:48, dmg:3.2, req:130, desc:'Massive disco shockwave.'},
      {key:'F', name:'Presto', type:'flight', speed:490, cd:3, en:8, dmg:0, req:30, desc:'Surf on a glowing soundwave disc.'}
    ]},
  Phoenix:  { name:'Phoenix',  cat:'Beast',     rarity:'Legendary', price:1800000, color:'#38bdf8', icon:'🕊️', stockWeight:3, m1:true, transformType:'phoenix',
    skills:[
      {key:'Z', name:'Cannon', type:'proj', cd:2.6, en:18, dmg:1.65, req:1, desc:'Blue flame fireball.'},
      {key:'X', name:'Regen Flames', type:'nova', cd:9, en:35, dmg:1.8, healPct:0.18, req:40, desc:'Blue flames heal 18% HP & burn nearby foes.'},
      {key:'C', name:'Fast Kick', type:'dash', cd:5, en:22, dmg:2.1, req:85, desc:'Blazing aerial kick.'},
      {key:'V', name:'Full Transformation', type:'transform', cd:2.5, en:25, dmg:0, req:150, desc:'Transform into a Blue Flame Phoenix (+35% DEF, +35% DMG, Flight)!'},
      {key:'F', name:'Hybrid Flight', type:'flight', speed:540, cd:3, en:8, dmg:0, healSec:0.02, req:35, desc:'Sprout blue phoenix wings & regenerate HP while flying.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Blazing Cannon', type:'proj', cd:2.2, en:16, dmg:2.15, req:1, desc:'Massive blue flame phoenix blast.'},
      {key:'X', name:'Flame Exodus', type:'nova', cd:7.5, en:30, dmg:2.2, healPct:0.25, req:40, desc:'Heals 25% HP & erupts blue flames.'},
      {key:'C', name:'Swift Dive', type:'dash', cd:4.5, en:20, dmg:2.65, req:85, desc:'Phoenix dive detonation.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:150, desc:'Return to human form.'},
      {key:'F', name:'Swiftlight Flight', type:'flight', speed:640, cd:2.5, en:6, dmg:0, healSec:0.03, req:35, desc:'High-speed Phoenix flight with passive healing.'}
    ]},
  Portal:   { name:'Portal',   cat:'Natural',   rarity:'Legendary', price:1900000, color:'#06b6d4', icon:'🌀', stockWeight:3, m1:true,
    skills:[
      {key:'Z', name:'Portal Dash', type:'portal_dash', cd:6, en:18, dmg:1.85, req:1, desc:'Warp through portals and slam enemies.'},
      {key:'X', name:'Parallel Escape', type:'portal_escape', cd:14, en:38, dmg:1.3, req:50, desc:'Enter the invisible, invincible Parallel Dimension (immune to water)!'},
      {key:'C', name:'World Warp', type:'portal_warp', cd:12, en:50, dmg:0, req:200, desc:'Open World Warp GUI to teleport to any island!'},
      {key:'V', name:'Dimensional Rift', type:'portal_rift', cd:16, en:60, dmg:2.8, req:300, desc:'Trap enemies inside a separate Cosmic Dimension!'},
      {key:'F', name:'Quantum Leap', type:'portal_quantum', cd:6, en:22, dmg:1.6, req:100, desc:'Create two linked portals to teleport & loop enemies!'}
    ]},
  Rumble:   { name:'Rumble',   cat:'Elemental', rarity:'Legendary', price:2100000, color:'#0ea5e9', icon:'⚡', stockWeight:3, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Sky Thunder', type:'aoe', fxStyle:'lightning_storm', cd:3.0, en:18, dmg:1.85, req:1, desc:'Calls down a searing thunderbolt.'},
      {key:'X', name:'Lightning Beast', type:'beam', cd:6.0, en:28, dmg:2.35, req:90, desc:'Fires a roaring lightning dragon.'},
      {key:'C', name:'Thunderstorm', type:'aoe', fxStyle:'lightning_storm', cd:9.0, en:38, dmg:2.95, req:160, desc:'Summons a raging storm of lightning bolts.'},
      {key:'V', name:'Thunderball Destruction', type:'nova', fxStyle:'lightning_storm', cd:13, en:52, dmg:3.55, req:250, desc:'Massive Raigo lightning sphere detonation.'},
      {key:'F', name:'Electric Flash', type:'dash', cd:3.2, en:16, dmg:1.55, req:30, desc:'Instant lightning teleport dash.'}
    ]},
  Pain:     { name:'Pain',     cat:'Natural',   rarity:'Legendary', price:2300000, color:'#f472b6', icon:'🐾', stockWeight:3, m1:false,
    skills:[
      {key:'Z', name:'Heavy Pain', type:'proj', cd:2.5, en:18, dmg:1.75, req:1, desc:'Repels air in a paw shockwave.'},
      {key:'X', name:'Pain Barrage', type:'barrage', cd:6, en:30, dmg:2.35, req:45, desc:'Rapid paw pressure cannon.'},
      {key:'C', name:'Nuanced Shock', type:'aoe', cd:8, en:34, dmg:2.65, req:90, desc:'Compressed crimson paw detonation.'},
      {key:'V', name:'Torture', type:'nova', cd:12, en:50, dmg:3.3, req:145, desc:'Massive crimson paw shockwave.'},
      {key:'F', name:'Self Repel', type:'dash', cd:3.5, en:16, dmg:1.5, req:25, desc:'Instant paw-repel high-speed dash.'}
    ]},
  Blizzard: { name:'Blizzard', cat:'Elemental', rarity:'Legendary', price:2400000, color:'#bae6fd', icon:'🌨️', stockWeight:3, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Snowflake Shuriken', type:'proj', cd:2.5, en:18, dmg:1.75, req:1, desc:'Razor-sharp ice shuriken.'},
      {key:'X', name:'White Out', type:'dash', cd:5.5, en:24, dmg:2.15, req:45, desc:'Freezing dash storm.'},
      {key:'C', name:'Howling Wind', type:'aoe', fxStyle:'tornado', cd:7, en:32, dmg:2.55, req:95, desc:'Icy tornado vortex.'},
      {key:'V', name:'Blizzard Domain', type:'nova', cd:12.5, en:52, dmg:3.45, req:150, desc:'Massive blizzard snowstorm.'},
      {key:'F', name:'Tornado Flight', type:'flight', speed:450, cd:3.5, en:10, dmg:1.05, req:25, trailDmg:true, desc:'Fly inside a freezing tornado damaging foes!'}
    ]},
  // Mythical (14)
  Gravity:  { name:'Gravity',  cat:'Natural',   rarity:'Mythical',  price:2500000, color:'#8b5cf6', icon:'🪐', stockWeight:2, m1:false,
    skills:[
      {key:'Z', name:'Gravity Push', type:'beam', cd:2.8, en:20, dmg:1.85, req:1, desc:'Crushing gravitational wave.'},
      {key:'X', name:'Gravity Field', type:'nova', cd:7, en:32, dmg:2.45, req:50, desc:'High-gravity crush zone.'},
      {key:'C', name:'Meteor Pitch', type:'aoe', cd:8, en:38, dmg:2.9, req:100, desc:'Pulls down a blazing meteor.'},
      {key:'V', name:'Gravity Rain', type:'aoe', fxStyle:'meteor_rain', cd:13, en:54, dmg:3.6, req:155, desc:'Cataclysmic meteor shower.'},
      {key:'F', name:'Boulder Flight', type:'flight', speed:440, cd:3.5, en:8, dmg:0, req:30, desc:'Levitate on a gravitational boulder to fly.'}
    ]},
  Mammoth:  { name:'Mammoth',  cat:'Beast',     rarity:'Mythical',  price:2700000, color:'#92400e', icon:'🦣', stockWeight:2, m1:true, transformType:'mammoth',
    skills:[
      {key:'Z', name:'Ancient Cutter', type:'barrage', cd:3, en:18, dmg:1.9, req:1, desc:'Three heavy tusk shockwave slashes.'},
      {key:'X', name:'True Prehistoric Punt', type:'dash', cd:5.5, en:26, dmg:2.45, req:50, desc:'Armored mammoth ramming charge.'},
      {key:'C', name:'Colossal Crusher', type:'aoe', cd:7.5, en:34, dmg:2.8, req:100, desc:'Crushing seismic stomp.'},
      {key:'V', name:'Transformation', type:'transform', cd:2.5, en:30, dmg:0, req:300, desc:'Transform into an Armored Mammoth (+40% DEF, Giant AoE)!'},
      {key:'F', name:'Stampede', type:'dash', cd:5, en:20, dmg:2.1, req:200, desc:'Heavy prehistoric leap & smash.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Ancient Cutter [Beast]', type:'barrage', cd:2.6, en:18, dmg:2.45, req:1, desc:'Five massive red-horned tusk slashes!'},
      {key:'X', name:'True Prehistoric Punt', type:'dash', cd:5, en:24, dmg:2.9, req:50, desc:'Giant mammoth trample charge.'},
      {key:'C', name:'Colossal Crusher', type:'aoe', cd:6.5, en:30, dmg:3.35, req:100, desc:'Earth-shattering mammoth slam.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Stampede', type:'flight', speed:480, cd:3, en:10, dmg:1.6, req:200, trailDmg:true, desc:'Continuous unstoppable mammoth stampede!'}
    ]},
  TRex:     { name:'T-Rex',    cat:'Beast',     rarity:'Mythical',  price:2700000, color:'#65a30d', icon:'🦖', stockWeight:2, m1:true, transformType:'trex',
    skills:[
      {key:'Z', name:'Tail Swipe', type:'proj', cd:2.5, en:18, dmg:1.85, req:1, desc:'Savagely whips predatory shockwave.'},
      {key:'X', name:'Predatory Screech', type:'nova', cd:6.5, en:30, dmg:2.4, req:50, desc:'Terrifying roar shockwave.'},
      {key:'C', name:"Hunter's Rage", type:'dash', cd:5.5, en:26, dmg:2.45, req:100, desc:'Predatory jaw lunge.'},
      {key:'V', name:'Reptilian Scales', type:'transform', cd:2.5, en:30, dmg:0, req:300, desc:'Transform into Apex T-Rex (+35% DEF, Prey Mark, Massive AoE)!'},
      {key:'F', name:'Gigantic Leap', type:'dash', cd:4.5, en:20, dmg:2.0, req:200, desc:'Mighty predator pounce slam.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Tail Swipe [Apex]', type:'proj', cd:2.2, en:18, dmg:2.4, req:1, desc:'Giant crescent tail shockwave.'},
      {key:'X', name:'Predatory Screech [Apex]', type:'nova', fxStyle:'claw_flurry', cd:5.5, en:28, dmg:2.95, req:50, desc:'Massive roar pulling & shredding foes.'},
      {key:'C', name:"Hunter's Rage [Apex]", type:'dash', cd:5, en:24, dmg:3.0, req:100, desc:'Devastating apex jaw dash.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Gigantic Leap [Apex]', type:'dash', cd:4, en:18, dmg:2.55, req:200, desc:'Colossal T-Rex ground-shattering pounce.'}
    ]},
  Dough:    { name:'Dough',    cat:'Elemental', rarity:'Mythical',  price:2800000, color:'#fef08a', icon:'🍩', stockWeight:2, elemental:true, m1:false,
    skills:[
      {key:'Z', name:'Fried Dough', type:'aoe', cd:3.2, en:20, dmg:1.95, req:1, desc:'Scorching dough slam.'},
      {key:'X', name:'Sticky Dough', type:'beam', cd:6, en:28, dmg:2.45, req:50, desc:'Snaring dough tentacle slam.'},
      {key:'C', name:'Restless Dough Barrage', type:'nova', cd:12, en:52, dmg:3.65, req:150, desc:'Relentless multi-fist mochi storm.'},
      {key:'V', name:'Dough Fist Fusillade', type:'barrage', cd:11, en:46, dmg:3.3, req:180, desc:'Portal-ringed mochi punches.'},
      {key:'F', name:'Roller Donut', type:'flight', speed:610, cd:2.5, en:8, dmg:0.7, req:35, trailDmg:true, desc:'Transform into a high-speed spinning donut!'}
    ]},
  Shadow:   { name:'Shadow',   cat:'Natural',   rarity:'Mythical',  price:2900000, color:'#4c1d95', icon:'🦇', stockWeight:2, m1:false,
    skills:[
      {key:'Z', name:'Somber Rebellion', type:'dash', cd:4, en:20, dmg:1.95, req:1, desc:'Shadowy upward strike.'},
      {key:'X', name:'Shade Nest', type:'barrage', cd:6, en:30, dmg:2.45, req:50, desc:'Swarm of shadow bats.'},
      {key:'C', name:'Nightmare Leech', type:'aoe', cd:7.5, en:34, dmg:2.75, healPct:0.2, req:100, desc:'Drains enemies & heals 20% HP.'},
      {key:'V', name:'Corvus Torment', type:'nova', cd:12.5, en:54, dmg:3.65, req:150, desc:'Massive shadow raven storm.'},
      {key:'F', name:'Umbrage', type:'flight', speed:500, cd:3.5, en:9, dmg:1.1, req:30, trailDmg:true, desc:'Fly as a swarm of shadow bats damaging foes!'}
    ]},
  Venom:    { name:'Venom',    cat:'Natural',   rarity:'Mythical',  price:3000000, color:'#a855f7', icon:'☠️', stockWeight:2, m1:false, transformType:'venom',
    skills:[
      {key:'Z', name:'Poison Daggers', type:'proj', cd:2.6, en:20, dmg:1.95, req:1, desc:'Toxic acid daggers leaving poison.'},
      {key:'X', name:'Noxious Shot', type:'aoe', cd:6, en:30, dmg:2.5, req:100, desc:'Exploding corrosive venom orb.'},
      {key:'C', name:'Toxic Fog', type:'nova', cd:9, en:38, dmg:2.95, req:200, desc:'Expanding cloud of lethal venom.'},
      {key:'V', name:'Transformation', type:'transform', cd:2.5, en:35, dmg:0, req:300, desc:'Transform into the 3-Headed Venom Hydra (+35% DEF, Massive AoE)!'},
      {key:'F', name:"Serpent's Wrath", type:'flight', speed:490, cd:3.5, en:10, dmg:1.35, req:50, trailDmg:true, desc:'Fly as a venom serpent damaging enemies on contact!'}
    ],
    transformedSkills:[
      {key:'Z', name:'Hydra Daggers', type:'barrage', cd:2.3, en:20, dmg:2.5, req:1, desc:'Massive volley of giant venom daggers.'},
      {key:'X', name:'Hydra Noxious Orb', type:'aoe', cd:5.5, en:28, dmg:3.1, req:100, desc:'Colossal exploding venom sphere.'},
      {key:'C', name:'Hydra Toxic Fog', type:'nova', fxStyle:'hydra_fangs', cd:8, en:35, dmg:3.6, req:200, desc:'Screen-filling toxic fog aura.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Hydra Wrath Flight', type:'flight', speed:540, cd:3, en:10, dmg:1.8, req:50, trailDmg:true, desc:'Hydra flight shredding enemies in your path.'}
    ]},
  Gas:      { name:'Gas',      cat:'Elemental', rarity:'Mythical',  price:3200000, color:'#22d3ee', icon:'🧪', stockWeight:2, elemental:true, m1:true, transformType:'gas',
    skills:[
      {key:'Z', name:'Suffocating Fumes', type:'aoe', cd:5, en:20, dmg:2.0, req:1, desc:'Long-range toxic gas cloud.'},
      {key:'X', name:'Bursting Vapor', type:'beam', cd:6.5, en:32, dmg:2.55, req:50, desc:'Sweeping blue plasma gas beam.'},
      {key:'C', name:'Smog Demons', type:'barrage', cd:8, en:38, dmg:2.95, req:100, desc:'Homing plasma gas demons.'},
      {key:'V', name:'Vapor Condensation', type:'transform', cd:2.5, en:30, dmg:0, req:300, desc:'Transform into Gas Knight (+50% DEF, Water-Walk, Giant M1)!'},
      {key:'F', name:'Traveling Gas', type:'flight', speed:520, cd:3.5, en:10, dmg:1.4, req:30, desc:'Fly as blue plasma gas & lunge into enemies.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Suffocating Fumes [Knight]', type:'aoe', cd:4.2, en:20, dmg:2.55, req:1, desc:'Massive fume field healing & damaging.'},
      {key:'X', name:'Bursting Vapor [Knight]', type:'beam', cd:5.5, en:28, dmg:3.15, req:50, desc:'Colossal plasma gas laser sweep.'},
      {key:'C', name:'Smog Demons [Knight]', type:'nova', cd:7, en:34, dmg:3.6, req:100, desc:'Unleash devastating smog demons.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Traveling Gas [Knight]', type:'flight', speed:580, cd:3, en:8, dmg:1.8, req:30, desc:'Gas Knight jet lunge & flight.'}
    ]},
  Spirit:   { name:'Spirit',   cat:'Natural',   rarity:'Mythical',  price:3400000, color:'#f472b6', icon:'🔮', stockWeight:1, m1:true,
    skills:[
      {key:'Z', name:'Frostbite', type:'proj', cd:2.6, en:20, dmg:2.0, req:1, desc:'Fires dual fire/ice spirit bolts.'},
      {key:'X', name:'Wrath of Ra', type:'beam', cd:6.5, en:32, dmg:2.6, req:55, desc:'Blazing solar spirit beam.'},
      {key:'C', name:'Soul Parade', type:'barrage', cd:8, en:36, dmg:2.95, req:110, desc:'Summons attacking fire & ice spirits.'},
      {key:'V', name:'End of Times', type:'nova', cd:13, en:56, dmg:3.8, req:160, desc:'Apocalyptic spirit detonation.'},
      {key:'F', name:'Sky Ruler', type:'flight', speed:530, cd:3.5, en:9, dmg:0, req:35, desc:'Ride a storm cloud across the sky.'}
    ]},
  Yeti:     { name:'Yeti',     cat:'Beast',     rarity:'Mythical',  price:5000000, color:'#e0f2fe', icon:'❄️', stockWeight:1, m1:true, transformType:'yeti',
    skills:[
      {key:'Z', name:'Arctic Clap', type:'aoe', cd:3, en:22, dmg:2.1, req:1, desc:'Crushing glacial shockwave clap.'},
      {key:'X', name:'Frostbite Boulder', type:'proj', cd:5.5, en:28, dmg:2.55, req:50, desc:'Hurls a massive ice boulder.'},
      {key:'C', name:'Glacial Execution', type:'dash', cd:7, en:34, dmg:2.85, req:100, desc:'Dashes & slams target into ice.'},
      {key:'V', name:'Transformation', type:'transform', cd:2.5, en:30, dmg:0, req:300, desc:'Transform into Giant Yeti (+35% DEF, -25% CDs, Frost Walker)!'},
      {key:'F', name:'Tundra Rush', type:'dash', cd:4.5, en:20, dmg:2.1, req:200, desc:'Glacial dash & ground slam.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Arctic Clap [Yeti]', type:'aoe', cd:2.2, en:20, dmg:2.7, req:1, desc:'Massive blizzard clap shockwave.'},
      {key:'X', name:'Frostbite Boulder [Yeti]', type:'proj', cd:4.2, en:26, dmg:3.1, req:50, desc:'Colossal glacial boulder throw.'},
      {key:'C', name:'Glacial Execution [Yeti]', type:'dash', cd:5.2, en:30, dmg:3.45, req:100, desc:'Devastating frost beast slam.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Tundra Rush [Yeti]', type:'dash', cd:3.4, en:18, dmg:2.6, req:200, desc:'High-speed icy beast rush.'}
    ]},
  Leopard:  { name:'Tiger',    cat:'Beast',     rarity:'Mythical',  price:5000000, color:'#fb923c', icon:'🐯', stockWeight:1, m1:true, transformType:'tiger',
    skills:[
      {key:'Z', name:'Finger Revolver', type:'proj', cd:2.3, en:18, dmg:2.05, req:1, desc:'High-speed compressed air shot.'},
      {key:'X', name:'Spiraling Kick', type:'dash', cd:4.8, en:24, dmg:2.55, req:50, desc:'Blindingly fast beast lunge.'},
      {key:'C', name:'Afterimage Assault', type:'barrage', cd:6.5, en:32, dmg:2.9, req:100, desc:'Multi-claw afterimage flurry.'},
      {key:'V', name:'Transformation', type:'transform', cd:2.5, en:30, dmg:0, req:300, desc:'Transform into Fierce Tiger Beast (+50% Speed, +25% DEF)!'},
      {key:'F', name:'Body Flicker', type:'dash', cd:3.2, en:16, dmg:1.95, req:200, desc:'Teleporting zigzag beast kick.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Beast Revolver', type:'barrage', cd:2.0, en:18, dmg:2.55, req:1, desc:'Furious shockwave punch barrage.'},
      {key:'X', name:'Tiger Blaze Cannon', type:'proj', cd:4.0, en:24, dmg:3.05, req:50, desc:'Blazing giant tiger fireball.'},
      {key:'C', name:'Predator Ambush', type:'nova', cd:5.5, en:30, dmg:3.5, req:100, desc:'Relentless ambush + speed boost.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Body Flicker [Tiger]', type:'dash', cd:2.6, en:15, dmg:2.6, req:200, desc:'Instant chain-strike slam.'}
    ]},
  Magnet:   { name:'Magnet',   cat:'Natural',   rarity:'Mythical',  price:6000000, color:'#64748b', icon:'🧲', stockWeight:1, m1:true,
    skills:[
      {key:'Z', name:'Repel', type:'proj', cd:2.6, en:20, dmg:2.05, req:1, desc:'Launches magnetized metal shards.'},
      {key:'X', name:'Magnetic Pull', type:'aoe', cd:6.5, en:32, dmg:2.65, req:55, desc:'Crushes enemies with scrap.'},
      {key:'C', name:'Punk Gibson', type:'nova', cd:13, en:56, dmg:3.9, req:165, desc:'Colossal magnetic scrap slam.'},
      {key:'V', name:'Damned Punk', type:'beam', cd:12, en:50, dmg:3.6, req:200, desc:'Electromagnetic railgun cannon.'},
      {key:'F', name:'Railgun Dash', type:'dash', cd:4.5, en:20, dmg:2.2, req:110, desc:'Electromagnetic charge dash.'}
    ]},
  Kitsune:  { name:'Kitsune',  cat:'Beast',     rarity:'Mythical',  price:8000000, color:'#38bdf8', icon:'🦊', stockWeight:1, m1:true, transformType:'kitsune',
    skills:[
      {key:'Z', name:'Accursed Enchantment', type:'proj', cd:2.4, en:20, dmg:2.15, req:1, desc:'Azure fox-fire bolts.'},
      {key:'X', name:'Tails of Burning Agony', type:'barrage', cd:7, en:34, dmg:3.0, req:50, desc:'Zig-zag azure fox flame strike.'},
      {key:'C', name:'Fox Fire Disruption', type:'aoe', cd:10, en:44, dmg:3.6, req:100, desc:'Massive azure spirit fireball explosion.'},
      {key:'V', name:'Transformation', type:'transform', cd:2.5, en:20, dmg:0, req:300, desc:'Transform into Nine-Tailed Kitsune (+20% DEF, +65% Speed, Water-Walk)!'},
      {key:'F', name:'Wild Assault', type:'dash', cd:4.5, en:22, dmg:2.45, req:200, desc:'Swift nine-tailed claw rush.'}
    ],
    transformedSkills:[
      {key:'Z', name:'Triple Fox Fire', type:'barrage', cd:2.0, en:18, dmg:2.6, req:1, desc:'Launches three homing azure fox-fire orbs.'},
      {key:'X', name:'Agony Slam', type:'dash', fxStyle:'claw_flurry', cd:5.2, en:28, dmg:3.45, req:50, desc:'Grab & slam enemies into blazing Kitsune sigil.'},
      {key:'C', name:'Fox Fire Disruption [Fox]', type:'aoe', fxStyle:'meteor_rain', cd:8.5, en:40, dmg:4.1, req:100, desc:'Cataclysmic azure fox-fire blast.'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:300, desc:'Return to human form.'},
      {key:'F', name:'Wild Assault [Fox]', type:'dash', cd:3.8, en:20, dmg:2.95, req:200, desc:'Blindingly fast Kitsune tail swipe rush.'}
    ]},
  Control:  { name:'Control',  cat:'Natural',   rarity:'Mythical',  price:9000000, color:'#22d3ee', icon:'🔵', stockWeight:1, m1:false, isControl:true,
    skills:[
      {key:'Z', name:'Domain Control (Room)', type:'control_room', cd:1.5, en:30, dmg:0.8, req:1, desc:'Summon a blue hexagonal Room! Inside, tap Z to switch Dagger/Fist Mode.'},
      {key:'X', name:"Slice N' Dice", type:'control_x', cd:6, en:26, dmg:2.4, req:150, desc:'Base: Blitz behind target. Room: Cube zigzag / Slam!'},
      {key:'C', name:'Gamma Blade', type:'control_c', cd:7.5, en:34, dmg:2.85, req:250, desc:'Base: Pulling dagger. Room: Star slices / Barrier prisms!'},
      {key:'V', name:'Total Concentration', type:'control_v', cd:14, en:55, dmg:4.1, req:350, desc:'Requires Room! Turn Room purple, bounce cubes & shatter Domain!'},
      {key:'F', name:'Transmutation', type:'control_f', cd:4.5, en:20, dmg:1.9, req:75, desc:'Throw dagger & teleport to it (+50% DMG inside Room).'}
    ]},
  Dragon:   { name:'Dragon',   cat:'Beast',     rarity:'Mythical',  price:15000000,color:'#ef4444', icon:'🐉', stockWeight:1, m1:true, transformType:'dragon',
    skills:[
      {key:'Z', name:'Heatwave Cannon', type:'beam', cd:3.2, en:22, dmg:2.2, req:1, desc:'Scorching beam of draconic energy.'},
      {key:'X', name:'Infernal Pincer', type:'dash', cd:5.5, en:28, dmg:2.65, req:150, desc:'Dash & slam target in a trail of flames.'},
      {key:'C', name:'Scorching Downfall', type:'aoe', cd:8, en:38, dmg:3.15, req:250, desc:'Bombard target area with fiery dragonballs.'},
      {key:'V', name:'Imperial Evolution', type:'transform', cd:2, en:15, dmg:0, req:350, desc:'50%+ Fury: Hybrid Form. 100% Fury: Full East/West Dragon Form!'},
      {key:'F', name:'Draconic Soar', type:'flight', speed:580, cd:3.5, en:10, dmg:1.4, req:75, desc:'Sprout dragon wings and soar across the skies.'}
    ],
    hybridSkills:[
      {key:'Z', name:'Draconic Breath [Hybrid]', type:'beam', cd:2.9, en:20, dmg:2.5, req:1, desc:'Focused crimson-gold dragon breath beam.'},
      {key:'X', name:'Scale Pincer [Hybrid]', type:'dash', fxStyle:'claw_flurry', cd:5.0, en:25, dmg:2.9, req:150, desc:'Claw-slash lunge leaving burning scale sparks.'},
      {key:'C', name:'Crimson Rain [Hybrid]', type:'aoe', fxStyle:'dragon_orb_rain', cd:7.5, en:34, dmg:3.45, req:250, desc:'Rains 4 homing draconic fireballs at target.'},
      {key:'V', name:'Full Dragon Evolution', type:'transform', cd:2.0, en:15, dmg:0, req:350, desc:'Ascend to Full Dragon (at 95%+ Fury) or revert.'},
      {key:'F', name:'Winged Soar [Hybrid]', type:'flight', speed:600, cd:3.2, en:9, dmg:1.6, req:75, trailDmg:true, desc:'High-speed hybrid wing flight.'}
    ],
    transformedEast:[
      {key:'Z', name:'Heatwave Cannon [East]', type:'beam', fxStyle:'orbital_beams', cd:2.8, en:22, dmg:2.95, req:1, desc:'Colossal Eastern Dragon energy beam (purple ring)!'},
      {key:'X', name:'Infernal Pincer [East]', type:'nova', fxStyle:'tornado', cd:5.5, en:30, dmg:3.35, req:150, desc:'Spiral upward in a fire tornado & dive slam!'},
      {key:'C', name:'Scorching Downfall [East]', type:'nova', fxStyle:'lightning_storm', cd:9, en:44, dmg:4.35, req:250, desc:'Fire massive purple plasma rays & magmatic pillars!'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:350, desc:'Return to Human form.'},
      {key:'F', name:'Draconic Soar [East]', type:'flight', speed:660, cd:3, en:8, dmg:2.1, req:75, trailDmg:true, desc:'Spinning serpent flight with fiery crash blast!'}
    ],
    transformedWest:[
      {key:'Z', name:'Heatwave Cannon [West]', type:'beam', fxStyle:'flame_cannon', cd:2.8, en:22, dmg:2.95, req:1, desc:'Concentrated Western Dragon flame beam (fire ring)!'},
      {key:'X', name:'Infernal Pincer [West]', type:'barrage', fxStyle:'claw_flurry', cd:5.5, en:30, dmg:3.45, req:150, desc:'Massive 6-slash fire & plasma claw barrage!'},
      {key:'C', name:'Scorching Downfall [West]', type:'aoe', fxStyle:'meteor_rain', cd:9, en:44, dmg:4.4, req:250, desc:'Launch a fiery eclipse raining flaming meteors!'},
      {key:'V', name:'Revert Form', type:'transform', cd:2, en:10, dmg:0, req:350, desc:'Return to Human form.'},
      {key:'F', name:'Draconic Soar [West]', type:'flight', speed:680, cd:3, en:8, dmg:2.2, req:75, trailDmg:true, desc:'Cone of fire flight & barbed tail slam!'}
    ]}
};


const SWORDS = {
  Katana:       { name:'Katana',            rarity:'Common',    price:1000,    dmg:14, speed:0.32, range:68, color:'#cbd5e1', desc:'Reliable starter blade.',
    skills:[
      {key:'Z', name:'Quiet Rush',  type:'dash', cd:4.5, en:15, dmg:1.8, req:1,  desc:'Dash forward slicing enemies in your path.'},
      {key:'X', name:'Air Slash',   type:'proj', cd:5.5, en:20, dmg:2.1, req:20, desc:'Send a sharp crescent wind slash forward.'}
    ]},
  DualKatana:   { name:'Dual Katana',       rarity:'Common',    price:12000,   dmg:19, speed:0.27, range:72, color:'#94a3b8', desc:'Twin blades for rapid strikes.',
    skills:[
      {key:'Z', name:'Whirlwind',   type:'dash', cd:5,   en:18, dmg:1.95,req:1,  desc:'Spin forward dragging enemies along.'},
      {key:'X', name:'Tornado',     type:'nova', cd:6.5, en:24, dmg:2.25,req:30, desc:'Unleash a slicing twin-blade cyclone.'}
    ]},
  IronMace:     { name:'Iron Mace',         rarity:'Uncommon',  price:25000,   dmg:24, speed:0.40, range:74, color:'#64748b', desc:'Heavy crushing mace with knockback.',
    skills:[
      {key:'Z', name:'Mace Smash',  type:'aoe',  cd:5,   en:18, dmg:2.05,req:1,  desc:'Smash the ground to launch enemies.'},
      {key:'X', name:'Killer Combo',type:'nova', cd:7,   en:26, dmg:2.35,req:30, desc:'Crushing shockwave around you.'}
    ]},
  SharkSaw:     { name:'Shark Saw',         rarity:'Uncommon',  price:0,       dmg:28, speed:0.35, range:78, color:'#0284c7', desc:'Jagged saw-blade dropped by Saw/Bobby.',
    skills:[
      {key:'Z', name:'Consecutive Slashes', type:'barrage', cd:5, en:20, dmg:2.1, req:10, desc:'Rapid jagged saw-blade slashes.'},
      {key:'X', name:'Execution',   type:'dash', cd:7,   en:26, dmg:2.45,req:60, desc:'Lunging saw strike with heavy damage.'}
    ]},
  TripleKatana: { name:'Triple Katana',     rarity:'Uncommon',  price:60000,   dmg:32, speed:0.30, range:80, color:'#38bdf8', desc:'Three-sword style with wide arcs.',
    skills:[
      {key:'Z', name:'Air Slashes Barrage', type:'barrage', cd:5.5, en:22, dmg:2.2, req:20, desc:'Volley of three-blade air slashes.'},
      {key:'X', name:'Violent Rush',type:'dash', cd:7,   en:28, dmg:2.55,req:60, desc:'High-speed three-sword blitz.'}
    ]},
  Pipe:         { name:'Pipe',              rarity:'Rare',      price:100000,  dmg:36, speed:0.33, range:80, color:'#d97706', desc:'Reinforced iron pipe with fiery strikes.',
    skills:[
      {key:'Z', name:'Pipe Ignition',type:'dash', cd:5,  en:20, dmg:2.2, req:1,  desc:'Ignite the pipe and slam forward.'},
      {key:'X', name:'Dragon Blast', type:'aoe',  cd:7,  en:28, dmg:2.65,req:50, desc:'Scorching multi-target flame blast.'}
    ]},
  DualHeaded:   { name:'Dual-Headed Blade', rarity:'Rare',      price:400000,  dmg:44, speed:0.34, range:88, color:'#818cf8', desc:'Double-ended glaive with sweeping arcs.',
    skills:[
      {key:'Z', name:'Assassinate', type:'dash', cd:5.5, en:22, dmg:2.35,req:20, desc:'Piercing lunging thrust.'},
      {key:'X', name:'Raging Wind', type:'barrage',cd:7.5,en:30,dmg:2.75,req:100,desc:'Fires three sweeping wind projectiles.'}
    ]},
  WardensSword: { name:"Warden's Sword",    rarity:'Rare',      price:0,       dmg:48, speed:0.34, range:90, color:'#a855f7', desc:'Enforcer blade from Impel Prison.',
    skills:[
      {key:'Z', name:'Multi-Target Slash', type:'nova', cd:5.5, en:24, dmg:2.4, req:35, desc:'Wide sweeping prison guard slash.'},
      {key:'X', name:'Tornado Slash',      type:'proj', cd:7,   en:28, dmg:2.8, req:80, desc:'Fires a fast slicing tornado wave.'}
    ]},
  Trident:      { name:'Trident',           rarity:'Rare',      price:0,       dmg:52, speed:0.33, range:96, color:'#22d3ee', desc:'Oceanic trident of the Fishman Lord.',
    skills:[
      {key:'Z', name:'Trident Throw',type:'proj', cd:5.5, en:24, dmg:2.45,req:50, desc:'Hurl a hydro-charged trident beam.'},
      {key:'X', name:'Water Pulse',  type:'aoe',  cd:7.5, en:30, dmg:2.9, req:125,desc:'Explosive oceanic shockwave.'}
    ]},
  SoulCane:     { name:'Soul Cane',         rarity:'Rare',      price:750000,  dmg:56, speed:0.28, range:88, color:'#f472b6', desc:'Frost-infused cane with freezing strikes.',
    skills:[
      {key:'Z', name:'Soul Beam',   type:'beam', cd:5,   en:24, dmg:2.5, req:40, desc:'Freezing soul ray that stuns foes.'},
      {key:'X', name:'Soul Slashes',type:'nova', cd:7,   en:30, dmg:2.9, req:120,desc:'Chilling radial slash burst.'}
    ]},
  Bisento:      { name:'Bisento',           rarity:'Legendary', price:1000000, dmg:66, speed:0.39, range:108,color:'#fde047', desc:'Massive polearm with quake-like reach.',
    skills:[
      {key:'Z', name:'Whirlwind',   type:'aoe',  cd:6,   en:26, dmg:2.75,req:50, desc:'Crushing wind-breaker shockwave.'},
      {key:'X', name:'Tornado',     type:'nova', fxStyle:'tsunami', cd:8,   en:34, dmg:3.2, req:125,desc:'Massive quake-like tornado slam.'}
    ]},
  Saber:        { name:'Saber',             rarity:'Legendary', price:0,       dmg:64, speed:0.29, range:92, color:'#f59e0b', desc:'Legendary curved saber of the Jungle Expert.',
    skills:[
      {key:'Z', name:'Deadly Rush', type:'dash', cd:5.5, en:24, dmg:2.75,req:50, desc:'Blindingly fast multi-slash rush.'},
      {key:'X', name:'Triple Slash',type:'barrage', fxStyle:'claw_flurry', cd:7.5,en:32,dmg:3.25,req:125,desc:'Massive triple crescent wave.'}
    ]},
  Pole:         { name:'Pole (1st Form)',   rarity:'Legendary', price:0,       dmg:68, speed:0.30, range:100,color:'#38bdf8', desc:'Thunder God staff channeling lightning.',
    skills:[
      {key:'Z', name:'Explosive Cloud',type:'aoe',cd:6,  en:26, dmg:2.7, req:80, desc:'Detonates a thundercloud at target.'},
      {key:'X', name:'Lightning Rain', type:'nova', fxStyle:'lightning_storm', cd:8, en:36, dmg:3.3, req:180,desc:'Calls down bolts of lightning around you.'}
    ]},
  Shisui:       { name:'Shisui',            rarity:'Legendary', price:2000000, dmg:88, speed:0.24, range:105,color:'#c084fc', desc:'Swift violet blade sold by the Legendary Sword Dealer.',
    skills:[
      {key:'Z', name:'True Quiet Rush', type:'dash', cd:5, en:25, dmg:3.0, req:150, desc:'Instant violet flash dash.'},
      {key:'X', name:'Focus Shot',      type:'proj', cd:7, en:35, dmg:3.5, req:300, desc:'Piercing violet crescent wave.'}
    ]},
  Saddi:        { name:'Saddi',             rarity:'Legendary', price:2000000, dmg:90, speed:0.25, range:105,color:'#fbbf24', desc:'Golden-crimson blade sold by the Legendary Sword Dealer.',
    skills:[
      {key:'Z', name:'Dance of Death',  type:'barrage', cd:5.5, en:26, dmg:3.1, req:150, desc:'Spinning whirlwind of slashes.'},
      {key:'X', name:'True Air Slash',  type:'proj',    cd:7,   en:35, dmg:3.5, req:300, desc:'Golden shockwave slash.'}
    ]},
  Wando:        { name:'Wando',             rarity:'Legendary', price:2000000, dmg:90, speed:0.25, range:105,color:'#4ade80', desc:'Emerald blade sold by the Legendary Sword Dealer.',
    skills:[
      {key:'Z', name:'Deadly Sweep',    type:'dash', cd:5.5, en:26, dmg:3.0, req:150, desc:'Sweeping emerald cleave.'},
      {key:'X', name:'Earth Splitter',  type:'aoe',  cd:7.5, en:36, dmg:3.6, req:300, desc:'Cracks the ground with emerald shockwaves.'}
    ]},
  TrueTripleKatana:{ name:'True Triple Katana', rarity:'Mythical', price:0, dmg:118, speed:0.22, range:118,color:'#fde047', desc:'Mythical fusion of Shisui, Saddi, and Wando.',
    skills:[
      {key:'Z', name:'Wolf Fang Rush',  type:'dash', cd:5, en:28, dmg:3.7, req:150, desc:'Three-blade lightning dash.'},
      {key:'X', name:'Dragon Hurricane',type:'nova', cd:7.5, en:40, dmg:4.4, req:350, desc:'Massive golden dragon tornado slash.'}
    ]},
  Rengoku:      { name:'Rengoku',           rarity:'Legendary', price:0, dmg:96, speed:0.26, range:110,color:'#ef4444', desc:'Blazing demon-slaying blade from Ice Castle secret chest.',
    skills:[
      {key:'Z', name:'Demon Slayer',    type:'dash', cd:5.5, en:28, dmg:3.2, req:150, desc:'Flaming crimson dash.'},
      {key:'X', name:'Dragon Flame',    type:'aoe',  cd:7.5, en:38, dmg:3.8, req:350, desc:'Unleashes a roaring fire dragon slash.'}
    ]},
  GravityCane:  { name:'Gravity Cane',      rarity:'Rare',      price:0, dmg:82, speed:0.30, range:102,color:'#8b5cf6', desc:'Purple gravity staff dropped by Fajita.',
    skills:[
      {key:'Z', name:'Dimensional Pull',type:'aoe', cd:6, en:25, dmg:2.9, req:100, desc:'Crushes nearby foes with gravity.'},
      {key:'X', name:'Lunar Meteor',    type:'nova',cd:8, en:35, dmg:3.5, req:250, desc:'Drops a meteor onto the battlefield.'}
    ]},
  Jitte:        { name:'Jitte',             rarity:'Rare',      price:0, dmg:80, speed:0.26, range:96,color:'#94a3b8', desc:'Seastone-tipped jutte dropped by Smoke Admiral.',
    skills:[
      {key:'Z', name:'Smoke Thrust',    type:'dash', cd:5, en:22, dmg:2.8, req:100, desc:'Rapid smoke-cloaked thrust.'},
      {key:'X', name:'Seastone Slam',   type:'aoe',  cd:7, en:32, dmg:3.4, req:250, desc:'Slams the ground with seastone force.'}
    ]},
  DragonTrident:{ name:'Dragon Trident',    rarity:'Legendary', price:0, dmg:95, speed:0.27, range:114,color:'#06b6d4', desc:'Sea-serpent trident dropped by Tide Keeper.',
    skills:[
      {key:'Z', name:'Sea Serpent',     type:'proj', cd:5.5, en:28, dmg:3.3, req:150, desc:'Fires a crashing tidal dragon.'},
      {key:'X', name:'Water Dragon Roar',type:'nova',cd:8,   en:38, dmg:4.0, req:300, desc:'Massive whirlpool eruption.'}
    ]},
  MidnightBlade:{ name:'Midnight Blade',    rarity:'Legendary', price:0, dmg:92, speed:0.25, range:108,color:'#818cf8', desc:'Cursed rapier bought for 100 Ectoplasm on the Cursed Ship.',
    skills:[
      {key:'Z', name:'Portal Dash',     type:'dash', cd:5, en:24, dmg:3.2, req:150, desc:'Blink through dark energy and slash.'},
      {key:'X', name:'Crescent Slash',  type:'proj', cd:7, en:34, dmg:3.8, req:325, desc:'Launches a violet crescent wave.'}
    ]},
  Koko:         { name:'Koko',              rarity:'Legendary', price:0, dmg:90, speed:0.24, range:104,color:'#2dd4bf', desc:'Trafalgar-inspired nodachi dropped by Order in the Law Raid.',
    skills:[
      {key:'Z', name:'Electric Stab',   type:'dash', cd:5, en:24, dmg:3.1, req:150, desc:'Electrified lunging thrust.'},
      {key:'X', name:'Injection Shot',  type:'beam', cd:7.5, en:35, dmg:3.9, req:350, desc:'Piercing cyan shockwave beam.'}
    ]}
};

const STYLES = {
  Combat:      { name:'Combat',       price:0,       reqLv:1,   dmg:12, speed:0.28, color:'#f8fafc', desc:'Basic martial arts punches and kicks.',
    skills:[
      {key:'Z', name:'Quick Tackle', type:'dash', cd:4.5, en:14, dmg:1.8, req:1,  desc:'Dash forward and tackle enemies.'},
      {key:'X', name:'Ground Smash', type:'nova', cd:6,   en:20, dmg:2.1, req:20, desc:'Slam the ground for an AoE shockwave.'}
    ]},
  DarkStep:    { name:'Dark Step',    price:150000,  reqLv:1,  dmg:24, speed:0.25, color:'#f97316', desc:'Blazing leg-based kicks that scorch foes.',
    skills:[
      {key:'Z', name:'Flying Kick',  type:'dash', cd:4.5, en:16, dmg:1.9, req:1,  desc:'Leap forward and slam with a fiery kick.'},
      {key:'X', name:'Breakdance',   type:'nova', cd:6,   en:22, dmg:2.25,req:40, desc:'Spin rapidly kicking all nearby foes.'},
      {key:'C', name:'Barrage',      type:'barrage',cd:7, en:26, dmg:2.55,req:80, desc:'Furious flurry of flaming kicks.'},
      {key:'V', name:'Overheat',     type:'buff', cd:18,  en:30, dmg:0,   req:150,desc:'Diable Jambe: +22% Style damage for 15s!'}
    ]},
  Electric:    { name:'Electric',     price:500000,  reqLv:1, dmg:36, speed:0.24, color:'#38bdf8', desc:'High-voltage strikes that shock targets.',
    skills:[
      {key:'Z', name:'Stomp',        type:'nova', cd:5,   en:18, dmg:2.15,req:50, desc:'Leap and stomp releasing a shockwave.'},
      {key:'X', name:'Electrical Tackle',type:'dash',cd:6,en:22, dmg:2.45,req:100,desc:'Dash forward charged with lightning.'},
      {key:'C', name:'Electrical Floor',type:'aoe', fxStyle:'lightning_storm', cd:8,  en:30, dmg:2.8, req:200,desc:'Electrify the ground, shocking enemies.'}
    ]},
  WaterKungFu: { name:'Water Kung Fu',price:750000,  reqLv:1, dmg:50, speed:0.23, color:'#0ea5e9', desc:'Fluid hydro-strikes with heavy knockback.',
    skills:[
      {key:'Z', name:'Steam-Charged Fist',type:'proj',cd:5,en:20,dmg:2.3, req:70, desc:'Fire a pressurized steam wave.'},
      {key:'X', name:'Deadly Shower',type:'barrage',cd:6.5,en:26,dmg:2.65,req:130,desc:'Unleash a rapid barrage of water blasts.'},
      {key:'C', name:'Heavy Water Punch',type:'dash',cd:7.5,en:30,dmg:3.0,req:250,desc:'Charge forward with a crushing hydro-fist.'}
    ]},
  DragonBreath: { name:'Dragon Breath', price:0, reqLv:700, dmg:48, speed:0.24, color:'#ef4444', desc:'Draconic martial arts taught by Sabi (1,500 Fragments).',
    skills:[
      {key:'Z', name:'Dragon Rush',     type:'dash', cd:5,   en:22, dmg:2.7, req:100, desc:'Lunges forward in blazing claws.'},
      {key:'X', name:'Dragonic Claw',   type:'aoe',  cd:6.5, en:28, dmg:3.1, req:200, desc:'Rips the air with dragon fire.'},
      {key:'C', name:'Dragon Explosion',type:'nova', cd:8,   en:36, dmg:3.6, req:300, desc:'Detonates a fiery dragon blast.'}
    ]},
  Superhuman: { name:'Superhuman', price:3000000, reqLv:800, dmg:62, speed:0.20, color:'#fde047', desc:'Mastery of all First & Second Sea styles.',
    skills:[
      {key:'Z', name:'Beast Owl Pounce',   type:'dash', cd:4.5, en:24, dmg:3.1, req:110, desc:'Supersonic dash strike.'},
      {key:'X', name:'Thunder Clap',       type:'aoe',  cd:6,   en:30, dmg:3.5, req:220, desc:'Shockwave clap that stuns foes.'},
      {key:'C', name:'Conqueror Gun',      type:'proj', cd:7.5, en:36, dmg:4.0, req:330, desc:'Launches a devastating air cannon.'}
    ]},
  DeathStep: { name:'Death Step', price:2500000, reqLv:1100, dmg:66, speed:0.21, color:'#f97316', desc:'Awakened Dark Step with blue-hot Vermillion flames.',
    skills:[
      {key:'Z', name:'Rocket Cheer',       type:'dash', cd:4.5, en:24, dmg:3.2, req:100, desc:'Blazing kick dash.'},
      {key:'X', name:'Wind Bullet',        type:'proj', cd:6,   en:30, dmg:3.6, req:200, desc:'Fires a superheated air kick.'},
      {key:'C', name:'Vermillion Drill',   type:'nova', cd:8,   en:38, dmg:4.2, req:300, desc:'Spiraling flame vortex.'}
    ]},
  SharkmanKarate: { name:'Sharkman Karate', price:2500000, reqLv:1200, dmg:68, speed:0.20, color:'#06b6d4', desc:'Evolved Water Kung Fu taught by Daigrock.',
    skills:[
      {key:'Z', name:'Twelve Water Palms', type:'barrage', cd:4.5, en:24, dmg:3.3, req:100, desc:'Rapid hydro-palm flurry.'},
      {key:'X', name:'Pressure Vortex',    type:'aoe',     cd:6,   en:30, dmg:3.7, req:200, desc:'Pulls foes into a crushing vortex.'},
      {key:'C', name:'Great Sea Spear',    type:'dash',    cd:7.5, en:38, dmg:4.3, req:300, desc:'Tidal spear charge.'}
    ]},
  DragonTalon: { name:'Dragon Talon', price:3000000, reqLv:1250, dmg:74, speed:0.21, color:'#dc2626', desc:'Supreme draconic combat taught by Uzoth.',
    skills:[
      {key:'Z', name:'Talon Gore',         type:'dash', cd:5,   en:26, dmg:3.4, req:125, desc:'Explosive talon dash.'},
      {key:'X', name:'Ember Annihilation', type:'proj', cd:6.5, en:32, dmg:3.9, req:250, desc:'Fires a roaring ember orb.'},
      {key:'C', name:'Infernal Vortex',    type:'nova', cd:8.5, en:42, dmg:4.6, req:350, desc:'Cataclysmic fire dragon vortex.'}
    ]}
};

const GUNS = {
  Slingshot:    { name:'Slingshot',    rarity:'Common',    price:2500,  dmg:10, rate:0.38, spd:560,  life:0.75, r:5, mode:'single', color:'#a16207', len:14, desc:'A simple wooden slingshot. Cheap and reliable.',
    skills:[{key:'Z',name:'Lead Shot',type:'proj',cd:3.5,en:12,dmg:2.0,req:1,desc:'A heavy lead ball.'},{key:'X',name:'Pop Pellets',type:'barrage',cd:6,en:20,dmg:2.0,req:20,desc:'Rapid pellet volley.'}] },
  Flintlock:    { name:'Flintlock',    rarity:'Common',    price:15000, dmg:16, rate:0.45, spd:700,  life:0.8,  r:5, mode:'single', color:'#cbd5e1', len:18, desc:'Classic single-shot pirate pistol.',
    skills:[{key:'Z',name:'Quick Draw',type:'proj',cd:4,en:14,dmg:2.1,req:1,desc:'A fast, accurate shot.'},{key:'X',name:'Powder Burst',type:'nova',cd:6.5,en:22,dmg:2.2,req:25,desc:'Burst of gunpowder around you.'}] },
  Musket:       { name:'Musket',       rarity:'Uncommon',  price:45000, dmg:24, rate:0.62, spd:950,  life:1.05, r:5, mode:'single', color:'#d6d3d1', len:30, desc:'Long-barreled rifle with great range.',
    skills:[{key:'Z',name:'Sniper Shot',type:'proj',cd:4.5,en:16,dmg:2.7,req:1,desc:'High-power long-range shot.'},{key:'X',name:'Triple Volley',type:'barrage',cd:7,en:26,dmg:2.4,req:40,desc:'Three quick shots.'}] },
  Blunderbuss:  { name:'Blunderbuss',  rarity:'Uncommon',  price:38000, dmg:24, rate:0.8,  spd:640,  life:0.38, r:5, mode:'spread', pellets:5, spread:0.55, pm:0.45, color:'#b45309', len:20, faction:'pirate', recoil:90, desc:'Pirate shotgun. Close-range cone of pellets.',
    skills:[{key:'Z',name:'Scatter Blast',type:'barrage',cd:5,en:20,dmg:2.3,req:1,desc:'Wide shotgun blast.'},{key:'X',name:'Powder Keg',type:'aoe',cd:8,en:30,dmg:2.6,req:40,desc:'Throw an exploding keg.'}] },
  MarineRifle:  { name:'Marine Rifle', rarity:'Uncommon',  price:38000, dmg:22, rate:0.7,  spd:900,  life:0.95, r:5, mode:'burst', burst:3, pm:0.6, color:'#93c5fd', len:28, faction:'marine', desc:'Navy-issue rifle firing 3-round bursts.',
    skills:[{key:'Z',name:'Suppressing Fire',type:'barrage',cd:5,en:20,dmg:2.3,req:1,desc:'Sweeping volley.'},{key:'X',name:'Naval Mortar',type:'aoe',cd:8,en:30,dmg:2.6,req:40,desc:'Mortar strike at target.'}] },
  DualFlintlock:{ name:'Dual Flintlock',rarity:'Rare',     price:0,     dmg:20, rate:0.24, spd:760,  life:0.8,  r:5, mode:'dual',   color:'#facc15', len:16, desc:'Twin pistols firing alternately. Dropped by Bobby.',
    skills:[{key:'Z',name:'Twin Fang',type:'barrage',cd:5,en:20,dmg:2.3,req:20,desc:'Flurry of paired shots.'},{key:'X',name:'Gunslinger Spin',type:'nova',cd:7,en:28,dmg:2.5,req:70,desc:'Spin and fire in every direction.'}] },
  HarpoonGun:   { name:'Harpoon Gun',  rarity:'Rare',      price:0,     dmg:48, rate:0.85, spd:820,  life:0.9,  r:9, mode:'heavy',  color:'#22d3ee', len:30, recoil:120, desc:'Heavy sea-gun. Dropped by Fishman Lord.',
    skills:[{key:'Z',name:'Harpoon Shot',type:'proj',cd:5,en:22,dmg:2.8,req:50,desc:'Huge piercing-style harpoon.'},{key:'X',name:'Tidal Barrage',type:'barrage',cd:8,en:32,dmg:2.8,req:110,desc:'Salvo of harpoons.'}] },
  Cannon:       { name:'Cannon',       rarity:'Rare',      price:0,     dmg:56, rate:1.0,  spd:620,  life:1.0,  r:14,mode:'heavy',  color:'#f97316', len:26, recoil:150, desc:'Hand-held cannon. Dropped by Magma Admiral.',
    skills:[{key:'Z',name:'Cannonball',type:'proj',cd:5,en:24,dmg:3.0,req:50,desc:'Massive cannonball.'},{key:'X',name:'Barrage Fire',type:'aoe',cd:8,en:34,dmg:3.0,req:120,desc:'Shells rain on target area.'}] },
  Bazooka:      { name:'Bazooka',      rarity:'Legendary', price:0,     dmg:72, rate:1.1,  spd:560,  life:1.1,  r:16,mode:'heavy',  color:'#ef4444', len:34, recoil:170, desc:'Shoulder rocket launcher. Dropped by Vice Admiral.',
    skills:[{key:'Z',name:'Rocket Barrage',type:'barrage',cd:6,en:26,dmg:3.0,req:50,desc:'Salvo of rockets.'},{key:'X',name:'Carpet Bomb',type:'aoe',cd:9,en:36,dmg:3.4,req:125,desc:'Bombs flatten an area.'}] },
  ThunderRifle: { name:'Thunder Rifle',rarity:'Legendary', price:0,     dmg:62, rate:0.5,  spd:1150, life:1.1,  r:6, mode:'single', color:'#38bdf8', len:32, desc:'Lightning-charged rifle. Dropped by Thunder God.',
    skills:[{key:'Z',name:'Lightning Round',type:'proj',cd:4.5,en:22,dmg:3.0,req:50,desc:'Supersonic bolt.'},{key:'X',name:'Chain Storm',type:'nova',fxStyle:'lightning_storm',cd:9,en:36,dmg:3.3,req:150,desc:'Lightning storm around you.'}] },
  RefinedSlingshot:{ name:'Refined Slingshot', rarity:'Uncommon', price:30000, dmg:28, rate:0.35, spd:650, life:0.9, r:6, mode:'single', color:'#4ade80', len:18, desc:'Upgraded Sea 2 slingshot.',
    skills:[{key:'Z',name:'Quick Pellet',type:'proj',cd:3.5,en:14,dmg:2.2,req:1,desc:'Fast high-impact pellet.'},{key:'X',name:'Tri-Pellet',type:'barrage',cd:6,en:20,dmg:2.4,req:40,desc:'Triple pellet burst.'}] },
  RefinedFlintlock:{ name:'Refined Flintlock', rarity:'Uncommon', price:65000, dmg:36, rate:0.42, spd:780, life:0.95, r:6, mode:'single', color:'#fbbf24', len:22, desc:'Sea 2 reinforced flintlock.',
    skills:[{key:'Z',name:'Sharp Shot',type:'proj',cd:4,en:16,dmg:2.4,req:1,desc:'Accurate piercing shot.'},{key:'X',name:'Blaze Fan',type:'barrage',cd:6.5,en:24,dmg:2.7,req:60,desc:'Fanned flintlock volley.'}] },
  RefinedMusket:{ name:'Refined Musket', rarity:'Rare', price:90000, dmg:48, rate:0.55, spd:1020, life:1.1, r:6, mode:'single', color:'#cbd5e1', len:32, desc:'Precision Sea 2 marksman rifle.',
    skills:[{key:'Z',name:'Marksman Shot',type:'proj',cd:4.5,en:18,dmg:2.8,req:1,desc:'Long-range high-velocity round.'},{key:'X',name:'Armor Piercer',type:'beam',cd:7,en:28,dmg:3.1,req:80,desc:'Piercing rifle beam.'}] },
  BizarreRifle: { name:'Bizarre Rifle', rarity:'Rare', price:0, dmg:56, rate:0.48, spd:880, life:1.05, r:7, mode:'single', color:'#a855f7', len:28, desc:'Ghostly Ectoplasm rifle from the Cursed Ship.',
    skills:[{key:'Z',name:'Homing Wisp',type:'proj',cd:4.5,en:20,dmg:2.9,req:75,desc:'Fires a cursed violet bolt.'},{key:'X',name:'Spirit Volley',type:'barrage',cd:7.5,en:30,dmg:3.2,req:150,desc:'Barrage of spectral shots.'}] },
  AcidumRifle:  { name:'Acidum Rifle', rarity:'Rare', price:0, dmg:64, rate:0.52, spd:900, life:1.05, r:8, mode:'single', color:'#84cc16', len:30, desc:'Corrosive rifle dropped by the Factory Raid.',
    skills:[{key:'Z',name:'Spitfire Acid',type:'proj',cd:4.5,en:22,dmg:3.0,req:100,desc:'Melts targets with corrosive acid.'},{key:'X',name:'Toxic Rain',type:'aoe',cd:8,en:32,dmg:3.4,req:175,desc:'Explosive acid pool.'}] },
  Kabucha:      { name:'Kabucha', rarity:'Legendary', price:0, dmg:78, rate:0.38, spd:980, life:1.1, r:8, mode:'single', color:'#f59e0b', len:24, desc:'Legendary slingshot sold for 1,500 Fragments in Sea 2.',
    skills:[{key:'Z',name:'Flying Fire Bird',type:'proj',cd:4.5,en:24,dmg:3.3,req:125,desc:'Blazing phoenix pellet.'},{key:'X',name:'Intense Wind',type:'aoe',cd:7.5,en:34,dmg:3.7,req:250,desc:'Massive wind-blast knockback.'}] }
};

const ACCESSORIES = {
  BlackCape:   { name:'Black Cape',     rarity:'Rare',      price:50000,  reqLv:50,   hp:100, en:100, dmgPct:5,   spdPct:0,  color:'#1e293b', src:'Parlus (Marine Fortress)', desc:'+100 HP/EN, +5% All Damage (Lv 50+)' },
  SwordsmanHat:{ name:'Swordsman Hat',  rarity:'Rare',      price:150000, reqStat:'sword', reqVal:100, hp:0, en:0, dmgPct:10, spdPct:5, color:'#475569', src:'Hasan (Desert)', desc:'+10% Damage, +5% Speed (100+ Sword Stat)' },
  TomoeRing:   { name:'Tomoe Ring',     rarity:'Rare',      price:500000, reqStat:'melee', reqVal:150, hp:0, en:150, dmgPct:10, spdPct:5, color:'#38bdf8', src:'Yoshi (Upper Skylands)', desc:'+10% Fruit/All Damage, +150 Energy (150+ Melee Stat)' },
  MegalosCoat: { name:"Megalo's Coat",  rarity:'Rare',      price:120000, reqLv:190,  hp:100, en:100, dmgPct:5,   spdPct:25, color:'#0f172a', src:'Megalo Guard (Prison)', desc:'+100 HP/EN, +25% Speed, +5% Damage (Lv 190+)' },
  UsoapsHat:   { name:"Usoap's Hat",    rarity:'Rare',      price:0,      reqBounty:250000, hp:75, en:75, dmgPct:8, spdPct:6, color:'#a16207', src:'Bounty Hunter (Middle Town)', desc:'+8% Damage, +6% Speed (Requires 250k Bounty)' },
  MarineCap:   { name:'Marine Cap',     rarity:'Common',    price:0,      reqBounty:100000, hp:60, en:60, dmgPct:7.5, spdPct:4, color:'#f8fafc', src:'Naval Officer (Starter Marine)', desc:'+7.5% Damage, +4% Speed (Requires 100k Bounty)' },
  Coat:        { name:'Coat',           rarity:'Rare',      price:0,      hp:0,   en:200, dmgPct:10,  spdPct:0,  color:'#f1f5f9', src:'Boss Drop: Vice Admiral', desc:'+10% Melee Damage, +200 Energy (Vice Admiral Drop)' },
  PinkCoat:    { name:'Pink Coat',      rarity:'Uncommon',  price:0,      hp:200, en:0,   dmgPct:10,  spdPct:0,  color:'#ec4899', src:'Boss Drop: Swan', desc:'+200 HP, +10% Damage (Swan Drop)' },
  CoolShades:  { name:'Cool Shades',    rarity:'Legendary', price:0,      hp:100, en:100, dmgPct:7.5, spdPct:17.5, color:'#f43f5e', src:'Boss Drop: Cyborg', desc:'+100 HP/EN, +7.5% Damage, +17.5% Speed (Cyborg Drop)' },
  SwanGlasses: { name:'Swan Glasses',   rarity:'Mythical',  price:0,      hp:250, en:250, dmgPct:12,  spdPct:18,   color:'#ec4899', src:'Boss Drop: Don Swan', desc:'+250 HP/EN, +12% Damage, +18% Speed (Don Swan Drop)' },
  GhoulMask:   { name:'Ghoul Mask',     rarity:'Rare',      price:0,      hp:200, en:100, dmgPct:10,  spdPct:20,   color:'#a855f7', src:'Experimic (Cursed Ship)', desc:'+200 HP, +10% Damage, +20% Speed (50 Ectoplasm)' },
  DarkCoat:    { name:'Dark Coat',      rarity:'Mythical',  price:0,      hp:600, en:600, dmgPct:15,  spdPct:10,   color:'#1e1b4b', src:'Boss Drop: Darkbeard', desc:'+600 HP/EN, +15% Damage, +10% Speed (Darkbeard Drop)' },
  ZebraCap:    { name:'Zebra Cap',      rarity:'Legendary', price:0,      hp:100, en:400, dmgPct:14,  spdPct:10,   color:'#e2e8f0', src:'Boss Drop: Order', desc:'+400 Energy, +14% Damage, +10% Speed (Order Raid Drop)' }
};

// Tutorial Island + 14 Expansive First Sea Islands
const TUTORIAL_ISLAND = {
  id:'tutorial_cove', name:'Training Grounds', lv:[1,5], x:900, y:16800, r:680, theme:'beach', color:'#e6c280', grass:'#3f8f45',
  desc:'A secluded training cove to master movement, breaking obstacles, and combat before entering the First Sea.'
};

const ISLANDS = [
  { id:'starter_pirate', name:'Starter Pirate Island', lv:[1,15],   x:11800, y:12600, r:1476, theme:'beach',   color:'#8a6234', grass:'#3f9a35', flat:true,
    poly:[[-.45,-.95],[.45,-.95],[.98,-.45],[1.02,.35],[.65,.9],[-.2,1.03],[-.8,.75],[-1.02,0],[-.9,-.55]],
    desc:'Tropical harbor directly south of Middle Town where new pirates begin.' },
  { id:'starter_marine', name:'Starter Marine Island', lv:[1,15],   x:11800, y:5600,  r:1476, theme:'marine',  color:'#cbd5e1', grass:'#64748b',
    desc:'Fortified naval outpost right above Middle Town.' },
  { id:'middle_town',    name:'Middle Town',           lv:[10,100], x:11800, y:9200,  r:1391,  theme:'town',    color:'#9aa6bd', grass:'#98a2b6', flat:true,
    poly:[[-0.70,-0.81],[0.70,-0.81],[0.93,-0.60],[0.93,-0.46],[1.08,-0.32],[1.08,0.25],[0.93,0.38],[0.93,0.54],[0.68,0.68],[-0.77,0.68],[-0.93,0.54],[-1.04,0.38],[-1.08,0.25],[-1.08,-0.32],[-0.92,-0.47],[-0.90,-0.62]],
    desc:'The central hub of the First Sea, home to dealers and The Saw.' },
  { id:'jungle',         name:'Jungle',                lv:[15,30],  x:16200, y:8800,  r:1420, theme:'jungle',  color:'#4a5568', grass:'#2d7a36', flat:true,
    poly:[[-.04,-1.03],[.3,-.9],[.66,-.72],[.78,-.4],[.98,-.04],[.88,.36],[.66,.72],[.1,1.02],[-.26,.92],[-.62,.8],[-.9,.6],[-.92,.12],[-.86,-.32],[-.68,-.82],[-.38,-.88]],
    subIslands:[{ox:1650,oy:-1360,r:430},{ox:2300,oy:-720,r:420}],
    desc:'Three bridged emerald islands right of Middle Town ruled by The Gorilla King.' },
  { id:'pirate_village', name:'Pirate Village',        lv:[30,60],  x:6800,  y:8600,  r:1732, theme:'town',    color:'#59627a', grass:'#4f8a45', flat:true,
    poly:[[-0.71,-1.18],[-0.23,-1.25],[0.25,-1.26],[0.76,-1.22],[1.02,-0.97],[1.08,-0.55],[0.91,-0.22],[0.95,0.22],[0.83,0.61],[0.79,0.93],[-0.01,0.94],[-0.08,0.72],[-0.15,1.23],[-0.49,1.23],[-0.53,0.68],[-0.76,0.57],[-1.02,0.33],[-1.04,-0.22],[-1.06,-0.77],[-0.91,-1.08]],
    desc:'Corsair port left of Middle Town led by Bobby the Clown.' },
  { id:'desert',         name:'Desert',                lv:[60,90],  x:3400,  y:11400, r:1520, theme:'desert',  color:'#b7a283', grass:'#e0cda6', flat:true,
    poly:[[-.73,-.84],[-.38,-.93],[.05,-.87],[.7,-.73],[.73,-.48],[1.16,-.16],[1.1,.23],[.77,.41],[1.02,.66],[.7,.87],[.12,.9],[-.37,.77],[-.84,.62],[-.98,.2],[-1.12,-.23],[-.95,-.48]],
    subIslands:[{ox:-2420,oy:150,r:650}],
    desc:'Scorching dunes between Pirate Village and Fountain City.' },
  { id:'frozen',         name:'Frozen Village',        lv:[90,120], x:20400, y:10200, r:1760, theme:'snow',    color:'#8a5a38', grass:'#e9f1f8', flat:true,
    poly:[[-.4,-.9],[.4,-.93],[.9,-.6],[1.05,0],[.85,.55],[.4,.8],[0,.95],[-.45,.78],[-.9,.5],[-1.05,-.1],[-.85,-.65]],
    desc:'Snowy island right of Jungle and above Underwater City.' },
  { id:'marine_fortress',name:'Marine Fortress',       lv:[120,150],x:11200, y:2400,  r:1360, theme:'fort',    color:'#7f8ea6', grass:'#3f8f5c', flat:true,
    poly:[[-0.46,-0.30],[-0.25,-0.74],[0.25,-0.74],[0.49,-0.30],[0.76,-0.08],[0.93,0.10],[0.73,0.27],[0.36,0.34],[0.29,0.61],[0.37,0.81],[0.19,0.98],[-0.15,0.98],[-0.37,0.86],[-0.25,0.61],[-0.32,0.34],[-0.73,0.36],[-1.00,0.17],[-0.88,-0.07],[-0.63,-0.14]],
    subIslands:[{ox:-1265,oy:-1012,r:500},{ox:1311,oy:-1012,r:500},{ox:-1495,oy:966,r:500},{ox:1587,oy:966,r:500}],
    desc:'Imposing white naval citadel in the far north.' },
  { id:'skylands',       name:'Skylands',              lv:[150,200],x:18200, y:3600,  r:1120, theme:'sky',     color:'#e0f2fe', grass:'#f8fafc',
    subIslands:[{ox:-1360,oy:-140,r:560},{ox:-120,oy:-1240,r:540},{ox:1220,oy:-420,r:520}],
    desc:'Multi-tiered floating cloud islands above Colosseum.' },
  { id:'prison',         name:'Prison',                lv:[190,275],x:13800, y:15800, r:1874, theme:'prison',  color:'#566480', grass:'#8f9bb2', flat:true,
    poly:[[0.00,-0.89],[0.25,-0.83],[0.39,-0.64],[0.63,-0.45],[0.73,-0.27],[0.97,-0.13],[1.03,-0.03],[0.95,0.13],[0.73,0.29],[0.44,0.61],[0.24,0.72],[0.23,0.99],[-0.23,0.99],[-0.25,0.72],[-0.44,0.61],[-0.73,0.29],[-0.92,0.13],[-1.03,-0.03],[-0.92,-0.16],[-0.71,-0.35],[-0.39,-0.64],[-0.25,-0.84]],
    desc:'Fortress behind Starter Pirate Island housing Warden, Chief Warden, and Swan.' },
  { id:'colosseum',      name:'Colosseum',             lv:[250,300],x:19600, y:6400,  r:1789, theme:'arena',   color:'#d8ceb4', grass:'#3f9152', flat:true,
    poly:[[-.45,-.92],[.45,-.92],[.85,-.62],[.8,-.3],[1.15,.05],[.8,.3],[.7,.62],[.25,.78],[.15,1.02],[-.18,1.02],[-.3,.75],[-.75,.65],[-1.12,.2],[-.85,-.1],[-.9,-.6]],
    desc:'Ancient arena right above Frozen Village and below Skylands.' },
  { id:'magma',          name:'Magma Village',         lv:[300,375],x:5600,  y:2400,  r:1846, theme:'magma',   color:'#3a2a30', grass:'#6a5a58', flat:true,
    poly:[[-0.86,-0.82],[-0.30,-0.93],[0.14,-0.77],[0.42,-0.58],[0.93,-0.35],[1.07,-0.07],[0.86,0.12],[0.77,0.37],[0.54,0.79],[0.33,0.84],[0.00,0.72],[-0.40,0.58],[-0.58,0.28],[-0.96,-0.07],[-1.05,-0.42]],
    desc:'Smoking volcanic island in the northwest ruled by Magma Admiral.' },
  { id:'underwater',     name:'Underwater City',       lv:[375,450],x:16800, y:13800, r:1620, theme:'coral',   color:'#1e4f8a', grass:'#5a6f9e', flat:true,
    poly:[[-0.34,-1.02],[0.34,-1.02],[0.74,-0.74],[1.08,-0.40],[1.11,-0.09],[0.90,0.28],[0.52,0.49],[0.46,0.80],[0.19,0.83],[0.06,0.52],[-0.31,0.52],[-0.62,0.52],[-0.80,0.22],[-0.96,-0.09],[-0.90,-0.46],[-0.62,-0.74]],
    subIslands:[{ox:1880,oy:980,r:220},{ox:1560,oy:1380,r:210},{ox:2140,oy:1340,r:200}],
    desc:'Submerged coral dome beside Starter Pirate on the right.' },
  { id:'upper_skylands', name:'Upper Skylands',        lv:[450,575],x:17600, y:1600,  r:1931, theme:'goldsky', color:'#fef3c7', grass:'#fde68a',
    desc:'Highest golden clouds above Skylands where Wysper and Thunder God reign.' },
  { id:'fountain',       name:'Fountain City',         lv:[625,700],x:6800,  y:14600, r:1988, theme:'city',    color:'#cbd5e1', grass:'#38bdf8',
    desc:'Grand water-powered metropolis of concentric canals, ruled by the Cyborg.' },
  { id:'mob_island',     name:'Mob Island',            lv:[110,135],x:0, y:0, r:900, theme:'dark', color:'#2d2838', grass:'#1c2a24',
    desc:'A dark, remote isle shrouded in gloom, far southeast out at sea. The Mob Leader hides among its twisted trees.' }
];

const ISLAND_POS = {"starter_pirate": [40333, 45118], "starter_marine": [41175, 21740], "middle_town": [40739, 33429], "jungle": [54825, 31959], "pirate_village": [24755, 31313], "desert": [13875, 40273], "frozen": [68527, 38472], "marine_fortress": [38457, 9586], "skylands": [60025, 16424], "prison": [46847, 55494], "colosseum": [67866, 26009], "magma": [20915, 11473], "underwater": [57458, 47471], "upper_skylands": [58131, 4021], "fountain": [24755, 50513], "mob_island": [75955, 53713]};
ISLANDS.forEach(i => { i.sea = 1; const p = ISLAND_POS[i.id]; if (p) { i.x = p[0]; i.y = p[1]; } });
const SEA1_ISLANDS = [...ISLANDS];
const SEA2_ISLANDS = [
  { id:'kingdom_of_rose',  name:'Kingdom of Rose',  sea:2, lv:[700,850],   x:36000, y:36000, r:2150, theme:'town',   color:'#9c7a54', grass:'#6b8e3d', flat:true,
    poly:[[-0.75,-0.92],[0.35,-0.96],[0.88,-0.68],[1.04,-0.15],[0.96,0.42],[0.62,0.88],[0.08,1.02],[-0.55,0.92],[-0.98,0.48],[-1.05,-0.18],[-0.92,-0.65]],
    subIslands:[{ox:1650,oy:-1150,r:360},{ox:-1550,oy:980,r:340}],
    desc:'Royal capital of the Second Sea, home to the Cafe hub, Colosseum, Factory, and Swan Mansion.' },
  { id:'green_zone',       name:'Green Zone',       sea:2, lv:[875,975],   x:48500, y:27500, r:1720, theme:'jungle', color:'#5d6e4e', grass:'#2d8a42', flat:true,
    poly:[[-0.68,-0.88],[0.15,-0.98],[0.78,-0.72],[1.02,-0.18],[0.90,0.48],[0.45,0.92],[-0.25,0.96],[-0.82,0.68],[-1.04,0.08],[-0.88,-0.52]],
    subIslands:[{ox:1350,oy:820,r:320}],
    desc:'Lush overgrown island northeast of Kingdom of Rose across the stone bridge, ruled by Fajita.' },
  { id:'graveyard',        name:'Graveyard',        sea:2, lv:[950,1000],  x:50500, y:41500, r:1520, theme:'dark',   color:'#3b3f4c', grass:'#2b3834', flat:true,
    poly:[[-0.62,-0.86],[0.25,-0.92],[0.82,-0.55],[0.96,0.12],[0.72,0.78],[0.10,0.96],[-0.58,0.84],[-0.94,0.32],[-0.88,-0.44]],
    desc:'Foggy haunted cemetery southeast of Kingdom of Rose where Zombies and Vampires roam.' },
  { id:'dark_arena',       name:'Dark Arena',       sea:2, lv:[1000,1500], x:62500, y:45500, r:1180, theme:'arena',  color:'#272038', grass:'#4c1d95', flat:true,
    poly:[[-0.78,-0.65],[0.00,-0.98],[0.78,-0.65],[0.98,0.00],[0.78,0.65],[0.00,0.98],[-0.78,0.65],[-0.98,0.00]],
    desc:'Obsidian colosseum in the far southeast sea where Darkbeard is summoned.' },
  { id:'snow_mountain',    name:'Snow Mountain',    sea:2, lv:[1000,1100], x:60500, y:17500, r:1720, theme:'snow',   color:'#7b5b43', grass:'#e6f0f8', flat:true,
    poly:[[-0.55,-0.94],[0.32,-0.96],[0.88,-0.58],[1.02,0.08],[0.76,0.72],[0.18,0.98],[-0.48,0.88],[-0.95,0.42],[-0.98,-0.28]],
    subIslands:[{ox:-1250,oy:-850,r:360}],
    desc:'Towering snowy peaks in the northeast where the Martial Arts Master teaches Superhuman.' },
  { id:'hot_and_cold',     name:'Hot & Cold',       sea:2, lv:[1100,1250], x:35000, y:17500, r:1860, theme:'magma',  color:'#4a2e2b', grass:'#6b524e', flat:true,
    poly:[[-0.84,-0.80],[-0.15,-0.96],[0.55,-0.86],[0.98,-0.38],[1.02,0.28],[0.72,0.82],[0.05,0.95],[-0.62,0.84],[-0.98,0.35],[-1.02,-0.32]],
    desc:'Volcanic west & frozen east split island north of Kingdom of Rose housing the Raid Lab and Smoke Admiral.' },
  { id:'cursed_ship',      name:'Cursed Ship',      sea:2, lv:[1250,1325], x:19500, y:29500, r:1520, theme:'dark',   color:'#452a1b', grass:'#2e1f18', flat:true,
    poly:[[-0.98,-0.22],[-0.55,-0.52],[0.45,-0.52],[0.98,-0.16],[1.08,0.00],[0.98,0.16],[0.45,0.52],[-0.55,0.52],[-0.98,0.22]],
    desc:'Massive haunted pirate galleon anchored west of Kingdom of Rose, ruled by the Cursed Captain.' },
  { id:'ice_castle',       name:'Ice Castle',       sea:2, lv:[1350,1425], x:20500, y:12500, r:1720, theme:'snow',   color:'#4b6982', grass:'#dbeafe', flat:true,
    poly:[[-0.72,-0.88],[0.00,-1.02],[0.72,-0.88],[0.98,-0.24],[0.88,0.52],[0.42,0.92],[-0.42,0.92],[-0.88,0.52],[-0.98,-0.24]],
    subIslands:[{ox:-1380,oy:620,r:340},{ox:1380,oy:620,r:340}],
    desc:'Crystalline northern fortress of the Awakened Ice Admiral and the hidden Rengoku chest.' },
  { id:'forgotten_island', name:'Forgotten Island', sea:2, lv:[1425,1500], x:23500, y:49500, r:1780, theme:'coral',  color:'#1b5e63', grass:'#2b8a78', flat:true,
    poly:[[-0.58,-0.92],[0.28,-0.96],[0.88,-0.62],[1.02,0.08],[0.78,0.78],[0.15,0.98],[-0.55,0.88],[-0.96,0.38],[-0.98,-0.32]],
    subIslands:[{ox:-1420,oy:-720,r:320},{ox:1480,oy:680,r:310}],
    desc:'Ancient skull-carved sunken ruin in the southwest guarded by the Tide Keeper.' }
];
const ALL_ISLANDS = [TUTORIAL_ISLAND, ...ISLANDS];
function setActiveSea(sea) {
  ISLANDS.length = 0;
  ALL_ISLANDS.length = 0;
  if (sea === 2) {
    ISLANDS.push(...SEA2_ISLANDS);
    ALL_ISLANDS.push(...SEA2_ISLANDS);
  } else {
    ISLANDS.push(...SEA1_ISLANDS);
    ALL_ISLANDS.push(TUTORIAL_ISLAND, ...SEA1_ISLANDS);
  }
}

const ENEMY_TYPES = {
  Dummy:           { name:'Training Dummy',    lv:1,   hp:60,    dmg:0,   xp:100,   beli:150,  color:'#d97706', spd:0,   mat:'Leather' },
  Bandit:          { name:'Bandit',            lv:5,   hp:80,   dmg:8,   xp:95,    beli:75,   color:'#dc2626', spd:95,  mat:'Leather' },
  MarineTrainee:   { name:'Marine Trainee',    lv:8,   hp:95,   dmg:9,   xp:110,   beli:85,   color:'#3b82f6', spd:95,  mat:'Leather' },
  Monkey:          { name:'Monkey',            lv:16,  hp:160,   dmg:14,  xp:220,   beli:140,  color:'#92400e', spd:110, mat:'Leather' },
  Gorilla:         { name:'Gorilla',           lv:22,  hp:220,   dmg:20,  xp:320,   beli:200,  color:'#451a03', spd:100, mat:'Leather' },
  Pirate:          { name:'Pirate',            lv:35,  hp:340,   dmg:28,  xp:500,   beli:310,  color:'#b91c1c', spd:108, mat:'Scrap Metal' },
  Brute:           { name:'Brute',             lv:45,  hp:460,   dmg:36,  xp:700,   beli:420,  color:'#7f1d1d', spd:92,  mat:'Scrap Metal' },
  DesertBandit:    { name:'Desert Bandit',     lv:65,  hp:720,  dmg:48,  xp:1100,  beli:620,  color:'#ca8a04', spd:112, mat:'Leather' },
  DesertOfficer:   { name:'Desert Officer',    lv:78,  hp:950,  dmg:58,  xp:1450,  beli:780,  color:'#a16207', spd:116, mat:'Scrap Metal' },
  SnowBandit:      { name:'Snow Bandit',       lv:95,  hp:1250,  dmg:72,  xp:1950,  beli:980,  color:'#60a5fa', spd:115, mat:'Yeti Fur' },
  Snowman:         { name:'Snowman',           lv:102, hp:1500,  dmg:82,  xp:2350,  beli:1150, color:'#e2e8f0', spd:100, mat:'Yeti Fur' },
  ChiefPetty:      { name:'Chief Petty Officer',lv:125,hp:2000,  dmg:100, xp:3200,  beli:1450, color:'#1d4ed8', spd:118, mat:'Scrap Metal' },
  SkyBandit:       { name:'Sky Bandit',        lv:155, hp:2600,  dmg:125, xp:4300,  beli:1850, color:'#bae6fd', spd:125, mat:'Angel Wing' },
  DarkMaster:      { name:'Dark Master',       lv:178, hp:3300,  dmg:148, xp:5400,  beli:2200, color:'#6b21a8', spd:122, mat:'Angel Wing' },
  Prisoner:        { name:'Prisoner',          lv:195, hp:4000,  dmg:165, xp:6600,  beli:2600, color:'#fb923c', spd:118, mat:'Scrap Metal' },
  DangerPrisoner:  { name:'Dangerous Prisoner',lv:212, hp:4800,  dmg:185, xp:7800,  beli:3000, color:'#ea580c', spd:124, mat:'Scrap Metal' },
  TogaWarrior:     { name:'Toga Warrior',      lv:225, hp:5400,  dmg:195, xp:8800,  beli:3400, color:'#f59e0b', spd:125, mat:'Scrap Metal' },
  Gladiator:       { name:'Gladiator',         lv:275, hp:7200, dmg:235, xp:12000, beli:4200, color:'#d97706', spd:130, mat:'Scrap Metal' },
  MilitarySoldier: { name:'Military Soldier',  lv:305, hp:11760, dmg:265, xp:14500, beli:4800, color:'#991b1b', spd:125, mat:'Magma Ore' },
  MilitarySpy:     { name:'Military Spy',      lv:330, hp:12560, dmg:295, xp:17200, beli:5600, color:'#7f1d1d', spd:136, mat:'Magma Ore', hasHaki:true },
  Fishman:         { name:'Fishman Warrior',   lv:375, hp:14000, dmg:345, xp:22500, beli:6800, color:'#0891b2', spd:134, mat:'Fish Tail' },
  FishmanWarrior:  { name:'Fishman Commando',  lv:400, hp:14800, dmg:380, xp:26500, beli:7600, color:'#0e7490', spd:138, mat:'Fish Tail' },
  GodsGuard:       { name:"God's Guard",       lv:455, hp:16560, dmg:430, xp:34000, beli:9200, color:'#facc15', spd:136, mat:'Angel Wing' },
  Shanda:          { name:'Shanda',            lv:485, hp:17520, dmg:470, xp:40000, beli:10500,color:'#f59e0b', spd:142, mat:'Angel Wing' },
  RoyalSquad:      { name:'Royal Squad',       lv:525, hp:18800, dmg:520, xp:48000, beli:12000,color:'#eab308', spd:140, mat:'Angel Wing' },
  RoyalSoldier:    { name:'Royal Soldier',     lv:555, hp:19760, dmg:570, xp:56000, beli:13800,color:'#ca8a04', spd:144, mat:'Angel Wing' },
  GalleyPirate:    { name:'Galley Pirate',     lv:625, hp:22000, dmg:660, xp:75000, beli:17500,color:'#0284c7', spd:146, mat:'Cyborg Core' },
  GalleyCaptain:   { name:'Galley Captain',    lv:655, hp:22960, dmg:740, xp:92000, beli:21000,color:'#1d4ed8', spd:150, mat:'Cyborg Core', hasHaki:true },
  Raider:          { name:'Raider',            lv:700, hp:24400,dmg:800, xp:115000,beli:24000,color:'#dc2626', spd:145, mat:'Scrap Metal' },
  Mercenary:       { name:'Mercenary',         lv:725, hp:25200,dmg:850, xp:130000,beli:26000,color:'#b91c1c', spd:148, mat:'Scrap Metal' },
  SwanPirate:      { name:'Swan Pirate',       lv:775, hp:26800,dmg:920, xp:160000,beli:29000,color:'#ec4899', spd:150, mat:'Scrap Metal' },
  FactoryStaff:    { name:'Factory Staff',     lv:800, hp:27600,dmg:980, xp:185000,beli:31000,color:'#64748b', spd:148, mat:'Cyborg Core', hasHaki:true },
  MarineLieutenant:{ name:'Marine Lieutenant', lv:875, hp:30000,dmg:1080,xp:230000,beli:35000,color:'#3b82f6', spd:150, mat:'Scrap Metal' },
  MarineCaptain:   { name:'Marine Captain',    lv:900, hp:30800,dmg:1150,xp:260000,beli:38000,color:'#1d4ed8', spd:154, mat:'Scrap Metal', hasHaki:true },
  Zombie:          { name:'Zombie',            lv:950, hp:32400,dmg:1220,xp:300000,beli:41000,color:'#4ade80', spd:142, mat:'Leather' },
  Vampire:         { name:'Vampire',           lv:975, hp:33200,dmg:1300,xp:340000,beli:44000,color:'#7f1d1d', spd:158, mat:'Leather', hasHaki:true },
  SnowTrooper:     { name:'Snow Trooper',      lv:1000,hp:34000,dmg:1380,xp:380000,beli:47000,color:'#bae6fd', spd:150, mat:'Yeti Fur' },
  WinterWarrior:   { name:'Winter Warrior',    lv:1050,hp:35600,dmg:1460,xp:430000,beli:51000,color:'#38bdf8', spd:155, mat:'Yeti Fur', hasHaki:true },
  LabSubordinate:  { name:'Lab Subordinate',   lv:1100,hp:37200,dmg:1540,xp:485000,beli:55000,color:'#f97316', spd:152, mat:'Magma Ore' },
  HornedWarrior:   { name:'Horned Warrior',    lv:1125,hp:38000,dmg:1620,xp:535000,beli:58000,color:'#ea580c', spd:156, mat:'Magma Ore', hasHaki:true },
  MagmaNinja:      { name:'Magma Ninja',       lv:1175,hp:39600,dmg:1720,xp:600000,beli:62000,color:'#dc2626', spd:164, mat:'Magma Ore' },
  LavaPirate:      { name:'Lava Pirate',       lv:1200,hp:40400,dmg:1820,xp:660000,beli:66000,color:'#9a3412', spd:158, mat:'Magma Ore', hasHaki:true },
  ShipDeckhand:    { name:'Ship Deckhand',     lv:1250,hp:42000,dmg:1920,xp:730000,beli:70000,color:'#6366f1', spd:156, mat:'Scrap Metal' },
  ShipEngineer:    { name:'Ship Engineer',     lv:1275,hp:42800,dmg:2020,xp:790000,beli:73000,color:'#4f46e5', spd:158, mat:'Cyborg Core' },
  ShipSteward:     { name:'Ship Steward',      lv:1300,hp:43600,dmg:2120,xp:860000,beli:76000,color:'#4338ca', spd:160, mat:'Scrap Metal' },
  ShipOfficer:     { name:'Ship Officer',      lv:1325,hp:44400,dmg:2240,xp:940000,beli:80000,color:'#312e81', spd:164, mat:'Scrap Metal', hasHaki:true },
  ArcticWarrior:   { name:'Arctic Warrior',    lv:1350,hp:45200,dmg:2360,xp:1030000,beli:84000,color:'#7dd3fc', spd:160, mat:'Yeti Fur' },
  SnowLurker:      { name:'Snow Lurker',       lv:1375,hp:46000,dmg:2480,xp:1120000,beli:88000,color:'#0284c7', spd:166, mat:'Yeti Fur', hasHaki:true },
  SeaSoldier:      { name:'Sea Soldier',       lv:1425,hp:47600,dmg:2620,xp:1240000,beli:92000,color:'#14b8a6', spd:162, mat:'Fish Tail' },
  WaterFighter:    { name:'Water Fighter',     lv:1450,hp:48400,dmg:2780,xp:1380000,beli:98000,color:'#0f766e', spd:168, mat:'Fish Tail', hasHaki:true }
};

const BOSS_TYPES = {
  GorillaKing:  { name:'The Gorilla King', island:'jungle',          lv:25,  hp:900,   dmg:40,  xp:2200,   beli:2500,  color:'#581c87', size:38, drops:[{type:'mat',id:'Leather',chance:1}] },
  Bobby:        { name:'Bobby',            island:'pirate_village',  lv:55,  hp:2000,   dmg:68,  xp:5200,   beli:6000,  color:'#ec4899', size:36, drops:[{type:'sword',id:'SharkSaw',chance:0.3},{type:'gun',id:'DualFlintlock',chance:0.3},{type:'mat',id:'Scrap Metal',chance:1}] },
  Saw:          { name:'The Saw',          island:'middle_town',     lv:100, hp:4200,  dmg:115, xp:12500,  beli:10500, color:'#0284c7', size:38, drops:[{type:'sword',id:'SharkSaw',chance:0.35},{type:'mat',id:'Scrap Metal',chance:1}] },
  Yeti:         { name:'Yeti',             island:'frozen',          lv:105, hp:4800,  dmg:125, xp:14000,  beli:12000, color:'#e0f2fe', size:42, drops:[{type:'mat',id:'Yeti Fur',chance:1}] },
  ViceAdmiral:  { name:'Vice Admiral',     island:'marine_fortress', lv:130, hp:6200,  dmg:165, xp:24000,  beli:18000, color:'#f8fafc', size:36, drops:[{type:'acc',id:'Coat',chance:0.35},{type:'gun',id:'Bazooka',chance:0.3}] },
  Warden:       { name:'Warden',           island:'prison',          lv:220, hp:12000,  dmg:245, xp:45000,  beli:26000, color:'#7c3aed', size:38, drops:[{type:'mat',id:'Scrap Metal',chance:1}] },
  ChiefWarden:  { name:'Chief Warden',     island:'prison',          lv:230, hp:14000,  dmg:280, xp:56000,  beli:32000, color:'#9333ea', size:40, drops:[{type:'sword',id:'WardensSword',chance:0.35}] },
  Swan:         { name:'Swan',             island:'prison',          lv:240, hp:16500,  dmg:315, xp:70000,  beli:40000, color:'#f472b6', size:36, drops:[{type:'acc',id:'PinkCoat',chance:0.35}] },
  MagmaAdmiral: { name:'Magma Admiral',    island:'magma',           lv:350, hp:34000, dmg:420, xp:125000, beli:58000, color:'#ea580c', size:40, drops:[{type:'gun',id:'Cannon',chance:0.35},{type:'mat',id:'Magma Ore',chance:1}] },
  FishmanLord:  { name:'Fishman Lord',     island:'underwater',      lv:425, hp:44000, dmg:520, xp:195000, beli:78000, color:'#06b6d4', size:44, drops:[{type:'sword',id:'Trident',chance:0.35},{type:'gun',id:'HarpoonGun',chance:0.35},{type:'mat',id:'Fish Tail',chance:1}] },
  Wysper:       { name:'Wysper',           island:'upper_skylands',  lv:500, hp:56000, dmg:640, xp:280000, beli:98000, color:'#fbbf24', size:38, drops:[{type:'mat',id:'Angel Wing',chance:1}] },
  ThunderGod:   { name:'Thunder God',      island:'upper_skylands',  lv:575, hp:72000, dmg:780, xp:420000, beli:130000,color:'#38bdf8', size:42, drops:[{type:'sword',id:'Pole',chance:0.35},{type:'acc',id:'TomoeRing',chance:0.25},{type:'gun',id:'ThunderRifle',chance:0.3}] },
  Cyborg:       { name:'Cyborg',           island:'fountain',        lv:675, hp:90000, dmg:960, xp:680000, beli:200000,color:'#94a3b8', size:45, drops:[{type:'acc',id:'CoolShades',chance:0.5},{type:'mat',id:'Cyborg Core',chance:1}] },
  SaberExpert:  { name:'Saber Expert',     island:'jungle',          lv:200, hp:10500,  dmg:210, xp:36000,  beli:25000, color:'#facc15', size:38, drops:[{type:'sword',id:'Saber',chance:1}] },
  MobLeader:    { name:'Mob Leader',       island:'mob_island',       lv:120,  hp:4500,   dmg:135,  xp:15000,   beli:12000,  color:'#ef4444', size:34, drops:[] },
  IceAdmiralS1: { name:'Ice Admiral (Trial)', island:'frozen',        lv:700,  hp:85000,  dmg:620,  xp:500000,  beli:150000, color:'#38bdf8', size:42, drops:[] },
  Diamond:      { name:'Diamond',          island:'kingdom_of_rose',  lv:750,  hp:110000,  dmg:1100, xp:780000,  beli:220000, color:'#22d3ee', size:42, drops:[{type:'mat',id:'Scrap Metal',chance:1}] },
  Jeremy:       { name:'Jeremy',           island:'kingdom_of_rose',  lv:850,  hp:135000,  dmg:1280, xp:1050000, beli:260000, color:'#f59e0b', size:40, drops:[{type:'mat',id:'Scrap Metal',chance:1}] },
  Fajita:       { name:'Fajita',           island:'green_zone',       lv:925,  hp:160000, dmg:1460, xp:1320000, beli:300000, color:'#8b5cf6', size:42, drops:[{type:'sword',id:'GravityCane',chance:0.35}] },
  DonSwan:      { name:'Don Swan',         island:'kingdom_of_rose',  lv:1000, hp:190000, dmg:1680, xp:1750000, beli:380000, color:'#ec4899', size:42, drops:[{type:'acc',id:'SwanGlasses',chance:0.35}] },
  SmokeAdmiral: { name:'Smoke Admiral',    island:'hot_and_cold',     lv:1150, hp:230000, dmg:1950, xp:2300000, beli:440000, color:'#94a3b8', size:42, drops:[{type:'sword',id:'Jitte',chance:0.35},{type:'key',id:'fireEssence',chance:0.4}] },
  CursedCaptain:{ name:'Cursed Captain',   island:'cursed_ship',      lv:1325, hp:290000, dmg:2350, xp:3100000, beli:520000, color:'#a855f7', size:45, drops:[{type:'key',id:'hellfireTorch',chance:0.5},{type:'frag',amt:1000,chance:1}] },
  AwakenedIceAdmiral:{ name:'Awakened Ice Admiral', island:'ice_castle', lv:1400, hp:340000, dmg:2650, xp:3800000, beli:600000, color:'#38bdf8', size:45, drops:[{type:'key',id:'libraryKey',chance:0.55},{type:'key',id:'hiddenKey',chance:0.55}] },
  TideKeeper:   { name:'Tide Keeper',      island:'forgotten_island', lv:1475, hp:400000, dmg:3050, xp:4800000, beli:750000, color:'#14b8a6', size:46, drops:[{type:'sword',id:'DragonTrident',chance:0.35},{type:'key',id:'waterKey',chance:0.55}] },
  Darkbeard:    { name:'Darkbeard',        island:'dark_arena',       lv:1000, hp:260000, dmg:2200, xp:3500000, beli:650000, color:'#1e1b4b', size:48, drops:[{type:'acc',id:'DarkCoat',chance:0.35},{type:'frag',amt:1500,chance:1}], summonedOnly:true },
  Order:        { name:'Order',            island:'hot_and_cold',     lv:1250, hp:280000, dmg:2250, xp:3000000, beli:500000, color:'#cbd5e1', size:44, drops:[{type:'sword',id:'Koko',chance:0.35},{type:'acc',id:'ZebraCap',chance:0.4},{type:'key',id:'coreBrain',chance:0.5},{type:'frag',amt:1000,chance:1}], summonedOnly:true },
  FactoryCore:  { name:'Factory Core',     island:'kingdom_of_rose',  lv:800,  hp:140000, dmg:0,    xp:1200000, beli:250000, color:'#22c55e', size:52, drops:[{type:'gun',id:'AcidumRifle',chance:0.3},{type:'frag',amt:500,chance:1}], summonedOnly:true },
  SeaBeast:     { name:'Sea Beast',        island:'kingdom_of_rose',  lv:1000, hp:150000,  dmg:1450, xp:1200000, beli:150000, color:'#0284c7', size:56, drops:[{type:'frag',amt:250,chance:1},{type:'key',id:'fistOfDarkness',chance:0.25}], summonedOnly:true }
};

const AWAKENED_MOVES = {
  Flame: {
    Z: { name:'Flaming Vortex [V2]', desc:'Awakened spiraling solar flame projectile.' },
    X: { name:'Prominence Burst [V2]', desc:'Awakened blinding solar explosion.' },
    C: { name:'Flaming Destroyer [V2]', desc:'Awakened fiery meteor barrage.' },
    V: { name:"Hell's Core [V2]", desc:'Awakened miniature sun detonation.' },
    F: { name:'Rocket Flight [V2]', desc:'Awakened supersonic flame jet.' }
  },
  Ice: {
    Z: { name:'Ice Spears [V2]', desc:'Awakened piercing glacial lances.' },
    X: { name:'Glacial Surge [V2]', desc:'Awakened massive ice spike eruption.' },
    C: { name:'Cold Storm [V2]', desc:'Awakened freezing blizzard vortex.' },
    V: { name:'Absolute Zero [V2]', desc:'Awakened sub-zero frost domain.' },
    F: { name:'Ice Skating [V2]', desc:'Awakened high-speed frost glide.' }
  },
  Light: {
    Z: { name:'Divine Arrow [V2]', desc:'Awakened explosive golden light spear.' },
    X: { name:'Hand of Emperor [V2]', desc:'Awakened sweeping light pillar.' },
    C: { name:'Lightspeed Destroyer [V2]', desc:'Awakened blinding teleporting blitz.' },
    V: { name:'Sky Beam Barrage [V2]', desc:'Awakened rain of sacred light beams.' },
    F: { name:'Shining Flight [V2]', desc:'Awakened controllable light flight.' }
  },
  Magma: {
    Z: { name:'Magma Shower [V2]', desc:'Awakened molten fist rain.' },
    X: { name:'Volcanic Storm [V2]', desc:'Awakened erupting lava geysers.' },
    C: { name:'Great Magma Hound [V2]', desc:'Awakened giant molten hound lunge.' },
    V: { name:'Volcanic Assault [V2]', desc:'Awakened cataclysmic magma meteors.' },
    F: { name:'Beast Ride [V2]', desc:'Awakened molten serpent dash.' }
  },
  Quake: {
    Z: { name:'Fatal Demolisher [V2]', desc:'Awakened spatial fist slam.' },
    X: { name:'Air Crusher [V2]', desc:'Awakened shattering shockwave blast.' },
    C: { name:'Spatial Shockwave [V2]', desc:'Awakened reality-cracking tremor.' },
    V: { name:'Sea Quake [V2]', desc:'Awakened twin tsunami earthquake.' }
  },
  Dark: {
    Z: { name:'Dimensional Slash [V2]', desc:'Awakened void-cutting crescent.' },
    X: { name:'Abyssal Darkness [V2]', desc:'Awakened black-hole vortex.' },
    C: { name:'Endless Hole [V2]', desc:'Awakened crushing gravity sinkhole.' },
    V: { name:'World of Darkness [V2]', desc:'Awakened total eclipse singularity.' },
    F: { name:'Ghastly Step [V2]', desc:'Awakened instant shadow blink.' }
  },
  Buddha: {
    Z: { name:'Shift [V2]', desc:'Awakened colossal Golden Buddha form.' },
    X: { name:'Heavenly Impact [V2]', desc:'Awakened divine palm shockwave.' },
    C: { name:'Retribution Dash [V2]', desc:'Awakened golden judgment charge.' },
    V: { name:'Twilight of the Gods [V2]', desc:'Awakened blinding golden nova.' },
    F: { name:'Light of Annihilation [V2]', desc:'Awakened sacred golden laser.' }
  },
  Spider: {
    Z: { name:'Thermal Laceration [V2]', desc:'Awakened white-hot string whip.' },
    X: { name:'Silk Prison [V2]', desc:'Awakened razor web cage.' },
    C: { name:'Eternal White [V2]', desc:'Awakened storm of awakened threads.' },
    V: { name:'Heavenly Punishment [V2]', desc:'Awakened orbital string barrage.' },
    F: { name:'Spider Highway [V2]', desc:'Awakened high-speed sky thread.' }
  },
  Rumble: {
    Z: { name:'Sky Judgement [V2]', desc:'Awakened lightning dragon strike.' },
    X: { name:'Thunderstorm [V2]', desc:'Awakened relentless thundercloud.' },
    C: { name:'Thunderball Destruction [V2]', desc:'Awakened colossal storm orb.' },
    V: { name:'Thunder God [V2]', desc:'Awakened 200-million-volt discharge.' },
    F: { name:'Electric Flash [V2]', desc:'Awakened triple lightning blink.' }
  },
  Sand: {
    Z: { name:'Desert Funeral [V2]', desc:'Awakened crushing sandstorm blades.' },
    X: { name:'Sand Tornado [V2]', desc:'Awakened roaring desert cyclone.' },
    C: { name:'Sand Coffin [V2]', desc:'Awakened quicksand implosion.' },
    V: { name:'Deep Sand [V2]', desc:'Awakened massive desert sinkhole.' },
    F: { name:'Tornado Flight [V2]', desc:'Awakened sandstorm flight.' }
  },
  Dough: {
    Z: { name:'Missile Jab [V2]', desc:'Awakened stretching mochi punch.' },
    X: { name:'Pastry River [V2]', desc:'Awakened spiked dough tidal wave.' },
    C: { name:'Piercing Clothesline [V2]', desc:'Awakened spinning mochi blitz.' },
    V: { name:'Dough Fist Fusillade [V2]', desc:'Awakened portal-fist barrage.' },
    F: { name:'Scorching Donut [V2]', desc:'Awakened high-speed flaming wheel.' }
  },
  Phoenix: {
    Z: { name:'Blue Bird [V2]', desc:'Awakened blue-flame phoenix dive.' },
    X: { name:'Flames of Regeneration [V2]', desc:'Awakened healing azure aura.' },
    C: { name:'Cremation Cannon [V2]', desc:'Awakened blue-fire blast.' },
    V: { name:'Swift Flight [V2]', desc:'Awakened full Phoenix transformation.' },
    F: { name:'Blazing Feather [V2]', desc:'Awakened soaring blue-flame wings.' }
  }
};

const QUESTS = [
  { id:'q_bandits',   island:'starter_pirate', name:'Bandit Troubles',       lv:1,   target:'Bandit',          req:5,  xp:450,    beli:400,    desc:'Defeat 5 Bandits on Starter Pirate Island.' },
  { id:'q_marines',   island:'starter_marine', name:'Marine Drills',         lv:1,   target:'MarineTrainee',   req:5,  xp:500,    beli:450,    desc:'Defeat 5 Marine Trainees on Starter Marine Island.' },
  { id:'q_monkeys',   island:'jungle',         name:'Monkey Business',       lv:15,  target:'Monkey',          req:6,  xp:1400,   beli:1000,   desc:'Defeat 6 Monkeys in the Jungle.' },
  { id:'q_gorillas',  island:'jungle',         name:'Gorilla Rampage',       lv:20,  target:'Gorilla',         req:6,  xp:2200,   beli:1500,   desc:'Defeat 6 Gorillas in the Jungle.' },
  { id:'q_king',      island:'jungle',         name:'Crown the King',        lv:25,  target:'GorillaKing',     req:1,  xp:4200,   beli:3500,   desc:'Defeat The Gorilla King!', isBoss:true },
  { id:'q_pirates',   island:'pirate_village', name:'Pirate Hunt',           lv:30,  target:'Pirate',          req:7,  xp:4800,   beli:3200,   desc:'Defeat 7 Pirates in Pirate Village.' },
  { id:'q_brutes',    island:'pirate_village', name:'Heavy Brutes',          lv:40,  target:'Brute',           req:7,  xp:7000,   beli:4500,   desc:'Defeat 7 Brutes in Pirate Village.' },
  { id:'q_bobby',     island:'pirate_village', name:'Clown Showdown',        lv:55,  target:'Bobby',           req:1,  xp:12000,  beli:8500,   desc:'Defeat Bobby the Clown!', isBoss:true },
  { id:'q_dbandits',  island:'desert',         name:'Desert Raiders',        lv:60,  target:'DesertBandit',    req:8,  xp:13000,  beli:6800,   desc:'Defeat 8 Desert Bandits.' },
  { id:'q_dofficers', island:'desert',         name:'Desert Officers',       lv:75,  target:'DesertOfficer',   req:8,  xp:18000,  beli:8800,   desc:'Defeat 8 Desert Officers.' },
  { id:'q_snowb',     island:'frozen',         name:'Frostbite Bandits',     lv:90,  target:'SnowBandit',      req:8,  xp:24000,  beli:11000,  desc:'Defeat 8 Snow Bandits in Frozen Village.' },
  { id:'q_snowman',   island:'frozen',         name:'Living Snowmen',        lv:100, target:'Snowman',         req:8,  xp:29000,  beli:13000,  desc:'Defeat 8 Snowmen.' },
  { id:'q_yeti',      island:'frozen',         name:'Abominable Yeti',       lv:105, target:'Yeti',            req:1,  xp:42000,  beli:20000,  desc:'Defeat the Yeti!', isBoss:true },
  { id:'q_cpo',       island:'marine_fortress',name:'Fortress Garrison',     lv:120, target:'ChiefPetty',      req:8,  xp:42000,  beli:17000,  desc:'Defeat 8 Chief Petty Officers.' },
  { id:'q_vice',      island:'marine_fortress',name:'Vice Admiral Trial',    lv:130, target:'ViceAdmiral',     req:1,  xp:68000,  beli:28000,  desc:'Defeat the Vice Admiral!', isBoss:true },
  { id:'q_skyb',      island:'skylands',       name:'Sky Raiders',           lv:150, target:'SkyBandit',       req:8,  xp:62000,  beli:23000,  desc:'Defeat 8 Sky Bandits.' },
  { id:'q_darkm',     island:'skylands',       name:'Dark Masters',          lv:175, target:'DarkMaster',      req:8,  xp:82000,  beli:28000,  desc:'Defeat 8 Dark Masters.' },
  { id:'q_pris',      island:'prison',         name:'Prison Riot',           lv:190, target:'Prisoner',        req:8,  xp:98000,  beli:33000,  desc:'Defeat 8 Prisoners.' },
  { id:'q_dpris',     island:'prison',         name:'Dangerous Inmates',     lv:210, target:'DangerPrisoner',  req:8,  xp:118000, beli:38000,  desc:'Defeat 8 Dangerous Prisoners.' },
  { id:'q_warden',    island:'prison',         name:'The Warden',            lv:220, target:'Warden',          req:1,  xp:145000, beli:45000,  desc:'Defeat Warden!', isBoss:true },
  { id:'q_cwarden',   island:'prison',         name:'Chief Warden',          lv:230, target:'ChiefWarden',     req:1,  xp:175000, beli:55000,  desc:'Defeat Chief Warden!', isBoss:true },
  { id:'q_swan',      island:'prison',         name:'Feathered Menace',      lv:240, target:'Swan',            req:1,  xp:210000, beli:68000,  desc:'Defeat Swan!', isBoss:true },
  { id:'q_toga',      island:'colosseum',      name:'Toga Warriors',         lv:225, target:'TogaWarrior',     req:7,  xp:160000, beli:46000,  desc:'Defeat 7 Toga Warriors.' },
  { id:'q_glad',      island:'colosseum',      name:'Gladiators',            lv:275, target:'Gladiator',       req:8,  xp:220000, beli:58000,  desc:'Defeat 8 Gladiators.' },
  { id:'q_msol',      island:'magma',          name:'Magma Garrison',        lv:300, target:'MilitarySoldier', req:8,  xp:260000, beli:68000,  desc:'Defeat 8 Military Soldiers.' },
  { id:'q_mspy',      island:'magma',          name:'Volcanic Spies',        lv:325, target:'MilitarySpy',     req:8,  xp:310000, beli:78000,  desc:'Defeat 8 Military Spies.' },
  { id:'q_magma',     island:'magma',          name:'Magma Admiral',         lv:350, target:'MagmaAdmiral',    req:1,  xp:440000, beli:110000, desc:'Defeat Magma Admiral!', isBoss:true },
  { id:'q_fish',      island:'underwater',     name:'Fishman Warriors',      lv:375, target:'Fishman',         req:8,  xp:410000, beli:95000,  desc:'Defeat 8 Fishman Warriors.' },
  { id:'q_fishw',     island:'underwater',     name:'Fishman Commandos',     lv:400, target:'FishmanWarrior',  req:8,  xp:490000, beli:110000, desc:'Defeat 8 Fishman Commandos.' },
  { id:'q_flord',     island:'underwater',     name:'Lord of the Depths',    lv:425, target:'FishmanLord',     req:1,  xp:680000, beli:155000, desc:'Defeat Fishman Lord!', isBoss:true },
  { id:'q_guard',     island:'upper_skylands', name:"God's Guards",          lv:450, target:'GodsGuard',       req:8,  xp:620000, beli:135000, desc:"Defeat 8 God's Guards." },
  { id:'q_shanda',    island:'upper_skylands', name:'Shanda Warriors',       lv:475, target:'Shanda',          req:8,  xp:740000, beli:155000, desc:'Defeat 8 Shandas.' },
  { id:'q_wysper',    island:'upper_skylands', name:'Warrior Wysper',        lv:500, target:'Wysper',          req:1,  xp:980000, beli:210000, desc:'Defeat Wysper!', isBoss:true },
  { id:'q_royal',     island:'upper_skylands', name:'Royal Guard',           lv:525, target:'RoyalSquad',      req:8,  xp:920000, beli:185000, desc:'Defeat 8 Royal Squad members.' },
  { id:'q_rsold',     island:'upper_skylands', name:'Royal Soldiers',        lv:550, target:'RoyalSoldier',    req:8,  xp:1100000,beli:210000, desc:'Defeat 8 Royal Soldiers.' },
  { id:'q_enel',      island:'upper_skylands', name:'Thunder God Wrath',     lv:575, target:'ThunderGod',      req:1,  xp:1650000,beli:300000, desc:'Defeat the Thunder God!', isBoss:true },
  { id:'q_galley',    island:'fountain',       name:'Galley Pirates',        lv:625, target:'GalleyPirate',    req:8,  xp:1600000,beli:280000, desc:'Defeat 8 Galley Pirates.' },
  { id:'q_gcap',      island:'fountain',       name:'Galley Captains',       lv:650, target:'GalleyCaptain',   req:8,  xp:1950000,beli:330000, desc:'Defeat 8 Galley Captains.' },
  { id:'q_cyborg',    island:'fountain',       name:'Final Trial: Cyborg',   lv:675, target:'Cyborg',          req:1,  xp:3200000,beli:500000, desc:'Defeat Cyborg to conquer the First Sea!', isBoss:true, isFinal:true },
  // Second Sea Quests (Lv 700 - 1500)
  { id:'q_raider',    sea:2, island:'kingdom_of_rose', name:'Area 1: Raiders',       lv:700,  target:'Raider',          req:8, xp:2600000,  beli:360000, desc:'Defeat 8 Raiders in Kingdom of Rose.' },
  { id:'q_merc',      sea:2, island:'kingdom_of_rose', name:'Area 1: Mercenaries',   lv:725,  target:'Mercenary',       req:8, xp:3000000,  beli:400000, desc:'Defeat 8 Mercenaries in Kingdom of Rose.' },
  { id:'q_diamond',   sea:2, island:'kingdom_of_rose', name:'Boss: Diamond',         lv:750,  target:'Diamond',         req:1, xp:4800000,  beli:620000, desc:'Defeat Diamond!', isBoss:true },
  { id:'q_swanp',     sea:2, island:'kingdom_of_rose', name:'Area 2: Swan Pirates',  lv:775,  target:'SwanPirate',      req:8, xp:3700000,  beli:460000, desc:'Defeat 8 Swan Pirates.' },
  { id:'q_factory',   sea:2, island:'kingdom_of_rose', name:'Area 2: Factory Staff', lv:800,  target:'FactoryStaff',    req:8, xp:4300000,  beli:520000, desc:'Defeat 8 Factory Staff.' },
  { id:'q_jeremy',    sea:2, island:'kingdom_of_rose', name:'Boss: Jeremy',          lv:850,  target:'Jeremy',          req:1, xp:6800000,  beli:800000, desc:'Defeat Jeremy!', isBoss:true },
  { id:'q_mlt',       sea:2, island:'green_zone',      name:'Marine Lieutenants',    lv:875,  target:'MarineLieutenant',req:8, xp:5400000,  beli:600000, desc:'Defeat 8 Marine Lieutenants in Green Zone.' },
  { id:'q_mcap',      sea:2, island:'green_zone',      name:'Marine Captains',       lv:900,  target:'MarineCaptain',   req:8, xp:6100000,  beli:650000, desc:'Defeat 8 Marine Captains.' },
  { id:'q_fajita',    sea:2, island:'green_zone',      name:'Boss: Fajita',          lv:925,  target:'Fajita',          req:1, xp:9200000,  beli:980000, desc:'Defeat Admiral Fajita!', isBoss:true },
  { id:'q_zombie',    sea:2, island:'graveyard',       name:'Graveyard Zombies',     lv:950,  target:'Zombie',          req:8, xp:7200000,  beli:740000, desc:'Defeat 8 Zombies in the Graveyard.' },
  { id:'q_vampire',   sea:2, island:'graveyard',       name:'Night Vampires',        lv:975,  target:'Vampire',         req:8, xp:8100000,  beli:810000, desc:'Defeat 8 Vampires.' },
  { id:'q_donswan',   sea:2, island:'kingdom_of_rose', name:'Boss: Don Swan',        lv:1000, target:'DonSwan',         req:1, xp:12500000, beli:1250000,desc:'Defeat Don Swan at the Mansion!', isBoss:true },
  { id:'q_snowt',     sea:2, island:'snow_mountain',   name:'Snow Troopers',         lv:1000, target:'SnowTrooper',     req:8, xp:9200000,  beli:890000, desc:'Defeat 8 Snow Troopers.' },
  { id:'q_winterw',   sea:2, island:'snow_mountain',   name:'Winter Warriors',       lv:1050, target:'WinterWarrior',   req:8, xp:10500000, beli:980000, desc:'Defeat 8 Winter Warriors.' },
  { id:'q_labsub',    sea:2, island:'hot_and_cold',    name:'Lab Subordinates',      lv:1100, target:'LabSubordinate',  req:8, xp:12000000, beli:1080000,desc:'Defeat 8 Lab Subordinates at Hot & Cold.' },
  { id:'q_horned',    sea:2, island:'hot_and_cold',    name:'Horned Warriors',       lv:1125, target:'HornedWarrior',   req:8, xp:13400000, beli:1160000,desc:'Defeat 8 Horned Warriors.' },
  { id:'q_smoke',     sea:2, island:'hot_and_cold',    name:'Boss: Smoke Admiral',   lv:1150, target:'SmokeAdmiral',    req:1, xp:18500000, beli:1600000,desc:'Defeat Smoke Admiral!', isBoss:true },
  { id:'q_magman',    sea:2, island:'hot_and_cold',    name:'Magma Ninjas',          lv:1175, target:'MagmaNinja',      req:8, xp:15200000, beli:1260000,desc:'Defeat 8 Magma Ninjas.' },
  { id:'q_lavap',     sea:2, island:'hot_and_cold',    name:'Lava Pirates',          lv:1200, target:'LavaPirate',      req:8, xp:16800000, beli:1360000,desc:'Defeat 8 Lava Pirates.' },
  { id:'q_sdeck',     sea:2, island:'cursed_ship',     name:'Ship Deckhands',        lv:1250, target:'ShipDeckhand',    req:8, xp:19000000, beli:1480000,desc:'Defeat 8 Ship Deckhands on Cursed Ship.' },
  { id:'q_seng',      sea:2, island:'cursed_ship',     name:'Ship Engineers',        lv:1275, target:'ShipEngineer',    req:8, xp:21000000, beli:1580000,desc:'Defeat 8 Ship Engineers.' },
  { id:'q_sstew',     sea:2, island:'cursed_ship',     name:'Ship Stewards',         lv:1300, target:'ShipSteward',     req:8, xp:23200000, beli:1680000,desc:'Defeat 8 Ship Stewards.' },
  { id:'q_sofficer',  sea:2, island:'cursed_ship',     name:'Ship Officers',         lv:1325, target:'ShipOfficer',     req:8, xp:25500000, beli:1800000,desc:'Defeat 8 Ship Officers.' },
  { id:'q_ccap',      sea:2, island:'cursed_ship',     name:'Boss: Cursed Captain',  lv:1325, target:'CursedCaptain',   req:1, xp:34000000, beli:2400000,desc:'Defeat the Cursed Captain!', isBoss:true },
  { id:'q_arctic',    sea:2, island:'ice_castle',      name:'Arctic Warriors',       lv:1350, target:'ArcticWarrior',   req:8, xp:28500000, beli:1950000,desc:'Defeat 8 Arctic Warriors at Ice Castle.' },
  { id:'q_slurker',   sea:2, island:'ice_castle',      name:'Snow Lurkers',          lv:1375, target:'SnowLurker',      req:8, xp:31500000, beli:2100000,desc:'Defeat 8 Snow Lurkers.' },
  { id:'q_iceadm',    sea:2, island:'ice_castle',      name:'Awakened Ice Admiral',  lv:1400, target:'AwakenedIceAdmiral',req:1,xp:45000000, beli:2900000,desc:'Defeat the Awakened Ice Admiral!', isBoss:true },
  { id:'q_seasol',    sea:2, island:'forgotten_island',name:'Sea Soldiers',          lv:1425, target:'SeaSoldier',      req:8, xp:36000000, beli:2300000,desc:'Defeat 8 Sea Soldiers on Forgotten Island.' },
  { id:'q_wfight',    sea:2, island:'forgotten_island',name:'Water Fighters',        lv:1450, target:'WaterFighter',    req:8, xp:41000000, beli:2550000,desc:'Defeat 8 Water Fighters.' },
  { id:'q_tide',      sea:2, island:'forgotten_island',name:'Boss: Tide Keeper',     lv:1475, target:'TideKeeper',      req:1, xp:60000000, beli:3600000,desc:'Defeat the Tide Keeper!', isBoss:true, isFinal:true }
];

