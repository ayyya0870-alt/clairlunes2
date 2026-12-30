// Exact native pixel dimensions of public/maps/town-map.jpg (2000x1126)
export const WORLD_W = 2000;
export const WORLD_H = 1126;

// Cropped interior room dimensions from public/maps/rondo-interior.jpg (1179x1402)
export const INT_CROP_X = 185;
export const INT_CROP_Y = 155;
export const INT_W = 810; // x: 185..995
export const INT_H = 1185; // y: 155..1340

export const state = {
  mode: 'town', // 'town' | 'interior'
  x: 938,
  y: 758,
  dir: 'down', // 'down' | 'up' | 'left' | 'right'
  moving: false,
  walkTimer: 0,
  stepSoundTimer: 0,
  zoom: 1.35,
  targetZoom: 1.35,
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
    multiply: null,
    wash: null,
    isNight: false,
    lampGlow: 0
  },
  {
    key: 'sunset',
    label: '🌇 夕',
    multiply: 'rgba(235, 138, 72, 0.34)',
    wash: 'rgba(180, 72, 42, 0.14)',
    isNight: true,
    lampGlow: 0.65
  },
  {
    key: 'night',
    label: '🌙 夜',
    multiply: 'rgba(32, 48, 96, 0.66)',
    wash: 'rgba(12, 18, 44, 0.32)',
    isNight: true,
    lampGlow: 1.0
  }
];

export function getAreaName(mode, x, y) {
  if (mode === 'interior') return '喫茶ロンド 店内';
  if (x > 1085 && x < 1285 && y > 180 && y < 380) return 'レンガ造りのトンネル・線路';
  if (x >= 1220 && y < 440) return 'クレール川・木の橋・蒸気機関車';
  if (x < 885 && y < 350) return '北西の住宅地';
  if (x >= 635 && x < 885 && y >= 420 && y < 745) return '喫茶ロンド前・西ボードウォーク';
  if (x < 635 && y >= 350 && y < 745) return '西通り・ボードウォーク';
  if (x >= 875 && x < 1015 && y >= 690 && y < 820) return '中央交差点';
  if (x >= 1820 && y >= 420 && y < 785) return '商店街の端・古い骨董品店前';
  if (x >= 1005 && y >= 420 && y < 785) return 'オールドサクラメント商店街';
  if (x < 615 && y >= 795) return 'クレールリュヌ公園・あずまや';
  if (x >= 615 && x < 875 && y >= 795) return 'OPERA HOUSE / CINEMA 前';
  if (x >= 1240 && x < 1540 && y >= 795) return 'クレールリュヌ保安官・警察署前';
  if (x >= 1005 && y >= 795) return '南東エリア';
  return 'Clairlune 街なか';
}
