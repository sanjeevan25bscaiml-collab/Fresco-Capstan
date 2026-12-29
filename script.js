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

    // Drifting sepia-and-ivory wave dashes following current direction & strength
    const flowDir = currentForce >= 0 ? 1 : -1;
    const strengthRatio = Math.min(1, Math.abs(currentForce) / 64);
    for (let i = 0; i < 18; i++) {
      const row = i % 4;
      const wLen = 28 + (i % 3) * 18;
      const rawX = (i * 73 + currentScrollPhase * (0.75 + row * 0.18)) % (W + 120);
      const x = ((rawX + W + 120) % (W + 120)) - 60;
      const y = RIVER_TOP + 22 + row * 28 + Math.sin(t * 1.5 + i) * 2;
      ctx.strokeStyle = "rgba(232, 222, 194, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + wLen * 0.5, y - 3, x + wLen, y);
      ctx.stroke();
    }

    // Animated water wave arrows indicating current direction & strength
    const arrowAlpha = 0.24 + strengthRatio * 0.42;
    const arrowLen = 22 + strengthRatio * 18;
    ctx.strokeStyle = flowDir < 0
      ? `rgba(238, 228, 196, ${arrowAlpha})`
      : `rgba(176, 228, 206, ${arrowAlpha})`;
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 2; row++) {
      const y = RIVER_TOP + 46 + row * 48;
      for (let i = 0; i < 6; i++) {
        const rawX = (i * 170 + row * 85 + currentScrollPhase * 1.05) % (W + 140);
        const ax = ((rawX + W + 140) % (W + 140)) - 70;
        const headX = ax + flowDir * arrowLen;
        ctx.beginPath();
        ctx.moveTo(ax, y + Math.sin(t * 2.2 + i) * 1.8);
        ctx.quadraticCurveTo(ax + flowDir * arrowLen * 0.5, y - 3, headX, y);
        ctx.moveTo(headX - flowDir * 7, y - 4.5);
        ctx.lineTo(headX, y);
        ctx.lineTo(headX - flowDir * 7, y + 4.5);
        ctx.stroke();
      }
    }

    // Subtle river current status tag in bottom-left corner of the water
    const state = CURRENT_STATES[currentStateIdx];
    const dirGlyph = flowDir < 0 ? "←" : "→";
    ctx.fillStyle = "rgba(24, 38, 40, 0.7)";
    ctx.fillRect(22, H - 36, 232, 20);
    ctx.strokeStyle = "rgba(186, 168, 128, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(22, H - 36, 232, 20);
    ctx.fillStyle = "#efe2c0";
    ctx.font = 'bold 10px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `CURRENT ${dirGlyph} ${state.label}  •  ${currentShiftTimer.toFixed(1)}s`,
      30,
      H - 25.5
    );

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

  // Two sunlit "FAST DRY" zones on the scaffold where local plaster dries 2x faster
  const fastDryZones = [
    { x: 248, y: 112, w: 128, h: 274, label: "FAST DRY 2×" },
    { x: 524, y: 112, w: 128, h: 274, label: "FAST DRY 2×" }
  ];

  function isNodeInFastDryZone(node) {
    return fastDryZones.some(
      (z) => node.x >= z.x && node.x <= z.x + z.w && node.y >= z.y && node.y <= z.y + z.h
    );
  }

  function isNodeLocked(node) {
    return plasterDry || node.localDry;
  }

  function drawFastDryZones(t) {
    ctx.save();
    for (let i = 0; i < fastDryZones.length; i++) {
      const z = fastDryZones[i];
      const shimmer = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.1);

      // Soft warm golden sunlight wash
      const zg = ctx.createLinearGradient(z.x, z.y, z.x + z.w * 0.4, z.y + z.h);
      zg.addColorStop(0, `rgba(255, 224, 130, ${0.26 + shimmer * 0.08})`);
      zg.addColorStop(0.6, `rgba(248, 206, 108, ${0.14 + shimmer * 0.05})`);
      zg.addColorStop(1, "rgba(244, 196, 92, 0.05)");
      ctx.fillStyle = zg;
      ctx.fillRect(z.x, z.y, z.w, z.h);

      // Subtle dashed gilt frame around the sunlit drying zone
      ctx.strokeStyle = `rgba(218, 166, 62, ${0.42 + shimmer * 0.2})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(z.x, z.y, z.w, z.h);
      ctx.setLineDash([]);

      // Small sunlit label at the top of the zone
      ctx.fillStyle = "rgba(122, 76, 18, 0.85)";
      ctx.font = 'bold 10px "Palatino Linotype", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`☀ ${z.label}`, z.x + z.w * 0.5, z.y + 12);
    }
    ctx.restore();
  }

  // Dynamic level scaffold state (Level 1 = 2 horizontal rails / 3 nodes; Level 2 = arched dome / 3 intersecting rails / 5 nodes)
  let rails = [];
  let railSlots = [];
  let capstanNodes = [];
  let isDomeLevel = false;

  // Each node carries a positive (+, terracotta) or negative (-, cobalt) charge
  const CHARGE_STYLES = {
    positive: { symbol: "+", accent: "#b54a2e", hubFill: "#c96240", hubText: "#fff6e6", ringGlow: "rgba(181, 74, 46, 0.45)" },
    negative: { symbol: "−", accent: "#2c5896", hubFill: "#3b6eb5", hubText: "#eef5ff", ringGlow: "rgba(44, 88, 150, 0.45)" }
  };

  function makeNode(id, label, charge, slot, angle) {
    return {
      id,
      label,
      charge,
      slot,
      x: slot.x,
      y: slot.y,
      r: isDomeLevel ? 24 : 28,
      angle,
      targetAngle: angle,
      windEnergy: 0,
      clickFlash: 0,
      localPlaster: 30,
      localDry: false,
      inSunZone: false,
      jamTimer: 0,
      accent: CHARGE_STYLES[charge].accent
    };
  }

  function lerpPt(x1, y1, x2, y2, t) {
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
  }

  const MAX_LEVEL = 5;
  const LEVEL_NAMES = {
    1: "Horizontal Scaffold",
    2: "Arched Dome",
    3: "Triple Tier Bridge",
    4: "Twin Arch Truss",
    5: "Grand Cupola Finale"
  };

  function loadLevel(levelNum) {
    rails = [];
    railSlots = [];
    capstanNodes = [];

    if (levelNum === 1) {
      isDomeLevel = false;
      rails = [
        { id: 0, x1: 118, y1: 220, x2: 782, y2: 220 },
        { id: 1, x1: 118, y1: 336, x2: 782, y2: 336 }
      ];
      const slotXs = [200, 325, 450, 575, 700];
      for (const rail of rails) {
        slotXs.forEach((sx, idx) => {
          railSlots.push({
            id: `${rail.id}-${idx}`,
            railId: rail.id,
            slotIndex: idx,
            x: sx,
            y: rail.y1
          });
        });
      }
      capstanNodes = [
        makeNode(0, "I", "positive", railSlots[1], 0),
        makeNode(1, "II", "negative", railSlots[3], 0.4),
        makeNode(2, "III", "positive", railSlots[7], 0.8)
      ];
    } else if (levelNum === 2) {
      // Level 2: Arched dome scaffold with 3 intersecting rails & 5 mixed-charge capstans
      isDomeLevel = true;
      rails = [
        { id: 0, x1: 150, y1: 248, x2: 750, y2: 248 }, // horizontal chord
        { id: 1, x1: 210, y1: 382, x2: 690, y2: 114 }, // ascending diagonal
        { id: 2, x1: 690, y1: 382, x2: 210, y2: 114 }  // descending diagonal
      ];

      [0.12, 0.30, 0.70, 0.88].forEach((t, idx) => {
        const p = lerpPt(rails[0].x1, rails[0].y1, rails[0].x2, rails[0].y2, t);
        railSlots.push({ id: `0-${idx}`, railId: 0, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.16, 0.34, 0.66, 0.84].forEach((t, idx) => {
        const p = lerpPt(rails[1].x1, rails[1].y1, rails[1].x2, rails[1].y2, t);
        railSlots.push({ id: `1-${idx}`, railId: 1, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.16, 0.34, 0.66, 0.84].forEach((t, idx) => {
        const p = lerpPt(rails[2].x1, rails[2].y1, rails[2].x2, rails[2].y2, t);
        railSlots.push({ id: `2-${idx}`, railId: 2, slotIndex: idx, x: p.x, y: p.y });
      });

      capstanNodes = [
        makeNode(0, "I",   "positive", railSlots[0], 0.0),
        makeNode(1, "II",  "negative", railSlots[3], 0.3),
        makeNode(2, "III", "positive", railSlots[4], 0.6),
        makeNode(3, "IV",  "negative", railSlots[7], 0.9),
        makeNode(4, "V",   "positive", railSlots[8], 1.2)
      ];
    } else if (levelNum === 3) {
      // Level 3: Triple Tier Bridge Scaffold (3 horizontal rails, 5 nodes)
      isDomeLevel = false;
      rails = [
        { id: 0, x1: 118, y1: 174, x2: 782, y2: 174 },
        { id: 1, x1: 118, y1: 266, x2: 782, y2: 266 },
        { id: 2, x1: 118, y1: 358, x2: 782, y2: 358 }
      ];
      const slotXs = [195, 322, 450, 578, 705];
      for (const rail of rails) {
        slotXs.forEach((sx, idx) => {
          railSlots.push({ id: `${rail.id}-${idx}`, railId: rail.id, slotIndex: idx, x: sx, y: rail.y1 });
        });
      }
      capstanNodes = [
        makeNode(0, "I",   "positive", railSlots[1],  0.0), // Rail 0
        makeNode(1, "II",  "negative", railSlots[3],  0.3), // Rail 0
        makeNode(2, "III", "negative", railSlots[6],  0.6), // Rail 1
        makeNode(3, "IV",  "positive", railSlots[8],  0.9), // Rail 1
        makeNode(4, "V",   "positive", railSlots[12], 1.2)  // Rail 2
      ];
    } else if (levelNum === 4) {
      // Level 4: Twin Arch Truss (4 rails, 6 mixed-charge nodes)
      isDomeLevel = true;
      rails = [
        { id: 0, x1: 165, y1: 172, x2: 735, y2: 172 }, // upper crown beam
        { id: 1, x1: 145, y1: 342, x2: 430, y2: 196 }, // left rising truss
        { id: 2, x1: 470, y1: 196, x2: 755, y2: 342 }, // right descending truss
        { id: 3, x1: 205, y1: 368, x2: 695, y2: 368 }  // lower tie rail
      ];
      [0.14, 0.38, 0.62, 0.86].forEach((t, idx) => {
        const p = lerpPt(rails[0].x1, rails[0].y1, rails[0].x2, rails[0].y2, t);
        railSlots.push({ id: `0-${idx}`, railId: 0, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.2, 0.55, 0.86].forEach((t, idx) => {
        const p = lerpPt(rails[1].x1, rails[1].y1, rails[1].x2, rails[1].y2, t);
        railSlots.push({ id: `1-${idx}`, railId: 1, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.14, 0.45, 0.8].forEach((t, idx) => {
        const p = lerpPt(rails[2].x1, rails[2].y1, rails[2].x2, rails[2].y2, t);
        railSlots.push({ id: `2-${idx}`, railId: 2, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.15, 0.5, 0.85].forEach((t, idx) => {
        const p = lerpPt(rails[3].x1, rails[3].y1, rails[3].x2, rails[3].y2, t);
        railSlots.push({ id: `3-${idx}`, railId: 3, slotIndex: idx, x: p.x, y: p.y });
      });

      capstanNodes = [
        makeNode(0, "I",   "positive", railSlots[0],  0.0), // Rail 0
        makeNode(1, "II",  "negative", railSlots[3],  0.2), // Rail 0
        makeNode(2, "III", "negative", railSlots[5],  0.4), // Rail 1
        makeNode(3, "IV",  "positive", railSlots[8],  0.6), // Rail 2
        makeNode(4, "V",   "positive", railSlots[10], 0.8), // Rail 3
        makeNode(5, "VI",  "negative", railSlots[12], 1.0)  // Rail 3
      ];
    } else {
      // Level 5: Grand Cupola Finale (arched dome, 4 intersecting rails, 6 nodes)
      isDomeLevel = true;
      rails = [
        { id: 0, x1: 148, y1: 248, x2: 752, y2: 248 }, // horizontal chord
        { id: 1, x1: 210, y1: 382, x2: 690, y2: 114 }, // ascending diagonal
        { id: 2, x1: 690, y1: 382, x2: 210, y2: 114 }, // descending diagonal
        { id: 3, x1: 240, y1: 156, x2: 660, y2: 156 }  // upper cupola ring
      ];
      [0.12, 0.30, 0.70, 0.88].forEach((t, idx) => {
        const p = lerpPt(rails[0].x1, rails[0].y1, rails[0].x2, rails[0].y2, t);
        railSlots.push({ id: `0-${idx}`, railId: 0, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.16, 0.36, 0.68].forEach((t, idx) => {
        const p = lerpPt(rails[1].x1, rails[1].y1, rails[1].x2, rails[1].y2, t);
        railSlots.push({ id: `1-${idx}`, railId: 1, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.16, 0.36, 0.68].forEach((t, idx) => {
        const p = lerpPt(rails[2].x1, rails[2].y1, rails[2].x2, rails[2].y2, t);
        railSlots.push({ id: `2-${idx}`, railId: 2, slotIndex: idx, x: p.x, y: p.y });
      });
      [0.2, 0.5, 0.8].forEach((t, idx) => {
        const p = lerpPt(rails[3].x1, rails[3].y1, rails[3].x2, rails[3].y2, t);
        railSlots.push({ id: `3-${idx}`, railId: 3, slotIndex: idx, x: p.x, y: p.y });
      });

      capstanNodes = [
        makeNode(0, "I",   "positive", railSlots[0],  0.0), // Rail 0
        makeNode(1, "II",  "negative", railSlots[3],  0.2), // Rail 0
        makeNode(2, "III", "negative", railSlots[4],  0.4), // Rail 1
        makeNode(3, "IV",  "positive", railSlots[7],  0.6), // Rail 2
        makeNode(4, "V",   "positive", railSlots[10], 0.8), // Rail 3
        makeNode(5, "VI",  "negative", railSlots[12], 1.0)  // Rail 3
      ];
    }
  }

  loadLevel(1);

  let draggingNode = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let dragMoved = false;
  let hoveredNode = null;
  let nearestSnapSlot = null;
  let railConflicts = [];
  let winchStalled = false;
  let goldenLinks = [];
  let haulMultiplier = 1.0;

  // Rope tension gauge (0..100); over-clicking during a current spike snaps the rope
  let ropeTension = 0;
  let ropeSnapTimer = 0;
  const CURRENT_SPIKE_THRESHOLD = 48;

  function isCurrentSpiking() {
    return currentForce < -CURRENT_SPIKE_THRESHOLD;
  }

  function triggerRopeSnap() {
    ropeTension = 0;
    ropeSnapTimer = 1.6;
    for (const node of capstanNodes) {
      node.windEnergy = 0;
      node.clickFlash = 0.7;
    }
    // Reset the barge slightly leftward when the rope snaps
    barge.x = Math.max(28, barge.x - 110);
    barge.vx = -22;
    barge.docked = false;
  }

  function detectRailChargeConflicts() {
    const conflicts = [];
    for (let i = 0; i < capstanNodes.length; i++) {
      for (let j = i + 1; j < capstanNodes.length; j++) {
        const a = capstanNodes[i];
        const b = capstanNodes[j];
        if (!a.slot || !b.slot) continue;
        if (a.slot.railId === b.slot.railId && a.charge === b.charge) {
          conflicts.push({ a, b, railId: a.slot.railId });
        }
      }
    }
    railConflicts = conflicts;
    winchStalled = conflicts.length > 0;
    if (winchStalled) {
      for (const node of capstanNodes) {
        node.windEnergy = 0;
      }
    }

    // Detect alternating + and - nodes on adjacent rails for a 1.5x golden mosaic arc bonus
    const links = [];
    if (!winchStalled) {
      for (let i = 0; i < capstanNodes.length; i++) {
        for (let j = i + 1; j < capstanNodes.length; j++) {
          const a = capstanNodes[i];
          const b = capstanNodes[j];
          if (!a.slot || !b.slot) continue;
          if (Math.abs(a.slot.railId - b.slot.railId) === 1 && a.charge !== b.charge) {
            links.push({ a, b });
          }
        }
      }
    }
    goldenLinks = links;
    haulMultiplier = goldenLinks.length > 0 ? 1.5 : 1.0;

    syncHud();
  }

  // Subtle Web Audio API sound effects (lazy-initialized on first user gesture)
  let audioCtx = null;
  let waterGain = null;
  let waterFilter = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      startWaterAmbience();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function startWaterAmbience() {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    waterFilter = audioCtx.createBiquadFilter();
    waterFilter.type = "bandpass";
    waterFilter.frequency.value = 340;
    waterFilter.Q.value = 0.7;

    waterGain = audioCtx.createGain();
    waterGain.gain.value = 0.018;

    noise.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(audioCtx.destination);
    noise.start();
  }

  function updateWaterAmbience() {
    if (!waterGain || !waterFilter || !audioCtx) return;
    const ratio = Math.min(1, Math.abs(currentForce) / 64);
    waterFilter.frequency.setTargetAtTime(240 + ratio * 380, audioCtx.currentTime, 0.25);
    waterGain.gain.setTargetAtTime(0.01 + ratio * 0.028, audioCtx.currentTime, 0.25);
  }

  function playRatchetClick() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;

    // Woody knock body
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.065);

    // Crisp wooden tooth tick
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.03), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.25));
    }
    const tick = ac.createBufferSource();
    tick.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1150;
    bp.Q.value = 1.8;
    const tg = ac.createGain();
    tg.gain.value = 0.09;
    tick.connect(bp);
    bp.connect(tg);
    tg.connect(ac.destination);
    tick.start(now);
  }

  function playPlasterCrack() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.14), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.exp(-i / (d.length * 0.22));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1600;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(hp);
    hp.connect(g);
    g.connect(ac.destination);
    src.start(now);
  }

  function playMosaicChime() {
    const ac = ensureAudio();
    if (!ac) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    const now = ac.currentTime;
    notes.forEach((freq, i) => {
      const t0 = now + i * 0.11;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.085, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.65);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.68);
    });
  }

  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (W / rect.width),
      y: (evt.clientY - rect.top) * (H / rect.height)
    };
  }

  function findSlotOccupiedBy(slot, excludeNode) {
    return capstanNodes.some((n) => n !== excludeNode && n.slot === slot);
  }

  function findNearestFreeSlot(x, y, excludeNode) {
    let best = null;
    let bestDist = Infinity;
    for (const slot of railSlots) {
      if (findSlotOccupiedBy(slot, excludeNode)) continue;
      const d = Math.hypot(x - slot.x, y - slot.y);
      if (d < bestDist) {
        bestDist = d;
        best = slot;
      }
    }
    return { slot: best, dist: bestDist };
  }

  canvas.addEventListener("pointerdown", (evt) => {
    ensureAudio();
    if (gameState === GAME_STATES.START || gameState === GAME_STATES.VICTORY || gameState === GAME_STATES.GAME_OVER) {
      startFreshGame();
      return;
    }
    if (gameState !== GAME_STATES.PLAYING) return;
    const pt = getCanvasCoords(evt);
    for (let i = capstanNodes.length - 1; i >= 0; i--) {
      const node = capstanNodes[i];
      if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.r + 6) {
        draggingNode = node;
        dragOffsetX = node.x - pt.x;
        dragOffsetY = node.y - pt.y;
        pointerDownX = pt.x;
        pointerDownY = pt.y;
        dragMoved = false;
        canvas.setPointerCapture(evt.pointerId);
        canvas.style.cursor = "grabbing";
        // Move dragged node to top of draw order
        capstanNodes.splice(i, 1);
        capstanNodes.push(node);
        break;
      }
    }
  });

  canvas.addEventListener("pointermove", (evt) => {
    const pt = getCanvasCoords(evt);
    if (draggingNode) {
      // Once global or local lime plaster is dry, position is locked—only ratchet clicks remain active
      if (!isNodeLocked(draggingNode)) {
        if (Math.hypot(pt.x - pointerDownX, pt.y - pointerDownY) > 6) {
          dragMoved = true;
        }
        if (dragMoved) {
          draggingNode.x = Math.max(40, Math.min(W - 40, pt.x + dragOffsetX));
          draggingNode.y = Math.max(40, Math.min(QUAY_TOP - 24, pt.y + dragOffsetY));
          const { slot } = findNearestFreeSlot(draggingNode.x, draggingNode.y, draggingNode);
          nearestSnapSlot = slot;
        }
      }
      return;
    }

    hoveredNode = null;
    for (let i = capstanNodes.length - 1; i >= 0; i--) {
      const node = capstanNodes[i];
      if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.r + 6) {
        hoveredNode = node;
        break;
      }
    }
    canvas.style.cursor = hoveredNode ? (isNodeLocked(hoveredNode) ? "pointer" : "grab") : "default";
  });

  // Periodic falling plaster dust hazard targeting a random rail slot
  let dustSpawnTimer = 5.0;
  let activeDustHazard = null; // { slot, warnTimer, maxWarn }
  let dustBurstTimer = 0;
  let dustBurstSlot = null;

  function updatePlasterDustHazard(dt) {
    if (dustBurstTimer > 0) {
      dustBurstTimer = Math.max(0, dustBurstTimer - dt);
    }
    if (barge.docked || levelComplete) return;

    if (!activeDustHazard) {
      dustSpawnTimer -= dt;
      if (dustSpawnTimer <= 0 && railSlots.length > 0) {
        const slot = railSlots[Math.floor(Math.random() * railSlots.length)];
        activeDustHazard = { slot, warnTimer: 2.2, maxWarn: 2.2 };
      }
      return;
    }

    activeDustHazard.warnTimer -= dt;
    if (activeDustHazard.warnTimer <= 0) {
      // Plaster clump drops onto the slot!
      const targetSlot = activeDustHazard.slot;
      dustBurstSlot = targetSlot;
      dustBurstTimer = 0.7;

      const victim = capstanNodes.find((n) => n.slot === targetSlot);
      if (victim) {
        victim.jamTimer = 3.0;
        victim.windEnergy = 0;
        victim.clickFlash = 0.9;
        playPlasterCrack();
      }

      activeDustHazard = null;
      dustSpawnTimer = 6.5;
    }
  }

  function drawPlasterDustHazard(t) {
    ctx.save();
    if (activeDustHazard) {
      const { slot, warnTimer, maxWarn } = activeDustHazard;
      const frac = 1 - Math.max(0, warnTimer / maxWarn);
      const pulse = 0.5 + 0.5 * Math.sin(t * 16);

      // Falling dust streaks descending from above onto the target slot
      ctx.strokeStyle = `rgba(235, 222, 196, ${0.35 + frac * 0.45})`;
      ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        const dx = slot.x + i * 7;
        const dropY = 58 + frac * (slot.y - 72) + ((i * 19 + t * 90) % 24);
        if (dropY < slot.y) {
          ctx.beginPath();
          ctx.moveTo(dx, dropY - 12);
          ctx.lineTo(dx, dropY);
          ctx.stroke();
        }
      }

      // Pulsing warning ring on the slot
      ctx.strokeStyle = `rgba(218, 92, 42, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, 18 + (1 - frac) * 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small downward marker above the slot
      ctx.fillStyle = "#9e331b";
      ctx.font = 'bold 10px "Palatino Linotype", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText("▼ DUST", slot.x, slot.y - 34);
    }

    // Brief dust puff burst right after impact
    if (dustBurstTimer > 0 && dustBurstSlot) {
      const a = dustBurstTimer / 0.7;
      ctx.fillStyle = `rgba(236, 224, 198, ${a * 0.55})`;
      ctx.beginPath();
      ctx.arc(dustBurstSlot.x, dustBurstSlot.y, 14 + (1 - a) * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function triggerRatchetClick(node) {
    if (winchStalled || ropeSnapTimer > 0 || node.jamTimer > 0) {
      // Visual buzz only while stalled, snapped, or jammed by falling plaster dust
      node.clickFlash = 0.85;
      return;
    }
    // Rotate one 60° ratchet tooth clockwise
    node.targetAngle += Math.PI / 3;
    playRatchetClick();
    // Wind up rope tension & deliver an immediate rightward haul impulse
    node.windEnergy = Math.min(2.6, node.windEnergy + 1.0);
    node.clickFlash = 1.0;

    // Clicking raises rope tension—much faster when the river current is spiking!
    const spikeBonus = isCurrentSpiking() ? 18 : 0;
    ropeTension += 14 + spikeBonus;
    if (ropeTension >= 100) {
      triggerRopeSnap();
      return;
    }

    if (!barge.docked) {
      barge.vx += 24;
    }
  }

  function releaseDrag() {
    if (!draggingNode) return;
    if (!dragMoved) {
      // Short press/click triggers the ratchet rotation & winds the rope
      triggerRatchetClick(draggingNode);
    } else {
      const { slot } = findNearestFreeSlot(draggingNode.x, draggingNode.y, draggingNode);
      if (slot) {
        draggingNode.slot = slot;
        draggingNode.x = slot.x;
        draggingNode.y = slot.y;
      } else if (draggingNode.slot) {
        draggingNode.x = draggingNode.slot.x;
        draggingNode.y = draggingNode.slot.y;
      }
      detectRailChargeConflicts();
    }
    draggingNode = null;
    nearestSnapSlot = null;
    canvas.style.cursor = hoveredNode ? (isNodeLocked(hoveredNode) ? "pointer" : "grab") : "default";
  }

  canvas.addEventListener("pointerup", releaseDrag);
  canvas.addEventListener("pointercancel", releaseDrag);

  function drawDomeScaffold() {
    if (!isDomeLevel) return;
    ctx.save();
    const cx = 450;
    const baseY = QUAY_TOP;
    const outerR = 310;
    const innerR = 290;

    // Subtle arched fresco shadow / plaster halo
    ctx.strokeStyle = "rgba(56, 34, 16, 0.16)";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, (outerR + innerR) * 0.5, Math.PI, 0, false);
    ctx.stroke();

    // Main curved timber dome arch
    ctx.strokeStyle = "#7c522d";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, (outerR + innerR) * 0.5, Math.PI, 0, false);
    ctx.stroke();

    // Inner & outer sepia ink outlines of the arch
    ctx.strokeStyle = "#36200f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, outerR, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, innerR, Math.PI, 0, false);
    ctx.stroke();

    // Decorative radial voussoir joint ticks along the dome arch
    ctx.strokeStyle = "rgba(42, 24, 10, 0.52)";
    ctx.lineWidth = 1.2;
    for (let i = 1; i < 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, baseY - 2 + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * outerR, baseY - 2 + Math.sin(a) * outerR);
      ctx.stroke();
    }

    // Carved keystone block at the dome apex
    ctx.fillStyle = "#b89968";
    ctx.fillRect(cx - 14, baseY - outerR - 6, 28, 28);
    ctx.strokeStyle = "#3a2210";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 14, baseY - outerR - 6, 28, 28);

    // Subtle brass center boss where the 3 rails intersect
    ctx.fillStyle = "#8a6838";
    ctx.beginPath();
    ctx.arc(450, 248, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2f1b0d";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#e0c07a";
    ctx.beginPath();
    ctx.arc(450, 248, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawScaffoldRails() {
    drawDomeScaffold();
    ctx.save();

    for (const rail of rails) {
      const dx = rail.x2 - rail.x1;
      const dy = rail.y2 - rail.y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const rh = 12;

      ctx.save();
      ctx.translate(rail.x1, rail.y1);
      ctx.rotate(angle);

      // Shadow behind rail
      ctx.fillStyle = "rgba(48, 28, 12, 0.22)";
      ctx.fillRect(0, -rh / 2 + 3, len, rh);

      // Timber-and-bronze rail beam
      const rg = ctx.createLinearGradient(0, -rh / 2, 0, rh / 2);
      rg.addColorStop(0, "#9b6d41");
      rg.addColorStop(0.5, "#744c29");
      rg.addColorStop(1, "#4c3018");
      ctx.fillStyle = rg;
      ctx.fillRect(0, -rh / 2, len, rh);

      // Center inlaid brass guide track
      ctx.fillStyle = "rgba(212, 176, 106, 0.45)";
      ctx.fillRect(8, -1.5, len - 16, 3);

      // Rail border
      ctx.strokeStyle = "#36200f";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(0, -rh / 2, len, rh);

      // End iron mounting brackets
      for (const bx of [-2, len - 8]) {
        ctx.fillStyle = "#4d433a";
        ctx.fillRect(bx, -rh / 2 - 4, 10, rh + 8);
        ctx.strokeStyle = "#261d15";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, -rh / 2 - 4, 10, rh + 8);
      }

      ctx.restore();
    }

    // Draw rail snap slots
    for (const slot of railSlots) {
      const occupied = findSlotOccupiedBy(slot, draggingNode);
      const isTarget = draggingNode && nearestSnapSlot === slot;

      ctx.save();
      ctx.translate(slot.x, slot.y);

      // Outer slot recess ring
      ctx.fillStyle = isTarget ? "rgba(232, 194, 104, 0.85)" : "#d9c298";
      ctx.beginPath();
      ctx.arc(0, 0, isTarget ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isTarget ? "#8a5a14" : "#4a3019";
      ctx.lineWidth = isTarget ? 2 : 1.2;
      ctx.stroke();

      // Inner socket dot
      ctx.fillStyle = occupied ? "#705338" : "#3f2a18";
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();

      // Highlight halo while dragging
      if (draggingNode && !occupied) {
        ctx.strokeStyle = isTarget ? "rgba(244, 212, 128, 0.9)" : "rgba(244, 218, 152, 0.4)";
        ctx.lineWidth = isTarget ? 2 : 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, isTarget ? 32 : 20, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  function drawCapstanNodes() {
    for (const node of capstanNodes) {
      const isDragged = node === draggingNode;
      const isHovered = node === hoveredNode && !draggingNode;
      const r = node.r;

      ctx.save();
      ctx.translate(node.x, node.y);

      // Elevated drop shadow
      ctx.fillStyle = isDragged ? "rgba(38, 22, 10, 0.34)" : "rgba(38, 22, 10, 0.24)";
      ctx.beginPath();
      ctx.arc(isDragged ? 6 : 3, isDragged ? 8 : 4, r + 1, 0, Math.PI * 2);
      ctx.fill();

      // Outer plaster disc base
      ctx.fillStyle = "#efe0be";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Mosaic tesserae ring (alternating accent & warm ivory tiles)
      const tiles = 12;
      const innerR = r - 9;
      for (let i = 0; i < tiles; i++) {
        const a0 = (i / tiles) * Math.PI * 2 + node.angle;
        const a1 = ((i + 1) / tiles) * Math.PI * 2 + node.angle;
        ctx.beginPath();
        ctx.arc(0, 0, r - 2, a0 + 0.04, a1 - 0.04);
        ctx.arc(0, 0, innerR, a1 - 0.04, a0 + 0.04, true);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? node.accent : "#d8be8f";
        ctx.fill();
        ctx.strokeStyle = "#4d331c";
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Inner recessed plaster field
      ctx.fillStyle = "#e6d2aa";
      ctx.beginPath();
      ctx.arc(0, 0, innerR - 1, 0, Math.PI * 2);
      ctx.fill();

      // Four radiating capstan spoke bars
      ctx.save();
      ctx.rotate(node.angle);
      ctx.strokeStyle = "#6e4826";
      ctx.lineWidth = 4;
      for (let s = 0; s < 4; s++) {
        const sa = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * 5, Math.sin(sa) * 5);
        ctx.lineTo(Math.cos(sa) * (innerR - 2), Math.sin(sa) * (innerR - 2));
        ctx.stroke();
      }
      ctx.restore();

      // Central charge-colored hub
      const cs = CHARGE_STYLES[node.charge];
      ctx.fillStyle = cs.hubFill;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3f2812";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Prominent charge symbol (+ terracotta / − cobalt)
      ctx.fillStyle = cs.hubText;
      ctx.font = 'bold 17px "Palatino Linotype", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cs.symbol, 0, 0.5);

      // Outer ink ring (highlights softly on hover/drag; hardened stone tint when locked)
      const locked = isNodeLocked(node);
      ctx.strokeStyle = isDragged || isHovered ? "#d4a64a" : locked ? "#6e655a" : "#3c2411";
      ctx.lineWidth = isDragged || isHovered ? 2.4 : locked ? 2.6 : 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Local plaster drying arc around node (ticks 2x faster inside sunlit zones)
      const lpRatio = Math.max(0, Math.min(1, node.localPlaster / 30));
      if (lpRatio < 1 && !locked) {
        ctx.strokeStyle = node.inSunZone ? "#f2be4c" : "#e5d1a6";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * lpRatio);
        ctx.stroke();
      }

      // Subtle hardened-plaster anchor brackets when positions are locked
      if (locked) {
        ctx.fillStyle = "#7a7064";
        for (const [bx, by] of [[-r - 3, -3], [r - 3, -3]]) {
          ctx.fillRect(bx, by, 6, 6);
          ctx.strokeStyle = "#3c342b";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(bx, by, 6, 6);
        }
      }

      // Jammed overlay when hit by falling plaster dust (3s ratchet jam)
      if (node.jamTimer > 0) {
        ctx.fillStyle = "rgba(86, 62, 42, 0.58)";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff1c9";
        ctx.font = 'bold 8px "Palatino Linotype", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`JAM ${node.jamTimer.toFixed(1)}s`, 0, r + 11);
      }

      // Small iron ratchet pawl on the upper rim
      ctx.save();
      const pawlKick = node.clickFlash * 0.25;
      ctx.translate(0, -r - 2);
      ctx.rotate(-0.2 + pawlKick);
      ctx.fillStyle = "#4d4239";
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(8, -1);
      ctx.lineTo(2, 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#241b14";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Brief gilt click flash ring when ratcheted
      if (node.clickFlash > 0.02) {
        ctx.strokeStyle = `rgba(242, 206, 112, ${node.clickFlash * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4 + (1 - node.clickFlash) * 10, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function updateCapstans(dt) {
    // Relax rope tension over time & tick down snap recovery timer
    if (ropeSnapTimer > 0) {
      ropeSnapTimer = Math.max(0, ropeSnapTimer - dt);
    } else if (ropeTension > 0) {
      const relaxRate = isCurrentSpiking() ? 11 : 22;
      ropeTension = Math.max(0, ropeTension - dt * relaxRate);
    }

    let totalHaulForce = 0;
    for (const node of capstanNodes) {
      // Smoothly ease the wheel rotation toward the next ratchet tooth
      const diff = node.targetAngle - node.angle;
      node.angle += diff * Math.min(1, dt * 14);

      // Decay click flash, jam timer & winding tension
      if (node.clickFlash > 0) {
        node.clickFlash = Math.max(0, node.clickFlash - dt * 3.8);
      }
      if (node.jamTimer > 0) {
        node.jamTimer = Math.max(0, node.jamTimer - dt);
      }
      // Update local plaster drying (2x faster inside sunlit FAST DRY zones)
      node.inSunZone = isNodeInFastDryZone(node);
      if (!barge.docked && !node.localDry) {
        const dryRate = node.inSunZone ? 2.0 : 1.0;
        node.localPlaster = Math.max(0, node.localPlaster - dt * dryRate);
        if (node.localPlaster <= 0) {
          node.localDry = true;
        }
      }
      if (!winchStalled && node.windEnergy > 0) {
        totalHaulForce += node.windEnergy * 88;
        node.windEnergy = Math.max(0, node.windEnergy - dt * 0.85);
      }
    }
    return winchStalled ? 0 : totalHaulForce * haulMultiplier;
  }

  function drawGoldenMosaicLinks(t) {
    if (winchStalled || goldenLinks.length === 0) return;

    ctx.save();
    for (let idx = 0; idx < goldenLinks.length; idx++) {
      const { a, b } = goldenLinks[idx];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5 - 26;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + idx * 1.3);

      // Soft warm golden halo beneath the arc
      ctx.strokeStyle = `rgba(232, 186, 68, ${0.24 + pulse * 0.16})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.stroke();

      // Core gilded arc line
      ctx.strokeStyle = `rgba(246, 214, 118, ${0.72 + pulse * 0.25})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.stroke();

      // Alternating gold & ivory mosaic tesserae beads along the arc
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        const inv = 1 - u;
        const px = inv * inv * a.x + 2 * inv * u * mx + u * u * b.x;
        const py = inv * inv * a.y + 2 * inv * u * my + u * u * b.y;
        ctx.fillStyle = i % 2 === 0 ? "#f7d56e" : "#fff3d0";
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#6e4b12";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    // Small 1.5x haul multiplier badge near the top of the first active link
    const first = goldenLinks[0];
    const bx = (first.a.x + first.b.x) * 0.5;
    const by = (first.a.y + first.b.y) * 0.5 - 32;
    ctx.fillStyle = "rgba(92, 60, 14, 0.88)";
    ctx.fillRect(bx - 22, by - 9, 44, 18);
    ctx.strokeStyle = "#f2c85c";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 22, by - 9, 44, 18);
    ctx.fillStyle = "#fff4cf";
    ctx.font = 'bold 10px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("1.5×", bx, by + 0.5);

    ctx.restore();
  }

  function drawSparkWarning(t) {
    if (!winchStalled) return;

    ctx.save();
    for (const conflict of railConflicts) {
      const { a, b } = conflict;
      const x1 = a.x;
      const y1 = a.y;
      const x2 = b.x;
      const y2 = b.y;

      // Pulsing amber/crimson warning halo around both conflicting nodes
      const pulse = 0.55 + 0.45 * Math.sin(t * 14);
      for (const n of [a, b]) {
        ctx.strokeStyle = `rgba(224, 92, 38, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 6 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Jagged flickering electric spark arc along the rail segment
      const segs = 12;
      const drawArc = (color, width, jitter) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let i = 1; i < segs; i++) {
          const frac = i / segs;
          const px = x1 + (x2 - x1) * frac;
          const py = y1 + (y2 - y1) * frac + Math.sin(t * 36 + i * 4.7) * jitter;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      drawArc(`rgba(232, 108, 36, ${0.65 + pulse * 0.3})`, 5, 11);
      drawArc("#fff4c4", 2, 7);
    }

    // Parchment-framed warning banner at top center
    const bw = 310;
    const bh = 32;
    const bx = (W - bw) * 0.5;
    const by = 48;
    ctx.fillStyle = "rgba(88, 28, 16, 0.92)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "#f2c15a";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = "#fff1c9";
    ctx.font = 'bold 13px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚠ SAME CHARGE ON RAIL — WINCH STALLED", W * 0.5, by + bh * 0.5 + 0.5);

    ctx.restore();
  }

  function drawHaulRopes() {
    if (ropeSnapTimer > 0) {
      // Brief visual recoil of snapped rope stubs from each capstan
      ctx.save();
      ctx.strokeStyle = "#d9b678";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      for (const node of capstanNodes) {
        const recoil = ropeSnapTimer * 18;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y + node.r * 0.35);
        ctx.lineTo(node.x + 18 + recoil, node.y + node.r + 10);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const endX = barge.hitchX;
    const endY = barge.hitchY;

    ctx.save();
    for (const node of capstanNodes) {
      const startX = node.x;
      const startY = node.y + node.r * 0.35;
      const taut = Math.min(1, node.windEnergy / 0.8);
      const sag = (1 - taut) * 24 + 4;
      const midX = (startX + endX) * 0.5;
      const midY = (startY + endY) * 0.5 + sag;

      // Rope shadow
      ctx.strokeStyle = "rgba(42, 26, 12, 0.24)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(startX + 1, startY + 2);
      ctx.quadraticCurveTo(midX + 1, midY + 2, endX + 1, endY + 2);
      ctx.stroke();

      // Hemp rope (warmer & brighter when actively hauling)
      ctx.strokeStyle = taut > 0.15 ? "#e2c07a" : "#b89660";
      ctx.lineWidth = taut > 0.15 ? 2.4 : 1.9;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Subtle sepia twist dash
      ctx.strokeStyle = "rgba(74, 48, 22, 0.45)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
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

  // Clean Finite State Machine
  const GAME_STATES = {
    START: "START",
    SCREENING: "SCREENING",
    PLAYING: "PLAYING",
    PHASE_TRANSITION: "PHASE_TRANSITION",
    VICTORY: "VICTORY",
    GAME_OVER: "GAME_OVER"
  };
  let gameState = GAME_STATES.START;
  let stateTimer = 0;
  let score = 0;
  let lastPlasterBonus = 0;

  function setGameState(next, duration = 0) {
    gameState = next;
    stateTimer = duration;
    syncHud();
  }

  // Level & Phase state + HUD elements
  const hudLevel = document.getElementById("hudLevel");
  const hudPhase = document.getElementById("hudPhase");
  const hudScore = document.getElementById("hudScore");
  const hudStatus = document.getElementById("hudStatus");
  const dampSpongeBtn = document.getElementById("dampSpongeBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");

  const TOTAL_PHASES = 10;
  const MAX_SPONGE_USES = 2;
  let currentLevel = 1;
  let currentPhase = 1;
  let levelComplete = false;
  let spongeUsesLeft = MAX_SPONGE_USES;
  let spongeFlash = 0;

  function syncHud() {
    if (hudLevel) hudLevel.textContent = `LEVEL ${currentLevel}`;
    if (hudPhase) hudPhase.textContent = `PHASE ${currentPhase} / ${TOTAL_PHASES}`;
    if (hudScore) hudScore.textContent = `SCORE: ${score}`;
    if (hudStatus) {
      hudStatus.classList.remove("is-stalled", "is-complete");
      if (gameState === GAME_STATES.START) {
        hudStatus.textContent = "START";
      } else if (gameState === GAME_STATES.SCREENING) {
        hudStatus.textContent = "SCREENING";
      } else if (gameState === GAME_STATES.PHASE_TRANSITION) {
        hudStatus.textContent = "TRANSITION";
        hudStatus.classList.add("is-complete");
      } else if (gameState === GAME_STATES.VICTORY) {
        hudStatus.textContent = "VICTORY";
        hudStatus.classList.add("is-complete");
      } else if (gameState === GAME_STATES.GAME_OVER) {
        hudStatus.textContent = "GAME OVER";
        hudStatus.classList.add("is-stalled");
      } else if (levelComplete) {
        hudStatus.textContent = "COMPLETE";
        hudStatus.classList.add("is-complete");
      } else if (winchStalled) {
        hudStatus.textContent = "STALLED";
        hudStatus.classList.add("is-stalled");
      } else {
        hudStatus.textContent = "PLAYING";
      }
    }
    if (dampSpongeBtn) {
      dampSpongeBtn.textContent = `🧽 DAMP SPONGE (${spongeUsesLeft})`;
      dampSpongeBtn.disabled = gameState !== GAME_STATES.PLAYING || spongeUsesLeft <= 0 || levelComplete;
    }
    if (nextLevelBtn) {
      nextLevelBtn.disabled = !(gameState === GAME_STATES.PLAYING && levelComplete);
    }
  }

  function useDampSponge() {
    if (spongeUsesLeft <= 0 || levelComplete) return;
    spongeUsesLeft -= 1;
    const restoreAmount = PLASTER_DURATION * 0.25; // +25% wetness (+7.5s)
    plasterTimeLeft = Math.min(PLASTER_DURATION, plasterTimeLeft + restoreAmount);
    if (plasterTimeLeft > 0) plasterDry = false;
    for (const node of capstanNodes) {
      node.localPlaster = Math.min(PLASTER_DURATION, node.localPlaster + restoreAmount);
      if (node.localPlaster > 0) node.localDry = false;
    }
    spongeFlash = 1.0;
    syncHud();
  }

  if (dampSpongeBtn) {
    dampSpongeBtn.addEventListener("click", useDampSponge);
  }

  function startFreshGame() {
    score = 0;
    lastPlasterBonus = 0;
    currentLevel = 1;
    currentPhase = 1;
    levelComplete = false;
    spongeUsesLeft = MAX_SPONGE_USES;
    plasterTimeLeft = PLASTER_DURATION;
    plasterDry = false;
    ropeTension = 0;
    ropeSnapTimer = 0;
    barge.reset();
    loadLevel(1);
    detectRailChargeConflicts();
    setGameState(GAME_STATES.SCREENING, 1.5);
  }

  function advanceToNextLevel() {
    if (!levelComplete) return;
    setGameState(GAME_STATES.PHASE_TRANSITION, 1.4);
  }

  function beginNextLevelAfterTransition() {
    currentPhase = Math.min(TOTAL_PHASES, currentPhase + 1);
    currentLevel += 1;
    levelComplete = false;
    spongeUsesLeft = MAX_SPONGE_USES;
    plasterTimeLeft = PLASTER_DURATION;
    plasterDry = false;
    ropeTension = 0;
    ropeSnapTimer = 0;
    barge.reset();
    loadLevel(currentLevel);
    detectRailChargeConflicts();
    setGameState(GAME_STATES.SCREENING, 1.5);
  }

  if (nextLevelBtn) {
    nextLevelBtn.addEventListener("click", advanceToNextLevel);
  }

  // Heavy wooden barge entity with a periodic river current force
  const CURRENT_SHIFT_INTERVAL = 8.0; // seconds between current shifts
  const CURRENT_STATES = [
    { force: -38, label: "STEADY WEST" },
    { force: -58, label: "SURGE WEST" },
    { force:  16, label: "EDDY EAST" },
    { force: -24, label: "GENTLE WEST" },
    { force: -64, label: "TORRENT WEST" }
  ];
  let currentStateIdx = 0;
  let currentShiftTimer = CURRENT_SHIFT_INTERVAL;
  let currentForce = CURRENT_STATES[0].force;
  let targetCurrentForce = CURRENT_STATES[0].force;
  let currentScrollPhase = 0;
  const WATER_DRAG = 1.6;    // linear hydrodynamic damping

  function updateRiverCurrent(dt) {
    currentShiftTimer -= dt;
    if (currentShiftTimer <= 0) {
      currentShiftTimer += CURRENT_SHIFT_INTERVAL;
      currentStateIdx = (currentStateIdx + 1) % CURRENT_STATES.length;
      targetCurrentForce = CURRENT_STATES[currentStateIdx].force;
    }
    // Smoothly ease river force toward the new target
    currentForce += (targetCurrentForce - currentForce) * Math.min(1, dt * 2.2);
    // Accumulate scroll phase proportional to current direction & strength
    currentScrollPhase += currentForce * dt * 1.15;
  }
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

  function updateBarge(dt, haulForce) {
    barge.bobPhase += dt * 1.9;

    // On Level 2+, a second tied barge increases total weight progressively against the current
    const weightFactor = currentLevel === 1 ? 1.0 : 1.45 + currentLevel * 0.14;
    const effectiveHaul = haulForce / weightFactor;

    // Apply periodic river current force + rightward capstan haul force
    barge.vx += (currentForce + effectiveHaul) * dt;
    // Linear water drag for terminal drift velocity
    barge.vx -= barge.vx * WATER_DRAG * dt;

    barge.x += barge.vx * dt;

    // Clamp at the left edge of the fresco frame (keep trailing tied barge visible on Level 2+)
    const minX = isDomeLevel ? 176 : 28;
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
      if (!winchStalled && !levelComplete) {
        levelComplete = true;
        // Award score based on remaining wet plaster percentage
        lastPlasterBonus = Math.round((plasterTimeLeft / PLASTER_DURATION) * 1000);
        score += lastPlasterBonus;
        playMosaicChime();
        if (currentLevel >= MAX_LEVEL) {
          setGameState(GAME_STATES.VICTORY);
        } else {
          syncHud();
        }
      }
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

    // Level 2+: draw second tied barge trailing behind the lead barge
    if (isDomeLevel) {
      const tw = 128;
      const tGap = 24;
      const tBob = Math.sin(barge.bobPhase - 0.9) * 2.0;
      const tTilt = Math.sin(barge.bobPhase * 0.75 + 1.2) * 0.011;
      const tcx = barge.x - tGap - tw * 0.5;
      const tcy = barge.y + tBob;
      const thw = tw * 0.5;

      // Heavy hemp tow rope linking trailing barge bow to lead barge stern
      const ropeStartX = barge.x - tGap - 6;
      const ropeStartY = tcy - 8;
      const ropeEndX = barge.x + 4;
      const ropeEndY = cy - 9;
      const sag = Math.max(2, 10 - Math.abs(barge.vx) * 0.08);
      ctx.save();
      ctx.strokeStyle = "rgba(38, 22, 10, 0.3)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ropeStartX, ropeStartY + 2);
      ctx.quadraticCurveTo((ropeStartX + ropeEndX) * 0.5, (ropeStartY + ropeEndY) * 0.5 + sag + 2, ropeEndX, ropeEndY + 2);
      ctx.stroke();
      ctx.strokeStyle = "#d9b574";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ropeStartX, ropeStartY);
      ctx.quadraticCurveTo((ropeStartX + ropeEndX) * 0.5, (ropeStartY + ropeEndY) * 0.5 + sag, ropeEndX, ropeEndY);
      ctx.stroke();
      ctx.restore();

      // Draw trailing barge hull & cargo
      ctx.save();
      ctx.translate(tcx, tcy);
      ctx.rotate(tTilt);

      // Cargo crates
      ctx.fillStyle = "#96693d";
      ctx.fillRect(-thw + 22, -24, 34, 22);
      ctx.strokeStyle = "#3a2210";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-thw + 22, -24, 34, 22);
      ctx.fillStyle = "#b09976";
      ctx.fillRect(6, -18, 30, 16);
      ctx.strokeRect(6, -18, 30, 16);

      // Hull
      const thg = ctx.createLinearGradient(0, -8, 0, 20);
      thg.addColorStop(0, "#835731");
      thg.addColorStop(0.5, "#644022");
      thg.addColorStop(1, "#3f2612");
      ctx.fillStyle = thg;
      ctx.beginPath();
      ctx.moveTo(-thw, -9);
      ctx.lineTo(thw, -9);
      ctx.quadraticCurveTo(thw - 4, 12, thw - 20, 18);
      ctx.lineTo(-thw + 20, 18);
      ctx.quadraticCurveTo(-thw + 4, 12, -thw, -9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2d1a0c";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top rail
      ctx.fillStyle = "#a37544";
      ctx.fillRect(-thw - 2, -12, tw + 4, 4.5);
      ctx.strokeStyle = "#36200f";
      ctx.lineWidth = 1.1;
      ctx.strokeRect(-thw - 2, -12, tw + 4, 4.5);

      ctx.restore();
    }
  }

  // Drying lime plaster timer (30 seconds, wet cream -> cracked stone)
  const PLASTER_DURATION = 30;
  let plasterTimeLeft = PLASTER_DURATION;
  let plasterDry = false;

  function updatePlasterTimer(dt) {
    if (barge.docked || plasterDry) return;
    plasterTimeLeft = Math.max(0, plasterTimeLeft - dt);
    if (plasterTimeLeft <= 0) {
      plasterDry = true;
      playPlasterCrack();
    }
  }

  function lerpChannel(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function lerpRgb(c1, c2, t) {
    return `rgb(${lerpChannel(c1[0], c2[0], t)}, ${lerpChannel(c1[1], c2[1], t)}, ${lerpChannel(c1[2], c2[2], t)})`;
  }

  function drawPlasterProgressBar() {
    const progress = plasterTimeLeft / PLASTER_DURATION; // 1 = wet cream, 0 = cracked stone
    const dryness = 1 - progress;

    const bw = 380;
    const bh = 14;
    const bx = (W - bw) * 0.5;
    const by = 24;

    // Color shift: wet cream -> dry parchment -> cracked stone
    const wetCream = [247, 237, 212];
    const midParchment = [208, 186, 146];
    const crackedStone = [132, 120, 106];

    const fillColor =
      dryness < 0.5
        ? lerpRgb(wetCream, midParchment, dryness * 2)
        : lerpRgb(midParchment, crackedStone, (dryness - 0.5) * 2);

    ctx.save();

    // Dark recessed stone trough
    ctx.fillStyle = "rgba(54, 42, 30, 0.72)";
    ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);

    // Remaining plaster fill
    const fillW = Math.max(0, bw * progress);
    if (fillW > 0) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(bx, by, fillW, bh);

      // Subtle glossy highlight while wet
      if (progress > 0.35) {
        ctx.fillStyle = `rgba(255, 252, 240, ${(progress - 0.35) * 0.45})`;
        ctx.fillRect(bx, by + 1, fillW, 4);
      }

      // Hairline plaster cracks appearing inside the bar as it dries
      if (dryness > 0.3) {
        const crackAlpha = Math.min(0.65, (dryness - 0.3) * 0.95);
        ctx.strokeStyle = `rgba(52, 42, 32, ${crackAlpha})`;
        ctx.lineWidth = 0.9;
        const crackCount = Math.floor(dryness * 14);
        ctx.beginPath();
        for (let i = 0; i < crackCount; i++) {
          const cx = bx + ((i * 29 + 17) % Math.max(12, fillW));
          if (cx > bx + fillW - 4) continue;
          ctx.moveTo(cx, by + 1);
          ctx.lineTo(cx + (i % 2 === 0 ? 4 : -4), by + bh * 0.52);
          ctx.lineTo(cx + (i % 2 === 0 ? 1 : -2), by + bh - 1);
        }
        ctx.stroke();
      }
    }

    // Outer gilt/sepia border
    ctx.strokeStyle = plasterDry ? "#6b5d4f" : "#c79e54";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);

    // Left label
    ctx.fillStyle = "#3c2411";
    ctx.font = 'bold 11px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("LIME PLASTER", bx - 10, by + bh * 0.5 + 0.5);

    // Right countdown readout
    ctx.textAlign = "left";
    ctx.fillStyle = plasterDry ? "#7a2c1c" : "#3c2411";
    ctx.fillText(plasterDry ? "DRY — LOCKED" : `${plasterTimeLeft.toFixed(1)}s`, bx + bw + 10, by + bh * 0.5 + 0.5);

    ctx.restore();
  }

  function drawTensionGauge(t) {
    const gw = 16;
    const gh = 176;
    const gx = W - 46;
    const gy = 148;
    const ratio = Math.max(0, Math.min(1, ropeTension / 100));
    const spiking = isCurrentSpiking();
    const shakeX = ratio > 0.72 || ropeSnapTimer > 0 ? Math.sin(t * 48) * 1.5 : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    // Brass-framed recessed trough
    ctx.fillStyle = "rgba(42, 28, 16, 0.82)";
    ctx.fillRect(gx - 3, gy - 3, gw + 6, gh + 6);

    // Tension fill from bottom up (hemp ochre -> amber -> danger crimson)
    const fh = gh * ratio;
    if (fh > 0) {
      let color = "#c9a662";
      if (ratio > 0.72) color = "#c43b2b";
      else if (ratio > 0.45) color = "#de8b35";
      ctx.fillStyle = color;
      ctx.fillRect(gx, gy + gh - fh, gw, fh);
    }

    // Subtle tick marks
    ctx.strokeStyle = "rgba(240, 224, 188, 0.38)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const ty = gy + (gh * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, ty);
      ctx.lineTo(gx + gw, ty);
      ctx.stroke();
    }

    ctx.strokeStyle = spiking ? "#e87642" : "#c79e54";
    ctx.lineWidth = spiking ? 2 : 1.4;
    ctx.strokeRect(gx - 3, gy - 3, gw + 6, gh + 6);

    // Label above & readout below
    ctx.fillStyle = "#3c2411";
    ctx.font = 'bold 9px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("TENSION", gx + gw * 0.5, gy - 11);
    ctx.fillStyle = ratio > 0.72 || ropeSnapTimer > 0 ? "#9e2418" : "#3c2411";
    ctx.fillText(`${Math.round(ropeTension)}%`, gx + gw * 0.5, gy + gh + 14);

    if (spiking && ropeSnapTimer <= 0) {
      ctx.fillStyle = "#9e2418";
      ctx.font = 'bold 8px "Palatino Linotype", Georgia, serif';
      ctx.fillText("SPIKE!", gx + gw * 0.5, gy - 22);
    }

    ctx.restore();

    // Rope snap warning banner
    if (ropeSnapTimer > 0) {
      const bw = 310;
      const bh = 32;
      const bx = (W - bw) * 0.5;
      const by = 86;
      ctx.save();
      ctx.fillStyle = "rgba(116, 28, 18, 0.92)";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = "#f2c15a";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = "#fff1c9";
      ctx.font = 'bold 13px "Palatino Linotype", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ROPE SNAPPED! BARGE SLIPPED BACK", W * 0.5, by + bh * 0.5 + 0.5);
      ctx.restore();
    }
  }

  function drawCompletionBanner() {
    if (!levelComplete) return;
    const bw = 360;
    const bh = 44;
    const bx = (W - bw) * 0.5;
    const by = 128;

    ctx.save();
    ctx.fillStyle = "rgba(44, 72, 34, 0.92)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "#d9b86c";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = "#f4f7e6";
    ctx.font = 'bold 15px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      isDomeLevel
        ? `LEVEL ${currentLevel} COMPLETE — BOTH BARGES DOCKED`
        : `LEVEL ${currentLevel} COMPLETE — BARGE DOCKED`,
      W * 0.5,
      by + bh * 0.5 + 0.5
    );
    ctx.restore();
  }

  let lastTime = performance.now();
  syncHud();

  function drawStateOverlay() {
    if (gameState === GAME_STATES.PLAYING) return;

    ctx.save();
    if (gameState === GAME_STATES.SCREENING) {
      ctx.fillStyle = "rgba(42, 28, 14, 0.24)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(62, 40, 20, 0.88)";
      ctx.fillRect(W * 0.5 - 165, H * 0.5 - 28, 330, 56);
      ctx.strokeStyle = "#d9b86c";
      ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.5 - 165, H * 0.5 - 28, 330, 56);
      ctx.fillStyle = "#fff2d1";
      ctx.font = 'bold 16px "Palatino Linotype", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`INSPECTING LEVEL ${currentLevel}…`, W * 0.5, H * 0.5 + 1);
      ctx.restore();
      return;
    }

    // Dimmed parchment overlay for START, PHASE_TRANSITION, VICTORY, GAME_OVER
    ctx.fillStyle = "rgba(32, 20, 10, 0.58)";
    ctx.fillRect(0, 0, W, H);

    const bw = 420;
    const bh = 156;
    const bx = (W - bw) * 0.5;
    const by = (H - bh) * 0.5;
    ctx.fillStyle = "#efe0be";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "#7a5328";
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.strokeStyle = "#d4ab5a";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#3c2411";

    if (gameState === GAME_STATES.START) {
      ctx.font = 'bold 26px "Palatino Linotype", Georgia, serif';
      ctx.fillText("FRESCO CAPSTAN", W * 0.5, by + 48);
      ctx.font = 'italic 13px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#5c3e20";
      ctx.fillText("Haul the river barge before the lime plaster dries.", W * 0.5, by + 84);
      ctx.font = 'bold 14px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#8f4226";
      ctx.fillText("CLICK ANYWHERE TO START", W * 0.5, by + 120);
    } else if (gameState === GAME_STATES.PHASE_TRANSITION) {
      ctx.font = 'bold 22px "Palatino Linotype", Georgia, serif';
      ctx.fillText(`PHASE ${currentLevel} COMPLETE`, W * 0.5, by + 50);
      ctx.font = '14px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#4d6b38";
      ctx.fillText(`Wet Plaster Bonus: +${lastPlasterBonus}`, W * 0.5, by + 86);
      ctx.font = 'italic 13px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#5c3e20";
      const nextName = LEVEL_NAMES[currentLevel + 1] || "Next Scaffold";
      ctx.fillText(`Preparing Level ${currentLevel + 1}: ${nextName}…`, W * 0.5, by + 118);
    } else if (gameState === GAME_STATES.VICTORY) {
      ctx.font = 'bold 24px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#3a6128";
      ctx.fillText("VICTORY!", W * 0.5, by + 46);
      ctx.font = 'bold 16px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#3c2411";
      ctx.fillText(`Final Score: ${score}`, W * 0.5, by + 84);
      ctx.font = 'bold 13px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#8f4226";
      ctx.fillText("CLICK TO PLAY AGAIN", W * 0.5, by + 120);
    } else if (gameState === GAME_STATES.GAME_OVER) {
      ctx.font = 'bold 24px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#8f2c1c";
      ctx.fillText("GAME OVER", W * 0.5, by + 46);
      ctx.font = 'bold 15px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#3c2411";
      ctx.fillText(`Score: ${score}`, W * 0.5, by + 84);
      ctx.font = 'bold 13px "Palatino Linotype", Georgia, serif';
      ctx.fillStyle = "#8f4226";
      ctx.fillText("CLICK TO RETRY", W * 0.5, by + 120);
    }
    ctx.restore();
  }

  function render(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001));
    lastTime = now;
    const t = now * 0.001;

    if (gameState === GAME_STATES.SCREENING) {
      stateTimer -= dt;
      if (stateTimer <= 0) setGameState(GAME_STATES.PLAYING);
    } else if (gameState === GAME_STATES.PHASE_TRANSITION) {
      stateTimer -= dt;
      if (stateTimer <= 0) beginNextLevelAfterTransition();
    } else if (gameState === GAME_STATES.PLAYING) {
      updatePlasterTimer(dt);
      updateRiverCurrent(dt);
      updateWaterAmbience();
      updatePlasterDustHazard(dt);
      const haulForce = updateCapstans(dt);
      updateBarge(dt, haulForce);
    }

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(backdrop, 0, 0);
    drawFastDryZones(t);
    drawScaffoldRails();
    drawGoldenMosaicLinks(t);
    drawHaulRopes();
    drawCapstanNodes();
    drawPlasterDustHazard(t);
    drawSparkWarning(t);
    drawRiverChannel(t);
    drawTargetDock(t);
    drawBarge(t);
    drawDustMotes(t);
    drawPlasterProgressBar();
    if (spongeFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(176, 224, 218, ${spongeFlash * 0.22})`;
      ctx.fillRect(0, 0, W, QUAY_TOP);
      ctx.restore();
      spongeFlash = Math.max(0, spongeFlash - dt * 2.2);
    }
    drawTensionGauge(t);
    drawCompletionBanner();
    drawStateOverlay();
    drawFrescoBorder();
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
