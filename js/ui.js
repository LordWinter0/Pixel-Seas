'use strict';
/* ===================== MAIN MENU UI ===================== */
let currentMenuTab = 'character';
const MENU_TABS = [
  { id:'profile',   label:'Profile [P]' },
  { id:'character', label:'Stats [Tab]' },
  { id:'inventory', label:'Bag [I]' },
  { id:'fruits',    label:'Fruit' },
  { id:'weapons',   label:'Weapons' },
  { id:'quests',    label:'Quests' },
  { id:'map',       label:'Map [M]' },
  { id:'collection',label:'Collection' },
  { id:'settings',  label:'Settings [Esc]' }
];

function openMainMenu(tabId = 'character') {
  currentMenuTab = tabId; renderMainMenu();
  document.getElementById('mainModal').classList.add('open');
}
function toggleMenuTab(tabId) {
  const m = document.getElementById('mainModal');
  if (m.classList.contains('open') && currentMenuTab === tabId) closeModal('mainModal');
  else openMainMenu(tabId);
}
window.toggleMenuTab = toggleMenuTab;
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function renderMainMenu() {
  document.getElementById('modalTabs').innerHTML = MENU_TABS.map(t => `<button class="tab-btn ${t.id===currentMenuTab?'active':''}" onclick="openMainMenu('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('modalTitle').textContent = MENU_TABS.find(t => t.id === currentMenuTab)?.label || 'Menu';
  const body = document.getElementById('modalBody');
  const d = getDerivedStats();
  const race = RACES[state.race];

  if (currentMenuTab === 'profile') {
    const mins = Math.floor((state.playtimeSec || 0) / 60);
    const totalBosses = Object.values(state.bossesDefeated || {}).reduce((a, b) => a + b, 0);
    const accName = state.equippedAccessory ? ACCESSORIES[state.equippedAccessory]?.name : 'None';
    const fName = state.equippedFruit ? FRUITS[state.equippedFruit]?.name : 'None';
    const bPct = Math.min(15, ((state.bounty || 0) / 2500000) * 15).toFixed(1);
    body.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>${race.icon} Pirate Profile</span><span class="lvl-badge">LV ${state.level}</span></div>
          <canvas id="charPreview" width="170" height="190" style="align-self:center;border-radius:10px;border:1px solid rgba(148,163,184,0.25);"></canvas>
          <div class="card-sub" style="text-align:center;"><b>${race.name} V${state.raceTier || 1}</b> · <b>$${state.beli.toLocaleString()}</b> Beli</div>
        </div>
        <div class="card">
          <div class="card-title"><span>${state.faction==='marine'?'⚓ Honor':'☠️ Bounty'} &amp; Loadout</span><span style="color:${state.faction==='marine'?'#93c5fd':'#fca5a5'};font-size:12px;">${(state.bounty || 0).toLocaleString()}</span></div>
          <div class="card-sub">
            <b>${state.faction==='marine'?'Honor':'Bounty'} Buff:</b> +${bPct}% All Damage<br>
            <b>Equipped Fruit:</b> ${fName}<br>
            <b>Fighting Style:</b> ${STYLES[state.equippedStyle]?.name || 'Combat'}<br>
            <b>Sword:</b> ${state.equippedSword ? (SWORDS[state.equippedSword]?.name + ((state.swordUpgrades?.[state.equippedSword]||0)>0 ? ' +' + state.swordUpgrades[state.equippedSword] : '')) : 'None'}<br>
            <b>Accessory:</b> ${accName}<br>
            <b>Race Ability [T]:</b> ${race.abilityName} (Lv ${race.unlockLv}+)<br>
            <b>Bosses Defeated:</b> ${totalBosses} · <b>Playtime:</b> ${mins}m
          </div>
        </div>
      </div>`;
  } else if (currentMenuTab === 'character') {
    body.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>${race.icon} Race: ${race.name} V${state.raceTier || 1}</span><span style="color:${race.color};font-size:11px;">Sea 1 (V1)</span></div>
          <canvas id="charPreview" width="170" height="190" style="align-self:center;border-radius:10px;border:2px solid var(--border-dim);"></canvas>
          <div class="card-sub">${race.desc}<br><br><span style="color:#94a3b8;">• ${race.tiers[1]}<br>• ${race.tiers[2]}<br>• ${race.tiers[3]}</span><br><br><b>Racial Ability [T]:</b> ${race.abilityName} (Lv ${race.unlockLv}+)</div>
        </div>
        <div class="card">
          <div class="card-title"><span>Combat Summary</span><span class="lvl-badge">LV ${state.level}</span></div>
          <div class="card-sub">
            Max HP: <b>${d.maxHp}</b> · Max Energy: <b>${d.maxEn}</b><br>
            Melee DMG: <b>${Math.floor(d.meleeDmg)}</b> · Sword DMG: <b>${Math.floor(d.swordDmg)}</b><br>
            Fruit Power: <b>${Math.floor(d.fruitPower)}</b> · Move Speed: <b>${Math.floor(d.speed)}</b><br>
            Enhancement Haki: <b>${state.haki.enhUnlocked?`Stage ${state.haki.enhLv} (${state.haki.enhActive?'ON':'OFF'})`:'Locked'}</b><br>
            Observation Haki: <b>${state.haki.obsUnlocked?`${state.haki.obsCharges}/${state.haki.obsMax} Dodges`:'Locked'}</b>
          </div>
        </div>
      </div>
      <div class="card" style="margin-top:12px;">
        <div class="card-title"><span>Stat Allocation (Starts at 1 · Scales Stats &amp; Haki Only)</span><span style="color:var(--accent-gold);">Available Points: ${state.statPoints}</span></div>
        <div class="grid-2" style="margin-top:6px;">
          ${['melee','defense','sword','fruit','gun'].map(st => `
            <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,0.28);padding:8px 10px;border-radius:8px;">
              <div><b style="text-transform:capitalize;">${st}</b><div style="font-size:11px;color:var(--text-dim);">Level ${state.stats[st]} / ${MAX_LEVEL}</div></div>
              <div style="display:flex;gap:4px;">
                <button class="btn btn-sm" onclick="allocStat('${st}',1)" ${state.statPoints<1||state.stats[st]>=MAX_LEVEL?'disabled':''}>+1</button>
                <button class="btn btn-sm" onclick="allocStat('${st}',10)" ${state.statPoints<10||state.stats[st]>=MAX_LEVEL?'disabled':''}>+10</button>
                <button class="btn btn-sm" onclick="allocStat('${st}',50)" ${state.statPoints<50||state.stats[st]>=MAX_LEVEL?'disabled':''}>+50</button>
                <button class="btn btn-sm btn-sec" onclick="allocStat('${st}',state.statPoints)" ${state.statPoints<1||state.stats[st]>=MAX_LEVEL?'disabled':''}>Max</button>
              </div>
            </div>`).join('')}
        </div>
      </div>
      <div class="card" style="margin-top:12px;">
        <div class="card-title"><span>🎖️ Titles</span><span style="color:var(--accent-gold);">${(typeof TITLES!=='undefined'?TITLES.filter(t=>t.check(state)).length:0)} / ${(typeof TITLES!=='undefined'?TITLES.length:0)} Unlocked</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
          ${(typeof TITLES !== 'undefined' ? TITLES.filter(t => t.check(state)).map(t => {
            const eq = state.equippedTitle === t.id;
            return `<button class="btn btn-sm ${eq?'':'btn-sec'}" style="border-color:${t.color};color:${eq?'#090d16':t.color};" onclick="state.equippedTitle='${eq?'':t.id}';SaveManager.save();renderMainMenu();">${eq?'✓ ':''}${t.name}</button>`;
          }).join('') : '')}
        </div>
      </div>
      <div class="card" style="margin-top:12px;">
        <div class="card-title"><span>💾 Loadout Presets (Gear + Stat Build)</span><span style="color:var(--text-dim);font-size:11px;">3 Slots</span></div>
        <div class="grid-3" style="margin-top:6px;">
          ${[0, 1, 2].map(i => {
            const lp = (state.loadouts && state.loadouts[i]) || null;
            return `<div class="card" style="padding:8px;">
              <div style="font-weight:800;font-size:12px;color:var(--accent-gold);">Slot ${i+1}${lp ? ` · ${lp.label}` : ' (Empty)'}</div>
              <div class="card-sub" style="font-size:10.5px;">${lp ? `${STYLES[lp.style]?.name||'Combat'} · ${lp.sword?SWORDS[lp.sword]?.name:'No Sword'} · ${lp.gun?GUNS[lp.gun]?.name:'No Gun'}` : 'Save your current gear & stats.'}</div>
              <div style="display:flex;gap:4px;margin-top:6px;">
                <button class="btn btn-sm btn-sec" onclick="saveLoadoutPreset(${i})">Save</button>
                <button class="btn btn-sm" onclick="loadLoadoutPreset(${i})" ${!lp?'disabled':''}>Load</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  } else if (currentMenuTab === 'inventory') {
    body.innerHTML = `<h4 style="margin:0 0 8px;color:var(--accent-gold);">Physical Blox Fruits (${state.physicalFruits.length})</h4>
      ${state.physicalFruits.length === 0 ? `<p class="card-sub">No physical fruits stored. Visit Zioles (Blox Fruit Gacha) at Jungle or Fountain City!</p>` : `<div class="grid-3">${state.physicalFruits.map(pf => {
        const f = FRUITS[pf.fruitKey];
        return `<div class="card"><div class="card-title"><span>${f.icon} ${f.name}</span><span style="color:${RARITY_COLORS[f.rarity]};font-size:10px;">${f.rarity}</span></div>
          <div class="card-sub">${f.cat} · Consuming replaces current fruit.</div>
          <div style="display:flex;gap:6px;"><button class="btn btn-sm" onclick="FruitManager.consumePhysicalFruit('${pf.id}'); renderMainMenu();">Consume</button><button class="btn btn-sm btn-sec" onclick="dropPhysicalFruit('${pf.id}'); renderMainMenu();">Drop</button></div></div>`;
      }).join('')}</div>`}
      <h4 style="margin:16px 0 8px;color:var(--accent-gold);">Accessories (${state.ownedAccessories.length})</h4>
      <div class="grid-3">${state.ownedAccessories.length===0?'<p class="card-sub">No accessories yet. Defeat bosses or visit Colosseum!</p>':state.ownedAccessories.map(ak=>{
        const a = ACCESSORIES[ak]; const eq = state.equippedAccessory === ak;
        return `<div class="card"><div class="card-title">${a.name}</div><div class="card-sub">${a.desc}</div>
          <button class="btn btn-sm ${eq?'btn-sec':''}" onclick="state.equippedAccessory='${eq?'':ak}'||null; if('${eq}'==='true') state.equippedAccessory=null; SaveManager.save(); renderMainMenu();">${eq?'Unequip':'Equip'}</button></div>`;
      }).join('')}</div>
      <h4 style="margin:16px 0 8px;color:var(--accent-gold);">Materials</h4>
      <div class="card"><div class="card-sub">${Object.keys(state.materials).length===0?'Defeat enemies, break trees/crates, or defeat bosses to gather materials.':Object.entries(state.materials).map(([k,v])=>`<b>${k}:</b> ${v}`).join(' · ')}</div></div>`;
  } else if (currentMenuTab === 'fruits') {
    if (!state.equippedFruit) {
      body.innerHTML = `<div class="card"><div class="card-title">No Blox Fruit Equipped</div><div class="card-sub">Buy a fruit directly from a <b>Blox Fruit Dealer</b> or roll a physical fruit from <b>Zioles (Gacha)</b> at Jungle!</div></div>`;
    } else {
      const f = FRUITS[state.equippedFruit]; const m = state.fruitMastery[state.equippedFruit] || { lv: 1, xp: 0 };
      const reqXp = masteryXpForLevel(m.lv);
      const keysArr = ['Z', 'X', 'C', 'V', 'F'];
      const fSkills = getFruitSkills(state.equippedFruit);
      const dragonSwitcher = state.equippedFruit === 'Dragon' ? `<div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
        <span style="font-size:12px;">Dragon Variant: <b style="color:#fbbf24;">${state.dragonVariant==='east'?'Eastern Dragon':'Western Dragon'}</b></span>
        <button class="btn btn-sm btn-sec" onclick="closeModal('mainModal'); window._pendingDragonAction=null; document.getElementById('dragonVariantModal').classList.add('open');">Switch East / West</button>
      </div>` : '';
      body.innerHTML = `<div class="card" style="margin-bottom:12px;">
        <div class="card-title"><span>${f.icon} ${f.name} Fruit</span><span style="color:${RARITY_COLORS[f.rarity]};">${f.rarity} · ${f.cat}</span></div>
        <div class="card-sub">Mastery Level: <b>${m.lv}</b> (${m.xp.toLocaleString()} / ${reqXp.toLocaleString()} XP) ${f.elemental?'· <b style="color:#38bdf8;">Elemental Immunity</b>':''} ${f.passive?`· <b>${f.passive}</b>`:''}${dragonSwitcher}</div>
      </div><div class="grid-2">${fSkills.map((s,i)=>`
        <div class="card" style="opacity:${m.lv>=s.req?1:0.55}">
          <div class="card-title"><span>[${keysArr[i]}] ${s.name}</span><span style="color:${m.lv>=s.req?'#4ade80':'#fbbf24'};">${m.lv>=s.req?'✓ Unlocked':'Mas. '+s.req}</span></div>
          <div class="card-sub">${s.desc}<br>Energy: ${s.en} · Cooldown: ${s.cd}s</div>
        </div>`).join('')}</div>`;
    }
  } else if (currentMenuTab === 'weapons') {
    body.innerHTML = `<h4 style="margin:0 0 8px;color:var(--accent-gold);">Owned Swords (${state.ownedSwords.length})</h4>
      <div class="grid-2">${state.ownedSwords.length===0?'<p class="card-sub">No swords owned. Buy Katana at Starter Pirate Island!</p>':state.ownedSwords.map(sk=>{
        const sw = SWORDS[sk]; const eq = state.equippedSword === sk;
        const m = state.swordMastery[sk] || { lv: 1, xp: 0 };
        const skHtml = (sw.skills||[]).map(s=>`<span style="color:${m.lv>=s.req?'#e2e8f0':'#64748b'};">[${s.key}] ${s.name} (Mas.${s.req})</span>`).join(' · ');
        const upg = (state.swordUpgrades && state.swordUpgrades[sk]) || 0;
        return `<div class="card"><div class="card-title"><span>⚔️ ${sw.name}${upg>0?` <b style="color:#fbbf24;">+${upg}</b>`:''}</span><span style="color:${RARITY_COLORS[sw.rarity]};font-size:10px;">${sw.rarity}</span></div>
          <div class="card-sub">DMG: <b>${sw.dmg}</b>${upg>0?` (+${upg*8}%)`:''} · Mastery: <b>Lv.${m.lv}</b> (${m.xp}/${masteryXpForLevel(m.lv)})<br>${skHtml}</div>
          <button class="btn btn-sm ${eq?'btn-sec':''}" onclick="state.equippedSword='${sk}'; state.activeMode='sword'; SaveManager.save(); renderMainMenu();">${eq?'Equipped':'Equip'}</button></div>`;
      }).join('')}</div>
      <h4 style="margin:16px 0 8px;color:var(--accent-gold);">Guns (${(state.ownedGuns||[]).length})</h4>
      <div class="grid-2">${(state.ownedGuns||[]).map(gk=>{
        const g = GUNS[gk]; const eq = state.equippedGun === gk; const m = (state.gunMastery||{})[gk] || { lv: 1, xp: 0 };
        const skHtml = g.skills.map(sk=>`<span style="color:${m.lv>=sk.req?'#e2e8f0':'#64748b'};">[${sk.key}] ${sk.name} (Mas.${sk.req})</span>`).join(' · ');
        return `<div class="card"><div class="card-title"><span>🔫 ${g.name}</span><span style="color:${RARITY_COLORS[g.rarity]};font-size:10px;">${g.rarity}</span></div>
          <div class="card-sub">DMG: <b>${g.dmg}</b> · Mastery: <b>Lv.${m.lv}</b><br>${skHtml}</div>
          <button class="btn btn-sm ${eq?'btn-sec':''}" onclick="state.equippedGun='${gk}'; state.activeMode='gun'; SaveManager.save(); renderMainMenu();">${eq?'Equipped':'Equip'}</button></div>`;
      }).join('') || '<div class="card-sub">No guns yet. Visit a Gunsmith, or defeat bosses for rare drops.</div>'}</div>
      <h4 style="margin:16px 0 8px;color:var(--accent-gold);">Fighting Styles (${state.ownedStyles.length})</h4>
      <div class="grid-2">${state.ownedStyles.map(sk=>{
        const st = STYLES[sk]; const eq = state.equippedStyle === sk;
        const m = state.styleMastery[sk] || { lv: 1, xp: 0 };
        const skHtml = (st.skills||[]).map(s=>`<span style="color:${m.lv>=s.req?'#e2e8f0':'#64748b'};">[${s.key}] ${s.name} (Mas.${s.req})</span>`).join(' · ');
        return `<div class="card"><div class="card-title"><span>🥋 ${st.name}</span><span>DMG: ${st.dmg}</span></div>
          <div class="card-sub">Mastery: <b>Lv.${m.lv}</b> (${m.xp}/${masteryXpForLevel(m.lv)})<br>${skHtml}</div>
          <button class="btn btn-sm ${eq?'btn-sec':''}" onclick="state.equippedStyle='${sk}'; state.activeMode='style'; SaveManager.save(); renderMainMenu();">${eq?'Equipped':'Equip'}</button></div>`;
      }).join('')}</div>`;
  } else if (currentMenuTab === 'quests') {
    const aq = state.activeQuest ? QUESTS.find(q => q.id === state.activeQuest.id) : null;
    body.innerHTML = `${aq ? `<div class="card" style="margin-bottom:12px;border-color:var(--accent-gold);">
      <div class="card-title"><span>Active: ${aq.name}</span><span>${state.activeQuest.kills}/${aq.req}</span></div>
      <div class="card-sub">${aq.desc}</div>
      <button class="btn btn-danger btn-sm" style="align-self:flex-start;" onclick="state.activeQuest=null; renderMainMenu();">Abandon Quest</button>
    </div>` : ''}
    <div class="grid-2">${QUESTS.filter(q => (q.sea || 1) === (state.currentSea || 1)).map(q=>{
      const done = state.completedQuests.includes(q.id); const isl = ISLANDS.find(i => i.id === q.island);
      return `<div class="card" style="opacity:${state.level>=q.lv?1:0.65}">
        <div class="card-title"><span>${q.name}</span><span style="font-size:11px;color:var(--accent-gold);">Lv ${q.lv}</span></div>
        <div class="card-sub">${isl ? isl.name : ''} · ${q.desc} ${done?'<b style="color:#4ade80;">✓ Done</b>':''}</div>
      </div>`;
    }).join('')}</div>`;
  } else if (currentMenuTab === 'map') {
    body.innerHTML = `<canvas id="worldMapCanvas" width="800" height="420"></canvas>
      <div id="mapDetailBox" style="margin-top:10px;font-size:12px;color:var(--text-dim);">Click any discovered island on the map to inspect its level range and bosses. Green = Discovered · Gray = Undiscovered · Gold Dot = You.</div>`;
    setTimeout(drawWorldMap, 20);
  } else if (currentMenuTab === 'collection') {
    body.innerHTML = `<div class="grid-2">
      <div class="card"><div class="card-title">Islands Explored</div><div class="card-sub">${state.discoveredIslands.length} / ${ISLANDS.length} ${state.currentSea===2?'Second':'First'} Sea Islands</div></div>
      <div class="card"><div class="card-title">Fruits Discovered</div><div class="card-sub">${state.fruitsDiscovered.length} / ${Object.keys(FRUITS).length} Blox Fruits</div></div>
      <div class="card"><div class="card-title">Swords Collected</div><div class="card-sub">${state.ownedSwords.length} / ${Object.keys(SWORDS).length} Swords</div></div>
      <div class="card"><div class="card-title">Guns Collected</div><div class="card-sub">${(state.ownedGuns || []).length} / ${Object.keys(GUNS).length} Guns</div></div>
      <div class="card"><div class="card-title">Fighting Styles</div><div class="card-sub">${state.ownedStyles.length} / ${Object.keys(STYLES).length} Styles</div></div>
      <div class="card"><div class="card-title">Bosses Defeated</div><div class="card-sub">${Object.keys(state.bossesDefeated).length} / ${Object.keys(BOSS_TYPES).length} Unique Bosses</div></div>
    </div>`;
  } else if (currentMenuTab === 'settings') {
    body.innerHTML = `<div class="grid-2">
      <div class="card"><div class="card-title">Audio &amp; Controls</div>
        <label style="font-size:12px;display:flex;align-items:center;gap:8px;margin:4px 0;"><input type="checkbox" ${state.settings.muted?'checked':''} onchange="state.settings.muted=this.checked; AudioManager.muted=this.checked; SaveManager.save();"> Mute Sound Effects</label>
        <label style="font-size:12px;display:flex;align-items:center;gap:8px;margin:4px 0;"><input type="checkbox" ${state.settings.particles?'checked':''} onchange="state.settings.particles=this.checked; SaveManager.save();"> High Particle Effects</label>
        <label style="font-size:12px;display:flex;align-items:center;gap:8px;margin:4px 0;"><input type="checkbox" ${state.settings.remoteVfx!==false?'checked':''} onchange="state.settings.remoteVfx=this.checked; SaveManager.save();"> Show Other Players' VFX</label>
        <div style="margin-top:6px;"><span style="font-size:12px;">Mobile Touch Controls:</span>
          <select onchange="state.settings.mobileControls=this.value; updateMobileVisibility(); SaveManager.save();" style="background:#111;color:#fff;border:1px solid #444;padding:4px;border-radius:5px;margin-left:6px;">
            <option value="auto" ${state.settings.mobileControls==='auto'?'selected':''}>Auto</option>
            <option value="on" ${state.settings.mobileControls==='on'?'selected':''}>Always On</option>
            <option value="off" ${state.settings.mobileControls==='off'?'selected':''}>Off</option>
          </select>
        </div>
      </div>
      <div class="card"><div class="card-title">Save Data</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
          <button class="btn btn-sm" onclick="SaveManager.save(false)">Save Now</button>
          <button class="btn btn-sm btn-sec" onclick="exportSaveToBox()">Export JSON</button>
          <button class="btn btn-sm btn-sec" onclick="importSaveFromBox()">Import JSON</button>
          <button class="btn btn-sm btn-danger" onclick="if(document.getElementById('confirmReset').style.display==='block'){startNewGame(); closeModal('mainModal');}else{document.getElementById('confirmReset').style.display='block';}">New Game</button>
        </div>
        <div id="confirmReset" style="display:none;color:#fca5a5;font-size:11px;margin-top:4px;">Click "New Game" again to confirm wiping current progress.</div>
        <textarea id="saveJsonBox" placeholder="Paste Save JSON here to import, or click Export JSON..." style="width:100%;height:70px;margin-top:8px;background:#090d16;color:#cbd5e1;border:1px solid #334155;border-radius:6px;font-size:11px;padding:6px;"></textarea>
      </div>
      <div class="card" style="grid-column:1 / -1;"><div class="card-title"><span>⚡ Auto-Farm &amp; Max Level</span><span style="font-size:11px;color:${window._autoFarm?'#4ade80':'#94a3b8'};">${window._autoFarm?'RUNNING':'OFF'}</span></div>
        <div class="card-sub">Automatically accepts your best quest, brings enemies in front of you, farms XP until Lv.${MAX_LEVEL}, or lets you jump straight to Max Level.</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
          <button class="btn btn-sm ${window._autoFarm?'btn-danger':''}" onclick="toggleAutoFarm(); renderMainMenu();">${window._autoFarm?'Stop Auto-Farm':'Start Auto-Farm (Bring + Max Lv)'}</button>
          <button class="btn btn-sm btn-sec" onclick="instantMaxLevel(); renderMainMenu();">Instant Max Level (Lv.${MAX_LEVEL})</button>
          <button class="btn btn-sm ${state.debugSpeed?'':'btn-sec'}" onclick="state.debugSpeed=!state.debugSpeed; SaveManager.save(); UIManager.toast('Max Speed: '+(state.debugSpeed?'ON':'OFF')); renderMainMenu();">Max Speed: ${state.debugSpeed?'ON':'OFF'}</button>
          <button class="btn btn-sm btn-sec" onclick="state.beli=999999999; Object.keys(FRUITS).forEach(k=>state.fruitMastery[k]={lv:600,xp:0}); SaveManager.save(); UIManager.toast('Max Beli & All Fruit Mastery Lv.600!'); renderMainMenu();">Max Beli &amp; Fruit Mastery</button>
        </div>
      </div>
    </div>`;
  }
  if (currentMenuTab === 'character' || currentMenuTab === 'profile') setTimeout(() => { const el = document.getElementById('charPreview'); if (el) drawPortrait(el, 2.6, 128); }, 0);
}

window.debugTeleport = (id) => {
  const isl = ISLANDS.find(i => i.id === id);
  if (!isl) return;
  state.tutorialPhase = false; if (!state.faction) state.faction = 'pirate';
  player.x = isl.x; player.y = isl.y + 80;
  state.x = player.x; state.y = player.y;
  closeModal('mainModal');
  UIManager.toast(`Teleported to ${isl.name}`);
};
window.saveLoadoutPreset = (idx) => {
  state.loadouts = state.loadouts || [null, null, null];
  const lbl = state.equippedFruit ? FRUITS[state.equippedFruit].name : (STYLES[state.equippedStyle]?.name || 'Build');
  state.loadouts[idx] = {
    label: lbl,
    style: state.equippedStyle,
    sword: state.equippedSword,
    gun: state.equippedGun,
    accessory: state.equippedAccessory,
    activeMode: state.activeMode,
    hakiColor: state.hakiColor || 'Default',
    title: state.equippedTitle || '',
    stats: Object.assign({}, state.stats)
  };
  AudioManager.play('click'); SaveManager.save(); UIManager.toast(`Saved Loadout Slot ${idx + 1}!`); renderMainMenu();
};
window.loadLoadoutPreset = (idx) => {
  const lp = state.loadouts && state.loadouts[idx]; if (!lp) return;
  if (lp.style && state.ownedStyles.includes(lp.style)) state.equippedStyle = lp.style;
  if (lp.sword && state.ownedSwords.includes(lp.sword)) state.equippedSword = lp.sword;
  if (lp.gun && (state.ownedGuns || []).includes(lp.gun)) state.equippedGun = lp.gun;
  if (!lp.accessory || state.ownedAccessories.includes(lp.accessory)) state.equippedAccessory = lp.accessory || null;
  if (lp.hakiColor && (state.ownedHakiColors || ['Default']).includes(lp.hakiColor)) state.hakiColor = lp.hakiColor;
  if (lp.title !== undefined) state.equippedTitle = lp.title;
  if (lp.activeMode) state.activeMode = lp.activeMode;
  if (lp.stats) {
    let pool = (state.statPoints || 0);
    ['melee','defense','sword','fruit','gun'].forEach(k => { pool += Math.max(0, (state.stats[k] || 1) - 1); state.stats[k] = 1; });
    ['melee','defense','sword','fruit','gun'].forEach(k => {
      const want = Math.min(MAX_LEVEL - 1, Math.max(0, (lp.stats[k] || 1) - 1));
      const put = Math.min(pool, want);
      state.stats[k] += put; pool -= put;
    });
    state.statPoints = pool;
  }
  AudioManager.play('levelup'); SaveManager.save(); UIManager.toast(`Loaded Preset ${idx + 1}: ${lp.label}!`); renderMainMenu();
};
window.openMainMenu = openMainMenu;
window.closeModal = closeModal;
window.allocStat = (stat, amt) => {
  if (!state.stats[stat]) state.stats[stat] = 1;
  const room = Math.max(0, MAX_LEVEL - state.stats[stat]);
  const n = Math.min(amt, state.statPoints, room);
  if (n <= 0) { if (room <= 0) UIManager.toast(`${stat.toUpperCase()} is already at Max (${MAX_LEVEL})!`); return; }
  state.stats[stat] += n; state.statPoints -= n;
  if (state.tutorialPhase && state.tutorialStep === 2 && state.statPoints === 0) advanceTutorial(2);
  AudioManager.play('click'); SaveManager.save(); renderMainMenu();
};
window.exportSaveToBox = () => { const box = document.getElementById('saveJsonBox'); if (box) { box.value = SaveManager.exportJSON(); box.select(); } };
window.importSaveFromBox = () => {
  const box = document.getElementById('saveJsonBox');
  if (box && box.value.trim() && SaveManager.importJSON(box.value.trim())) { player.x = state.x; player.y = state.y; renderMainMenu(); }
};

function drawWorldMap() {
  const mc = document.getElementById('worldMapCanvas'); if (!mc) return;
  const mctx = mc.getContext('2d');
  const W = mc.width, H = mc.height;
  const sx = W / WORLD_W, sy = H / WORLD_H;

  // Deep ocean radial gradient + nautical grid
  const og = mctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.65);
  og.addColorStop(0, '#0c3b66'); og.addColorStop(0.6, '#072647'); og.addColorStop(1, '#041428');
  mctx.fillStyle = og; mctx.fillRect(0, 0, W, H);

  mctx.strokeStyle = 'rgba(125, 211, 252, 0.08)'; mctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 48) { mctx.beginPath(); mctx.moveTo(gx, 0); mctx.lineTo(gx, H); mctx.stroke(); }
  for (let gy = 0; gy < H; gy += 48) { mctx.beginPath(); mctx.moveTo(0, gy); mctx.lineTo(W, gy); mctx.stroke(); }

  // Subtle First Sea progression route line between islands (sorted by min level)
  const route = [...ISLANDS].filter(i => i.id !== 'starter_marine' && i.id !== 'middle_town').sort((a, b) => a.lv[0] - b.lv[0]);
  mctx.save();
  mctx.setLineDash([5, 5]);
  mctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  mctx.lineWidth = 1.5;
  mctx.beginPath();
  route.forEach((isl, idx) => {
    const ix = isl.x * sx, iy = isl.y * sy;
    if (idx === 0) mctx.moveTo(ix, iy); else mctx.lineTo(ix, iy);
  });
  mctx.stroke();
  mctx.restore();

  // Draw islands with shallow-water aura, sand shoreline, biome fill, and level badge
  ISLANDS.forEach(isl => {
    const disc = state.discoveredIslands.includes(isl.id);
    const ix = isl.x * sx, iy = isl.y * sy, rr = Math.max(12, isl.r * sx);
    if (isl.subIslands) {
      isl.subIslands.forEach(sub => {
        const subX = (isl.x + sub.ox) * sx, subY = (isl.y + sub.oy) * sy, subR = Math.max(5, sub.r * sx);
        mctx.beginPath(); RPG2.coast(mctx, subX, subY, subR + 2, 0, Math.PI * 2);
        mctx.fillStyle = disc ? isl.color : '#1e293b'; mctx.fill();
        mctx.beginPath(); RPG2.coast(mctx, subX, subY, subR - 1, 0, Math.PI * 2);
        mctx.fillStyle = disc ? isl.grass : '#334155'; mctx.fill();
      });
    }

    // Shallow water reef glow
    mctx.beginPath(); RPG2.coast(mctx, ix, iy, rr + 5, 0, Math.PI * 2);
    mctx.fillStyle = disc ? 'rgba(56, 189, 248, 0.18)' : 'rgba(51, 65, 85, 0.15)'; mctx.fill();

    // Sand / cloud rim
    mctx.beginPath(); RPG2.coast(mctx, ix, iy, rr + 2, 0, Math.PI * 2);
    mctx.fillStyle = disc ? isl.color : '#1e293b'; mctx.fill();

    // Inner biome fill
    mctx.beginPath(); RPG2.coast(mctx, ix, iy, rr - 1, 0, Math.PI * 2);
    mctx.fillStyle = disc ? isl.grass : '#334155'; mctx.fill();
    mctx.strokeStyle = disc ? '#fbbf24' : '#475569'; mctx.lineWidth = 1.5; mctx.stroke();

    // Boss crown dot if island has a boss
    const hasBoss = Object.values(BOSS_TYPES).some(b => b.island === isl.id);
    if (disc && hasBoss) {
      mctx.beginPath(); mctx.arc(ix + rr * 0.65, iy - rr * 0.65, 3.5, 0, Math.PI * 2);
      mctx.fillStyle = '#ef4444'; mctx.fill(); mctx.strokeStyle = '#fff'; mctx.lineWidth = 1; mctx.stroke();
    }

    // Island label + level range
    mctx.font = 'bold 10px sans-serif'; mctx.textAlign = 'center';
    const label = disc ? isl.name : '???';
    mctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
    mctx.fillText(label, ix + 1, iy - rr - 4);
    mctx.fillStyle = disc ? '#f8fafc' : '#94a3b8';
    mctx.fillText(label, ix, iy - rr - 5);
    if (disc) {
      mctx.font = '9px sans-serif'; mctx.fillStyle = '#fde047';
      mctx.fillText(`Lv.${isl.lv[0]}-${isl.lv[1]}`, ix, iy + rr + 10);
    }
  });

  // Compass rose (top-right)
  const cxR = W - 36, cyR = 36;
  mctx.save();
  mctx.beginPath(); mctx.arc(cxR, cyR, 20, 0, Math.PI * 2);
  mctx.fillStyle = 'rgba(15, 23, 42, 0.7)'; mctx.fill();
  mctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'; mctx.lineWidth = 1.5; mctx.stroke();
  mctx.fillStyle = '#fbbf24'; mctx.font = 'bold 10px sans-serif'; mctx.textAlign = 'center';
  mctx.fillText('N', cxR, cyR - 9);
  mctx.fillStyle = '#94a3b8'; mctx.font = '8px sans-serif';
  mctx.fillText('S', cxR, cyR + 16); mctx.fillText('W', cxR - 12, cyR + 3); mctx.fillText('E', cxR + 12, cyR + 3);
  mctx.restore();

  // Player marker with heading arrow
  const pxPos = player.x * sx, pyPos = player.y * sy;
  const pAng = Math.atan2(player.dirY, player.dirX);
  mctx.save();
  mctx.translate(pxPos, pyPos);
  mctx.rotate(pAng);
  mctx.beginPath(); mctx.moveTo(8, 0); mctx.lineTo(-5, -5); mctx.lineTo(-3, 0); mctx.lineTo(-5, 5); mctx.closePath();
  mctx.fillStyle = '#fde047'; mctx.fill(); mctx.strokeStyle = '#000'; mctx.lineWidth = 1.5; mctx.stroke();
  mctx.restore();

  mc.onclick = (e) => {
    const r = mc.getBoundingClientRect();
    const cx = (e.clientX - r.left) * (mc.width / r.width), cy = (e.clientY - r.top) * (mc.height / r.height);
    const hit = ISLANDS.find(isl => Math.hypot(isl.x * sx - cx, isl.y * sy - cy) <= Math.max(18, isl.r * sx));
    const box = document.getElementById('mapDetailBox');
    if (hit && box) {
      const bosses = Object.values(BOSS_TYPES).filter(b => b.island === hit.id).map(b => `${b.name} (Lv ${b.lv})`).join(', ');
      box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div><b style="color:var(--accent-gold);">${hit.name}</b> (Lv ${hit.lv[0]}–${hit.lv[1]}) — ${hit.desc} ${bosses?`<br>Bosses: <b style="color:#fca5a5;">${bosses}</b>`:''}</div>
        <button class="btn btn-sm" onclick="debugTeleport('${hit.id}')">Teleport Here</button>
      </div>`;
    }
  };
}

let _lastHotbarHtml = '', _lastSkillHtml = '', _lastMasteryHtml = '', _lastFruitMeterHtml = '', _lastPortraitKey = '', _minimapTick = 0;
const UIManager = {
  toast(msg) {
    const c = document.getElementById('toastContainer');
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    c.appendChild(el); setTimeout(() => el.remove(), 3000);
  },
  showEnding() {
    const es = document.getElementById('endingStats'); const mins = Math.floor(state.playtimeSec / 60);
    es.innerHTML = `
      <div class="card"><div class="card-title">Final Level</div><div class="card-sub">${state.level} / 700</div></div>
      <div class="card"><div class="card-title">Total Beli Earned</div><div class="card-sub">$${state.totalBeliEarned.toLocaleString()}</div></div>
      <div class="card"><div class="card-title">Bosses Defeated</div><div class="card-sub">${Object.values(state.bossesDefeated).reduce((a,b)=>a+b,0)} total (${Object.keys(state.bossesDefeated).length}/${Object.keys(BOSS_TYPES).length} unique)</div></div>
      <div class="card"><div class="card-title">Collection</div><div class="card-sub">Fruits: ${state.fruitsDiscovered.length}/${Object.keys(FRUITS).length} · Swords: ${state.ownedSwords.length}/${Object.keys(SWORDS).length} · Guns: ${(state.ownedGuns||[]).length}/${Object.keys(GUNS).length} · Styles: ${state.ownedStyles.length}/${Object.keys(STYLES).length}</div></div>
      <div class="card"><div class="card-title">Islands Explored</div><div class="card-sub">${state.discoveredIslands.length} / ${ISLANDS.length}</div></div>
      <div class="card"><div class="card-title">Playtime</div><div class="card-sub">${mins}m ${Math.floor(state.playtimeSec%60)}s</div></div>`;
    document.getElementById('endingScreen').style.display = 'flex';
  },
  _lastHudAt: 0,
  updateHUD(force = false) {
    if (!state) return;
    const _nowHud = performance.now();
    if (!force && _nowHud - this._lastHudAt < 85) return;
    this._lastHudAt = _nowHud;
    const d = getDerivedStats();
    const pKey = `${state.race}_${state.equippedAccessory||''}_${state.haki.enhActive}_${player.buddhaForm}`;
    if (pKey !== _lastPortraitKey) { _lastPortraitKey = pKey; drawPortrait(document.getElementById('hudPortrait'), 1.45, 38); }
    document.getElementById('hudLevel').textContent = `Lv. ${state.level}`;
    document.getElementById('hudRace').textContent = `${state.race} V${state.raceTier || 1}`;
    document.getElementById('hudBeli').textContent = `$${state.beli.toLocaleString()}` + ((state.currentSea === 2 || (state.fragments || 0) > 0) ? ` · 🟣 ${(state.fragments || 0).toLocaleString()}ƒ` : '');
    document.getElementById('barHp').style.width = `${Math.max(0, (state.hp / d.maxHp)*100)}%`;
    document.getElementById('lblHp').textContent = `Health ${Math.floor(state.hp).toLocaleString()} / ${d.maxHp.toLocaleString()}`;
    document.getElementById('barEn').style.width = `${Math.max(0, (state.energy / d.maxEn)*100)}%`;
    document.getElementById('lblEn').textContent = `Energy ${Math.floor(state.energy).toLocaleString()} / ${d.maxEn.toLocaleString()}`;
    const reqXp = xpForLevel(state.level);
    document.getElementById('barXp').style.width = `${state.level>=MAX_LEVEL?100:Math.min(100,(state.xp/reqXp)*100)}%`;
    document.getElementById('lblXp').textContent = state.level >= MAX_LEVEL ? `MAX LEVEL ${MAX_LEVEL}` : `${state.xp.toLocaleString()} / ${reqXp.toLocaleString()}`;

    const hakiTxt = state.haki.enhUnlocked ? `Aura ${state.haki.enhActive?'ON':'OFF'}` : 'Aura Locked';
    const obsTxt = state.haki.obsUnlocked ? ` · Instinct ${state.haki.obsActive?state.haki.obsCharges+'/'+state.haki.obsMax:'OFF'}` : '';
    const timeTxt = window.isFullMoon ? ' · 🌕 Full Moon' : (window.isNightTime ? ' · 🌙 Night' : ' · ☀️ Day');
    document.getElementById('hudHakiStatus').textContent = hakiTxt + obsTxt + timeTxt;
    const actInfo = getActiveToolInfo();
    document.getElementById('hudActiveTool').textContent = `${actInfo.def.name} (Mas. ${actInfo.m.lv})`;
    document.getElementById('statDot').style.display = state.statPoints > 0 ? 'inline-block' : 'none';

    const isl = getCurrentIsland();
    const islEl = document.getElementById('hudIsland');
    if (bossRush.active) {
      islEl.innerHTML = `<Boss Rush Arena> <span class="island-sub">⚔️ Wave ${Math.min(bossRush.idx + 1, bossRush.queue.length)} / ${bossRush.queue.length}</span>`;
    } else if (isl) {
      islEl.innerHTML = `<${isl.name}> <span class="island-sub">${isl.id==='tutorial_cove'?'(Tutorial)':`Lv.${isl.lv[0]}–${isl.lv[1]}`}</span>`;
    } else {
      islEl.innerHTML = `<First Sea Ocean> <span class="island-sub">${state.inBoat?'⛵ Sailing':'🌊 At Sea'}</span>`;
    }

    // Interactive Compass with Mode Switcher (quest / boss / fruit / home)
    const cMode = state.compassMode || 'quest';
    let cTarget = null, cLabel = 'First Sea', cEmpty = 'Exploring';
    if (cMode === 'boss') {
      const liveBosses = enemies.filter(e => e.isBoss && e.respawn === 0);
      if (liveBosses.length) {
        cTarget = liveBosses.sort((a,b) => Math.hypot(a.x-player.x,a.y-player.y) - Math.hypot(b.x-player.x,b.y-player.y))[0];
        cLabel = `[Boss] ${cTarget.name}`;
      } else {
        cLabel = '[Boss] None Alive'; cEmpty = 'Waiting Respawn';
      }
    } else if (cMode === 'fruit') {
      if (worldFruits.length) {
        cTarget = [...worldFruits].sort((a,b) => Math.hypot(a.x-player.x,a.y-player.y) - Math.hypot(b.x-player.x,b.y-player.y))[0];
        cLabel = `[Fruit] ${FRUITS[cTarget.fruitKey]?.name || 'Devil Fruit'}`;
      } else {
        cLabel = '[Fruit] None Spawned'; cEmpty = 'Spawns every 90s';
      }
    } else if (cMode === 'home') {
      const hIsl = ISLANDS.find(i => i.id === (state.spawnIsland || 'starter_pirate')) || ISLANDS[0];
      cTarget = hIsl;
      cLabel = `[Home] ${hIsl.name}`;
    } else if (state.activeQuest) {
      const q = QUESTS.find(x => x.id === state.activeQuest.id);
      if (q) {
        const liveEnemy = enemies.find(e => e.typeKey === q.target && e.respawn === 0);
        const qIsl = ISLANDS.find(i => i.id === q.island);
        cTarget = liveEnemy || qIsl;
        cLabel = `[Quest] ${q.name}`;
      }
    } else if (state.tutorialPhase) {
      const ferry = npcs.find(n => n.role === 'tutorial_depart');
      cTarget = ferry || TUTORIAL_ISLAND;
      cLabel = '[Quest] Tutorial Goal';
    } else {
      const rec = ISLANDS.filter(i => i.lv[0] <= state.level + 10).sort((a,b) => b.lv[0] - a.lv[0])[0] || ISLANDS[0];
      cTarget = rec;
      cLabel = `[Quest] ${rec.name}`;
    }
    if (cTarget) {
      const angDeg = Math.atan2(cTarget.y - player.y, cTarget.x - player.x) * (180 / Math.PI) + 90;
      const distM = Math.round(Math.hypot(cTarget.x - player.x, cTarget.y - player.y));
      document.getElementById('compassNeedle').style.transform = `rotate(${angDeg.toFixed(1)}deg)`;
      document.getElementById('compassTarget').textContent = cLabel;
      document.getElementById('compassDist').textContent = distM < 80 ? 'Arrived!' : `${distM.toLocaleString()}m away`;
    } else {
      document.getElementById('compassTarget').textContent = cLabel;
      document.getElementById('compassDist').textContent = cEmpty;
    }
    const qtAutoEl = document.getElementById('qtAutoRepeat');
    if (qtAutoEl) qtAutoEl.checked = !!state.autoRepeatQuest;

    if (state.activeQuest) {
      const q = QUESTS.find(x => x.id === state.activeQuest.id);
      document.getElementById('qtName').textContent = q.name;
      document.getElementById('qtProg').textContent = `${state.activeQuest.kills}/${q.req}`;
      document.getElementById('qtDesc').textContent = q.desc;
    } else {
      document.getElementById('qtName').textContent = 'No Active Quest';
      document.getElementById('qtProg').textContent = '';
      document.getElementById('qtDesc').textContent = state.tutorialPhase ? 'Follow the Tutorial Phase below.' : 'Talk to a Quest Giver [E] on any island.';
    }

    const tutBox = document.getElementById('tutorialBox');
    if (state.tutorialPhase && state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length) {
      const ts = TUTORIAL_STEPS[state.tutorialStep];
      tutBox.style.display = 'block';
      document.getElementById('tutTitle').textContent = ts.title;
      document.getElementById('tutDesc').innerHTML = ts.desc;
      document.getElementById('tutHint').textContent = ts.hint;
    } else {
      tutBox.style.display = 'none';
    }

    const nearBoss = enemies.find(e => e.isBoss && e.respawn === 0 && Math.hypot(e.x - player.x, e.y - player.y) < 580);
    const bBox = document.getElementById('bossBarBox');
    if (nearBoss) {
      bBox.style.display = 'block';
      document.getElementById('bossBarName').textContent = `☠️ ${nearBoss.name} (Lv ${nearBoss.lv})`;
      const stIcons = [];
      if (nearBoss.statuses) {
        if (nearBoss.statuses.burn > 0) stIcons.push('🔥 BURN');
        if (nearBoss.statuses.freeze > 0) stIcons.push('❄️ FREEZE');
        if (nearBoss.statuses.poison > 0) stIcons.push('☠️ POISON');
        if (nearBoss.statuses.shock > 0) stIcons.push('⚡ SHOCK');
      }
      const bStEl = document.getElementById('bossBarStatuses');
      if (bStEl) bStEl.textContent = stIcons.join(' ');
      document.getElementById('bossBarHp').textContent = `${Math.floor(nearBoss.hp).toLocaleString()} / ${nearBoss.maxHp.toLocaleString()}`;
      document.getElementById('bossBarFill').style.width = `${(nearBoss.hp / nearBoss.maxHp)*100}%`;
      if (!nearBoss.announced) { nearBoss.announced = true; AudioManager.play('boss'); UIManager.toast(`BOSS ENCOUNTER: ${nearBoss.name}!`); }
    } else {
      bBox.style.display = 'none';
    }

    const inter = getNearestInteractable();
    const pr = document.getElementById('interactPrompt');
    if (inter) {
      pr.style.display = 'block';
      const _pLbl = {
        chest: `Press [E] to Open ${inter.obj.tier?.toUpperCase() || ''} Chest`,
        npc: `Press [E] to Talk to ${inter.obj.name}`,
        fruit: `Press [E] to Pick Up ${FRUITS[inter.obj.fruitKey]?.name || 'Blox Fruit'}`,
        prop: `Press [E] to Use ${inter.obj.label || 'Object'}`,
        enter_zone: `Press [E] to Enter ${inter.obj.label || 'Secret Room'}`,
        exit_zone: `Press [E] to Exit ${inter.obj.label || 'Secret Room'}`,
        puzzle: `Press [E] to Interact (${inter.obj.label || 'Puzzle'})`,
        boss_rush_exit: `Press [E] to Exit Boss Rush Arena`
      };
      pr.textContent = _pLbl[inter.type] || 'Press [E] to Interact';
    } else {
      pr.style.display = 'none';
    }

    // Utility pills
        document.getElementById('utilQCd').textContent = player.cds.q > 0 ? `${player.cds.q.toFixed(1)}s` : '';
    const _pf = document.getElementById('pillFlash'); if (_pf) _pf.style.display = state.haki.flashUnlocked ? 'flex' : 'none';
    const _pb = document.getElementById('pillBoat'); if (_pb) _pb.style.display = (state.ownedBoats && state.ownedBoats.length > 0) ? 'flex' : 'none';
    const _pr = document.getElementById('pillRace'); if (_pr) _pr.style.display = state.level >= RACES[state.race].unlockLv ? 'flex' : 'none';
    const hb = document.getElementById('hudBounty'); if (hb) { hb.textContent = `${state.faction==='marine'?'⚓':'☠️'} ${(state.bounty || 0).toLocaleString()} ${state.faction==='marine'?'Honor':'Bounty'}`; hb.style.color = state.faction==='marine' ? '#93c5fd' : '#fca5a5'; }
    const dEl = document.getElementById('utilDashCd'); if (dEl) dEl.textContent = player.cds.dash > 0 ? player.cds.dash.toFixed(1)+'s' : '';
    const cb = document.getElementById('comboBadge');
    if (cb) {
      if (player.hitStreak >= 2 && player.comboTimer > 0) {
        cb.style.display = 'inline-block';
        cb.textContent = `${player.hitStreak} HIT COMBO · ${Math.floor(player.comboDmg || 0).toLocaleString()} DMG!`;
      } else cb.style.display = 'none';
    }
    document.getElementById('utilRCd').textContent = player.cds.r > 0 ? `${player.cds.r.toFixed(1)}s` : '';
    document.getElementById('utilBoatLbl').textContent = state.inBoat ? `Disembark (${Math.ceil(player.boatHp||0)}/${player.boatMaxHp||200})` : 'Boat';

    // Bottom-Right Mastery & Moveset Panel
    const act = getActiveToolInfo();
    const reqMastXp = masteryXpForLevel(act.m.lv);
    const mastPct = act.m.lv >= 600 ? 100 : Math.min(100, (act.m.xp / reqMastXp) * 100);
    const mastHtml = `
      <div class="mastery-head"><span>Mastery ${act.m.lv}</span><span class="mastery-xp-txt">${act.m.xp.toLocaleString()} / ${reqMastXp.toLocaleString()}</span></div>
      <div class="mastery-bar-bg"><div class="mastery-bar-fill" style="width:${mastPct}%"></div></div>`;
    if (mastHtml !== _lastMasteryHtml) {
      _lastMasteryHtml = mastHtml;
      document.getElementById('masteryStrip').innerHTML = mastHtml;
    }
    const bannerEl = document.getElementById('activeToolBanner');
    bannerEl.textContent = act.def.name.toUpperCase();
    bannerEl.style.color = act.def.color || '#fde047';

    const stMast = state.styleMastery[state.equippedStyle]?.lv || 1;
    const frMast = state.equippedFruit ? (state.fruitMastery[state.equippedFruit]?.lv || 1) : 0;
    const swMast = state.equippedSword ? (state.swordMastery[state.equippedSword]?.lv || 1) : 0;
    const hbHtml = `
      <div class="hotbar-slot ${state.activeMode==='style'?'active':''}" onclick="selectActiveMode('style')">
        <span class="hotbar-key">1</span><span>🥋 ${STYLES[state.equippedStyle].name}</span><span style="opacity:0.65;font-size:10px;">${stMast}</span>
      </div>
      <div class="hotbar-slot ${state.activeMode==='fruit'?'active':''} ${!state.equippedFruit?'locked':''}" onclick="selectActiveMode('fruit')">
        <span class="hotbar-key">2</span><span>${state.equippedFruit?FRUITS[state.equippedFruit].icon+' '+FRUITS[state.equippedFruit].name:'🍈 No Fruit'}</span>${state.equippedFruit?`<span style="opacity:0.65;font-size:10px;">${frMast}</span>`:''}
      </div>
      <div class="hotbar-slot ${state.activeMode==='sword'?'active':''} ${!state.equippedSword?'locked':''}" onclick="selectActiveMode('sword')">
        <span class="hotbar-key">3</span><span>⚔️ ${state.equippedSword?SWORDS[state.equippedSword].name:'No Sword'}</span>${state.equippedSword?`<span style="opacity:0.65;font-size:10px;">${swMast}</span>`:''}
      </div>
      <div class="hotbar-slot ${state.activeMode==='gun'?'active':''} ${!state.equippedGun?'locked':''}" onclick="selectActiveMode('gun')">
        <span class="hotbar-key">4</span><span>🔫 ${state.equippedGun&&GUNS[state.equippedGun]?GUNS[state.equippedGun].name:'No Gun'}</span>${state.equippedGun?`<span style="opacity:0.65;font-size:10px;">${(state.gunMastery[state.equippedGun]||{lv:1}).lv}</span>`:''}
      </div>`;
    if (hbHtml !== _lastHotbarHtml) {
      _lastHotbarHtml = hbHtml;
      document.getElementById('hotbarRow').innerHTML = hbHtml;
    }

    // Fruit Meter Strip
    const fmEl = document.getElementById('fruitMeterStrip');
    let fmShow = false, fmHtml = '';
    if (state.equippedFruit === 'Dragon') {
      const fForm = player.transformForm === 'dragon_east' ? 'Eastern Dragon' : (player.transformForm === 'dragon_west' ? 'Western Dragon' : (player.transformForm === 'dragon_hybrid' ? 'Hybrid Form' : 'Normal'));
      const fCol = player.fury >= 95 ? '#ef4444' : (player.fury >= 50 ? '#f97316' : '#fbbf24');
      fmShow = true;
      fmHtml = `<span>🐉 ${fForm}</span><div class="fruit-meter-bar"><div class="fruit-meter-fill" style="width:${Math.floor(player.fury)}%;background:${fCol};"></div><div class="fruit-meter-mark"></div></div><span>${Math.floor(player.fury)}%</span>`;
    } else if (state.equippedFruit === 'Control') {
      const rmAct = player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r;
      fmShow = true;
      fmHtml = `<span>🔵 Room: <b style="color:${rmAct?'#22d3ee':'#94a3b8'};">${rmAct?'ACTIVE':'NONE'}</b></span><span>Mode: <b style="color:#fde047;">${player.controlMode==='dagger'?'Dagger':'Fist'}</b></span>`;
    } else if (state.equippedFruit === 'Portal' && (player.portalEscape > 0 || (player.portalRift && player.portalRift.active) || player.quantumPortals)) {
      fmShow = true;
      const pTxt = player.portalRift?.active ? '🌌 Dimensional Rift' : (player.portalEscape > 0 ? `🌀 Parallel (${player.portalEscape.toFixed(1)}s)` : '🌀 Quantum Portals');
      fmHtml = `<span style="color:#22d3ee;">${pTxt}</span>`;
    } else if (player.transformForm) {
      fmShow = true;
      fmHtml = `<span style="color:${FRUITS[state.equippedFruit]?.color||'#fbbf24'};">${FRUITS[state.equippedFruit]?.icon||''} ${FRUITS[state.equippedFruit]?.name||''} Form Active</span>`;
    }
    fmEl.style.display = fmShow ? 'flex' : 'none';
    if (fmShow && fmHtml !== _lastFruitMeterHtml) {
      _lastFruitMeterHtml = fmHtml;
      fmEl.innerHTML = fmHtml;
    }

    const keysArr = ['Z', 'X', 'C', 'V', 'F'];
    const toolIcon = act.mode === 'fruit' ? act.def.icon : (act.mode === 'sword' ? '⚔️' : '🥋');
    let slots = '';
    const skillsList = act.skills || [];
    for (let i = 0; i < 5; i++) {
      const sk = skillsList.find(s => s.key === keysArr[i]);
      if (!sk) continue;
      const cd = (player.toolCds[state.activeMode || 'style'] || player.toolCds.style)['sk' + i];
      const locked = act.m.lv < sk.req;
      const isFlying = sk.type === 'flight' && player.flight && player.flight.skillName === sk.name;
      slots += `<div class="skill-row ${locked?'locked':''} ${isFlying?'active-flight':''}" onclick="useActiveSkill(${i})" title="${sk.name} (Mas. ${sk.req}) - ${sk.desc}">
        <div class="skill-row-left">
          <span class="skill-row-icon">${locked ? '🔒' : (sk.type === 'flight' ? '🕊️' : toolIcon)}</span>
          <span class="skill-row-name">${sk.name}</span>
        </div>
        <div class="skill-row-right">
          <span class="skill-mas">Mas. ${sk.req}</span>
          <span class="skill-key">[${sk.key || keysArr[i]}]</span>
        </div>
        ${cd > 0 ? `<div class="skill-cd">${cd.toFixed(1)}s</div>` : ''}
      </div>`;
    }
    if (slots !== _lastSkillHtml) {
      _lastSkillHtml = slots;
      document.getElementById('skillBar').innerHTML = slots;
    }

    if ((_minimapTick++ % 10) === 0) {
      const mm = document.getElementById('minimapCanvas');
      const mctx = mm.getContext('2d');
      mctx.fillStyle = '#051529'; mctx.fillRect(0, 0, mm.width, mm.height);
      const sx = mm.width / WORLD_W, sy = mm.height / WORLD_H;
      ISLANDS.forEach(i => {
        mctx.beginPath(); mctx.arc(i.x*sx, i.y*sy, Math.max(4, i.r*sx), 0, Math.PI*2);
        mctx.fillStyle = state.discoveredIslands.includes(i.id) ? i.grass : '#334155'; mctx.fill();
      });
      mctx.fillStyle = '#fde047'; mctx.fillRect(player.x*sx - 2.5, player.y*sy - 2.5, 5, 5);
    }
  }
};

