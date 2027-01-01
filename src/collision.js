// Multi-shape 2D collision engine supporting rect, circle, ellipse, and general polygons
// with smooth normal push-out so the player glides cleanly around curves and diagonal edges.

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-9) return [ax, ay];
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  return [ax + abx * t, ay + aby * t];
}

// Returns [pushX, pushY] to move circle (px, py, r) cleanly out of collider c, or null if not colliding.
function getPushOut(px, py, r, c) {
  const type = c.type || 'rect';

  if (type === 'rect') {
    const cx = clamp(px, c.x1, c.x2);
    const cy = clamp(py, c.y1, c.y2);
    const dx = px - cx;
    const dy = py - cy;
    const d2 = dx * dx + dy * dy;

    if (d2 === 0) {
      // Center is inside rect: push out through the nearest edge
      const dLeft = px - c.x1;
      const dRight = c.x2 - px;
      const dTop = py - c.y1;
      const dBottom = c.y2 - py;
      const m = Math.min(dLeft, dRight, dTop, dBottom);
      if (m === dLeft) return [-(dLeft + r), 0];
      if (m === dRight) return [dRight + r, 0];
      if (m === dTop) return [0, -(dTop + r)];
      return [0, dBottom + r];
    }
    if (d2 < r * r) {
      const d = Math.sqrt(d2);
      const overlap = r - d;
      return [(dx / d) * overlap, (dy / d) * overlap];
    }
    return null;
  }

  if (type === 'circle') {
    const dx = px - c.x;
    const dy = py - c.y;
    const minD = c.r + r;
    const d2 = dx * dx + dy * dy;
    if (d2 < minD * minD) {
      const d = Math.sqrt(d2);
      if (d < 1e-6) return [minD, 0];
      const overlap = minD - d;
      return [(dx / d) * overlap, (dy / d) * overlap];
    }
    return null;
  }

  if (type === 'ellipse') {
    const erx = c.rx + r;
    const ery = c.ry + r;
    const ux = (px - c.x) / erx;
    const uy = (py - c.y) / ery;
    const u2 = ux * ux + uy * uy;
    if (u2 < 1) {
      const u = Math.sqrt(u2);
      if (u < 1e-6) return [0, ery];
      const tx = c.x + (ux / u) * erx;
      const ty = c.y + (uy / u) * ery;
      return [tx - px, ty - py];
    }
    return null;
  }

  if (type === 'poly') {
    const pts = c.points;
    let bestD2 = Infinity;
    let bestCx = px;
    let bestCy = py;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [cx, cy] = closestPointOnSegment(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      const dx = px - cx;
      const dy = py - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestCx = cx;
        bestCy = cy;
      }
    }
    const inside = pointInPolygon(px, py, pts);
    if (inside) {
      const dx = bestCx - px;
      const dy = bestCy - py;
      const d = Math.hypot(dx, dy);
      if (d < 1e-6) return [0, r];
      return [(dx / d) * (d + r), (dy / d) * (d + r)];
    }
    if (bestD2 < r * r) {
      const d = Math.sqrt(bestD2);
      if (d < 1e-6) return [0, r];
      const overlap = r - d;
      return [((px - bestCx) / d) * overlap, ((py - bestCy) / d) * overlap];
    }
    return null;
  }

  return null;
}

export function isCollidingAny(px, py, colliders, r = 10) {
  for (let i = 0; i < colliders.length; i++) {
    if (getPushOut(px, py, r, colliders[i]) !== null) return true;
  }
  return false;
}

// Smoothly moves (oldX, oldY) -> (oldX + dx, oldY + dy) with iterative surface sliding.
export function resolveMovement(oldX, oldY, dx, dy, colliders, r = 10) {
  let nx = oldX + dx;
  let ny = oldY + dy;

  for (let iter = 0; iter < 4; iter++) {
    let pushed = false;
    for (let i = 0; i < colliders.length; i++) {
      const push = getPushOut(nx, ny, r, colliders[i]);
      if (push) {
        nx += push[0];
        ny += push[1];
        pushed = true;
      }
    }
    if (!pushed) break;
  }

  // Guard against pinching through tight acute corners: if still overlapping, fall back to axis-separated move
  if (isCollidingAny(nx, ny, colliders, r - 0.5)) {
    let fx = oldX;
    let fy = oldY;
    if (!isCollidingAny(oldX + dx, oldY, colliders, r)) fx = oldX + dx;
    if (!isCollidingAny(fx, oldY + dy, colliders, r)) fy = oldY + dy;
    return [fx, fy];
  }

  return [nx, ny];
}
