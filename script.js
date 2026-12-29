(function () {
  "use strict";

  const canvas = document.getElementById("frescoCanvas");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;  // 900
  const H = canvas.height; // 600
  const RIVER_TOP = 472;
  const QUAY_TOP = 434;

  // Deterministic PRNG so plaster cracks, grain, and stone blocks stay consistent
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Offscreen static backdrop (parchment, fresco plaster, craquelure, scaffold, stone quay)
  const backdrop = document.createElement("canvas");
  backdrop.width = W;
  backdrop.height = H;
  const bctx = backdrop.getContext("2d");

  function buildParchmentBase(c) {
    const rand = mulberry32(1492);

    // Warm base parchment / lime plaster gradient
    const bg = c.createRadialGradient(W * 0.48, H * 0.38, 60, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, "#f2e4c6");
    bg.addColorStop(0.5, "#e5cfa4");
    bg.addColorStop(0.82, "#cfb17d");
    bg.addColorStop(1, "#aa8856");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // Soft sky fresco wash (muted lapis / warm ivory)
    const sky = c.createLinearGradient(0, 0, 0, QUAY_TOP);
    sky.addColorStop(0, "rgba(182, 168, 136, 0.25)");
    sky.addColorStop(0.45, "rgba(218, 198, 158, 0.14)");
    sky.addColorStop(1, "rgba(176, 138, 86, 0.24)");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, QUAY_TOP);

    // Mottled watercolor plaster patches
    for (let i = 0; i < 65; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 35 + rand() * 110;
      const warm = rand() > 0.4;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(
        0,
        warm
          ? `rgba(154, 112, 62, ${0.03 + rand() * 0.05})`
          : `rgba(255, 246, 224, ${0.04 + rand() * 0.06})`
      );
      g.addColorStop(1, "rgba(154, 112, 62, 0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }

    // Fine parchment fiber speckles
    for (let i = 0; i < 1600; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const s = 0.7 + rand() * 1.6;
      const alpha = 0.03 + rand() * 0.08;
      c.fillStyle = rand() > 0.45 ? `rgba(88, 60, 32, ${alpha})` : `rgba(255, 248, 232, ${alpha})`;
      c.fillRect(x, y, s, s);
    }

    // Distant ochre Tuscan hills (very faint fresco underpainting)
    c.save();
    c.fillStyle = "rgba(158, 132, 92, 0.16)";
    c.beginPath();
    c.moveTo(0, QUAY_TOP);
    c.bezierCurveTo(140, 330, 260, 355, 390, 392);
    c.bezierCurveTo(540, 340, 720, 322, W, 386);
    c.lineTo(W, QUAY_TOP);
    c.closePath();
    c.fill();

    c.strokeStyle = "rgba(104, 76, 44, 0.18)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 395);
    c.bezierCurveTo(180, 345, 310, 372, 460, 398);
    c.bezierCurveTo(610, 356, 760, 342, W, 394);
    c.stroke();
    c.restore();

    // Faint Renaissance drafting / geometric construction lines
    c.save();
    c.strokeStyle = "rgba(130, 82, 46, 0.12)";
    c.lineWidth = 0.8;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.moveTo(450, 24);
    c.lineTo(450, QUAY_TOP);
    c.moveTo(24, 238);
    c.lineTo(W - 24, 238);
    c.stroke();

    c.setLineDash([]);
    c.beginPath();
    c.arc(450, 238, 185, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  function drawWoodBeam(c, x, y, w, h, vertical, seed) {
    const rand = mulberry32(seed);
    c.save();

    // Drop shadow onto plaster behind the timber
    c.fillStyle = "rgba(56, 34, 16, 0.22)";
    c.fillRect(x + 4, y + 4, w, h);

    // Base timber gradient
    const g = vertical
      ? c.createLinearGradient(x, y, x + w, y)
      : c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#7c5330");
    g.addColorStop(0.28, "#9b6d41");
    g.addColorStop(0.65, "#835833");
    g.addColorStop(1, "#5c3b20");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);

    // Wood grain lines
    c.strokeStyle = "rgba(48, 28, 12, 0.34)";
    c.lineWidth = 0.9;
    const count = vertical ? Math.max(3, Math.floor(w / 5)) : Math.max(3, Math.floor(h / 5));
    for (let i = 1; i < count; i++) {
      c.beginPath();
      if (vertical) {
        const gx = x + (w / count) * i + (rand() - 0.5) * 2;
        c.moveTo(gx, y);
        c.bezierCurveTo(
          gx + (rand() - 0.5) * 3,
          y + h * 0.33,
          gx + (rand() - 0.5) * 3,
          y + h * 0.66,
          gx + (rand() - 0.5) * 2,
          y + h
        );
      } else {
        const gy = y + (h / count) * i + (rand() - 0.5) * 2;
        c.moveTo(x, gy);
        c.bezierCurveTo(
          x + w * 0.33,
          gy + (rand() - 0.5) * 3,
          x + w * 0.66,
          gy + (rand() - 0.5) * 3,
          x + w,
          gy + (rand() - 0.5) * 2
        );
      }
      c.stroke();
    }

    // Subtle sepia ink hatching on shaded edge
    c.strokeStyle = "rgba(42, 24, 10, 0.28)";
    c.lineWidth = 0.8;
    if (vertical) {
      for (let yy = y + 6; yy < y + h - 4; yy += 8) {
        c.beginPath();
        c.moveTo(x + w - 7, yy);
        c.lineTo(x + w - 1, yy + 4);
        c.stroke();
      }
    } else {
      for (let xx = x + 6; xx < x + w - 4; xx += 9) {
        c.beginPath();
        c.moveTo(xx, y + h - 6);
        c.lineTo(xx + 4, y + h - 1);
        c.stroke();
      }
    }

    // Sepia ink outline
    c.strokeStyle = "#3c2411";
    c.lineWidth = 1.4;
    c.strokeRect(x, y, w, h);

    // Warm highlight edge
    c.strokeStyle = "rgba(244, 219, 173, 0.35)";
    c.lineWidth = 1;
    c.beginPath();
    if (vertical) {
      c.moveTo(x + 1.5, y + 1);
      c.lineTo(x + 1.5, y + h - 1);
    } else {
      c.moveTo(x + 1, y + 1.5);
      c.lineTo(x + w - 1, y + 1.5);
    }
    c.stroke();

    c.restore();
  }

  function drawDiagonalBrace(c, x1, y1, x2, y2, thickness) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    c.save();
    c.translate(x1, y1);
    c.rotate(angle);

    // Shadow
    c.fillStyle = "rgba(52, 32, 14, 0.2)";
    c.fillRect(0, -thickness / 2 + 4, len, thickness);

    const g = c.createLinearGradient(0, -thickness / 2, 0, thickness / 2);
    g.addColorStop(0, "#91633a");
    g.addColorStop(0.6, "#754d2b");
    g.addColorStop(1, "#55351b");
    c.fillStyle = g;
    c.fillRect(0, -thickness / 2, len, thickness);

    // Center grain line
    c.strokeStyle = "rgba(44, 26, 12, 0.32)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(4, -2);
    c.lineTo(len - 4, -1);
    c.moveTo(4, 3);
    c.lineTo(len - 4, 2);
    c.stroke();

    c.strokeStyle = "#3c2411";
    c.lineWidth = 1.3;
    c.strokeRect(0, -thickness / 2, len, thickness);

    c.restore();
  }

  function drawRopeLashing(c, cx, cy, size) {
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = "#d4b47c";
    c.lineWidth = 2.6;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(-size, -size + i * 3);
      c.lineTo(size, size + i * 3);
      c.stroke();
    }
    c.strokeStyle = "#5c4223";
    c.lineWidth = 0.85;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(-size, -size + i * 3 + 1.2);
      c.lineTo(size, size + i * 3 + 1.2);
      c.stroke();
    }
    c.strokeStyle = "#c9a76e";
    c.lineWidth = 2.4;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(size, -size + i * 3);
      c.lineTo(-size, size + i * 3);
      c.stroke();
    }
    c.restore();
  }

  function drawWoodenPeg(c, x, y) {
    c.save();
    c.fillStyle = "#4c3018";
    c.beginPath();
    c.arc(x, y, 3.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#a87e4e";
    c.beginPath();
    c.arc(x - 0.7, y - 0.7, 1.4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function buildWoodenScaffold(c) {
    // Upper background diagonal braces
    drawDiagonalBrace(c, 118, 92, 266, 252, 13);
    drawDiagonalBrace(c, 266, 92, 118, 252, 13);
    drawDiagonalBrace(c, 634, 92, 782, 252, 13);
    drawDiagonalBrace(c, 782, 92, 634, 252, 13);

    // Lower diagonal braces flanking the central working bay
    drawDiagonalBrace(c, 118, 260, 266, 434, 14);
    drawDiagonalBrace(c, 634, 434, 782, 260, 14);
    // Short corner knee braces in central bay
    drawDiagonalBrace(c, 268, 136, 338, 86, 12);
    drawDiagonalBrace(c, 632, 136, 562, 86, 12);

    // Vertical main timber uprights
    const posts = [
      { x: 102, w: 26, seed: 101 },
      { x: 254, w: 24, seed: 202 },
      { x: 622, w: 24, seed: 303 },
      { x: 772, w: 26, seed: 404 }
    ];
    for (const p of posts) {
      drawWoodBeam(c, p.x, 42, p.w, QUAY_TOP - 40, true, p.seed);
    }

    // Horizontal crossbeams & catwalk ledges
    drawWoodBeam(c, 64, 76, W - 128, 22, false, 505);     // top header beam
    drawWoodBeam(c, 74, 248, 222, 18, false, 606);        // left mid-deck
    drawWoodBeam(c, W - 296, 248, 222, 18, false, 707);   // right mid-deck

    // Subtle mid-span tie beam behind the center bay
    c.save();
    c.globalAlpha = 0.85;
    drawWoodBeam(c, 276, 178, 348, 14, false, 808);
    c.restore();

    // Wooden catwalk planks protruding slightly on left & right bays
    const drawPlank = (x, y, w) => {
      c.save();
      c.fillStyle = "#a27748";
      c.fillRect(x, y, w, 7);
      c.strokeStyle = "#3e2612";
      c.lineWidth = 1;
      c.strokeRect(x, y, w, 7);
      c.restore();
    };
    drawPlank(68, 241, 232);
    drawPlank(W - 300, 241, 232);

    // Rope lashings at key structural joints
    const lashings = [
      [115, 87], [266, 87], [634, 87], [785, 87],
      [115, 257], [266, 257], [634, 257], [785, 257]
    ];
    for (const [lx, ly] of lashings) {
      drawRopeLashing(c, lx, ly, 11);
    }

    // Wooden pegs on lower beam joints
    drawWoodenPeg(c, 266, 134);
    drawWoodenPeg(c, 634, 134);
    drawWoodenPeg(c, 266, 412);
    drawWoodenPeg(c, 634, 412);
  }

  function buildStoneQuay(c) {
    const rand = mulberry32(1504);

    // Masonry wall between QUAY_TOP and RIVER_TOP
    const qg = c.createLinearGradient(0, QUAY_TOP, 0, RIVER_TOP);
    qg.addColorStop(0, "#b89f78");
    qg.addColorStop(0.35, "#9c825c");
    qg.addColorStop(1, "#6f593c");
    c.fillStyle = qg;
    c.fillRect(0, QUAY_TOP, W, RIVER_TOP - QUAY_TOP);

    // Stone block courses
    const rows = [
      { y: QUAY_TOP + 8, h: 15, offset: 0 },
      { y: QUAY_TOP + 23, h: 15, offset: 26 }
    ];
    c.strokeStyle = "rgba(56, 38, 20, 0.55)";
    c.lineWidth = 1;
    for (const row of rows) {
      let x = -row.offset;
      while (x < W) {
        const bw = 46 + Math.floor(rand() * 24);
        const shade = (rand() - 0.5) * 18;
        c.fillStyle = `rgba(${168 + shade}, ${142 + shade}, ${104 + shade}, 0.45)`;
        c.fillRect(x, row.y, bw, row.h);
        c.strokeRect(x, row.y, bw, row.h);
        x += bw;
      }
    }

    // Carved coping ledge along top of quay
    c.fillStyle = "#cbb38c";
    c.fillRect(0, QUAY_TOP - 2, W, 10);
    c.strokeStyle = "#4d351e";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(0, QUAY_TOP - 2);
    c.lineTo(W, QUAY_TOP - 2);
    c.moveTo(0, QUAY_TOP + 8);
    c.lineTo(W, QUAY_TOP + 8);
    c.stroke();

    // Small arched drainage/sluice openings in the stone wall
    const arches = [190, 450, 710];
    for (const ax of arches) {
      c.save();
      c.fillStyle = "#3c2e20";
      c.beginPath();
      c.moveTo(ax - 18, RIVER_TOP);
      c.lineTo(ax - 18, RIVER_TOP - 11);
      c.arc(ax, RIVER_TOP - 11, 18, Math.PI, 0, false);
      c.lineTo(ax + 18, RIVER_TOP);
      c.closePath();
      c.fill();
      c.strokeStyle = "#4d351e";
      c.lineWidth = 1.2;
      c.stroke();
      c.restore();
    }

    // Dark waterline moss/dampness band
    const damp = c.createLinearGradient(0, RIVER_TOP - 12, 0, RIVER_TOP);
    damp.addColorStop(0, "rgba(46, 54, 40, 0)");
    damp.addColorStop(1, "rgba(40, 52, 38, 0.45)");
    c.fillStyle = damp;
    c.fillRect(0, RIVER_TOP - 12, W, 12);
  }

  function buildCraquelure(c) {
    const rand = mulberry32(1519);
    c.save();
    c.strokeStyle = "rgba(82, 54, 28, 0.14)";
    c.lineWidth = 0.7;
    for (let i = 0; i < 28; i++) {
      let x = rand() * W;
      let y = rand() * (QUAY_TOP + 20);
      c.beginPath();
      c.moveTo(x, y);
      const segs = 3 + Math.floor(rand() * 5);
      for (let s = 0; s < segs; s++) {
        x += (rand() - 0.5) * 34;
        y += (rand() - 0.5) * 28;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();
  }

  // Build static fresco layers once
  buildParchmentBase(bctx);
  buildWoodenScaffold(bctx);
  buildStoneQuay(bctx);
  buildCraquelure(bctx);

  // Subtle floating dust motes in the warm fresco light
  const moteRand = mulberry32(2026);
  const motes = Array.from({ length: 24 }, () => ({
    x: 40 + moteRand() * (W - 80),
    y: 40 + moteRand() * (QUAY_TOP - 60),
    r: 0.9 + moteRand() * 1.5,
    vx: 4 + moteRand() * 7,
    vy: (moteRand() - 0.5) * 3,
    phase: moteRand() * Math.PI * 2
  }));

  function drawRiverChannel(t) {
    const waterH = H - RIVER_TOP;

    // Fresco verdigris / cerulean river wash
    const wg = ctx.createLinearGradient(0, RIVER_TOP, 0, H);
    wg.addColorStop(0, "#4c7273");
    wg.addColorStop(0.28, "#3e6265");
    wg.addColorStop(0.7, "#304e53");
    wg.addColorStop(1, "#22383c");
    ctx.fillStyle = wg;
    ctx.fillRect(0, RIVER_TOP, W, waterH);

    // Subtle vertical reflections under the wooden posts
    const postXs = [115, 266, 634, 785];
    ctx.save();
    for (const px of postXs) {
      const rg = ctx.createLinearGradient(px, RIVER_TOP, px, RIVER_TOP + 68);
      rg.addColorStop(0, "rgba(74, 52, 28, 0.34)");
      rg.addColorStop(1, "rgba(74, 52, 28, 0)");
      ctx.fillStyle = rg;
      const sway = Math.sin(t * 1.4 + px * 0.05) * 3;
      ctx.fillRect(px - 14 + sway, RIVER_TOP, 28, 68);
    }
    ctx.restore();

    // Animated layered current ribbons (ink & pigment style)
    ctx.save();
    for (let layer = 0; layer < 5; layer++) {
      const yBase = RIVER_TOP + 16 + layer * 23;
      const speed = 18 + layer * 7;
      const amp = 2.2 + layer * 0.55;
      const freq = 0.016 - layer * 0.0014;
      ctx.strokeStyle =
        layer % 2 === 0
          ? `rgba(218, 210, 182, ${0.22 - layer * 0.02})`
          : `rgba(146, 178, 172, ${0.26 - layer * 0.025})`;
      ctx.lineWidth = layer === 0 ? 1.5 : 1.1;

      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y =
          yBase +
          Math.sin(x * freq - t * (speed / 22) + layer * 1.7) * amp +
          Math.cos(x * freq * 0.45 + t * 0.6) * (amp * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Drifting sepia-and-ivory wave dashes
    for (let i = 0; i < 18; i++) {
      const row = i % 4;
      const wLen = 28 + (i % 3) * 18;
      const speed = 26 + row * 9;
      const x = ((i * 73 + t * speed) % (W + 120)) - 60;
      const y = RIVER_TOP + 22 + row * 28 + Math.sin(t * 1.5 + i) * 2;
      ctx.strokeStyle = "rgba(232, 222, 194, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + wLen * 0.5, y - 3, x + wLen, y);
      ctx.stroke();
    }

    // Crisp waterline foam edge beneath quay
    ctx.strokeStyle = "rgba(235, 224, 195, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, RIVER_TOP + 1);
    for (let x = 0; x <= W; x += 16) {
      const y = RIVER_TOP + 1 + Math.sin(x * 0.04 + t * 2.1) * 1.2;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawDustMotes(t) {
    ctx.save();
    for (const m of motes) {
      const mx = (m.x + t * m.vx) % (W - 60) + 30;
      const my = m.y + Math.sin(t * 0.8 + m.phase) * 10;
      const alpha = 0.16 + 0.12 * Math.sin(t * 1.4 + m.phase);
      ctx.fillStyle = `rgba(255, 240, 200, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFrescoBorder() {
    ctx.save();

    // Soft aged vignette around the edges of the fresco panel
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.62);
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(48, 28, 12, 0.34)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Outer double-line sepia & gilt border
    ctx.strokeStyle = "rgba(62, 38, 18, 0.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, W - 20, H - 20);

    ctx.strokeStyle = "rgba(186, 146, 78, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    // Subtle corner rosettes
    const corners = [
      [16, 16],
      [W - 16, 16],
      [16, H - 16],
      [W - 16, H - 16]
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = "#5c3b1e";
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d4b06a";
      ctx.beginPath();
      ctx.arc(cx, cy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Target dock on the right side of the river channel
  const dock = {
    x: 736,
    y: RIVER_TOP - 8,
    width: 152,
    height: 16,
    deckY: RIVER_TOP - 8,
    mooringX: 748,
    mooringY: RIVER_TOP - 16
  };

  // Heavy wooden barge entity with a leftward river current force
  const CURRENT_FORCE = -38; // px/s^2 pulling left
  const WATER_DRAG = 1.6;    // linear hydrodynamic damping
  const barge = {
    x: 420,
    y: RIVER_TOP + 22,
    width: 164,
    height: 44,
    vx: 0,
    bobPhase: 0,
    docked: false,
    reset() {
      this.x = 420;
      this.vx = 0;
      this.docked = false;
    },
    get bowX() {
      return this.x + this.width;
    },
    get hitchX() {
      return this.x + this.width - 10;
    },
    get hitchY() {
      return this.y - 10 + Math.sin(this.bobPhase) * 2.2;
    }
  };

  function drawTargetDock(t) {
    ctx.save();

    // Submerged piling reflections in the river
    const pilings = [dock.x + 14, dock.x + 62, dock.x + 112, dock.x + 144];
    for (const px of pilings) {
      const rg = ctx.createLinearGradient(px, RIVER_TOP, px, RIVER_TOP + 54);
      rg.addColorStop(0, "rgba(56, 36, 18, 0.42)");
      rg.addColorStop(1, "rgba(56, 36, 18, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(px - 6, RIVER_TOP, 12, 54);
    }

    // Timber pilings extending into the river
    for (const px of pilings) {
      const ph = 52;
      const pg = ctx.createLinearGradient(px - 7, 0, px + 7, 0);
      pg.addColorStop(0, "#6d4828");
      pg.addColorStop(0.35, "#8f633a");
      pg.addColorStop(1, "#4b2f17");
      ctx.fillStyle = pg;
      ctx.fillRect(px - 7, dock.deckY + 6, 14, ph);

      // Damp waterline moss on piling
      ctx.fillStyle = "rgba(38, 54, 38, 0.42)";
      ctx.fillRect(px - 7, RIVER_TOP - 2, 14, 14);

      ctx.strokeStyle = "#36200f";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px - 7, dock.deckY + 6, 14, ph);

      // Ripple ring at waterline
      ctx.strokeStyle = "rgba(232, 222, 194, 0.4)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(px, RIVER_TOP + 18 + Math.sin(t * 1.8 + px) * 0.8, 12, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Heavy horizontal deck beams & planks
    const dg = ctx.createLinearGradient(0, dock.deckY, 0, dock.deckY + dock.height);
    dg.addColorStop(0, "#b08452");
    dg.addColorStop(0.45, "#8e6239");
    dg.addColorStop(1, "#5c3b1e");
    ctx.fillStyle = dg;
    ctx.fillRect(dock.x, dock.deckY, dock.width, dock.height);

    // Individual plank joints
    ctx.strokeStyle = "rgba(52, 30, 14, 0.55)";
    ctx.lineWidth = 1;
    for (let x = dock.x + 14; x < dock.x + dock.width; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, dock.deckY);
      ctx.lineTo(x, dock.deckY + dock.height);
      ctx.stroke();
    }

    ctx.strokeStyle = "#3a2210";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dock.x, dock.deckY, dock.width, dock.height);

    // Mooring bollard at the dock edge
    ctx.fillStyle = "#6e4b2b";
    ctx.fillRect(dock.mooringX - 6, dock.deckY - 14, 12, 14);
    ctx.fillStyle = "#9c7044";
    ctx.fillRect(dock.mooringX - 8, dock.deckY - 16, 16, 5);
    ctx.strokeStyle = "#36200f";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(dock.mooringX - 6, dock.deckY - 14, 12, 14);
    ctx.strokeRect(dock.mooringX - 8, dock.deckY - 16, 16, 5);

    // Subtle Renaissance target banner/marker above the dock
    const poleX = dock.x + 34;
    ctx.strokeStyle = "#4b3019";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(poleX, dock.deckY);
    ctx.lineTo(poleX, dock.deckY - 56);
    ctx.stroke();

    // Small ochre/crimson target pennant swaying gently in the breeze
    const wave = Math.sin(t * 2.4) * 3;
    ctx.fillStyle = barge.docked ? "#5f8c52" : "#a84a36";
    ctx.beginPath();
    ctx.moveTo(poleX, dock.deckY - 54);
    ctx.quadraticCurveTo(poleX + 18, dock.deckY - 52 + wave, poleX + 36, dock.deckY - 46 + wave * 0.6);
    ctx.lineTo(poleX, dock.deckY - 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#442214";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Small brass finial
    ctx.fillStyle = "#d4b06a";
    ctx.beginPath();
    ctx.arc(poleX, dock.deckY - 57, 3, 0, Math.PI * 2);
    ctx.fill();

    // Label in faint sepia ink on the stone quay edge above dock
    ctx.fillStyle = "rgba(62, 38, 18, 0.72)";
    ctx.font = 'italic 12px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("TARGET DOCK", dock.x + dock.width * 0.54, dock.deckY - 22);

    ctx.restore();
  }

  function updateBarge(dt) {
    barge.bobPhase += dt * 1.9;

    // Apply continuous leftward river current force
    barge.vx += CURRENT_FORCE * dt;
    // Linear water drag for terminal drift velocity
    barge.vx -= barge.vx * WATER_DRAG * dt;

    barge.x += barge.vx * dt;

    // Clamp at the left edge of the fresco frame
    const minX = 28;
    if (barge.x <= minX) {
      barge.x = minX;
      barge.vx = Math.max(0, barge.vx);
    }

    // Stop flush against the target dock on the right
    const maxX = dock.x - barge.width + 6;
    if (barge.x >= maxX) {
      barge.x = maxX;
      barge.vx = Math.min(0, barge.vx);
      barge.docked = true;
    } else {
      barge.docked = false;
    }
  }

  function drawBarge(t) {
    const bob = Math.sin(barge.bobPhase) * 2.2;
    const tilt = Math.sin(barge.bobPhase * 0.8 + 0.6) * 0.012;
    const cx = barge.x + barge.width * 0.5;
    const cy = barge.y + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    const hw = barge.width * 0.5;
    const hullH = barge.height;

    // Soft hull reflection in water
    const rg = ctx.createLinearGradient(0, 4, 0, hullH + 18);
    rg.addColorStop(0, "rgba(42, 26, 12, 0.36)");
    rg.addColorStop(1, "rgba(42, 26, 12, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-hw + 12, 6);
    ctx.lineTo(hw - 12, 6);
    ctx.lineTo(hw - 28, hullH + 14);
    ctx.lineTo(-hw + 28, hullH + 14);
    ctx.closePath();
    ctx.fill();

    // Cargo crates & barrels resting on deck
    // Left barrel
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(-hw + 30, -26, 26, 24);
    ctx.strokeStyle = "#3a2210";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-hw + 30, -26, 26, 24);
    ctx.fillStyle = "#483a2e";
    ctx.fillRect(-hw + 30, -20, 26, 3);
    ctx.fillRect(-hw + 30, -10, 26, 3);

    // Center timber crate
    ctx.fillStyle = "#a37444";
    ctx.fillRect(-20, -32, 46, 30);
    ctx.strokeStyle = "#3a2210";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(-20, -32, 46, 30);
    // Diagonal crate brace
    ctx.beginPath();
    ctx.moveTo(-20, -32);
    ctx.lineTo(26, -2);
    ctx.moveTo(26, -32);
    ctx.lineTo(-20, -2);
    ctx.strokeStyle = "rgba(58, 34, 16, 0.55)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Right stone block / sack load
    ctx.fillStyle = "#b5a07c";
    ctx.fillRect(32, -20, 26, 18);
    ctx.strokeStyle = "#4d3820";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(32, -20, 26, 18);

    // Heavy wooden hull
    const hg = ctx.createLinearGradient(0, -8, 0, 22);
    hg.addColorStop(0, "#8d5e35");
    hg.addColorStop(0.45, "#6f4726");
    hg.addColorStop(1, "#442a15");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-hw, -10);
    ctx.lineTo(hw, -10);
    ctx.quadraticCurveTo(hw - 4, 14, hw - 24, 20);
    ctx.lineTo(-hw + 24, 20);
    ctx.quadraticCurveTo(-hw + 4, 14, -hw, -10);
    ctx.closePath();
    ctx.fill();

    // Hull plank seams
    ctx.strokeStyle = "rgba(38, 22, 10, 0.52)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-hw + 5, 0);
    ctx.lineTo(hw - 5, 0);
    ctx.moveTo(-hw + 12, 10);
    ctx.lineTo(hw - 12, 10);
    ctx.stroke();

    // Vertical rib framing bands
    for (let rx = -hw + 28; rx <= hw - 28; rx += 26) {
      ctx.beginPath();
      ctx.moveTo(rx, -9);
      ctx.lineTo(rx, 19);
      ctx.stroke();
    }

    // Top gunwale rail
    ctx.fillStyle = "#ab7d4a";
    ctx.fillRect(-hw - 2, -13, barge.width + 4, 5);
    ctx.strokeStyle = "#36200f";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-hw - 2, -13, barge.width + 4, 5);

    // Hull outline
    ctx.strokeStyle = "#2d1a0c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-hw, -10);
    ctx.lineTo(hw, -10);
    ctx.quadraticCurveTo(hw - 4, 14, hw - 24, 20);
    ctx.lineTo(-hw + 24, 20);
    ctx.quadraticCurveTo(-hw + 4, 14, -hw, -10);
    ctx.closePath();
    ctx.stroke();

    // Iron bow mooring ring (facing the target dock on the right)
    ctx.strokeStyle = "#3b352f";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(hw - 10, -10, 5, 0, Math.PI * 2);
    ctx.stroke();

    // Waterline foam & current wake curling around the hull
    ctx.strokeStyle = "rgba(235, 226, 198, 0.52)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = -hw + 10; x <= hw - 10; x += 10) {
      const y = 18 + Math.sin(x * 0.12 + t * 3.2) * 1.4;
      if (x === -hw + 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Subtle leftward current arrow indicator beneath the bow
    ctx.strokeStyle = "rgba(235, 224, 195, 0.38)";
    ctx.lineWidth = 1.2;
    const arrowY = 30;
    const arrowShift = ((t * 22) % 18);
    ctx.beginPath();
    ctx.moveTo(14 - arrowShift, arrowY);
    ctx.lineTo(-18 - arrowShift, arrowY);
    ctx.moveTo(-12 - arrowShift, arrowY - 4);
    ctx.lineTo(-18 - arrowShift, arrowY);
    ctx.lineTo(-12 - arrowShift, arrowY + 4);
    ctx.stroke();

    ctx.restore();
  }

  let lastTime = performance.now();

  function render(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001));
    lastTime = now;
    const t = now * 0.001;

    updateBarge(dt);

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(backdrop, 0, 0);
    drawRiverChannel(t);
    drawTargetDock(t);
    drawBarge(t);
    drawDustMotes(t);
    drawFrescoBorder();
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
