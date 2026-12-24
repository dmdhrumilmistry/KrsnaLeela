// Warm parchment/gold HUD, circular Vraja minimap, dialogue banner,
// time-of-day badge, controls legend, and mobile touch buttons.

import { COW_PEN, GOKULA, GOVARDHANA, GROVE, SHRINE, riverCenterZ, riverHalfWidth } from '../world/layout.js';

export class Hud {
  constructor(callbacks) {
    this.cb = callbacks;
    this.elObj = document.getElementById('hud-objective');
    this.elTod = document.getElementById('hud-tod');
    this.elDlg = document.getElementById('hud-dialogue');
    this.elTitle = document.getElementById('title-overlay');
    this.elHud = document.getElementById('hud-root');
    this.mapCanvas = document.getElementById('minimap');
    this.mctx = this.mapCanvas?.getContext('2d') || null;

    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.elTitle.classList.add('hidden');
      this.elHud.classList.remove('hidden');
      this.cb.onStart?.();
    });
    document.getElementById('btn-tod')?.addEventListener('click', () => this.cb.onCycleTod?.());
    document.getElementById('btn-flute')?.addEventListener('click', () => this.cb.onFlute?.());
    document.getElementById('btn-mute')?.addEventListener('click', (e) => {
      const muted = this.cb.onToggleMute?.();
      e.currentTarget.textContent = muted ? 'Muted' : 'Audio On';
    });
  }

  hideTitleImmediate() {
    this.elTitle?.classList.add('hidden');
    this.elHud?.classList.remove('hidden');
  }

  update(playerPos, playerYaw, calves, todName, objText, dialogue, showDialogue) {
    if (this.elObj) this.elObj.textContent = objText;
    if (this.elTod) this.elTod.textContent = todName;
    if (this.elDlg) {
      if (showDialogue && dialogue) {
        this.elDlg.textContent = dialogue;
        this.elDlg.classList.remove('hidden');
      } else {
        this.elDlg.classList.add('hidden');
      }
    }
    this.drawMinimap(playerPos, playerYaw, calves);
  }

  drawMinimap(pos, yaw, calves) {
    const ctx = this.mctx;
    if (!ctx) return;
    const W = this.mapCanvas.width;
    const H = this.mapCanvas.height;
    const cx = W * 0.5;
    const cy = H * 0.5;
    const scale = 0.62; // px per meter

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 3, 0, Math.PI * 2);
    ctx.clip();

    // Soft meadow backdrop.
    ctx.fillStyle = '#3f5f36';
    ctx.fillRect(0, 0, W, H);

    // Draw Yamuna river ribbon relative to player.
    ctx.strokeStyle = '#2d7c8f';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = -140; x <= 140; x += 6) {
      const rz = riverCenterZ(x);
      const sx = cx + (x - pos.x) * scale;
      const sy = cy + (rz - pos.z) * scale;
      if (x === -140) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.lineWidth = riverHalfWidth(pos.x) * 2 * scale;
    ctx.stroke();

    const dot = (wx, wz, r, col) => {
      const sx = cx + (wx - pos.x) * scale;
      const sy = cy + (wz - pos.z) * scale;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // Landmarks.
    dot(GOVARDHANA.x, GOVARDHANA.z, GOVARDHANA.r * scale * 0.72, '#6d5846');
    dot(SHRINE.x, SHRINE.z, 5.2, '#f5c650');
    dot(GROVE.x, GROVE.z, GROVE.r * scale * 0.55, '#2b4d24');
    dot(GOKULA.x, GOKULA.z, 11, '#c89566');
    dot(COW_PEN.x, COW_PEN.z, 5.5, '#9d6b3e');

    // Calves.
    for (const c of calves) {
      const p = c.rig.root.position;
      const col = c.mode === 'home' ? '#7ce080' : c.mode === 'follow' ? '#fff0a0' : '#ffcf48';
      dot(p.x, p.z, 3.6, col);
    }

    // Player chevron in center.
    ctx.translate(cx, cy);
    ctx.rotate(-yaw + Math.PI);
    ctx.fillStyle = '#5390ec';
    ctx.strokeStyle = '#fff5da';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Brass border ring.
    ctx.strokeStyle = '#dfba6a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}
