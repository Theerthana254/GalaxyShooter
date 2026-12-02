import Phaser from 'phaser';

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  canvasTex.refresh();
}

export function generateGameTextures(scene: Phaser.Scene): void {
  // 1. Player Spaceship ("Vanguard-X")
  createCanvasTexture(scene, 'player-ship', 96, 96, (ctx, w, h) => {
    const cx = w / 2;

    // Subtle engine glow under rear thrusters
    const rearGlow = ctx.createRadialGradient(cx, h * 0.82, 2, cx, h * 0.82, 26);
    rearGlow.addColorStop(0, 'rgba(0, 242, 255, 0.7)');
    rearGlow.addColorStop(0.5, 'rgba(41, 121, 255, 0.25)');
    rearGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rearGlow;
    ctx.beginPath();
    ctx.arc(cx, h * 0.82, 26, 0, Math.PI * 2);
    ctx.fill();

    // Outer swept wings
    const wingGrad = ctx.createLinearGradient(10, 32, w - 10, 82);
    wingGrad.addColorStop(0, '#162856');
    wingGrad.addColorStop(0.5, '#2b4f9e');
    wingGrad.addColorStop(1, '#14224a');

    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx + 12, 34);
    ctx.lineTo(w - 10, 62);
    ctx.lineTo(w - 14, 74);
    ctx.lineTo(cx + 18, 66);
    ctx.lineTo(cx + 14, 80);
    ctx.lineTo(cx - 14, 80);
    ctx.lineTo(cx - 18, 66);
    ctx.lineTo(14, 74);
    ctx.lineTo(10, 62);
    ctx.lineTo(cx - 12, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wingtip laser cannons
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      const wx = cx + side * 31;
      ctx.beginPath();
      ctx.roundRect(wx - 3, 44, 6, 22, 2);
      ctx.fill();
      ctx.stroke();

      // Cannon tip glow
      ctx.fillStyle = '#00f2ff';
      ctx.beginPath();
      ctx.arc(wx, 43, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
    }

    // Inner fuselage armor
    const hullGrad = ctx.createLinearGradient(cx, 8, cx, 82);
    hullGrad.addColorStop(0, '#e0f2fe');
    hullGrad.addColorStop(0.28, '#38bdf8');
    hullGrad.addColorStop(0.65, '#1e3a8a');
    hullGrad.addColorStop(1, '#0f172a');

    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.moveTo(cx, 6);
    ctx.lineTo(cx + 11, 32);
    ctx.lineTo(cx + 14, 74);
    ctx.lineTo(cx + 6, 82);
    ctx.lineTo(cx - 6, 82);
    ctx.lineTo(cx - 14, 74);
    ctx.lineTo(cx - 11, 32);
    ctx.closePath();
    ctx.fill();

    // Neon wing accent stripes
    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, 46);
    ctx.lineTo(cx - 28, 63);
    ctx.moveTo(cx + 12, 46);
    ctx.lineTo(cx + 28, 63);
    ctx.stroke();

    // Specular cockpit canopy
    const canopyGrad = ctx.createLinearGradient(cx, 24, cx, 50);
    canopyGrad.addColorStop(0, '#a5f3fc');
    canopyGrad.addColorStop(0.45, '#0284c7');
    canopyGrad.addColorStop(1, '#0c1b3a');

    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 37, 5.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Canopy highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx - 1.5, 32, 1.8, 5.5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Twin engine thruster nozzles
    for (const offset of [-7, 7]) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx + offset - 3, 78, 6, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx + offset - 2, 81, 4, 3);
    }
  });

  // 2. Player Energy Shield Ring
  createCanvasTexture(scene, 'player-shield', 120, 120, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 34, cx, cy, 56);
    grad.addColorStop(0, 'rgba(0, 242, 255, 0)');
    grad.addColorStop(0.68, 'rgba(0, 242, 255, 0.14)');
    grad.addColorStop(0.88, 'rgba(56, 189, 248, 0.58)');
    grad.addColorStop(1, 'rgba(0, 242, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(165, 243, 252, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // 3. Enemy Tier 1: Scout Drone
  createCanvasTexture(scene, 'enemy-scout', 64, 64, (ctx, w, h) => {
    const cx = w / 2;

    const glow = ctx.createRadialGradient(cx, h * 0.5, 2, cx, h * 0.5, 24);
    glow.addColorStop(0, 'rgba(244, 63, 142, 0.45)');
    glow.addColorStop(1, 'rgba(244, 63, 142, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, h * 0.5, 24, 0, Math.PI * 2);
    ctx.fill();

    const hull = ctx.createLinearGradient(cx, 8, cx, 56);
    hull.addColorStop(0, '#3b155e');
    hull.addColorStop(0.55, '#6d28d9');
    hull.addColorStop(1, '#f43f8e');

    ctx.fillStyle = hull;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, 54); // Nose pointing down
    ctx.lineTo(w - 8, 22);
    ctx.lineTo(w - 14, 14);
    ctx.lineTo(cx + 8, 22);
    ctx.lineTo(cx, 10);
    ctx.lineTo(cx - 8, 22);
    ctx.lineTo(14, 14);
    ctx.lineTo(8, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing sensor eye
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(cx, 33, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, 35, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Enemy Tier 2: Viper Striker
  createCanvasTexture(scene, 'enemy-viper', 78, 78, (ctx, w, h) => {
    const cx = w / 2;

    const glow = ctx.createRadialGradient(cx, h * 0.48, 4, cx, h * 0.48, 32);
    glow.addColorStop(0, 'rgba(139, 92, 246, 0.42)');
    glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, h * 0.48, 32, 0, Math.PI * 2);
    ctx.fill();

    const wingGrad = ctx.createLinearGradient(8, 12, w - 8, 66);
    wingGrad.addColorStop(0, '#1e1b4b');
    wingGrad.addColorStop(0.5, '#5b21b6');
    wingGrad.addColorStop(1, '#1e1b4b');

    // Swept-forward pincer wings
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, 62);
    ctx.lineTo(cx + 12, 42);
    ctx.lineTo(w - 10, 60);
    ctx.lineTo(w - 6, 28);
    ctx.lineTo(cx + 16, 12);
    ctx.lineTo(cx - 16, 12);
    ctx.lineTo(6, 28);
    ctx.lineTo(10, 60);
    ctx.lineTo(cx - 12, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central spine
    const coreGrad = ctx.createLinearGradient(cx, 12, cx, 64);
    coreGrad.addColorStop(0, '#4c1d95');
    coreGrad.addColorStop(0.6, '#db2777');
    coreGrad.addColorStop(1, '#f472b6');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(cx, 66);
    ctx.lineTo(cx + 10, 32);
    ctx.lineTo(cx + 7, 14);
    ctx.lineTo(cx - 7, 14);
    ctx.lineTo(cx - 10, 32);
    ctx.closePath();
    ctx.fill();

    // Energy emitter tips
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#f43f8e';
      ctx.beginPath();
      ctx.arc(cx + side * 29, 57, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core visor
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.ellipse(cx, 36, 4.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Enemy Tier 3: Aegis Cruiser
  createCanvasTexture(scene, 'enemy-cruiser', 104, 104, (ctx, w, h) => {
    const cx = w / 2;

    const glow = ctx.createRadialGradient(cx, h * 0.5, 6, cx, h * 0.5, 44);
    glow.addColorStop(0, 'rgba(59, 130, 246, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, h * 0.5, 44, 0, Math.PI * 2);
    ctx.fill();

    // Heavy twin wing nacelles
    const armorGrad = ctx.createLinearGradient(12, 16, w - 12, 88);
    armorGrad.addColorStop(0, '#0f172a');
    armorGrad.addColorStop(0.5, '#312e81');
    armorGrad.addColorStop(1, '#1e1b4b');

    ctx.fillStyle = armorGrad;
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, 88);
    ctx.lineTo(cx + 18, 70);
    ctx.lineTo(w - 10, 68);
    ctx.lineTo(w - 6, 30);
    ctx.lineTo(cx + 22, 14);
    ctx.lineTo(cx - 22, 14);
    ctx.lineTo(6, 30);
    ctx.lineTo(10, 68);
    ctx.lineTo(cx - 18, 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armor ribs & neon conduits
    ctx.strokeStyle = '#f43f8e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 34);
    ctx.lineTo(18, 60);
    ctx.moveTo(w - 18, 34);
    ctx.lineTo(w - 18, 60);
    ctx.stroke();

    // Central reactor housing
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 14, 22, 28, 52, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing plasma core
    const reactor = ctx.createRadialGradient(cx, 48, 2, cx, 48, 12);
    reactor.addColorStop(0, '#ffffff');
    reactor.addColorStop(0.4, '#f43f8e');
    reactor.addColorStop(1, 'rgba(124, 58, 237, 0)');
    ctx.fillStyle = reactor;
    ctx.beginPath();
    ctx.arc(cx, 48, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Level 5 Boss: Omega Void Leviathan
  createCanvasTexture(scene, 'boss-leviathan', 260, 200, (ctx, w, h) => {
    const cx = w / 2;

    // Singularity aura
    const aura = ctx.createRadialGradient(cx, h * 0.48, 18, cx, h * 0.48, 118);
    aura.addColorStop(0, 'rgba(244, 63, 142, 0.38)');
    aura.addColorStop(0.55, 'rgba(124, 58, 237, 0.22)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, h * 0.48, 118, 0, Math.PI * 2);
    ctx.fill();

    // Massive outer wings
    const wingGrad = ctx.createLinearGradient(10, 25, w - 10, 165);
    wingGrad.addColorStop(0, '#090d24');
    wingGrad.addColorStop(0.35, '#2e1065');
    wingGrad.addColorStop(0.5, '#4c1d95');
    wingGrad.addColorStop(0.65, '#2e1065');
    wingGrad.addColorStop(1, '#090d24');

    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, 176);
    ctx.lineTo(cx + 30, 146);
    ctx.lineTo(cx + 58, 152);
    ctx.lineTo(w - 14, 128);
    ctx.lineTo(w - 6, 56);
    ctx.lineTo(cx + 66, 20);
    ctx.lineTo(cx + 28, 36);
    ctx.lineTo(cx, 14);
    ctx.lineTo(cx - 28, 36);
    ctx.lineTo(cx - 66, 20);
    ctx.lineTo(6, 56);
    ctx.lineTo(14, 128);
    ctx.lineTo(cx - 58, 152);
    ctx.lineTo(cx - 30, 146);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing energy vents & heavy turret pods
    for (const side of [-1, 1]) {
      // Turret pod
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f43f8e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx + side * 68 - 10, 86, 20, 48, 5);
      ctx.fill();
      ctx.stroke();

      // Cannon glow
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(cx + side * 68, 134, 5, 0, Math.PI * 2);
      ctx.fill();

      // Neon rib lines
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + side * 34, 52);
      ctx.lineTo(cx + side * 96, 72);
      ctx.moveTo(cx + side * 32, 74);
      ctx.lineTo(cx + side * 102, 92);
      ctx.stroke();
    }

    // Armored central citadel
    const coreHull = ctx.createLinearGradient(cx, 20, cx, 172);
    coreHull.addColorStop(0, '#1e1b4b');
    coreHull.addColorStop(0.5, '#3b0764');
    coreHull.addColorStop(1, '#1e293b');
    ctx.fillStyle = coreHull;
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, 174);
    ctx.lineTo(cx + 34, 128);
    ctx.lineTo(cx + 38, 46);
    ctx.lineTo(cx, 24);
    ctx.lineTo(cx - 38, 46);
    ctx.lineTo(cx - 34, 128);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central Singularity Core
    const core = ctx.createRadialGradient(cx, 94, 4, cx, 94, 28);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.28, '#f9a8d4');
    core.addColorStop(0.6, '#f43f8e');
    core.addColorStop(1, 'rgba(124, 58, 237, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, 94, 28, 0, Math.PI * 2);
    ctx.fill();

    // Inner core ring
    ctx.strokeStyle = '#fdf4ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, 94, 16, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 7. Asteroids (3 distinct faceted rock variants)
  const asteroidShapes = [
    [
      [0.5, 0.08],
      [0.8, 0.18],
      [0.92, 0.48],
      [0.78, 0.82],
      [0.48, 0.92],
      [0.18, 0.78],
      [0.08, 0.45],
      [0.24, 0.16],
    ],
    [
      [0.46, 0.06],
      [0.76, 0.14],
      [0.94, 0.42],
      [0.86, 0.74],
      [0.54, 0.93],
      [0.22, 0.86],
      [0.07, 0.56],
      [0.18, 0.22],
    ],
    [
      [0.52, 0.08],
      [0.84, 0.24],
      [0.91, 0.56],
      [0.72, 0.88],
      [0.4, 0.9],
      [0.14, 0.72],
      [0.1, 0.36],
      [0.3, 0.12],
    ],
  ];

  asteroidShapes.forEach((pts, idx) => {
    createCanvasTexture(scene, `asteroid-${idx}`, 76, 76, (ctx, w, h) => {
      const rockGrad = ctx.createRadialGradient(w * 0.36, h * 0.32, 4, w * 0.5, h * 0.5, 36);
      rockGrad.addColorStop(0, '#64748b');
      rockGrad.addColorStop(0.55, '#334155');
      rockGrad.addColorStop(1, '#0f172a');

      ctx.fillStyle = rockGrad;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Craters
      const craters = [
        { x: w * 0.42, y: h * 0.38, r: 7 },
        { x: w * 0.62, y: h * 0.58, r: 5 },
        { x: w * 0.34, y: h * 0.64, r: 4 },
      ];
      for (const c of craters) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  });

  // 8. Player Laser Bolt
  createCanvasTexture(scene, 'bullet-player', 22, 48, (ctx, w, h) => {
    const cx = w / 2;
    const glow = ctx.createRadialGradient(cx, h / 2, 2, cx, h / 2, 18);
    glow.addColorStop(0, 'rgba(0, 242, 255, 0.95)');
    glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
    glow.addColorStop(1, 'rgba(0, 242, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Core beam
    const beam = ctx.createLinearGradient(cx, 6, cx, h - 6);
    beam.addColorStop(0, '#ffffff');
    beam.addColorStop(0.4, '#67e8f9');
    beam.addColorStop(1, '#0284c7');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.roundRect(cx - 2.6, 7, 5.2, h - 14, 3);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(cx - 1.3, 9, 2.6, h - 22, 2);
    ctx.fill();
  });

  // 9. Enemy Plasma Orb
  createCanvasTexture(scene, 'bullet-enemy', 26, 26, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 12);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.32, '#fda4af');
    grad.addColorStop(0.62, '#f43f8e');
    grad.addColorStop(1, 'rgba(244, 63, 142, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // 10. Boss Singularity Orb
  createCanvasTexture(scene, 'bullet-boss', 34, 34, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, '#f0abfc');
    grad.addColorStop(0.6, '#c026d3');
    grad.addColorStop(1, 'rgba(124, 58, 237, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  });

  // 11. Power-Ups (Spread, Rapid, Shield)
  const powerupDefs: Array<{
    key: string;
    color: string;
    glow: string;
    label: string;
  }> = [
    { key: 'powerup-spread', color: '#00f2ff', glow: 'rgba(0, 242, 255, 0.5)', label: 'S' },
    { key: 'powerup-rapid', color: '#a855f7', glow: 'rgba(168, 85, 247, 0.5)', label: 'R' },
    { key: 'powerup-shield', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.55)', label: '+' },
  ];

  for (const def of powerupDefs) {
    createCanvasTexture(scene, def.key, 48, 48, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;

      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 22);
      aura.addColorStop(0, def.glow);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      // Hexagonal core
      ctx.fillStyle = '#090d24';
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(angle) * 15;
        const py = cy + Math.sin(angle) * 15;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner glyph
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 2;
      if (def.label === 'S') {
        // Triple fan rays
        ctx.beginPath();
        ctx.moveTo(cx, cy + 7);
        ctx.lineTo(cx, cy - 7);
        ctx.moveTo(cx, cy + 5);
        ctx.lineTo(cx - 7, cy - 5);
        ctx.moveTo(cx, cy + 5);
        ctx.lineTo(cx + 7, cy - 5);
        ctx.stroke();
      } else if (def.label === 'R') {
        // Lightning bolt
        ctx.beginPath();
        ctx.moveTo(cx + 2, cy - 8);
        ctx.lineTo(cx - 5, cy + 1);
        ctx.lineTo(cx, cy + 1);
        ctx.lineTo(cx - 2, cy + 8);
        ctx.lineTo(cx + 5, cy - 1);
        ctx.lineTo(cx, cy - 1);
        ctx.closePath();
        ctx.fill();
      } else {
        // Shield crest
        ctx.beginPath();
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx + 7, cy - 4);
        ctx.lineTo(cx + 5, cy + 4);
        ctx.lineTo(cx, cy + 8);
        ctx.lineTo(cx - 5, cy + 4);
        ctx.lineTo(cx - 7, cy - 4);
        ctx.closePath();
        ctx.stroke();
      }
    });
  }

  // 12. Particle Glow
  createCanvasTexture(scene, 'particle-glow', 32, 32, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 15);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.65)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();
  });

  // 13. Particle Spark
  createCanvasTexture(scene, 'particle-spark', 20, 20, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 9);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.8)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });

  // 14. Star Dot
  createCanvasTexture(scene, 'star-dot', 16, 16, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 7);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, 'rgba(200, 235, 255, 0.6)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 15. Nebula Glow Cloud
  createCanvasTexture(scene, 'nebula-blob', 256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 126);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.fill();
  });
}
