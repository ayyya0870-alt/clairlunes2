let audioCtx = null;
let soundEnabled = false;
let bgmTimer = null;
let bgmStep = 0;

const bgmNotes = [
  392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 523.25,
  392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 523.25, 440.0
];

export function initAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

export function playTone(freq, dur, type = 'sine', vol = 0.045) {
  if (!soundEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

export function playStepSound(inTunnel) {
  playTone(inTunnel ? 165 : 210, 0.045, 'triangle', inTunnel ? 0.032 : 0.018);
}

export function playBlip() {
  playTone(580 + Math.random() * 80, 0.035, 'sine', 0.025);
}

export function playChime() {
  playTone(523.25, 0.14, 'sine', 0.05);
  setTimeout(() => playTone(659.25, 0.18, 'sine', 0.05), 85);
}

export function startBGM() {
  stopBGM();
  bgmTimer = setInterval(() => {
    if (!soundEnabled || !audioCtx) return;
    const n = bgmNotes[bgmStep % bgmNotes.length];
    playTone(n, 0.45, 'sine', 0.026);
    if (bgmStep % 4 === 0) playTone(n * 0.5, 0.65, 'triangle', 0.018);
    bgmStep++;
  }, 560);
}

export function stopBGM() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

export function toggleSound() {
  initAudio();
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    playChime();
    startBGM();
  } else {
    stopBGM();
  }
  return soundEnabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}
