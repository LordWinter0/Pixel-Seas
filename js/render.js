'use strict';
/* ===================== ROBLOX R6 AVATAR RENDERING ===================== */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// Beveled block: base fill, light top/left edge, dark bottom/right edge, black outline
function robloxBlock(x, y, w, h, col, hit) {
  const c = hit ? '#ffffff' : col;
  ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
  if (!hit) {
    ctx.fillStyle = shade(col, 34); ctx.fillRect(x, y, w, Math.max(1, h * 0.12)); ctx.fillRect(x, y, Math.max(1, w * 0.1), h);
    ctx.fillStyle = shade(col, -42); ctx.fillRect(x, y + h - Math.max(1, h * 0.12), w, Math.max(1, h * 0.12)); ctx.fillRect(x + w - Math.max(1, w * 0.1), y, Math.max(1, w * 0.1), h);
  }
  ctx.strokeStyle = 'rgba(8,10,20,0.9)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

// Classic Roblox smiley face (two eyes + curved smile)
function robloxFace(hx, hy, hw, hh, k, shades, ox = 0, oy = 0) {
  const fx = hx + ox, fy = hy + oy;
  if (shades) {
    ctx.fillStyle = '#0b0b12';
    ctx.fillRect(fx + hw * 0.12, fy + hh * 0.34, hw * 0.34, hh * 0.2);
    ctx.fillRect(fx + hw * 0.54, fy + hh * 0.34, hw * 0.34, hh * 0.2);
    ctx.fillStyle = 'rgba(244,63,94,0.55)';
    ctx.fillRect(fx + hw * 0.14, fy + hh * 0.36, hw * 0.12, hh * 0.08);
    ctx.fillRect(fx + hw * 0.56, fy + hh * 0.36, hw * 0.12, hh * 0.08);
  } else {
    ctx.fillStyle = '#111827';
    ctx.fillRect(fx + hw * 0.24, fy + hh * 0.35, k * 0.6, k * 0.95);
    ctx.fillRect(fx + hw * 0.60, fy + hh * 0.35, k * 0.6, k * 0.95);
  }
  ctx.strokeStyle = '#111827'; ctx.lineWidth = Math.max(1, k * 0.35); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(fx + hw / 2, fy + hh * 0.52, hw * 0.22, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
}

// Roblox "Bacon Hair": swept brown fringe + side bump, drawn as chunky blocks
function robloxBaconHair(hx, hy, hw, hh, k, col, hit) {
  const c = hit ? '#fff' : col;
  ctx.fillStyle = c;
  ctx.fillRect(hx - k * 0.35, hy - k * 0.9, hw + k * 0.7, k * 1.7);          // crown
  ctx.fillRect(hx - k * 0.35, hy, k * 0.9, hh * 0.55);                        // left sideburn
  ctx.fillRect(hx + hw - k * 0.55, hy, k * 0.9, hh * 0.55);                  // right sideburn
  ctx.fillRect(hx + k * 0.2, hy + k * 0.7, hw * 0.55, k * 0.85);            // swept fringe
  if (!hit) {
    ctx.fillStyle = shade(col, 38); ctx.fillRect(hx, hy - k * 0.8, hw * 0.55, k * 0.45);
    ctx.fillStyle = shade(col, -38); ctx.fillRect(hx + k * 0.2, hy + k * 1.35, hw * 0.55, k * 0.2);
    ctx.fillStyle = shade(col, -26); ctx.fillRect(hx + hw * 0.6, hy - k * 0.3, k * 0.4, k * 1.1); ctx.fillRect(hx + hw * 0.78, hy - k * 0.5, k * 0.35, k * 1.2);
  }
  ctx.strokeStyle = 'rgba(8,10,20,0.9)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(hx - k * 0.35 + 0.5, hy - k * 0.9 + 0.5, hw + k * 0.7 - 1, k * 1.7 - 1);
}

const FRUIT_WEAPON_KEYS = new Set(['Light','Ice','Dark','Flame']);

function getActiveHakiHex(keyOverride) {
  const k = keyOverride || ((typeof state !== 'undefined' && state && state.hakiColor) ? state.hakiColor : 'Default');
  const def = (typeof HAKI_COLORS !== 'undefined' && HAKI_COLORS[k]) ? HAKI_COLORS[k] : { color:'#1e1b4b', glow:'#7c3aed' };
  if (def.rainbow) {
    const hue = Math.floor((performance.now() * 0.18) % 360);
    return `hsl(${hue}, 92%, 58%)`;
  }
  return def.color;
}
function drawHeldWeapon(hx, hy, ang, kind, key, k, s, haki, upgLv = 0, isOffhand = false, hakiColorKey = null) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  const sc = k * 0.48;
  ctx.scale(sc, sc);
  const hCol = getActiveHakiHex(hakiColorKey);
  const outline = '#0b0d14';

  if (kind === 'fruit') {
    if (key === 'Light') {
      // Glowing Golden Light Spear
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-10, -2, 34, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-10, -1, 34, 1.5);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(10, -7, 3.5, 14);
      ctx.beginPath(); ctx.moveTo(24, -4.5); ctx.lineTo(38, 0); ctx.lineTo(24, 4.5); ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6; ctx.stroke();
    } else if (key === 'Ice') {
      // Crystalline Cyan Ice Trident
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-10, -2, 30, 4);
      ctx.fillStyle = '#bae6fd'; ctx.fillRect(-10, -1, 30, 1.5);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(18, -8, 3.5, 16);
      // 3 prongs
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.moveTo(21, -7.5); ctx.lineTo(34, -6); ctx.lineTo(21, -4.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(21, -2.5); ctx.lineTo(38, 0); ctx.lineTo(21, 2.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(21, 4.5); ctx.lineTo(34, 6); ctx.lineTo(21, 7.5); ctx.closePath(); ctx.fill();
    } else if (key === 'Blade') {
      // Silver-Cyan Energy Cutlass
      ctx.fillStyle = '#334155'; ctx.fillRect(-4, -2, 10, 4);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(6, -6, 3, 12);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(9, -3, 24, 6);
      ctx.fillStyle = '#7dd3fc'; ctx.fillRect(9, -3, 24, 2);
      ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(9, -3, 24, 6);
    } else if (key === 'Control') {
      // Kikoku (Teal-aura Nodachi)
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-8, -2, 14, 4);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(6, -6.5, 3, 13);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(9, -2.5, 30, 5);
      ctx.fillStyle = '#2dd4bf'; ctx.fillRect(9, -2.5, 30, 2);
      ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 1.4; ctx.strokeRect(9, -2.5, 30, 5);
    } else if (key === 'Rumble') {
      // Electric Thunder Staff
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(-10, -2, 32, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(24, 0, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(24, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (key === 'Flame') {
      // Blazing Solar Flame Halberd (Awakened Flame)
      ctx.fillStyle = '#7c2d12'; ctx.fillRect(-8, -2, 18, 4);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(10, -6.5, 3.5, 13);
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(13, -4); ctx.quadraticCurveTo(26, -8, 36, 0); ctx.quadraticCurveTo(26, 8, 13, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(15, -1.8); ctx.lineTo(31, 0); ctx.lineTo(15, 1.8); ctx.closePath(); ctx.fill();
    } else if (key === 'Dark') {
      // Dark Shadow Scythe
      ctx.fillStyle = '#1e1b4b'; ctx.fillRect(-10, -2, 34, 4);
      ctx.fillStyle = '#7e22ce'; ctx.fillRect(-10, -1, 34, 1.5);
      ctx.fillStyle = '#09090b';
      ctx.beginPath(); ctx.moveTo(22, -2); ctx.quadraticCurveTo(36, -15, 24, -22); ctx.quadraticCurveTo(28, -9, 18, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 1.6; ctx.stroke();
    } else if (key === 'Shadow') {
      // Crimson-Violet Scythe
      ctx.fillStyle = '#312e81'; ctx.fillRect(-10, -2, 32, 4);
      ctx.fillStyle = '#c026d3';
      ctx.beginPath(); ctx.moveTo(20, -2); ctx.quadraticCurveTo(32, -12, 22, -18); ctx.quadraticCurveTo(25, -8, 17, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.3; ctx.stroke();
    } else if (key === 'Spirit') {
      // Soul Sorcerer Staff
      ctx.fillStyle = '#7c2d12'; ctx.fillRect(-10, -2, 30, 4);
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(22, -3, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(22, 3, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'Sand') {
      // Golden Desert Spada Scimitar
      ctx.fillStyle = '#78350f'; ctx.fillRect(-4, -2, 10, 4);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(6, -5.5, 3, 11);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(9, -3); ctx.quadraticCurveTo(24, -6, 33, -1); ctx.lineTo(29, 3); ctx.lineTo(9, 2.5); ctx.closePath(); ctx.fill();
    } else if (key === 'Gas') {
      // Toxic Gas Knight Lance
      ctx.fillStyle = '#4c1d95'; ctx.fillRect(-10, -2, 30, 4);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath(); ctx.moveTo(20, -5); ctx.lineTo(36, 0); ctx.lineTo(20, 5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Sword rendering (13 unique First Sea swords)
  const sw = SWORDS[key] || { color: '#cbd5e1', range: 68 };
  const bc = haki ? hCol : sw.color;
  const len = Math.max(22, (sw.range || 68) * 0.42);
  ctx.fillStyle = '#3a2410'; ctx.fillRect(-5, -2.2, 11, 4.4);
  if (key === 'IronMace') {
    ctx.fillStyle = '#475569'; ctx.fillRect(6, -2, 16, 4);
    ctx.fillStyle = haki ? hCol : '#64748b';
    ctx.beginPath(); ctx.arc(24, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
  } else if (key === 'Trident' || key === 'DragonTrident') {
    const isDT = key === 'DragonTrident';
    ctx.fillStyle = isDT ? '#0f766e' : '#0284c7'; ctx.fillRect(6, -2, 18, 4);
    ctx.fillStyle = isDT ? '#2dd4bf' : '#fbbf24'; ctx.fillRect(22, -7.5, 3, 15);
    ctx.fillStyle = isDT ? '#cffafe' : bc;
    ctx.fillRect(25, -7, 11, 2.5); ctx.fillRect(25, -1.5, 15, 3); ctx.fillRect(25, 4.5, 11, 2.5);
  } else if (key === 'GravityCane') {
    ctx.fillStyle = '#4c1d95'; ctx.fillRect(-4, -2, 28, 4);
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(25, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 1.4; ctx.stroke();
  } else if (key === 'MidnightBlade') {
    ctx.fillStyle = '#312e81'; ctx.fillRect(-4, -2, 10, 4);
    ctx.fillStyle = '#818cf8'; ctx.fillRect(6, -6.5, 3, 13);
    ctx.fillStyle = haki ? hCol : '#4f46e5';
    ctx.beginPath(); ctx.moveTo(9, -2.5); ctx.lineTo(len + 6, 0); ctx.lineTo(9, 2.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0e7ff'; ctx.fillRect(10, -0.8, len - 4, 1.5);
  } else if (key === 'Koko') {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-5, -2, 11, 4);
    ctx.fillStyle = '#2dd4bf'; ctx.fillRect(6, -6, 3, 12);
    ctx.fillStyle = haki ? hCol : '#e2e8f0';
    ctx.fillRect(9, -2.2, len + 2, 4.4);
    ctx.fillStyle = '#2dd4bf'; ctx.fillRect(9, -2.2, len + 2, 1.6);
  } else if (key === 'Jitte') {
    ctx.fillStyle = '#334155'; ctx.fillRect(-4, -2, 10, 4);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(6, -2.5, 22, 5); ctx.fillRect(10, -7, 3, 5);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(24, -2.5, 4, 5);
  } else if (key === 'Bisento') {
    ctx.fillStyle = '#78350f'; ctx.fillRect(-6, -2, 28, 4);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(20, -5, 4, 10);
    ctx.fillStyle = bc;
    ctx.beginPath(); ctx.moveTo(24, -3); ctx.quadraticCurveTo(36, -10, 40, 0); ctx.quadraticCurveTo(34, 6, 24, 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.3; ctx.stroke();
  } else if (key === 'Pole') {
    ctx.fillStyle = '#d97706'; ctx.fillRect(-6, -2, 30, 4);
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(26, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5; ctx.stroke();
  } else if (key === 'Pipe') {
    ctx.fillStyle = haki ? hCol : '#64748b'; ctx.fillRect(-4, -2.5, 30, 5);
    ctx.fillStyle = '#f97316'; ctx.fillRect(24, -2.5, 4, 5);
    ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(-4, -2.5, 32, 5);
  } else if (key === 'SharkSaw') {
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(6, -6, 3.5, 12);
    ctx.fillStyle = bc; ctx.fillRect(9.5, -3.5, len, 7);
    ctx.fillStyle = '#e2e8f0';
    for (let sx = 12; sx < 9.5 + len; sx += 5) ctx.fillRect(sx, -5.5, 2.5, 2.5);
    ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(9.5, -3.5, len, 7);
  } else if (key === 'SoulCane') {
    ctx.fillStyle = '#1e1b4b'; ctx.fillRect(-4, -2, 28, 4);
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(24, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (key === 'DualHeaded') {
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(5, -6, 3, 12);
    ctx.fillStyle = bc; ctx.fillRect(8, -3, len * 0.9, 6);
    ctx.fillRect(-len * 0.55, -2.5, len * 0.55, 5);
    ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(8, -3, len * 0.9, 6);
  } else if (kind === 'gun') {
    const gCol = {
      Slingshot:'#a16207', Flintlock:'#94a3b8', DualFlintlock:'#facc15', Musket:'#cbd5e1',
      Blunderbuss:'#b45309', MarineRifle:'#60a5fa', HarpoonGun:'#06b6d4', Cannon:'#ea580c',
      Bazooka:'#dc2626', ThunderRifle:'#38bdf8', RefinedSlingshot:'#4ade80', RefinedFlintlock:'#fbbf24', RefinedMusket:'#cbd5e1', BizarreRifle:'#a855f7', AcidumRifle:'#84cc16', Kabucha:'#f59e0b'
    }[key] || '#cbd5e1';
    if (key === 'Kabucha') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(-2, -2, 12, 4);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(19, -9); ctx.moveTo(9, 0); ctx.lineTo(19, 9); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(19, -9); ctx.lineTo(14, 0); ctx.lineTo(19, 9); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(14, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'AcidumRifle') {
      ctx.fillStyle = '#365314'; ctx.fillRect(-4, -3, 11, 6);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(5, -3.5, 22, 6);
      ctx.fillStyle = '#84cc16'; ctx.fillRect(10, -5.5, 11, 2.5);
      ctx.fillStyle = '#bef264'; ctx.fillRect(27, -2, 6, 4);
    } else if (key === 'BizarreRifle') {
      ctx.fillStyle = '#3b0764'; ctx.fillRect(-4, -3, 11, 6);
      ctx.fillStyle = '#1e1b4b'; ctx.fillRect(5, -3, 21, 5.5);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(9, -4.5, 12, 2);
      ctx.fillStyle = '#e9d5ff'; ctx.beginPath(); ctx.arc(26, -0.5, 3, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'RefinedSlingshot') {
      ctx.fillStyle = '#14532d'; ctx.fillRect(-2, -2, 11, 4);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(16, -7); ctx.moveTo(8, 0); ctx.lineTo(16, 7); ctx.stroke();
      ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(16, -7); ctx.lineTo(12, 0); ctx.lineTo(16, 7); ctx.stroke();
    } else if (key === 'RefinedFlintlock') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(-3, -2, 9, 5);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(5, -3.5, 16, 4.5);
      ctx.fillStyle = '#fde047'; ctx.fillRect(18, -4.5, 3, 6);
    } else if (key === 'RefinedMusket') {
      ctx.fillStyle = '#451a03'; ctx.fillRect(-5, -2.5, 13, 5);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(7, -2.8, 25, 4);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(13, -4, 7, 1.8);
    } else if (key === 'Slingshot') {
      ctx.fillStyle = '#92400e'; ctx.fillRect(2, -2, 12, 4);
      ctx.fillRect(14, -7, 4, 14);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(10, 0); ctx.lineTo(16, 6); ctx.stroke();
    } else if (key === 'Bazooka' || key === 'Cannon') {
      ctx.fillStyle = '#334155'; ctx.fillRect(-6, -4.5, 28, 9);
      ctx.fillStyle = gCol; ctx.fillRect(16, -5.5, 10, 11);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(25, -3.5, 3, 7);
      ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(-6, -4.5, 32, 9);
    } else if (key === 'Musket' || key === 'MarineRifle' || key === 'ThunderRifle' || key === 'HarpoonGun') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(-2, -2, 12, 5);
      ctx.fillStyle = gCol; ctx.fillRect(8, -2.5, 22, 4.5);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(14, -3, 2.5, 5.5);
      ctx.strokeStyle = outline; ctx.lineWidth = 1.1; ctx.strokeRect(8, -2.5, 22, 4.5);
    } else {
      // Flintlock, DualFlintlock, Blunderbuss
      ctx.fillStyle = '#78350f'; ctx.fillRect(0, -1, 9, 5);
      ctx.fillStyle = gCol; ctx.fillRect(6, -3, key === 'Blunderbuss' ? 16 : 13, key === 'Blunderbuss' ? 5.5 : 4);
      ctx.strokeStyle = outline; ctx.lineWidth = 1.1; ctx.strokeRect(6, -3, key === 'Blunderbuss' ? 16 : 13, key === 'Blunderbuss' ? 5.5 : 4);
    }
  } else {
    // Katana, DualKatana, TripleKatana, TTK, Shisui, Saddi, Wando, Rengoku, WardensSword, Saber
    const guardMap = { Saber:'#fbbf24', WardensSword:'#fbbf24', TrueTripleKatana:'#fde047', Rengoku:'#ef4444', Shisui:'#c084fc', Saddi:'#fbbf24', Wando:'#4ade80' };
    const bladeMap = { Shisui:'#e9d5ff', Saddi:'#fef08a', Wando:'#bbf7d0', TrueTripleKatana:'#fef9c3', Rengoku:'#fca5a5' };
    ctx.fillStyle = guardMap[key] || '#d4a017';
    ctx.fillRect(6, -6.5, 3.5, 13);
    ctx.fillStyle = haki ? hCol : (bladeMap[key] || bc);
    ctx.fillRect(9.5, -3, len, 6);
    ctx.fillStyle = haki ? 'rgba(168,85,247,0.65)' : 'rgba(255,255,255,0.5)';
    ctx.fillRect(9.5, -3, len, 1.8);
    if (upgLv > 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(9.5, 1.5, len, 1.5);
    }
    ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.strokeRect(9.5, -3, len, 6);
  }
  ctx.restore();
}

function drawPixelCharacter(cx, cy, opts) {
  const s = opts.scale || 1;
  const k = 2.25 * s;
  const animT = (typeof player !== 'undefined' && player) ? player.animTime : (performance.now() / 1000);
  const isIdle = !opts.bob && !(opts.swingTimer > 0);
  const idleBreath = isIdle ? Math.sin(animT * 3.0) : 0;
  const swing = opts.bob ? Math.sin(opts.bob) : (idleBreath * 0.14);
  const bob = opts.bob ? Math.abs(Math.sin(opts.bob)) * -1.3 * s : (idleBreath * -0.55 * s);
  const atkP = (opts.swingTimer || 0) > 0 ? Math.min(1, opts.swingTimer / 0.22) : 0;
  const atkArc = atkP > 0 ? Math.sin(atkP * Math.PI) : 0;
  const combo = opts.comboStep || 0;
  const st = opts.activeStyle || 'Combat';
  const mode = opts.activeMode || (opts.heldWeapon ? 'sword' : 'style');
  const skin = opts.skin || '#f5cfa0';
  const shirt = opts.shirt || '#0284c7';
  const pants = opts.pants || '#1f2a44';
  const hit = !!opts.hit;
  const _hakiHex = getActiveHakiHex(opts.hakiColor);
  const armSkin = opts.haki ? _hakiHex : skin;
  const fx = opts.faceX ?? 0;
  const fy = opts.faceY ?? 1;
  const facingBack = fy < -0.42 && Math.abs(fx) < 0.75;
  const lookOx = Math.max(-1.1, Math.min(1.1, fx)) * k * 1.15;
  const lookOy = Math.max(-0.45, Math.min(0.6, fy)) * k * 0.55;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy + bob));

  // Back accessories (Angel wings, Enel Tomoe Drums, Flowing Pirate/Marine Coat, Mink tail)
  if (opts.tomoeDrums) {
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.arc(0, -3 * k, 8.5 * k, -Math.PI*0.88, -Math.PI*0.12); ctx.stroke();
    [-7.5, -4, 4, 7.5].forEach((dx, idx) => {
      const dy = -4.5 * k - (idx === 1 || idx === 2 ? 4.2 * k : 1.5 * k);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(dx * k, dy, 2.1 * k, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.2; ctx.stroke();
    });
  }
  if (opts.race === 'Angel' || opts.wings) {
    const flap = Math.sin(player.animTime * 5) * 0.6 * k;
    ctx.fillStyle = opts.wingColor || '#fff7c2';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(-10.5 * k - i * k * 0.6, -6.5 * k + i * 1.8 * k + flap, 5 * k, 1.7 * k);
      ctx.fillRect(5.5 * k + i * k * 0.6, -6.5 * k + i * 1.8 * k + flap, 5 * k, 1.7 * k);
    }
  }
  if (opts.capeColor) {
    // Blox Fruits style shoulder-draped Coat/Cape with trim
    const sway = swing * 0.6 * k;
    ctx.fillStyle = opts.capeColor;
    ctx.fillRect(-6.5 * k, -4.5 * k, 13 * k, 15.5 * k);
    ctx.fillStyle = opts.capeTrim || 'rgba(255,255,255,0.22)';
    ctx.fillRect(-6.5 * k, -4.5 * k, 1.8 * k, 15.5 * k);
    ctx.fillRect(4.7 * k, -4.5 * k, 1.8 * k, 15.5 * k);
    if (opts.pinkFluff) {
      ctx.fillStyle = '#f472b6';
      [-6, -3, 0, 3, 6].forEach(px => { ctx.beginPath(); ctx.arc(px * k, -4.5 * k, 2.2 * k, 0, Math.PI * 2); ctx.fill(); });
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-4.5 * k, 9 * k + sway*0.1, 9 * k, 2 * k);
  }
  if (opts.backSword) {
    drawHeldWeapon(-2.5 * k, 0, -0.75, 'sword', opts.backSword.key, k * 0.85, s, opts.haki, opts.backSword.upgLv || 0, false, opts.hakiColor);
  }
  if (opts.race === 'Mink') {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(4 * k, 3 * k + swing * k, 4.5 * k, 2.2 * k);
  }

  // Fighting style & sword idle/attack limb offsets
  const isKickStyle = mode === 'style' && (st === 'DarkStep' || st === 'DeathStep');
  const kickSide = combo % 2 === 0 ? 1 : -1;
  const lLegX = -4 * k + (isKickStyle && atkArc > 0 && kickSide < 0 ? fx * 4.5 * k * atkArc : 0);
  const rLegX = 0 + (isKickStyle && atkArc > 0 && kickSide > 0 ? fx * 4.5 * k * atkArc : 0);
  const lLegY = 4 * k + swing * k * 0.8 - (isKickStyle && atkArc > 0 && kickSide < 0 ? 2.6 * k * atkArc : 0);
  const rLegY = 4 * k - swing * k * 0.8 - (isKickStyle && atkArc > 0 && kickSide > 0 ? 2.6 * k * atkArc : 0);

  // Legs (R6 articulated blocks)
  robloxBlock(lLegX, lLegY, 4 * k, 7 * k, pants, hit);
  robloxBlock(rLegX, rLegY, 4 * k, 7 * k, pants, hit);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(lLegX, lLegY + 5.8 * k, 4 * k, 1.3 * k);
  ctx.fillRect(rLegX, rLegY + 5.8 * k, 4 * k, 1.3 * k);
  if (isKickStyle && !hit) {
    const kickCol = st === 'DeathStep' ? '#38bdf8' : '#f97316';
    ctx.fillStyle = kickCol;
    ctx.globalAlpha = atkArc > 0 ? 0.85 : (0.35 + 0.2 * Math.sin(animT * 7));
    ctx.fillRect(rLegX + 0.5 * k, rLegY + 5.5 * k, 3 * k, 1.6 * k);
    if (atkArc > 0) ctx.fillRect((kickSide > 0 ? rLegX : lLegX) - 1 * k, (kickSide > 0 ? rLegY : lLegY) + 4.5 * k, 6 * k, 2.2 * k);
    ctx.globalAlpha = 1;
  }

  // Arms (style idle stance + punch/slash combo animation)
  const guardLift = (mode === 'style' && !isKickStyle) ? -1.2 * k : 0;
  const punchRight = (combo % 2 === 0 || combo === 3);
  const punchLeft = (combo % 2 === 1 || combo === 3);
  const isGunMode = opts.heldWeapon && opts.heldWeapon.kind === 'gun';
  const punchDist = (mode === 'style' && !isKickStyle) ? 4.8 * k * atkArc : (isGunMode ? -2.4 * k * atkArc : (opts.heldWeapon ? 2.8 * k * atkArc : 0));
  const lArmX = -8 * k + (punchLeft ? fx * punchDist : 0);
  const rArmX = 4 * k + (punchRight ? fx * punchDist : 0);
  const lArmY = -4 * k - swing * k * 0.7 + guardLift + (punchLeft ? fy * punchDist * 0.55 - 0.8 * k * atkArc : 0);
  const rArmY = -4 * k + swing * k * 0.7 + guardLift + (punchRight ? fy * punchDist * 0.55 - 0.8 * k * atkArc : 0);

  robloxBlock(lArmX, lArmY, 4 * k, 8 * k, armSkin, hit);
  robloxBlock(rArmX, rArmY, 4 * k, 8 * k, armSkin, hit);
  if (!hit && !opts.haki) {
    ctx.fillStyle = shirt;
    ctx.fillRect(lArmX + 0.5, lArmY + 0.5, 4 * k - 1, 3.2 * k);
    ctx.fillRect(rArmX + 0.5, rArmY + 0.5, 4 * k - 1, 3.2 * k);
  }
  if (mode === 'style' && !isKickStyle && !hit) {
    const auraMap = { Electric:'#38bdf8', WaterKungFu:'#0ea5e9', SharkmanKarate:'#22d3ee', DragonBreath:'#ef4444', DragonTalon:'#f97316', Superhuman:'#fde047' };
    const ac = auraMap[st];
    if (ac) {
      ctx.fillStyle = ac;
      ctx.globalAlpha = atkArc > 0 ? 0.9 : (0.3 + 0.2 * Math.sin(animT * 8));
      ctx.fillRect(lArmX + 0.6 * k, lArmY + 6.2 * k, 2.8 * k, 1.8 * k);
      ctx.fillRect(rArmX + 0.6 * k, rArmY + 6.2 * k, 2.8 * k, 1.8 * k);
      ctx.globalAlpha = 1;
    }
  }
  if (opts.epaulettes) {
    robloxBlock(-8.6 * k, -4.8 * k, 4.4 * k, 1.8 * k, '#fbbf24', hit);
    robloxBlock(4.2 * k, -4.8 * k, 4.4 * k, 1.8 * k, '#fbbf24', hit);
  }

  // Torso with belt/emblem detail
  robloxBlock(-4 * k, -4 * k, 8 * k, 8 * k, shirt, hit);
  if (!hit) {
    ctx.fillStyle = shade(shirt, 55); ctx.fillRect(-1 * k, -3 * k, 2 * k, 6 * k);
    ctx.fillStyle = shade(shirt, -50); ctx.fillRect(-4 * k + 1, 3 * k, 8 * k - 2, k * 0.9);
    if (opts.cyborgCore) {
      ctx.fillStyle = '#22d3ee'; ctx.fillRect(-1.5 * k, -2.5 * k, 3 * k, 3 * k);
      ctx.fillStyle = '#fff'; ctx.fillRect(-0.7 * k, -1.7 * k, 1.4 * k, 1.4 * k);
    }
  }

  // Head
  const hw = 6 * k, hh = 5 * k, hx = -3 * k, hy = -9.4 * k;
  robloxBlock(hx, hy, hw, hh, skin, hit);
  if (!hit && !facingBack) robloxFace(hx, hy, hw, hh, k, opts.shades, lookOx, lookOy);

  // Clown Nose (Bobby) or Visor (Cyborg)
  if (opts.clownNose && !hit && !facingBack) {
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(lookOx, hy + hh * 0.54 + lookOy, 1.3 * k, 0, Math.PI*2); ctx.fill();
  }
  if (opts.visor && !hit && !facingBack) {
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(hx + 0.5*k + lookOx * 0.7, hy + hh*0.28 + lookOy, hw - 1*k, 1.4*k);
  }
  // Back of head hair/cape when facing away (moving Up)
  if (facingBack && !hit) {
    const backCol = opts.hairStyle === 'cap' ? (opts.hat || '#1d4ed8') : (opts.hair || '#3b2414');
    robloxBlock(hx - 0.1*k, hy + 0.3*k, hw + 0.2*k, hh - 0.5*k, backCol, false);
  }

  // Hair / Headwear
  const hairStyle = opts.hairStyle || 'bacon';
  if (hairStyle === 'bacon') robloxBaconHair(hx, hy, hw, hh, k, opts.hair || '#7a4a1e', hit);
  else if (hairStyle === 'bandana') { robloxBlock(hx - 0.3 * k, hy - 0.3 * k, hw + 0.6 * k, 1.6 * k, opts.hat || '#b91c1c', hit); }
  else if (hairStyle === 'cap') {
    robloxBlock(hx - 0.4 * k, hy - 1.2 * k, hw + 0.8 * k, 2.4 * k, opts.hat || '#1d4ed8', hit);
    if (!facingBack) robloxBlock(hx + (fx < -0.15 ? -1.4 * k : hw - hw * 0.55 + 1.4 * k), hy + 0.6 * k, hw * 0.55, 0.9 * k, shade(opts.hat || '#1d4ed8', -25), hit);
  } else if (hairStyle === 'crown') {
    robloxBlock(hx, hy - 1.6 * k, hw, 1.8 * k, '#fbbf24', hit);
    ctx.fillStyle = '#fbbf24'; [0.1, 0.42, 0.74].forEach(f => ctx.fillRect(hx + hw * f, hy - 2.8 * k, hw * 0.16, 1.4 * k));
  } else if (hairStyle === 'horns') {
    robloxBlock(hx, hy - 1.4 * k, hw, 1.6 * k, opts.hat || '#581c87', hit);
    robloxBlock(hx - 1.2*k, hy - 3.2*k, 1.4*k, 2.2*k, '#fde047', hit);
    robloxBlock(hx + hw - 0.2*k, hy - 3.2*k, 1.4*k, 2.2*k, '#fde047', hit);
  } else if (hairStyle === 'jester') {
    robloxBlock(hx - 0.8*k, hy - 1.5*k, hw + 1.6*k, 2*k, '#db2777', hit);
    robloxBlock(hx - 1.6*k, hy - 2.8*k, 2*k, 1.8*k, '#fde047', hit);
    robloxBlock(hx + hw - 0.4*k, hy - 2.8*k, 2*k, 1.8*k, '#fde047', hit);
  }

  // Equipped Accessory Hats
  if (opts.accHat === 'marine_cap' && !hit) {
    robloxBlock(hx - 0.5*k, hy - 1.5*k, hw + 1.0*k, 2.5*k, '#f8fafc', false);
    if (!facingBack) robloxBlock(hx + (fx < -0.15 ? -1.4*k : hw - hw*0.55 + 1.4*k), hy + 0.4*k, hw*0.55, 0.9*k, '#1d4ed8', false);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(-0.8*k, hy - 0.9*k, 1.6*k, 1.0*k);
  } else if ((opts.accHat === 'swordsman' || opts.accHat === 'usoap') && !hit) {
    const brimCol = opts.accHat === 'swordsman' ? '#475569' : '#a16207';
    const bandCol = opts.accHat === 'swordsman' ? '#dc2626' : '#f8fafc';
    robloxBlock(hx - 2.0*k, hy - 0.3*k, hw + 4.0*k, 1.2*k, brimCol, false);
    robloxBlock(hx - 0.2*k, hy - 2.4*k, hw + 0.4*k, 2.2*k, brimCol, false);
    ctx.fillStyle = bandCol; ctx.fillRect(hx - 0.2*k, hy - 0.9*k, hw + 0.4*k, 0.7*k);
    if (opts.accHat === 'usoap' && !facingBack) {
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(hx + 0.7*k, hy - 1.8*k, 1.7*k, 1.0*k); ctx.fillRect(hx + 3.6*k, hy - 1.8*k, 1.7*k, 1.0*k);
    } else if (opts.accHat === 'swordsman') {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(hx + hw + 0.1*k, hy - 3.2*k, 1.2*k, 2.2*k);
    }
  }

  // Race markers
  if (opts.race === 'Mink') {
    robloxBlock(hx, hy - 2.4 * k, 1.8 * k, 2.4 * k, '#e2e8f0', hit); robloxBlock(hx + hw - 1.8 * k, hy - 2.4 * k, 1.8 * k, 2.4 * k, '#e2e8f0', hit);
  } else if (opts.race === 'Sharkman') {
    robloxBlock(-0.8 * k, hy - 3 * k, 1.6 * k, 3 * k, '#0284c7', hit);
  } else if (opts.race === 'Angel') {
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, hy - 1.6 * k, 3 * k, 0.9 * k, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Held Sword or Fruit Weapon on hands
  if (opts.heldWeapon && !opts.inBoat) {
    const hwSpec = opts.heldWeapon;
    const swDir = (combo % 2 === 0) ? 1 : -1;
    const swPhase = hwSpec.kind === 'gun'
      ? (atkArc > 0 ? -0.34 * atkArc : idleBreath * 0.03)
      : (atkArc > 0 ? ((atkP - 0.5) * 2.35 * swDir) : (idleBreath * 0.06));
    const rHandX = rArmX + 2 * k, rHandY = rArmY + (hwSpec.kind === 'gun' ? 5.2 * k : 7.2 * k);
    const lHandX = lArmX + 2 * k, lHandY = lArmY + (hwSpec.kind === 'gun' ? 5.2 * k : 7.2 * k);
    const baseAng = (opts.aimAng !== undefined) ? (opts.aimAng + swPhase) : (-0.35 + swPhase);
    const dual = (hwSpec.kind === 'sword' && (hwSpec.key === 'DualKatana' || hwSpec.key === 'TripleKatana' || hwSpec.key === 'TrueTripleKatana')) || (hwSpec.kind === 'fruit' && hwSpec.key === 'Blade') || (hwSpec.kind === 'gun' && hwSpec.key === 'DualFlintlock');
    const useLeft = fx < -0.15;
    if (dual) {
      drawHeldWeapon(rHandX, rHandY, baseAng, hwSpec.kind, hwSpec.key, k, s, opts.haki, hwSpec.upgLv || 0, false, opts.hakiColor);
      drawHeldWeapon(lHandX, lHandY, baseAng + (useLeft ? 0 : 0.35), hwSpec.kind, hwSpec.key, k, s, opts.haki, hwSpec.upgLv || 0, true, opts.hakiColor);
      if (hwSpec.kind === 'sword' && (hwSpec.key === 'TripleKatana' || hwSpec.key === 'TrueTripleKatana')) {
        drawHeldWeapon(0, hy + hh * 0.65, useLeft ? Math.PI - 0.1 : 0.1, hwSpec.kind, hwSpec.key, k * 0.85, s, opts.haki, hwSpec.upgLv || 0, true, opts.hakiColor);
      }
    } else {
      const hxPos = useLeft ? lHandX : rHandX;
      const hyPos = useLeft ? lHandY : rHandY;
      drawHeldWeapon(hxPos, hyPos, baseAng, hwSpec.kind, hwSpec.key, k, s, opts.haki, hwSpec.upgLv || 0, false, opts.hakiColor);
    }
  }

  // Haki aura glow
  if (opts.haki) {
    ctx.strokeStyle = _hakiHex; ctx.globalAlpha = 0.55 + 0.3 * Math.sin(player.animTime * 9);
    ctx.lineWidth = 2.6; ctx.strokeRect(-9 * k, -12 * k, 18 * k, 24 * k);
  }
  ctx.restore();
}

const _texCache = {};
function getTexture(key, base, specks, size) {
  if (_texCache[key]) return _texCache[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, size, size);
  let seed = 0; for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const n = size * size / 14;
  for (let i = 0; i < n; i++) {
    g.fillStyle = specks[Math.floor(rnd() * specks.length)];
    const sz = rnd() < 0.2 ? 3 : 2;
    g.fillRect(Math.floor(rnd() * size / 2) * 2, Math.floor(rnd() * size / 2) * 2, sz, sz);
  }
  if (key === 'cobble') { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1; for (let y = 0; y < size; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(size, y); g.stroke(); for (let x = (y / 8) % 2 ? 0 : 8; x < size; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); } } }
  return (_texCache[key] = ctx.createPattern(c, 'repeat'));
}

function avatarOpts(isPortrait = false) {
  const raceDef = RACES[state.race];
  const acc = state.equippedAccessory;
  const capeMap = {
    BlackCape: '#0f172a',
    Coat: '#f8fafc',
    MegalosCoat: '#0f172a',
    PinkCoat: '#ec4899'
  };
  const trimMap = {
    BlackCape: '#334155',
    Coat: '#fbbf24',
    MegalosCoat: '#38bdf8',
    PinkCoat: '#f472b6'
  };
  const accHatMap = {
    MarineCap: 'marine_cap',
    SwordsmanHat: 'swordsman',
    UsoapsHat: 'usoap'
  };
  let heldWeapon = null, backSword = null;
  const hasFruitWeapon = state.activeMode === 'fruit' && state.equippedFruit && FRUIT_WEAPON_KEYS.has(state.equippedFruit) && ((state.equippedFruit !== 'Dark' && state.equippedFruit !== 'Flame') || ((state.awakenedMoves && state.awakenedMoves[state.equippedFruit] && state.awakenedMoves[state.equippedFruit].length > 0)));
  if (hasFruitWeapon) {
    heldWeapon = { kind: 'fruit', key: state.equippedFruit };
  } else if (state.equippedSword && (state.activeMode === 'sword' || isPortrait)) {
    heldWeapon = { kind: 'sword', key: state.equippedSword, upgLv: (state.swordUpgrades && state.swordUpgrades[state.equippedSword]) || 0 };
  } else if (state.equippedGun && state.activeMode === 'gun') {
    heldWeapon = { kind: 'gun', key: state.equippedGun };
    if (state.equippedSword) backSword = { key: state.equippedSword, upgLv: (state.swordUpgrades && state.swordUpgrades[state.equippedSword]) || 0 };
  } else if (state.equippedSword) {
    backSword = { key: state.equippedSword, upgLv: (state.swordUpgrades && state.swordUpgrades[state.equippedSword]) || 0 };
  }
  const ap = (state && state.appearance) ? state.appearance : {};
  const hairCol = ap.hair || (raceDef.hair === '#3b2414' ? '#7a4a1e' : raceDef.hair);
  return {
    race: state.race, skin: player.buddhaForm ? '#fde047' : (ap.skin || raceDef.skin),
    hair: hairCol, hat: hairCol, hairStyle: ap.hairStyle || 'bacon', pants: ap.pants || '#1f2a44',
    shirt: player.buddhaForm ? '#facc15' : (ap.shirt || '#0284c7'), haki: state.haki.enhActive, hakiColor: state.hakiColor || 'Default',
    capeColor: capeMap[acc] || null,
    capeTrim: trimMap[acc] || null,
    pinkFluff: acc === 'PinkCoat',
    epaulettes: acc === 'Coat' || acc === 'MegalosCoat',
    tomoeDrums: acc === 'TomoeRing',
    accHat: accHatMap[acc] || null,
    shades: acc === 'CoolShades',
    activeMode: state.activeMode || 'style',
    activeStyle: state.equippedStyle || 'Combat',
    comboStep: (typeof player !== 'undefined' && player) ? (player.comboStep || 0) : 0,
    heldWeapon,
    backSword,
    inBoat: !isPortrait && state.inBoat
  };
}
function drawPortrait(cv, scale, cy) {
  if (!cv) return;
  const saved = ctx; ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const g = ctx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#1e3a5f'); g.addColorStop(1, '#091122');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
  drawPixelCharacter(cv.width / 2, cy, Object.assign(avatarOpts(true), { scale }));
  ctx = saved;
}
window.drawPortrait = drawPortrait;

function render() {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#052b4c';
  ctx.fillRect(0, 0, w, h);
  if (!state) return;

  const shakeX = player.screenShake > 0 ? (Math.random()-0.5)*player.screenShake : 0;
  const shakeY = player.screenShake > 0 ? (Math.random()-0.5)*player.screenShake : 0;
  const camX = Math.max(0, Math.min(WORLD_W - w, player.x - w / 2)) + shakeX;
  const camY = Math.max(0, Math.min(WORLD_H - h, player.y - h / 2)) + shakeY;

  ctx.save();
  ctx.translate(-Math.round(camX), -Math.round(camY));

  // ---- Ocean: rich multi-tone nautical sea + animated caustic ripples ----
  const og = ctx.createLinearGradient(0, camY, 0, camY + h);
  og.addColorStop(0, '#084170'); og.addColorStop(0.5, '#0b5a94'); og.addColorStop(1, '#0d6fb3');
  ctx.fillStyle = og; ctx.fillRect(camX - 4, camY - 4, w + 8, h + 8);
  const wt = getTexture('water', '#0e74b8', ['#2a95d6', '#0a5c99', '#7fd0f4'], 64);
  ctx.save(); ctx.translate(Math.round(player.animTime * 12) % 64, Math.round(Math.sin(player.animTime) * 4));
  ctx.globalAlpha = 0.52; ctx.fillStyle = wt; ctx.fillRect(camX - 70, camY - 70, w + 140, h + 140); ctx.restore();
  ctx.globalAlpha = 1;
  const sx0 = Math.floor(camX / 110) * 110, sy0 = Math.floor(camY / 110) * 110;
  for (let wx = sx0; wx < camX + w + 110; wx += 110) {
    for (let wy = sy0; wy < camY + h + 110; wy += 110) {
      const ph = Math.sin(player.animTime * 2.1 + wx * 0.013 + wy * 0.017);
      ctx.fillStyle = 'rgba(215,245,255,' + (0.14 + 0.1 * ph) + ')';
      ctx.fillRect(wx + 20 + ph * 7, wy + 30, 28, 3); ctx.fillRect(wx + 58 - ph * 6, wy + 74, 18, 3);
    }
  }

  // ---- Stunning First Sea Islands (Multi-Island & 2.5D Coastlines) ----
  if (!window._islandMassCache) window._islandMassCache = {};
  const drawIslandMass = (cx, cy, rad, isl) => {
    const cacheKey = `${isl.id}_${Math.round(cx)}_${Math.round(cy)}_${Math.round(rad)}_${isl.theme||'def'}`;
    let entry = window._islandMassCache[cacheKey];
    if (!entry) {
      const pad = Math.ceil(rad * 1.25) + 90;
      const off = document.createElement('canvas');
      off.width = pad * 2; off.height = pad * 2;
      const oc = off.getContext('2d');
      const ox = pad, oy = pad;
      const opath = (scale) => {
        oc.beginPath();
        for (let i = 0; i <= 168; i++) {
          const a = (i / 168) * Math.PI * 2;
          const rr = rad * scale * coastR(cx === isl.x && cy === isl.y ? isl : { x: cx, theme: isl.theme }, a);
          const px = ox + Math.cos(a) * rr, py = oy + Math.sin(a) * rr;
          i === 0 ? oc.moveTo(px, py) : oc.lineTo(px, py);
        }
        oc.closePath();
      };
      opath(1.13); oc.fillStyle = 'rgba(56,189,248,0.22)'; oc.fill();
      opath(1.08); oc.fillStyle = 'rgba(103,232,249,0.28)'; oc.fill();
      if (isl.theme === 'sky' || isl.theme === 'goldsky') {
        const isGold = isl.theme === 'goldsky';
        oc.save(); oc.translate(28, 38); opath(0.98); oc.fillStyle = 'rgba(2, 12, 27, 0.38)'; oc.fill(); oc.restore();
        opath(1.0); oc.fillStyle = isGold ? '#fef3c7' : '#f0f9ff'; oc.fill();
        oc.lineWidth = 4; oc.strokeStyle = isGold ? '#d97706' : '#7dd3fc'; oc.stroke();
        opath(0.76); oc.fillStyle = isGold ? '#fde68a' : '#4d9e48'; oc.fill();
        oc.lineWidth = 3; oc.strokeStyle = isGold ? '#b45309' : '#166534'; oc.stroke();
      } else {
        for (let k = 54; k > 0; k -= 6) { oc.save(); oc.translate(0, k); opath(1.0); oc.fillStyle = shade(isl.color, -45 - Math.round(k * 1.11) - (k % 12 ? 14 : 0)); oc.fill(); oc.restore(); }
        opath(1.0); oc.fillStyle = getTexture('sand_' + isl.color, isl.color, [shade(isl.color, 22), shade(isl.color, -26)], 48); oc.fill();
        oc.lineWidth = 5; oc.strokeStyle = shade(isl.color, -68); oc.stroke();
        for (let k = 28; k > 0; k -= 6) { oc.save(); oc.translate(0, k); opath(isl.flat ? 0.97 : 0.86); oc.fillStyle = shade(isl.grass, -45 - Math.round(k * 2.14) - (k % 12 ? 14 : 0)); oc.fill(); oc.restore(); }
        opath(isl.flat ? 0.97 : 0.86); oc.fillStyle = getTexture('grass_' + isl.grass, isl.grass, [shade(isl.grass, 24), shade(isl.grass, -24), shade(isl.grass, 42)], 48); oc.fill();
        oc.lineWidth = 4; oc.strokeStyle = shade(isl.grass, -52); oc.stroke();
        opath(isl.flat ? 0.955 : 0.845); oc.lineWidth = 2; oc.strokeStyle = 'rgba(255,255,255,0.18)'; oc.stroke();
      }
      entry = { canvas: off, pad };
      window._islandMassCache[cacheKey] = entry;
    }
    const foam = 0.5 + 0.5 * Math.sin(player.animTime * 2.2 + cx);
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const rr = rad * (1.04 + foam * 0.012) * coastR(cx === isl.x && cy === isl.y ? isl : { x: cx, theme: isl.theme }, a);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + foam * 0.22) + ')';
    ctx.fill();
    ctx.drawImage(entry.canvas, cx - entry.pad, cy - entry.pad);
    if (isl.theme === 'sky' || isl.theme === 'goldsky') {
      const isGold = isl.theme === 'goldsky';
      for (let ci = 0; ci < 10; ci++) {
        const ca = (ci / 10) * Math.PI * 2 + player.animTime * 0.04;
        const cx2 = cx + Math.cos(ca) * rad * 0.94, cy2 = cy + Math.sin(ca) * rad * 0.94;
        ctx.fillStyle = isGold ? 'rgba(254, 243, 199, 0.65)' : 'rgba(240, 249, 255, 0.72)';
        ctx.beginPath(); ctx.arc(cx2, cy2, rad * 0.12 + (ci % 3) * 18, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  ALL_ISLANDS.forEach(isl => {
    const cullPad = isl.subIslands ? isl.r + 2400 : isl.r + 220;
    if (isl.x + cullPad < camX || isl.x - cullPad > camX + w || isl.y + cullPad < camY || isl.y - cullPad > camY + h) return;
    if (isl.subIslands) {
      isl.subIslands.forEach(sub => drawIslandMass(isl.x + sub.ox, isl.y + sub.oy, sub.r, isl));
    }
    drawIslandMass(isl.x, isl.y, isl.r, isl);
    const path = (scale) => {
      ctx.beginPath();
      const seed = isl.x * 0.001 + isl.y * 0.0007;
      for (let i = 0; i <= 168; i++) {
        const a = (i / 168) * Math.PI * 2;
        const rr = isl.r * scale * coastR(isl, a);
        const px = isl.x + Math.cos(a) * rr, py = isl.y + Math.sin(a) * rr;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (isl.id === 'skylands') { RPG8.sky(isl); } else if (isl.theme === 'sky' || isl.theme === 'goldsky') {
      const isGold = isl.theme === 'goldsky';
      ctx.save(); ctx.translate(18, 24); path(0.73); ctx.fillStyle = 'rgba(15,23,42,0.24)'; ctx.fill(); ctx.restore();
      path(0.73); ctx.fillStyle = isGold ? '#fde68a' : '#f8fafc'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = isGold ? '#b45309' : '#38bdf8'; ctx.stroke();
      ctx.save(); ctx.translate(12, 18); path(0.43); ctx.fillStyle = 'rgba(15,23,42,0.28)'; ctx.fill(); ctx.restore();
      path(0.43); ctx.fillStyle = isGold ? '#facc15' : '#bae6fd'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = isGold ? '#92400e' : '#0284c7'; ctx.stroke();
      for (let st = 0; st < 8; st++) {
        ctx.fillStyle = '#140d14'; ctx.fillRect(isl.x - 30, isl.y + isl.r * 0.42 + st * 22 - 2, 60, 18);
        ctx.fillStyle = isGold ? '#b45309' : '#a16207'; ctx.fillRect(isl.x - 28, isl.y + isl.r * 0.42 + st * 22, 56, 14);
        ctx.fillStyle = isGold ? '#fde047' : '#fbbf24'; ctx.fillRect(isl.x - 26, isl.y + isl.r * 0.42 + st * 22 + 1, 52, 5);
        ctx.fillStyle = '#140d14'; ctx.fillRect(isl.x - 26, isl.y + isl.r * 0.72 + st * 22 - 2, 52, 18);
        ctx.fillStyle = isGold ? '#b45309' : '#a16207'; ctx.fillRect(isl.x - 24, isl.y + isl.r * 0.72 + st * 22, 48, 14);
        ctx.fillStyle = isGold ? '#fde047' : '#fbbf24'; ctx.fillRect(isl.x - 22, isl.y + isl.r * 0.72 + st * 22 + 1, 44, 5);
      }
      if (isGold) {
        ctx.strokeStyle = '#140d14'; ctx.lineWidth = 42; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(isl.x, isl.y + isl.r * 0.85); ctx.quadraticCurveTo(isl.x - 140, isl.y + isl.r + 320, isl.x, isl.y + isl.r + 650); ctx.stroke();
        ctx.strokeStyle = '#15803d'; ctx.lineWidth = 34; ctx.stroke();
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 10; ctx.stroke();
        [-160, 160].forEach(px => {
          ctx.fillStyle = 'rgba(2,12,27,0.32)'; ctx.fillRect(isl.x + px - 12, isl.y - 774, 34, 92);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(isl.x + px - 16, isl.y - 780, 32, 90);
          ctx.fillStyle = '#f59e0b'; ctx.fillRect(isl.x + px - 18, isl.y - 788, 36, 12);
          ctx.strokeStyle = '#140d14'; ctx.lineWidth = 3;
          ctx.strokeRect(isl.x + px - 16, isl.y - 780, 32, 90);
          ctx.strokeRect(isl.x + px - 18, isl.y - 788, 36, 12);
        });
      }
    } else {

      // Screenshot-Accurate Island Landmarks & Multi-Island Geometry
      if (isl.id === 'starter_pirate') {
        RPG6.starter(isl);
      } else if (isl.id === 'starter_marine') {
        ctx.fillStyle = 'rgba(2,12,27,0.3)'; ctx.fillRect(isl.x - 550, isl.y - 728, 1120, 466);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(isl.x - 560, isl.y - 740, 1120, 472);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(isl.x - 560, isl.y - 740, 1120, 456);
        ctx.strokeStyle = '#140d14'; ctx.lineWidth = 4; ctx.strokeRect(isl.x - 560, isl.y - 740, 1120, 460);
        ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 4; ctx.strokeRect(isl.x - 548, isl.y - 728, 1096, 436);
        ctx.fillStyle = 'rgba(2,12,27,0.22)'; ctx.fillRect(isl.x - 512, isl.y - 170, 1040, 344);
        ctx.fillStyle = '#d6c39c'; ctx.fillRect(isl.x - 520, isl.y - 180, 1040, 340);
        ctx.strokeStyle = '#140d14'; ctx.lineWidth = 4; ctx.strokeRect(isl.x - 520, isl.y - 180, 1040, 340);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.strokeRect(isl.x - 512, isl.y - 172, 1024, 324);
        ctx.fillStyle = 'rgba(2,12,27,0.28)'; ctx.beginPath(); ctx.arc(isl.x + 8, isl.y + 428, 112, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(isl.x, isl.y + 420, 110, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#140d14'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(isl.x, isl.y + 420, 96, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(isl.x, isl.y + 420, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#93c5fd'; ctx.beginPath(); ctx.arc(isl.x - 10, isl.y + 410, 14, 0, Math.PI * 2); ctx.fill();
      } else if (isl.id === 'pirate_village') {
        RPG6.village(isl);
      } else if (isl.id === 'middle_town') {
        RPG10.town(isl);
      } else if (isl.id === 'prison') {
        RPG10.prison(isl);
      } else if (isl.id === 'underwater') {
        RPG10.sea(isl);
      } else if (isl.id === 'marine_fortress') {
        RPG9.marine(isl);
      } else if (isl.id === 'magma') {
        RPG9.magma(isl);
      } else if (isl.id === 'jungle') {
        RPG7.jungle(isl);
      } else if (isl.id === 'desert') {
        RPG7.desert(isl);
      } else if (isl.id === 'frozen') {
        RPG8.frozen(isl);
      } else if (isl.id === 'colosseum') {
        RPG8.colosseum(isl);
      } else if (isl.id === 'fountain') {
        window.drawFountainCity(isl);
      }

      // Wooden dock
      const dx = isl.x + 110, dy = isl.y + isl.r - 40;
      ctx.fillStyle = '#4a2a0c'; ctx.fillRect(dx - 3, dy - 2, 70, 118);
      for (let p = 0; p < 112; p += 12) {
        ctx.fillStyle = p % 24 === 0 ? '#9a5f2b' : '#85501f'; ctx.fillRect(dx, dy + p, 64, 10);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(dx, dy + p + 9, 64, 1);
      }
      ctx.fillStyle = '#2b1706'; [[dx - 5, dy], [dx + 62, dy], [dx - 5, dy + 100], [dx + 62, dy + 100]].forEach(q => ctx.fillRect(q[0], q[1], 7, 14));
    }
  });

  RPG2.land(camX, camY, w, h);
  RPG.ground(camX, camY, w, h);
  RPG5.signature(camX, camY, w, h);
  // ---- Boss Rush Arena ----
  if (typeof RAID_ISLANDS !== 'undefined') {
    RAID_ISLANDS.forEach((ri, rIdx) => {
      if (Math.hypot(player.x - ri.x, player.y - ri.y) < ri.r + 1200) {
        ctx.save();
        ctx.fillStyle = ri.color;
        ctx.beginPath(); ctx.arc(ri.x, ri.y, ri.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ri.accent; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ri.x, ri.y, ri.r * 0.6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`RAID ISLAND ${rIdx + 1} / 5`, ri.x, ri.y - ri.r + 48);
        ctx.restore();
      }
    });
  }
  if (Math.hypot(player.x - BOSS_ARENA.x, player.y - BOSS_ARENA.y) < BOSS_ARENA.r + 1200) {
    ctx.save();
    const ax = BOSS_ARENA.x, ay = BOSS_ARENA.y, ar = BOSS_ARENA.r;
    const grad = ctx.createRadialGradient(ax, ay, 80, ax, ay, ar);
    grad.addColorStop(0, '#1e1b4b'); grad.addColorStop(0.7, '#0f172a'); grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(250,204,21,0.22)'; ctx.lineWidth = 2;
    [ar * 0.72, ar * 0.42].forEach(rr => { ctx.beginPath(); ctx.arc(ax, ay, rr, 0, Math.PI * 2); ctx.stroke(); });
    for (let i = 0; i < 12; i++) {
      const pa = (i / 12) * Math.PI * 2;
      const px = ax + Math.cos(pa) * (ar - 28), py = ay + Math.sin(pa) * (ar - 28);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    }
    const ex = ax, ey = ay + ar - 95;
    ctx.fillStyle = 'rgba(56,189,248,0.28)'; ctx.beginPath(); ctx.arc(ex, ey, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('[E] Exit Arena', ex, ey - 36);
    ctx.restore();
  }

  // ---- Secret Cave Interiors & Entrances ----
  secretZones.forEach(sz => {
    // Draw interior room floor/walls
    if (player.x > sz.inX - 800 && player.x < sz.inX + 800 && player.y > sz.inY - 800 && player.y < sz.inY + 800) {
      RPG5.room(sz);
      // Exit portal
      ctx.fillStyle = 'rgba(56,189,248,0.28)'; ctx.beginPath(); ctx.arc(sz.inX, sz.inY + 130, 24, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText('[E] Exit', sz.inX, sz.inY + 100);
    }
    // Draw entrance on island
    if (sz.enterX > camX - 90 && sz.enterX < camX + w + 90 && sz.enterY > camY - 90 && sz.enterY < camY + h + 90) {
      ctx.save();
      RPG5.cave(sz);
      ctx.fillStyle = 'rgba(8,12,22,0.88)'; ctx.fillRect(sz.enterX - 56, sz.enterY - 46, 112, 15);
      ctx.fillStyle = sz.themeCol; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`[E] ${sz.label}`, sz.enterX, sz.enterY - 35);
      ctx.restore();
    }
  });

  // ---- Saber Puzzle Nodes ----
  puzzleNodes.forEach(pn => {
    if (pn.x < camX - 60 || pn.x > camX + w + 60 || pn.y < camY - 60 || pn.y > camY + h + 60) return;
    const sp = (state && state.saberPuzzle) || { buttons:[false,false,false,false,false], step:0 };
    ctx.save();
    RPG5.node(pn, sp);
    ctx.fillStyle = 'rgba(8,12,22,0.85)'; ctx.fillRect(pn.x - 48, pn.y - 34, 96, 13);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`[E] ${pn.label}`, pn.x, pn.y - 24);
    ctx.restore();
  });

  // ---- Island Rivers & Connecting Bridges ----
  RPG5.water(camX, camY, w, h);

  // ---- Cobblestone roads ----
  RPG5.roads(camX, camY, w, h);

  // ---- Second Sea Custom Landmarks (Hot & Cold Split, Cursed Ship Deck, Dark Arena Runes) ----
  if (typeof state !== 'undefined' && state && state.currentSea === 2) {
    ISLANDS.forEach(isl => {
      if (Math.hypot(player.x - isl.x, player.y - isl.y) > isl.r + 1400) return;
      if (isl.id === 'hot_and_cold') {
        ctx.save();
        ctx.beginPath(); ctx.arc(isl.x, isl.y, isl.r * 0.92, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.42)'; ctx.fill();
        ctx.beginPath(); ctx.arc(isl.x, isl.y, isl.r * 0.92, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath();
        ctx.fillStyle = 'rgba(234, 88, 12, 0.24)'; ctx.fill();
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(isl.x, isl.y - isl.r * 0.85); ctx.lineTo(isl.x, isl.y + isl.r * 0.85); ctx.stroke();
        ctx.restore();
      } else if (isl.id === 'cursed_ship') {
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 10, 5, 0.35)'; ctx.lineWidth = 3;
        for (let py = -420; py <= 420; py += 60) {
          ctx.beginPath(); ctx.moveTo(isl.x - isl.r * 0.72, isl.y + py); ctx.lineTo(isl.x + isl.r * 0.72, isl.y + py); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
        ctx.beginPath(); ctx.arc(isl.x, isl.y, 180, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (isl.id === 'dark_arena') {
        ctx.save();
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.48)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(isl.x, isl.y, isl.r * 0.58, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(isl.x, isl.y, isl.r * 0.32, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (isl.id === 'kingdom_of_rose') {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(isl.x + 340, isl.y - 45, 210, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
  }

  // ---- Houses ----
  buildings.forEach(b => {
    if (b.x + b.w < camX - 70 || b.x > camX + w + 70 || b.y + b.h < camY - 70 || b.y > camY + h + 70) return;
    RPG3.building(b);
  });

  // ---- Biome-Specific Trees, Rocks, Crates ----
  destructibles.forEach(d => {
    if (d.respawn > 0) return;
    if (d.x < camX - 70 || d.x > camX + w + 70 || d.y < camY - 70 || d.y > camY + h + 70) return;
    const f = d.hitFlash > 0;
    RPG.prop(d, f);
    if (d.hp < d.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(d.x - 20, d.y - 62, 40, 5);
      ctx.fillStyle = '#4ade80'; ctx.fillRect(d.x - 20, d.y - 62, 40 * (d.hp / d.maxHp), 5);
    }
  });

  // ---- Explorable Interactive Landmarks ----
  worldProps.forEach(p => {
    if (p.x < camX - 60 || p.x > camX + w + 60 || p.y < camY - 60 || p.y > camY + h + 60) return;
    ctx.save();
    RPG4.landmark(p);
    if (p.cooldown <= 0) {
      ctx.fillStyle = 'rgba(8,12,22,0.8)'; ctx.fillRect(p.x - 28, p.y - 40, 56, 13);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('[E] ' + p.label.split(' ')[0], p.x, p.y - 31);
    }
    ctx.restore();
  });

  // ---- Spawned Physical Blox Fruits ----
  worldFruits.forEach(wf => {
    if (wf.x < camX - 60 || wf.x > camX + w + 60 || wf.y < camY - 60 || wf.y > camY + h + 60) return;
    const f = FRUITS[wf.fruitKey];
    const rCol = RARITY_COLORS[f.rarity] || '#fde047';
    const bob = Math.sin(player.animTime * 4 + wf.x) * 4;
    ctx.save();
    RPG4.fruit(wf.x, wf.y + bob, wf.fruitKey, f.color, rCol);
    ctx.fillStyle = 'rgba(8,12,22,0.85)'; ctx.fillRect(wf.x - 42, wf.y - 36 + bob, 84, 14);
    ctx.fillStyle = rCol; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`[E] ${f.name}`, wf.x, wf.y - 26 + bob);
    ctx.restore();
  });

  // ---- Treasure Chests ----
  chests.forEach(c => {
    if (c.cooldown > 0) return;
    RPG4.chest(c);
  });

  // ---- Portal Dimensional Rift ----
  if (player.portalRift && player.portalRift.active) {
    const rf = player.portalRift;
    ctx.save();
    ctx.fillStyle = '#03071e'; ctx.fillRect(camX - 10, camY - 10, w + 20, h + 20);
    VFX.pxCircle(ctx, rf.x, rf.y, rf.r, '#071c36', '#38bdf8');
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    for (let gx = rf.x - rf.r; gx <= rf.x + rf.r; gx += 48) ctx.fillRect(Math.round(gx/2)*2, rf.y - rf.r, 2, rf.r * 2);
    for (let gy = rf.y - rf.r; gy <= rf.y + rf.r; gy += 48) ctx.fillRect(rf.x - rf.r, Math.round(gy/2)*2, rf.r * 2, 2);
    RPG5.vortex(rf.x, rf.y, rf.r);
    VFX.pxCircle(ctx, rf.x, rf.y, 32 + Math.sin(player.animTime * 5)*4, '#0ea5e9', '#e0f2fe');
    ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText('EXIT PORTAL', rf.x, rf.y - 44);
    ctx.restore();
  }

  // ---- Control Room ----
  if (player.controlRoom) {
    const rm = player.controlRoom;
    const isPurp = rm.purpleTimer > 0;
    const rCol = isPurp ? '#a855f7' : '#22d3ee';
    ctx.save();
    VFX.pxCircle(ctx, rm.x, rm.y, rm.r, isPurp ? 'rgba(168,85,247,0.16)' : 'rgba(34,211,238,0.10)');
    RPG5.dome(rm.x, rm.y, rm.r, rCol);
    VFX.pxRing(ctx, rm.x, rm.y, rm.r, rCol, 0.95, 4);
    VFX.pxRing(ctx, rm.x, rm.y, rm.r * 0.68, rCol, 0.4, 2);
    VFX.pxRing(ctx, rm.x, rm.y, rm.r * 0.35, rCol, 0.3, 2);
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      VFX.pxLine(ctx, rm.x, rm.y, rm.x + Math.cos(a + player.animTime*0.1)*rm.r, rm.y + Math.sin(a + player.animTime*0.1)*rm.r, isPurp ? 'rgba(192,132,252,0.3)' : 'rgba(103,232,249,0.22)', 2);
    }
    ctx.restore();
  }

  if (player.quantumPortals) {
    const qp = player.quantumPortals;
    [qp.a, qp.b].forEach((pt, idx) => {
      ctx.save();
      VFX.pxCircle(ctx, pt.x, pt.y, 26 + Math.sin(player.animTime*8 + idx)*3, 'rgba(6,182,212,0.35)', '#67e8f9');
      VFX.pxRing(ctx, pt.x, pt.y, 16, '#e0f2fe', 0.85, 2);
      ctx.restore();
    });
  }

  // AoE Zones
  VFX.ground(ctx);
  aoeZones.forEach(a => {
    if (a.fx && VFX.aoe(ctx, a)) return;
    const pct = a.life / (a.maxLife || 0.5);
    const rad = a.r * (1.08 - pct * 0.18);
    ctx.save();
    ctx.globalAlpha = Math.min(1, pct * 1.4);
    ctx.beginPath(); ctx.arc(a.x, a.y, rad, 0, Math.PI * 2);
    ctx.fillStyle = a.color + '33'; ctx.fill();
    ctx.strokeStyle = a.color; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(a.x, a.y, rad * 0.65, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  });

  // Slash VFX
  slashVFX.forEach(v => {
    if (v.fx && VFX.slash(ctx, v)) return;
    const alpha = Math.max(0, v.life / v.maxLife);
    ctx.save(); ctx.globalAlpha = alpha;
    if (v.kind === 'arc') {
      /* fast-glow */
      ctx.strokeStyle = v.color; ctx.lineWidth = 12 * alpha + 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r * 0.85, v.ang - 1.1, v.ang + 1.1); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r * 0.88, v.ang - 0.9, v.ang + 0.9); ctx.stroke();
    } else if (v.kind === 'claw') {
      /* fast-glow */
      [-0.3, 0, 0.3].forEach(off => {
        ctx.strokeStyle = v.color; ctx.lineWidth = 7 * alpha + 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(v.x, v.y, v.r * (0.75 + Math.abs(off)*0.25), v.ang + off - 0.7, v.ang + off + 0.7); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      });
    } else if (v.kind === 'beam') {
      /* fast-glow */
      ctx.strokeStyle = v.color; ctx.lineWidth = 22 * alpha + 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(v.x + Math.cos(v.ang)*v.r, v.y + Math.sin(v.ang)*v.r); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 7 * alpha;
      ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(v.x + Math.cos(v.ang)*v.r, v.y + Math.sin(v.ang)*v.r); ctx.stroke();
    } else {
      /* fast-glow */
      ctx.strokeStyle = v.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r * (1.25 - alpha * 0.45), 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r * (1.05 - alpha * 0.45), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  });

  // ---- NPCs ----
  npcs.forEach(n => {
    if (n.x < camX - 60 || n.x > camX + w + 60 || n.y < camY - 60 || n.y > camY + h + 60) return;
    let npcOpts = { scale: 1.1, shirt: n.color, hair: '#3b2414', skin: '#f5cfa0', hairStyle: 'bacon' };
    if (n.role === 'fruit_dealer') npcOpts = { scale: 1.12, shirt: '#7e22ce', pants: '#1e1b4b', hair: '#18181b', capeColor: '#581c87', capeTrim: '#fde047', hairStyle: 'cap', hat: '#4c1d95', skin: '#f5cfa0' };
    else if (n.role === 'gacha') npcOpts = { scale: 1.12, shirt: '#be123c', pants: '#0f172a', hair: '#1e293b', shades: true, hairStyle: 'bacon', skin: '#f5cfa0' };
    else if (n.role === 'gun') npcOpts = { scale: 1.1, shirt: '#7c2d12', pants: '#1c1917', hair: '#18181b', hairStyle: 'bandana', hat: '#451a03', skin: '#f5cfa0' };
    else if (n.role === 'sword') npcOpts = { scale: 1.1, shirt: '#334155', pants: '#0f172a', hair: '#18181b', hairStyle: 'bandana', hat: '#475569', skin: '#f5cfa0' };
    else if (n.role === 'boat') npcOpts = { scale: 1.1, shirt: '#0284c7', pants: '#1e293b', hair: '#7a4a1e', hairStyle: 'cap', hat: '#f8fafc', skin: '#e0ac69' };
    else if (n.role === 'style' && n.data.style === 'DarkStep') npcOpts = { scale: 1.12, shirt: '#111827', pants: '#111827', hair: '#facc15', hairStyle: 'bacon', skin: '#fde0b6' };
    else if (n.role === 'style' && n.data.style === 'Electric') npcOpts = { scale: 1.12, shirt: '#f8fafc', pants: '#334155', hair: '#38bdf8', shades: true, hairStyle: 'bacon', skin: '#f5cfa0' };
    else if (n.role === 'style' && n.data.style === 'WaterKungFu') npcOpts = { scale: 1.16, shirt: '#f8fafc', pants: '#0369a1', race: 'Sharkman', hair: '#0f172a', skin: '#67b7d1' };
    else if (n.role === 'ability' || n.role === 'obs_haki') npcOpts = { scale: 1.12, shirt: '#1e1b4b', pants: '#0f172a', capeColor: '#312e81', capeTrim: '#38bdf8', hair: '#e2e8f0', hairStyle: 'bacon', skin: '#f5cfa0' };
    else if (n.role === 'tutorial_guide') npcOpts = { scale: 1.14, shirt: '#b45309', hair: '#fbbf24', hairStyle: 'crown', skin: '#f5cfa0' };
    const _nd = Math.hypot(player.x - n.x, player.y - n.y);
    if (_nd < 280 && _nd > 1) { npcOpts.faceX = (player.x - n.x) / _nd; npcOpts.faceY = (player.y - n.y) / _nd; }
    else { npcOpts.faceX = 0; npcOpts.faceY = 1; }
    drawPixelCharacter(n.x, n.y, npcOpts);
    const bob = Math.sin(player.animTime * 4 + n.x) * 3;
    if (n.role === 'quest' || n.role === 'tutorial_guide') {
      ctx.fillStyle = '#090c14'; ctx.fillRect(n.x - 7, n.y - 54 + bob, 14, 16);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(n.x - 5, n.y - 52 + bob, 10, 12);
      ctx.fillStyle = '#111'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('!', n.x, n.y - 42 + bob);
    } else if (n.role === 'fruit_dealer' || n.role === 'gacha') {
      const oc = n.role === 'gacha' ? '#f43f5e' : '#a855f7';
      ctx.fillStyle = oc; ctx.beginPath(); ctx.arc(n.x + 18, n.y - 12 + bob, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
    } else if (n.role === 'gun') {
      ctx.fillStyle = '#475569'; ctx.fillRect(n.x - 14, n.y - 20, 26, 6); ctx.fillRect(n.x - 14, n.y - 20, 6, 13);
    } else if (n.role === 'sword') {
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(n.x - 14, n.y - 22); ctx.lineTo(n.x + 12, n.y + 8); ctx.stroke();
    } else if (n.role === 'boat' || n.role === 'tutorial_depart') {
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(n.x - 6, n.y - 48 + bob, 12, 10);
      ctx.fillStyle = '#fff'; ctx.fillRect(n.x - 2, n.y - 52 + bob, 4, 14);
    }
    ctx.fillStyle = 'rgba(9,12,20,0.85)';
    const nw = n.name.length * 6.5 + 12;
    ctx.fillRect(n.x - nw/2, n.y - 40, nw, 15);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(n.name, n.x, n.y - 29);
  });

  // ---- Enemies & Iconic Blox Fruits Bosses ----
  enemies.forEach(e => {
    if (e.respawn > 0) {
      if (e.isBoss && e.homeX > camX - 100 && e.homeX < camX + w + 100 && e.homeY > camY - 100 && e.homeY < camY + h + 100) {
        ctx.fillStyle = 'rgba(8,12,22,0.82)'; ctx.fillRect(e.homeX - 74, e.homeY - 12, 148, 20);
        ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${e.name} respawns in ${Math.ceil(e.respawn)}s`, e.homeX, e.homeY + 2);
      }
      return;
    }
    if (e.x < camX - 100 || e.x > camX + w + 100 || e.y < camY - 100 || e.y > camY + h + 100) return;

    if (e.telegraph) {
      const prog = e.telegraph.maxT ? Math.max(0, Math.min(1, 1 - e.telegraph.t / e.telegraph.maxT)) : 0.6;
      ctx.beginPath(); ctx.arc(e.telegraph.x, e.telegraph.y, e.telegraph.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(e.telegraph.x, e.telegraph.y, e.telegraph.r * prog, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)'; ctx.fill();
    }
    if (e.windup) {
      const wp = Math.max(0, Math.min(1, 1 - e.windup.t / (e.windup.max || 0.32)));
      ctx.save();
      if (e.windup.isRanged) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(e.windup.ang) * 240, e.y + Math.sin(e.windup.ang) * 240); ctx.stroke();
      } else {
        const wr = e.size + (e.windup.isFin ? 46 : 36);
        ctx.fillStyle = e.windup.isFin ? 'rgba(239, 68, 68, 0.28)' : 'rgba(251, 191, 36, 0.26)';
        ctx.beginPath(); ctx.moveTo(e.x, e.y);
        ctx.arc(e.x, e.y, wr * (0.45 + 0.55 * wp), e.windup.ang - 0.75, e.windup.ang + 0.75);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = e.windup.isFin ? '#ef4444' : '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }

    let charOpts = {
      scale: e.isBoss ? 1.85 : 1.02,
      shirt: e.color, pants: shade(e.color, -90), hair: '#241a12',
      hat: e.isBoss ? '#fbbf24' : shade(e.color, -40),
      hairStyle: e.isBoss ? 'crown' : (e.typeKey==='Dummy' ? 'none' : (/Marine|Chief|Officer|Soldier|Royal|Guard/.test(e.name) ? 'cap' : 'bandana')),
      skin: e.typeKey==='Dummy' ? '#c8a165' : '#d9b48a',
      hit: e.hitFlash > 0, bob: e.aggro ? player.animTime * 10 : 0
    };
    if (e.isBoss) {
      if (e.typeKey === 'GorillaKing') Object.assign(charOpts, { skin:'#581c87', shirt:'#4c1d95', hairStyle:'crown', scale:1.95 });
      else if (e.typeKey === 'Bobby') Object.assign(charOpts, { shirt:'#ec4899', hairStyle:'jester', clownNose:true, capeColor:'#9d174d', capeTrim:'#fde047' });
      else if (e.typeKey === 'Saw') Object.assign(charOpts, { skin:'#67b7d1', race:'Sharkman', shirt:'#0369a1', hairStyle:'bandana', hat:'#0284c7' });
      else if (e.typeKey === 'Yeti') Object.assign(charOpts, { skin:'#e0f2fe', shirt:'#f8fafc', pants:'#bae6fd', hairStyle:'horns', hat:'#7dd3fc', scale:2.0 });
      else if (e.typeKey === 'ViceAdmiral') Object.assign(charOpts, { shirt:'#1e3a8a', capeColor:'#f8fafc', capeTrim:'#fbbf24', epaulettes:true, hairStyle:'cap', hat:'#f8fafc' });
      else if (e.typeKey === 'Warden' || e.typeKey === 'ChiefWarden') Object.assign(charOpts, { shirt:'#581c87', capeColor:'#3b0764', capeTrim:'#c084fc', hairStyle:'horns', hat:'#4c1d95' });
      else if (e.typeKey === 'Swan') Object.assign(charOpts, { shirt:'#f472b6', capeColor:'#fbcfe8', capeTrim:'#ec4899', shades:true, hairStyle:'bacon', hair:'#18181b' });
      else if (e.typeKey === 'MagmaAdmiral') Object.assign(charOpts, { shirt:'#991b1b', capeColor:'#450a0a', capeTrim:'#f97316', epaulettes:true, hairStyle:'cap', hat:'#ef4444' });
      else if (e.typeKey === 'FishmanLord') Object.assign(charOpts, { skin:'#0891b2', race:'Sharkman', shirt:'#0e7490', hairStyle:'crown', capeColor:'#164e63', capeTrim:'#22d3ee', scale:2.0 });
      else if (e.typeKey === 'Wysper') Object.assign(charOpts, { shirt:'#d97706', wings:true, wingColor:'#fef3c7', shades:true, hairStyle:'bandana', hat:'#fbbf24' });
      else if (e.typeKey === 'ThunderGod') Object.assign(charOpts, { shirt:'#f8fafc', pants:'#ca8a04', tomoeDrums:true, hairStyle:'bandana', hat:'#f8fafc', haki:true });
      else if (e.typeKey === 'Cyborg') Object.assign(charOpts, { skin:'#94a3b8', shirt:'#334155', cyborgCore:true, visor:true, hairStyle:'cap', hat:'#1e293b', epaulettes:true });
    }
    charOpts.faceX = e.faceX ?? 1; charOpts.faceY = e.faceY ?? 0; drawPixelCharacter(e.x, e.y, charOpts);

    if (e.blkTime > 0) {
      ctx.save(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.size + 12, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    const bw = e.isBoss ? 76 : 40;
    const hy = e.y - (e.isBoss ? 54 : 33);
    RPG.bar(e.x - bw/2, hy, bw, e.hp / e.maxHp, e.isBoss);
    ctx.fillStyle = e.isBoss ? '#fde047' : '#e2e8f0';
    ctx.font = e.isBoss ? 'bold 12px sans-serif' : '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${e.name} [Lv ${e.lv}]`, e.x, hy - 5);
  });

  // ---- Projectiles ----
  projectiles.forEach(p => {
    if (p.fx && VFX.proj(ctx, p)) return;
    ctx.save();
    /* fast-glow */
    ctx.strokeStyle = p.color + '88'; ctx.lineWidth = p.r * 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  });

  if (window.OnlineManager) OnlineManager.drawRemotePlayers(ctx, camX, camY, w, h);

  // ---- Player & Boat ----
  const py = player.y - player.z * 0.6;
  const scale = player.buddhaForm ? 1.9 : 1.08;
  if (state.inBoat) {
    const b = BOATS.find(x => x.id === state.equippedBoat);
    RPG3.boat(b);
  }

  VFX.formBack(ctx, py);
  const raceDef = RACES[state.race];
  ctx.save();
  if (player.portalEscape > 0) ctx.globalAlpha = 0.42;
  if (VFX.form(ctx, py)) {
  } else if (player.transformForm === 'dragon_hybrid') {
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(player.x, py, 28, 0, Math.PI * 2); ctx.stroke();
    drawPixelCharacter(player.x, py, Object.assign(avatarOpts(), { scale, hit: player.hitFlash > 0, bob: player.walkBob, faceX: player.faceX ?? player.dirX, faceY: player.faceY ?? player.dirY, swingTimer: player.swingTimer, aimAng: Math.atan2(player.dirY, player.dirX) }));
  } else {
    drawPixelCharacter(player.x, py, Object.assign(avatarOpts(), { scale, hit: player.hitFlash > 0, bob: player.walkBob, faceX: player.faceX ?? player.dirX, faceY: player.faceY ?? player.dirY, swingTimer: player.swingTimer, aimAng: Math.atan2(player.dirY, player.dirX) }));
  }
  ctx.restore();
  VFX.formFront(ctx, py, scale);
  if (state.equippedFruit === 'Spirit' && !state.inBoat) {
    [
      { off: 0, body: '#f97316', core: '#fde047', ring: '#ef4444' },
      { off: Math.PI, body: '#38bdf8', core: '#ffffff', ring: '#0284c7' }
    ].forEach(sp => {
      const a = player.animTime * 2.4 + sp.off;
      const sx = player.x + Math.cos(a) * 34 * scale;
      const sy = py - 18 * scale + Math.sin(a) * 14 * scale + Math.sin(player.animTime * 5 + sp.off) * 3;
      ctx.save();
      ctx.fillStyle = sp.body; ctx.beginPath(); ctx.arc(sx, sy, 8.5 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sp.core; ctx.beginPath(); ctx.arc(sx, sy, 4.5 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = sp.ring; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(sx, sy, 10.5 * scale, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  }




  RPG3.occlude();
  VFX.air(ctx);
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    const sz = Math.max(2, Math.round(p.size / 2) * 2);
    ctx.fillRect(Math.round((p.x - sz/2)/2)*2, Math.round((p.y - sz/2)/2)*2, sz, sz);
  });
  ctx.globalAlpha = 1;

  floatingTexts.forEach(f => {
    const pop = 1 + Math.max(0, f.life - 0.72) * 3.2;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
    ctx.font = `900 ${Math.round((f.size + 3) * pop)}px Cinzel, Georgia, serif`; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#140a05';
    ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  });
  ctx.globalAlpha = 1;

  ctx.restore();

  if (window.nightAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = window.isFullMoon ? `rgba(18, 28, 68, ${window.nightAlpha * 0.85})` : `rgba(6, 10, 28, ${window.nightAlpha})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  UIManager.updateHUD();
  requestAnimationFrame(gameLoop);
}


/* ===================== RPG VISUAL UPGRADE ===================== */
const RPG=(()=>{
const TAU=Math.PI*2,R=Math.random;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const OUT='#140d14';
const A=mk(8,8),B=mk(8,8),bloom=mk(8,8),sprites={},fx=[],amb=[];
function outline(src){const w=src.width,h=src.height,o=mk(w,h),g=o.getContext('2d');
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(src,x,y);
  g.globalCompositeOperation='source-in';g.fillStyle=OUT;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='source-over';g.drawImage(src,0,0);return o}
/* shaded, dithered pixel blob: light from upper left */
function blob(g,cx,cy,rx,ry,p){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){
  const d=(x/rx)**2+(y/ry)**2;if(d>1+(hash(x+cx,y+cy)-.5)*.35)continue;
  const l=(-x/rx-y/ry*1.4)*.8+(hash(x*3+cx,y*3)-.5)*.7+(((x+y)&1)?.12:0);
  g.fillStyle=p[l>.7?3:l>.05?2:l>-.65?1:0];g.fillRect(cx+x,cy+y,1,1)}}
const LEAF={snow:['#5b7f9e','#93b9d1','#d3ecf7','#ffffff'],magma:['#3a0d10','#7a1f16','#b83b1c','#f58a2e'],coral:['#0c5566','#0e8fa0','#25c9cf','#a5f3e4'],goldsky:['#8a5a12','#c58d1f','#f2c744','#fff1a8'],dark:['#120f24','#231a3f','#3a2a5e','#6b4fa3'],def:['#0f3d2b','#1c6b37','#33a043','#9bd95a']};
function sprite(kind,theme,v){const k=kind+theme+v;if(sprites[k])return sprites[k];
  const c=mk(48,48),g=c.getContext('2d'),r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(kind==='tree'&&(theme==='beach'||theme==='desert')){
    for(let i=0;i<24;i++){const x=21+Math.round((i/24)**2*5);r('#6b3f1d',x,43-i,5,1);r('#a9713a',x,43-i,2,1);if(i%4===0)r('#3d220f',x,43-i,5,1)}
    for(const [dx,dy] of [[-18,3],[-14,-9],[-2,-13],[13,-9],[18,4]])for(let i=0;i<=18;i++){const t=i/18,x=Math.round(28+dx*t),y=Math.round(19+dy*t+t*t*7),w=Math.max(1,Math.round(5*(1-t)));
      r('#1c6b37',x-1,y,3,w);r('#46b64a',x-1,y-1,3,2);if(i%3===0)r('#b4e665',x,y-1,1,1)}
    blob(g,26,22,3,3,['#3d220f','#6b3f1d','#8a5a2b','#c08a4a']);
  }else if(kind==='tree'){
    const p=LEAF[theme]||LEAF.def;
    r('#4a2a12',21,30,7,14);r('#7a4b22',21,30,3,14);r('#4a2a12',18,42,13,2);
    blob(g,14,27,11,9,p);blob(g,34,27,11,9,p);blob(g,24,25,14,10,p);blob(g,24,15,13+v%2,11,p);
    if(v===2&&theme!=='snow')for(const [x,y] of [[15,22],[31,17],[26,28]]){r('#e0392f',x,y,3,3);r('#ffb4a0',x,y,1,1)}
  }else if(kind==='crate'){
    r('#8a5420',10,22,28,24);r('#c8883a',13,25,22,18);for(let x=18;x<35;x+=6)r('#8a5420',x,25,1,18);
    for(let i=0;i<18;i++){r('#a86a2a',13+i+2,25+i,3,1)}r('#e8b060',10,22,28,2);
    for(const [x,y] of [[11,24],[35,24],[11,43],[35,43]])r('#d9dde4',x,y,2,2);
  }else{
    const p=theme==='magma'?['#241416','#4a2a28','#72443a','#ff7a2e']:theme==='snow'?['#5d6f82','#8da2b5','#c2d4e2','#fff']:['#343b47','#57616f','#808b99','#bcc6cf'];
    blob(g,22,34,15,11,p);blob(g,33,39,9,7,p);if(!theme||theme!=='snow')blob(g,17,26,6,2,LEAF.def);
  }
  return sprites[k]=outline(c)}
function prop(d,flash){
  const v=Math.floor(hash(d.x,d.y)*3),sp=sprite(d.kind,d.theme,v),sw=d.kind==='tree'?Math.round(Math.sin(player.animTime*1.6+d.x*.01)*1.5):0;
  const sc=d.kind==='tree'?2:d.kind==='crate'?1.45:1.7,s=48*sc,base=d.y+18;
  ctx.fillStyle='rgba(5,10,25,.34)';ctx.beginPath();ctx.ellipse(d.x+7,base-2,s*.3,s*.09,0,0,TAU);ctx.fill();
  ctx.save();ctx.imageSmoothingEnabled=false;
  const px=Math.round(d.x-s/2+sw),py=Math.round(base-s*46/48);
  ctx.drawImage(sp,px,py,s,s);
  if(flash){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.75;ctx.drawImage(sp,px,py,s,s);ctx.drawImage(sp,px,py,s,s);}
  ctx.restore()}
function ground(cx,cy,w,h){
  const S=46;
  for(let x=Math.floor(cx/S)*S;x<cx+w+S;x+=S)for(let y=Math.floor(cy/S)*S;y<cy+h+S;y+=S){
    const n=hash(x,y);if(n>.5)continue;
    const px=x+Math.floor(hash(y,x)*30),py=y+Math.floor(hash(x+5,y)*30);
    const isl=ALL_ISLANDS.find(i=>Math.hypot(px-i.x,py-i.y)<i.r*.8);
    if(!isl||/sky/.test(isl.theme||'')||isl.id==='pirate_village'&&Math.abs(px-isl.x)<1450&&py>isl.y-640||isl.id==='jungle'&&Math.hypot((px-isl.x+230)/340,(py-isl.y+140)/570)<1)continue;
    const r=(c,a,b,q,e)=>{ctx.fillStyle=c;ctx.fillRect(px+a,py+b,q,e)},sw=Math.round(Math.sin(player.animTime*2+x*.02))*2;
    if(n<.07&&!/snow|magma|desert/.test(isl.theme||'')){const c=['#ff6b81','#ffe066','#ffffff','#b197fc'][(n*997|0)%4];
      r('#1d5c2c',2,4,2,6);r(c,sw,2,6,2);r(c,2+sw,0,2,6);r('#f59f00',2+sw,2,2,2)}
    else if(n<.38){r(shade(isl.grass,-45),0,4,2,6);r(shade(isl.grass,48),4+sw,0,2,10);r(shade(isl.grass,22),8,4,2,6)}
    else{r('rgba(0,0,0,.28)',0,4,8,2);r(shade(isl.color,-25),0,0,8,4);r(shade(isl.color,35),0,0,4,2)}
  }}
function bar(x,y,w,p,boss){
  const h=boss?8:6;p=Math.max(0,Math.min(1,p));
  ctx.fillStyle=OUT;ctx.fillRect(x-2,y-2,w+4,h+4);ctx.fillStyle=boss?'#f5c451':'#8d7a5a';ctx.fillRect(x-1,y-1,w+2,h+2);
  ctx.fillStyle='#2a0d12';ctx.fillRect(x,y,w,h);ctx.fillStyle=boss?'#d9214e':'#e23d3d';ctx.fillRect(x,y,w*p,h);
  ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x,y,w*p,2)}

/* pixel-art characters: render at half resolution, outline, upscale */
const _char=drawPixelCharacter;
drawPixelCharacter=function(x,y,o){
  const main=ctx,s=o.scale||1;
  if(main.canvas!==canvas)return _char(x,y,o);
  const m=main.getTransform();if(x+m.e<-200||x+m.e>canvas.width+200||y+m.f<-200||y+m.f>canvas.height+200)return;
  const half=Math.ceil(90*Math.max(1,s)),n=half;
  if(A.width!==n){A.width=A.height=B.width=B.height=n}
  const a=A.getContext('2d'),b=B.getContext('2d');
  a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,n,n);a.setTransform(.5,0,0,.5,n/2-x/2,n/2-y/2);
  ctx=a;try{_char(x,y,o)}finally{ctx=main}
  a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';const sh=a.createLinearGradient(n*.4,0,n*.62,0);
  sh.addColorStop(0,'rgba(255,240,200,.16)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(20,10,60,.34)');a.fillStyle=sh;a.fillRect(0,0,n,n);a.restore();
  b.clearRect(0,0,n,n);b.globalCompositeOperation='source-over';
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])b.drawImage(A,dx,dy);
  b.globalCompositeOperation='source-in';b.fillStyle=OUT;b.fillRect(0,0,n,n);
  b.globalCompositeOperation='source-over';b.drawImage(A,0,0);
  main.fillStyle='rgba(5,8,20,.4)';main.beginPath();main.ellipse(x,y+25*s,17*s,5.5*s,0,0,TAU);main.fill();
  main.save();main.imageSmoothingEnabled=false;main.drawImage(B,Math.round(x-n),Math.round(y-n),n*2,n*2);main.restore()};

/* impacts, kills, level-ups */
function burst(x,y,col,n,sp){for(let i=0;i<n&&fx.length<260;i++){const a=R()*TAU,v=sp*(.4+R());fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.25+R()*.35,c:col})}}
const _dmg=damageEnemy;
damageEnemy=function(e){const before=e&&e.hp,r=_dmg.apply(this,arguments);
  if(e&&before>0){burst(e.x,e.y,'#ffe9a8',7,230);
    if(e.hp<=0){burst(e.x,e.y,'#ffb347',26,300);burst(e.x,e.y,'#ffffff',12,160);fx.push({ring:1,x:e.x,y:e.y,t:0,l:.45,c:'#ffd166'})}}
  return r};
const _xp=addXpAndBeli;
addXpAndBeli=function(){const lv=state.level,r=_xp.apply(this,arguments);
  if(state.level>lv){fx.push({pillar:1,t:0,l:1.5},{ring:1,x:player.x,y:player.y,t:0,l:.8,c:'#fde047'});burst(player.x,player.y,'#fde047',50,260);spawnFloatingText(player.x,player.y-60,'LEVEL UP!','#fde047',24)}
  return r};
let dt=0,last=0;
function drawFx(c){
  c.save();c.globalCompositeOperation='lighter';
  for(const p of fx){const u=Math.max(0,1-p.t/p.l);c.globalAlpha=u;
    if(p.pillar){const w=70*u+10,g=c.createLinearGradient(player.x-w/2,0,player.x+w/2,0);g.addColorStop(0,'rgba(253,224,71,0)');g.addColorStop(.5,'rgba(255,250,210,.9)');g.addColorStop(1,'rgba(253,224,71,0)');c.fillStyle=g;c.fillRect(player.x-w/2,player.y-420,w,445)}
    else if(p.ring){c.strokeStyle=p.c;c.lineWidth=10*u+1;c.beginPath();c.ellipse(p.x,p.y,(1-u)*110+12,(1-u)*75+8,0,0,TAU);c.stroke()}
    else{c.strokeStyle=p.c;c.lineWidth=1+3*u;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke()}}
  c.restore()}
/* bloom: redraw every VFX layer small, then add it back soft */
const _air=VFX.air;
VFX.air=function(c){_air(c);drawFx(c);
  const w=canvas.width>>2,h=canvas.height>>2;if(bloom.width!==w||bloom.height!==h){bloom.width=w;bloom.height=h}
  const g=bloom.getContext('2d'),m=c.getTransform();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(.25,0,0,.25,m.e/4,m.f/4);
  _air(g);drawFx(g);
  for(const p of projectiles){g.save();if(!(p.fx&&VFX.proj(g,p))){g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,p.r*1.5,0,TAU);g.fill()}g.restore()}
  for(const p of particles){g.globalAlpha=Math.max(0,p.life/p.maxLife);g.fillStyle=p.color;g.fillRect(p.x-p.size,p.y-p.size,p.size*2,p.size*2)}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=.28;
  c.drawImage(bloom,-4,0,w*4,h*4);c.drawImage(bloom,4,0,w*4,h*4);c.drawImage(bloom,0,-4,w*4,h*4);c.drawImage(bloom,0,4,w*4,h*4);
  c.restore()};

/* atmosphere: weather, cloud shadows, grading, vignette */
const MOOD={snow:['#e8f6ff',0,45,'rgba(120,180,255,.10)'],magma:['#ff8a3d',-55,8,'rgba(255,70,20,.12)'],desert:['#f4d58d',8,70,'rgba(255,180,60,.10)'],goldsky:['#fff1a8',-18,6,'rgba(255,200,60,.08)'],sky:['#ffffff',-10,10,'rgba(180,220,255,.08)'],dark:['#a78bfa',-40,10,'rgba(30,10,60,.18)'],def:['#c8f77a',14,18,'rgba(255,190,110,.05)']};
function post(){
  const now=performance.now()/1000;dt=Math.min(.05,now-last);last=now;
  for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.t+=dt;if(p.t>=p.l){fx.splice(i,1);continue}if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92}}
  if(!state)return;
  const w=canvas.width,h=canvas.height,isl=getCurrentIsland(),m=MOOD[isl&&isl.theme]||MOOD.def,lite=state.settings.particles===false;
  ctx.save();
  for(let i=0;i<4;i++){const x=((i*631+now*14-player.x*.3)%(w+600)+w+600)%(w+600)-300,y=((i*377-player.y*.3)%(h+400)+h+400)%(h+400)-200;
    const g=ctx.createRadialGradient(x,y,20,x,y,230);g.addColorStop(0,'rgba(5,15,45,.16)');g.addColorStop(1,'rgba(5,15,45,0)');ctx.fillStyle=g;ctx.fillRect(x-230,y-230,460,460)}
  ctx.fillStyle=m[3];ctx.fillRect(0,0,w,h);
  const want=lite?15:60;while(amb.length<want)amb.push({x:R()*w,y:R()*h,p:R()*TAU});amb.length=want;
  ctx.fillStyle=m[0];
  for(const a of amb){a.x=(a.x+(m[2]+Math.sin(now+a.p)*18)*dt+w)%w;a.y=(a.y+(m[1]+Math.cos(now*.8+a.p)*10)*dt+h)%h;
    ctx.globalAlpha=.3+.45*Math.abs(Math.sin(now*2+a.p));const s=a.p>4?4:2;ctx.fillRect(a.x&~1,a.y&~1,s,s)}
  ctx.globalAlpha=1;
  const v=ctx.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,Math.hypot(w,h)*.58);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(4,6,20,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
  ctx.restore()}
const _render=render;render=function(){_render();post()};
return{prop,ground,bar}})();


/* ===================== ISLANDS, SEA CHART, TRANSFORMATIONS ===================== */
const RPG2=(()=>{
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,OUT='#140d14';
const mk=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* set pieces on a 24x32 pixel grid: [colour,x,y,w,h] */
const ART={
 torch:[['#5a3410',11,16,3,14],['#8d7a5a',9,14,7,3],['#e8531f',9,7,7,7],['#ffb02e',10,4,5,9],['#fff3a0',11,8,3,5]],
 tent:[['#8e2f2a',3,18,18,12],['#c4473a',6,12,12,6],['#e8705a',9,7,6,5],['#f4e3bd',7,18,3,12],['#f4e3bd',14,18,3,12],['#241018',10,21,4,9],['#ffd45a',11,3,5,3]],
 banner:[['#c9a227',5,2,2,28],['#1f4f9a',7,4,13,15],['#3b78d0',7,4,13,3],['#f5f7fa',11,9,5,5],['#1f4f9a',12,19,4,3]],
 cactus:[['#1f6b3a',9,8,6,22],['#37a055',10,8,2,22],['#1f6b3a',3,12,4,9],['#1f6b3a',6,18,4,3],['#1f6b3a',17,9,4,9],['#1f6b3a',14,15,4,3],['#ff6b9d',10,5,4,3]],
 crystal:[['#3d86c6',9,8,6,22],['#9fdcff',10,5,3,22],['#fff',11,8,1,10],['#3d86c6',3,18,5,12],['#9fdcff',4,15,2,12],['#3d86c6',16,16,5,14],['#cdefff',17,14,2,12]],
 vent:[['#2a1414',3,22,18,8],['#4a2a28',6,17,12,5],['#ff5a1f',8,15,8,4],['#ffd24a',10,15,4,2],['#ff5a1f',11,22,2,6]],
 pillar:[['#b9ae95',8,8,8,20],['#efe6cf',9,8,3,20],['#d8ccae',5,4,14,4],['#d8ccae',5,28,14,3],['#8a806c',14,12,1,12]],
 coral:[['#d9467a',11,12,3,18],['#d9467a',5,16,3,9],['#d9467a',5,22,9,3],['#ff8fb1',17,9,3,14],['#ff8fb1',12,20,8,3],['#ffd0de',11,10,3,3],['#7c4dd6',3,27,18,3]],
 lamp:[['#2b2f3a',11,9,2,21],['#2b2f3a',8,29,8,2],['#2b2f3a',8,3,8,8],['#ffe28a',9,4,6,6],['#fff',10,5,2,3]],
 barrel:[['#7a4b22',6,16,12,14],['#a9713a',8,16,4,14],['#3a3f4a',5,19,14,2],['#3a3f4a',5,26,14,2],['#c89355',7,14,10,3]]};
const SET={beach:['torch','tent','barrel'],town:['lamp','barrel','tent'],marine:['banner','barrel','lamp'],fort:['banner','torch','pillar'],jungle:['torch','pillar','tent'],desert:['cactus','tent','pillar'],snow:['crystal','torch','tent'],magma:['vent','torch','crystal'],coral:['coral','lamp','coral'],sky:['pillar','crystal','banner'],goldsky:['pillar','torch','banner'],arena:['pillar','banner','torch'],prison:['torch','barrel','banner'],city:['lamp','banner','pillar'],dark:['torch','crystal','barrel']};
const cache={},plans={};
function art(n){if(cache[n])return cache[n];const c=document.createElement('canvas');c.width=24;c.height=32;const g=c.getContext('2d');
  for(const [col,x,y,w,h] of ART[n]){g.fillStyle=OUT;g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=col;g.fillRect(x,y,w,h)}return cache[n]=c}
function plan(i){if(plans[i.id])return plans[i.id];const r=rng(Math.floor(i.x*7+i.y)+1),set=SET[i.theme]||SET.town,P={patch:[],prop:[],paths:[]};
  const at=(a,d)=>[i.x+cos(a)*d*i.r,i.y+sin(a)*d*i.r];
  for(let n=0;n<26;n++)P.patch.push([...at(r()*TAU,Math.sqrt(r())*.72),50+r()*130,r()<.5]);
  const base=r()*TAU;
  for(let n=0;n<0;n++){const a=base+n*TAU/4;P.paths.push([at(a,.82),at(a+.35,.45),[i.x,i.y]])}
  for(let c=0;c<14;c++){const a=r()*TAU,d=.34+r()*.45,[x,y]=at(a,d),n=set[c%3];
    for(let m=0;m<3;m++)P.prop.push([x+(m-1)*52+r()*16,y+r()*60,m===1?n:set[(c+m)%3]])}
  if(i.poly)P.prop=[];P.prop.sort((a,b)=>a[1]-b[1]);return plans[i.id]=P}
function land(cx,cy,w,h){const t=player.animTime;
  for(const i of ALL_ISLANDS){
    if(i.x+i.r+300<cx||i.x-i.r-300>cx+w||i.y+i.r+300<cy||i.y-i.r-300>cy+h)continue;
    const P=plan(i),see=(x,y,m)=>x>cx-m&&x<cx+w+m&&y>cy-m&&y<cy+h+m,floating=/sky/.test(i.theme);
    for(const [x,y,r,lit] of P.patch){if(!see(x,y,r))continue;ctx.fillStyle=lit?'rgba(255,250,200,.10)':'rgba(10,40,30,.12)';
      for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(x+k*r*.4,y+k*r*.15,r*(1-k*.2),r*(.55-k*.1),0,0,TAU);ctx.fill()}}
    ctx.save();ctx.lineCap='round';
    for(const [a,b,c] of P.paths)for(const [lw,col] of [[46,shade(i.color,-60)],[38,shade(i.color,-8)],[16,shade(i.color,14)]]){
      ctx.lineWidth=lw;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...b,...c);ctx.stroke()}
    ctx.restore();
    if(!floating&&!i.poly){const py=i.y+i.r*.9;
      if(see(i.x,py+130,260)){for(let k=0;k<15;k++){ctx.fillStyle=OUT;ctx.fillRect(i.x-42,py+k*18,84,18);ctx.fillStyle=k%2?'#9a6a37':'#b07e45';ctx.fillRect(i.x-39,py+k*18+2,78,14)}
        for(let k=0;k<4;k++)for(const sx of [-46,36]){ctx.fillStyle=OUT;ctx.fillRect(i.x+sx,py+k*86,12,22);ctx.fillStyle='#d0a060';ctx.fillRect(i.x+sx+2,py+k*86+2,8,6)}}
      for(let k=0;k<22;k++){const a=k*TAU/22+.1,x=i.x+cos(a)*i.r*1.17,y=i.y+sin(a)*i.r*1.17;if(!see(x,y,60)||Math.abs(x-i.x)<90&&y>i.y)continue;
        const f=sin(t*2+k)*4;ctx.fillStyle='rgba(235,252,255,.7)';ctx.fillRect(x-24-f,y+8,48+f*2,5);
        ctx.fillStyle=OUT;ctx.fillRect(x-17,y-8,34,19);ctx.fillStyle='#5d6b78';ctx.fillRect(x-14,y-6,28,14);ctx.fillStyle='#93a3b0';ctx.fillRect(x-14,y-6,16,5)}}
    ctx.imageSmoothingEnabled=false;
    for(const [x,y,n] of P.prop){if(!see(x,y,100))continue;
      ctx.fillStyle='rgba(5,10,25,.3)';ctx.beginPath();ctx.ellipse(x+5,y,22,7,0,0,TAU);ctx.fill();
      ctx.drawImage(art(n),x-24,y-60,48,64);
      if(n==='torch'||n==='lamp'||n==='vent'){ctx.save();ctx.globalCompositeOperation='lighter';
        const g=ctx.createRadialGradient(x,y-42,2,x,y-42,55+sin(t*9+x)*5);g.addColorStop(0,'rgba(255,170,60,.38)');g.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=g;ctx.fillRect(x-62,y-104,124,124);ctx.restore()}}
  }}

/* sea chart: ragged coastlines, terrain marks, compass rose, gilt frame */
function coast(c,x,y,r){const z=c.canvas.width/WORLD_W,i=ALL_ISLANDS.find(i=>Math.abs(i.x*z-x)<2)||{x:x/z,theme:''};for(let k=0;k<=56;k++){const a=k/56*TAU,q=r*coastR(i,a);k?c.lineTo(x+cos(a)*q,y+sin(a)*q):c.moveTo(x+cos(a)*q,y+sin(a)*q)}c.closePath()}
const _map=drawWorldMap;
drawWorldMap=function(){_map();const m=document.getElementById('worldMapCanvas');if(!m)return;const c=m.getContext('2d'),W=m.width,H=m.height;
  c.save();
  for(const i of ISLANDS){if(!state.discoveredIslands.includes(i.id))continue;const x=i.x*W/WORLD_W,y=i.y*H/WORLD_H,r=Math.max(12,i.r*W/WORLD_W);
    c.drawImage(art((SET[i.theme]||SET.town)[0]),x-r*.95,y-r*.9,r*.7,r*.93)}
  const x=48,y=H-52;c.translate(x,y);
  for(let k=0;k<8;k++){const a=k*TAU/8-TAU/4,l=k%2?17:34;c.fillStyle=k%2?'#8d6a2e':'#f5c451';c.beginPath();c.moveTo(cos(a)*l,sin(a)*l);c.lineTo(cos(a+1.57)*6,sin(a+1.57)*6);c.lineTo(cos(a-1.57)*6,sin(a-1.57)*6);c.fill()}
  c.fillStyle='#fff3c4';c.font='900 12px Cinzel, Georgia, serif';c.textAlign='center';c.fillText('N',0,-37);
  c.setTransform(1,0,0,1,0,0);c.strokeStyle='#b8893b';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8);c.strokeStyle='#ffe08a';c.lineWidth=2;c.strokeRect(11,11,W-22,H-22);c.restore()};

/* transformations: outlined and lit bodies, rune circle, rising energy, entrance blast */
const AURA={buddha:['#fde047','#f59e0b','Buddha'],dragon_east:['#7dd3fc','#2563eb','Eastern Dragon'],dragon_west:['#fdba74','#dc2626','Western Dragon'],dragon_hybrid:['#fde68a','#ea580c','Dragon Hybrid']};
const BIG=440,A=mk(BIG),B=mk(BIG);let prev=null,start=0;
function circle(c,x,y,r,col,t){c.save();c.translate(x,y);c.scale(1,.4);c.globalCompositeOperation='lighter';c.strokeStyle=col;c.fillStyle=col;
  for(const [q,lw] of [[1,4],[.82,2],[.45,2]]){c.lineWidth=lw;c.beginPath();c.arc(0,0,r*q,0,TAU);c.stroke()}
  c.rotate(t*.7);for(let k=0;k<12;k++){c.rotate(TAU/12);c.fillRect(r*.86,-3,r*.1,6);if(k%2===0){c.beginPath();c.moveTo(r*.82,0);c.lineTo(cos(TAU/3)*r*.82,sin(TAU/3)*r*.82);c.stroke()}}c.restore()}
const _form=VFX.form;
VFX.form=function(c,yy){
  const key=player.transformForm||(player.buddhaForm?'buddha':null),t=performance.now()/1000;
  if(key!==prev){prev=key;start=t;if(key){player.screenShake=14;spawnFloatingText(player.x,yy-110,((AURA[key]||[])[2]||key.replace(/_/g,' ')).toUpperCase()+'!',(AURA[key]||['#fff'])[0],22)}}
  if(!key)return _form(c,yy);
  const [c1,c2]=AURA[key]||['#e9d5ff','#7c3aed'],x=player.x,age=t-start;
  circle(c,x,player.y+30,105*Math.min(1,age*2.5),c1,t);
  const a=A.getContext('2d'),b=B.getContext('2d'),main=ctx;
  a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,BIG,BIG);a.setTransform(1,0,0,1,BIG/2-x,BIG/2-yy);
  let drawn;ctx=a;try{drawn=_form(a,yy)}finally{ctx=main}
  if(drawn){
    a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';const g=a.createLinearGradient(0,BIG*.28,0,BIG*.72);
    g.addColorStop(0,'rgba(255,250,220,.3)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(30,5,50,.42)');a.fillStyle=g;a.fillRect(0,0,BIG,BIG);a.restore();
    b.globalCompositeOperation='source-over';b.clearRect(0,0,BIG,BIG);for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]])b.drawImage(A,dx,dy);
    b.globalCompositeOperation='source-in';b.fillStyle=OUT;b.fillRect(0,0,BIG,BIG);
    c.save();c.shadowColor=c2;c.shadowBlur=22+sin(t*6)*8;c.drawImage(B,x-BIG/2,yy-BIG/2);c.restore();c.drawImage(A,x-BIG/2,yy-BIG/2)}
  c.save();c.globalCompositeOperation='lighter';
  for(let k=0;k<22;k++){const u=(t*.7+k*.137)%1,px=x+sin(k*2.4+t)*(35+k*3),py=player.y+34-u*135;c.globalAlpha=(1-u)*.85;c.fillStyle=k%3?c1:c2;c.fillRect(px&~1,py&~1,4,6+(k%3)*4)}
  if(age<.9){const u=age/.9;c.globalAlpha=1-u;c.fillStyle=c1;c.fillRect(x-60*(1-u),yy-500,120*(1-u),540);c.strokeStyle=c2;c.lineWidth=12*(1-u)+1;
    for(const q of [1,.65]){c.beginPath();c.ellipse(x,player.y+20,u*260*q,u*130*q,0,0,TAU);c.stroke()}}
  c.restore();return drawn};
return{land,coast}})();


/* ===================== 2.5D ARCHITECTURE ===================== */
const RPG3=(()=>{
const TAU=Math.PI*2,OUT='#140d14',PAD=50,TOP=150,D=26;
function styleOf(b){
  const i=ALL_ISLANDS.find(i=>Math.hypot(b.x-i.x,b.y-i.y)<i.r*1.4),t=(i&&i.theme)||'town';
  if(/tower|windmill|clock|lookout/.test(b.kind))return[b.kind,t];
  if(/bar|shop|dealer|inn|cafe|market|store/i.test(b.label))return['shop',t];
  return[{marine:'keep',fort:'keep',prison:'keep',desert:'adobe',sky:'temple',goldsky:'temple',arena:'temple',coral:'dome'}[t]||'house',t]}
function bake(b){
  const [st,th]=styleOf(b),c=document.createElement('canvas');c.width=b.w+PAD*2;c.height=b.h+TOP+30;
  const g=c.getContext('2d'),x=PAD,base=TOP+b.h,w=b.w,H=Math.round(b.h*.72),y=base-H,cx=x+w/2;
  const poly=(col,...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=OUT;g.lineWidth=3;g.lineJoin='round';g.stroke()};
  const r=(col,a,e,q,h)=>{g.fillStyle=col;g.fillRect(a,e,q,h)};
  const box=(col,a,e,q,h)=>poly(col,[a,e],[a+q,e],[a+q,e+h],[a,e+h]);
  const win=(a,e,q=24,h=28)=>{box('#3b2313',a-3,e-3,q+6,h+6);r(th==='magma'?'#ff7a2e':'#ffd978',a,e,q,h);r('#fff4c2',a+2,e+2,q*.35,h*.3);r('#3b2313',a+q/2-1,e,3,h);r('#3b2313',a,e+h/2-1,q,3);box('#8a8f9c',a-5,e+h+3,q+10,5)};
  const door=(a)=>{g.fillStyle=OUT;g.beginPath();g.arc(a,base-30,19,Math.PI,0);g.fill();r(OUT,a-19,base-30,38,30);r('#6b3a17',a-15,base-32,30,32);g.beginPath();g.arc(a,base-31,15,Math.PI,0);g.fillStyle='#6b3a17';g.fill();for(let k=-8;k<10;k+=8)r('#3d1f0a',a+k,base-42,2,42);r('#fde047',a+7,base-18,4,4);box('#9aa0ac',a-22,base-3,44,7)};
  const bricks=(a,e,q,h,col)=>{for(let j=0;j<h;j+=12)for(let k=(j/12%2)*12;k<q-8;k+=24)r(shade(col,(k*7+j)%3?-22:18),a+k+1,e+j+2,18,8)};
  g.fillStyle='rgba(8,6,28,.34)';g.beginPath();g.moveTo(x,base);g.lineTo(x+w+D,base-D*.6);g.lineTo(x+w+PAD-4,base+8);g.lineTo(x+22,base+24);g.fill();
  if(st==='tower'||st==='windmill'||st==='lookout'){
    const R=w*(st==='tower'?.4:.38),R2=R*(st==='tower'?.88:.62),h=Math.min(b.h+60,190),t=base-h;
    const gr=g.createLinearGradient(cx-R,0,cx+R,0);gr.addColorStop(0,shade(b.wall,-25));gr.addColorStop(.3,shade(b.wall,20));gr.addColorStop(1,shade(b.wall,-95));
    poly(gr,[cx-R,base-8],[cx-R2,t],[cx+R2,t],[cx+R,base-8],[cx+R*.5,base+4],[cx-R*.5,base+4]);
    for(let j=t+18;j<base-40;j+=22){g.fillStyle='rgba(20,10,30,.16)';g.fillRect(cx-R2,j,R2*2,3)}
    door(cx);win(cx-11,t+34,22,24);if(h>150)win(cx-11,t+84,22,24);
    if(st==='tower'){box(shade(b.wall,-30),cx-R2-8,t-14,R2*2+16,18);for(let k=0;k<5;k++)box(b.wall,cx-R2-8+k*(R2*2+4)/4,t-28,12,15)}
    if(st==='lookout'){poly(b.roof,[cx-R2-12,t],[cx-R2+8,t-26],[cx+R2+22,t-26],[cx+R2+6,t]);return{c,top:t-34-TOP}}
    if(st==='windmill'){g.fillStyle=b.roof;g.beginPath();g.ellipse(cx,t+4,R2+9,46,0,Math.PI,0);g.closePath();g.fill();g.strokeStyle=OUT;g.stroke();r('rgba(255,255,255,.28)',cx-R2*.6,t-28,7,20);return{c,hub:[cx-x,t+18-TOP],top:t-46-TOP}}
    poly(b.roof,[cx-R2-6,t-(st==='tower'?24:0)],[cx,t-68],[cx,t-(st==='tower'?18:8)]);
    poly(shade(b.roof,-55),[cx,t-68],[cx+R2+6,t-(st==='tower'?24:0)],[cx,t-(st==='tower'?18:8)]);
    return{c,hub:[cx-x,t+18-TOP],flag:st==='tower'?[cx-x,t-68-TOP]:null,top:t-70-TOP}}
  if(st==='clock'){const q=w*.72,a=cx-q/2,t=base-210;
    poly(shade(b.wall,-70),[a+q,t],[a+q+18,t-12],[a+q+18,base-12],[a+q,base]);box(b.wall,a,t,q,210);
    for(const k of [0,q-7])r('#5a3418',a+k,t,7,210);for(let j=0;j<210;j+=52){r('#5a3418',a,t+j,q,6);g.strokeStyle='#5a3418';g.lineWidth=5;g.beginPath();g.moveTo(a+4,t+j+50);g.lineTo(a+q-4,t+j+6);g.stroke()}
    door(cx);g.fillStyle=OUT;g.beginPath();g.arc(cx,t+40,22,0,TAU);g.fill();g.fillStyle='#fff8dc';g.beginPath();g.arc(cx,t+40,18,0,TAU);g.fill();r(OUT,cx-1,t+27,3,15);r(OUT,cx,t+39,11,3);
    poly(b.roof,[a-14,t+4],[cx,t-92],[cx,t-8]);poly(shade(b.roof,-50),[cx,t-92],[a+q+26,t-8],[cx,t-8]);return{c,top:t-96-TOP}}
  const side=shade(b.wall,-75),flat=st==='keep'||st==='adobe'||st==='temple';
  poly(side,[x+w,y],[x+w+D,y-D*.7],[x+w+D,base-D*.7],[x+w,base]);
  box(b.wall,x,y,w,H);r('rgba(20,8,40,.22)',x+2,y+2,w-4,12);r('rgba(255,245,210,.16)',x+3,y+3,6,H-6);
  if(st==='keep'){bricks(x,y,w,H,b.wall)}else if(st==='house'||st==='shop'){for(const a of [0,w/2-3,w-8])r('#5a3418',x+a,y,8,H);r('#5a3418',x,y+H*.42,w,6)}
  box('#656a78',x,base-12,w,12);bricks(x,base-12,w,12,'#656a78');
  if(st==='temple'){for(let k=6;k<w-12;k+=(w-26)/4){box('#f1ead2',x+k,y+8,14,H-14);r('#b9ae8e',x+k+9,y+10,4,H-18);box('#e8d9a8',x+k-4,y+4,22,7)}}
  else{win(x+14,y+H*.2);win(x+w-38,y+H*.2)}
  door(cx);
  let top=y;
  if(st==='dome'){for(const [q,col] of [[1,shade(b.roof,-40)],[.8,b.roof],[.45,shade(b.roof,45)]]){g.fillStyle=col;g.beginPath();g.ellipse(cx-(1-q)*w*.2,y,w*.56*q,64*q,0,Math.PI,0);g.fill();if(q===1){g.strokeStyle=OUT;g.stroke()}}top=y-64}
  else if(flat){poly(shade(b.wall,25),[x,y],[x+D,y-D*.7],[x+w+D,y-D*.7],[x+w,y]);
    if(st==='keep'){for(let k=0;k<w;k+=(w-14)/5){box(b.wall,x+k,y-16,14,18);r(b.roof,x+k,y-16,14,5)}top=y-20}
    else if(st==='adobe'){box(b.roof,x-4,y-8,w+8,10);g.fillStyle=b.roof;g.beginPath();g.arc(cx+8,y-12,w*.2,Math.PI,0);g.fill();g.stroke();for(let k=10;k<w;k+=28)box('#6b3f1d',x+k,y+8,8,8);top=y-12-w*.2}
    else{box(b.roof,x-10,y-10,w+20,14);poly(shade(b.wall,10),[x-10,y-10],[cx,y-58],[x+w+10,y-10]);poly(b.roof,[cx,y-34],[cx+10,y-22],[cx,y-14],[cx-10,y-22]);top=y-58}}
  else{const ry=y-Math.max(52,b.h*.5);
    poly(shade(b.roof,-60),[x+w+12,y+6],[x+w+D+8,y-D*.7],[x+w-6+D,ry-D*.4],[x+w-12,ry]);
    poly(b.roof,[x-14,y+8],[x+14,ry],[x+w-12,ry],[x+w+12,y+8]);
    for(let j=ry+9,n=0;j<y+4;j+=10,n++){const u=(j-ry)/(y+8-ry),l=x+14-28*u,rr=x+w-12+24*u;for(let k=l+(n%2)*7;k<rr-9;k+=14){r(shade(b.roof,-45),k,j,13,3);r(shade(b.roof,30),k+1,j-5,3,4)}}
    box(shade(b.roof,35),x+11,ry-5,w-20,8);
    box('#6f6a72',x+w-40,ry-22,18,34);box('#8d8791',x+w-43,ry-26,24,7);
    if(th==='snow'){poly('#f4fbff',[x+14,ry-4],[x+w-12,ry-4],[x+w-4,ry+20],[x+w*.7,ry+12],[x+w*.45,ry+24],[x+w*.2,ry+13],[x+4,ry+19]);for(let k=0;k<w;k+=17)poly('#cdefff',[x+k,y+8],[x+k+7,y+8],[x+k+3,y+20+(k%3)*4])}
    if(st==='shop'){for(let k=0;k<8;k++){const q=(w+16)/8,a=x-8+k*q;poly(k%2?'#fff3d6':b.roof,[a+4,y+H*.52],[a+q+4,y+H*.52],[a+q,y+H*.68],[a,y+H*.68])}box('#a9713a',x-6,base-22,26,26);box('#a9713a',x+w-18,base-20,24,24)}
    top=ry-26}
  return{c,top:top-TOP,chimney:!flat&&st!=='dome'?[w-31,top-TOP]:null}}
function paint(b){
  const a=b._art||(b._art=bake(b)),t=player.animTime,x=b.x,y=b.y;
  ctx.drawImage(a.c,x-PAD,y-TOP);
  if(a.chimney)for(let k=0;k<4;k++){const u=(t*.35+k/4+b.x*.01)%1;ctx.fillStyle=`rgba(230,232,240,${.5*(1-u)})`;ctx.beginPath();ctx.arc(x+a.chimney[0]+u*22+Math.sin(u*6)*5,y+a.chimney[1]-u*46,5+u*9,0,TAU);ctx.fill()}
  if(a.flag){const fx=x+a.flag[0],fy=y+a.flag[1];ctx.fillStyle=OUT;ctx.fillRect(fx-2,fy-34,4,36);ctx.fillStyle=b.roof;ctx.beginPath();ctx.moveTo(fx+2,fy-34);ctx.quadraticCurveTo(fx+20,fy-34+Math.sin(t*5+x)*7,fx+38,fy-26+Math.sin(t*5+x+2)*6);ctx.lineTo(fx+2,fy-18);ctx.fill()}
  if(b.kind==='windmill'){ctx.save();ctx.translate(x+a.hub[0],y+a.hub[1]);ctx.rotate(t*.9+x);
    for(let k=0;k<4;k++){ctx.rotate(TAU/4);ctx.fillStyle=OUT;ctx.fillRect(0,-4,78,7);ctx.fillRect(18,1,58,22);ctx.fillStyle='#f6e7c1';ctx.fillRect(20,3,54,18);ctx.fillStyle='#8a5a2b';for(let j=30;j<74;j+=12)ctx.fillRect(j,3,2,18)}
    ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.fill();ctx.restore()}}
function building(b){paint(b);
  if(b.label){const cx=b.x+b.w/2,y=b.y+b._art.top-20;ctx.font='700 11px Cinzel, Georgia, serif';ctx.textAlign='center';const q=ctx.measureText(b.label).width+18;
    ctx.fillStyle=OUT;ctx.fillRect(cx-q/2,y-12,q,18);ctx.strokeStyle='#d9a441';ctx.lineWidth=2;ctx.strokeRect(cx-q/2,y-12,q,18);ctx.fillStyle='#ffe9a8';ctx.fillText(b.label,cx,y+1)}}
/* walking behind a building: it covers you, see-through enough to keep playing */
function occlude(){for(const b of buildings){if(!b._art||player.y>b.y+4||player.y<b.y+b._art.top-10||player.x<b.x-20||player.x>b.x+b.w+D)continue;ctx.save();ctx.globalAlpha=.62;paint(b);ctx.restore()}}
function boat(b){const t=player.animTime,s=b.size,dir=player.dirX<0?-1:1;ctx.save();ctx.translate(player.x,player.y+8+Math.sin(t*2.5)*2);ctx.scale(dir,1);
  ctx.strokeStyle='rgba(235,252,255,.65)';ctx.lineWidth=3;for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo(-s*(.8+k*.35),-k*5);ctx.lineTo(-s*(.5+k*.3),10);ctx.lineTo(-s*(.8+k*.35),20+k*5);ctx.stroke()}
  const P=(col,p)=>{ctx.beginPath();p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0]*s,q[1]*s));ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.stroke()};
  P(shade(b.color,-55),[[-1,0],[1.3,0],[.8,.65],[-.8,.65]]);P(b.color,[[-1,0],[-.6,-.35],[.7,-.35],[1.3,0],[.7,.3],[-.7,.3]]);
  P('#5a3418',[[-.55,0],[-.47,0],[-.47,-1.9],[-.55,-1.9]]);P('#f3ead2',[[-.47,-1.8],[.25+Math.sin(t*3)*.05,-1.35],[-.47,-.65]]);P('#c4473a',[[-.55,-1.9],[-.95,-1.75],[-.55,-1.62]]);ctx.restore()}
return{building,occlude,boat}})();


/* ===================== LANDMARKS, CHESTS, FRUITS ===================== */
const RPG4=(()=>{
const TAU=Math.PI*2,OUT='#140d14',cache={};
const P=(g,col,...pts)=>{g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=OUT;g.lineWidth=2;g.stroke()};
const R=(g,col,x,y,w,h)=>P(g,col,[x,y],[x+w,y],[x+w,y+h],[x,y+h]);
const E=(g,col,x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=col;g.fill()};
function glow(x,y,r,rgb,a){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function sparkle(x,y,k){const u=(player.animTime*.8+k*.37)%1,s=Math.sin(u*Math.PI)*5,a=x+Math.sin(k*9)*22,b=y-u*26;ctx.fillStyle='#fffbe0';ctx.fillRect(a-s,b-1,s*2,2);ctx.fillRect(a-1,b-s,2,s*2)}
function landmark(p){const x=p.x,y=p.y,t=player.animTime,g=ctx;
  E(g,'rgba(5,8,25,.35)',x+6,y+14,27,9);
  if(p.kind==='campfire'){
    glow(x,y-8,80+Math.sin(t*11)*6,'255,150,50',.4);
    for(let k=0;k<9;k++){const a=k*TAU/9;E(g,OUT,x+Math.cos(a)*20,y+6+Math.sin(a)*9,7,6);E(g,k%2?'#8d97a5':'#69737f',x+Math.cos(a)*20,y+5+Math.sin(a)*9,5,4)}
    P(g,'#6b3a17',[x-17,y+1],[x-13,y-5],[x+17,y+9],[x+13,y+13]);P(g,'#8a5222',[x+17,y+1],[x+13,y-5],[x-17,y+9],[x-13,y+13]);
    for(const [col,w,h] of [['#e8421f',12,32],['#ff9d1f',8,23],['#fff09a',4,13]]){const f=Math.sin(t*9+w)*4;g.fillStyle=col;g.beginPath();g.moveTo(x-w,y+4);g.quadraticCurveTo(x-w,y-h*.4,x+f,y-h-f);g.quadraticCurveTo(x+w,y-h*.4,x+w,y+4);g.fill()}
    for(let k=0;k<5;k++){const u=(t*.6+k*.2)%1;g.fillStyle=`rgba(255,200,80,${1-u})`;g.fillRect(x+Math.sin(k*5+t*2)*12,y-20-u*45,3,3)}
  }else if(p.kind==='bounty_board'){
    for(const a of [-25,19])R(g,'#5a3418',x+a,y-32,7,48);
    R(g,'#a9713a',x-23,y-30,46,30);
    for(const [a,b] of [[-19,-26],[-4,-23],[10,-27]]){R(g,'#f6e7c1',x+a,y+b,11,17);g.fillStyle='#6b4a2a';g.fillRect(x+a+3,y+b+3,5,5);g.fillStyle='#c0392b';g.fillRect(x+a+2,y+b+12,7,2)}
    P(g,'#8e2f2a',[x-33,y-31],[x,y-48],[x+33,y-31]);
  }else if(p.kind==='lore_stone'){
    const a=.65+Math.sin(t*3)*.35;glow(x,y-14,48,'60,190,255',.35*a);
    R(g,'#4b5568',x-22,y+6,44,10);P(g,'#68748a',[x-15,y+8],[x-13,y-32],[x-2,y-46],[x+8,y-32],[x+9,y+8]);P(g,'#3a4254',[x+9,y+8],[x+8,y-32],[x-2,y-46],[x+17,y-36],[x+18,y+4]);
    g.fillStyle=`rgba(125,230,255,${a})`;for(const [b,c,w,h] of [[-8,-28,11,3],[-4,-28,3,14],[-9,-10,12,3],[-6,-2,3,7],[1,-2,3,7]])g.fillRect(x+b,y+c,w,h);
  }else{
    for(const [a,b] of [[-13,0],[11,5]]){P(g,'#9a622f',[x+a-11,y+b-22],[x+a+11,y+b-22],[x+a+15,y+b-6],[x+a+11,y+b+11],[x+a-11,y+b+11],[x+a-15,y+b-6]);
      g.fillStyle='#c89355';g.fillRect(x+a-8,y+b-20,5,29);g.fillStyle='#3a3f4a';g.fillRect(x+a-13,y+b-15,26,3);g.fillRect(x+a-13,y+b+2,26,3);E(g,'#c89355',x+a,y+b-22,11,4);g.stroke()}
  }}
function chest(c){const x=c.x,y=c.y,g=ctx,gold=c.tier==='gold',silver=c.tier==='silver';
  const base=gold?'#c98a16':silver?'#8d9bb0':'#8a4f1f',trim=gold?'#ffe27a':silver?'#eef4ff':'#c3a15a';
  glow(x,y-6,44,gold?'255,210,60':silver?'180,210,255':'255,170,80',.28+.12*Math.sin(player.animTime*4+x));
  E(g,'rgba(5,8,25,.38)',x+6,y+13,25,7);
  P(g,shade(base,-50),[x+15,y-5],[x+23,y-11],[x+23,y+6],[x+15,y+13]);
  P(g,shade(base,-35),[x+15,y-5],[x+15,y-14],[x+11,y-19],[x+19,y-23],[x+23,y-18],[x+23,y-11]);
  R(g,base,x-17,y-5,32,18);
  P(g,shade(base,22),[x-17,y-5],[x-17,y-14],[x-12,y-19],[x+10,y-19],[x+15,y-14],[x+15,y-5]);
  P(g,shade(base,45),[x-12,y-19],[x-4,y-23],[x+19,y-23],[x+10,y-19]);
  for(const a of [-13,7])R(g,trim,x+a,y-18,4,31);R(g,trim,x-17,y-7,32,4);
  R(g,trim,x-5,y-9,9,11);g.fillStyle=gold?'#e0245e':silver?'#2f80ed':'#3a2208';g.fillRect(x-2,y-6,3,5);
  for(let k=0;k<(gold?4:silver?2:1);k++)sparkle(x,y,k+x)}
/* each fruit gets its own silhouette and swirl pattern, shaded as a solid */
function bake(key,col){
  const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d');let h=7;for(const ch of key)h=(h*31+ch.charCodeAt(0))%100003;
  const shape=h%4,tones=[shade(col,-75),shade(col,-30),col,shade(col,60)];
  for(let y=4;y<23;y++)for(let x=2;x<22;x++){const dx=(x-11.5)/9,dy=(y-13.5)/9;let r=Math.hypot(dx,dy);
    if(shape===1)r=Math.hypot(dx*1.15,dy*(dy<0?.9:1.05))-dy*.1;
    if(shape===2)r*=1+.09*Math.sin(Math.atan2(dy,dx)*7);
    if(shape===3)r=Math.hypot(dx*(1-dy*.3),dy);
    if(r>1)continue;
    let tone=-dx-dy>.65?3:-dx-dy>-.1?2:dx+dy<.8?1:0;
    if(Math.sin(r*11+Math.atan2(dy,dx)*(2+h%3))>.62)tone=Math.max(0,tone-1);
    g.fillStyle=tones[tone];g.fillRect(x,y,1,1)}
  g.fillStyle='#fff';g.fillRect(6,8,3,2);g.fillRect(6,10,1,2);
  g.fillStyle='#6b3f1d';g.fillRect(11,2,2,4);g.fillStyle='#4caf3d';g.fillRect(13,1,5,3);g.fillRect(15,0,4,2);g.fillStyle='#a5e66a';g.fillRect(14,2,3,1);
  const o=document.createElement('canvas');o.width=o.height=26;const q=o.getContext('2d');
  for(const [a,b] of [[0,1],[2,1],[1,0],[1,2]])q.drawImage(c,a,b);q.globalCompositeOperation='source-in';q.fillStyle=OUT;q.fillRect(0,0,26,26);q.globalCompositeOperation='source-over';q.drawImage(c,1,1);return o}
function fruit(x,y,key,col,rarity){
  E(ctx,'rgba(5,8,25,.35)',x,y+22,14,5);
  ctx.save();ctx.translate(x,y);ctx.rotate(player.animTime*.5);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22;ctx.fillStyle=rarity;
  for(let k=0;k<8;k++){ctx.rotate(TAU/8);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(38,-5);ctx.lineTo(38,5);ctx.fill()}ctx.restore();
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(cache[key]||(cache[key]=bake(key,col)),x-20,y-22,39,39);ctx.restore();
  for(let k=0;k<3;k++)sparkle(x,y+8,k)}
return{landmark,chest,fruit}})();


/* ===================== ROADS, WATERWAYS, SPECIAL AREAS, SIGNATURE SITES ===================== */
const RPG5=(()=>{
const TAU=Math.PI*2,OUT='#140d14',cos=Math.cos,sin=Math.sin,spots={};
const R=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const B=(c,x,y,w,h)=>{R(OUT,x-2,y-2,w+4,h+4);R(c,x,y,w,h)};
const P=(c,...q)=>{ctx.beginPath();q.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.stroke()};
const E=(c,x,y,rx,ry)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill()};
const off=(x,y,w,h,cx,cy,vw,vh)=>x+w<cx-100||x>cx+vw+100||y+h<cy-100||y>cy+vh+100;
function roads(cx,cy,w,h){
  const list=RPG5_ROADS().filter(r=>!off(Math.min(r.x1,r.x2),Math.min(r.y1,r.y2),Math.abs(r.x2-r.x1),Math.abs(r.y2-r.y1),cx,cy,w,h));
  ctx.save();ctx.lineCap='round';
  const line=(r,col,lw)=>{ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(r.x1,r.y1);ctx.lineTo(r.x2,r.y2);ctx.stroke()};
  const stone=getTexture('cobble','#a99c86',['#c4b79f','#877b69','#6f6556'],32);
  for(const [col,add] of [['rgba(20,15,10,.3)',22],['#574c3e',12],['#d3c5a4',6],[stone,-6]])for(const r of list)line(r,col,r.w+add);
  for(const r of list)line(r,'rgba(255,240,200,.13)',r.w*.4);
  ctx.restore()}
function water(cx,cy,w,h){const t=player.animTime;
  for(const v of rivers){if(off(v.x,v.y,v.w,v.h,cx,cy,w,h))continue;const flat=v.w>=v.h,L=flat?v.w:v.h,T=flat?v.h:v.w;
    ctx.save();ctx.translate(v.x,v.y);if(!flat)ctx.transform(0,1,1,0,0,0);
    R('#6d5a40',0,-10,L,T+20);R('#3f3326',0,0,L,16);R('#0b5f96',0,12,L,T-12);R('#1792cc',0,24,L,T-32);
    for(let x=0;x<L-40;x+=56){const u=(x+t*40)%(L-40);R('rgba(220,248,255,.5)',u,24+(x*7%Math.max(8,T-40)),24,3)}
    for(let x=6;x<L;x+=34){E(OUT,x,-5,13,9);E('#8d99a6',x,-6,11,7);E(OUT,x+15,T+6,12,8);E('#6f7b88',x+15,T+5,10,6)}
    ctx.restore()}
  for(const b of bridges){if(off(b.x,b.y,b.w,b.h,cx,cy,w,h))continue;const flat=b.w>b.h,L=flat?b.w:b.h,T=flat?b.h:b.w,S=b.stone;
    ctx.save();ctx.translate(b.x,b.y);if(!flat)ctx.transform(0,1,1,0,0,0);
    R('rgba(5,15,35,.38)',6,T+8,L,22);B(S?'#5b6574':'#5a3418',0,T,L,14);
    for(let x=24;x<L-30;x+=64)E(OUT,x+16,T+14,20,11);
    B(S?'#aab4c0':'#b07e45',0,0,L,T);
    for(let x=0;x<L;x+=S?26:14){R(S?'#7c8795':'#7a4b22',x,0,3,T);R('rgba(255,255,255,.18)',x+3,0,3,T)}
    for(const y of [-6,T-4]){B(S?'#d5dce5':'#8a5a2b',0,y-8,L,6);for(let x=0;x<=L-10;x+=Math.max(30,(L-10)/Math.ceil(L/48)))B(S?'#c0c8d2':'#a9713a',x,y-14,10,22)}
    ctx.restore()}}
function room(z){const x=z.inX-z.w/2,y=z.inY-z.h/2,w=z.w,h=z.h,t=player.animTime;
  R('#05040a',x-140,y-140,w+280,h+280);R(z.floorCol,x,y,w,h);
  for(let a=0;a<w;a+=48)for(let b=0;b<h;b+=48){R((a+b)%96?'rgba(255,255,255,.07)':'rgba(0,0,0,.16)',x+a+2,y+b+2,Math.min(44,w-a-2),Math.min(44,h-b-2))}
  P('#4a4458',[x-30,y-70],[x+w+30,y-70],[x+w,y],[x,y]);P('#312c3e',[x-30,y-70],[x,y],[x,y+h],[x-30,y+h+20]);P('#231f2e',[x+w+30,y-70],[x+w,y],[x+w,y+h],[x+w+30,y+h+20]);
  for(let a=20;a<w;a+=44)P('#5d566e',[x+a,y-68],[x+a+14,y-68],[x+a+7,y-40-(a%3)*8]);
  for(const [a,b] of [[24,30],[w-24,30],[24,h-30],[w-24,h-30]]){B('#6b4a2a',x+a-4,y+b-10,8,24);ctx.save();ctx.globalCompositeOperation='lighter';E('rgba(255,150,50,.16)',x+a,y+b-14,44+sin(t*9+a)*4,40);ctx.restore();E('#ff8a1f',x+a,y+b-16,8,11+sin(t*11+b)*2);E('#fff09a',x+a,y+b-13,4,6)}
  ctx.fillStyle=z.themeCol;ctx.font='900 15px Cinzel, Georgia, serif';ctx.textAlign='center';ctx.fillText(z.label,z.inX,y+26)}
function cave(z){const x=z.enterX,y=z.enterY;E('rgba(5,8,25,.4)',x+10,y+12,56,15);
  P('#6d6a76',[x-52,y+12],[x-44,y-20],[x-18,y-44],[x+14,y-40],[x+46,y-18],[x+54,y+12]);P('#8f8c99',[x-44,y-20],[x-18,y-44],[x+14,y-40],[x-4,y-28],[x-30,y-16]);
  ctx.beginPath();ctx.arc(x,y-6,22,Math.PI,0);ctx.lineTo(x+22,y+14);ctx.lineTo(x-22,y+14);ctx.closePath();ctx.fillStyle='#07050c';ctx.fill();ctx.strokeStyle=z.themeCol;ctx.lineWidth=3;ctx.stroke();
  E(z.themeCol,x-8,y,2,2);E(z.themeCol,x+9,y-4,2,2)}
function node(n,sp){const x=n.x,y=n.y,t=player.animTime;E('rgba(5,8,25,.35)',x+4,y+14,22,7);
  if(n.kind==='saber_btn'){const on=sp.buttons[n.idx];B('#6f7886',x-18,y-4,36,18);B(on?'#35d46a':'#a33a3a',x-11,y-(on?6:12),22,on?8:14);R('rgba(255,255,255,.4)',x-9,y-(on?5:11),18,3)}
  else if(n.kind==='saber_torch'){B('#5a3418',x-4,y-8,8,22);B('#8d7a5a',x-9,y-13,18,7);E('#ff7a1f',x,y-22,9,13+sin(t*10+x)*2);E('#fff09a',x,y-18,4,7)}
  else if(n.kind==='saber_cup'){B('#7d8694',x-16,y-2,32,16);P('#f5c451',[x-12,y-24],[x+12,y-24],[x+6,y-10],[x+3,y-8],[x+3,y-4],[x+9,y-1],[x-9,y-1],[x-3,y-4],[x-3,y-8],[x-6,y-10]);E('#8fe3ff',x,y-23,9,3)}
  else{P('#7fd0f5',[x-16,y+12],[x-9,y-26],[x-2,y+12]);P('#bfeaff',[x-6,y+13],[x+3,y-38],[x+11,y+13]);P('#5fb4e0',[x+7,y+12],[x+15,y-18],[x+20,y+12])}}
function vortex(x,y,r){const t=player.animTime;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=4;
  for(let k=0;k<10;k++){ctx.strokeStyle=k%2?'rgba(56,189,248,.45)':'rgba(168,85,247,.45)';ctx.beginPath();for(let j=0;j<=18;j++){const u=j/18,a=k*TAU/10+u*3+t,d=36+u*(r-40);ctx[j?'lineTo':'moveTo'](x+cos(a)*d,y+sin(a)*d)}ctx.stroke()}
  ctx.restore();for(let k=0;k<8;k++){const a=k*TAU/8-t*.3,a2=x+cos(a)*r*.72,b=y+sin(a)*r*.72+sin(t*2+k)*8;P('#3b5b8c',[a2-12,b],[a2,b-22],[a2+12,b],[a2,b+9])}}
function dome(x,y,r,col){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.globalAlpha=.4;
  for(const q of [1,.66,.33]){ctx.beginPath();ctx.ellipse(x,y,r*q,r*.8,0,Math.PI,0);ctx.stroke()}ctx.restore()}
/* one big landmark per themed island, placed clear of buildings */
const SITE={desert(x,y){P('#e0ab45',[x-150,y],[x,y-170],[x+40,y+34]);P('#a8742a',[x,y-170],[x+150,y-8],[x+40,y+34]);for(let k=1;k<7;k++){R('rgba(90,55,10,.35)',x-150+k*24,y-k*24,150-k*16,3)}P('#3a240c',[x-62,y+10],[x-48,y-30],[x-30,y+18])},
 snow(x,y){P('#8aa6c4',[x-180,y],[x-60,y-150],[x-20,y-110],[x+30,y-210],[x+180,y],[x,y+36]);P('#5f7ea3',[x+30,y-210],[x+180,y],[x,y+36]);P('#fff',[x-8,y-155],[x+30,y-210],[x+78,y-142],[x+45,y-152],[x+28,y-128],[x+12,y-152]);P('#eaf6ff',[x-88,y-115],[x-60,y-150],[x-34,y-122],[x-55,y-127])},
 magma(x,y){P('#4a2a28',[x-180,y],[x-60,y-160],[x+60,y-160],[x+180,y],[x,y+40]);P('#2a1517',[x+60,y-160],[x+180,y],[x,y+40]);E('#ff5a1f',x,y-160,60,18);E('#ffd24a',x,y-160,34,9);P('#ff6a1f',[x-30,y-148],[x-10,y-148],[x-24,y-80],[x-44,y-20],[x-52,y-50]);
   for(let k=0;k<6;k++){const u=(player.animTime*.18+k/6)%1;E(`rgba(60,45,55,${.55*(1-u)})`,x+u*50+sin(k)*14,y-170-u*130,18+u*34,14+u*26)}},
 city(x,y){for(const [rx,ry,d] of [[130,55,0],[75,32,-52],[38,17,-100]]){E(OUT,x,y+d+16,rx+3,ry+3);E('#8d99ab',x,y+d+14,rx,ry);E('#dfe6ef',x,y+d,rx,ry);E('#39b6e8',x,y+d,rx-12,ry-8);B('#c3ccd9',x-9,y+d-46,18,46)}
   ctx.strokeStyle='rgba(205,242,255,.85)';ctx.lineWidth=4;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(x,y-146);ctx.quadraticCurveTo(x+k*24,y-205-sin(player.animTime*5+k)*5,x+k*36,y-52);ctx.stroke()}},
 jungle(x,y){P('#6b4423',[x-52,y+20],[x-24,y-20],[x-30,y-130],[x+30,y-130],[x+24,y-20],[x+56,y+22],[x,y+8]);for(const [a,b,r,c] of [[-80,-130,68,'#1c6b37'],[80,-135,70,'#1c6b37'],[0,-185,90,'#2c8a3f'],[-35,-215,48,'#55b348'],[45,-160,45,'#3f9d42']]){E(OUT,x+a,y+b,r+3,r*.72+3);E(c,x+a,y+b,r,r*.72)}}};
function spot(i){if(spots[i.id])return spots[i.id];
  for(const d of [.55,.68,.42])for(let k=0;k<16;k++){const a=-2.3+k*TAU/16,x=i.x+cos(a)*i.r*d,y=i.y+sin(a)*i.r*d;
    if(!buildings.some(b=>x+210>b.x&&x-210<b.x+b.w&&y+60>b.y&&y-240<b.y+b.h))return spots[i.id]=[x,y]}
  return spots[i.id]=[i.x-i.r*.55,i.y-i.r*.4]}
function signature(cx,cy,w,h){for(const i of ISLANDS){const f=SITE[i.theme];if(!f||i.poly)continue;const [x,y]=spot(i);if(off(x-190,y-320,380,370,cx,cy,w,h))continue;
  ctx.save();E('rgba(5,8,25,.35)',x+30,y+14,185,42);f(x,y);ctx.restore()}}
return{roads,water,room,cave,node,vortex,dome,signature};
})();
const RPG5_ROADS=()=>roads;


/* ===================== LAYOUTS FROM REFERENCE SCREENSHOTS ===================== */
const RPG6=(()=>{
const OUT='#140d14',TAU=Math.PI*2;
const shape=(i,pts,fill,dy=0,edge=OUT)=>{ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x,i.y+y+dy));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=4;ctx.stroke()};
function starter(i){ctx.save();ctx.lineCap=ctx.lineJoin='round';
  for(const [col,lw] of [['#5f4020',84],['#a87c45',72],['#bd9255',34]]){ctx.strokeStyle=col;ctx.lineWidth=lw;
    ctx.beginPath();ctx.ellipse(i.x,i.y-40,520,430,0,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.moveTo(i.x+150,i.y+372);ctx.quadraticCurveTo(i.x+200,i.y+800,i.x+415,i.y+1330);ctx.stroke();
    for(const [a,b,c,d] of [[-500,-150,-720,10],[330,-370,470,-520],[510,-20,860,-10]]){ctx.beginPath();ctx.moveTo(i.x+a,i.y+b);ctx.lineTo(i.x+c,i.y+d);ctx.stroke()}}
  shape(i,[[560,-440],[900,-420],[870,-230],[590,-210]],'#c9a566');
  for(const [x,y] of [[-300,620],[-170,650],[600,420],[720,330],[-880,330]]){shape(i,[[x,y],[x+80,y-38],[x+175,y-6],[x+120,y+34],[x+20,y+36]],'#4d576b',18);shape(i,[[x,y],[x+80,y-38],[x+175,y-6],[x+120,y+34],[x+20,y+36]],'#74809a')}
  for(let k=0;k<9;k++){ctx.fillStyle=k%2?'#c4392f':'#f6f1e4';ctx.fillRect(i.x+600,i.y+240-k*16,12,16)}
  ctx.restore()}
function village(i){ctx.save();ctx.lineJoin='round';
  for(const c of [[[-1178,-1368],[-855,-1653],[-323,-1615],[-95,-1292],[-266,-893],[-779,-798],[-1121,-1026]],[[285,-1520],[665,-1664],[1159,-1577],[1349,-1254],[1121,-950],[551,-893],[266,-1178]]]){shape(i,c,'#6d7f58',26);shape(i,c,'#b9ab8c')}
  const paved=[[-1425,-589],[1406,-589],[1406,1140],[-19,1178],[-133,1254],[-293,2071],[-836,2071],[-885,1140],[-1235,988],[-1425,532]];
  shape(i,paved,'#bda98a');ctx.save();ctx.clip();ctx.fillStyle=getTexture('plaza','#bda98a',['#cdbb9c','#a8957a'],48);ctx.fillRect(i.x-1500,i.y-700,3000,2900);ctx.restore();
  shape(i,[[-19,1330],[1368,1330],[1368,1577],[-19,1577]],'#a99a86');
  const run=(pts,col,lw,dy)=>{ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x,i.y+y+dy));ctx.stroke()};
  for(const w of [[[-1425,532],[-1425,-589],[-255,-589]],[[171,-589],[1406,-589],[1406,1064],[-19,1140],[-19,532]]]){run(w,'rgba(10,15,35,.35)',96,44);for(let d=34;d>0;d-=8)run(w,'#6c6975',84,d);run(w,OUT,90,0);run(w,'#aaa7b0',82,0);run(w,'#c9c6cd',46,0);
    ctx.setLineDash([26,26]);run(w,'#85828e',12,-36);ctx.setLineDash([])}
  for(const x of [620,720,820]){const px=i.x+(x-525)*3.8,py=i.y+1175;ctx.fillStyle='#d3c4bb';ctx.beginPath();ctx.arc(px,py,78,Math.PI,0);ctx.fill();ctx.fillStyle='#241c33';ctx.beginPath();ctx.arc(px,py+4,58,Math.PI,0);ctx.fill()}
  ctx.fillStyle=OUT;ctx.fillRect(i.x-49,i.y-720,8,210);ctx.fillStyle='#c4392f';ctx.fillRect(i.x-41,i.y-720,74,40);
  ctx.restore()}
const _bw=buildWorld;
buildWorld=function(){const r=_bw.apply(this,arguments);
  const at=id=>ISLANDS.find(i=>i.id===id),A=at('starter_pirate'),B=at('pirate_village');
  if(!A||!B)return r;
  const near=(x,y)=>[A,B].some(i=>Math.hypot(x-i.x,y-i.y)<i.r*1.4);
  for(const list of [roads,rivers,bridges])for(let k=list.length-1;k>=0;k--){const o=list[k];if(near(o.x1??o.x,o.y1??o.y))list.splice(k,1)}
  const trees={starter_pirate:[[-1100,-200],[-1000,300],[-760,520],[-600,640],[-430,720],[-300,860],[620,880],[-940,-440],[-250,-960],[580,-850],[820,-560],[1150,150],[1080,380]],
    pirate_village:[[-1577,-1672],[-1349,-1900],[-1007,-1995],[-589,-2052],[-209,-2071],[133,-2090],[513,-2071],[893,-2033],[1273,-1938],[1577,-1634],[1691,-1216],[1653,-760],[19,-1596],[57,-1178],[-19,-798],[-1425,-1406],[-1463,-988],[-399,-741],[399,-722],[-1045,-703],[969,-741],[-1615,-190],[-1577,304],[1539,-114],[1539,570],[-1311,760],[-1653,-646]]};
  for(let k=destructibles.length-1;k>=0;k--)if(near(destructibles[k].x,destructibles[k].y)&&destructibles[k].kind==='tree')destructibles.splice(k,1);
  for(const i of [A,B])trees[i.id].forEach(([x,y],k)=>destructibles.push({id:`${i.id}_tree_${k}`,x:i.x+x,y:i.y+y,r:25,hp:60+i.lv[0]*4,maxHp:60+i.lv[0]*4,respawn:0,kind:'tree',theme:'town',hitFlash:0}));
  const dock=(i,x,y,w,h)=>bridges.push({x:i.x+x,y:i.y+y,w,h,islId:i.id,stone:false});
  dock(A,360,1290,110,440);dock(A,470,1540,340,100);
  dock(B,331,1537,370,110);dock(B,561,1577,130,380);dock(B,874,1537,380,430);
  for(const w of worldProps)if(w.islId==='pirate_village'){if(w.kind==='campfire'){w.x=B.x-95;w.y=B.y+720}if(w.kind==='bounty_board'){w.x=B.x+230;w.y=B.y+300}}
  buildings.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  return r};
return{starter,village}})();


/* ===================== JUNGLE AND DESERT FROM OVERHEAD VIEWS ===================== */
const RPG7=(()=>{
const OUT='#140d14',TAU=Math.PI*2;
const E=(x,y,rx,ry,col)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill()};
const poly=(i,pts,col)=>{ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x,i.y+y));ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()};
function path(i,pts,cols){ctx.lineCap=ctx.lineJoin='round';for(const [col,lw] of cols){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(i.x+pts[0][0],i.y+pts[0][1]);for(let k=1;k+1<pts.length;k+=2)ctx.quadraticCurveTo(i.x+pts[k][0],i.y+pts[k][1],i.x+pts[k+1][0],i.y+pts[k+1][1]);ctx.stroke()}}
function boulder(i,x,y,r){x+=i.x;y+=i.y;E(x+30,y+34,r*1.1,r*.6,'rgba(60,40,20,.3)');
  const ring=(s,dx,dy,col)=>{ctx.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8+.3;ctx[k?'lineTo':'moveTo'](x+dx+Math.cos(a)*r*s,y+dy+Math.sin(a)*r*s*.8)}ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.stroke()};
  ring(1,0,0,'#9c896b');ring(.82,-8,-r*.22,'#c8b592');ring(.46,-16,-r*.38,'#e4d5b4')}
function jungle(i){ctx.save();
  const dirt=[['#4d3a22',74],['#8d744b',60]];
  path(i,[[-560,-780],[-1060,-300],[-900,300],[-720,860],[0,880],[500,900],[640,420]],dirt);
  const pond=[[-470,-640],[-180,-700],[10,-560],[40,-300],[130,-60],[120,150],[-160,170],[-260,320],[-380,420],[-520,200],[-580,-120],[-540,-420]];
  ctx.lineJoin='round';poly(i,pond,'#175a9e');ctx.save();ctx.clip();
  for(let k=0;k<26;k++){const x=i.x-540+(k*97+player.animTime*18)%640,y=i.y-660+(k*173)%1040;ctx.fillStyle='rgba(170,225,255,.4)';ctx.fillRect(x,y,34,4)}ctx.restore();
  const hx=-228,hy=-125;
  for(const [x,y] of [[-455,-590],[255,-190],[-410,430]]){path(i,[[hx,hy],[(hx+x)/2,(hy+y)/2],[x,y]],[['rgba(0,10,30,.45)',56],[OUT,44],['#8a6236',36],['#b58a50',14]])}
  E(i.x+hx,i.y+hy,74,60,OUT);E(i.x+hx,i.y+hy-6,66,52,'#b58a50');E(i.x+hx,i.y+hy-6,28,22,'#6b4a28');
  /* stone ruins east of the pond */
  poly(i,[[240,-470],[640,-480],[760,-260],[720,160],[300,180],[250,-80]],'#3f4658');
  for(let x=270;x<690;x+=74)for(let y=-440;y<130;y+=74){ctx.fillStyle=(x+y)%148?'#5b6478':'#4e566a';ctx.fillRect(i.x+x,i.y+y,68,68)}
  for(const [x,y] of [[270,-450],[640,-440],[690,100],[320,120]]){ctx.fillStyle=OUT;ctx.fillRect(i.x+x-4,i.y+y-84,48,112);ctx.fillStyle='#8c94a6';ctx.fillRect(i.x+x,i.y+y-80,40,104);ctx.fillStyle='#4f8a3c';ctx.fillRect(i.x+x,i.y+y-80,40,18)}
  /* channel crossing between the two eastern islands */
  path(i,[[1560,-640],[1975,-1040],[2390,-1440]],[['#1b6fb8',90],['rgba(190,235,255,.5)',10]]);
  path(i,[[1830,-1200],[1975,-1040],[2130,-880]],[[OUT,86],['#8a6236',74],['#b58a50',30]]);
  for(const [x,y] of [[-1650,-20],[-1500,1100],[300,-1750],[1050,-760],[1500,300],[1750,620],[2900,-300],[2420,-2050]]){poly(i,[[x-60,y],[x-20,y-55],[x+55,y-30],[x+45,y+35],[x-30,y+40]],'#46506a')}
  ctx.restore()}
function desert(i){ctx.save();
  const road=[['#8f7d62',92],['#a9987d',74]];
  path(i,[[-1480,40],[-1150,600],[-620,730],[-150,720],[300,620],[480,420],[440,180]],road);path(i,[[300,620],[220,880],[250,1300]],road);
  const oct=[];for(let k=0;k<8;k++){const a=k*TAU/8+.4;oct.push([680+Math.cos(a)*420,-220+Math.sin(a)*380])}poly(i,oct,'#a2917a');
  E(i.x-490,i.y-1180,236,190,OUT);E(i.x-490,i.y-1190,225,178,'#8f8b86');E(i.x-490,i.y-1195,150,112,'#bdb8ad');
  for(const [x,y] of [[-560,-1270],[-400,-1230],[-600,-1150],[-450,-1110]]){const g=28+Math.sin(player.animTime*3+x)*5;E(i.x+x,i.y+y,g+14,g+8,'rgba(80,230,255,.3)');E(i.x+x,i.y+y,g,g*.8,'#6ff0ff');E(i.x+x-8,i.y+y-7,8,6,'#fff')}
  /* the great pyramid */
  poly(i,[[-1380,-520],[-950,-80],[-420,-640],[-880,-960]],'rgba(70,45,15,.28)');
  const top=[-990,-800];
  poly(i,[[-1460,-570],top,[-1000,-100]],'#f4c63d');poly(i,[top,[-1000,-100],[-520,-620]],'#c9921c');poly(i,[[-1460,-570],top,[-960,-1060]],'#e6b52e');poly(i,[[-960,-1060],top,[-520,-620]],'#a87612');
  /* arched stone bridge to the west outpost */
  path(i,[[-1850,150],[-1665,60],[-1470,40]],[['rgba(10,30,60,.4)',190],[OUT,164],['#8f939c',150],['#c3c7ce',96]]);
  for(const [x,y,r] of [[-1030,-1330,170],[-160,-1060,100],[350,-1140,160],[900,-1000,170],[1410,160,190],[-1630,-330,130],[950,1060,170],[-220,1060,180],[-1060,950,140],[-680,140,90],[-410,-380,75],[-2480,-390,150],[-3000,100,140]])boulder(i,x,y,r);
  ctx.restore()}
const _bw=buildWorld;
buildWorld=function(){const r=_bw.apply(this,arguments);
  const J=ISLANDS.find(i=>i.id==='jungle'),D=ISLANDS.find(i=>i.id==='desert');
  if(!J||!D)return r;
  const near=(x,y)=>[J,D].some(i=>Math.hypot(x-i.x,y-i.y)<i.r*2.3);
  for(const list of [roads,rivers,bridges])for(let k=list.length-1;k>=0;k--){const o=list[k];if(near(o.x1??o.x,o.y1??o.y))list.splice(k,1)}
  for(let k=destructibles.length-1;k>=0;k--)if(near(destructibles[k].x,destructibles[k].y)&&destructibles[k].kind==='tree')destructibles.splice(k,1);
  const tree=(i,x,y,theme,k)=>destructibles.push({id:`${i.id}_tree_${k}`,x:i.x+x,y:i.y+y,r:25,hp:60+i.lv[0]*4,maxHp:60+i.lv[0]*4,respawn:0,kind:'tree',theme,hitFlash:0});
  for(let k=0;k<44;k++){const a=k*2.39996,d=(k%2?.8:.68)+(k%5)*.02,x=Math.cos(a)*d*J.r,y=Math.sin(a)*d*J.r;
    if(x>-60&&x<420&&y>600||x>200&&x<800&&y>-520&&y<220||npcs.some(n=>Math.hypot(n.x-J.x-x,n.y-J.y-y)<110))continue;tree(J,x,y,'jungle',k)}
  [[1450,-1500],[1800,-1600],[1500,-1200],[2300,-480],[2550,-800],[2100,-520]].forEach(([x,y],k)=>tree(J,x,y,'jungle',60+k));
  [[-1360,-1030],[-640,-1500],[-30,-1330],[1170,-1060],[630,-920],[-340,-820],[-170,-460],[1250,-460],[1630,-240],[1090,110],[190,50],[-480,170],[-1110,0],[240,680],[920,710],[1440,1010],[-140,1360],[710,1360],[-2740,-380],[-1960,500],[-2640,800]].forEach(([x,y],k)=>tree(D,x,y,'desert',k));
  const dock=(i,x,y,w,h)=>bridges.push({x:i.x+x,y:i.y+y,w,h,islId:i.id,stone:false});
  dock(J,-60,1360,90,330);dock(J,180,1360,90,330);dock(J,-60,1480,330,80);
  dock(D,160,1250,100,390);dock(D,160,1560,440,90);dock(D,510,1300,90,430);
  bridges.push({x:D.x-1880,y:D.y-30,w:450,h:170,islId:'desert',stone:true});
  for(const w of worldProps)if(w.islId==='jungle'&&w.kind==='campfire'){w.x=J.x+120;w.y=J.y+420}
  buildings.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  return r};
return{jungle,desert}})();


/* ===================== SKYLANDS, FROZEN VILLAGE, COLOSSEUM ===================== */
const RPG8=(()=>{
const OUT='#140d14',TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
const E=(x,y,rx,ry,col,edge)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill();if(edge){ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()}};
const R=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
const B=(col,x,y,w,h)=>{R(OUT,x-3,y-3,w+6,h+6);R(col,x,y,w,h)};
const poly=(pts,col)=>{ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()};
const arch=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y-h+w/2,w/2,Math.PI,0);ctx.lineTo(x+w/2,y);ctx.lineTo(x-w/2,y);ctx.fill()};
function clouds(x,y,r){const n=Math.round(r/42),t=player.animTime;
  for(const [dy,s,col] of [[46,1.1,'#a9cbe8'],[16,1,'#e6f3fd'],[-4,.72,'#fff']])for(let k=0;k<n;k++){const a=k*TAU/n,q=r*1.02,c=70+(k%3)*18;E(x+cos(a)*q,y+sin(a)*q+dy+sin(t+k)*4,c*s,c*.72*s,col)}}
function sky(i){ctx.save();const S=i.subIslands.map(s=>[i.x+s.ox,i.y+s.oy,s.r]);
  for(const [x,y,r] of [[i.x,i.y,i.r],...S])clouds(x,y,r);
  const [grove,temple,palace]=S;
  for(const [x,y,r] of [[i.x,i.y,i.r*.72],[grove[0],grove[1],grove[2]*.68]]){E(x,y+22,r,r*.78,'#2c6b52',1);E(x,y,r,r*.74,'#4f9c68')}
  for(const [dx,dy] of [[-200,-80],[150,60],[-60,190],[210,-170]])E(grove[0]+dx,grove[1]+dy,64,48,'#2f7a55',1);
  /* domed white temple */
  let [x,y]=temple;B('#cfdbea',x-230,y-60,460,150);for(let k=-200;k<=190;k+=56){B('#fff',x+k,y-60,22,140)}
  poly([[x-260,y-60],[x,y-170],[x+260,y-60]],'#eef4fb');ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y-140,100,Math.PI,0);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(x,y-20,330,290,0,Math.PI,0);ctx.stroke();
  /* arched sky palace */
  [x,y]=palace;B('#e8eef6',x-270,y-170,540,200);for(let k=-195;k<=195;k+=130){arch(x+k,y+20,86,140,OUT);arch(x+k,y+20,70,130,'#3b6ea8')}
  poly([[x-300,y-170],[x-220,y-250],[x+220,y-250],[x+300,y-170]],'#24508c');poly([[x-90,y-250],[x,y-340],[x+90,y-250]],'#2f8f6b');
  /* waterfall spilling off the main island */
  const wx=i.x+i.r*.62,wy=i.y+i.r*.55,g=ctx.createLinearGradient(0,wy,0,wy+620);g.addColorStop(0,'rgba(190,240,255,.95)');g.addColorStop(1,'rgba(120,210,255,0)');R(g,wx-45,wy,90,620);
  for(let k=0;k<10;k++)R('rgba(255,255,255,.7)',wx-36+(k*29)%70,wy+(player.animTime*260+k*83)%520,7,38);
  ctx.restore()}
function frozen(i){ctx.save();const X=i.x,Y=i.y;
  for(let k=0;k<22;k++){const a=k*TAU/22,q=i.r*(1.2+(k%3)*.07),x=X+cos(a)*q,y=Y+sin(a)*q+sin(player.animTime+k)*5;if(Math.abs(x-X)<260&&y>Y)continue;
    poly([[x-90,y],[x-20,y-50],[x+80,y-20],[x+55,y+40],[x-50,y+45]],'#a8dcf2')}
  const shelf=(cx,cy,rx,ry,h,top,face)=>{const p=[];for(let k=0;k<11;k++){const a=k*TAU/11,q=1+((k*7)%3-1)*.05;p.push([X+cx+cos(a)*rx*q,Y+cy+sin(a)*ry*q])}
    for(let d=h;d>0;d-=h/3)poly(p.map(([x,y])=>[x,y+d]),d>h/2?face:'#7c8496');poly(p,top)};
  shelf(0,420,1250,560,60,'#e4edf6','#8a5a38');
  shelf(-60,-420,1500,880,190,'#cdd8e4','#4d5566');
  shelf(0,-740,1180,640,150,'#eef5fc','#8a4a2a');
  E(X-450,Y-880,330,180,'#6fc3e6',1);E(X-480,Y-900,200,90,'#a9e4f7');
  for(const [x,y] of [[-90,-190],[-90,180]]){for(let k=0;k<9;k++)B(k%2?'#b7c0ce':'#d3dae6',X+x,Y+y+k*26,180,18)}
  ctx.restore()}
function colosseum(i){ctx.save();const X=i.x,Y=i.y,cy=Y-780;
  for(const [col,lw] of [['#8f866f',330],['#d8d0bc',300]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(X,Y-500);ctx.lineTo(X,Y+1780);ctx.stroke()}
  for(const [d,col] of [[80,'#8d8778'],[40,'#b3ac9a'],[0,'#d9d3c3']])E(X,cy+d+40,990,440,col,1);
  const rx=820,ry=300,H=380;
  E(X,cy-H,rx,ry,'#cfc7b2',1);E(X,cy-H,rx-90,ry-55,'#8c8473',1);E(X,cy-H+60,rx-170,ry-120,'#c9a86a',1);
  ctx.beginPath();ctx.ellipse(X,cy-H,rx,ry,0,0,Math.PI);ctx.lineTo(X-rx,cy);ctx.ellipse(X,cy,rx,ry,0,Math.PI,0,true);ctx.closePath();
  const g=ctx.createLinearGradient(X-rx,0,X+rx,0);g.addColorStop(0,'#c8c0ac');g.addColorStop(.35,'#f2ecdc');g.addColorStop(1,'#8f8775');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke();
  for(let row=0;row<3;row++)for(let k=1;k<20;k++){const a=k*Math.PI/20,s=.35+.65*sin(a),x=X+cos(a)*rx,y=cy+sin(a)*ry-row*122-14;arch(x,y,70*s,92,'#6b6355');arch(x,y,48*s,80,'#2b2436')}
  for(const d of [128,250,H]){ctx.strokeStyle='#a49b86';ctx.lineWidth=14;ctx.beginPath();ctx.ellipse(X,cy-d,rx,ry,0,0,Math.PI);ctx.stroke()}
  for(const [k,col] of [[4,'#b8323c'],[6,'#7b3fb0'],[14,'#2f63c0'],[16,'#b8323c']]){const a=k*Math.PI/20;B(col,X+cos(a)*rx-24,cy+sin(a)*ry-300,48,170)}
  arch(X,cy+ry,170,190,OUT);arch(X,cy+ry,140,170,'#3a3046');
  for(let y=-220;y<=700;y+=230)for(const sx of [-210,170]){E(X+sx+34,Y+y+8,52,15,'rgba(10,20,40,.3)');B('#e9e3d3',X+sx,Y+y-190,40,196);R('#b5ad98',X+sx+26,Y+y-190,14,196);B('#cfc7b2',X+sx-12,Y+y-208,64,20);B('#3f8fd0',X+sx+4,Y+y-160,32,60)}
  for(const [x,y,r] of [[-2150,200,110],[2200,300,90],[1450,1250,150],[-420,2050,100],[-2000,-350,70]])poly([[X+x-r,Y+y],[X+x-r*.3,Y+y-r*.6],[X+x+r,Y+y-r*.2],[X+x+r*.6,Y+y+r*.5]],'#cbc3ae');
  ctx.restore()}
const _bw=buildWorld;
buildWorld=function(){const r=_bw.apply(this,arguments);
  const F=ISLANDS.find(i=>i.id==='frozen'),C=ISLANDS.find(i=>i.id==='colosseum');
  if(!F||!C)return r;
  const near=(x,y)=>[F,C].some(i=>Math.hypot(x-i.x,y-i.y)<i.r*1.4);
  for(const list of [roads,rivers,bridges])for(let k=list.length-1;k>=0;k--){const o=list[k];if(near(o.x1??o.x,o.y1??o.y))list.splice(k,1)}
  for(let k=destructibles.length-1;k>=0;k--)if(near(destructibles[k].x,destructibles[k].y)&&destructibles[k].kind==='tree')destructibles.splice(k,1);
  const plant=(i,list,theme)=>list.forEach(([x,y],k)=>destructibles.push({id:`${i.id}_tree_${k}`,x:i.x+x,y:i.y+y,r:25,hp:60+i.lv[0]*4,maxHp:60+i.lv[0]*4,respawn:0,kind:'tree',theme,hitFlash:0}));
  plant(F,[[-900,-980],[-120,-1300],[80,-1280],[180,-880],[820,-1150],[-780,-520],[900,250],[1080,120],[1300,-100],[-250,620],[620,640],[-900,500]],'snow');
  plant(C,[[-1500,0],[-1200,250],[-950,60],[-1100,600],[-720,820],[-420,640],[520,760],[900,560],[1250,320],[1650,100],[1000,100],[-1300,-500],[1250,-480]],'jungle');
  const dock=(i,x,y,w,h)=>bridges.push({x:i.x+x,y:i.y+y,w,h,islId:i.id,stone:i===C});
  dock(F,-55,1580,110,380);dock(F,-210,1860,420,100);
  dock(C,-110,1750,220,330);dock(C,-300,1840,600,100);
  buildings.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  return r};
return{sky,frozen,colosseum}})();


/* ===================== MARINE FORTRESS AND MAGMA VILLAGE ===================== */
const RPG9=(()=>{
const OUT='#140d14',TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
const E=(x,y,rx,ry,col,edge)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill();if(edge){ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()}};
const B=(col,x,y,w,h)=>{ctx.fillStyle=OUT;ctx.fillRect(x-3,y-3,w+6,h+6);ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
function line(i,pts,cols){ctx.lineCap=ctx.lineJoin='round';for(const [col,lw,dy=0] of cols){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x,i.y+y+dy));ctx.stroke()}}
function marine(i){ctx.save();
  /* stone platform */
  ctx.beginPath();i.poly.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x*i.r*.97,i.y+y*i.r*.97));ctx.closePath();ctx.fillStyle=getTexture('marine','#b8c4d6',['#cbd6e6','#9daac0'],48);ctx.fill();
  /* curved north rampart */
  const wall=[];for(let k=0;k<=16;k++){const u=k/16*2-1;wall.push([u*1265,-1012-(1-u*u)*620])}
  line(i,wall,[['rgba(5,20,45,.35)',170,70],['#4a5a7a',150,50],['#5d6e90',150,25],[OUT,158],['#8d9cb8',148],['#c3cee0',70]]);
  for(let k=1;k<16;k++){const [x,y]=wall[k];B('#e3eaf5',i.x+x-24,i.y+y-110,48,76);B('#2451a8',i.x+x-24,i.y+y-122,48,18);if(k%4===2)B('#1d4ed8',i.x+x-30,i.y+y-30,60,100)}
  /* domed headquarters */
  const x=i.x,y=i.y-560;E(x+40,y+60,600,250,'rgba(5,20,45,.35)');
  for(const [rx,h,top] of [[540,110,'#8fa0bf'],[440,190,'#c9d4e6']]){const base=rx===540?y:y-110;
    const g=ctx.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,'#9fb0cc');g.addColorStop(.35,'#eef3fb');g.addColorStop(1,'#5d6f93');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,base,rx,rx*.36,0,0,Math.PI);ctx.lineTo(x-rx,base-h);ctx.lineTo(x+rx,base-h);ctx.closePath();ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke();
    E(x,base-h,rx,rx*.36,top,1);for(let k=1;k<9;k++){const a=k*Math.PI/9;B('#2a3a60',x+cos(a)*rx-14,base+sin(a)*rx*.36-h+28,28,54)}}
  ctx.fillStyle='#eef2f8';ctx.beginPath();ctx.ellipse(x,y-300,330,270,0,Math.PI,0);ctx.ellipse(x,y-300,330,110,0,0,Math.PI);ctx.fill();ctx.stroke();
  E(x-90,y-460,90,48,'#fff');B('#2451a8',x-12,y-640,24,80);
  for(const dx of [-260,0,260]){E(x+dx,y+175,46,30,'#2b3350',1);B('#1c2238',x+dx-12,y+175,24,66)}
  ctx.restore()}
function magma(i){ctx.save();
  const road=[[516,-666],[946,-473],[955,-129],[710,236],[568,602],[494,1096]],branch=[[602,494],[194,624],[-258,731]];
  line(i,road,[['#4a3c40',150],['#9a8f92',124]]);line(i,branch,[['#4a3c40',150],['#9a8f92',124]]);
  line(i,[[258,-387],[860,-301],[1677,-292]],[['#2a1214',110],['#e8521c',74],['#ffd04a',22]]);
  /* volcano with its crater and smoke */
  const x=i.x-817,y=i.y-560;E(x+90,y+90,1000,420,'rgba(20,5,10,.35)');
  const cone=(w,h,base,top,col)=>{ctx.beginPath();ctx.moveTo(x-w,y+base);ctx.quadraticCurveTo(x-w*.45,y-h*.35,x-w*.28,y-top);ctx.lineTo(x+w*.28,y-top);ctx.quadraticCurveTo(x+w*.45,y-h*.35,x+w,y+base);ctx.quadraticCurveTo(x,y+base+w*.3,x-w,y+base);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke()};
  cone(950,620,80,620,'#4a3440');cone(620,560,10,620,'#5c414a');
  E(x,y-620,266,95,'#2a161c',1);E(x,y-620,200,66,'#ff6a1f');E(x,y-625,110,34,'#ffd24a');
  ctx.strokeStyle='#ff6a1f';ctx.lineWidth=46;ctx.beginPath();ctx.moveTo(x+60,y-570);ctx.bezierCurveTo(x+240,y-340,x+120,y-160,x+420,y+150);ctx.stroke();ctx.strokeStyle='#ffd04a';ctx.lineWidth=14;ctx.stroke();
  for(let k=0;k<9;k++){const u=(player.animTime*.07+k/9)%1;E(x+u*380+sin(k*2)*60,y-660-u*620,90+u*190,70+u*140,`rgba(52,40,58,${.8*(1-u)})`)}
  ctx.restore()}
const _bw=buildWorld;
buildWorld=function(){const r=_bw.apply(this,arguments);
  const A=ISLANDS.find(i=>i.id==='marine_fortress'),V=ISLANDS.find(i=>i.id==='magma');
  if(!A||!V)return r;
  const near=(x,y)=>[A,V].some(i=>Math.hypot(x-i.x,y-i.y)<i.r*1.6);
  for(const list of [roads,rivers,bridges])for(let k=list.length-1;k>=0;k--){const o=list[k];if(near(o.x1??o.x,o.y1??o.y))list.splice(k,1)}
  for(let k=destructibles.length-1;k>=0;k--)if(near(destructibles[k].x,destructibles[k].y)&&destructibles[k].kind==='tree')destructibles.splice(k,1);
  A.subIslands.forEach((s,n)=>{for(const [k,[dx,dy]] of [[-300,-60],[-220,230],[260,200],[290,-90]].entries())destructibles.push({id:`mf_tree_${n}_${k}`,x:A.x+s.ox+dx,y:A.y+s.oy+dy,r:25,hp:540,maxHp:540,respawn:0,kind:'tree',theme:'jungle',hitFlash:0})});
  /* walkways from the platform out to each tower island */
  const span=(x,y,w,h)=>bridges.push({x:A.x+x,y:A.y+y,w,h,islId:A.id,stone:true});
  for(const s of A.subIslands){const sx=Math.sign(s.ox),turnY=s.oy<0?-760:240;
    span(Math.min(sx*480,s.ox),turnY,Math.abs(s.ox-sx*480)+60,130);
    span(s.ox-65,Math.min(turnY,s.oy),130,Math.abs(s.oy-turnY)+130)}
  const dock=(i,x,y,w,h)=>bridges.push({x:i.x+x,y:i.y+y,w,h,islId:i.id,stone:false});
  dock(A,-170,1300,90,350);dock(A,60,1300,90,350);
  dock(V,1505,236,520,120);
  buildings.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  return r};
return{marine,magma}})();


/* ===================== MIDDLE TOWN, PRISON, UNDERWATER CITY ===================== */
const RPG10=(()=>{
const OUT='#140d14',TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
const E=(x,y,rx,ry,col,edge)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill();if(edge){ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()}};
const B=(col,x,y,w,h)=>{ctx.fillStyle=OUT;ctx.fillRect(x-3,y-3,w+6,h+6);ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
const path=(i,pts,close)=>{ctx.beginPath();pts.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](i.x+x,i.y+y));if(close)ctx.closePath()};
const fill=(i,pts,col)=>{path(i,pts,1);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke()};
const stroke=(i,pts,cols,close)=>{ctx.lineJoin=ctx.lineCap='round';for(const [col,lw,dy=0] of cols){ctx.save();ctx.translate(0,dy);path(i,pts,close);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke();ctx.restore()}};
function town(i){ctx.save();
  for(const g of [[[-924,-990],[858,-990],[858,-792],[-924,-792]],[[-1056,682],[946,682],[946,902],[-1056,902]],[[-1219,-572],[-1012,-572],[-1012,-167]],[[-1034,185],[-1034,550],[-1263,550]],[[955,-572],[1144,-572],[955,-167]],[[955,185],[1175,550],[955,550]]]){fill(i,g,'#d5dbe6');const cx=g.reduce((a,q)=>a+q[0],0)/g.length,cy=g.reduce((a,q)=>a+q[1],0)/g.length;fill(i,g.map(([x,y])=>[cx+(x-cx)*.93,cy+(y-cy)*.86]),'#2f7a4c')}
  stroke(i,[[-924,-211],[-717,-418],[-66,-418],[22,-466],[559,-466],[612,-374],[612,343],[-66,343],[-163,242],[-717,242],[-924,22]],[['#e1e6ef',112],['#6f7b94',92]],1);stroke(i,[[-1408,-88],[-924,-88]],[['#e1e6ef',112],['#6f7b94',92]]);
  fill(i,[[-761,-242],[-660,-317],[-75,-317],[-75,141],[-660,141],[-761,44]],'#7d7a80');
  const [x,y]=[i.x+-405,i.y+-88];for(const [r,d,col] of [[130,14,'#8d99ab'],[130,0,'#dfe6ef'],[100,0,'#39b6e8'],[48,-40,'#dfe6ef'],[34,-40,'#7fd8f5']])E(x,y+d,r,r*.7,col,1);
  ctx.strokeStyle='rgba(215,245,255,.9)';ctx.lineWidth=5;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(x,y-70);ctx.quadraticCurveTo(x+k*30,y-140-sin(player.animTime*5+k)*6,x+k*52,y-5);ctx.stroke()}
  ctx.restore()}
function prison(i){ctx.save();const X=i.x,Y=i.y;
  for(const [dx,dy] of [[-620,260],[620,260],[-700,-250],[700,-250]])E(X+dx,Y+dy,300,220,'#2f6b55',1);
  const ring=(rx,ry,cy)=>{for(const [col,lw,d] of [['rgba(5,15,40,.35)',150,70],['#4a5674',130,44],['#5d6a8a',130,22],[OUT,138,0],['#8d9ab8',130,0],['#bcc7dd',60,0]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(X,Y+cy+d,rx,ry,0,0,TAU);ctx.stroke()}};
  ring(1030,960,-60);
  for(const [x,y,w,h] of [[-960,-390,520,50],[440,-390,520,50],[-25,-100,50,960]])B('#6d7893',X+x,Y+y,w,h);
  for(const [rx,h,base] of [[560,150,-420],[410,260,-570]]){const cy=Y+base,g=ctx.createLinearGradient(X-rx,0,X+rx,0);g.addColorStop(0,'#8795b3');g.addColorStop(.35,'#d5ddee');g.addColorStop(1,'#47557a');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(X,cy,rx,rx*.42,0,0,Math.PI);ctx.lineTo(X-rx,cy-h);ctx.lineTo(X+rx,cy-h);ctx.closePath();ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke();E(X,cy-h,rx,rx*.42,'#9aa7c4',1);
    for(let k=1;k<12;k++){const a=k*Math.PI/12;B('#1b2238',X+cos(a)*rx-11,cy+sin(a)*rx*.42-h+36,22,50)}}
  E(X,Y-830,300,125,'#6a789a',1);
  const t=player.animTime*.4;ctx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const a=t+k*TAU/3;ctx.fillStyle='rgba(190,235,255,.10)';ctx.beginPath();ctx.moveTo(X,Y-840);ctx.lineTo(X+cos(a-.09)*1700,Y-840+sin(a-.09)*1100);ctx.lineTo(X+cos(a+.09)*1700,Y-840+sin(a+.09)*1100);ctx.fill()}
  ctx.restore()}
function sea(i){ctx.save();const X=i.x,Y=i.y,t=player.animTime;
  for(const c of [[[-1190,450],[-1075,50],[-550,-300]],[[1450,200],[1250,-100],[800,-350]]]){stroke(i,c,[['#2a4f86',130],['#2f8fe0',100],['rgba(200,240,255,.6)',14]])}
  for(const r of [[[-1100,0],[-500,100],[0,-25],[600,125],[1150,0]],[[0,-450],[0,-25],[-100,600]]])stroke(i,r,[['#6b5a78',84],['#b7a6b4',66]]);
  /* Ryugu palace */
  const px=X,py=Y-760;E(px,py+90,620,170,'#8a2f4e',1);
  B('#d9e6ee',px-330,py-170,660,250);for(let k=-290;k<=250;k+=108)B('#2b3f6e',px+k,py-100,40,120);
  const roof=(x,y,r)=>{ctx.fillStyle='#b2354a';ctx.beginPath();ctx.ellipse(x,y,r,r*.8,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke();B('#f5c451',x-7,y-r*.8-46,14,48)};
  roof(px,py-170,250);for(const [dx,dy] of [[-420,-60],[430,-90],[-60,-520]]){if(dy>-200){B('#cfdfe8',px+dx-75,py+dy,150,170)}roof(px+dx,py+dy,105)}
  E(px,py+80,70,100,'#1b1030',1);
  for(const [x,y,r] of [[-1425,-200,130],[-775,700,140],[450,1100,170],[700,1150,120],[1750,0,100],[1050,-1175,140],[-950,-1150,100]]){E(X+x,Y+y+20,r,r*.55,'#27315f',1);for(let k=-2;k<=2;k++){ctx.strokeStyle=['#ff6b9d','#b06bff','#ff9d4d'][(k+5)%3];ctx.lineWidth=16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X+x+k*18,Y+y+10);ctx.quadraticCurveTo(X+x+k*34,Y+y-30,X+x+k*30+sin(t*2+k+x)*10,Y+y-60-(2-Math.abs(k))*22);ctx.stroke()}}
  ctx.globalCompositeOperation='lighter';for(let k=0;k<26;k++){const u=(t*.09+k*.137)%1,x=X-1400+(k*431)%2800,y=Y+900-u*1900;E(x,y,10+k%4*6,10+k%4*6,`rgba(150,225,255,${.35*(1-u)})`)}
  for(let k=0;k<7;k++){ctx.fillStyle='rgba(90,190,255,.06)';const x=X-1500+k*480+sin(t*.5+k)*60;ctx.beginPath();ctx.moveTo(x,Y-1700);ctx.lineTo(x+130,Y-1700);ctx.lineTo(x+430,Y+1400);ctx.lineTo(x+180,Y+1400);ctx.fill()}
  ctx.restore()}
const _bw=buildWorld;
buildWorld=function(){const r=_bw.apply(this,arguments);
  const at=id=>ISLANDS.find(i=>i.id===id),A=at('middle_town'),C=at('prison'),D=at('underwater');
  if(!A||!C||!D)return r;
  const near=(x,y,list)=>list.some(i=>Math.hypot(x-i.x,y-i.y)<i.r*1.35);
  for(const list of [roads,rivers,bridges])for(let k=list.length-1;k>=0;k--){const o=list[k];if(near(o.x1??o.x,o.y1??o.y,list===bridges?[A,C]:[A,C,D]))list.splice(k,1)}
  for(let k=destructibles.length-1;k>=0;k--)if(near(destructibles[k].x,destructibles[k].y,[A,C,D])&&destructibles[k].kind==='tree')destructibles.splice(k,1);
  [[-792,-902],[-550,-889],[-110,-902],[308,-889],[638,-915],[-858,836],[-462,792],[-22,801],[440,836],[792,814],[-1175,-506],[1034,-506],[-1175,475],[1034,475],[-1087,-713],[1100,-704]].forEach(([x,y],k)=>destructibles.push({id:`mt_tree_${k}`,x:A.x+x,y:A.y+y,r:25,hp:100,maxHp:100,respawn:0,kind:'tree',theme:'town',hitFlash:0}));
  for(const [x,y,w,h] of [[-1650,-418,230,80],[-1650,-141,230,100],[-1650,185,230,80],[1364,-418,230,80],[1364,-141,230,100],[1364,185,230,80]])bridges.push({x:A.x+x,y:A.y+y,w,h,islId:A.id,stone:true});
  bridges.push({x:C.x-130,y:C.y+1750,w:260,h:260,islId:C.id,stone:true});
  buildings.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  return r};
return{town,prison,sea}})();

/* ===================== GUNS, FACTIONS & WEATHER ===================== */
{
player.toolCds.gun = { sk0: 0, sk1: 0, sk2: 0, sk3: 0, sk4: 0 };

const _gds = getDerivedStats;
getDerivedStats = function () {
  const d = _gds.apply(this, arguments);
  d.gunDmg = 0;
  const k = state && state.equippedGun, g = k && GUNS[k];
  if (g) {
    const m = (state.gunMastery && state.gunMastery[k] && state.gunMastery[k].lv) || 1;
    const acc = state.equippedAccessory ? ACCESSORIES[state.equippedAccessory] : null;
    const rp = RACES[state.race].passive(state.level);
    d.gunDmg = (g.dmg + ((state.stats.gun || 1) - 1) * 0.85 + (m - 1) * 0.18) * rp.dmgMult * (1 + (acc ? acc.dmgPct / 100 : 0)) * (1 + Math.min(0.15, (state.bounty || 0) / 2500000 * 0.15));
  }
  return d;
};

const _gti = getActiveToolInfo;
getActiveToolInfo = function () {
  if (state.activeMode === 'gun' && state.equippedGun && GUNS[state.equippedGun] && !player.transformForm) {
    const k = state.equippedGun, def = GUNS[k];
    if (!state.gunMastery[k]) state.gunMastery[k] = { lv: 1, xp: 0 };
    return { mode: 'gun', src: 'gun', key: k, def, skills: def.skills, m: state.gunMastery[k], power: getDerivedStats().gunDmg };
  }
  if (state.activeMode === 'gun') state.activeMode = 'style';
  return _gti.apply(this, arguments);
};

const _sam = selectActiveMode;
selectActiveMode = function (mode) {
  if (mode === 'gun' && !state.equippedGun) { UIManager.toast('No Gun equipped! Buy one from a Gunsmith.'); return; }
  return _sam.apply(this, arguments);
};

const _amx = awardMasteryXp;
awardMasteryXp = function (st, tk, amt) {
  if (st === 'gun') {
    const k = tk || state.equippedGun;
    if (!k || !GUNS[k] || !amt || amt <= 0) return;
    const m = state.gunMastery[k] || (state.gunMastery[k] = { lv: 1, xp: 0 });
    m.xp += amt;
    while (m.lv < 600 && m.xp >= masteryXpForLevel(m.lv)) { m.xp -= masteryXpForLevel(m.lv); m.lv++; UIManager.toast(`${GUNS[k].name} Mastery Lv.${m.lv}!`); }
    return;
  }
  return _amx.apply(this, arguments);
};

const _axb = addXpAndBeli;
addXpAndBeli = function (x, b) {
  if (state) { if (state.faction === 'marine') x = Math.round(x * 1.1); else if (state.faction === 'pirate') b = Math.round(b * 1.1); }
  return _axb.apply(this, [x, b].concat([].slice.call(arguments, 2)));
};

window.buyGun = (gk, npcId) => {
  const g = GUNS[gk];
  if (!g || state.beli < g.price || (state.ownedGuns || []).includes(gk) || (g.faction && state.faction !== g.faction)) return;
  state.beli -= g.price; state.ownedGuns = state.ownedGuns || []; state.ownedGuns.push(gk);
  state.gunMastery = state.gunMastery || {}; state.gunMastery[gk] = { lv: 1, xp: 0 };
  state.equippedGun = gk; state.activeMode = 'gun';
  AudioManager.play('chest'); UIManager.toast(`Bought & equipped ${g.name}! (Press 4)`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};

function shoot(a, g, k, dmg, off) {
  const ox = -Math.sin(a) * (off || 0), oy = Math.cos(a) * (off || 0);
  projectiles.push({ x: player.x + Math.cos(a) * 20 + ox, y: player.y + Math.sin(a) * 20 + oy, vx: Math.cos(a) * g.spd, vy: Math.sin(a) * g.spd,
    r: g.r, color: g.color, dmg, life: g.life, owner: 'player', src: 'gun', toolKey: k });
}
function fireGun() {
  if (player.flight) return;
  const k = state.equippedGun, g = GUNS[k], d = getDerivedStats(), a = Math.atan2(player.dirY, player.dirX), dmg = d.gunDmg;
  player.atkCd = g.rate; player.swingTimer = 0.12;
  AudioManager.play('punch');
  slashVFX.push({ x: player.x + Math.cos(a) * 26, y: player.y + Math.sin(a) * 26, ang: a, r: 22, color: '#fde68a', life: 0.08, maxLife: 0.08, kind: 'ring' });
  if (g.mode === 'spread') {
    for (let i = 0; i < g.pellets; i++) shoot(a + (i / (g.pellets - 1) - 0.5) * g.spread, g, k, dmg * g.pm);
  } else if (g.mode === 'burst') {
    for (let i = 0; i < g.burst; i++) setTimeout(() => { if (state && state.hp > 0 && !state.inBoat && state.activeMode === 'gun' && !document.querySelector('.modal.open')) shoot(a, g, k, dmg * g.pm); }, i * 70);
  } else if (g.mode === 'dual') {
    player._gunAlt = !player._gunAlt; shoot(a, g, k, dmg, player._gunAlt ? 9 : -9);
  } else {
    shoot(a, g, k, dmg);
  }
  const rc = g.recoil || 40; player.vx -= Math.cos(a) * rc; player.vy -= Math.sin(a) * rc;
  if (g.mode === 'heavy') player.screenShake = Math.max(player.screenShake, 3);
  if (window.OnlineManager) { OnlineManager.emitVfx(k, 'gun', true); if (OnlineManager.checkPvpHit) OnlineManager.checkPvpHit(false, k); }
}
const _pbaG = performBasicAttack;
performBasicAttack = function () {
  if (state && state.activeMode === 'gun' && state.equippedGun && GUNS[state.equippedGun]) {
    if (player.atkCd > 0 || state.inBoat || player.dashTimer > 0) return;
    fireGun(); return;
  }
  return _pbaG.apply(this, arguments);
};

/* ---- Weather ---- */
const WX = { type: 'clear', next: 45 + Math.random() * 40, left: 0, k: 0, draw: null, flash: 0, last: performance.now(), ps: [] };
for (let i = 0; i < 160; i++) WX.ps.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() });
const WX_MSG = { rain: '🌧️ Rain begins to fall.', storm: '⛈️ A storm is rolling in! Boats are slower at sea.', fog: '🌫️ Thick fog rolls over the sea.', clear: '☀️ The weather clears up.' };
function wxRegion() { const i = getCurrentIsland(); const t = i && i.theme; return t === 'snow' ? 'snow' : t === 'desert' ? 'sand' : t === 'magma' ? 'ash' : null; }
function wxStep(dt) {
  if (!state.tutorialPhase) {
    if (WX.type === 'clear') {
      WX.next -= dt;
      if (WX.next <= 0) { const r = Math.random(); WX.type = r < 0.45 ? 'rain' : r < 0.75 ? 'storm' : 'fog'; WX.left = 50 + Math.random() * 60; UIManager.toast(WX_MSG[WX.type]); }
    } else {
      WX.left -= dt;
      if (WX.left <= 0) { WX.type = 'clear'; WX.next = 70 + Math.random() * 90; UIManager.toast(WX_MSG.clear); }
    }
  } else WX.type = 'clear';
  const reg = wxRegion(), eff = reg || WX.type;
  if (eff !== 'clear') WX.draw = eff;
  WX.k += ((eff === 'clear' ? 0 : 1) - WX.k) * Math.min(1, dt * 1.2);
  window.__wxBoat = (WX.type === 'storm' && !reg) ? 0.78 : 1;
  if (WX.type === 'storm' && !reg && Math.random() < dt * 0.12) WX.flash = 1;
  WX.flash = Math.max(0, WX.flash - dt * 3);
  const t = WX.draw;
  for (const p of WX.ps) {
    let vx = 0, vy = 0;
    if (t === 'rain') { vx = -0.12; vy = 1.3 * p.s; } else if (t === 'storm') { vx = -0.4; vy = 1.9 * p.s; }
    else if (t === 'snow') { vx = Math.sin(p.y * 9 + p.s * 5) * 0.05; vy = 0.1 + 0.08 * p.s; }
    else if (t === 'sand') { vx = 1.6 * p.s; vy = 0.05; } else if (t === 'ash') { vx = 0.04; vy = 0.1 * p.s; }
    p.x += vx * dt; p.y += vy * dt;
    if (p.x > 1) p.x -= 1; if (p.x < 0) p.x += 1; if (p.y > 1) p.y -= 1;
  }
}
function wxPaint() {
  const k = WX.k, t = WX.draw; if (k < 0.02 || !t) return;
  const w = canvas.width, h = canvas.height, c = ctx;
  const n = (state.settings && state.settings.particles === false) ? 60 : WX.ps.length;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (t === 'fog') {
    c.fillStyle = `rgba(200,215,230,${0.3 * k})`; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.18, w / 2, h / 2, h * 0.75);
    g.addColorStop(0, 'rgba(210,225,240,0)'); g.addColorStop(1, `rgba(210,225,240,${0.45 * k})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
  } else if (t === 'rain' || t === 'storm') {
    const st = t === 'storm';
    if (st) { c.fillStyle = `rgba(10,18,40,${0.3 * k})`; c.fillRect(0, 0, w, h); if (WX.flash > 0) { c.fillStyle = `rgba(255,255,255,${WX.flash * 0.55})`; c.fillRect(0, 0, w, h); } }
    c.strokeStyle = `rgba(190,220,255,${0.5 * k})`; c.lineWidth = 1.3; c.beginPath();
    for (let i = 0; i < n; i++) { const p = WX.ps[i], x = p.x * w, y = p.y * h; c.moveTo(x, y); c.lineTo(x - (st ? 6 : 3), y + 10 + 9 * p.s); }
    c.stroke();
  } else if (t === 'snow') {
    c.fillStyle = `rgba(255,255,255,${0.85 * k})`;
    for (let i = 0; i < n; i++) { const p = WX.ps[i], z = 2 + p.s * 1.8; c.fillRect(p.x * w, p.y * h, z, z); }
  } else if (t === 'sand') {
    c.fillStyle = `rgba(190,150,80,${0.2 * k})`; c.fillRect(0, 0, w, h);
    c.strokeStyle = `rgba(222,190,120,${0.55 * k})`; c.lineWidth = 1.2; c.beginPath();
    for (let i = 0; i < n; i++) { const p = WX.ps[i], x = p.x * w, y = p.y * h; c.moveTo(x, y); c.lineTo(x - 10 - 14 * p.s, y + 1); }
    c.stroke();
  } else if (t === 'ash') {
    c.fillStyle = `rgba(30,18,18,${0.16 * k})`; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const p = WX.ps[i]; c.fillStyle = i % 5 === 0 ? `rgba(251,146,60,${0.85 * k})` : `rgba(80,70,70,${0.7 * k})`; c.fillRect(p.x * w, p.y * h, 2 + p.s, 2 + p.s); }
  }
  c.restore();
}
function gunPaint() {
  if (state.activeMode !== 'gun' || !state.equippedGun || state.inBoat || !GUNS[state.equippedGun]) return;
  const g = GUNS[state.equippedGun], w = canvas.width, h = canvas.height;
  const camX = Math.max(0, Math.min(WORLD_W - w, player.x - w / 2)), camY = Math.max(0, Math.min(WORLD_H - h, player.y - h / 2));
  const a = Math.atan2(player.dirY, player.dirX);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(player.x - camX, player.y - player.z * 0.6 - camY - 12); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1);
  ctx.fillStyle = '#1f2937'; ctx.fillRect(8, -3, g.len, 6); ctx.fillStyle = g.color; ctx.fillRect(8, -3, g.len, 2);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(2, -2, 10, 7);
  ctx.restore();
}
window.drawFountainCity = function (isl) {
  const c = ctx, x = isl.x, y = isl.y, t = player.animTime, TAU = Math.PI * 2;
  if (Math.hypot(player.x - x, player.y - y) > 3600) return;
  const ring = (r, w, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const tiles = (r, w) => { c.setLineDash([24, 30]); ring(r, w * 0.7, 'rgba(15,23,42,0.2)'); c.setLineDash([]); };
  const water = (r, w) => {
    ring(r, w + 18, '#140d14'); ring(r, w, '#1d5fd6'); ring(r, w * 0.55, '#3b82f6');
    c.setLineDash([80, 56]); c.lineDashOffset = -t * 28; ring(r - w * 0.27, 5, 'rgba(255,255,255,0.75)');
    c.lineDashOffset = t * 22; ring(r + w * 0.25, 4, 'rgba(224,242,254,0.6)');
    c.setLineDash([]); c.lineDashOffset = 0;
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3;
    for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + Math.sin(i * 7.3) * 0.09, rr = r + Math.sin(i * 3.1) * w * 0.3; c.beginPath(); c.arc(x, y, rr, a, a + 0.05 + (i % 3) * 0.02); c.stroke(); }
  };
  const bridge = (a, r0, r1, w) => {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(2,12,27,0.35)'; c.fillRect(r0 + 6, -w / 2 + 8, r1 - r0, w);
    c.fillStyle = '#8a97ad'; c.fillRect(r0, -w / 2, r1 - r0, w);
    c.fillStyle = '#e5ebf5'; c.fillRect(r0 + 8, -w / 2 + 7, r1 - r0 - 16, w - 14);
    c.strokeStyle = '#140d14'; c.lineWidth = 3; c.strokeRect(r0, -w / 2, r1 - r0, w); c.restore();
  };
  // outer wall, outer stone ring, outer canal, middle ring, inner canal
  ring(1870, 70, '#140d14'); ring(1870, 54, '#7b4a58'); ring(1894, 8, '#c3cada');
  ring(1690, 306, '#140d14'); ring(1690, 296, '#66728f'); tiles(1690, 296);
  water(1420, 240);
  ring(1090, 426, '#140d14'); ring(1090, 416, '#6c7893'); tiles(1090, 416);
  water(780, 200);
  // core plateau with green garden ring
  c.beginPath(); c.arc(x, y, 686, 0, TAU); c.fillStyle = '#140d14'; c.fill();
  c.beginPath(); c.arc(x, y, 676, 0, TAU); c.fillStyle = '#76829d'; c.fill();
  ring(500, 236, '#143222'); ring(500, 212, '#2f6b4a');
  c.beginPath(); c.arc(x, y, 398, 0, TAU); c.fillStyle = '#140d14'; c.fill();
  c.beginPath(); c.arc(x, y, 390, 0, TAU); c.fillStyle = '#8691ac'; c.fill();
  // bridges
  for (let k = 0; k < 4; k++) bridge(k * Math.PI / 2, 670, 890, 96);
  for (let k = 0; k < 8; k++) bridge(k * Math.PI / 4, 1290, 1550, 110);
  // central tiered water tower
  c.fillStyle = 'rgba(2,12,27,0.4)'; c.beginPath(); c.ellipse(x + 28, y + 44, 350, 280, 0, 0, TAU); c.fill();
  [[330, '#8f9bb5'], [272, '#cbd5e6'], [246, '#1e40af'], [214, '#2d5fd0'], [170, '#1a3a8a'], [128, '#244bb0'], [84, '#e2e8f0'], [52, '#1e3a8a']].forEach(([r, col], i) => {
    c.beginPath(); c.arc(x, y - i * 12, r, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = '#140d14'; c.lineWidth = 4; c.stroke();
    if (i >= 2 && i <= 5) { c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y - i * 12, r - 16, t * 1.3 + i, t * 1.3 + i + Math.PI * 1.1); c.stroke(); }
  });
  // four spiral cone fountains on the diagonals, just outside the wall
  for (let k = 0; k < 4; k++) {
    const a = (45 + k * 90) * Math.PI / 180, cx = x + Math.cos(a) * 1960, cy = y + Math.sin(a) * 1960;
    c.fillStyle = 'rgba(2,12,27,0.35)'; c.beginPath(); c.ellipse(cx + 18, cy + 24, 215, 170, 0, 0, TAU); c.fill();
    [[205, '#9aa8c2'], [175, '#2b6fe0'], [138, '#4f98f0'], [96, '#8ec5ff'], [52, '#e0f2fe']].forEach(([r, col], i) => {
      c.beginPath(); c.arc(cx, cy - i * 14, r, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = '#140d14'; c.lineWidth = 4; c.stroke();
    });
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 5;
    [160, 120, 80, 40].forEach((r, j) => { c.beginPath(); c.arc(cx, cy - (j + 1) * 14, r, t * 1.5 + k + j, t * 1.5 + k + j + Math.PI * 1.2); c.stroke(); });
  }
  // dark scrap workshop on the west side
  const sx = x - 1745, sy = y + 30;
  c.fillStyle = '#140d14'; c.beginPath(); c.arc(sx, sy, 212, 0, TAU); c.fill();
  c.fillStyle = '#231a30'; c.beginPath(); c.arc(sx, sy, 200, 0, TAU); c.fill();
  const sc = ['#7c2d12', '#475569', '#a16207', '#334155', '#0f766e', '#9f1239'];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, rr = 40 + ((i * 53) % 140), px = sx + Math.cos(a) * rr - 16, py = sy + Math.sin(a) * rr - 10; c.fillStyle = sc[i % 6]; c.fillRect(px, py, 32, 20); c.strokeStyle = '#0b0710'; c.lineWidth = 2; c.strokeRect(px, py, 32, 20); }
  c.strokeStyle = '#94a3b8'; c.lineWidth = 7;
  [[sx - 60, sy - 40, 36], [sx + 70, sy + 50, 28]].forEach(([gx, gy, gr]) => {
    c.beginPath(); c.arc(gx, gy, gr, 0, TAU); c.stroke();
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + t * (gr > 30 ? 0.6 : -0.8); c.beginPath(); c.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr); c.lineTo(gx + Math.cos(a) * (gr + 10), gy + Math.sin(a) * (gr + 10)); c.stroke(); }
  });
};
const _rnd = render;
render = function () {
  _rnd.apply(this, arguments);
  if (!state) return;
  const now = performance.now(), dt = Math.min(0.1, (now - WX.last) / 1000); WX.last = now;
  try { wxStep(dt); gunPaint(); wxPaint(); } catch (e) {}
};
}

