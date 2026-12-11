'use strict';

window.remotePlayers = {};

window.OnlineManager = (() => {
  let app = null, auth = null, db = null, rtdb = null;
  let initialized = false;
  let user = null;
  let cloudSaveData = null;
  let syncTimer = null;
  let lastCloudSaveAt = 0;
  let playersRef = null;
  let myPlayerRef = null;
  let chatRef = null;
  let bossesRef = null;
  let pvpRef = null;
  let tradesRef = null;
  let raidInvRef = null;
  const seenRaidInvs = new Set();
  let activeTradeRef = null;
  let activeTradeId = null;
  const appliedTradeIds = new Set();
  let currentRoom = 'sea1';
  try {
    const savedSrv = localStorage.getItem('pixelSeas_server');
    if (savedSrv && /^sea1(_[2-4])?$/.test(savedSrv)) currentRoom = savedSrv;
  } catch {}
  let chatCollapsed = false;
  let whoOpen = false;
  let pvpEnabled = false;
  let unreadCount = 0;
  let lastChatTs = 0;
  let lastChatSentAt = 0;
  let firstChatLoad = true;
  let knownUids = new Set();
  let firstPlayerSnapshot = true;
  let lastVfxObj = null;
  let lastBasicVfxAt = 0;
  let vfxSeq = 0;
  let lastSentState = null;
  let lastSentAt = 0;
  let lastBossEmitAt = 0;
  let inspectedUid = null;
  const seenVfx = {};
  const pvpCooldowns = {};
  const SERVER_TAGS = { sea1: 'S1', sea1_2: 'S2', sea1_3: 'S3', sea1_4: 'S4' };

  function setStatus(msg, color = '#94a3b8') {
    const el = document.getElementById('authStatusText');
    if (el) { el.textContent = msg; el.style.color = color; }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function isFriend(uid) {
    return !!(state && Array.isArray(state.friends) && state.friends.includes(uid));
  }

  function getLocationName() {
    if (typeof player === 'undefined' || !player) return 'First Sea';
    if (typeof TUTORIAL_ISLAND !== 'undefined' && Math.hypot(player.x - TUTORIAL_ISLAND.x, player.y - TUTORIAL_ISLAND.y) <= (TUTORIAL_ISLAND.r || 900) + 300) {
      return 'Training Grounds';
    }
    if (typeof BOSS_ARENA !== 'undefined' && Math.hypot(player.x - BOSS_ARENA.x, player.y - BOSS_ARENA.y) <= (BOSS_ARENA.r || 920) + 300) {
      return 'Boss Arena';
    }
    if (typeof ISLANDS !== 'undefined' && Array.isArray(ISLANDS)) {
      let best = null, bestD = Infinity;
      for (const isl of ISLANDS) {
        const d = Math.hypot(player.x - isl.x, player.y - isl.y);
        if (d <= (isl.r || 1200) + 450 && d < bestD) { best = isl; bestD = d; }
      }
      if (best) return best.name;
    }
    return 'Open Sea';
  }

  function updateUnreadBadge() {
    const badge = document.getElementById('chatUnreadBadge');
    const tog = document.getElementById('chatToggleLbl');
    if (badge) {
      if (chatCollapsed && unreadCount > 0) {
        badge.style.display = 'inline-block';
        badge.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
      } else {
        badge.style.display = 'none';
      }
    }
    if (tog) tog.textContent = chatCollapsed ? 'World Chat [▲]' : 'World Chat [▼]';
  }

  function updatePvpButton() {
    const btn = document.getElementById('pvpToggleBtn');
    if (!btn) return;
    btn.textContent = pvpEnabled ? 'PvP: ON' : 'PvP: OFF';
    btn.classList.toggle('on', pvpEnabled);
  }

  function renderWhoPanel() {
    const panel = document.getElementById('onlinePlayersPanel');
    if (!panel) return;
    if (!whoOpen) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    const myName = user ? (user.displayName || (user.email ? user.email.split('@')[0] : 'You')) : 'You';
    const rows = [];
    if (state) {
      rows.push(`<div class="who-row" style="opacity:0.85;cursor:default;"><span>${state.faction === 'marine' ? '⚓' : '🏴‍☠️'} <b style="color:#4ade80;">[Lv.${state.level || 1}] ${escapeHtml(myName)} (You)</b></span><span style="color:#94a3b8;font-size:10px;">${escapeHtml(getLocationName())}</span></div>`);
    }
    Object.entries(window.remotePlayers).forEach(([uid, rp]) => {
      const star = isFriend(uid) ? '<span style="color:#fde047;">★ </span>' : '';
      const pvpTag = rp.pvp ? '<span style="color:#f87171;font-size:9.5px;margin-left:4px;">[PvP]</span>' : '';
      const col = rp.faction === 'marine' ? '#93c5fd' : '#fde047';
      rows.push(`<div class="who-row" onclick="OnlineManager.inspectPlayer('${escapeHtml(uid)}')"><span>${rp.faction === 'marine' ? '⚓' : '🏴‍☠️'} ${star}<b style="color:${col};">[Lv.${rp.level || 1}] ${escapeHtml(rp.name || 'Pirate')}</b>${pvpTag}</span><span style="color:#94a3b8;font-size:10px;">${escapeHtml(rp.loc || ((typeof state !== 'undefined' && state && state.currentSea === 2) ? 'Second Sea' : 'First Sea'))}</span></div>`);
    });
    panel.innerHTML = rows.join('') || '<div style="color:#94a3b8;">No other players online.</div>';
  }

  function inspectPlayer(uid) {
    const rp = window.remotePlayers[uid];
    const modal = document.getElementById('playerInspectModal');
    if (!rp || !modal) return;
    inspectedUid = uid;
    const star = isFriend(uid) ? '★ ' : '';
    document.getElementById('piName').textContent = `${star}${rp.name || 'Pirate'}`;
    document.getElementById('piName').style.color = rp.faction === 'marine' ? '#93c5fd' : '#fde047';
    document.getElementById('piSub').textContent = `${rp.faction === 'marine' ? 'Marine' : 'Pirate'} • Level ${rp.level || 1} • ${rp.pvp ? 'PvP ON' : 'PvP OFF'}`;
    const stats = [
      ['Title', rp.title || 'None'],
      ['Race', rp.race || 'Human'],
      ['Bounty / Honor', Number(rp.bounty || 0).toLocaleString()],
      ['Blox Fruit', rp.fruit || 'None'],
      ['Sword', rp.sword || 'None'],
      ['Gun', rp.gun || 'None'],
      ['Location', rp.loc || ((typeof state !== 'undefined' && state && state.currentSea === 2) ? 'Second Sea' : 'First Sea')]
    ];
    document.getElementById('piStatsGrid').innerHTML = stats.map(([k, v]) =>
      `<div class="pi-stat"><div class="pi-stat-lbl">${escapeHtml(k)}</div><div class="pi-stat-val">${escapeHtml(v)}</div></div>`
    ).join('');
    const fBtn = document.getElementById('piFriendBtn');
    if (fBtn) fBtn.textContent = isFriend(uid) ? '★ Remove Friend' : '☆ Add Friend';
    modal.style.display = 'flex';
  }

  function tryClickPlayer(worldX, worldY) {
    for (const [uid, rp] of Object.entries(window.remotePlayers)) {
      const rx = rp.drawX ?? rp.x;
      const ry = (rp.drawY ?? rp.y) - (rp.z || 0) * 0.6;
      if (Math.hypot(worldX - rx, worldY - (ry - 10)) <= 28) {
        inspectPlayer(uid);
        return true;
      }
    }
    return false;
  }

  function init() {
    if (initialized) return;
    initialized = true;
    const srvSel = document.getElementById('serverSelect');
    if (srvSel) {
      srvSel.value = currentRoom;
      srvSel.onchange = () => {
        currentRoom = srvSel.value || 'sea1';
        try { localStorage.setItem('pixelSeas_server', currentRoom); } catch {}
        const tag = document.getElementById('onlineServerTag');
        if (tag) tag.textContent = SERVER_TAGS[currentRoom] || 'S1';
        if (state && user && rtdb) startSync();
      };
    }
    const tag = document.getElementById('onlineServerTag');
    if (tag) tag.textContent = SERVER_TAGS[currentRoom] || 'S1';

    if (!window.isFirebaseConfigured() || typeof firebase === 'undefined') {
      setStatus('Offline mode (add Firebase keys in js/firebase-config.js for accounts & multiplayer)', '#fbbf24');
      const form = document.getElementById('authFormArea');
      if (form) form.style.display = 'none';
      return;
    }
    try {
      app = firebase.apps.length ? firebase.app() : firebase.initializeApp(window.FIREBASE_CONFIG);
      auth = firebase.auth();
      db = firebase.firestore();
      rtdb = firebase.database();
      setStatus('Ready — Sign in or create an account', '#38bdf8');
      bindAuthUI();
      auth.onAuthStateChanged(async u => {
        user = u;
        const form = document.getElementById('authFormArea');
        const btnOut = document.getElementById('btnSignOut');
        const btnCloud = document.getElementById('btnCloudContinue');
        if (u) {
          const name = u.displayName || (u.email ? u.email.split('@')[0] : 'Pirate');
          setStatus(`Signed in as ${name}`, '#4ade80');
          if (form) form.style.display = 'none';
          if (btnOut) btnOut.style.display = 'inline-block';
          await loadCloudSave();
          if (cloudSaveData && btnCloud) {
            btnCloud.style.display = 'block';
            btnCloud.textContent = `Continue Cloud Save (Lv ${cloudSaveData.level} ${cloudSaveData.race || 'Human'})`;
          }
        } else {
          cloudSaveData = null;
          setStatus('Signed out — playing locally', '#94a3b8');
          if (form) form.style.display = 'block';
          if (btnOut) btnOut.style.display = 'none';
          if (btnCloud) btnCloud.style.display = 'none';
          stopSync();
        }
      });
    } catch (err) {
      setStatus('Firebase init failed: ' + (err.message || err), '#f87171');
    }
  }

  function bindAuthUI() {
    const btnIn = document.getElementById('btnSignIn');
    const btnUp = document.getElementById('btnSignUp');
    const btnOut = document.getElementById('btnSignOut');
    const btnCloud = document.getElementById('btnCloudContinue');
    const chatInput = document.getElementById('onlineChatInput');
    const chatSend = document.getElementById('onlineChatSendBtn');
    const chatHead = document.getElementById('onlineChatHead');
    const countLbl = document.getElementById('onlineCountLbl');
    const pvpBtn = document.getElementById('pvpToggleBtn');
    const piTrade = document.getElementById('piTradeBtn');
    if (piTrade) piTrade.onclick = () => {
      if (!inspectedUid) return;
      document.getElementById('playerInspectModal').style.display = 'none';
      sendTradeInvite(inspectedUid);
    };
    const piClose = document.getElementById('piCloseBtn');
    const piFriend = document.getElementById('piFriendBtn');
    const piTele = document.getElementById('piTeleportBtn');

    if (btnIn) btnIn.onclick = async () => {
      const email = (document.getElementById('authEmail')?.value || '').trim();
      const pass = document.getElementById('authPass')?.value || '';
      if (!email || !pass) return setStatus('Enter email and password.', '#fca5a5');
      try {
        setStatus('Signing in...', '#38bdf8');
        await auth.signInWithEmailAndPassword(email, pass);
      } catch (e) { setStatus(e.message, '#f87171'); }
    };

    if (btnUp) btnUp.onclick = async () => {
      const email = (document.getElementById('authEmail')?.value || '').trim();
      const pass = document.getElementById('authPass')?.value || '';
      const uname = (document.getElementById('authName')?.value || '').trim() || email.split('@')[0];
      if (!email || pass.length < 6) return setStatus('Enter email & password (6+ chars).', '#fca5a5');
      try {
        setStatus('Creating account...', '#38bdf8');
        const cred = await auth.createUserWithEmailAndPassword(email, pass);
        if (cred.user && uname) await cred.user.updateProfile({ displayName: uname.slice(0, 18) });
      } catch (e) { setStatus(e.message, '#f87171'); }
    };

    if (btnOut) btnOut.onclick = async () => {
      await auth.signOut();
    };

    if (btnCloud) btnCloud.onclick = () => {
      if (!cloudSaveData) return;
      AudioManager.init();
      const merged = Object.assign(createFreshState(), cloudSaveData);
      startGameWithState(merged);
    };

    if (countLbl) countLbl.onclick = (e) => {
      e.stopPropagation();
      whoOpen = !whoOpen;
      if (chatCollapsed && whoOpen) {
        chatCollapsed = false;
        const body = document.getElementById('onlineChatBody');
        if (body) body.style.display = 'block';
        unreadCount = 0;
        updateUnreadBadge();
      }
      renderWhoPanel();
    };

    if (pvpBtn) pvpBtn.onclick = (e) => {
      e.stopPropagation();
      pvpEnabled = !pvpEnabled;
      updatePvpButton();
      lastSentState = null;
      if (typeof UIManager !== 'undefined') UIManager.toast(pvpEnabled ? '⚔️ PvP Enabled! You can duel other PvP-enabled players.' : '🛡️ PvP Disabled.');
    };

    if (chatHead) chatHead.onclick = () => {
      chatCollapsed = !chatCollapsed;
      const body = document.getElementById('onlineChatBody');
      if (body) body.style.display = chatCollapsed ? 'none' : 'block';
      if (!chatCollapsed) {
        unreadCount = 0;
        const msgsEl = document.getElementById('onlineChatMsgs');
        if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
      }
      updateUnreadBadge();
    };

    const submitChat = () => {
      if (!chatInput) return;
      const txt = chatInput.value.trim();
      if (txt) sendChat(txt);
      chatInput.value = '';
      chatInput.blur();
    };

    if (chatSend) chatSend.onclick = submitChat;
    if (chatInput) chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitChat();
      } else if (e.key === 'Escape') {
        chatInput.blur();
      }
    });

    if (piClose) piClose.onclick = () => {
      const m = document.getElementById('playerInspectModal');
      if (m) m.style.display = 'none';
    };
    if (piFriend) piFriend.onclick = () => {
      if (!state || !inspectedUid) return;
      if (!Array.isArray(state.friends)) state.friends = [];
      const idx = state.friends.indexOf(inspectedUid);
      if (idx >= 0) {
        state.friends.splice(idx, 1);
        UIManager.toast('Removed from Friends.');
      } else {
        state.friends.push(inspectedUid);
        UIManager.toast('★ Added to Friends!');
      }
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      inspectPlayer(inspectedUid);
      renderWhoPanel();
    };
    if (piTele) piTele.onclick = () => {
      const rp = window.remotePlayers[inspectedUid];
      if (!rp || !player || !state) return;
      if (pvpEnabled || (player.comboTimer || 0) > 0) {
        UIManager.toast('Finish combat / turn off PvP before teleporting!');
        return;
      }
      player.x = rp.x + 65;
      player.y = rp.y + 40;
      state.x = player.x; state.y = player.y;
      state.tutorialPhase = false;
      const m = document.getElementById('playerInspectModal');
      if (m) m.style.display = 'none';
      UIManager.toast(`⛵ Sailed to ${rp.name || 'Player'}!`);
    };
  }

  async function loadCloudSave() {
    if (!db || !user) return null;
    try {
      const doc = await db.collection('saves').doc(user.uid).get();
      if (doc.exists && doc.data().saveJson) {
        cloudSaveData = JSON.parse(doc.data().saveJson);
        return cloudSaveData;
      }
    } catch (e) {
      console.warn('Cloud load error:', e);
    }
    return null;
  }

  async function saveCloud(saveObj, force = false) {
    if (!db || !user || !saveObj) return;
    const now = Date.now();
    if (!force && now - lastCloudSaveAt < 5000) return;
    lastCloudSaveAt = now;
    try {
      await db.collection('saves').doc(user.uid).set({
        username: user.displayName || (user.email ? user.email.split('@')[0] : 'Player'),
        level: saveObj.level || 1,
        faction: saveObj.faction || 'pirate',
        bounty: saveObj.bounty || 0,
        saveJson: JSON.stringify(saveObj),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } catch (e) {
      console.warn('Cloud save error:', e);
    }
  }

  function startSync() {
    if (!rtdb || !user) return;
    stopSync();
    const chatBox = document.getElementById('onlineChatBox');
    if (chatBox) chatBox.style.display = 'block';
    const tag = document.getElementById('onlineServerTag');
    if (tag) tag.textContent = SERVER_TAGS[currentRoom] || 'S1';
    firstPlayerSnapshot = true;
    firstChatLoad = true;
    knownUids = new Set();
    unreadCount = 0;
    lastSentState = null;
    lastSentAt = 0;
    updateUnreadBadge();
    updatePvpButton();

    const activeRoom = (state && state.currentSea === 2) ? currentRoom.replace(/^sea1/, 'sea2') : currentRoom;
    myPlayerRef = rtdb.ref(`rooms/${activeRoom}/players/${user.uid}`);
    myPlayerRef.onDisconnect().remove();

    playersRef = rtdb.ref(`rooms/${activeRoom}/players`);
    playersRef.on('value', snap => {
      const val = snap.val() || {};
      const now = Date.now();
      const next = {};
      const currentUids = new Set();
      let count = 0;
      Object.entries(val).forEach(([uid, p]) => {
        if (!p || (now - (p.updatedAt || 0) > 20000)) return;
        count++;
        currentUids.add(uid);
        if (uid === user.uid) return;
        if (!firstPlayerSnapshot && !knownUids.has(uid) && typeof UIManager !== 'undefined') {
          UIManager.toast(`${p.faction === 'marine' ? '⚓' : '🏴‍☠️'} ${p.name || 'Pirate'} joined ${SERVER_TAGS[currentRoom] || 'S1'}!`);
        }
        if (p.lastVfx && p.lastVfx.id && p.lastVfx.id !== seenVfx[uid] && (now - (p.lastVfx.ts || 0) < 3500)) {
          seenVfx[uid] = p.lastVfx.id;
          if (state && state.settings && state.settings.remoteVfx !== false && typeof VFX !== 'undefined' && VFX.remoteCast) {
            const v = p.lastVfx;
            VFX.remoteCast(v.x, v.y, v.dirX, v.dirY, v.key, v.type, v.basic, !!v.awakened);
          }
        }
        const prev = window.remotePlayers[uid];
        next[uid] = Object.assign({}, p, {
          drawX: prev ? prev.drawX : p.x,
          drawY: prev ? prev.drawY : p.y
        });
      });
      knownUids = currentUids;
      firstPlayerSnapshot = false;
      window.remotePlayers = next;
      const cntEl = document.getElementById('onlineCountLbl');
      if (cntEl) cntEl.textContent = `🟢 ${count} Online`;
      if (whoOpen) renderWhoPanel();
    });

    chatRef = rtdb.ref(`rooms/${activeRoom}/chat`).limitToLast(30);
    chatRef.on('value', snap => {
      const msgsEl = document.getElementById('onlineChatMsgs');
      if (!msgsEl) return;
      const val = snap.val() || {};
      const list = Object.values(val).sort((a, b) => (a.ts || 0) - (b.ts || 0));
      let newMsgs = 0;
      let newestTs = lastChatTs;
      list.forEach(m => {
        const ts = m.ts || 0;
        if (ts > lastChatTs) {
          if (!firstChatLoad && m.uid !== user.uid) newMsgs++;
          if (ts > newestTs) newestTs = ts;
        }
      });
      lastChatTs = newestTs;
      firstChatLoad = false;
      if (chatCollapsed && newMsgs > 0) {
        unreadCount += newMsgs;
        updateUnreadBadge();
      }
      msgsEl.innerHTML = list.map(m => {
        const tStr = formatTime(m.ts);
        const lvTag = m.level ? `[Lv.${m.level}]` : '';
        const locTag = m.loc ? `<span class="chat-loc">${escapeHtml(m.loc)}</span>` : '';
        const col = m.faction === 'marine' ? '#93c5fd' : '#fde047';
        const star = m.uid && isFriend(m.uid) ? '★ ' : '';
        const nameBtn = m.uid && m.uid !== user.uid
          ? `<button type="button" class="chat-name-btn" style="color:${col};" onclick="OnlineManager.inspectPlayer('${escapeHtml(m.uid)}')">${star}${lvTag} ${escapeHtml(m.name)}:</button>`
          : `<b style="color:${col};">${lvTag} ${escapeHtml(m.name)}:</b>`;
        return `<div class="chat-row"><span class="chat-ts">${tStr}</span>${locTag}${nameBtn} ${escapeHtml(m.text)}</div>`;
      }).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    });

    bossesRef = rtdb.ref(`rooms/${activeRoom}/bosses`);
    bossesRef.on('value', snap => {
      if (typeof enemies === 'undefined' || !Array.isArray(enemies)) return;
      const val = snap.val() || {};
      const now = Date.now();
      enemies.forEach(e => {
        if (!e.isBoss || e.hp <= 0 || e.respawn > 0) return;
        const bKey = String(e.name || 'Boss').replace(/[^a-zA-Z0-9_]/g, '_');
        const rb = val[bKey];
        if (!rb || (now - (rb.ts || 0) > 25000) || rb.lastUid === user.uid) return;
        if (typeof rb.hp === 'number' && rb.hp < e.hp) {
          if (rb.hp <= 0) {
            e._syncingRemote = true;
            if (typeof damageEnemy === 'function') damageEnemy(e, e.hp + 5, 'melee', 0);
            e._syncingRemote = false;
          } else {
            e.hp = rb.hp;
            e.hitFlash = 0.12;
          }
        }
      });
    });

    raidInvRef = rtdb.ref(`rooms/${activeRoom}/raidInvites`).limitToLast(5);
    raidInvRef.on('child_added', snap => {
      const rv = snap.val();
      if (!rv || rv.hostUid === user.uid || seenRaidInvs.has(snap.key) || (Date.now() - (rv.ts || 0) > 45000)) return;
      seenRaidInvs.add(snap.key);
      if (typeof UIManager !== 'undefined') {
        UIManager.toast(`⚔️ ${rv.hostName || 'Player'} started a ${rv.kind === 'law' ? 'Law Raid' : '5-Island Fruit Raid'}! Type /joinraid in chat or check Party!`);
      }
      window._lastCoopRaid = rv.kind;
    });

    tradesRef = rtdb.ref(`rooms/${activeRoom}/trades`);
    tradesRef.on('value', snap => {
      const val = snap.val() || {};
      const now = Date.now();
      if (activeTradeId) return;
      const incoming = Object.values(val).find(t =>
        t && t.toUid === user.uid && t.status === 'pending' && (now - (t.createdAt || 0) < 60000)
      );
      if (incoming) renderIncomingTradeInvite(incoming);
    });

    pvpRef = rtdb.ref(`rooms/${activeRoom}/pvp/${user.uid}`);
    pvpRef.on('child_added', snap => {
      const v = snap.val();
      snap.ref.remove().catch(() => {});
      if (!v || !state || !player || !pvpEnabled) return;
      if (Date.now() - (v.ts || 0) > 4500) return;
      if (player.invuln > 0 || getLocationName() === 'Training Grounds') return;
      const dmg = Math.max(1, Math.min(state.maxHp || 99999, Math.floor(v.dmg || 15)));
      state.hp = Math.max(0, state.hp - dmg);
      player.hitFlash = 0.22;
      if (typeof spawnFloatingText === 'function') {
        spawnFloatingText(player.x, player.y - 34, `-${dmg} (${v.fromName || 'PvP'})`, '#f87171', 13);
      }
      if (typeof AudioManager !== 'undefined') AudioManager.play('hit');
    });

    syncTimer = setInterval(() => {
      if (!state || !user || !rtdb || !myPlayerRef) return;
      const now = Date.now();
      const px = Math.round(player.x);
      const py = Math.round(player.y);
      const pz = Math.round(player.z || 0);
      const dx = +(player.dirX || 1).toFixed(2);
      const dy = +(player.dirY || 0).toFixed(2);
      const sw = (player.swingTimer || 0) > 0;
      const loc = getLocationName();
      const apKey = state.appearance ? JSON.stringify(state.appearance) : '';
      const changed = !lastSentState
        || Math.abs(px - lastSentState.x) >= 4
        || Math.abs(py - lastSentState.y) >= 4
        || Math.abs(pz - lastSentState.z) >= 4
        || dx !== lastSentState.dirX
        || dy !== lastSentState.dirY
        || sw !== lastSentState.swing
        || !!state.inBoat !== lastSentState.inBoat
        || (state.level || 1) !== lastSentState.level
        || (state.faction || 'pirate') !== lastSentState.faction
        || pvpEnabled !== lastSentState.pvp
        || apKey !== lastSentState.apKey;
      if (!changed && (now - lastSentAt < 1200)) return;
      lastSentAt = now;
      lastSentState = { x: px, y: py, z: pz, dirX: dx, dirY: dy, swing: sw, inBoat: !!state.inBoat, level: state.level || 1, faction: state.faction || 'pirate', pvp: pvpEnabled, apKey };

      const name = user.displayName || (user.email ? user.email.split('@')[0] : 'Pirate');
      const payload = {
        name: name.slice(0, 18),
        x: px, y: py, z: pz, dirX: dx, dirY: dy,
        race: state.race || 'Human',
        faction: state.faction || 'pirate',
        level: state.level || 1,
        bounty: state.bounty || 0,
        fruit: state.equippedFruit || 'None',
        sword: state.equippedSword || 'None',
        gun: state.equippedGun || 'None',
        loc,
        pvp: pvpEnabled,
        inBoat: !!state.inBoat,
        swing: sw,
        activeMode: state.activeMode || 'style',
        activeStyle: state.equippedStyle || 'Combat',
        hakiColor: state.hakiColor || 'Default',
        title: (typeof TITLES !== 'undefined' && state.equippedTitle) ? (TITLES.find(t => t.id === state.equippedTitle)?.name || '') : '',
        appearance: state.appearance || null,
        updatedAt: now
      };
      if (lastVfxObj && (now - lastVfxObj.ts < 3000)) {
        payload.lastVfx = lastVfxObj;
      }
      myPlayerRef.set(payload).catch(() => {});
    }, 100);
  }

  function stopSync() {
    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    if (playersRef) { playersRef.off(); playersRef = null; }
    if (chatRef) { chatRef.off(); chatRef = null; }
    if (bossesRef) { bossesRef.off(); bossesRef = null; }
    if (pvpRef) { pvpRef.off(); pvpRef = null; }
    if (tradesRef) { tradesRef.off(); tradesRef = null; }
    if (raidInvRef) { raidInvRef.off(); raidInvRef = null; }
    if (activeTradeRef) { activeTradeRef.off(); activeTradeRef = null; activeTradeId = null; }
    if (myPlayerRef) { try { myPlayerRef.remove(); } catch {} myPlayerRef = null; }
    window.remotePlayers = {};
    const chatBox = document.getElementById('onlineChatBox');
    if (chatBox) chatBox.style.display = 'none';
  }

  function emitVfx(key, type, basic = false, awakened = false) {
    if (!rtdb || !user || !myPlayerRef || !state || typeof player === 'undefined') return;
    const now = Date.now();
    if (basic && now - lastBasicVfxAt < 180) return;
    if (basic) lastBasicVfxAt = now;
    lastVfxObj = {
      id: `${++vfxSeq}_${now.toString(36)}`,
      x: Math.round(player.x),
      y: Math.round(player.y),
      dirX: +(player.dirX || 1).toFixed(2),
      dirY: +(player.dirY || 0).toFixed(2),
      key: String(key || 'Combat').slice(0, 24),
      type: String(type || 'skill').slice(0, 20),
      basic: !!basic,
      awakened: !!awakened,
      ts: now
    };
    myPlayerRef.update({ lastVfx: lastVfxObj, updatedAt: now }).catch(() => {});
  }

  function emitBossHit(boss) {
    if (!rtdb || !user || !boss || !boss.isBoss) return;
    const now = Date.now();
    if (boss.hp > 0 && now - lastBossEmitAt < 150) return;
    lastBossEmitAt = now;
    const bKey = String(boss.name || 'Boss').replace(/[^a-zA-Z0-9_]/g, '_');
    const activeRoom = (state && state.currentSea === 2) ? currentRoom.replace(/^sea1/, 'sea2') : currentRoom;
    rtdb.ref(`rooms/${activeRoom}/bosses/${bKey}`).set({
      hp: Math.max(0, Math.round(boss.hp)),
      maxHp: Math.round(boss.maxHp || boss.hp),
      lastUid: user.uid,
      ts: now
    }).catch(() => {});
  }

  function checkPvpHit(isSkill = false, key = 'Combat') {
    if (!rtdb || !user || !pvpEnabled || !state || typeof player === 'undefined') return;
    if (getLocationName() === 'Training Grounds') return;
    const now = Date.now();
    const range = isSkill ? 140 : 88;
    const myName = user.displayName || (user.email ? user.email.split('@')[0] : 'Pirate');
    const baseDmg = Math.max(12, Math.floor((state.level || 1) * (isSkill ? 2.4 : 1.1) + 18));
    Object.entries(window.remotePlayers).forEach(([uid, rp]) => {
      if (!rp.pvp || rp.inBoat) return;
      if (now - (pvpCooldowns[uid] || 0) < 220) return;
      const dist = Math.hypot((rp.x || 0) - player.x, (rp.y || 0) - player.y);
      if (dist <= range) {
        pvpCooldowns[uid] = now;
        const dmg = Math.floor(baseDmg * (0.9 + Math.random() * 0.2));
        const activeRoom = (state && state.currentSea === 2) ? currentRoom.replace(/^sea1/, 'sea2') : currentRoom;
        rtdb.ref(`rooms/${activeRoom}/pvp/${uid}`).push({
          fromUid: user.uid,
          fromName: myName.slice(0, 18),
          dmg,
          key: String(key || 'Combat').slice(0, 20),
          ts: now
        }).catch(() => {});
        if (typeof spawnFloatingText === 'function') {
          spawnFloatingText(rp.x, (rp.y || 0) - 34, `${dmg} PvP!`, '#fb923c', 13);
        }
      }
    });
  }

  function sendChat(text) {
    if (text.trim().toLowerCase() === '/joinraid') {
      if (window._lastCoopRaid && typeof joinCoopRaid === 'function') joinCoopRaid(window._lastCoopRaid);
      else if (typeof UIManager !== 'undefined') UIManager.toast('No active Co-Op Raid invite right now.');
      return;
    }
    if (text.trim().toLowerCase() === '/who') {
      whoOpen = !whoOpen;
      renderWhoPanel();
      return;
    }
    if (!rtdb || !user) return;
    const now = Date.now();
    if (now - lastChatSentAt < 1500) {
      if (typeof UIManager !== 'undefined') UIManager.toast('Wait a moment before sending another message.');
      return;
    }
    lastChatSentAt = now;
    const name = user.displayName || (user.email ? user.email.split('@')[0] : 'Pirate');
    const activeRoom = (state && state.currentSea === 2) ? currentRoom.replace(/^sea1/, 'sea2') : currentRoom;
    rtdb.ref(`rooms/${activeRoom}/chat`).push({
      uid: user.uid,
      name: name.slice(0, 18),
      faction: state ? state.faction : 'pirate',
      level: state ? (state.level || 1) : 1,
      loc: getLocationName(),
      text: text.slice(0, 140),
      ts: now
    }).catch(() => {});
  }

  function tick(dt) {
    const k = Math.min(1, dt * 12);
    Object.values(window.remotePlayers).forEach(rp => {
      rp.drawX += (rp.x - rp.drawX) * k;
      rp.drawY += (rp.y - rp.drawY) * k;
    });
  }

  function drawRemotePlayers(ctx, camX, camY, w, h) {
    Object.entries(window.remotePlayers).forEach(([uid, rp]) => {
      const rx = rp.drawX ?? rp.x;
      const ry = (rp.drawY ?? rp.y) - (rp.z || 0) * 0.6;
      if (rx < camX - 80 || rx > camX + w + 80 || ry < camY - 80 || ry > camY + h + 80) return;
      ctx.save();
      if (rp.inBoat) {
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.ellipse(rx, ry + 8, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
      }
      if (typeof drawPixelCharacter === 'function') {
        const ap = rp.appearance || {};
        drawPixelCharacter(rx, ry, {
          scale: 1.05,
          race: rp.race || 'Human',
          skin: ap.skin,
          hair: ap.hair,
          hat: ap.hair,
          hairStyle: ap.hairStyle || 'bacon',
          shirt: ap.shirt,
          pants: ap.pants,
          faceX: rp.dirX || 0,
          faceY: rp.dirY || 1,
          activeMode: rp.activeMode || 'style',
          activeStyle: rp.activeStyle || 'Combat', hakiColor: rp.hakiColor || 'Default',
          heldWeapon: (rp.activeMode === 'sword' && rp.sword && rp.sword !== 'None')
            ? { kind: 'sword', key: rp.sword }
            : ((rp.activeMode === 'gun' && rp.gun && rp.gun !== 'None') ? { kind: 'gun', key: rp.gun } : null),
          swingTimer: rp.swing ? 0.14 : 0
        });
      }
      const star = isFriend(uid) ? '★ ' : '';
      const pvp = rp.pvp ? ' ⚔️' : '';
      const badge = `${rp.faction === 'marine' ? '⚓' : '🏴‍☠️'} ${star}[Lv.${rp.level || 1}] ${rp.name || 'Player'}${pvp}`;
      ctx.font = 'bold 10.5px sans-serif';
      const tw = ctx.measureText(badge).width + 12;
      ctx.fillStyle = rp.pvp ? 'rgba(127, 29, 29, 0.85)' : 'rgba(9, 14, 26, 0.82)';
      ctx.fillRect(rx - tw / 2, ry - 48, tw, 16);
      ctx.fillStyle = rp.faction === 'marine' ? '#93c5fd' : '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText(badge, rx, ry - 36);
      ctx.restore();
    });
  }

  function getActiveRoomName() {
    return (typeof state !== 'undefined' && state && state.currentSea === 2)
      ? currentRoom.replace(/^sea1/, 'sea2')
      : currentRoom;
  }

  function renderIncomingTradeInvite(t) {
    const modal = document.getElementById('tradeModal');
    const body = document.getElementById('tradeBody');
    if (!modal || !body) return;
    body.innerHTML = `<div class="card">
      <div class="card-title">🤝 Trade Request from ${escapeHtml(t.fromName || 'Player')}</div>
      <div class="card-sub"><b>${escapeHtml(t.fromName || 'Player')}</b> wants to trade Physical Blox Fruits with you!</div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn" onclick="OnlineManager.acceptTrade('${t.id}')">Accept Trade</button>
        <button class="btn btn-sec" onclick="OnlineManager.declineTrade('${t.id}')">Decline</button>
      </div>
    </div>`;
    modal.classList.add('open');
  }

  function attachTradeListener(tradeId) {
    if (!rtdb || !user) return;
    if (activeTradeRef) activeTradeRef.off();
    activeTradeId = tradeId;
    activeTradeRef = rtdb.ref(`rooms/${getActiveRoomName()}/trades/${tradeId}`);
    activeTradeRef.on('value', snap => {
      const t = snap.val();
      if (!t || t.status === 'cancelled') {
        if (activeTradeRef) { activeTradeRef.off(); activeTradeRef = null; }
        activeTradeId = null;
        const modal = document.getElementById('tradeModal');
        if (modal) modal.classList.remove('open');
        if (t && t.status === 'cancelled' && typeof UIManager !== 'undefined') UIManager.toast('Trade cancelled.');
        return;
      }
      if (t.status === 'active' && t.ready && t.ready[t.fromUid] && t.ready[t.toUid]) {
        finalizeTrade(t);
        return;
      }
      renderActiveTradeUI(t);
    });
  }

  function finalizeTrade(t) {
    if (!t || appliedTradeIds.has(t.id)) return;
    appliedTradeIds.add(t.id);
    const partnerUid = t.fromUid === user.uid ? t.toUid : t.fromUid;
    const myOffer = (t.offers && t.offers[user.uid]) || [];
    const theirOffer = (t.offers && t.offers[partnerUid]) || [];

    if (typeof state !== 'undefined' && state) {
      state.physicalFruits = state.physicalFruits || [];
      myOffer.forEach(item => {
        const idx = state.physicalFruits.findIndex(pf => pf.id === item.id);
        if (idx !== -1) state.physicalFruits.splice(idx, 1);
      });
      theirOffer.forEach(item => {
        if (typeof FRUITS !== 'undefined' && FRUITS[item.fruitKey]) {
          state.physicalFruits.push({ id: `pf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, fruitKey: item.fruitKey });
        }
      });
      if (typeof SaveManager !== 'undefined') SaveManager.save(true);
    }

    if (activeTradeRef) {
      activeTradeRef.child('status').set('completed').catch(() => {});
      activeTradeRef.off();
      activeTradeRef = null;
    }
    activeTradeId = null;
    const modal = document.getElementById('tradeModal');
    if (modal) modal.classList.remove('open');
    if (typeof UIManager !== 'undefined') UIManager.toast('🤝 Trade completed! Check your Physical Fruit Inventory.');
  }

  function renderActiveTradeUI(t) {
    const modal = document.getElementById('tradeModal');
    const body = document.getElementById('tradeBody');
    if (!modal || !body || !user) return;
    const partnerUid = t.fromUid === user.uid ? t.toUid : t.fromUid;
    const partnerName = t.fromUid === user.uid ? (t.toName || 'Partner') : (t.fromName || 'Partner');
    const myOffer = (t.offers && t.offers[user.uid]) || [];
    const theirOffer = (t.offers && t.offers[partnerUid]) || [];
    const myReady = !!(t.ready && t.ready[user.uid]);
    const theirReady = !!(t.ready && t.ready[partnerUid]);
    const myIds = new Set(myOffer.map(x => x.id));
    const availFruits = (typeof state !== 'undefined' && state && state.physicalFruits) ? state.physicalFruits : [];

    const fmtOffer = (arr) => arr.length === 0
      ? '<div class="card-sub">No fruits offered yet.</div>'
      : arr.map(x => {
          const f = (typeof FRUITS !== 'undefined' && FRUITS[x.fruitKey]) || { icon: '🍈', name: x.fruitKey, rarity: 'Common' };
          return `<div style="padding:4px 8px;background:rgba(0,0,0,0.28);border-radius:6px;margin-bottom:4px;font-size:12px;">${f.icon} <b>${escapeHtml(f.name)}</b> <span style="opacity:0.7;">(${f.rarity})</span></div>`;
        }).join('');

    body.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>Your Offer (${myOffer.length}/4)</span><span style="color:${myReady ? '#4ade80' : '#fbbf24'};">${myReady ? '✓ READY' : 'Editing'}</span></div>
          ${fmtOffer(myOffer)}
        </div>
        <div class="card">
          <div class="card-title"><span>${escapeHtml(partnerName)}'s Offer (${theirOffer.length}/4)</span><span style="color:${theirReady ? '#4ade80' : '#fbbf24'};">${theirReady ? '✓ READY' : (t.status === 'pending' ? 'Waiting...' : 'Editing')}</span></div>
          ${fmtOffer(theirOffer)}
        </div>
      </div>
      <div class="card" style="margin-top:8px;">
        <div class="card-title">Your Physical Fruits (Click to Add / Remove)</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
          ${availFruits.length === 0 ? '<span class="card-sub">No physical fruits in inventory.</span>' : availFruits.map(pf => {
            const f = (typeof FRUITS !== 'undefined' && FRUITS[pf.fruitKey]) || { icon: '🍈', name: pf.fruitKey };
            const sel = myIds.has(pf.id);
            return `<button class="btn btn-sm ${sel ? '' : 'btn-sec'}" onclick="OnlineManager.toggleTradeFruit('${pf.id}')">${sel ? '✓ ' : ''}${f.icon} ${escapeHtml(f.name)}</button>`;
          }).join('')}
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;">
        <button class="btn btn-sm btn-sec" onclick="OnlineManager.cancelTrade()">Cancel Trade</button>
        <button class="btn btn-sm" onclick="OnlineManager.toggleTradeReady()" ${t.status === 'pending' ? 'disabled' : ''}>${myReady ? 'Unready' : '✓ Accept / Ready'}</button>
      </div>`;
    modal.classList.add('open');
  }

  function sendTradeInvite(toUid) {
    if (!rtdb || !user || !toUid || toUid === user.uid) return;
    const rp = window.remotePlayers[toUid];
    if (!rp) { if (typeof UIManager !== 'undefined') UIManager.toast('Player is offline.'); return; }
    const tradeId = `trade_${Date.now()}_${user.uid.slice(0, 5)}`;
    const myName = (typeof state !== 'undefined' && state && state.playerName) ? state.playerName : (user.displayName || 'Pirate');
    const payload = {
      id: tradeId,
      fromUid: user.uid, fromName: myName,
      toUid, toName: rp.name || 'Player',
      status: 'pending',
      offers: { [user.uid]: [], [toUid]: [] },
      ready: { [user.uid]: false, [toUid]: false },
      createdAt: Date.now()
    };
    rtdb.ref(`rooms/${getActiveRoomName()}/trades/${tradeId}`).set(payload).then(() => {
      attachTradeListener(tradeId);
      if (typeof UIManager !== 'undefined') UIManager.toast(`Sent trade request to ${rp.name || 'Player'}!`);
    }).catch(() => {});
  }

  function acceptTrade(tradeId) {
    if (!rtdb || !user) return;
    const ref = rtdb.ref(`rooms/${getActiveRoomName()}/trades/${tradeId}`);
    ref.update({ status: 'active' }).then(() => attachTradeListener(tradeId)).catch(() => {});
  }

  function declineTrade(tradeId) {
    if (!rtdb || !user) return;
    rtdb.ref(`rooms/${getActiveRoomName()}/trades/${tradeId}`).update({ status: 'cancelled' }).catch(() => {});
    const modal = document.getElementById('tradeModal');
    if (modal) modal.classList.remove('open');
  }

  function toggleTradeFruit(pfId) {
    if (!rtdb || !user || !activeTradeRef || typeof state === 'undefined' || !state) return;
    const pf = (state.physicalFruits || []).find(p => p.id === pfId);
    if (!pf) return;
    activeTradeRef.once('value', snap => {
      const t = snap.val();
      if (!t || t.status === 'cancelled' || t.status === 'completed') return;
      const cur = ((t.offers && t.offers[user.uid]) || []).slice();
      const idx = cur.findIndex(x => x.id === pfId);
      if (idx !== -1) cur.splice(idx, 1);
      else if (cur.length < 4) cur.push({ id: pf.id, fruitKey: pf.fruitKey });
      else { if (typeof UIManager !== 'undefined') UIManager.toast('Max 4 fruits per trade!'); return; }
      activeTradeRef.update({
        [`offers/${user.uid}`]: cur,
        [`ready/${t.fromUid}`]: false,
        [`ready/${t.toUid}`]: false
      }).catch(() => {});
    });
  }

  function toggleTradeReady() {
    if (!rtdb || !user || !activeTradeRef) return;
    activeTradeRef.once('value', snap => {
      const t = snap.val();
      if (!t || t.status !== 'active') return;
      const cur = !!(t.ready && t.ready[user.uid]);
      activeTradeRef.child(`ready/${user.uid}`).set(!cur).catch(() => {});
    });
  }

  function cancelTrade() {
    const modal = document.getElementById('tradeModal');
    if (modal) modal.classList.remove('open');
    if (activeTradeRef) {
      activeTradeRef.update({ status: 'cancelled' }).catch(() => {});
      activeTradeRef.off();
      activeTradeRef = null;
    }
    activeTradeId = null;
  }

  return {
    init, loadCloudSave, saveCloud, startSync, stopSync, sendChat,
    emitVfx, emitBossHit, checkPvpHit, inspectPlayer, tryClickPlayer,
    emitRaidInvite: (kind) => {
      if (!rtdb || !user) return;
      const myName = (typeof state !== 'undefined' && state && state.playerName) ? state.playerName : 'Player';
      rtdb.ref(`rooms/${getActiveRoomName()}/raidInvites`).push({ hostUid: user.uid, hostName: myName, kind, ts: Date.now() }).catch(() => {});
    },
    sendTradeInvite, acceptTrade, declineTrade, toggleTradeFruit, toggleTradeReady, cancelTrade,
    tick, drawRemotePlayers, isOnline: () => !!user
  };
})();
