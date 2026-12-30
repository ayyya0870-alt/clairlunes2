export const WORLD_W = 2400;
export const WORLD_H = 1440;

export const INT_W = 640;
export const INT_H = 820;

export const state = {
  mode: 'town', // 'town' | 'interior'
  x: 1120,
  y: 915,
  dir: 'down', // 'down' | 'up' | 'left' | 'right'
  walkTimer: 0,
  stepSoundTimer: 0,
  zoom: 1.05,
  targetZoom: 1.05,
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
    tint: null,
    nightAlpha: 0,
    isNight: false,
    lampGlow: 0
  },
  {
    key: 'sunset',
    label: '🌇 夕',
    tint: 'rgba(218, 118, 52, 0.24)',
    nightAlpha: 0.24,
    isNight: true,
    lampGlow: 0.65
  },
  {
    key: 'night',
    label: '🌙 夜',
    tint: 'rgba(18, 28, 62, 0.56)',
    nightAlpha: 0.56,
    isNight: true,
    lampGlow: 1.0
  }
];

export function getAreaName(mode, x, y) {
  if (mode === 'interior') return '喫茶ロンド 店内';
  if (x > 1300 && x < 1620 && y > 240 && y < 480) return 'レンガ造りのトンネル・線路';
  if (x >= 1450 && y < 560) return 'クレール川・木造リバーウォーク';
  if (x < 1040 && y < 430) return '北西の住宅地';
  if (x >= 760 && x < 1060 && y >= 500 && y < 900) return '喫茶ロンド前・西ボードウォーク';
  if (x < 760 && y >= 430 && y < 900) return '西通り・ボードウォーク';
  if (x >= 1040 && x < 1220 && y >= 820 && y < 1020) return '中央交差点';
  if (x >= 2190 && y >= 520 && y < 940) return '商店街の端・古い骨董品店前';
  if (x >= 1200 && y >= 520 && y < 940) return 'オールドサクラメント商店街';
  if (x < 730 && y >= 980) return 'クレールリュヌ公園・あずまや';
  if (x >= 730 && x < 1060 && y >= 980) return 'OPERA HOUSE / CINEMA 前';
  if (x >= 1500 && x < 1880 && y >= 980) return 'クレールリュヌ保安官・警察署前';
  if (x >= 1200 && y >= 980) return '南東エリア';
  return 'Clairlune 街なか';
}
