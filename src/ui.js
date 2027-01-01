import { initAudio, playBlip, playChime, toggleSound } from './audio.js';
import { WORLD_W, WORLD_H, getAreaName } from './state.js';

export function createUI(state, { landmarks, getMapImage, onTimeCycle, onSwitchScene }) {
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
        // Right inside 喫茶ロンド stained-glass entrance door facing up the aisle!
        state.x = 342;
        state.y = 985;
        state.dir = 'up';
      } else {
        // Right outside 喫茶ロンド front door on the boardwalk!
        state.x = 735;
        state.y = 720;
        state.dir = 'down';
      }
      if (onSwitchScene) onSwitchScene(targetMode);
      updateAreaLabel();
      setTimeout(() => fadeEl.classList.remove('active'), 120);
    }, 240);
  }

  // Responsive Pointer-Capture Circular Virtual Thumbstick (smooth on touch & mouse, never sticks!)
  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  let activePointerId = null;
  let joyCenterX = 0;
  let joyCenterY = 0;
  const maxRadius = 40;
  const deadzone = 0.1;

  function updateThumbstick(clientX, clientY) {
    const rawDx = clientX - joyCenterX;
    const rawDy = clientY - joyCenterY;
    const dist = Math.hypot(rawDx, rawDy);
    const ux = dist > 0 ? rawDx / dist : 0;
    const uy = dist > 0 ? rawDy / dist : 0;
    const clampedDist = Math.min(dist, maxRadius);

    if (joyKnob) {
      joyKnob.style.transform = `translate(${ux * clampedDist}px, ${uy * clampedDist}px)`;
    }

    const normDist = clampedDist / maxRadius;
    if (normDist < deadzone) {
      state.joyX = 0;
      state.joyY = 0;
    } else {
      const scaled = (normDist - deadzone) / (1 - deadzone);
      state.joyX = ux * scaled;
      state.joyY = uy * scaled;
    }
  }

  function resetThumbstick() {
    activePointerId = null;
    state.joyX = 0;
    state.joyY = 0;
    if (joyKnob) {
      joyKnob.classList.remove('dragging');
      joyKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  joyZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    initAudio();
    const rect = joyZone.getBoundingClientRect();
    joyCenterX = rect.left + rect.width / 2;
    joyCenterY = rect.top + rect.height / 2;
    activePointerId = e.pointerId;
    try {
      joyZone.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    if (joyKnob) joyKnob.classList.add('dragging');
    updateThumbstick(e.clientX, e.clientY);
  });

  joyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    updateThumbstick(e.clientX, e.clientY);
  });

  joyZone.addEventListener('pointerup', (e) => {
    if (e.pointerId === activePointerId) resetThumbstick();
  });
  joyZone.addEventListener('pointercancel', (e) => {
    if (e.pointerId === activePointerId) resetThumbstick();
  });
  joyZone.addEventListener('lostpointercapture', () => {
    if (activePointerId !== null) resetThumbstick();
  });
  window.addEventListener('blur', () => {
    resetThumbstick();
    Object.keys(state.keys).forEach((k) => {
      state.keys[k] = false;
    });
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

  // Zoom +/- Buttons
  document.getElementById('zoom-out-btn').addEventListener('click', () => {
    initAudio();
    state.targetZoom = Math.max(0.75, state.targetZoom - 0.22);
  });
  document.getElementById('zoom-in-btn').addEventListener('click', () => {
    initAudio();
    state.targetZoom = Math.min(2.1, state.targetZoom + 0.22);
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

  // Minimap using the REAL illustrated town-map.jpg!
  function drawMinimap() {
    const ctx = minimapCanvas.getContext('2d');
    const W = minimapCanvas.width;
    const H = minimapCanvas.height;
    const sx = (wx) => (wx / WORLD_W) * W;
    const sy = (wy) => (wy / WORLD_H) * H;

    const img = getMapImage ? getMapImage() : null;
    if (img) {
      ctx.drawImage(img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#8ba665';
      ctx.fillRect(0, 0, W, H);
    }

    // Landmark pins
    landmarks.forEach((lm) => {
      const mx = sx(lm.x);
      const my = sy(lm.y - 12);
      ctx.fillStyle = '#2d2119';
      ctx.beginPath();
      ctx.arc(mx, my, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player marker
    const px = state.mode === 'interior' ? sx(735) : sx(state.x);
    const py = state.mode === 'interior' ? sy(680) : sy(state.y);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e04238';
    ctx.beginPath();
    ctx.arc(px, py, 4.8, 0, Math.PI * 2);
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
      state.targetZoom = Math.min(2.1, state.targetZoom + 0.18);
    } else if (k === '-' || k === 'q') {
      state.targetZoom = Math.max(0.75, state.targetZoom - 0.18);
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
