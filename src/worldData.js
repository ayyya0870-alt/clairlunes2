import { WORLD_W, WORLD_H } from './state.js';

// Curved railroad track control points (running NW -> SE over the brick tunnel along the river!)
export const TRACK_POINTS = [
  { x: 1320, y: -40 },
  { x: 1345, y: 120 },
  { x: 1455, y: 270 },
  { x: 1640, y: 400 },
  { x: 1875, y: 505 },
  { x: 2145, y: 530 },
  { x: 2450, y: 530 }
];

// Sample point & tangent angle along polyline TRACK_POINTS for t in [0, 1]
export function samplePolyline(pts, t) {
  const segLens = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLens.push(l);
    total += l;
  }
  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const f = segLens[i] > 0 ? target / segLens[i] : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return {
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        angle: Math.atan2(b.y - a.y, b.x - a.x)
      };
    }
    target -= segLens[i];
  }
  return { x: pts[0].x, y: pts[0].y, angle: 0 };
}

// All Buildings in Clairlune (exact Old Sacramento reference layout!)
// y is the footprint bottom edge (boardwalk/front threshold), h is visual height above y
export const BUILDINGS = [
  // ---- NW RESIDENTIAL ROW (y base ~355) ----
  {
    id: 'nw-victorian',
    type: 'victorian-white',
    name: '白いヴィクトリアン邸',
    icon: '🏡',
    x: 155,
    y: 350,
    w: 235,
    h: 250,
    fence: { x: 135, y: 185, w: 285, h: 190, style: 'white' },
    dialogue: [
      '白い木の柵と出窓が上品な、ヴィクトリアン様式の二階建て住宅。',
      '庭先では洗濯物がカリフォルニアの風に揺れている。'
    ]
  },
  {
    id: 'nw-cottage-1',
    type: 'cottage-peach',
    name: '出窓の赤い屋根の家',
    icon: '🏡',
    x: 475,
    y: 350,
    w: 210,
    h: 230,
    fence: { x: 455, y: 195, w: 258, h: 180, style: 'wood' },
    dialogue: [
      '温かなクリーム色の外壁とテラコッタ瓦が可愛い家。',
      '軒先に木の樽と小さな花壇が並んでいる。'
    ]
  },
  {
    id: 'nw-cottage-2',
    type: 'cottage-corner',
    name: '北西角の小屋',
    icon: '🏡',
    x: 790,
    y: 350,
    w: 190,
    h: 220,
    fence: { x: 775, y: 195, w: 235, h: 180, style: 'wood' },
    dialogue: [
      '大通りに面した落ち着いた佇まいの家。',
      '白い煙突と赤い瓦屋根が青空によく映えている。'
    ]
  },

  // ---- WEST MAIN ROW + 喫茶ロンド (boardwalk y = 805..865) ----
  {
    id: 'west-house-1',
    type: 'west-cream',
    name: '西端のクリーム色の家',
    icon: '🏠',
    x: 0,
    y: 805,
    w: 185,
    h: 235,
    dialogue: ['西通りの一番端にある、静かな木造の二階建て住宅。']
  },
  {
    id: 'west-house-2',
    type: 'west-timber',
    name: '木造りの二階家',
    icon: '🏠',
    x: 235,
    y: 805,
    w: 215,
    h: 235,
    dialogue: [
      '年季の入った濃い木の板張りが味わい深い住宅。',
      '軒先のボードウォークに自転車が立てかけられている。'
    ]
  },
  {
    id: 'west-halftimber',
    type: 'half-timber',
    name: '木組みの二階家',
    icon: '🏡',
    x: 500,
    y: 805,
    w: 230,
    h: 250,
    dialogue: [
      '格子模様の木組み（ハーフティンバー）がクラシックな住宅。',
      '二階の窓辺には小さな鉢植えが飾られている。'
    ]
  },
  {
    id: 'kissa-rondo',
    type: 'rondo',
    name: '喫茶ロンド',
    icon: '☕',
    x: 775,
    y: 805,
    w: 210, // Same cozy width as neighboring shops!
    h: 250,
    isKissaten: true,
    dialogue: [
      '深緑と白のストライプ日よけに、飴色のステンドグラスと食品サンプルが並ぶ喫茶店『喫茶ロンド』。',
      '焙煎したてのコーヒーの香りが漂っている。木の扉を開けて中に入りますか？'
    ]
  },

  // ---- EAST SHOPPING STREET (6 Old Sacramento Shops on continuous wooden boardwalk!) ----
  {
    id: 'shop-books',
    type: 'shop-parapet',
    name: '古書店「BOOKS & PRINTING」',
    icon: '📚',
    x: 1255,
    y: 805,
    w: 185,
    h: 245,
    signText: 'BOOKS & PRINTING',
    wallCol: '#c4866b',
    parapetCol: '#dcd1bc',
    awningCol: '#4c7a96',
    extra: 'books',
    dialogue: [
      '青白ストライプの日よけが目印の古書店＆印刷所。',
      'ボードウォークの木箱に古書やヴィンテージの版画が並んでいる。'
    ]
  },
  {
    id: 'shop-cafe',
    type: 'shop-parapet',
    name: 'お洒落なカフェ「Café Lune」',
    icon: '🥐',
    x: 1448,
    y: 805,
    w: 185,
    h: 245,
    signText: 'CAFÉ LUNE',
    wallCol: '#be7a60',
    parapetCol: '#e0d5c0',
    awningCol: '#b58454',
    extra: 'cafe',
    dialogue: [
      'ボードウォークに丸テーブルが置かれたお洒落なカフェ。',
      '焼きたてのクロワッサンと季節のタルトの甘い香りが漂う。'
    ]
  },
  {
    id: 'shop-records',
    type: 'shop-parapet',
    name: '中古レコード屋「MUSIC & RECORDS」',
    icon: '💿',
    x: 1641,
    y: 805,
    w: 185,
    h: 245,
    signText: 'MUSIC & RECORDS',
    wallCol: '#d9ccb2',
    parapetCol: '#c9b89b',
    awningCol: '#c96f40',
    extra: 'records',
    dialogue: [
      'オレンジの日よけが目印の中古レコード屋さん。',
      '店頭のレコード棚から、温かなジャズやアコースティックの音が流れてくる。'
    ]
  },
  {
    id: 'shop-liquor',
    type: 'shop-gable-wood',
    name: '酒屋「OLD RIVER LIQUOR」',
    icon: '🍷',
    x: 1834,
    y: 805,
    w: 175,
    h: 245,
    signText: 'OLD RIVER LIQUOR',
    wallCol: '#9e7752',
    roofCol: '#704f36',
    extra: 'barrels',
    dialogue: [
      '木の樽が並ぶオールドサクラメント風の老舗酒屋さん。',
      'カリフォルニア産の赤ワインや地ビールがずらりと並んでいる。'
    ]
  },
  {
    id: 'shop-flowers',
    type: 'shop-gable-flower',
    name: '花屋「フルーリスト・クレール」',
    icon: '💐',
    x: 2017,
    y: 805,
    w: 175,
    h: 240,
    signText: 'FLOWERS',
    wallCol: '#e0d3bc',
    roofCol: '#b56149',
    awningCol: '#bf4b43',
    extra: 'flowers',
    dialogue: [
      '赤白ストライプの日よけの下、色とりどりの季節の花が軒先まであふれる花屋さん。',
      'ラベンダーとバラの爽やかな香りが風に乗って届く。'
    ]
  },
  {
    id: 'shop-antiques',
    type: 'shop-antiques',
    name: '古い骨董品店「ODDITIES & ANTIQUES」',
    icon: '🏺',
    x: 2200,
    y: 805,
    w: 185,
    h: 250,
    signText: 'ODDITIES & ANTIQUES',
    wallCol: '#69523d',
    roofCol: '#4d3b2c',
    extra: 'antiques',
    dialogue: [
      '商店街の一番東の端にたたずむ、黒ずんだ木造りの古い骨董品店『ODDITIES & ANTIQUES』。',
      '軒先には古い真鍮ランプや懐中時計、古びたトランク、不思議な瓶や樽が所狭しと並んでいる。'
    ]
  },

  // ---- SW OPERA HOUSE / CINEMA ----
  {
    id: 'cinema',
    type: 'cinema',
    name: 'OPERA HOUSE / CINEMA',
    icon: '🎬',
    x: 750,
    y: 1265,
    w: 255,
    h: 255,
    dialogue: [
      '公園のすぐ隣に建つクラシカルな劇場『OPERA HOUSE / CINEMA』。',
      '飾り縁の看板の下に映画ポスターが並び、今夜は懐かしの名画が上映されている。'
    ]
  },

  // ---- SE SHERIFF / POLICE & NEIGHBORHOOD ----
  {
    id: 'se-cottage',
    type: 'cottage-se',
    name: '南大通りの赤い屋根の家',
    icon: '🏡',
    x: 1255,
    y: 1265,
    w: 205,
    h: 225,
    dialogue: [
      '商店街の向かい側に建つ、花箱が可愛らしい一軒家。',
      '近くを柴犬がのんびりお散歩していることがある。'
    ]
  },
  {
    id: 'police',
    type: 'sheriff',
    name: 'クレールリュヌ保安官・警察署',
    icon: '⭐',
    x: 1545,
    y: 1265,
    w: 270,
    h: 235,
    dialogue: [
      '金色の星マークが誇らしい、オールドサクラメント風の木造警察署（保安官事務所）。',
      '掲示板には『今月の忘れ物：赤い傘、骨董店の懐中時計』と貼られている。'
    ]
  },
  {
    id: 'se-brick-corner',
    type: 'brick-corner',
    name: '南東のレンガ館',
    icon: '🏢',
    x: 1990,
    y: 1320,
    w: 210,
    h: 245,
    dialogue: [
      '青い日よけとアーチ窓が落ち着いた、南東角の赤レンガの建物。'
    ]
  }
];

// Park Gazebo & Fountain
export const PARK_GAZEBO = { x: 385, y: 1255, r: 78 };
export const PARK_FOUNTAIN = { x: 560, y: 1230, r: 36 };

// Brick Arch Tunnel under the NE railroad embankment
export const BRICK_TUNNEL = {
  x: 1335,
  y: 230,
  w: 255,
  h: 215,
  passX1: 1390,
  passX2: 1525,
  passY1: 275,
  passY2: 430
};

// Trees across Clairlune
export const TREES = [
  // SW Park
  { x: 95, y: 1110, r: 44, v: 0 },
  { x: 165, y: 1295, r: 36, v: 1 },
  { x: 670, y: 1115, r: 44, v: 0 },
  { x: 660, y: 1345, r: 42, v: 1 },
  // West residential
  { x: 220, y: 550, r: 36, v: 0 },
  { x: 1010, y: 105, r: 34, v: 1 },
  // NE River & Far Bank Grove
  { x: 1545, y: 495, r: 34, v: 0 },
  { x: 1980, y: 115, r: 42, v: 0 },
  { x: 2075, y: 95, r: 44, v: 1 },
  { x: 2170, y: 135, r: 42, v: 0 },
  { x: 2275, y: 105, r: 46, v: 1 },
  { x: 2355, y: 175, r: 44, v: 0 },
  { x: 2265, y: 235, r: 38, v: 0 },
  { x: 2145, y: 245, r: 36, v: 1 }
];

// Victorian Iron Gas Streetlamps
export const STREETLAMPS = [
  { x: 485, y: 860 },
  { x: 1040, y: 860 },
  { x: 1220, y: 860 },
  { x: 1220, y: 570 },
  { x: 1365, y: 525 },
  { x: 1560, y: 860 },
  { x: 1980, y: 860 },
  { x: 2365, y: 860 },
  { x: 325, y: 1095 },
  { x: 495, y: 1095 },
  { x: 315, y: 1385 },
  { x: 465, y: 1385 }
];

// Wooden Utility Poles & Overhead Power Lines
export const UTILITY_POLES = [
  { x: 1050, y: 315 },
  { x: 1205, y: 245 },
  { x: 490, y: 505 },
  { x: 1475, y: 1035 },
  { x: 1805, y: 1035 },
  { x: 2150, y: 1035 }
];

export const WIRE_LINKS = [
  [0, 1],
  [3, 4],
  [4, 5]
];

// Parked Old Sacramento Wagons, Stagecoach & Tied Horses
export const PARKED_PROPS = [
  { kind: 'covered-wagon', x: 95, y: 405, facing: 1 },
  { kind: 'cart-horse', x: 635, y: 410, facing: -1 },
  { kind: 'stagecoach', x: 140, y: 895, facing: 1 },
  { kind: 'tied-horse', x: 745, y: 880, col: '#7c5338', facing: 1 },
  { kind: 'white-wagon', x: 2295, y: 895, facing: -1 },
  { kind: 'tied-horse', x: 1765, y: 1280, col: '#82573b', facing: -1 }
];

// Build collision boxes, interactables, landmarks, and roaming NPCs
export function createTownWorldData() {
  const colliders = [];
  const interactables = [];
  const landmarks = [];

  // World borders
  colliders.push({ x1: -50, y1: -50, x2: WORLD_W + 50, y2: 18 });
  colliders.push({ x1: -50, y1: WORLD_H - 18, x2: WORLD_W + 50, y2: WORLD_H + 50 });
  colliders.push({ x1: -50, y1: -50, x2: 18, y2: WORLD_H + 50 });
  colliders.push({ x1: WORLD_W - 18, y1: -50, x2: WORLD_W + 50, y2: WORLD_H + 50 });

  BUILDINGS.forEach((b) => {
    // Solid footprint of each building (slightly inset from roof top so player can walk cleanly behind upper eaves!)
    colliders.push({
      x1: b.x + 8,
      y1: b.y - Math.min(135, b.h * 0.56),
      x2: b.x + b.w - 8,
      y2: b.y + 4
    });

    const doorX = b.x + b.w / 2;
    const doorY = b.y + 28;
    interactables.push({
      x: doorX,
      y: doorY,
      radius: 68,
      label: b.isKissaten ? `☕ ${b.name}に入る` : `${b.icon} ${b.name}`,
      speaker: b.name,
      lines: b.dialogue,
      actionType: b.isKissaten ? 'enter_kissaten' : null
    });

    if (
      b.isKissaten ||
      b.id.startsWith('shop-') ||
      b.id === 'cinema' ||
      b.id === 'police' ||
      b.id === 'nw-victorian'
    ) {
      landmarks.push({
        name: b.name.replace(/「|」/g, ''),
        icon: b.icon,
        x: doorX,
        y: Math.min(WORLD_H - 55, b.y + 72),
        color: b.awningCol || b.roofCol || '#9e7a56'
      });
    }
  });

  // Park Gazebo & Fountain colliders + interactable
  colliders.push({
    x1: PARK_GAZEBO.x - 56,
    y1: PARK_GAZEBO.y - 52,
    x2: PARK_GAZEBO.x + 56,
    y2: PARK_GAZEBO.y + 34
  });
  colliders.push({
    x1: PARK_FOUNTAIN.x - 34,
    y1: PARK_FOUNTAIN.y - 28,
    x2: PARK_FOUNTAIN.x + 34,
    y2: PARK_FOUNTAIN.y + 28
  });

  interactables.push({
    x: PARK_FOUNTAIN.x,
    y: PARK_FOUNTAIN.y + 44,
    radius: 68,
    label: '⛲ 公園のあずまやと噴水',
    speaker: 'クレールリュヌ公園',
    lines: [
      '六角形の木造あずまやと小さな石の噴水がある、街のみんなの憩いの公園。',
      'ベンチに腰掛けると、隣の『OPERA HOUSE / CINEMA』から心地よい音楽が聞こえてくる。'
    ]
  });

  landmarks.push({
    name: 'クレールリュヌ公園',
    icon: '🌳',
    x: 470,
    y: 1180,
    color: '#6d9b56'
  });

  // Brick Tunnel side walls (center passage passX1..passX2 is OPEN so player can walk right through!)
  colliders.push({ x1: 1320, y1: 235, x2: 1388, y2: 415 });
  colliders.push({ x1: 1528, y1: 265, x2: 1625, y2: 445 });

  // River bank colliders (leaving the Wooden Footbridge at x 1720..1920 OPEN to walk across!)
  colliders.push({ x1: 1460, y1: 0, x2: 1715, y2: 205 });
  colliders.push({ x1: 1935, y1: 200, x2: 2400, y2: 430 });

  // Tunnel & Riverfront interactables + landmarks
  interactables.push({
    x: 1455,
    y: 445,
    radius: 68,
    label: '🧱 レンガトンネルと蒸気機関車',
    speaker: 'レンガ造りのトンネル',
    lines: [
      '線路の下をくぐる、赤レンガのアーチトンネル。',
      'そのまま通り抜けると、クレール川沿いの木造ボードウォークと木の橋に出られます。'
    ]
  });
  interactables.push({
    x: 1820,
    y: 185,
    radius: 75,
    label: '🚂 川沿いの木の橋を眺める',
    speaker: 'クレール川・リバーウォーク',
    lines: [
      '透き通ったクレール川に架かる木の橋と、川沿いを走るレトロな蒸気機関車。',
      '対岸の木陰ベンチからは、オールドサクラメント風の街並みが一望できる。'
    ]
  });

  landmarks.push({
    name: 'レンガトンネル',
    icon: '🧱',
    x: 1455,
    y: 465,
    color: '#b56e58'
  });
  landmarks.push({
    name: '川沿い・蒸気機関車',
    icon: '🚂',
    x: 1815,
    y: 230,
    color: '#5b8fb2'
  });

  // Tree trunk colliders
  TREES.forEach((t) => {
    colliders.push({ x1: t.x - 16, y1: t.y - 16, x2: t.x + 16, y2: t.y + 10 });
  });

  // Roaming NPCs & Animals
  const npcs = [
    {
      name: '商店街の案内人・マーサ',
      x: 1165,
      y: 880,
      speed: 58,
      hair: '#784e30',
      dress: '#b85b4c',
      hat: '#e6d7b8',
      waypoints: [
        { x: 1165, y: 880 },
        { x: 1030, y: 880 },
        { x: 1030, y: 955 },
        { x: 1205, y: 955 }
      ],
      lines: [
        '「ようこそ、クレールリュヌの街へ。東のボードウォークには本屋さんや骨董品店までずらっと並んでいるのよ。」',
        '「北東のレンガトンネルをくぐると蒸気機関車が走る川沿いに出られるし、南西の公園も気持ちいいから歩いてみてね！」'
      ]
    },
    {
      name: 'レコード屋のお兄さん',
      x: 1730,
      y: 848,
      speed: 52,
      hair: '#2a262e',
      dress: '#4b6c85',
      hat: '#4a3a2d',
      waypoints: [
        { x: 1480, y: 848 },
        { x: 1810, y: 848 },
        { x: 1810, y: 910 },
        { x: 1480, y: 910 }
      ],
      lines: [
        '「おっ、ブラウンのワンピースがこの街のボードウォークにぴったりだね！」',
        '「夕暮れどきに商店街を歩くと、古い映画のワンシーンみたいなんだ。」'
      ]
    },
    {
      name: '花屋のアンナ',
      x: 2095,
      y: 848,
      speed: 48,
      hair: '#b86c36',
      dress: '#679464',
      hat: null,
      waypoints: [
        { x: 1960, y: 848 },
        { x: 2175, y: 848 },
        { x: 2175, y: 905 },
        { x: 1960, y: 905 }
      ],
      lines: [
        '「いらっしゃい！今朝つんだばかりのラベンダーと野の花がおすすめなの。」',
        '「お隣の古い骨董品屋さんで買った花瓶に飾ると、とっても素敵よ。」'
      ]
    },
    {
      name: '骨董品店の店主・アーサー',
      x: 2275,
      y: 852,
      speed: 40,
      hair: '#d8d2c6',
      dress: '#5e4b3c',
      hat: '#3b2e24',
      waypoints: [
        { x: 2215, y: 852 },
        { x: 2340, y: 852 },
        { x: 2340, y: 882 },
        { x: 2215, y: 882 }
      ],
      lines: [
        '「ようこそ『ODDITIES & ANTIQUES』へ。ここは商店街の端っこにある古い骨董品店だよ。」',
        '「19世紀の真鍮ランプに古い懐中時計、開拓時代の地図まで……掘り出し物がいっぱい眠っているよ。」'
      ]
    },
    {
      name: '保安官のお巡りさん',
      x: 1680,
      y: 1320,
      speed: 62,
      hair: '#332e2c',
      dress: '#526785',
      hat: '#8c6945',
      waypoints: [
        { x: 1680, y: 1320 },
        { x: 1230, y: 1320 },
        { x: 1230, y: 980 },
        { x: 1860, y: 980 },
        { x: 1860, y: 1320 }
      ],
      lines: [
        '「異常なし！今日もクレールリュヌは平和なパトロール日和ですよ。」',
        '「北東の川沿いを走る蒸気機関車の汽笛を聞くと、ほっとしますね。」'
      ]
    },
    {
      name: '茶トラ猫のムーン',
      x: 1840,
      y: 265,
      speed: 46,
      species: 'cat',
      waypoints: [
        { x: 1765, y: 260 },
        { x: 1935, y: 145 },
        { x: 1835, y: 185 },
        { x: 1680, y: 315 }
      ],
      lines: ['「にゃあ〜♪（川沿いの木の橋をのんびりお散歩しているみたいだ）」']
    },
    {
      name: '柴犬のコロ',
      x: 1475,
      y: 1085,
      speed: 55,
      species: 'dog',
      waypoints: [
        { x: 1475, y: 1085 },
        { x: 1560, y: 1030 },
        { x: 1380, y: 1020 },
        { x: 1485, y: 1185 }
      ],
      lines: ['「わんっ♪（しっぽをふりふり、商店街の方を見上げている）」']
    }
  ].map((n) => {
    const interactObj = {
      x: n.x,
      y: n.y,
      radius: 64,
      label: `💬 ${n.name}と話す`,
      speaker: n.name,
      lines: n.lines
    };
    interactables.push(interactObj);
    return {
      ...n,
      wpIndex: 1,
      dir: 'down',
      walkPhase: Math.random() * 6.28,
      interactObj
    };
  });

  return { colliders, interactables, landmarks, npcs };
}
