import { INT_W, INT_H } from './state.js';
import { PAL, inkRect, inkRoundRect, drawDropShadow } from './palette.js';
import { drawProtagonist2D, drawNPC2D } from './sprites.js';

/**
 * 2D Storybook Top-Down Illustrated Interior of 喫茶ロンド
 * Matches the user's interior photo + floor plan 1-to-1, with 2F stairs blocked ("2F 準備中")!
 */
export function createInteriorData() {
  const colliders = [
    // Outer walls
    { x1: 0, y1: 0, x2: INT_W, y2: 72 },
    { x1: 0, y1: INT_H - 64, x2: INT_W, y2: INT_H },
    { x1: 0, y1: 0, x2: 52, y2: INT_H },
    { x1: INT_W - 52, y1: 0, x2: INT_W, y2: INT_H },

    // Left crimson velvet booth zone
    { x1: 52, y1: 270, x2: 224, y2: 705 },
    // NW Record player & L-shaped vinyl shelf
    { x1: 52, y1: 72, x2: 215, y2: 265 },
    // Right wooden counter, 5 crimson stools & back-bar
    { x1: 345, y1: 185, x2: INT_W - 52, y2: 655 },
    // Back-right blocked 2F staircase! (player cannot go upstairs)
    { x1: 425, y1: 72, x2: INT_W - 52, y2: 180 }
  ];

  const interactables = [
    {
      x: 325,
      y: 415,
      radius: 82,
      label: '☕ マスターと話す',
      speaker: '喫茶ロンド マスター',
      lines: [
        '「いらっしゃい。『喫茶ロンド』へようこそ。」',
        '「今日も深煎り豆をサイフォンでじっくり淹れてありますよ。赤いソファでもカウンターでも、ゆっくりしていってくださいね。」'
      ]
    },
    {
      x: 235,
      y: 235,
      radius: 75,
      label: '💿 レコードプレーヤーを見る',
      speaker: '喫茶ロンドのレコード',
      lines: [
        'コーナーの棚いっぱいに並んだLPレコードと、静かに回るターンテーブル。',
        'パチパチと温かな針の音にのせて、懐かしいジャズピアノが店内に流れている。'
      ]
    },
    {
      x: 280,
      y: 105,
      radius: 68,
      label: '🚪 お手洗いの扉',
      speaker: 'TOILET',
      lines: ['年季の入った木の扉に「TOILET」のプレート。奥からほんのり石けんの香りがする。']
    },
    {
      x: 425,
      y: 185,
      radius: 76,
      label: '🪜 2階への階段を見る',
      speaker: '2階への階段',
      lines: [
        '奥の隅に2階へと続く木の階段がある。',
        '今は『2F 準備中』の札と赤いロープが掛かっていて、まだ上には上がれないようだ。'
      ]
    },
    {
      x: 285,
      y: 740,
      radius: 72,
      label: '🚪 外（Clairlune）へ出る',
      speaker: '喫茶ロンド',
      lines: ['カランコロン、とドアベルが鳴った。街へ戻りますか？'],
      actionType: 'exit_kissaten'
    }
  ];

  const master = {
    x: 468,
    y: 415,
    dir: 'left',
    hair: '#e0dcd2',
    dress: '#f5eee0',
    walkPhase: 0
  };

  function draw(ctx, state, now) {
    // Rich dark room backdrop
    ctx.fillStyle = '#261911';
    ctx.fillRect(0, 0, INT_W, INT_H);

    // Thick architectural stone/timber border wall (like top-down floor plan!)
    inkRect(ctx, 20, 20, INT_W - 40, INT_H - 40, '#594230', 3);

    // Vertical dark-amber worn wooden floorboards
    const fx = 52;
    const fy = 72;
    const fw = INT_W - 104;
    const fh = INT_H - 136;
    ctx.fillStyle = '#634025';
    ctx.fillRect(fx, fy, fw, fh);

    const plankCols = ['#6b462a', '#5e3c22', '#734d2f', '#57371f'];
    const pw = 18;
    for (let px = fx, i = 0; px < fx + fw; px += pw, i++) {
      ctx.fillStyle = plankCols[i % plankCols.length];
      ctx.fillRect(px, fy, Math.min(pw - 1, fx + fw - px), fh);
      ctx.strokeStyle = 'rgba(32, 18, 8, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, fy);
      ctx.lineTo(px, fy + fh);
      ctx.stroke();
    }

    // Ochre upper back wall strip + walnut wainscoting along top
    inkRect(ctx, fx, 28, fw, 44, '#c7ab6b', 2);
    inkRect(ctx, fx, 60, fw, 14, '#54341e', 1.6);

    // Back wall: TOILET door, framed landscape painting, and BLOCKED 2F staircase!
    inkRect(ctx, 245, 28, 66, 46, '#694126', 2);
    inkRect(ctx, 260, 42, 36, 13, '#f2ead9', 1.2);
    ctx.fillStyle = '#3b2416';
    ctx.font = '800 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOILET', 278, 51);

    // Small framed painting on back wall
    inkRect(ctx, 336, 36, 56, 26, '#c79f4e', 1.6);
    inkRect(ctx, 340, 40, 48, 18, '#7ea38e', 1);

    // Back-Right 2F Wooden Staircase (Blocked!)
    inkRect(ctx, 435, 32, 95, 118, '#4a2e1a', 2);
    for (let s = 0; s < 6; s++) {
      inkRect(ctx, 440, 38 + s * 18, 85, 16, s % 2 === 0 ? '#7d5332' : '#6e4729', 1.4);
    }
    // Velvet rope stanchions + "2F 準備中" wooden plaque blocking stairs!
    ctx.strokeStyle = '#992229';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(436, 158);
    ctx.quadraticCurveTo(482, 168, 530, 158);
    ctx.stroke();
    ctx.fillStyle = '#d9b55c';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    [436, 530].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, 158, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    inkRect(ctx, 452, 146, 62, 20, '#4f301b', 1.8);
    ctx.fillStyle = '#fff3d4';
    ctx.font = '800 10px "M PLUS Rounded 1c", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2F 準備中', 483, 159);

    // NW Corner: L-shaped Vinyl Record Shelf + Spinning LP Turntable!
    inkRect(ctx, 56, 76, 150, 56, '#4d2f1b', 2);
    inkRect(ctx, 56, 76, 54, 128, '#4d2f1b', 2);
    // Colorful vinyl spines packed tightly
    const spCols = ['#d9cfb8', '#8c4234', '#466178', '#c9a65b', '#e6dfd1', '#546e52'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = spCols[i % spCols.length];
      ctx.fillRect(114 + i * 5.5, 82, 4, 42);
    }
    // Console Turntable cabinet
    inkRect(ctx, 58, 206, 86, 62, '#633e23', 2);
    inkRect(ctx, 66, 212, 70, 50, '#362315', 1.6);
    // Spinning Black LP Vinyl Disc with Red Center Label!
    ctx.save();
    ctx.translate(101, 237);
    ctx.rotate(now * 0.0025);
    ctx.fillStyle = '#1a181c';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c43e31';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0.2, 1.4);
    ctx.stroke();
    ctx.restore();

    // Left Side: 2 Crimson Tufted Velvet Booth Sets & Dark Wooden Tables (exact floorplan!)
    function drawCrimsonSofa(sx, sy, facingDown) {
      drawDropShadow(ctx, sx, sy + 4, 156, 52, 8);
      inkRoundRect(ctx, sx, sy, 156, 50, 8, '#8c1d23', 2);
      // Center cushion split & plush backrest highlight
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + 78, sy + 2);
      ctx.lineTo(sx + 78, sy + 48);
      ctx.stroke();
      const backY = facingDown ? sy + 2 : sy + 34;
      inkRoundRect(ctx, sx + 4, backY, 148, 14, 5, '#6e1419', 1.4);
    }
    function drawBoothTable(tx, ty) {
      drawDropShadow(ctx, tx + 2, ty + 6, 134, 62, 6);
      inkRoundRect(ctx, tx, ty, 134, 60, 5, '#784c2c', 2);
      // Napkin holder, coffee cup & menu card
      inkRect(ctx, tx + 8, ty + 18, 14, 24, '#e6dec8', 1.2);
      ctx.fillStyle = '#faf5ea';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(tx + 96, ty + 36, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3b1d0d';
      ctx.beginPath();
      ctx.arc(tx + 96, ty + 36, 4.5, 0, Math.PI * 2);
      ctx.fill();
      inkRect(ctx, tx + 52, ty + 28, 22, 24, '#f0e2c0', 1.2);
    }

    drawCrimsonSofa(60, 278, true);
    drawBoothTable(64, 342);
    drawCrimsonSofa(60, 416, false);
    drawCrimsonSofa(60, 472, true);
    drawBoothTable(64, 536);
    drawCrimsonSofa(60, 610, false);

    // Right Side: Long Gleaming Wooden Bar Counter + 5 Crimson Stools + 3 Siphons + Retro Register!
    // 5 Crimson Velvet Counter Stools
    [250, 330, 410, 490, 570].forEach((cy) => {
      drawDropShadow(ctx, 346, cy - 16, 36, 38, 16);
      ctx.fillStyle = '#8f1d22';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(364, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wooden backrest arc on left side
      ctx.strokeStyle = '#57351e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(364, cy, 19, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    });

    // Main L-shaped Polished Wood Countertop
    drawDropShadow(ctx, 384, 198, 96, 456, 6);
    inkRect(ctx, 386, 192, 68, 452, '#7d502e', 2.2);
    // L-return for Cash Register at South end
    inkRect(ctx, 386, 566, 118, 78, '#7d502e', 2.2);
    // Stainless steel work sink behind counter
    inkRect(ctx, 454, 210, 34, 354, '#aeb5ba', 1.8);
    inkRect(ctx, 459, 255, 24, 38, '#7f878c', 1.5);

    // 3 Glass Coffee Siphons on Counter (glowing warm amber flames!)
    [418, 468, 518].forEach((sy) => {
      inkRect(ctx, 405, sy - 16, 30, 30, '#362315', 1.6);
      ctx.fillStyle = '#ffd06b';
      ctx.beginPath();
      ctx.arc(420, sy - 1, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 248, 232, 0.78)';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(420, sy - 1, 11, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Burlap coffee bean sacks & copper kettles
    [326, 354, 382].forEach((by) => {
      inkRoundRect(ctx, 408, by, 22, 22, 8, '#bfa177', 1.5);
    });

    // Retro Beige Mechanical Cash Register on South L-Return!
    inkRect(ctx, 412, 582, 74, 48, '#d9cca8', 2);
    inkRect(ctx, 420, 590, 34, 32, '#5c5244', 1.4);
    inkRect(ctx, 460, 590, 18, 32, '#efe5ca', 1.4);

    // East Wall Back-Bar Cupboards (Porcelain Cups & Glasses + Coffee Machine!)
    inkRect(ctx, 526, 185, 60, 420, '#57351e', 2.2);
    for (let cy = 210; cy <= 545; cy += 28) {
      ctx.fillStyle = '#faf5ea';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(544, cy, 7.5, 0, Math.PI * 2);
      ctx.arc(566, cy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Espresso / Coffee Machine
    inkRect(ctx, 530, 560, 52, 42, '#99a1a6', 1.8);

    // Master NPC standing warmly behind counter!
    drawNPC2D(ctx, master, false);

    // South Entrance: Colorful Stained-Glass Window Sills, Potted Plants & Doormat!
    inkRect(ctx, 52, INT_H - 64, 178, 42, '#694126', 2);
    inkRect(ctx, 345, INT_H - 64, 242, 42, '#694126', 2);
    // Geometric stained-glass window bands
    const sgCols = ['#d9ad48', '#7b8c42', '#e0b95a', '#c78d36'];
    for (let i = 0; i < 6; i++) {
      inkRect(ctx, 60 + i * 27, INT_H - 34, 25, 14, sgCols[i % sgCols.length], 1.3);
    }
    for (let i = 0; i < 8; i++) {
      inkRect(ctx, 355 + i * 27, INT_H - 34, 25, 14, sgCols[(i + 1) % sgCols.length], 1.3);
    }
    // Potted green plants along front sill
    [102, 162, 396, 460, 540].forEach((px) => {
      ctx.fillStyle = '#5c8f4b';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, INT_H - 48, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Entrance Wooden Door Threshold & Crimson Doormat
    inkRect(ctx, 232, INT_H - 66, 110, 44, '#7a4f2d', 2);
    inkRoundRect(ctx, 244, INT_H - 110, 86, 38, 6, '#94352f', 1.8);

    // Draw Protagonist inside 喫茶ロンド!
    drawProtagonist2D(ctx, state.x, state.y, state.dir, state.walkTimer, state.moving);

    // Warm cozy amber interior glow overlay (counter lamps & siphons!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [
      [420, 468, 145],
      [420, 310, 125],
      [150, 420, 125]
    ].forEach(([gx, gy, gr]) => {
      const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, gr);
      g.addColorStop(0, 'rgba(255, 198, 108, 0.16)');
      g.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  return { colliders, interactables, draw };
}
