export const state = {
  mode: 'town', // 'town' | 'interior'
  x: -2.0,
  z: 6.2,
  facingYaw: 0,
  targetFacingYaw: 0,
  walkTimer: 0,
  stepSoundTimer: 0,
  camYaw: 0,
  targetCamYaw: 0,
  timeIndex: 0,
  dialogueOpen: false,
  nearbyInteractable: null,
  joyX: 0,
  joyY: 0,
  keys: {}
};

export const TIME_PRESETS = [
  {
    key: 'day',
    label: '☀️ 昼',
    sky: '#85cef0',
    fog: '#b8e3f5',
    hemiSky: '#fffdf2',
    hemiGround: '#598444',
    hemiInt: 0.48,
    sunCol: '#fff4d6',
    sunInt: 2.15,
    sunPos: [30, 44, 24],
    envIntensity: 0.85,
    lampInt: 0,
    globeEmissive: 0.25,
    bloomIntensity: 0.22,
    bloomThreshold: 1.15,
    isNight: false
  },
  {
    key: 'sunset',
    label: '🌇 夕',
    sky: '#e88b54',
    fog: '#df8c5e',
    hemiSky: '#ffc285',
    hemiGround: '#573624',
    hemiInt: 0.42,
    sunCol: '#ff8a42',
    sunInt: 2.25,
    sunPos: [-36, 18, 22],
    envIntensity: 0.95,
    lampInt: 3.6,
    globeEmissive: 2.4,
    bloomIntensity: 0.62,
    bloomThreshold: 0.92,
    isNight: true
  },
  {
    key: 'night',
    label: '🌙 夜',
    sky: '#111b36',
    fog: '#172342',
    hemiSky: '#4a68a8',
    hemiGround: '#161e30',
    hemiInt: 0.34,
    sunCol: '#85a7e8',
    sunInt: 0.65,
    sunPos: [-22, 36, -18],
    envIntensity: 0.55,
    lampInt: 7.2,
    globeEmissive: 4.2,
    bloomIntensity: 0.95,
    bloomThreshold: 0.82,
    isNight: true
  }
];

export function getAreaName(mode, x, z) {
  if (mode === 'interior') return '喫茶ロンド 店内';
  if (x > 2.5 && x < 10.5 && z < -11.5 && z > -17.5) return 'レンガ造りの短いトンネル';
  if (x >= 10.5 && z < -11.5) return '川沿いの土手・クレール川';
  if (x < -5.5 && z < -8.0) return '北西の住宅地';
  if (x < -17.0 && z >= -8.0 && z < 10.5) return '西の住宅地';
  if (x >= -17.0 && x < -4.5 && z >= -8.0 && z < 9.5) return '喫茶ロンド前';
  if (x >= -5.5 && x < 2.5 && z >= 2.0 && z < 11.0) return '中央交差点・商店街アーチ';
  if (x >= 2.0 && z >= -6.0 && z < 10.5) return '商店街メインストリート';
  if (x < -16.5 && z >= 10.5) return 'クレールリュヌ公園';
  if (x >= -16.5 && x < -3.0 && z >= 10.5) return 'ミニシアター「CINEMA」前';
  if (x >= 2.0 && z >= 10.5) return '警察署・南東エリア';
  return 'Clairlune 街なか';
}
