import nipplejs from 'nipplejs';
import { initAudio, playBlip, playChime, toggleSound } from './audio.js';
import { WORLD_W, WORLD_H, getAreaName } from './state.js';
import { TRACK_POINTS } from './worldData.js';

export function createUI(state, { landmarks, onTimeCycle, onSwitchScene }) {
  const areaLabelEl = document.getElementById('area-label');
  const dlgBox = document.getElementById('dialogue-box');
  const dlgSpeaker = document.getElementById('dialogue-speaker');
  const dlgText = document.getElementById('dialogue-text');
  const dlgActions = document.getElementById('dialogue-actions');
  const dlgNext = document.getElementById('dialogue-next');
  const fadeEl = document.getElementById('fade-overlay');
  const hintEl = document.getElementById('interact-hint');
  const mapModal = document.getElementById('map-modal');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mapLegend = document.getElementById('map-legend');
  const timeBtn = document.getElementById('time-btn');
  const soundBtn = document.getElementById('sound-btn');

  let dlgLines = [];
  let dlgLineIdx = 0;
  let dlgCharIdx = 0;
  let dlgTypingTimer = null;
  let dlgActionType = null;

  function updateAreaLabel() {
    areaLabelEl.textContent = getAreaName(state.mode, state.x, state.y);
  }

  function setTimeButtonLabel(label) {
    timeBtn.textContent = label;
  }

  function openDialogue(item) {
    state.dialogueOpen = true;
    dlgLines = item.lines || ['……'];
    dlgLineIdx = 0;
    dlgActionType = item.actionType || null;
    dlgSpeaker.textContent = item.speaker || '';
    dlgActions.innerHTML = '';
    dlgBox.classList.add('open');
    playChime();
    showCurrentLine();
  }

  function showCurrentLine() {
    if (dlgTypingTimer) clearInterval(dlgTypingTimer);
    const full = dlgLines[dlgLineIdx] || '';
    dlgCharIdx = 0;
    dlgText.textContent = '';
    dlgActions.innerHTML = '';
    dlgNext.style.display = 'none';

    dlgTypingTimer = setInterval(() => {
      dlgCharIdx++;
      dlgText.textContent = full.slice(0, dlgCharIdx);
      if (dlgCharIdx % 3 === 0) playBlip();
      if (dlgCharIdx >= full.length) {
        clearInterval(dlgTypingTimer);
        dlgTypingTimer = null;
        onLineFinished();
      }
    }, 24);
  }

  function onLineFinished() {
    const isLast = dlgLineIdx >= dlgLines.length - 1;
    if (isLast && dlgActionType) {
      const yesBtn = document.createElement('button');
      yesBtn.className = 'dlg-choice-btn';
      yesBtn.textContent = dlgActionType === 'enter_kissaten' ? '▶ 中に入る' : '▶ 外へ出る';
      yesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = dlgActionType;
        closeDialogue();
        if (act === 'enter_kissaten') switchScene('interior');
        else if (act === 'exit_kissaten') switchScene('town');
      });
      const noBtn = document.createElement('button');
      noBtn.className = 'dlg-choice-btn';
      noBtn.textContent = 'やめる';
      noBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeDialogue();
      });
      dlgActions.appendChild(yesBtn);
      dlgActions.appendChild(noBtn);
      dlgNext.style.display = 'none';
    } else {
      dlgNext.textContent = isLast ? '▼ とじる' : '▼ つぎへ';
      dlgNext.style.display = 'block';
    }
  }

  function advanceDialogue() {
    if (!state.dialogueOpen) return;
    const full = dlgLines[dlgLineIdx] || '';
    if (dlgTypingTimer) {
      clearInterval(dlgTypingTimer);
      dlgTypingTimer = null;
      dlgText.textContent = full;
      onLineFinished();
      return;
    }
    if (dlgLineIdx < dlgLines.length - 1) {
      dlgLineIdx++;
      showCurrentLine();
    } else if (!dlgActionType) {
      closeDialogue();
    }
  }

  function closeDialogue() {
    if (dlgTypingTimer) clearInterval(dlgTypingTimer);
    dlgTypingTimer = null;
    state.dialogueOpen = false;
    dlgBox.classList.remove('open');
  }

  dlgBox.addEventListener('click', advanceDialogue);

  function switchScene(targetMode) {
    playChime();
    fadeEl.classList.add('active');
    setTimeout(() => {
      state.mode = targetMode;
      if (targetMode === 'interior') {
        state.x = 286;
        state.y = 690;
        state.dir = 'up';
      } else {
        state.x = 880;
        state.y = 842;
        state.dir = 'down';
      }
      if (onSwitchScene) onSwitchScene(targetMode);
      updateAreaLabel();
      setTimeout(() => fadeEl.classList.remove('active'), 120);
    }, 240);
  }

  // Circular Virtual Joystick (NippleJS)
  const joyZone = document.getElementById('joystick-zone');
  const fallbackBase = joyZone.querySelector('.joystick-base');
  if (fallbackBase) fallbackBase.style.display = 'none';

  const nipManager = nipplejs.create({
    zone: joyZone,
    mode: 'static',
    position: { left: '50%', top: '50%' },
    size: 118,
    color: '#f0d7a8',
    restOpacity: 0.95
  });

  nipManager.on('start', () => initAudio());
  nipManager.on('move', (_evt, data) => {
    if (data && data.vector) {
      const force = Math.min(1, data.force || 1);
      state.joyX = data.vector.x * force;
      state.joyY = -data.vector.y * force;
    }
  });
  nipManager.on('end', () => {
    state.joyX = 0;
    state.joyY = 0;
  });

  function triggerAction() {
    initAudio();
    if (state.dialogueOpen) {
      advanceDialogue();
      return;
    }
    if (state.nearbyInteractable) {
      openDialogue(state.nearbyInteractable);
    }
  }
  hintEl.addEventListener('click', triggerAction);

  // Zoom +/- Buttons (toggle between cozy close-up walking view & wide town panorama!)
  document.getElementById('zoom-out-btn').addEventListener('click', () => {
    initAudio();
    state.targetZoom = Math.max(0.58, state.targetZoom - 0.18);
  });
  document.getElementById('zoom-in-btn').addEventListener('click', () => {
    initAudio();
    state.targetZoom = Math.min(1.5, state.targetZoom + 0.18);
  });

  timeBtn.addEventListener('click', () => {
    initAudio();
    playChime();
    onTimeCycle();
  });

  soundBtn.addEventListener('click', () => {
    const on = toggleSound();
    soundBtn.textContent = on ? '🔊 音' : '🔇 音';
    soundBtn.classList.toggle('active', on);
  });

  // Minimap & Warp Modal
  function drawMinimap() {
    const ctx = minimapCanvas.getContext('2d');
    const W = minimapCanvas.width;
    const H = minimapCanvas.height;
    const sx = (wx) => (wx / WORLD_W) * W;
    const sy = (wy) => (wy / WORLD_H) * H;

    // Meadow background
    ctx.fillStyle = '#8ba665';
    ctx.fillRect(0, 0, W, H);

    // River
    ctx.strokeStyle = '#5b8fb2';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(sx(1500), sy(-10));
    ctx.quadraticCurveTo(sx(1960), sy(210), sx(2420), sy(295));
    ctx.stroke();

    // Railroad tracks
    ctx.strokeStyle = '#6e4e34';
    ctx.lineWidth = 4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    TRACK_POINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);

    // Cobblestone roads
    ctx.fillStyle = '#b2aaa0';
    ctx.fillRect(sx(1055), 0, sx(130), H);
    ctx.fillRect(0, sy(865), W, sy(110));
    ctx.fillRect(0, sy(415), sx(1065), sy(92));

    // Boardwalks
    ctx.fillStyle = '#9e7a56';
    ctx.fillRect(0, sy(800), sx(1052), sy(65));
    ctx.fillRect(sx(1188), sy(800), W - sx(1188), sy(65));

    // Landmarks
    landmarks.forEach((lm) => {
      const mx = sx(lm.x);
      const my = sy(lm.y - 30);
      ctx.fillStyle = '#2d2119';
      ctx.beginPath();
      ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player marker
    const px = state.mode === 'interior' ? sx(880) : sx(state.x);
    const py = state.mode === 'interior' ? sy(790) : sy(state.y);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9483b';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function populateMapLegend() {
    mapLegend.innerHTML = '';
    landmarks.forEach((lm) => {
      const btn = document.createElement('button');
      btn.className = 'warp-btn';
      btn.textContent = `${lm.icon} ${lm.name}`;
      btn.addEventListener('click', () => {
        initAudio();
        playChime();
        state.mode = 'town';
        state.x = lm.x;
        state.y = lm.y;
        state.dir = 'down';
        if (onSwitchScene) onSwitchScene('town');
        mapModal.classList.remove('open');
        updateAreaLabel();
      });
      mapLegend.appendChild(btn);
    });
  }
  populateMapLegend();

  function toggleMapModal() {
    const opening = !mapModal.classList.contains('open');
    if (opening) {
      drawMinimap();
      mapModal.classList.add('open');
    } else {
      mapModal.classList.remove('open');
    }
  }

  document.getElementById('map-btn').addEventListener('click', () => {
    initAudio();
    toggleMapModal();
  });
  document.getElementById('close-map-btn').addEventListener('click', () => {
    mapModal.classList.remove('open');
  });
  mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) mapModal.classList.remove('open');
  });

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    state.keys[k] = true;
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      triggerAction();
    } else if (k === '+' || k === '=' || k === 'e') {
      state.targetZoom = Math.min(1.5, state.targetZoom + 0.15);
    } else if (k === '-' || k === 'q') {
      state.targetZoom = Math.max(0.58, state.targetZoom - 0.15);
    } else if (k === 't') {
      onTimeCycle();
    } else if (k === 'm') {
      toggleMapModal();
    } else if (k === 'escape') {
      if (mapModal.classList.contains('open')) mapModal.classList.remove('open');
      if (state.dialogueOpen) closeDialogue();
    }
  });
  window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  function updateInteractHint() {
    if (state.nearbyInteractable && !state.dialogueOpen) {
      hintEl.textContent = state.nearbyInteractable.label;
      hintEl.classList.add('visible');
    } else {
      hintEl.classList.remove('visible');
    }
  }

  return {
    updateAreaLabel,
    setTimeButtonLabel,
    updateInteractHint,
    isMapOpen: () => mapModal.classList.contains('open')
  };
}
