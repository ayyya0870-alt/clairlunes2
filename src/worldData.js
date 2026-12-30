import { WORLD_W, WORLD_H } from './state.js';

// Exact brick arch tunnel passage coordinates on town-map.jpg (2000 x 1126)
export const BRICK_TUNNEL = {
  // Foreground arch slice clipped from town-map.jpg and drawn OVER the player!
  sliceX: 1055,
  sliceY: 150,
  sliceW: 255,
  sliceH: 185,
  // Walkable passage zone underneath the brick arch
  passX1: 1125,
  passX2: 1245,
  passY1: 215,
  passY2: 350
};

// Warm light positions (gas lamps, glowing windows, signbox, marquee, train headlight)
// Measured directly on grid-town.jpg (2000 x 1126)!
export const LIGHT_SOURCES = [
  // Victorian Gas Streetlamps
  { x: 408, y: 632, r: 90, kind: 'lamp' },
  { x: 878, y: 634, r: 92, kind: 'lamp' },
  { x: 1014, y: 626, r: 92, kind: 'lamp' },
  { x: 1014, y: 422, r: 85, kind: 'lamp' },
  { x: 1128, y: 342, r: 85, kind: 'lamp' },
  { x: 270, y: 794, r: 85, kind: 'lamp' },
  { x: 398, y: 794, r: 85, kind: 'lamp' },
  { x: 262, y: 1056, r: 85, kind: 'lamp' },
  { x: 388, y: 1056, r: 85, kind: 'lamp' },

  // 喫茶ロンド doorway, stained glass & protruding 「珈琲 喫茶ロンド」 signbox!
  { x: 735, y: 650, r: 105, kind: 'window' },
  { x: 852, y: 595, r: 78, kind: 'sign' },

  // East Shopping Street glowing storefronts (all 6 shops including ODDITIES & ANTIQUES!)
  { x: 1128, y: 642, r: 92, kind: 'window' },
  { x: 1280, y: 642, r: 92, kind: 'window' },
  { x: 1432, y: 642, r: 92, kind: 'window' },
  { x: 1592, y: 642, r: 88, kind: 'window' },
  { x: 1752, y: 642, r: 88, kind: 'window' },
  { x: 1915, y: 642, r: 92, kind: 'window' },

  // OPERA HOUSE / CINEMA Marquee!
  { x: 730, y: 920, r: 135, kind: 'marquee' },

  // Sheriff / Police, Cottages & Steam Locomotive Headlight
  { x: 1385, y: 930, r: 95, kind: 'window' },
  { x: 1120, y: 930, r: 78, kind: 'window' },
  { x: 230, y: 240, r: 85, kind: 'window' },
  { x: 500, y: 240, r: 82, kind: 'window' },
  { x: 740, y: 240, r: 82, kind: 'window' },
  { x: 535, y: 625, r: 85, kind: 'window' },
  { x: 1435, y: 272, r: 95, kind: 'train' }
];

// Foreground occlusion slices copied directly from town-map.jpg so player walks naturally BEHIND roofs & trees!
export const OCCLUSION_SLICES = [
  // Upper roofs of West & Rondo row (when walking on Upper-West street y ~340..405)
  { x: 0, y: 390, w: 870, h: 115, sortY: 505 },
  // Upper roofs of East Shopping Street
  { x: 1035, y: 420, w: 965, h: 115, sortY: 535 },
  // Upper roof of Opera House / Cinema & SE buildings (when walking on main E-W road y ~760..800)
  { x: 615, y: 785, w: 225, h: 75, sortY: 860 },
  { x: 1035, y: 790, w: 465, h: 75, sortY: 865 },
  // SW Park Gazebo roof canopy
  { x: 258, y: 880, w: 144, h: 88, sortY: 985 },
  // Prominent Park Trees (player tucks neatly behind leafy crowns!)
  { x: 42, y: 790, w: 102, h: 92, sortY: 888 },
  { x: 505, y: 795, w: 102, h: 95, sortY: 895 },
  { x: 505, y: 1002, w: 105, h: 88, sortY: 1096 }
];

export function createTownWorldData() {
  // Pixel-accurate collision boxes measured on grid-town.jpg (2000 x 1126)
  const colliders = [
    // World edges
    { x1: -40, y1: -40, x2: WORLD_W + 40, y2: 14 },
    { x1: -40, y1: WORLD_H - 14, x2: WORLD_W + 40, y2: WORLD_H + 40 },
    { x1: -40, y1: -40, x2: 14, y2: WORLD_H + 40 },
    { x1: WORLD_W - 14, y1: -40, x2: WORLD_W + 40, y2: WORLD_H + 40 },

    // NW Residential Row (houses + fenced yards, leaving street y: 335..410 open!)
    { x1: 0, y1: 0, x2: 878, y2: 328 },

    // West Main Row + 喫茶ロンド (leaving boardwalk y: 695..735 & street y: 335..410 open!)
    { x1: 0, y1: 420, x2: 875, y2: 692 },

    // East Shopping Street (all 6 shops from BOOKS & PRINTING to ODDITIES & ANTIQUES!)
    { x1: 1030, y1: 435, x2: 2000, y2: 692 },

    // Brick Tunnel side walls (leaving central arch passage x: 1125..1245 OPEN!)
    { x1: 1000, y1: 0, x2: 1118, y2: 285 },
    { x1: 1255, y1: 245, x2: 1485, y2: 430 },
    // Embankment & Railroad fence separating shopping backs from river tracks
    { x1: 1485, y1: 315, x2: 2000, y2: 435 },

    // River water banks (leaving Wooden Footbridge x: 1405..1570 OPEN so you can cross the river!)
    { x1: 1140, y1: 0, x2: 1395, y2: 170 },
    { x1: 1580, y1: 175, x2: 2000, y2: 315 },

    // SW Park Gazebo & Fountain
    { x1: 270, y1: 910, x2: 392, y2: 1022 },
    { x1: 444, y1: 946, x2: 500, y2: 1004 },

    // SW OPERA HOUSE / CINEMA
    { x1: 622, y1: 802, x2: 836, y2: 992 },

    // SE Cottage & Sheriff / Police Office
    { x1: 1040, y1: 808, x2: 1200, y2: 994 },
    { x1: 1278, y1: 814, x2: 1492, y2: 994 },

    // SE Far-Right Brick Corner Building & Annex
    { x1: 1658, y1: 805, x2: 2000, y2: 1126 }
  ];

  // Pixel-accurate Interactables for every shop, landmark & attraction!
  const interactables = [
    {
      x: 735,
      y: 712,
      radius: 58,
      label: '☕ 喫茶ロンドに入る',
      speaker: '喫茶ロンド',
      lines: [
        '深緑と白のストライプ日よけに、飴色のステンドグラスと食品サンプルが並ぶ喫茶店『喫茶ロンド』。',
        '焙煎したてのコーヒーの香りが漂っている。木の扉を開けて中に入りますか？'
      ],
      actionType: 'enter_kissaten'
    },
    {
      x: 1128,
      y: 712,
      radius: 56,
      label: '📚 BOOKS & PRINTING',
      speaker: '古書店「BOOKS & PRINTING」',
      lines: [
        '青白ストライプの日よけが目印の古書店＆印刷所。',
        'ボードウォークの木箱に古い洋書やヴィンテージの版画がぎっしり並んでいる。'
      ]
    },
    {
      x: 1280,
      y: 712,
      radius: 56,
      label: '🥐 カフェ「Café Lune」',
      speaker: 'お洒落なカフェ「Café Lune」',
      lines: [
        'ボードウォークに丸テーブルと椅子が置かれたお洒落なカフェ。',
        '焼きたてのクロワッサンとハニーラテの甘い香りが漂っている。'
      ]
    },
    {
      x: 1432,
      y: 712,
      radius: 56,
      label: '💿 MUSIC & RECORDS',
      speaker: '中古レコード屋「MUSIC & RECORDS」',
      lines: [
        'オレンジの日よけが目印の中古レコード屋さん。',
        '店頭のレコード棚の向こうから、温かなジャズの音が流れてくる。'
      ]
    },
    {
      x: 1592,
      y: 712,
      radius: 56,
      label: '🍷 OLD RIVER LIQUOR',
      speaker: '酒屋「OLD RIVER LIQUOR」',
      lines: [
        '木の樽が並ぶオールドサクラメント風の老舗酒屋さん。',
        'カリフォルニア産の赤ワインや地ビールがずらりと並んでいる。'
      ]
    },
    {
      x: 1752,
      y: 712,
      radius: 56,
      label: '💐 フルーリスト・クレール',
      speaker: '花屋「フルーリスト・クレール」',
      lines: [
        '赤白ストライプの日よけの下、色とりどりの季節の花が軒先まであふれる花屋さん。',
        'ラベンダーとバラの爽やかな香りが風に乗って届く。'
      ]
    },
    {
      x: 1915,
      y: 712,
      radius: 62,
      label: '🏺 ODDITIES & ANTIQUES',
      speaker: '古い骨董品店「ODDITIES & ANTIQUES」',
      lines: [
        '商店街の一番東の端にたたずむ、黒ずんだ木造りの古い骨董品店『ODDITIES & ANTIQUES』。',
        '軒先には古い真鍮ランプや懐中時計、古びたトランクや不思議な瓶が所狭しと並んでいる。'
      ]
    },
    {
      x: 730,
      y: 1012,
      radius: 62,
      label: '🎬 OPERA HOUSE / CINEMA',
      speaker: 'OPERA HOUSE / CINEMA',
      lines: [
        '公園のすぐ隣に建つクラシカルな劇場『OPERA HOUSE / CINEMA』。',
        '飾り縁の看板の下に映画ポスターが並び、今夜は懐かしの名画が上映されている。'
      ]
    },
    {
      x: 472,
      y: 1015,
      radius: 64,
      label: '⛲ 公園のあずまやと噴水',
      speaker: 'クレールリュヌ公園',
      lines: [
        '六角形の木造あずまやと小さな石の噴水がある、街のみんなの憩いの公園。',
        'ベンチに腰掛けると、隣の劇場から心地よい音楽がかすかに聞こえてくる。'
      ]
    },
    {
      x: 1385,
      y: 1012,
      radius: 62,
      label: '⭐ クレールリュヌ保安官・警察署',
      speaker: 'クレールリュヌ保安官・警察署',
      lines: [
        '金色の星マークが誇らしい、オールドサクラメント風の木造警察署（保安官事務所）。',
        '掲示板には『今月の忘れ物：赤い傘、骨董店の懐中時計』と貼られている。'
      ]
    },
    {
      x: 1235,
      y: 805,
      radius: 48,
      label: '🐕 柴犬をなでる',
      speaker: '柴犬のコロ',
      lines: ['「わんっ♪（しっぽをふりふり、嬉しそうに見上げている）」']
    },
    {
      x: 1180,
      y: 345,
      radius: 62,
      label: '🧱 レンガトンネルと蒸気機関車',
      speaker: 'レンガ造りのトンネル',
      lines: [
        '蒸気機関車が走る線路の下をくぐる、赤レンガのアーチトンネル。',
        'このまま通り抜けると、クレール川に架かる木の橋と木造遊歩道に出られます。'
      ]
    },
    {
      x: 1505,
      y: 152,
      radius: 70,
      label: '🚂 木の橋とクレール川を眺める',
      speaker: 'クレール川・リバーウォーク',
      lines: [
        '穏やかなクレール川に架かる木の橋と、川沿いを走るレトロな蒸気機関車。',
        '対岸の木陰ベンチからは、オールドサクラメント風の街並みが一望できる。'
      ]
    },
    {
      x: 260,
      y: 342,
      radius: 56,
      label: '🏡 北西の住宅地を見る',
      speaker: '北西の住宅地',
      lines: [
        '白い木の柵と出窓が上品な、ヴィクトリアン様式の住宅が並ぶ静かな通り。',
        '軒先には馬車や自転車が停まっていて、ゆったりとした時間が流れている。'
      ]
    }
  ];

  // Landmarks for the Warp Map Modal
  const landmarks = [
    { name: '喫茶ロンド', icon: '☕', x: 735, y: 718, color: '#2f5e4e' },
    { name: '古書店 BOOKS', icon: '📚', x: 1128, y: 718, color: '#4c7a96' },
    { name: 'Café Lune', icon: '🥐', x: 1280, y: 718, color: '#b58454' },
    { name: 'MUSIC & RECORDS', icon: '💿', x: 1432, y: 718, color: '#c96f40' },
    { name: 'OLD RIVER LIQUOR', icon: '🍷', x: 1592, y: 718, color: '#8c623d' },
    { name: '花屋 FLOWERS', icon: '💐', x: 1752, y: 718, color: '#bf4b43' },
    { name: '古い骨董品店', icon: '🏺', x: 1910, y: 718, color: '#594230' },
    { name: 'OPERA / CINEMA', icon: '🎬', x: 730, y: 1018, color: '#9c3e35' },
    { name: 'クレールリュヌ公園', icon: '🌳', x: 430, y: 925, color: '#6d9b56' },
    { name: '保安官・警察署', icon: '⭐', x: 1385, y: 1018, color: '#c79e42' },
    { name: 'レンガトンネル', icon: '🧱', x: 1185, y: 360, color: '#b56e58' },
    { name: '木の橋・蒸気機関車', icon: '🚂', x: 1495, y: 162, color: '#5b8fb2' }
  ];

  // Lively Animated Roaming NPCs (positioned along the open streets & boardwalks!)
  const npcs = [
    {
      name: '商店街の案内人・マーサ',
      spriteKey: 'npc-martha',
      x: 965,
      y: 745,
      speed: 48,
      hair: '#784e30',
      dress: '#b85b4c',
      hat: '#e6d7b8',
      waypoints: [
        { x: 965, y: 745 },
        { x: 895, y: 745 },
        { x: 895, y: 785 },
        { x: 985, y: 785 }
      ],
      lines: [
        '「ようこそ、クレールリュヌの街へ。東のボードウォークには本屋さんや骨董品店までずらっと並んでいるのよ。」',
        '「北東のレンガトンネルをくぐると蒸気機関車が走る川沿いに出られるし、南西の公園も気持ちいいから歩いてみてね！」'
      ]
    },
    {
      name: 'レコード屋のお兄さん',
      spriteKey: 'npc-records',
      x: 1455,
      y: 736,
      speed: 44,
      hair: '#2a262e',
      dress: '#4b6c85',
      hat: '#4a3a2d',
      waypoints: [
        { x: 1290, y: 736 },
        { x: 1520, y: 736 },
        { x: 1520, y: 768 },
        { x: 1290, y: 768 }
      ],
      lines: [
        '「おっ、ブラウンのワンピースがこの街のボードウォークにぴったりだね！」',
        '「夕暮れどきに商店街を歩くと、古い映画のワンシーンみたいなんだ。」'
      ]
    },
    {
      name: '骨董品店の店主・アーサー',
      spriteKey: 'npc-arthur',
      x: 1895,
      y: 738,
      speed: 36,
      hair: '#d8d2c6',
      dress: '#5e4b3c',
      hat: '#3b2e24',
      waypoints: [
        { x: 1845, y: 738 },
        { x: 1960, y: 738 },
        { x: 1960, y: 766 },
        { x: 1845, y: 766 }
      ],
      lines: [
        '「ようこそ『ODDITIES & ANTIQUES』へ。ここは商店街の端っこにある古い骨董品店だよ。」',
        '「19世紀の真鍮ランプに古い懐中時計、開拓時代の地図まで……掘り出し物がいっぱい眠っているよ。」'
      ]
    },
    {
      name: '保安官のお巡りさん',
      spriteKey: 'npc-sheriff',
      x: 1375,
      y: 1030,
      speed: 52,
      hair: '#332e2c',
      dress: '#526785',
      hat: '#8c6945',
      waypoints: [
        { x: 1375, y: 1030 },
        { x: 1030, y: 1030 },
        { x: 1030, y: 782 },
        { x: 1545, y: 782 },
        { x: 1545, y: 1030 }
      ],
      lines: [
        '「異常なし！今日もクレールリュヌは平和なパトロール日和ですよ。」',
        '「北東の川沿いを走る蒸気機関車の汽笛を聞くと、ほっとしますね。」'
      ]
    },
    {
      name: '茶トラ猫のムーン',
      spriteKey: 'npc-cat',
      x: 1495,
      y: 162,
      speed: 42,
      species: 'cat',
      waypoints: [
        { x: 1435, y: 205 },
        { x: 1585, y: 112 },
        { x: 1690, y: 175 },
        { x: 1530, y: 135 }
      ],
      lines: ['「にゃあ〜♪（川に架かる木の橋をのんびりお散歩しているみたいだ）」']
    }
  ].map((n) => {
    const interactObj = {
      x: n.x,
      y: n.y,
      radius: 54,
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
      moving: false,
      interactObj
    };
  });

  return { colliders, interactables, landmarks, npcs };
}
