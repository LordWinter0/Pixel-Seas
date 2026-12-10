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
  let chatRef = null;
  let chatCollapsed = false;

  function setStatus(msg, color = '#94a3b8') {
    const el = document.getElementById('authStatusText');
    if (el) { el.textContent = msg; el.style.color = color; }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function init() {
    if (initialized) return;
    initialized = true;
    const box = document.getElementById('authBox');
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
    const chatHead = document.getElementById('onlineChatHead');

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

    if (chatHead) chatHead.onclick = () => {
      chatCollapsed = !chatCollapsed;
      const body = document.getElementById('onlineChatBody');
      if (body) body.style.display = chatCollapsed ? 'none' : 'block';
    };

    if (chatInput) chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const txt = chatInput.value.trim();
        if (txt) sendChat(txt);
        chatInput.value = '';
        chatInput.blur();
      } else if (e.key === 'Escape') {
        chatInput.blur();
      }
    });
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

    const myRef = rtdb.ref(`rooms/sea1/players/${user.uid}`);
    myRef.onDisconnect().remove();

    playersRef = rtdb.ref('rooms/sea1/players');
    playersRef.on('value', snap => {
      const val = snap.val() || {};
      const now = Date.now();
      const next = {};
      let count = 0;
      Object.entries(val).forEach(([uid, p]) => {
        if (!p || (now - (p.updatedAt || 0) > 20000)) return;
        count++;
        if (uid === user.uid) return;
        const prev = window.remotePlayers[uid];
        next[uid] = Object.assign({}, p, {
          drawX: prev ? prev.drawX : p.x,
          drawY: prev ? prev.drawY : p.y
        });
      });
      window.remotePlayers = next;
      const cntEl = document.getElementById('onlineCountLbl');
      if (cntEl) cntEl.textContent = `🟢 ${count} Online`;
    });

    chatRef = rtdb.ref('rooms/sea1/chat').limitToLast(15);
    chatRef.on('value', snap => {
      const msgsEl = document.getElementById('onlineChatMsgs');
      if (!msgsEl) return;
      const val = snap.val() || {};
      const list = Object.values(val).sort((a, b) => (a.ts || 0) - (b.ts || 0));
      msgsEl.innerHTML = list.map(m =>
        `<div><b style="color:${m.faction==='marine'?'#93c5fd':'#fde047'};">${escapeHtml(m.name)}:</b> ${escapeHtml(m.text)}</div>`
      ).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    });

    syncTimer = setInterval(() => {
      if (!state || !user || !rtdb) return;
      const name = user.displayName || (user.email ? user.email.split('@')[0] : 'Pirate');
      myRef.set({
        name: name.slice(0, 18),
        x: Math.round(player.x),
        y: Math.round(player.y),
        z: Math.round(player.z || 0),
        dirX: +(player.dirX || 1).toFixed(2),
        dirY: +(player.dirY || 0).toFixed(2),
        race: state.race || 'Human',
        faction: state.faction || 'pirate',
        level: state.level || 1,
        inBoat: !!state.inBoat,
        swing: (player.swingTimer || 0) > 0,
        updatedAt: Date.now()
      }).catch(() => {});
    }, 100);
  }

  function stopSync() {
    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    if (playersRef) { playersRef.off(); playersRef = null; }
    if (chatRef) { chatRef.off(); chatRef = null; }
    if (rtdb && user) { try { rtdb.ref(`rooms/sea1/players/${user.uid}`).remove(); } catch {} }
    window.remotePlayers = {};
    const chatBox = document.getElementById('onlineChatBox');
    if (chatBox) chatBox.style.display = 'none';
  }

  function sendChat(text) {
    if (!rtdb || !user) return;
    const name = user.displayName || (user.email ? user.email.split('@')[0] : 'Pirate');
    rtdb.ref('rooms/sea1/chat').push({
      uid: user.uid,
      name: name.slice(0, 18),
      faction: state ? state.faction : 'pirate',
      text: text.slice(0, 140),
      ts: Date.now()
    });
  }

  function tick(dt) {
    const k = Math.min(1, dt * 12);
    Object.values(window.remotePlayers).forEach(rp => {
      rp.drawX += (rp.x - rp.drawX) * k;
      rp.drawY += (rp.y - rp.drawY) * k;
    });
  }

  function drawRemotePlayers(ctx, camX, camY, w, h) {
    Object.values(window.remotePlayers).forEach(rp => {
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
        drawPixelCharacter(rx, ry, {
          scale: 1.05,
          race: rp.race || 'Human',
          faceX: rp.dirX || 0,
          faceY: rp.dirY || 1,
          swingTimer: rp.swing ? 0.14 : 0
        });
      }
      const badge = `${rp.faction === 'marine' ? '⚓' : '🏴‍☠️'} [Lv.${rp.level || 1}] ${rp.name || 'Player'}`;
      ctx.font = 'bold 10.5px sans-serif';
      const tw = ctx.measureText(badge).width + 12;
      ctx.fillStyle = 'rgba(9, 14, 26, 0.82)';
      ctx.fillRect(rx - tw / 2, ry - 48, tw, 16);
      ctx.fillStyle = rp.faction === 'marine' ? '#93c5fd' : '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText(badge, rx, ry - 36);
      ctx.restore();
    });
  }

  return { init, loadCloudSave, saveCloud, startSync, stopSync, sendChat, tick, drawRemotePlayers, isOnline: () => !!user };
})();
