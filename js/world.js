'use strict';
/* ===================== WORLD GEOMETRY, COLLIDABLE HOUSES & DESTRUCTIBLE TREES ===================== */
const npcs = [];
const chests = [];
const enemies = [];
const projectiles = [];
const aoeZones = [];
const slashVFX = [];
const particles = [];
const floatingTexts = [];
const buildings = [];     // Solid AABB houses & fortresses
const destructibles = []; // Solid, destructible trees, crates & boulders
const roads = [];         // Visual stone pathways
const rivers = [], bridges = [], worldProps = [], worldFruits = [], secretZones = [], puzzleNodes = [];
let _fruitSpawnTimer = 90;
function spawnWorldFruit(announce = true) {
  if (worldFruits.length >= 3) return;
  const isl = ISLANDS[Math.floor(Math.random() * ISLANDS.length)];
  const trees = destructibles.filter(d => d.kind === 'tree' && Math.hypot(d.x - isl.x, d.y - isl.y) < isl.r);
  const spot = trees.length ? trees[Math.floor(Math.random() * trees.length)] : { x: isl.x + (Math.random()-0.5)*isl.r*0.9, y: isl.y + (Math.random()-0.5)*isl.r*0.9 };
  const keys = Object.keys(FRUITS);
  const roll = Math.random();
  const wantRar = roll < 0.02 ? 'Mythical' : roll < 0.10 ? 'Legendary' : roll < 0.30 ? 'Rare' : roll < 0.62 ? 'Uncommon' : 'Common';
  const pool = keys.filter(k => FRUITS[k].rarity === wantRar);
  const fKey = (pool.length ? pool : keys)[Math.floor(Math.random() * (pool.length || keys.length))];
  worldFruits.push({ id: 'wf_' + Date.now() + '_' + Math.random(), fruitKey: fKey, x: spot.x + 22, y: spot.y + 18, islName: isl.name });
  if (announce && typeof UIManager !== 'undefined' && state && !state.tutorialPhase) {
    UIManager.toast(`🍎 A Physical Blox Fruit spawned under a tree on ${isl.name}!`);
  }
}

function buildWorld() {
  npcs.length = 0; chests.length = 0; enemies.length = 0;
  buildings.length = 0; destructibles.length = 0; roads.length = 0; rivers.length = 0; bridges.length = 0; worldProps.length = 0; worldFruits.length = 0; secretZones.length = 0; puzzleNodes.length = 0;
  if (typeof state !== 'undefined' && state && state.currentSea === 2) {
    return buildSea2World();
  }

  const addNPC = (islandId, dx, dy, name, role, color, data = {}) => {
    const isl = ALL_ISLANDS.find(i => i.id === islandId);
    npcs.push({ id: `${islandId}_${role}_${name}`, islandId, x: isl.x + dx, y: isl.y + dy, name, role, color, data });
  };

  // Tutorial Island NPCs & Objects
  addNPC('tutorial_cove', -180, -80, 'Master Instructor', 'tutorial_guide', '#fde047');
  addNPC('tutorial_cove', 240, 260, 'First Sea Ferry', 'tutorial_depart', '#38bdf8');
  buildings.push({ x: TUTORIAL_ISLAND.x - 280, y: TUTORIAL_ISLAND.y - 280, w: 150, h: 110, roof:'#991b1b', wall:'#e2e8f0', label:'Dojo' });
  roads.push({ x1: TUTORIAL_ISLAND.x - 200, y1: TUTORIAL_ISLAND.y - 120, x2: TUTORIAL_ISLAND.x + 240, y2: TUTORIAL_ISLAND.y + 260, w: 42 });
  // Training Dummy
  enemies.push({
    id:'tut_dummy', isBoss:false, typeKey:'Dummy', islandId:'tutorial_cove',
    name:'Training Dummy', lv:1, maxHp:60, hp:60, dmg:0, xp:100, beli:150,
    color:'#d97706', spd:0, size:20, homeX: TUTORIAL_ISLAND.x + 150, homeY: TUTORIAL_ISLAND.y - 90,
    x: TUTORIAL_ISLAND.x + 150, y: TUTORIAL_ISLAND.y - 90, vx:0, vy:0, atkCd:0, telegraph:null, respawn:0, aggro:false, hitFlash:0
  });
  // Destructible trees/crates on Tutorial Island
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    destructibles.push({
      id:`tut_d_${i}`, x: TUTORIAL_ISLAND.x + Math.cos(ang)*420, y: TUTORIAL_ISLAND.y + Math.sin(ang)*420,
      r: 22, hp: 45, maxHp: 45, respawn: 0, kind: i%2===0?'tree':'crate', theme:'beach', hitFlash: 0
    });
  }

  // First Sea Islands NPCs (generous spacing)
  addNPC('starter_pirate', -280, -140, 'Bandit Quest Giver', 'quest', '#f59e0b');
  addNPC('starter_pirate', 210, 680, 'Boat Dealer', 'boat', '#38bdf8');
  addNPC('starter_pirate', 310, -240, 'Sword Dealer', 'sword', '#94a3b8', { swords:['Katana'] });
  addNPC('starter_pirate', -380, 260, 'Blox Fruit Dealer', 'fruit_dealer', '#a855f7');

  addNPC('starter_marine', -260, -160, 'Marine Leader', 'quest', '#3b82f6');
  addNPC('starter_marine', 200, 650, 'Boat Dealer', 'boat', '#38bdf8');
  addNPC('starter_marine', 320, -210, 'Blox Fruit Dealer', 'fruit_dealer', '#a855f7');
  addNPC('starter_marine', -340, 220, 'Sword Dealer', 'sword', '#94a3b8', { swords:['Katana'] });

  addNPC('middle_town', -220, -140, 'Blox Fruit Dealer', 'fruit_dealer', '#a855f7');
  addNPC('middle_town', -154, -229, 'Sword Dealer', 'sword', '#94a3b8', { swords:['Katana'] });
  addNPC('starter_pirate', 240, -240, 'Gunsmith', 'gun', '#64748b', { guns:['Slingshot'] });
  addNPC('starter_marine', -410, 220, 'Gunsmith', 'gun', '#64748b', { guns:['Slingshot'] });
  addNPC('middle_town', -224, -229, 'Gunsmith', 'gun', '#64748b', { guns:['Flintlock','Musket'] });
  addNPC('middle_town', 240, -180, 'Barista Cousin (Aura)', 'aura_shop', '#ec4899');
  addNPC('pirate_village', 367, 95, 'Gunsmith', 'gun', '#64748b', { guns:['Flintlock','Blunderbuss'] });
  addNPC('marine_fortress', -290, -160, 'Naval Gunsmith', 'gun', '#64748b', { guns:['MarineRifle','Musket'] });
  addNPC('middle_town', 110, 180, 'Blacksmith', 'blacksmith', '#f59e0b');
  addNPC('middle_town', -1276, 0, 'Luxury Boat Dealer', 'boat', '#38bdf8');
  addNPC('middle_town', 420, 260, 'Experienced Captain', 'sea_travel', '#38bdf8');

  addNPC('jungle', -720, 60, 'Adventurer', 'quest', '#22c55e');
  addNPC('jungle', 340, -180, 'Zioles (Gacha)', 'gacha', '#f43f5e');
  addNPC('jungle', 220, 740, 'Jungle Boat Dealer', 'boat', '#38bdf8');


  addNPC('pirate_village', -855, 95, 'Pirate Hunter', 'quest', '#f59e0b');
  addNPC('pirate_village', 437, 95, 'Sword Dealer', 'sword', '#94a3b8', { swords:['DualKatana','IronMace'] });
  addNPC('pirate_village', 437, 760, 'Blacksmith', 'blacksmith', '#f59e0b');
  addNPC('pirate_village', -399, 190, 'Dark Step Teacher', 'style', '#f97316', { style:'DarkStep' });
  addNPC('pirate_village', 285, 1444, 'Harbor Master', 'boat', '#38bdf8');

  addNPC('desert', -350, -200, 'Desert Adventurer', 'quest', '#eab308');
  addNPC('desert', 380, 180, 'Plokster (Stat Reset)', 'stat_reset', '#ec4899');

  addNPC('frozen', -340, -160, 'Snow Villager', 'quest', '#38bdf8');

  addNPC('frozen', -440, 310, 'Sword Dealer', 'sword', '#94a3b8', { swords:['TripleKatana','Pipe'] });

  addNPC('marine_fortress', -360, -220, 'Fortress Quest', 'quest', '#3b82f6');
  addNPC('marine_fortress', 240, 800, 'Naval Dockmaster', 'boat', '#38bdf8');

  addNPC('skylands', -350, -190, 'Sky Explorer', 'quest', '#a5f3fc');
  addNPC('skylands', 370, -260, 'Sword Dealer', 'sword', '#94a3b8', { swords:['DualHeaded'] });
  addNPC('skylands', -460, 340, 'Mad Scientist', 'style', '#38bdf8', { style:'Electric' });

  addNPC('prison', -380, -220, 'Jailer Quest', 'quest', '#fb923c');
  addNPC('prison', 250, 840, 'Prison Boat Dealer', 'boat', '#38bdf8');

  addNPC('colosseum', -340, -240, 'Arena Master', 'quest', '#f59e0b');


  addNPC('prison', 720, -80, 'Megalo Guard', 'accessory', '#334155', { accs:['MegalosCoat'] });
  addNPC('middle_town', -616, 154, 'Bounty Hunter', 'accessory', '#b45309', { accs:['UsoapsHat'] });
  addNPC('starter_marine', 460, 260, 'Naval Recruiter', 'accessory', '#f8fafc', { accs:['MarineCap'] });

  addNPC('magma', 86, 602, 'The Mayor', 'quest', '#ef4444');


  addNPC('underwater', -360, -200, 'King Neptune', 'quest', '#22d3ee');
  addNPC('underwater', 380, -240, 'Water Kung Fu Master', 'style', '#0ea5e9', { style:'WaterKungFu' });
  addNPC('underwater', -440, 360, 'Blox Fruit Dealer', 'fruit_dealer', '#a855f7');

  addNPC('upper_skylands', -390, -220, 'Sky Guardian', 'quest', '#fde047');
  addNPC('upper_skylands', 430, -310, 'Instinct Trainer', 'obs_haki', '#facc15');
  addNPC('upper_skylands', -480, 360, 'Master Sword Dealer', 'sword', '#fde047', { swords:['Bisento'] });
  addNPC('upper_skylands', 480, 380, 'Accessory Merchant', 'accessory', '#38bdf8', { accs:['TomoeRing'] });

  addNPC('fountain', -1100, -200, 'Fountain Mayor', 'quest', '#38bdf8');
  addNPC('fountain', -1100, 230, 'Zioles (Gacha)', 'gacha', '#f43f5e');
  addNPC('fountain', 260, 1740, 'Grand Dockyard', 'boat', '#38bdf8');
  addNPC('fountain', -300, 1000, 'Boss Rush Master', 'boss_rush', '#facc15');

  // Per-Island Accurate Town & Landmark Layouts (matching First Sea screenshots)
  const ISLAND_BUILDINGS = {
    starter_pirate: [
      [-780,-80,110,110,'Windmill','#d9606e','#f3e3c0','windmill'],
      [420,-640,110,110,'Windmill','#d9606e','#f3e3c0','windmill'],
      [860,-130,110,110,'Windmill','#d9606e','#f3e3c0','windmill'],
      [-60,430,230,100,'Partys Bar','#a8332b','#f3e3c0'],
      [-720,-560,140,96,'','#a8332b','#f3e3c0'],
      [-390,-760,130,92,'','#a8332b','#f3e3c0'],
      [-80,-820,200,100,'Hall','#a8332b','#f3e3c0'],
      [230,-800,110,88,'','#a8332b','#f3e3c0']
    ],
    starter_marine: [
      [-420, -640, 140, 140, 'West Tower', '#7f1d1d', '#f8fafc', 'tower'],
      [-85, -720, 170, 170, 'Marine HQ', '#7f1d1d', '#f8fafc', 'tower'],
      [280, -640, 140, 140, 'East Tower', '#7f1d1d', '#f8fafc', 'tower'],
      [-480, -40, 150, 104, 'Barracks', '#1d4ed8', '#e2e8f0'],
      [-230, -40, 140, 100, 'Armory', '#ea580c', '#e2e8f0'],
      [140, -150, 92, 120, 'Clock', '#1e3a8a', '#f8fafc'],
      [320, -40, 150, 104, 'Quarters', '#1d4ed8', '#e2e8f0'],
      [-420, 260, 148, 100, 'Gatehouse', '#475569', '#e2e8f0']
    ],
    pirate_village: [
      [-236,-300,380,220,'Grand Hall','#7d2f4a','#f3e3c0'],
      [673,168,120,120,'Clock Tower','#2f6b4f','#f3e3c0','clock'],
      [-1111,-182,170,120,'','#a8332b','#f3e3c0'],
      [-826,-204,170,120,'','#a8332b','#f3e3c0'],
      [-1168,263,170,120,'','#a8332b','#f3e3c0'],
      [-663,388,170,120,'','#a8332b','#f3e3c0'],
      [569,-288,170,120,'','#a8332b','#f3e3c0'],
      [907,-288,170,120,'','#a8332b','#f3e3c0'],
      [1256,153,170,120,'','#a8332b','#f3e3c0'],
      [1112,366,170,120,'','#a8332b','#f3e3c0'],
      [-521,-176,160,125,'','#2f6b4f','#f3e3c0'],
      [197,-206,160,125,'','#2f6b4f','#f3e3c0'],
      [-924,432,160,125,'','#2f6b4f','#f3e3c0'],
      [-661,717,160,125,'','#2f6b4f','#f3e3c0'],
      [-327,440,160,125,'','#2f6b4f','#f3e3c0'],
      [87,413,160,125,'','#2f6b4f','#f3e3c0'],
      [1223,-115,160,125,'','#2f6b4f','#f3e3c0'],
      [1250,679,160,125,'','#2f6b4f','#f3e3c0'],
      [-1098,873,160,125,'','#2f6b4f','#f3e3c0'],
      [-722,1873,130,130,'Lookout','#2f6b4f','#a7adba','lookout']
    ],
    middle_town: [
      [-963,-581,210,150,'','#8a2f5a','#e9e1cc'],
      [-664,-669,210,150,'','#9a7a55','#e9e1cc'],
      [-334,-660,210,150,'','#5a6590','#e9e1cc'],
      [313,-757,210,150,'','#1f6f6a','#e9e1cc'],
      [634,-493,210,150,'','#8a2f5a','#e9e1cc'],
      [674,-185,210,150,'','#8a4a44','#e9e1cc'],
      [669,189,210,150,'','#2563b8','#e9e1cc'],
      [357,431,210,150,'','#9a7a55','#e9e1cc'],
      [75,431,210,150,'','#8a2f5a','#e9e1cc'],
      [-369,356,210,150,'','#2563b8','#e9e1cc'],
      [-756,352,210,150,'','#1f6f6a','#e9e1cc'],
      [90,-661,110,90,'','#2f7d6d','#e9e1cc'],
      [-992,153,110,90,'','#a8553a','#e9e1cc'],
      [64,-198,400,220,'Town Hall','#1f6b55','#e9e1cc']
    ],
    jungle: [
      [-680, -560, 140, 120, 'Saber Temple', '#475569', '#94a3b8']
    ],
    desert: [
      [130,-630,170,120,'','#a4553a','#e9dcc0'],
      [455,-808,130,96,'','#a4553a','#e9dcc0'],
      [695,-708,130,96,'','#a4553a','#e9dcc0'],
      [975,-548,130,96,'','#a4553a','#e9dcc0'],
      [1140,-275,120,90,'','#a4553a','#e9dcc0'],
      [1015,-38,130,96,'','#a4553a','#e9dcc0'],
      [895,252,130,96,'','#a4553a','#e9dcc0'],
      [555,205,130,90,'','#a4553a','#e9dcc0'],
      [40,-295,120,90,'','#a4553a','#e9dcc0'],
      [525,582,150,96,'','#a4553a','#e9dcc0'],
      [-495,-108,130,96,'','#a4553a','#e9dcc0']
    ],
    frozen: [
      [380,-1100,124,92,'Cabin','#6b3a1f','#8a5a38'],
      [620,-1040,124,92,'Cabin','#6b3a1f','#8a5a38'],
      [440,-860,124,92,'Cabin','#6b3a1f','#8a5a38'],
      [720,-830,124,92,'Shop','#6b3a1f','#8a5a38'],
      [900,-980,124,92,'','#6b3a1f','#8a5a38']
    ],
    marine_fortress: [
      [-1340,-1087,150,150,'NW Tower','#1d4ed8','#e8eef8','tower'],
      [1236,-1087,150,150,'NE Tower','#1d4ed8','#e8eef8','tower'],
      [-1570,891,150,150,'SW Tower','#1d4ed8','#e8eef8','tower'],
      [1512,891,150,150,'SE Tower','#1d4ed8','#e8eef8','tower'],
      [-1215,-46,130,92,'','#1f8f7a','#e8eef8'],
      [1223,-46,130,92,'','#8a4f8f','#e8eef8'],
      [602,-345,130,92,'','#8a4f8f','#e8eef8'],
      [441,230,130,92,'','#8a4f8f','#e8eef8'],
      [-410,920,130,92,'','#1f8f7a','#e8eef8'],
      [326,874,130,92,'','#1f8f7a','#e8eef8']
    ],
    skylands: [
      [-480, -320, 140, 100, 'Sky House', '#0284c7', '#f8fafc'],
      [360, -280, 140, 100, 'Shrine', '#0284c7', '#f8fafc']
    ],
    upper_skylands: [
      [260, -420, 260, 140, 'Gods Shrine', '#ca8a04', '#fef3c7'],
      [-520, -340, 150, 105, 'Outpost', '#ca8a04', '#f8fafc']
    ],
    prison: [
      [-700,-1250,150,150,'','#2b52a8','#c3cde0','tower'],
      [525,-1275,150,150,'','#2b52a8','#c3cde0','tower'],
      [-1250,-725,150,150,'','#2b52a8','#c3cde0','tower'],
      [1085,-750,150,150,'','#2b52a8','#c3cde0','tower'],
      [-1840,-135,150,150,'','#2b52a8','#c3cde0','tower'],
      [1690,-160,150,150,'','#2b52a8','#c3cde0','tower'],
      [-1290,500,150,150,'','#2b52a8','#c3cde0','tower'],
      [1150,475,150,150,'','#2b52a8','#c3cde0','tower'],
      [-715,1085,150,150,'','#2b52a8','#c3cde0','tower'],
      [575,1075,150,150,'','#2b52a8','#c3cde0','tower'],
      [-325,1625,150,150,'','#2b52a8','#c3cde0','tower'],
      [190,1625,150,150,'','#2b52a8','#c3cde0','tower']
    ],
    colosseum: [
      [480,260,145,100,'Armory','#a16207','#fef3c7'],
      [-640,280,145,100,'Gladiator Hall','#a16207','#fef3c7']
    ],
    magma: [
      [-237,447,130,94,'','#a8332b','#d8cbb8'],
      [55,319,130,94,'','#1f6f6a','#d8cbb8'],
      [387,168,130,94,'','#2563eb','#d8cbb8'],
      [193,705,130,94,'','#a8332b','#d8cbb8'],
      [-108,856,130,94,'','#2563eb','#d8cbb8'],
      [709,705,130,94,'','#2563eb','#d8cbb8'],
      [752,319,130,94,'','#1f6f6a','#d8cbb8'],
      [1075,-47,130,94,'','#a8332b','#d8cbb8'],
      [623,-197,130,94,'','#a8332b','#d8cbb8'],
      [322,-111,130,94,'','#d97706','#d8cbb8'],
      [924,447,130,94,'','#d97706','#d8cbb8'],
      [171,985,130,94,'','#d97706','#d8cbb8'],
      [1117,-929,130,94,'','#a8332b','#d8cbb8'],
      [1419,-585,130,94,'','#d97706','#d8cbb8']
    ],
    underwater: [
      [-1125,-755,150,110,'','#c2603c','#cfe8ee'],
      [-1265,-430,150,110,'','#a8456a','#cfe8ee'],
      [-950,220,150,110,'','#c2603c','#cfe8ee'],
      [925,220,150,110,'','#a8456a','#cfe8ee'],
      [1500,-305,150,110,'','#c2603c','#cfe8ee'],
      [1075,-755,150,110,'','#7c4dd6','#cfe8ee']
    ],
    fountain: (() => {
      const out = [], cols = ['#b91c1c', '#1d4ed8', '#0f766e', '#ca8a04', '#7c3aed']; let n = 0;
      const add = (r, deg, w, h) => { const a = deg * Math.PI / 180; out.push([Math.round(Math.cos(a) * r - w / 2), Math.round(Math.sin(a) * r - h / 2), w, h, '', cols[n++ % cols.length], '#f8fafc']); };
      [45, 135, 225, 315].forEach(k => { [-13, 0, 13].forEach(d => add(1090, k + d, 118, 88)); [-8, 0, 8].forEach(d => add(1700, k + d, 124, 92)); });
      for (let k = 0; k < 8; k++) add(500, 22.5 + k * 45, 96, 72);
      return out;
    })()
  };

  ISLANDS.forEach((isl, idx) => {
    npcs.push({ id: `${isl.id}_spawn_npc`, islandId: isl.id, x: isl.x + (isl.id === 'fountain' ? 90 : 70), y: isl.y + (isl.id === 'fountain' ? 1000 : 135), name: 'Set Home Point', role: 'set_spawn', color: '#22c55e', data: { islName: isl.name } });

    if (isl.id === 'magma') {
      // Forked grey stone road
      roads.push({ x1: isl.x - 160, y1: isl.y + 420, x2: isl.x + 280, y2: isl.y + 220, w: 54 });
      roads.push({ x1: isl.x + 280, y1: isl.y + 220, x2: isl.x + 320, y2: isl.y - 260, w: 54 });
      roads.push({ x1: isl.x + 280, y1: isl.y + 220, x2: isl.x + 220, y2: isl.y + 620, w: 54 });
    } else if (isl.id === 'desert') {
      roads.push({ x1: isl.x + 220, y1: isl.y + isl.r * 0.85, x2: isl.x + 480, y2: isl.y - 40, w: 52 });
      roads.push({ x1: isl.x - 420, y1: isl.y + 340, x2: isl.x + 280, y2: isl.y + 440, w: 46 });
      bridges.push({ islId: 'desert', x: isl.x - 1600, y: isl.y + 40, w: 260, h: 110, stone: true });
    } else if (isl.id === 'jungle') {
      roads.push({ x1: isl.x - 80, y1: isl.y + 320, x2: isl.x + 100, y2: isl.y + isl.r * 0.82, w: 56 });
      bridges.push({ islId: 'jungle', x: isl.x + 1060, y: isl.y - 840, w: 260, h: 96, stone: false });
      bridges.push({ islId: 'jungle', x: isl.x + 1720, y: isl.y - 780, w: 150, h: 200, stone: false });
    } else if (isl.id === 'marine_fortress') {
      roads.push({ x1: isl.x, y1: isl.y - 120, x2: isl.x, y2: isl.y + isl.r * 0.88, w: 80 });
      bridges.push({ islId: 'marine_fortress', x: isl.x - 1020, y: isl.y + 420, w: 260, h: 110, stone: true });
      bridges.push({ islId: 'marine_fortress', x: isl.x + 760, y: isl.y + 420, w: 260, h: 110, stone: true });
    } else if (isl.id === 'skylands') {
      bridges.push({ islId: 'skylands', x: isl.x - 940, y: isl.y - 110, w: 260, h: 90, stone: true });
      bridges.push({ islId: 'skylands', x: isl.x - 180, y: isl.y - 840, w: 90, h: 240, stone: true });
      bridges.push({ islId: 'skylands', x: isl.x + 720, y: isl.y - 360, w: 260, h: 90, stone: true });
    } else if (isl.id === 'colosseum') {
      roads.push({ x1: isl.x, y1: isl.y + 120, x2: isl.x, y2: isl.y + isl.r * 0.88, w: 110 });
    } else if (isl.id === 'fountain') {
      /* ring city: no straight roads */
    } else {
      roads.push({ x1: isl.x, y1: isl.y - 80, x2: isl.x + 120, y2: isl.y + isl.r * 0.78, w: 56 });
      roads.push({ x1: isl.x - 320, y1: isl.y, x2: isl.x + 320, y2: isl.y, w: 46 });
    }

    const customB = ISLAND_BUILDINGS[isl.id] || [];
    customB.forEach(([ox, oy, bw, bh, lbl, rCol, wCol, kind]) => {
      const bx = isl.x + ox, by = isl.y + oy;
      // Keep clear of NPCs so no NPC is trapped inside a building
      if (npcs.some(n => n.x > bx - 24 && n.x < bx + bw + 24 && n.y > by - 24 && n.y < by + bh + 24)) return;
      buildings.push({ x: bx, y: by, w: bw, h: bh, roof: rCol, wall: wCol, label: lbl, kind: kind || 'house' });
    });

    // Explorable Interactive Landmarks (Campfire, Bounty Board, Lore Poneglyph, Supply Crate)
    const propDefs = [
      { kind: 'campfire', dx: isl.id === 'fountain' ? -260 : -90, dy: isl.id === 'fountain' ? 1000 : 110, label: 'Campfire' },
      { kind: 'bounty_board', dx: isl.id === 'fountain' ? -300 : 120, dy: isl.id === 'fountain' ? -1000 : -260, label: 'Bounty Board' },
      { kind: 'lore_stone', dx: isl.id === 'fountain' ? -1180 : -isl.r * 0.56, dy: isl.id === 'fountain' ? -420 : -isl.r * 0.42, label: 'Ancient Poneglyph' },
      { kind: 'supply_barrel', dx: isl.r * 0.52, dy: isl.r * 0.36, label: 'Supply Stash' }
    ];
    propDefs.forEach((pd, pi) => {
      worldProps.push({
        id: `${isl.id}_prop_${pi}`, islId: isl.id, islName: isl.name, islDesc: isl.desc,
        kind: pd.kind, label: pd.label, x: isl.x + pd.dx, y: isl.y + pd.dy,
        beli: Math.floor(350 + isl.lv[1] * 40), cooldown: 0
      });
    });

    // 18 Solid, Destructible Trees / Rocks / Crates scattered naturally around island
    for (let i = 0; i < (isl.id === 'fountain' ? 0 : isl.id === 'mob_island' ? 28 : 18); i++) {
      const ang = (i / 18) * Math.PI * 2 + idx * 0.7;
      const dist = isl.r * (0.42 + ((i * 29) % 38) / 100);
      const tx = isl.x + Math.cos(ang) * dist;
      const ty = isl.y + Math.sin(ang) * dist;
      // Keep clear of NPCs
      if (npcs.some(n => Math.hypot(n.x - tx, n.y - ty) < 95)) continue;
      if (buildings.some(b => tx > b.x - 40 && tx < b.x + b.w + 40 && ty > b.y - 40 && ty < b.y + b.h + 40)) continue;
      destructibles.push({
        id: `${isl.id}_dest_${i}`, x: tx, y: ty,
        r: i % 4 === 0 ? 22 : 25,
        hp: 60 + isl.lv[0] * 4, maxHp: 60 + isl.lv[0] * 4,
        respawn: 0, kind: (i % 4 === 0 && isl.id !== 'mob_island') ? 'rock' : 'tree', theme: isl.theme, hitFlash: 0
      });
    }

    // 3 Chests per island
    for (let c = 0; c < 3; c++) {
      const tier = isl.lv[1] > 350 ? 'gold' : (isl.lv[1] > 120 ? 'silver' : 'bronze');
      const ang = c * 2.1 + idx;
      chests.push({
        id: `${isl.id}_chest_${c}`,
        x: isl.x + Math.cos(ang) * isl.r * 0.62,
        y: isl.y + Math.sin(ang) * isl.r * 0.62,
        tier, beli: Math.floor(550 + isl.lv[1] * 85 * (c + 1)),
        cooldown: 0
      });
    }
  });

  // Enemy & Boss Spawns (spaced into clear hunting grounds)
  const spawnGroup = (islandId, typeKey, count, ox, oy) => {
    const isl = ISLANDS.find(i => i.id === islandId);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const sx = isl.x + ox + Math.cos(ang) * 115;
      const sy = isl.y + oy + Math.sin(ang) * 115;
      const def = ENEMY_TYPES[typeKey];
      enemies.push({
        id: `${islandId}_${typeKey}_${i}`, isBoss: false, typeKey, islandId,
        name: def.name, lv: def.lv, maxHp: Math.floor(def.hp * 2.2), hp: Math.floor(def.hp * 2.2), dmg: Math.floor(def.dmg * 1.28),
        xp: def.xp, beli: Math.floor(def.beli * 4.2), color: def.color, spd: def.spd, size: 18,
        homeX: sx, homeY: sy, x: sx, y: sy, vx: 0, vy: 0,
        atkCd: 0, telegraph: null, respawn: 0, aggro: false, hitFlash: 0
      });
    }
  };

  spawnGroup('starter_pirate', 'Bandit', 4, 480, 220);
  spawnGroup('starter_marine', 'MarineTrainee', 4, 460, 220);
  spawnGroup('jungle', 'Monkey', 4, -560, 380);
  spawnGroup('jungle', 'Gorilla', 4, 1650, -1360);
  spawnGroup('pirate_village', 'Pirate', 4, -646, -1254);
  spawnGroup('pirate_village', 'Brute', 4, 817, -1254);
  spawnGroup('desert', 'DesertBandit', 4, -580, 380);
  spawnGroup('desert', 'DesertOfficer', 4, -2420, 150);
  spawnGroup('frozen', 'SnowBandit', 4, -560, 400);
  spawnGroup('frozen', 'Snowman', 4, 580, 320);
  spawnGroup('marine_fortress', 'ChiefPetty', 5, -943, 161);
  spawnGroup('skylands', 'SkyBandit', 4, -560, 420);
  spawnGroup('skylands', 'DarkMaster', 4, 600, 300);
  spawnGroup('prison', 'Prisoner', 4, -640, 360);
  spawnGroup('prison', 'DangerPrisoner', 4, 640, -360);
  spawnGroup('colosseum', 'TogaWarrior', 4, -520, 440);
  spawnGroup('colosseum', 'Gladiator', 4, 520, 440);
  spawnGroup('magma', 'MilitarySoldier', 4, -620, 420);
  spawnGroup('magma', 'MilitarySpy', 4, 580, 360);
  spawnGroup('underwater', 'Fishman', 4, -620, 400);
  spawnGroup('underwater', 'FishmanWarrior', 4, 580, -400);
  spawnGroup('upper_skylands', 'GodsGuard', 3, -680, 420);
  spawnGroup('upper_skylands', 'Shanda', 3, 680, 420);
  spawnGroup('upper_skylands', 'RoyalSquad', 3, -600, -560);
  spawnGroup('upper_skylands', 'RoyalSoldier', 3, 600, -560);
  spawnGroup('fountain', 'GalleyPirate', 4, 1100, 0);
  spawnGroup('fountain', 'GalleyCaptain', 4, 1750, 0);

  // Authentic Secret Caves & Hidden Rooms (off-ocean interior coordinates)
  const addSecretRoom = (id, islId, ox, oy, ix, iy, label, themeCol, floorCol) => {
    const isl = ISLANDS.find(i => i.id === islId);
    secretZones.push({
      id, islId, label, enterX: isl.x + ox, enterY: isl.y + oy,
      inX: ix, inY: iy, w: 520, h: 380, themeCol, floorCol
    });
  };
  addSecretRoom('frozen_cave',    'frozen',          520, -420, 4200, 17200, 'Secret Ice Cave',        '#38bdf8', '#0c4a6e');
  addSecretRoom('desert_pyramid', 'desert',         -900,  -80, 5200, 17200, 'Hidden Pyramid Tomb',    '#fbbf24', '#78350f');
  addSecretRoom('magma_secret',   'magma',           500, -380, 6200, 17200, 'Volcano Secret Passage', '#f97316', '#450a0a');
  addSecretRoom('marine_tower',   'marine_fortress', 520, -380, 7200, 17200, 'Secret Watchtower Room', '#94a3b8', '#1e293b');
  addSecretRoom('saber_chamber',  'jungle',         -580, -480, 8200, 17200, 'Saber Temple Chamber',   '#facc15', '#14532d');

  // Secret Room NPCs (True to Blox Fruits First Sea!)
  npcs.push({ id:'frozen_ability', islandId:'frozen', x: 4200, y: 17140, name:'Ability Teacher', role:'ability', color:'#60a5fa', data:{} });
  npcs.push({ id:'desert_hasan', islandId:'desert', x: 5200, y: 17140, name:'Hasan (Swordsman Hat)', role:'accessory', color:'#ca8a04', data:{ accs:['SwordsmanHat'] } });
  npcs.push({ id:'magma_skel', islandId:'magma', x: 6200, y: 17140, name:'Living Skeleton', role:'sword', color:'#f472b6', data:{ swords:['SoulCane'] } });
  npcs.push({ id:'marine_parlus', islandId:'marine_fortress', x: 7200, y: 17140, name:'Parlus', role:'accessory', color:'#1e293b', data:{ accs:['BlackCape'] } });

  // Saber Puzzle NPCs & Interactive Nodes
  addNPC('frozen', -180, 260, 'Sick Man', 'saber_sick', '#94a3b8');
  addNPC('pirate_village', -76, 171, 'Rich Man', 'saber_rich', '#fde047');

  const jIsl = ISLANDS.find(i => i.id === 'jungle');
  const btnOffs = [[-620, 180], [-100, -860], [420, -520], [560, 260], [-80, 520]];
  btnOffs.forEach(([bx, by], bi) => {
    puzzleNodes.push({ id:`j_btn_${bi}`, kind:'saber_btn', idx:bi, x:jIsl.x+bx, y:jIsl.y+by, label:`Stone Button ${bi+1}` });
  });
  puzzleNodes.push({ id:'saber_torch', kind:'saber_torch', x: 8200, y: 17140, label:'Sacred Torch' });
  const dIsl = ISLANDS.find(i => i.id === 'desert');
  puzzleNodes.push({ id:'desert_cup', kind:'saber_cup', x: dIsl.x - 540, y: dIsl.y + 320, label:'Burned House (Cup)' });
  puzzleNodes.push({ id:'frozen_icicle', kind:'saber_icicle', x: 4340, y: 17150, label:'Dripping Icicle' });

  const bossOffsets = {
    GorillaKing:[2300,-720], Bobby:[684,646], Saw:[0,-560], Yeti:[0,-660], IceAdmiralS1:[960,-420], ViceAdmiral:[0,60],
    Warden:[-1500,0], ChiefWarden:[0,-1370], Swan:[1500,0],
    MagmaAdmiral:[-420,60], FishmanLord:[0,640], Wysper:[-640,0],
    ThunderGod:[0,-760], Cyborg:[0,-1100], SaberExpert:[0,0], MobLeader:[0,-300]
  };
  spawnWorldFruit(false);
  Object.entries(BOSS_TYPES).forEach(([bKey, b]) => {
    if (b.summonedOnly) return;
    const isl = ISLANDS.find(i => i.id === b.island);
    if (!isl) return;
    const off = bossOffsets[bKey] || [0, -640];
    let bx = isl.x + off[0], by = isl.y + off[1];
    if (bKey === 'SaberExpert') { bx = 8200; by = 17100; }
    enemies.push({
      id: `boss_${bKey}`, isBoss: true, typeKey: bKey, islandId: b.island,
      name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: Math.floor(b.dmg * 1.45),
      xp: b.xp, beli: Math.floor(b.beli * 3.5), color: b.color, spd: 128, size: b.size,
      homeX: bx, homeY: by, x: bx, y: by, vx: 0, vy: 0,
      atkCd: 0, specCd: 3, telegraph: null, respawn: 0, aggro: false, hitFlash: 0, announced: false
    });
  });
}

function buildSea2World() {
  const addNPC = (islandId, dx, dy, name, role, color, data = {}) => {
    const isl = ISLANDS.find(i => i.id === islandId);
    if (!isl) return;
    npcs.push({ id: `${islandId}_${role}_${name}`, islandId, x: isl.x + dx, y: isl.y + dy, name, role, color, data });
  };

  // Kingdom of Rose (Hub)
  addNPC('kingdom_of_rose', -320, -180, 'Rose Quest Giver', 'quest', '#f43f5e');
  addNPC('kingdom_of_rose', 280, 1180, 'Experienced Captain', 'sea_travel', '#38bdf8');
  addNPC('kingdom_of_rose', -260, 1180, 'Cafe Dockmaster', 'boat', '#38bdf8');
  addNPC('kingdom_of_rose', -520, 120, 'Blox Fruit Dealer', 'fruit_dealer', '#a855f7');
  addNPC('kingdom_of_rose', -340, 140, 'Zioles (Gacha)', 'gacha', '#f43f5e');
  addNPC('kingdom_of_rose', 320, 120, 'Sabi (Dragon Breath)', 'style_s2', '#ef4444', { style:'DragonBreath', fragCost:1500 });
  addNPC('kingdom_of_rose', 480, -240, 'Arowe (Race V3)', 'race_v3', '#fde047');
  addNPC('kingdom_of_rose', 160, 260, 'Plokster (Stat Reset)', 'stat_reset', '#ec4899');
  addNPC('kingdom_of_rose', -140, 260, 'Blacksmith', 'blacksmith', '#f59e0b');
  addNPC('kingdom_of_rose', 580, 360, 'Boss Rush Master', 'boss_rush_s2', '#facc15');
  addNPC('kingdom_of_rose', -440, 220, 'Sea 2 Gunsmith', 'gun', '#64748b', { guns:['RefinedSlingshot','RefinedFlintlock','RefinedMusket'], fragGun:'Kabucha', fragCost:1500 });
  addNPC('kingdom_of_rose', 20, -640, 'Trevor (Swan Guard)', 'trevor_swan', '#ec4899');
  addNPC('kingdom_of_rose', 740, -480, 'Factory Core Gate', 'factory_gate', '#22c55e');
  addNPC('kingdom_of_rose', -460, -20, 'Cafe Fruit Trader', 'fruit_trader', '#f59e0b');
  addNPC('kingdom_of_rose', -420, -100, 'Barista Cousin (Aura)', 'aura_shop', '#ec4899');
  addNPC('kingdom_of_rose', -500, -160, 'Manager (Sword Hint)', 'lsd_manager', '#c084fc');
  addNPC('kingdom_of_rose', 1150, 950, 'Sea Beast Lure', 'seabeast_summon', '#0284c7');

  // Green Zone
  addNPC('green_zone', -360, -180, 'Green Zone Quest', 'quest', '#22c55e');
  addNPC('green_zone', 340, 180, 'Alchemist (Race V2)', 'race_v2', '#4ade80');
  addNPC('green_zone', -420, 280, 'Legendary Sword Dealer', 'legendary_sword', '#c084fc');
  addNPC('green_zone', 460, -240, 'Mysterious Man (TTK)', 'ttk_npc', '#fde047');
  addNPC('green_zone', 220, -320, 'Red Flower (Day)', 'flower_node', '#ef4444', { flower:'red', time:'day' });

  // Graveyard
  addNPC('graveyard', -280, -160, 'Graveyard Quest', 'quest', '#94a3b8');
  addNPC('graveyard', 260, 220, 'Blue Flower (Night)', 'flower_node', '#3b82f6', { flower:'blue', time:'night' });

  // Snow Mountain
  addNPC('snow_mountain', -320, -180, 'Snow Mountain Quest', 'quest', '#38bdf8');
  addNPC('snow_mountain', 360, 220, 'Martial Arts Master', 'style_s2', '#fde047', { style:'Superhuman', beliCost:3000000 });

  // Hot & Cold
  addNPC('hot_and_cold', -360, -180, 'Hot & Cold Quest', 'quest', '#f97316');
  addNPC('hot_and_cold', 260, -260, 'Raid Lab Scientist', 'raid_lab', '#22d3ee');
  addNPC('hot_and_cold', 420, 220, 'Uzoth (Dragon Talon)', 'style_s2', '#dc2626', { style:'DragonTalon', beliCost:3000000, fragCost:5000, reqKey:'fireEssence' });

  // Cursed Ship
  addNPC('cursed_ship', -300, -160, 'Ship Quest Giver', 'quest', '#818cf8');
  addNPC('cursed_ship', 320, 180, 'Experimic (Ghoul NPC)', 'ghoul_npc', '#a855f7');

  // Ice Castle
  addNPC('ice_castle', -320, -180, 'Ice Castle Quest', 'quest', '#7dd3fc');
  addNPC('ice_castle', 340, 220, 'Phoeyu (Death Step)', 'style_s2', '#f97316', { style:'DeathStep', beliCost:2500000, fragCost:5000, reqKey:'libraryKey' });
  addNPC('ice_castle', -420, -460, 'Secret Chest (Rengoku)', 'rengoku_chest', '#ef4444');

  // Forgotten Island
  addNPC('forgotten_island', -340, -180, 'Forgotten Quest', 'quest', '#14b8a6');
  addNPC('forgotten_island', 360, 200, 'Daigrock (Sharkman)', 'style_s2', '#06b6d4', { style:'SharkmanKarate', beliCost:2500000, fragCost:5000, reqKey:'waterKey' });
  addNPC('forgotten_island', 220, 1120, 'Forgotten Dockyard', 'boat', '#38bdf8');

  // Dark Arena
  addNPC('dark_arena', 0, 220, 'Darkbeard Altar', 'darkbeard_altar', '#9333ea');

  const rose = ISLANDS.find(i => i.id === 'kingdom_of_rose');
  const gz = ISLANDS.find(i => i.id === 'green_zone');
  if (rose && gz) {
    roads.push({ x1: rose.x + rose.r * 0.55, y1: rose.y - rose.r * 0.45, x2: gz.x - gz.r * 0.55, y2: gz.y + gz.r * 0.45, w: 72 });
  }

  const SEA2_BUILDINGS = {
    kingdom_of_rose: [[-580,-120,300,190,'Cafe','#9f1239','#f8fafc'], [-140,-760,340,220,'Swan Mansion','#be185d','#fce7f3'], [240,-120,230,150,'Colosseum','#7c2d12','#fde68a'], [580,-620,240,160,'Factory','#475569','#cbd5e1']],
    green_zone: [[-180,-340,220,140,'Marine Outpost','#15803d','#e2e8f0']],
    graveyard: [[-180,-380,220,150,'Crypt','#334155','#94a3b8']],
    snow_mountain: [[180,-340,210,140,'Dojo Peak','#1e3a8a','#e2e8f0']],
    hot_and_cold: [[120,-420,280,170,'Raid Lab','#0e7490','#cbd5e1'], [-420,-360,220,150,'Reactor','#9a3412','#fed7aa']],
    cursed_ship: [[-260,-340,520,220,'Cursed Galleon','#312e81','#cbd5e1']],
    ice_castle: [[-260,-620,520,260,'Ice Throne Hall','#0284c7','#e0f2fe']],
    forgotten_island: [[-220,-440,360,200,'Sunken Temple','#0f766e','#ccfbf1']],
    dark_arena: [[-240,-420,480,180,'Shadow Shrine','#3b0764','#cbd5e1']]
  };

  ISLANDS.forEach((isl, idx) => {
    npcs.push({ id: `${isl.id}_spawn_npc`, islandId: isl.id, x: isl.x + 80, y: isl.y + 160, name: 'Set Home Point', role: 'set_spawn', color: '#22c55e', data: { islName: isl.name } });
    roads.push({ x1: isl.x, y1: isl.y - 120, x2: isl.x + 80, y2: isl.y + isl.r * 0.78, w: 60 });
    roads.push({ x1: isl.x - 360, y1: isl.y, x2: isl.x + 360, y2: isl.y, w: 48 });
    bridges.push({ x: isl.x - 120, y: isl.y + isl.r * 0.85, w: 240, h: 240, islId: isl.id, stone: true });

    (SEA2_BUILDINGS[isl.id] || []).forEach(([ox, oy, bw, bh, lbl, rCol, wCol]) => {
      const bx = isl.x + ox, by = isl.y + oy;
      if (npcs.some(n => n.x > bx - 24 && n.x < bx + bw + 24 && n.y > by - 24 && n.y < by + bh + 24)) return;
      buildings.push({ x: bx, y: by, w: bw, h: bh, roof: rCol, wall: wCol, label: lbl, kind: 'house' });
    });

    [
      { kind: 'campfire', dx: -90, dy: 110, label: 'Campfire' },
      { kind: 'bounty_board', dx: 120, dy: -260, label: 'Bounty Board' },
      { kind: 'lore_stone', dx: -isl.r * 0.52, dy: -isl.r * 0.38, label: 'Ancient Poneglyph' },
      { kind: 'supply_barrel', dx: isl.r * 0.48, dy: isl.r * 0.34, label: 'Supply Stash' }
    ].forEach((pd, pi) => {
      worldProps.push({
        id: `${isl.id}_prop_${pi}`, islId: isl.id, islName: isl.name, islDesc: isl.desc,
        kind: pd.kind, label: pd.label, x: isl.x + pd.dx, y: isl.y + pd.dy,
        beli: Math.floor(1500 + isl.lv[1] * 45), cooldown: 0
      });
    });

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + idx * 0.7;
      const dist = isl.r * (0.45 + ((i * 29) % 36) / 100);
      const tx = isl.x + Math.cos(ang) * dist, ty = isl.y + Math.sin(ang) * dist;
      if (npcs.some(n => Math.hypot(n.x - tx, n.y - ty) < 100)) continue;
      if (buildings.some(b => tx > b.x - 40 && tx < b.x + b.w + 40 && ty > b.y - 40 && ty < b.y + b.h + 40)) continue;
      destructibles.push({
        id: `${isl.id}_dest_${i}`, x: tx, y: ty, r: i % 4 === 0 ? 22 : 25,
        hp: 300 + isl.lv[0] * 4, maxHp: 300 + isl.lv[0] * 4,
        respawn: 0, kind: i % 4 === 0 ? 'rock' : 'tree', theme: isl.theme, hitFlash: 0
      });
    }

    for (let c = 0; c < 3; c++) {
      const ang = c * 2.1 + idx;
      chests.push({
        id: `${isl.id}_chest_${c}`,
        x: isl.x + Math.cos(ang) * isl.r * 0.62,
        y: isl.y + Math.sin(ang) * isl.r * 0.62,
        tier: 'gold', beli: Math.floor(4000 + isl.lv[1] * 90 * (c + 1)), cooldown: 0
      });
    }
  });

  const spawnGroup = (islandId, typeKey, count, ox, oy) => {
    const isl = ISLANDS.find(i => i.id === islandId);
    if (!isl) return;
    const def = ENEMY_TYPES[typeKey];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const sx = isl.x + ox + Math.cos(ang) * 120;
      const sy = isl.y + oy + Math.sin(ang) * 120;
      enemies.push({
        id: `${islandId}_${typeKey}_${i}`, isBoss: false, typeKey, islandId,
        name: def.name, lv: def.lv, maxHp: Math.floor(def.hp * 2.2), hp: Math.floor(def.hp * 2.2), dmg: Math.floor(def.dmg * 1.28),
        xp: def.xp, beli: Math.floor(def.beli * 4.2), color: def.color, spd: def.spd, size: 19,
        homeX: sx, homeY: sy, x: sx, y: sy, vx: 0, vy: 0,
        atkCd: 0, telegraph: null, respawn: 0, aggro: false, hitFlash: 0
      });
    }
  };

  spawnGroup('kingdom_of_rose', 'Raider', 4, -850, 420);
  spawnGroup('kingdom_of_rose', 'Mercenary', 4, 850, 420);
  spawnGroup('kingdom_of_rose', 'SwanPirate', 4, -850, -580);
  spawnGroup('kingdom_of_rose', 'FactoryStaff', 4, 850, -580);
  spawnGroup('green_zone', 'MarineLieutenant', 4, -680, 420);
  spawnGroup('green_zone', 'MarineCaptain', 4, 680, 420);
  spawnGroup('graveyard', 'Zombie', 4, -560, 380);
  spawnGroup('graveyard', 'Vampire', 4, 560, 380);
  spawnGroup('snow_mountain', 'SnowTrooper', 4, -660, 420);
  spawnGroup('snow_mountain', 'WinterWarrior', 4, 660, -420);
  spawnGroup('hot_and_cold', 'LabSubordinate', 4, -680, 420);
  spawnGroup('hot_and_cold', 'HornedWarrior', 4, 680, 420);
  spawnGroup('hot_and_cold', 'MagmaNinja', 4, -680, -460);
  spawnGroup('hot_and_cold', 'LavaPirate', 4, 680, -460);
  spawnGroup('cursed_ship', 'ShipDeckhand', 3, -580, 340);
  spawnGroup('cursed_ship', 'ShipEngineer', 3, 580, 340);
  spawnGroup('cursed_ship', 'ShipSteward', 3, -580, -340);
  spawnGroup('cursed_ship', 'ShipOfficer', 3, 580, -340);
  spawnGroup('ice_castle', 'ArcticWarrior', 4, -680, 420);
  spawnGroup('ice_castle', 'SnowLurker', 4, 680, 420);
  spawnGroup('forgotten_island', 'SeaSoldier', 4, -680, 420);
  spawnGroup('forgotten_island', 'WaterFighter', 4, 680, 420);

  const sea2BossOff = {
    Diamond:[0,-520], Jeremy:[820,-220], DonSwan:[0,-920], Fajita:[0,-620],
    SmokeAdmiral:[-420,-640], CursedCaptain:[0,-540], AwakenedIceAdmiral:[0,-760], TideKeeper:[0,-640]
  };
  spawnWorldFruit(false);
  Object.entries(BOSS_TYPES).forEach(([bKey, b]) => {
    if (b.summonedOnly) return;
    const isl = ISLANDS.find(i => i.id === b.island);
    if (!isl) return;
    const off = sea2BossOff[bKey] || [0, -600];
    const bx = isl.x + off[0], by = isl.y + off[1];
    enemies.push({
      id: `boss_${bKey}`, isBoss: true, typeKey: bKey, islandId: b.island,
      name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: Math.floor(b.dmg * 1.45),
      xp: b.xp, beli: Math.floor(b.beli * 3.5), color: b.color, spd: 136, size: b.size,
      homeX: bx, homeY: by, x: bx, y: by, vx: 0, vy: 0,
      atkCd: 0, specCd: 3, telegraph: null, respawn: 0, aggro: false, hitFlash: 0, announced: false
    });
  });
}

/* ===================== PLAYER & DERIVED STATS ===================== */
const player = {
  x: TUTORIAL_ISLAND.x, y: TUTORIAL_ISLAND.y + 180, vx: 0, vy: 0, dirX: 1, dirY: 0,
  z: 0, vz: 0, geppoLeft: 4,
  atkCd: 0, combo: 0, hitStreak: 0, comboDmg: 0, comboTimer: 0, hitStop: 0, moveVx: 0, moveVy: 0, dashTimer: 0, statuses: {},
  cds: { q: 0, dash: 0, r: 0 },
  toolCds: {
    style: { sk0: 0, sk1: 0, sk2: 0, sk3: 0, sk4: 0 },
    fruit: { sk0: 0, sk1: 0, sk2: 0, sk3: 0, sk4: 0 },
    sword: { sk0: 0, sk1: 0, sk2: 0, sk3: 0, sk4: 0 }
  },
  transformForm: null, fury: 100,
  flight: null,
  portalEscape: 0, portalRift: null, quantumPortals: null, portalTpCd: 0,
  controlRoom: null, controlMode: 'dagger',
  invuln: 0, hitFlash: 0,
  raceBuffTimer: 0, overheatTimer: 0, buddhaForm: false, buddhaTimer: 0,
  ghostReviveCd: 0, obsRechargeTimer: 0,
  animTime: 0, walkBob: 0, swingTimer: 0, screenShake: 0
};

function getDerivedStats() {
  const race = RACES[state.race];
  const rPass = race.passive(state.level);
  const acc = state.equippedAccessory ? ACCESSORIES[state.equippedAccessory] : null;

  // All stats start at 1 and increase ONLY through allocated stat points + abilities/Haki/accessories
  let maxHp = 100 + (state.stats.defense - 1) * 5 + (acc ? acc.hp : 0);
  if (rPass.hpMult) maxHp = Math.floor(maxHp * rPass.hpMult);

  let maxEn = 100 + (state.stats.melee - 1) * 5 + (acc ? acc.en : 0);

  let formSpd = 1;
  if (player.transformForm === 'kitsune') formSpd = 1.65;
  else if (player.transformForm === 'tiger') formSpd = 1.5;
  else if (player.transformForm === 'dragon_east' || player.transformForm === 'dragon_west') formSpd = 1.35;
  else if (player.transformForm === 'phoenix') formSpd = 1.25;
  else if (player.portalEscape > 0) formSpd = 1.35;
  const ghoulNightSpd = (state.race === 'Ghoul' && window.isNightTime) ? 1.15 : 1;
  const speed = (state.debugSpeed ? 950 : 225) * rPass.speedMult * ghoulNightSpd * formSpd * (1 + (acc ? acc.spdPct / 100 : 0)) * (player.raceBuffTimer > 0 && state.race === 'Mink' ? 1.55 : 1);
  const hakiBonus = state.haki.enhActive ? (1.18 + state.haki.enhLv * 0.08) : 1;
  const raceDmg = rPass.dmgMult * (player.raceBuffTimer > 0 && state.race === 'Human' ? 1.3 : 1);
  const bountyPct = Math.min(0.15, ((state.bounty || 0) / 2500000) * 0.15);
  const accDmg = (1 + (acc ? acc.dmgPct / 100 : 0)) * (1 + bountyPct);

  const styleDef = STYLES[state.equippedStyle];
  const stMast = state.styleMastery[state.equippedStyle]?.lv || 1;
  const overheatMult = (player.overheatTimer > 0 && state.equippedStyle === 'DarkStep') ? 1.22 : 1;
  const meleeDmg = (styleDef.dmg + (state.stats.melee - 1) * 0.85 + (stMast - 1) * 0.03) * hakiBonus * raceDmg * accDmg * overheatMult;

  const swordDef = state.equippedSword ? SWORDS[state.equippedSword] : null;
  const swMast = (state.equippedSword && state.swordMastery[state.equippedSword]?.lv) || 1;
  const swUpgLv = (state.equippedSword && state.swordUpgrades && state.swordUpgrades[state.equippedSword]) || 0;
  const swUpgMult = 1 + swUpgLv * 0.08;
  const swordDmg = swordDef ? (swordDef.dmg + (state.stats.sword - 1) * 0.85 + (swMast - 1) * 0.18) * swUpgMult * hakiBonus * raceDmg * accDmg : 0;

  const fruitDef = state.equippedFruit ? FRUITS[state.equippedFruit] : null;
  const fMast = state.equippedFruit && state.fruitMastery[state.equippedFruit] ? state.fruitMastery[state.equippedFruit].lv : 1;
  const fruitPower = fruitDef ? (18 + (state.stats.fruit - 1) * 0.85 + (fMast - 1) * 0.28) * raceDmg * accDmg : 0;

  let dmgReduction = 0;
  if (player.buddhaForm || player.transformForm === 'buddha') dmgReduction += 0.45;
  if (player.transformForm === 'dragon_east' || player.transformForm === 'dragon_west') dmgReduction += 0.60;
  else if (player.transformForm === 'dragon_hybrid') dmgReduction += 0.20;
  else if (player.transformForm === 'gas') dmgReduction += 0.50;
  else if (player.transformForm === 'mammoth') dmgReduction += 0.40;
  else if (player.transformForm === 'yeti' || player.transformForm === 'phoenix' || player.transformForm === 'venom' || player.transformForm === 'trex') dmgReduction += 0.35;
  else if (player.transformForm === 'tiger') dmgReduction += 0.25;
  else if (player.transformForm === 'kitsune') dmgReduction += 0.20;
  if (player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r) dmgReduction += 0.10;
  if (state.equippedFruit === 'Diamond') dmgReduction += 0.15;
  if (player.raceBuffTimer > 0 && state.race === 'Sharkman') dmgReduction += 0.60;
  if (player.raceBuffTimer > 0 && state.race === 'Angel') dmgReduction += 0.20;
  dmgReduction = Math.min(0.75, dmgReduction);

  return { maxHp, maxEn, speed, meleeDmg, swordDmg, fruitPower, dmgReduction, rPass };
}

function pushXpNotif(text, kind = 'xp') {
  const c = document.getElementById('xpNotifContainer');
  if (!c) return;
  const el = document.createElement('div');
  el.className = 'xp-notif' + (kind !== 'xp' ? ' ' + kind : '');
  el.textContent = text;
  c.appendChild(el);
  while (c.children.length > 5) c.removeChild(c.firstChild);
  setTimeout(() => el.remove(), kind === 'levelup' || kind === 'masteryup' ? 3200 : 2200);
}

function awardMasteryXp(sourceType, toolKey, amt) {
  if (!amt || amt <= 0) return;
  let map, def, label;
  if (sourceType === 'fruit') {
    const k = toolKey || state.equippedFruit;
    if (!k || !FRUITS[k]) return;
    map = state.fruitMastery; def = FRUITS[k]; label = def.name;
    toolKey = k;
  } else if (sourceType === 'sword') {
    const k = toolKey || state.equippedSword;
    if (!k || !SWORDS[k]) return;
    map = state.swordMastery; def = SWORDS[k]; label = def.name;
    toolKey = k;
  } else {
    const k = toolKey || state.equippedStyle || 'Combat';
    if (!STYLES[k]) return;
    map = state.styleMastery; def = STYLES[k]; label = def.name;
    toolKey = k;
  }
  const m = map[toolKey] || (map[toolKey] = { lv: 1, xp: 0 });
  pushXpNotif(`+${amt.toLocaleString()} XP (${label})`, 'mastery');
  m.xp += amt;
  while (m.lv < 600 && m.xp >= masteryXpForLevel(m.lv)) {
    m.xp -= masteryXpForLevel(m.lv);
    m.lv++;
    const unlocked = (def.skills || []).find(s => s.req === m.lv);
    if (unlocked) {
      pushXpNotif(`MASTERY UP! ${label} Lv.${m.lv} — Unlocked [${unlocked.key || 'Skill'}] ${unlocked.name}!`, 'masteryup');
      AudioManager.play('levelup');
    } else {
      pushXpNotif(`${label} Mastery Lv.${m.lv}!`, 'mastery');
    }
  }
}

function addXpAndBeli(xpAmt, beliAmt, showNotif = true) {
  if (xpAmt > 0 && state.level < MAX_LEVEL) {
    if (showNotif) pushXpNotif(`+${xpAmt.toLocaleString()} XP`, 'xp');
    state.xp += xpAmt;
    while (state.level < MAX_LEVEL && state.xp >= xpForLevel(state.level)) {
      state.xp -= xpForLevel(state.level);
      state.level++;
      state.statPoints += 3;
      const d = getDerivedStats();
      state.hp = d.maxHp;
      state.energy = d.maxEn;
      AudioManager.play('levelup');
      pushXpNotif(`LEVEL UP! Level ${state.level}`, 'levelup');
      spawnFloatingText(player.x, player.y - 36, `LEVEL UP! (${state.level})`, '#fde047', 17);
      for (let i = 0; i < 22; i++) {
        const a = (Math.PI * 2 * i) / 22;
        spawnParticle(player.x, player.y, Math.cos(a)*150, Math.sin(a)*150, '#fde047', 5, 0.55);
      }
      if (state.level === MAX_LEVEL) {
        UIManager.toast('MAX LEVEL 700 REACHED!');
        checkFirstSeaCompletion();
      }
    }
  }
  if (beliAmt > 0) {
    state.beli += beliAmt;
    state.totalBeliEarned += beliAmt;
  }
}

function coastR(isl, a) {
  if (isl.poly) {
    const c = Math.cos(a), d = Math.sin(a), P = isl.poly;
    for (let i = 0; i < P.length; i++) {
      const [x, y] = P[i], ex = P[(i + 1) % P.length][0] - x, ey = P[(i + 1) % P.length][1] - y, den = c * ey - d * ex;
      const u = (x * d - y * c) / den, t = (x * ey - y * ex) / den;
      if (u >= -0.001 && u <= 1.001 && t > 0) return t;
    }
    return 1;
  }
  const t = isl.theme, s = isl.x * 0.001, W = (n, k) => k * Math.sin(n * a + s * n);
  const bay = k => -k * Math.exp(-Math.pow(Math.atan2(Math.sin(a - 1.57), Math.cos(a - 1.57)) / 0.28, 2));
  if (t === 'prison' || t === 'fort' || t === 'city') return Math.min(1.17, Math.pow(Math.pow(Math.cos(a), 6) + Math.pow(Math.sin(a), 6), -1 / 6)) + W(16, 0.006);
  if (t === 'arena') return 1.02 + W(8, 0.022);
  if (t === 'jungle') return 1.03 + W(3, 0.08) + W(7, 0.035);
  if (t === 'snow' || t === 'magma') return 1.02 + W(5, 0.05) + Math.abs(W(11, 0.05)) - 0.02;
  if (t === 'desert') return 1.02 + W(2, 0.08) + W(5, 0.02);
  if (t === 'sky' || t === 'goldsky') return 0.98 + Math.abs(W(7, 0.09));
  return 1.04 + W(3, 0.045) + W(6, 0.03) + bay(0.12);
}
function getCurrentIsland(x = player.x, y = player.y) {
  for (const isl of ALL_ISLANDS) {
    if (Math.hypot(x - isl.x, y - isl.y) <= isl.r * coastR(isl, Math.atan2(y - isl.y, x - isl.x)) + 45) return isl;
    if (isl.subIslands) {
      for (const sub of isl.subIslands) {
        if (Math.hypot(x - (isl.x + sub.ox), y - (isl.y + sub.oy)) <= sub.r * coastR({ x: isl.x + sub.ox, theme: isl.theme }, Math.atan2(y - isl.y - sub.oy, x - isl.x - sub.ox)) + 40) return isl;
      }
    }
  }
  for (const br of bridges) {
    if (x >= br.x - 16 && x <= br.x + br.w + 16 && y >= br.y - 16 && y <= br.y + br.h + 16) {
      return ALL_ISLANDS.find(i => i.id === br.islId) || ISLANDS[0];
    }
  }
  return null;
}

function checkFirstSeaCompletion() {
  if (state.firstSeaCompleted) return;
  if (state.level >= MAX_LEVEL && state.completedQuests.includes('q_cyborg') && (state.bossesDefeated['Cyborg'] || 0) > 0) {
    state.firstSeaCompleted = true;
    state.beli += 1000000;
    state.totalBeliEarned += 1000000;
    SaveManager.save();
    UIManager.showEnding();
  }
}

