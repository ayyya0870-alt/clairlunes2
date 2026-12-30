import { INT_CROP_X, INT_CROP_Y, INT_W, INT_H } from './state.js';
import { PAL, inkRect } from './palette.js';
import { drawProtagonist2D, drawNPC2D } from './sprites.js';

/**
 * High-Res Illustrated Top-Down Interior of 喫茶ロンド!
 * Powered directly by the user's rondo-interior.jpg (cropped cleanly to the room: x 185..995, y 155..1340).
 * Coordinates below are in cropped interior space (0..810 x 0..1185):
 *   x_local = x_raw - 185
 *   y_local = y_raw - 155
 */
export function createInteriorData() {
  const intImg = new Image();
  let intReady = false;
  intImg.onload = () => {
    intReady = true;
  };
  intImg.src = './maps/rondo-interior.jpg';

  const colliders = [
    // Outer room walls (derived directly from grid-rondo.jpg!)
    { x1: 0, y1: 0, x2: INT_W, y2: 145 },          // North back wall (raw y <= 300)
    { x1: 0, y1: 1038, x2: INT_W, y2: INT_H },     // South entrance wall (raw y >= 1193)
    { x1: 0, y1: 0, x2: 75, y2: INT_H },           // West wall (raw x <= 260)
    { x1: 725, y1: 0, x2: INT_W, y2: INT_H },      // East wall (raw x >= 910)

    // Left Crimson Velvet Booths + Tables + NW Record Player & L-Shelf (raw x 260..478)
    { x1: 75, y1: 145, x2: 295, y2: 1038 },

    // Right Bar Counter + 5 Crimson Stools + L-Register + Back-Bar (raw x 576..910, y 375..1068)
    { x1: 390, y1: 222, x2: 725, y2: 915 },

    // Back-Right 2F Staircase (BLOCKED — player cannot go upstairs! raw x 750..910, y 155..375)
    { x1: 565, y1: 0, x2: 725, y2: 222 }
  ];

  const interactables = [
    {
      x: 365,
      y: 510,
      radius: 95,
      label: '☕ マスターと話す',
      speaker: '喫茶ロンド マスター',
      lines: [
        '「いらっしゃい。『喫茶ロンド』へようこそ。」',
        '「今日も深煎り豆をサイフォンでじっくり淹れてありますよ。赤いソファでもカウンターでも、ゆっくりしていってくださいね。」'
      ]
    },
    {
      x: 305,
      y: 295,
      radius: 85,
      label: '💿 レコードプレーヤーを見る',
      speaker: '喫茶ロンドのレコード',
      lines: [
        'コーナーの棚いっぱいに並んだLPレコードと、静かに回るターンテーブル。',
        'パチパチと温かな針の音にのせて、懐かしいジャズピアノが店内に流れている。'
      ]
    },
    {
      x: 345,
      y: 165,
      radius: 75,
      label: '🚪 お手洗いの扉',
      speaker: 'TOILET',
      lines: ['年季の入った木の扉。奥からほんのり石けんの香りがする。']
    },
    {
      x: 545,
      y: 180,
      radius: 88,
      label: '🪜 2階への階段を見る',
      speaker: '2階への階段',
      lines: [
        '奥の隅に2階へと続く木の階段がある。',
        '今は『2F 準備中』の札と赤いロープが掛かっていて、まだ上には上がれないようだ。'
      ]
    },
    {
      x: 365,
      y: 1015,
      radius: 88,
      label: '🚪 外（Clairlune）へ出る',
      speaker: '喫茶ロンド',
      lines: ['カランコロン、とドアベルが鳴った。街へ戻りますか？'],
      actionType: 'exit_kissaten'
    }
  ];

  // Master NPC standing warmly behind the counter (raw x ~795 -> local 610, raw y ~665 -> local 510)
  const master = {
    x: 602,
    y: 515,
    dir: 'left',
    hair: '#e0dcd2',
    dress: '#f5eee0',
    walkPhase: 0
  };

  function draw(ctx, state, now) {
    ctx.fillStyle = '#231710';
    ctx.fillRect(0, 0, INT_W, INT_H);

    if (intReady) {
      // Draw the user's crisp illustrated top-down Kissa Rondo interior!
      ctx.drawImage(intImg, INT_CROP_X, INT_CROP_Y, INT_W, INT_H, 0, 0, INT_W, INT_H);
    }

    // Subtle animated spinning vinyl glint right on the NW turntable (raw 320, 448 -> local 135, 293)
    ctx.save();
    ctx.translate(135, 293);
    ctx.rotate(now * 0.0024);
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0.2, 1.35);
    ctx.stroke();
    ctx.restore();

    // Gentle warm amber flame pulse on the 3 glass coffee siphons on the counter (local x 536, y 595/645/695)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [590, 642, 694].forEach((sy, i) => {
      const f = 0.75 + 0.25 * Math.sin(now * 0.008 + i * 1.9);
      const g = ctx.createRadialGradient(536, sy, 2, 536, sy, 28);
      g.addColorStop(0, `rgba(255, 210, 115, ${0.42 * f})`);
      g.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(536, sy, 28, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Crimson Velvet Rope & "2F 準備中" wooden plaque blocking the back-right 2F staircase!
    // (raw x 755..845 -> local 570..660, raw y 315 -> local 160)
    ctx.save();
    ctx.strokeStyle = '#992229';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(570, 160);
    ctx.quadraticCurveTo(615, 174, 662, 160);
    ctx.stroke();
    ctx.fillStyle = '#e0bc5f';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.8;
    [570, 662].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, 160, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    inkRect(ctx, 582, 148, 68, 22, '#4f301b', 2);
    ctx.fillStyle = '#fff3d4';
    ctx.font = '800 11px "M PLUS Rounded 1c", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2F 準備中', 616, 160);
    ctx.restore();

    // Master NPC standing warmly behind the counter
    drawNPC2D(ctx, master, false, 1.32);

    // Protagonist inside 喫茶ロンド (scaled nicely to match the interior floorplan!)
    drawProtagonist2D(ctx, state.x, state.y, state.dir, state.walkTimer, state.moving, 1.38);
  }

  return { colliders, interactables, draw };
}
