'use strict';
/* ===================== MOBILE & BOOTSTRAP ===================== */
function updateMobileVisibility() {
  const mc = document.getElementById('mobileControls');
  const pref = state ? state.settings.mobileControls : 'auto';
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  mc.style.display = (pref === 'on' || (pref === 'auto' && isTouch)) ? 'block' : 'none';
}

function setupMobileJoystick() {
  const zone = document.getElementById('joystickZone'), knob = document.getElementById('joystickKnob');
  const handle = (e) => {
    e.preventDefault(); const t = e.touches[0], r = zone.getBoundingClientRect();
    const dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
    const dist = Math.min(40, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
    knob.style.left = (36 + Math.cos(ang) * dist) + 'px'; knob.style.top = (36 + Math.sin(ang) * dist) + 'px';
    joyVec = { x: Math.cos(ang) * (dist / 40), y: Math.sin(ang) * (dist / 40), active: true };
    if (dist > 5) { player.dirX = Math.cos(ang); player.dirY = Math.sin(ang); }
  };
  zone.addEventListener('touchstart', handle); zone.addEventListener('touchmove', handle);
  zone.addEventListener('touchend', () => { knob.style.left = '36px'; knob.style.top = '36px'; joyVec = { x: 0, y: 0, active: false }; });
  document.querySelectorAll('.m-btn').forEach(btn => {
    btn.addEventListener('touchstart', e => {
      e.preventDefault(); AudioManager.init();
      const act = btn.dataset.mact;
      if (act === 'atk') performBasicAttack();
      else if (act === 'z') useActiveSkill(0); else if (act === 'x') useActiveSkill(1);
      else if (act === 'c') useActiveSkill(2); else if (act === 'v') useActiveSkill(3); else if (act === 'f') useActiveSkill(4);
      else if (act === '1') selectActiveMode('style'); else if (act === '2') selectActiveMode('fruit');
      else if (act === '3') selectActiveMode('sword'); else if (act === '4') selectActiveMode('gun');
      else if (act === 'q') doDash(); else if (act === 'r') doFlashStep(); else if (act === 'space') doJumpOrGeppo();
    });
  });
}

function startGameWithState(loadedState) {
  state = loadedState;
  if (typeof setActiveSea === 'function') setActiveSea(state.currentSea === 2 ? 2 : 1);
  player.x = state.x; player.y = state.y;
  AudioManager.muted = state.settings.muted;
  buildWorld();
  document.getElementById('titleScreen').style.display = 'none';
  document.getElementById('hud').style.display = 'flex';
  updateMobileVisibility();
  if (window.OnlineManager) OnlineManager.startSync();
  UIManager.toast(state.tutorialPhase ? `Welcome, ${state.race}! Complete the Training Grounds!` : `Welcome back, ${state.race}!`);
}

window._autoFarm = false;
window.toggleAutoFarm = () => {
  window._autoFarm = !window._autoFarm;
  UIManager.toast(window._autoFarm ? 'Auto-Farm started!' : 'Auto-Farm stopped.');
};
window.instantMaxLevel = () => {
  if (!state) return;
  while (state.level < MAX_LEVEL) addXpAndBeli(1e6, 0, false);
  SaveManager.save();
  UIManager.toast(`Instant Max Level (${MAX_LEVEL})!`);
};
Object.assign(window, {
  useActiveSkill, selectActiveMode, doFlashStep, toggleBoat,
  GachaManager, DealerManager, FruitManager, SaveManager, AudioManager, UIManager,
  renderMainMenu, updateMobileVisibility, openNPCDialog, npcs,
  player, enemies, QUESTS, MAX_LEVEL, damageEnemy, addXpAndBeli
});
Object.defineProperty(window, 'state', { get: () => state, set: (v) => { state = v; } });

window.travelToSea = (targetSea) => {
  if (!state) return;
  if (targetSea === 2 && !state.sea2Unlocked) {
    UIManager.toast('Complete the Second Sea Trial at Middle Town (Lv 700+) first!');
    return;
  }
  state.currentSea = targetSea;
  setActiveSea(targetSea);
  const destId = targetSea === 2 ? 'kingdom_of_rose' : 'middle_town';
  const dest = ISLANDS.find(i => i.id === destId) || ISLANDS[0];
  state.spawnIsland = dest.id;
  state.inBoat = false;
  state.activeQuest = null;
  state.x = dest.x;
  state.y = dest.y + 120;
  player.x = state.x;
  player.y = state.y;
  if (!state.discoveredIslands.includes(dest.id)) state.discoveredIslands.push(dest.id);
  buildWorld();
  SaveManager.save(true);
  if (window.OnlineManager) OnlineManager.startSync();
  UIManager.toast(targetSea === 2 ? '🌊 Welcome to the Second Sea: Kingdom of Rose!' : '⛵ Returned to First Sea: Middle Town!');
};

window.startNewGame = (customAppearance) => {
  const s = createFreshState();
  if (customAppearance) s.appearance = Object.assign({}, s.appearance, customAppearance);
  startGameWithState(s);
  SaveManager.save();
};

window.openCharacterCreator = () => {
  const modal = document.getElementById('charCreatorModal');
  if (!modal) { window.startNewGame(); return; }
  const skins = ['#fde4c8', '#f5cfa0', '#e0ac69', '#c68642', '#8d5524', '#5c3818'];
  const hairStyles = [
    { id: 'bacon', label: 'Spiky' },
    { id: 'bandana', label: 'Bandana' },
    { id: 'cap', label: 'Pirate Cap' },
    { id: 'crown', label: 'Crown' },
    { id: 'horns', label: 'Horns' },
    { id: 'none', label: 'Bald' }
  ];
  const hairCols = ['#7a4a1e', '#1e293b', '#f8fafc', '#dc2626', '#2563eb', '#eab308', '#9333ea', '#16a34a'];
  const shirtCols = ['#0284c7', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#eab308', '#1e293b', '#f8fafc'];
  const pantsCols = ['#1f2a44', '#0f172a', '#475569', '#78350f', '#1e3a8a', '#7f1d1d'];
  const draft = { skin: '#f5cfa0', hairStyle: 'bacon', hair: '#7a4a1e', shirt: '#0284c7', pants: '#1f2a44' };
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  let dirIdx = 0;

  const renderPreview = () => {
    const cv = document.getElementById('charPreviewCanvas');
    if (!cv || typeof drawPixelCharacter !== 'function') return;
    const savedCtx = ctx;
    ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    const g = ctx.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, '#1e3a5f'); g.addColorStop(1, '#091122');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    const [fx, fy] = dirs[dirIdx];
    drawPixelCharacter(cv.width / 2, cv.height * 0.62, {
      scale: 2.3,
      skin: draft.skin,
      hair: draft.hair,
      hat: draft.hair,
      hairStyle: draft.hairStyle,
      shirt: draft.shirt,
      pants: draft.pants,
      faceX: fx,
      faceY: fy
    });
    ctx = savedCtx;
  };

  const renderSwatches = (elId, list, key) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = '';
    list.forEach(col => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cc-swatch' + (draft[key] === col ? ' active' : '');
      b.style.background = col;
      b.onclick = () => { draft[key] = col; renderAll(); };
      el.appendChild(b);
    });
  };

  const renderStyles = () => {
    const el = document.getElementById('ccHairStyles');
    if (!el) return;
    el.innerHTML = '';
    hairStyles.forEach(st => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cc-pill' + (draft.hairStyle === st.id ? ' active' : '');
      b.textContent = st.label;
      b.onclick = () => { draft.hairStyle = st.id; renderAll(); };
      el.appendChild(b);
    });
  };

  const renderAll = () => {
    renderSwatches('ccSkinSwatches', skins, 'skin');
    renderStyles();
    renderSwatches('ccHairColors', hairCols, 'hair');
    renderSwatches('ccShirtSwatches', shirtCols, 'shirt');
    renderSwatches('ccPantsSwatches', pantsCols, 'pants');
    renderPreview();
  };

  document.getElementById('ccRotateBtn').onclick = () => { dirIdx = (dirIdx + 1) % dirs.length; renderPreview(); };
  document.getElementById('ccRandomBtn').onclick = () => {
    draft.skin = skins[Math.floor(Math.random() * skins.length)];
    draft.hairStyle = hairStyles[Math.floor(Math.random() * hairStyles.length)].id;
    draft.hair = hairCols[Math.floor(Math.random() * hairCols.length)];
    draft.shirt = shirtCols[Math.floor(Math.random() * shirtCols.length)];
    draft.pants = pantsCols[Math.floor(Math.random() * pantsCols.length)];
    renderAll();
  };
  document.getElementById('ccCloseBtn').onclick = () => { modal.style.display = 'none'; };
  document.getElementById('ccStartBtn').onclick = () => {
    modal.style.display = 'none';
    window.startNewGame(draft);
  };

  renderAll();
  modal.style.display = 'flex';
};

function resize() { const sc = 0.78; canvas.width = Math.max(640, Math.floor(window.innerWidth * sc)); canvas.height = Math.max(360, Math.floor(window.innerHeight * sc)); }

document.addEventListener('DOMContentLoaded', () => { if (window.OnlineManager) OnlineManager.init(); });
window.onload = () => {
  resize(); window.addEventListener('resize', resize);
  setupMobileJoystick();
  document.querySelectorAll('.btn-hud').forEach(b => b.addEventListener('click', () => { AudioManager.init(); toggleMenuTab(b.dataset.menu); }));
  document.getElementById('minimapBtn').addEventListener('click', () => openMainMenu('map'));
  document.getElementById('compassBtn').addEventListener('click', () => {
    const modes = ['quest', 'boss', 'fruit', 'home'];
    const cur = state.compassMode || 'quest';
    state.compassMode = modes[(modes.indexOf(cur) + 1) % modes.length];
    AudioManager.play('click'); SaveManager.save();
    UIManager.toast(`Compass Mode: ${state.compassMode.toUpperCase()}`);
  });
  document.getElementById('interactPrompt').addEventListener('click', tryInteract);
  document.getElementById('modalCloseBtn').addEventListener('click', () => closeModal('mainModal'));
  document.getElementById('npcCloseBtn').addEventListener('click', () => closeModal('npcModal'));
  document.getElementById('gachaRevealClose').addEventListener('click', () => { document.getElementById('gachaRevealModal').style.display = 'none'; });
  document.getElementById('btnContinuePostEnd').addEventListener('click', () => { document.getElementById('endingScreen').style.display = 'none'; });

  const existing = SaveManager.load();
  const btnCont = document.getElementById('btnContinue');
  if (existing) {
    btnCont.style.display = 'block';
    btnCont.textContent = `Continue (Lv ${existing.level} ${existing.race})`;
    btnCont.onclick = () => { AudioManager.init(); startGameWithState(existing); };
  }
  document.getElementById('btnNewGame').onclick = () => { AudioManager.init(); window.openCharacterCreator(); };
  document.getElementById('btnImportTitle').onclick = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
    inp.onchange = (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { if (SaveManager.importJSON(rd.result)) startGameWithState(state); };
      rd.readAsText(f);
    };
    inp.click();
  };
  if (window.OnlineManager) OnlineManager.init();
  requestAnimationFrame(gameLoop);
};
