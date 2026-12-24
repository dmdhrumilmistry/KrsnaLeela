// Lightweight circle + AABB collision world for obstacles and camera raycasts.

export class Collider {
  constructor() {
    this.circles = []; // { x, z, r, yMin, yMax }
    this.boxes = [];   // { minX, maxX, minZ, maxZ, yMin, yMax }
  }

  addCircle(x, z, r, yMin = -100, yMax = 200) {
    this.circles.push({ x, z, r, yMin, yMax });
  }

  addBox(cx, cz, hw, hd, yMin = -100, yMax = 200) {
    this.boxes.push({
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd,
      yMin,
      yMax,
    });
  }

  pushOut(pos, radius = 0.45) {
    const py = pos.y;
    for (const c of this.circles) {
      if (py < c.yMin - 1 || py > c.yMax) continue;
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const minD = c.r + radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD) {
        const d = Math.sqrt(d2) || 0.001;
        pos.x = c.x + (dx / d) * minD;
        pos.z = c.z + (dz / d) * minD;
      }
    }
    for (const b of this.boxes) {
      if (py < b.yMin - 1 || py > b.yMax) continue;
      const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        if (d2 > 1e-6) {
          const d = Math.sqrt(d2);
          pos.x = cx + (dx / d) * radius;
          pos.z = cz + (dz / d) * radius;
        } else {
          // Inside box: push out along nearest face.
          const dl = pos.x - b.minX;
          const dr = b.maxX - pos.x;
          const df = pos.z - b.minZ;
          const db = b.maxZ - pos.z;
          const m = Math.min(dl, dr, df, db);
          if (m === dl) pos.x = b.minX - radius;
          else if (m === dr) pos.x = b.maxX + radius;
          else if (m === df) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }
  }

  raycast(ox, oy, oz, dx, dy, dz, maxT) {
    let best = maxT;
    let hit = false;
    for (const b of this.boxes) {
      if (oy < b.yMin || oy > b.yMax) continue;
      const invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e9;
      const invZ = Math.abs(dz) > 1e-6 ? 1 / dz : 1e9;
      const t1 = (b.minX - ox) * invX;
      const t2 = (b.maxX - ox) * invX;
      const t3 = (b.minZ - oz) * invZ;
      const t4 = (b.maxZ - oz) * invZ;
      const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
      const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));
      if (tmax >= 0 && tmin <= tmax && tmin > 0 && tmin < best) {
        best = tmin;
        hit = true;
      }
    }
    return hit ? best : null;
  }
}
