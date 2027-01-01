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

// Foreground occlusion slices copied directly from town-map.jpg with exact polygon/ellipse clipping!
// Allows walking naturally BEHIND building roofs, tree canopies, gazebo roof, carriages & fountain spray.
export const OCCLUSION_SLICES = [
  // === UPPER WEST STREET BACKS (y road: 350..425) ===
  // Tree canopy overhanging onto upper-west cobblestone road (trunk base at 178, 492)
  {
    x: 134,
    y: 382,
    w: 88,
    h: 96,
    sortY: 486,
    clipEllipse: { cx: 178, cy: 430, rx: 43, ry: 45 }
  },
  // West Tudor House peaked roof (peak at 468, 420)
  {
    x: 408,
    y: 416,
    w: 222,
    h: 60,
    sortY: 472,
    clipPoly: [
      [410, 474],
      [410, 466],
      [468, 418],
      [518, 452],
      [598, 452],
      [598, 442],
      [618, 442],
      [618, 454],
      [628, 474]
    ]
  },
  // 喫茶ロンド dark slate gable roof & chimney (peak at 722, 390)
  {
    x: 625,
    y: 388,
    w: 194,
    h: 82,
    sortY: 466,
    clipPoly: [
      [628, 468],
      [628, 434],
      [722, 390],
      [774, 414],
      [774, 405],
      [796, 405],
      [796, 424],
      [818, 435],
      [818, 468]
    ]
  },

  // === EAST SHOPPING STREET BACKS ===
  // Tree behind Café Lune / shed (trunk base at 1326, 422)
  {
    x: 1278,
    y: 308,
    w: 92,
    h: 100,
    sortY: 416,
    clipEllipse: { cx: 1324, cy: 358, rx: 44, ry: 47 }
  },
  // Wooden shed roof behind Music & Records
  {
    x: 1322,
    y: 350,
    w: 152,
    h: 72,
    sortY: 418,
    clipPoly: [
      [1324, 386],
      [1366, 352],
      [1472, 404],
      [1466, 422],
      [1324, 422]
    ]
  },
  // Flat roofs of BOOKS & PRINTING + Café Lune + Music & Records
  {
    x: 1064,
    y: 442,
    w: 294,
    h: 48,
    sortY: 486
  },
  {
    x: 1360,
    y: 480,
    w: 146,
    h: 44,
    sortY: 518
  },
  // Pitched roofs of Liquor, Flowers & ODDITIES & ANTIQUES
  {
    x: 1506,
    y: 438,
    w: 494,
    h: 70,
    sortY: 504,
    clipPoly: [
      [1508, 508],
      [1508, 474],
      [1584, 440],
      [1662, 476],
      [1738, 456],
      [1812, 480],
      [1892, 440],
      [1934, 460],
      [1934, 448],
      [1954, 448],
      [1954, 468],
      [1998, 486],
      [1998, 508]
    ]
  },

  // === MAIN E-W ROAD SOUTH EDGE (buildings & park trees overhanging y: 780..845) ===
  // OPERA HOUSE / CINEMA upper roof overhanging main cobblestone road!
  {
    x: 616,
    y: 780,
    w: 224,
    h: 64,
    sortY: 842
  },
  // SE Cottage peaked red roof & chimney overhanging main road!
  {
    x: 1050,
    y: 786,
    w: 148,
    h: 64,
    sortY: 846,
    clipPoly: [
      [1052, 848],
      [1052, 824],
      [1123, 788],
      [1160, 807],
      [1160, 798],
      [1178, 798],
      [1178, 816],
      [1196, 826],
      [1196, 848]
    ]
  },
  // Sheriff / Police flat roof & tall chimney overhanging main road!
  {
    x: 1292,
    y: 788,
    w: 196,
    h: 62,
    sortY: 846,
    clipPoly: [
      [1294, 848],
      [1294, 806],
      [1424, 806],
      [1424, 790],
      [1444, 790],
      [1444, 806],
      [1486, 806],
      [1486, 848]
    ]
  },
  // SE Brick Corner Building roof overhanging main road!
  {
    x: 1668,
    y: 790,
    w: 186,
    h: 56,
    sortY: 842,
    clipPoly: [
      [1670, 844],
      [1670, 810],
      [1690, 792],
      [1852, 792],
      [1852, 844]
    ]
  },
  // SE Far-Right Brick House peaked roof overhanging main road!
  {
    x: 1892,
    y: 782,
    w: 108,
    h: 64,
    sortY: 844,
    clipPoly: [
      [1894, 844],
      [1894, 812],
      [1954, 784],
      [2000, 806],
      [2000, 844]
    ]
  },

  // === SOUTH ROAD EDGE BUILDINGS (y road: 1018..1072) ===
  // SE Bottom Red-Roof House peak overhanging south cobblestone road!
  {
    x: 1052,
    y: 1024,
    w: 160,
    h: 64,
    sortY: 1086,
    clipPoly: [
      [1054, 1086],
      [1054, 1068],
      [1132, 1026],
      [1210, 1068],
      [1210, 1086]
    ]
  },
  // SE Bottom Flat-Roof Building overhanging south cobblestone road!
  {
    x: 1318,
    y: 1044,
    w: 160,
    h: 44,
    sortY: 1084
  },
  // SE Lower Corner Flat-Roof Building
  {
    x: 1664,
    y: 1002,
    w: 154,
    h: 48,
    sortY: 1046
  },

  // === PARK TREES & GAZEBO & FOUNTAIN (walk smoothly behind leafy canopies!) ===
  // Park Top-Left Tree (trunk base at 98, 902)
  {
    x: 50,
    y: 786,
    w: 98,
    h: 102,
    sortY: 896,
    clipEllipse: { cx: 98, cy: 838, rx: 46, ry: 48 }
  },
  // Park Far-Left Tree (trunk base at 30, 974)
  {
    x: 0,
    y: 856,
    w: 76,
    h: 102,
    sortY: 968,
    clipEllipse: { cx: 30, cy: 910, rx: 44, ry: 48 }
  },
  // Park Bottom-Left Tree (trunk base at 18, 1118)
  {
    x: 0,
    y: 1008,
    w: 66,
    h: 102,
    sortY: 1112,
    clipEllipse: { cx: 18, cy: 1060, rx: 44, ry: 48 }
  },
  // Park Top-Right Tree (trunk base at 552, 902)
  {
    x: 502,
    y: 786,
    w: 100,
    h: 102,
    sortY: 896,
    clipEllipse: { cx: 552, cy: 838, rx: 47, ry: 48 }
  },
  // Park Bottom-Right Tree (trunk base at 552, 1118)
  {
    x: 502,
    y: 1006,
    w: 100,
    h: 102,
    sortY: 1112,
    clipEllipse: { cx: 552, cy: 1058, rx: 47, ry: 48 }
  },
  // SE Bottom-Right Tree (trunk base at 1844, 1122)
  {
    x: 1814,
    y: 1044,
    w: 66,
    h: 72,
    sortY: 1116,
    clipEllipse: { cx: 1846, cy: 1080, rx: 32, ry: 35 }
  },
  // SW Park Gazebo hexagonal roof canopy
  {
    x: 264,
    y: 878,
    w: 132,
    h: 82,
    sortY: 966,
    clipPoly: [
      [330, 880],
      [392, 916],
      [392, 956],
      [268, 956],
      [268, 916]
    ]
  },
  // Park Fountain upper water jet & column (so player tucks behind water spray!)
  {
    x: 446,
    y: 938,
    w: 50,
    h: 48,
    sortY: 984,
    clipEllipse: { cx: 471, cy: 964, rx: 24, ry: 24 }
  },

  // === NE RIVERBANK TREES (walk behind canopies on the riverside grass!) ===
  { x: 1622, y: 0, w: 96, h: 66, sortY: 58, clipEllipse: { cx: 1670, cy: 20, rx: 46, ry: 44 } },
  { x: 1684, y: 0, w: 96, h: 88, sortY: 86, clipEllipse: { cx: 1732, cy: 40, rx: 46, ry: 46 } },
  { x: 1764, y: 18, w: 96, h: 96, sortY: 112, clipEllipse: { cx: 1812, cy: 66, rx: 46, ry: 46 } },
  { x: 1844, y: 20, w: 96, h: 96, sortY: 114, clipEllipse: { cx: 1892, cy: 68, rx: 46, ry: 46 } },
  { x: 1916, y: 18, w: 84, h: 96, sortY: 112, clipEllipse: { cx: 1962, cy: 66, rx: 46, ry: 46 } },

  // === TALL CARRIAGES & HORSES (walk behind carriage roofs & horse backs cleanly!) ===
  // Covered Wagon (NW street)
  {
    x: 34,
    y: 300,
    w: 68,
    h: 50,
    sortY: 352
  },
  // Red Stagecoach (SW boardwalk / road)
  {
    x: 64,
    y: 672,
    w: 112,
    h: 76,
    sortY: 746
  },
  // Green Carriage (East shopping road)
  {
    x: 1864,
    y: 706,
    w: 74,
    h: 44,
    sortY: 748
  }
];

export function createTownWorldData() {
  // Multi-shape pixel-accurate collision geometry measured on 4 zoomed grids of town-map.jpg (2000 x 1126).
  // Types: 'rect' (buildings/benches/fences), 'circle'/'ellipse' (trees/dogs/people/horses/fountain), 'poly' (river/gazebo/angled edges).
  // Building & tree colliders are aligned to the ROAD / GROUND footprint so the player walks naturally behind roofs & leafy canopies!
  const colliders = [
    // === WORLD EDGES ===
    { type: 'rect', x1: -40, y1: -40, x2: WORLD_W + 40, y2: 12 },
    { type: 'rect', x1: -40, y1: WORLD_H - 12, x2: WORLD_W + 40, y2: WORLD_H + 40 },
    { type: 'rect', x1: -40, y1: -40, x2: 12, y2: WORLD_H + 40 },
    { type: 'rect', x1: WORLD_W - 12, y1: -40, x2: WORLD_W + 40, y2: WORLD_H + 40 },

    // === NW RESIDENTIAL ROW (fences & houses, keeping side alley x: 602..644 & street y: 332..428 open) ===
    { type: 'rect', x1: 0, y1: 0, x2: 850, y2: 96 }, // Top row buildings / bicycle / vending machine
    { type: 'rect', x1: 0, y1: 96, x2: 598, y2: 320 }, // 3 NW houses & yards
    { type: 'rect', x1: 646, y1: 96, x2: 842, y2: 320 }, // East NW house & yard
    { type: 'circle', x: 862, y: 326, r: 9 }, // Utility pole at NW corner

    // NW Street Horses & Wagons
    { type: 'rect', x1: 40, y1: 342, x2: 96, y2: 366 }, // Covered wagon wheels/body
    { type: 'ellipse', x: 126, y: 354, rx: 26, ry: 11 }, // Horse pulling covered wagon
    { type: 'ellipse', x: 492, y: 350, rx: 28, ry: 11 }, // Middle street horse
    { type: 'rect', x1: 522, y1: 342, x2: 580, y2: 360 }, // Wooden cart behind horse

    // === WEST MAIN ROW + 喫茶ロンド (aligned to ground behind roofs so you walk BEHIND roofs on y: 350..438!) ===
    { type: 'rect', x1: 0, y1: 454, x2: 146, y2: 688 }, // West house 1 & back fence
    { type: 'ellipse', x: 178, y: 490, rx: 14, ry: 10 }, // Tree trunk between West house 1 & 2 (canopy is walkable behind!)
    { type: 'rect', x1: 156, y1: 500, x2: 196, y2: 688 }, // Side yard fence between house 1 & 2
    { type: 'rect', x1: 196, y1: 454, x2: 386, y2: 688 }, // West house 2 & back fence
    { type: 'circle', x: 398, y: 486, r: 8 }, // Utility pole between house 2 & Tudor house
    { type: 'rect', x1: 410, y1: 460, x2: 626, y2: 688 }, // Tudor house (roof peak 420..460 walkable behind!)
    { type: 'rect', x1: 626, y1: 454, x2: 816, y2: 686 }, // 喫茶ロンド (slate gable roof 390..454 walkable behind!)
    { type: 'rect', x1: 816, y1: 460, x2: 862, y2: 650 }, // Barrels, blue trash can & sign base right of Rondo
    { type: 'circle', x: 402, y: 724, r: 6 }, // Gas lamp left of Tudor
    { type: 'circle', x: 858, y: 724, r: 6 }, // Gas lamp right of Rondo

    // People, Horses, Bicycle & Stagecoach along West Boardwalk & Street
    { type: 'rect', x1: 50, y1: 724, x2: 172, y2: 764 }, // Red Stagecoach body & wheels
    { type: 'rect', x1: 198, y1: 706, x2: 248, y2: 722 }, // Parked bicycle
    { type: 'circle', x: 272, y: 736, r: 9 }, // Man standing on boardwalk
    { type: 'circle', x: 298, y: 738, r: 7 }, // Child next to man
    { type: 'ellipse', x: 600, y: 748, rx: 28, ry: 12 }, // Brown horse on West road
    { type: 'circle', x: 639, y: 752, r: 9 }, // Man next to brown horse
    { type: 'circle', x: 806, y: 710, r: 8 }, // Girl near Rondo sign
    { type: 'circle', x: 826, y: 708, r: 9 }, // Man near Rondo sign
    { type: 'rect', x1: 798, y1: 722, x2: 846, y2: 738 }, // Horse water trough near Rondo
    { type: 'circle', x: 970, y: 574, r: 10 }, // Person in gray coat walking on Central Avenue

    // === EAST SHOPPING STREET (6 shops from BOOKS & PRINTING to ODDITIES & ANTIQUES!) ===
    // Aligned to ground/wall base so upper roofs are walkable behind!
    { type: 'rect', x1: 1068, y1: 478, x2: 1354, y2: 690 }, // BOOKS & PRINTING + Café Lune
    { type: 'rect', x1: 1360, y1: 510, x2: 1502, y2: 690 }, // MUSIC & RECORDS
    { type: 'rect', x1: 1508, y1: 492, x2: 2000, y2: 692 }, // Liquor + Flowers + ODDITIES & ANTIQUES
    { type: 'circle', x: 1018, y: 495, r: 6 }, // Lamp post NW of BOOKS
    { type: 'circle', x: 1018, y: 714, r: 6 }, // Lamp post SW of BOOKS
    { type: 'circle', x: 1048, y: 718, r: 9 }, // Person standing at left corner of BOOKS
    { type: 'circle', x: 1138, y: 696, r: 8 }, // Shopkeeper at BOOKS
    { type: 'rect', x1: 1296, y1: 682, x2: 1352, y2: 704 }, // Café Lune outdoor table & chairs
    { type: 'circle', x: 1435, y: 710, r: 9 }, // Woman standing in front of MUSIC & RECORDS
    { type: 'rect', x1: 1185, y1: 722, x2: 1236, y2: 740 }, // Trough & hitching post on East street
    { type: 'ellipse', x: 1830, y: 750, rx: 28, ry: 12 }, // White horse in front of Antiques
    { type: 'rect', x1: 1866, y1: 740, x2: 1936, y2: 764 }, // Green carriage behind white horse

    // Back of East Shopping Street: Bench, Tree Trunk, Wooden Shed & Embankment
    {
      type: 'poly',
      points: [
        [1254, 408],
        [1268, 392],
        [1304, 418],
        [1290, 434]
      ]
    }, // Tilted wooden bench near tunnel
    { type: 'ellipse', x: 1326, y: 422, rx: 13, ry: 9 }, // Tree trunk behind Café Lune (canopy walkable behind!)
    { type: 'rect', x1: 1338, y1: 416, x2: 1466, y2: 474 }, // Wooden shed base (roof walkable behind!)
    { type: 'rect', x1: 1500, y1: 355, x2: 2000, y2: 428 }, // Railroad embankment & grass slope behind eastern shops

    // === BRICK TUNNEL, ANGLED RIVER BANKS, BRIDGE & NE BANK ===
    // Brick tunnel left embankment (leaves arch opening x: 1125..1240 open!)
    {
      type: 'poly',
      points: [
        [1000, 0],
        [1140, 0],
        [1155, 145],
        [1120, 260],
        [1055, 290],
        [1000, 310]
      ]
    },
    // Brick tunnel right abutment & lower train slope (leaves passage to bridge open!)
    {
      type: 'poly',
      points: [
        [1245, 275],
        [1330, 250],
        [1495, 345],
        [1495, 425],
        [1345, 345],
        [1235, 345]
      ]
    },
    // River Water NW of Wooden Bridge (exact diagonal polygon!)
    {
      type: 'poly',
      points: [
        [1175, 0],
        [1325, 0],
        [1485, 112],
        [1412, 160],
        [1195, 22]
      ]
    },
    // River Water SE of Wooden Bridge (exact diagonal polygon!)
    {
      type: 'poly',
      points: [
        [1536, 165],
        [1695, 248],
        [2000, 246],
        [2000, 338],
        [1642, 338],
        [1482, 212]
      ]
    },
    // NE Riverbank Bench, Trees & Fence
    {
      type: 'poly',
      points: [
        [1614, 62],
        [1628, 46],
        [1662, 70],
        [1648, 86]
      ]
    }, // Wooden bench on NE riverbank
    { type: 'ellipse', x: 1670, y: 62, rx: 14, ry: 10 }, // NE tree trunk 1
    { type: 'ellipse', x: 1732, y: 92, rx: 14, ry: 10 }, // NE tree trunk 2
    { type: 'ellipse', x: 1812, y: 120, rx: 14, ry: 10 }, // NE tree trunk 3
    { type: 'ellipse', x: 1892, y: 120, rx: 14, ry: 10 }, // NE tree trunk 4
    { type: 'ellipse', x: 1962, y: 120, rx: 14, ry: 10 }, // NE tree trunk 5
    { type: 'rect', x1: 1720, y1: 140, x2: 2000, y2: 154 }, // Wooden fence along NE river boardwalk

    // === SW PARK: TREES (trunks only!), BENCHES, DOG, PEOPLE, GAZEBO & FOUNTAIN ===
    // Park Trees (trunks aligned to ground; canopies occlude cleanly behind!)
    { type: 'ellipse', x: 98, y: 902, rx: 14, ry: 10 }, // Top-left park tree trunk
    { type: 'ellipse', x: 30, y: 974, rx: 14, ry: 10 }, // Far-left park tree trunk
    { type: 'ellipse', x: 18, y: 1118, rx: 14, ry: 10 }, // Bottom-left park tree trunk
    { type: 'ellipse', x: 552, y: 902, rx: 14, ry: 10 }, // Top-right park tree trunk
    { type: 'ellipse', x: 552, y: 1118, rx: 14, ry: 10 }, // Bottom-right park tree trunk

    // Park Decorative Hedges & Lamp Posts (wide entrance x: 278..388 kept open!)
    { type: 'rect', x1: 138, y1: 856, x2: 252, y2: 874 }, // Top-left hedge
    { type: 'rect', x1: 416, y1: 856, x2: 512, y2: 874 }, // Top-right hedge
    { type: 'circle', x: 268, y: 882, r: 6 }, // Park lamp NW
    { type: 'circle', x: 398, y: 882, r: 6 }, // Park lamp NE
    { type: 'circle', x: 262, y: 1116, r: 6 }, // Park lamp SW
    { type: 'circle', x: 388, y: 1116, r: 6 }, // Park lamp SE

    // All 5 Park Benches (solid!)
    { type: 'rect', x1: 164, y1: 888, x2: 224, y2: 910 }, // Top-left bench
    { type: 'rect', x1: 440, y1: 888, x2: 500, y2: 910 }, // Top-right bench
    { type: 'rect', x1: 60, y1: 966, x2: 86, y2: 1024 }, // Far-left vertical bench
    { type: 'rect', x1: 168, y1: 1102, x2: 228, y2: 1126 }, // Bottom-left bench
    { type: 'rect', x1: 420, y1: 1102, x2: 480, y2: 1126 }, // Bottom-right bench

    // Park Dog & Park Visitors (smooth circles!)
    { type: 'ellipse', x: 255, y: 912, rx: 12, ry: 8 }, // Cute park dog!
    { type: 'circle', x: 136, y: 940, r: 10 }, // Park man (upper-left)
    { type: 'circle', x: 177, y: 970, r: 10 }, // Park man (mid-left)
    { type: 'circle', x: 195, y: 1012, r: 10 }, // Park woman (lower-left)
    { type: 'circle', x: 432, y: 1064, r: 10 }, // Park woman in dark coat
    { type: 'circle', x: 525, y: 941, r: 10 }, // Park man (right)

    // Park Gazebo (hexagonal polygon footprint; roof is walkable behind!)
    {
      type: 'poly',
      points: [
        [296, 954],
        [364, 954],
        [388, 978],
        [388, 1014],
        [362, 1036],
        [298, 1036],
        [272, 1014],
        [272, 978]
      ]
    },
    // Park Fountain (smooth round ellipse basin!)
    { type: 'ellipse', x: 471, y: 988, rx: 26, ry: 18 },

    // === SW OPERA HOUSE / CINEMA (roof 780..842 walkable behind on main road!) ===
    { type: 'rect', x1: 620, y1: 842, x2: 836, y2: 992 }, // Cinema building footprint
    { type: 'circle', x: 686, y: 1022, r: 10 }, // Man in front of Opera House
    { type: 'circle', x: 772, y: 1020, r: 10 }, // Woman in front of Opera House
    { type: 'rect', x1: 628, y1: 1086, x2: 855, y2: 1126 }, // Crates & barrels south of Opera House

    // === SE AREA: SHIBA INU, COTTAGE, SHERIFF, HORSE, PEOPLE & BRICK BUILDINGS ===
    // 🐕 柴犬 (Shiba Inu on the road/grass between Cottage & Sheriff — smooth ellipse!)
    { type: 'ellipse', x: 1231, y: 812, rx: 14, ry: 9 },

    // SE Cottage (peaked red roof 786..846 walkable behind on main road!)
    { type: 'rect', x1: 1054, y1: 846, x2: 1196, y2: 992 }, // Cottage footprint
    { type: 'rect', x1: 1026, y1: 896, x2: 1054, y2: 945 }, // Barrels/crates left of cottage

    // SE Sheriff / Police Office (roof & chimney 790..846 walkable behind on main road!)
    { type: 'rect', x1: 1294, y1: 846, x2: 1488, y2: 996 }, // Sheriff office footprint
    { type: 'circle', x: 1274, y: 916, r: 9 }, // Wooden post left of Sheriff
    { type: 'circle', x: 1272, y: 988, r: 10 }, // Man in hat left of Sheriff
    { type: 'ellipse', x: 1466, y: 1000, rx: 28, ry: 12 }, // Brown horse tied in front of Sheriff

    // SE Bottom-Row Buildings (roofs 1024..1084 walkable behind on south road!)
    { type: 'rect', x1: 1056, y1: 1084, x2: 1208, y2: 1126 }, // Bottom red-roof house footprint
    { type: 'rect', x1: 1322, y1: 1082, x2: 1474, y2: 1126 }, // Bottom flat-roof building footprint

    // SE Vertical Street & Far-Right Brick Buildings
    { type: 'circle', x: 1602, y: 986, r: 10 }, // Woman in blue dress on SE street
    { type: 'circle', x: 1658, y: 986, r: 10 }, // Man on SE wooden boardwalk
    { type: 'circle', x: 1612, y: 1106, r: 10 }, // Person near bottom of SE street
    { type: 'circle', x: 1660, y: 886, r: 11 }, // Bush on SE boardwalk
    { type: 'circle', x: 1664, y: 924, r: 9 }, // Barrel on SE boardwalk
    // SE Brick Corner Building (chamfered polygon; roof 792..842 walkable behind!)
    {
      type: 'poly',
      points: [
        [1672, 842],
        [1850, 842],
        [1850, 1008],
        [1710, 1008],
        [1672, 976]
      ]
    },
    { type: 'rect', x1: 1668, y1: 1046, x2: 1814, y2: 1126 }, // SE Lower flat-roof building
    { type: 'rect', x1: 1852, y1: 868, x2: 1896, y2: 1056 }, // Fence between brick buildings
    { type: 'rect', x1: 1896, y1: 842, x2: 2000, y2: 1030 }, // SE Far-right brick house (roof 784..842 walkable behind!)
    { type: 'ellipse', x: 1844, y: 1122, rx: 14, ry: 10 } // SE Bottom-right tree trunk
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
      x: 471,
      y: 1005,
      radius: 64,
      label: '⛲ 公園のあずまやと噴水',
      speaker: 'クレールリュヌ公園',
      lines: [
        '六角形の木造あずまやと小さな石の噴水がある、街のみんなの憩いの公園。',
        'ベンチに腰掛けると、隣の劇場から心地よい音楽がかすかに聞こえてくる。'
      ]
    },
    {
      x: 255,
      y: 912,
      radius: 46,
      label: '🐶 公園のワンちゃんをなでる',
      speaker: '公園のワンちゃん',
      lines: ['「わふっ♪（公園の芝生の上でごきげんに尻尾を振っている）」']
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
      x: 1231,
      y: 812,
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
    { name: 'MUSIC & RECORDS', icon: '💿', x: 1432, y: 735, color: '#c96f40' },
    { name: 'OLD RIVER LIQUOR', icon: '🍷', x: 1592, y: 718, color: '#8c623d' },
    { name: '花屋 FLOWERS', icon: '💐', x: 1752, y: 718, color: '#bf4b43' },
    { name: '古い骨董品店', icon: '🏺', x: 1910, y: 718, color: '#594230' },
    { name: 'OPERA / CINEMA', icon: '🎬', x: 730, y: 1018, color: '#9c3e35' },
    { name: 'クレールリュヌ公園', icon: '🌳', x: 425, y: 940, color: '#6d9b56' },
    { name: '保安官・警察署', icon: '⭐', x: 1385, y: 1028, color: '#c79e42' },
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
      x: 1470,
      y: 742,
      speed: 44,
      hair: '#2a262e',
      dress: '#4b6c85',
      hat: '#4a3a2d',
      waypoints: [
        { x: 1290, y: 742 },
        { x: 1520, y: 742 },
        { x: 1520, y: 772 },
        { x: 1290, y: 772 }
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
      y: 718,
      speed: 36,
      hair: '#d8d2c6',
      dress: '#5e4b3c',
      hat: '#3b2e24',
      waypoints: [
        { x: 1845, y: 718 },
        { x: 1965, y: 718 },
        { x: 1965, y: 775 },
        { x: 1845, y: 775 }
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
        { x: 1020, y: 1030 },
        { x: 1020, y: 782 },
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
        { x: 1435, y: 185 },
        { x: 1565, y: 112 },
        { x: 1690, y: 182 },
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
