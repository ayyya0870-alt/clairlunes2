import nipplejs from 'nipplejs';
import { initAudio, playBlip, playChime, toggleSound } from './audio.js';
import { getAreaName } from './state.js';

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
    areaLabelEl.textContent = getAreaName(state.mode, state.x, state.z);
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
    }, 25);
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
        state.x = -0.9;
        state.z = 5.2;
        state.facingYaw = Math.PI;
        state.targetFacingYaw = Math.PI;
        state.camYaw = 0;
        state.targetCamYaw = 0;
      } else {
        state.x = -11.7;
        state.z = 3.8;
        state.facingYaw = 0;
        state.targetFacingYaw = 0;
      }
      if (onSwitchScene) onSwitchScene(targetMode);
      updateAreaLabel();
      setTimeout(() => fadeEl.classList.remove('active'), 120);
    }, 260);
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

  nipManager.on('start', () => {
    initAudio();
  });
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

  document.getElementById('cam-left-btn').addEventListener('click', () => {
    initAudio();
    state.targetCamYaw -= Math.PI / 4;
  });
  document.getElementById('cam-right-btn').addEventListener('click', () => {
    initAudio();
    state.targetCamYaw += Math.PI / 4;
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
    const toMX = (wx) => ((wx + 40) / 86) * W;
    const toMY = (wz) => ((wz + 30) / 58) * H;

    ctx.fillStyle = '#79be62';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#52addb';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(toMX(6), toMY(-32));
    ctx.lineTo(toMX(46), toMY(-10));
    ctx.stroke();

    ctx.fillStyle = '#ead6aa';
    ctx.fillRect(
      toMX(-34.5),
      toMY(11.5),
      toMX(-18.5) - toMX(-34.5),
      toMY(23.5) - toMY(11.5)
    );

    ctx.fillStyle = '#d9cfc0';
    ctx.fillRect(toMX(-5), toMY(-30), toMX(1) - toMX(-5), toMY(28) - toMY(-30));
    ctx.fillRect(toMX(-38), toMY(4.1), toMX(44) - toMX(-38), toMY(9.9) - toMY(4.1));
    ctx.fillRect(toMX(-38), toMY(-12.8), toMX(-2) - toMX(-38), toMY(-8.2) - toMY(-12.8));

    ctx.strokeStyle = '#bf624b';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(toMX(1), toMY(-12.5));
    ctx.lineTo(toMX(11), toMY(-16.2));
    ctx.stroke();

    landmarks.forEach((lm) => {
      const mx = toMX(lm.x);
      const my = toMY(lm.z - 2.2);
      ctx.fillStyle = '#543b25';
      ctx.beginPath();
      ctx.arc(mx, my, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    const px = state.mode === 'interior' ? toMX(-11.2) : toMX(state.x);
    const py = state.mode === 'interior' ? toMY(-1.6) : toMY(state.z);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e04f44';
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
        state.z = lm.z;
        state.facingYaw = 0;
        state.targetFacingYaw = 0;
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
    } else if (k === 'q') {
      state.targetCamYaw -= Math.PI / 4;
    } else if (k === 'e') {
      state.targetCamYaw += Math.PI / 4;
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
