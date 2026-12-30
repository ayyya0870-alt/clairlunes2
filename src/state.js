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
    sky: '#8cd7f7',
    fog: '#c9eef8',
    hemiSky: '#fffef5',
    hemiGround: '#6ea854',
    hemiInt: 0.72,
    sunCol: '#fff5d4',
    sunInt: 2.35,
    sunPos: [30, 44, 24],
    envIntensity: 0.78,
    lampInt: 0,
    globeEmissive: 0.25,
    bloomIntensity: 0.2,
    bloomThreshold: 1.18,
    isNight: false
  },
  {
    key: 'sunset',
    label: '🌇 夕',
    sky: '#e89268',
    fog: '#e89f72',
    hemiSky: '#ffc88c',
    hemiGround: '#6b422d',
    hemiInt: 0.56,
    sunCol: '#ff9048',
    sunInt: 2.35,
    sunPos: [-36, 18, 22],
    envIntensity: 0.85,
    lampInt: 3.8,
    globeEmissive: 2.4,
    bloomIntensity: 0.58,
    bloomThreshold: 0.94,
    isNight: true
  },
  {
    key: 'night',
    label: '🌙 夜',
    sky: '#111b36',
    fog: '#162340',
    hemiSky: '#5273ba',
    hemiGround: '#1b2640',
    hemiInt: 0.44,
    sunCol: '#8eb2f2',
    sunInt: 0.75,
    sunPos: [-22, 36, -18],
    envIntensity: 0.5,
    lampInt: 7.4,
    globeEmissive: 4.2,
    bloomIntensity: 0.88,
    bloomThreshold: 0.85,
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
