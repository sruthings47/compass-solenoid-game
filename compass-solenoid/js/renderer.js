window.CS = window.CS || {};

CS.Renderer = {
  bgMotes: null,

  initBackground(count = 55) {
    this.bgMotes = [];

    for (let i = 0; i < count; i++) {
      this.bgMotes.push({
        x: Math.random() * 1400,
        y: Math.random() * 620,
        r: 1 + Math.random() * 2.2,
        speed: 10 + Math.random() * 25,
        alpha: 0.15 + Math.random() * 0.45,
        parallax: 0.15 + Math.random() * 0.35
      });
    }
  },

  render(ctx, state) {
    const { width, height } = ctx.canvas;
    const {
      level,
      player,
      camera,
      time,
      pulses,
      particles,
      floatingTexts
    } = state;

    if (!this.bgMotes) this.initBackground();

    ctx.save();

    this._drawBackground(ctx, width, height, camera, time, level);

    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    if (level) {
      this._drawHints(ctx, level.hints, time);

      // Phase 20: Animated magnetic-field visuals
      this._drawMagneticFields(ctx, level.magneticFields, time);

      this._drawConduits(ctx, level, time);
      this._drawStorms(ctx, level.storms, time);
      this._drawPlatforms(ctx, level.platforms, time);
      this._drawHazards(ctx, level.hazards, time);
      this._drawLocks(ctx, level.locks, time);
      this._drawNodes(ctx, level.nodes, player, time);

      this._drawMagneticPull(ctx, player, level.crystals, time);
      this._drawCrystals(ctx, level.crystals, time);
      this._drawPortal(ctx, level.portal, time);

      this._drawBoss(ctx, level.boss, time);
      this._drawBossAttacks(ctx, level.boss, time);

      if (level.boss && level.boss.defeated) {
        this._drawBossVictoryEffect(ctx, level.boss, time);
      }

      this._drawPulses(ctx, pulses);
      this._drawPlayer(ctx, player, time);
      this._drawParticles(ctx, particles);
      this._drawFloatingTexts(ctx, floatingTexts);
    }

    ctx.restore();
  },

  // Phase 20: Magnetic field zones
  _drawMagneticFields(ctx, fields, time) {
    if (!fields || !fields.length) return;

    ctx.save();

    for (const field of fields) {
      const { x, y, w, h, forceX, forceY, label } = field;

      const strength = Math.min(
        1,
        Math.hypot(forceX || 0, forceY || 0) / 300
      );

      const upward = (forceY || 0) < -20;
      const downward = (forceY || 0) > 20;
      const reverse = (forceX || 0) < -20;

      const color = upward
        ? '#a855f7'
        : downward
          ? '#ffb84d'
          : reverse
            ? '#ff5d9e'
            : '#00f0ff';

      const pulse = 0.5 + Math.sin(time * 3 + x * 0.01) * 0.15;

      ctx.save();

      // Soft magnetic glow
      const glow = ctx.createLinearGradient(x, y, x + w, y + h);

      glow.addColorStop(
        0,
        `rgba(0, 240, 255, ${0.025 + strength * 0.035})`
      );

      glow.addColorStop(
        0.5,
        `rgba(168, 85, 247, ${0.045 + strength * 0.035})`
      );

      glow.addColorStop(
        1,
        `rgba(0, 240, 255, ${0.025 + strength * 0.035})`
      );

      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);

      // Animated outer border
      ctx.strokeStyle = color;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -time * 22;

      ctx.shadowColor = color;
      ctx.shadowBlur = 12;

      ctx.strokeRect(x, y, w, h);

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // Moving magnetic streamlines
      const horizontal = Math.abs(forceX || 0) >= Math.abs(forceY || 0);

      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.35 + pulse * 0.3;
      ctx.lineWidth = 1.4;

      if (horizontal) {
        const direction = Math.sign(forceX || 1);

        for (let i = 0; i < 6; i++) {
          const rowY = y + 28 + i * Math.max(1, (h - 48) / 5);
          const travel = (time * 65 + i * 47) % (w + 50);
          const startX = direction > 0
            ? x - 20 + travel
            : x + w + 20 - travel;

          ctx.beginPath();
          ctx.moveTo(startX, rowY);
          ctx.lineTo(
            startX + direction * 24,
            rowY + Math.sin(time * 3 + i) * 5
          );
          ctx.stroke();
        }
      } else {
        const direction = Math.sign(forceY || -1);

        for (let i = 0; i < 6; i++) {
          const colX = x + 25 + i * Math.max(1, (w - 50) / 5);
          const travel = (time * 65 + i * 43) % (h + 50);
          const startY = direction > 0
            ? y - 20 + travel
            : y + h + 20 - travel;

          ctx.beginPath();
          ctx.moveTo(colX, startY);
          ctx.lineTo(
            colX + Math.sin(time * 3 + i) * 5,
            startY + direction * 24
          );
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;

      // Direction arrows
      const angle = Math.atan2(forceY || 0, forceX || 0);
      const arrowSpacing = 95;
      const arrowCount = Math.max(1, Math.floor(w / arrowSpacing));

      for (let i = 0; i < arrowCount; i++) {
        const ax = x + (i + 0.5) * (w / arrowCount);
        const ay = y + h / 2 +
          Math.sin(time * 2 + i * 1.5) * Math.min(12, h * 0.04);

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);

        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45 + pulse * 0.35;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;

        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.moveTo(3, -6);
        ctx.lineTo(9, 0);
        ctx.lineTo(3, 6);
        ctx.stroke();

        ctx.restore();
      }

      // Field label
      if (label) {
        ctx.globalAlpha = 0.85;
        ctx.font = '700 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        ctx.fillText(label, x + w / 2, y + 16);
      }

      ctx.restore();
    }

    ctx.restore();
  },

  _drawBackground(ctx, w, h, camera, time, level) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);

    sky.addColorStop(0, '#040814');
    sky.addColorStop(0.55, '#09142b');
    sky.addColorStop(1, '#050b18');

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.22;

    for (let band = 0; band < 3; band++) {
      ctx.beginPath();

      const baseY = 120 + band * 110;
      const color = band === 1 ? '#a855f7' : '#00f0ff';

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;

      for (let x = 0; x <= w; x += 24) {
        const wave = Math.sin(
          (x + camera.x * 0.15) * 0.005 +
          time * (0.7 + band * 0.25) + band
        ) * 32;

        if (x === 0) {
          ctx.moveTo(x, baseY + wave);
        } else {
          ctx.lineTo(x, baseY + wave);
        }
      }

      ctx.stroke();
    }

    ctx.restore();

    const pylonSpacing = 320;
    const parallaxX = camera.x * 0.28;
    const firstIdx = Math.floor(parallaxX / pylonSpacing) - 1;

    for (let i = firstIdx; i < firstIdx + 6; i++) {
      const px = i * pylonSpacing - parallaxX + 120;
      const ph = 240 + ((Math.abs(i * 97) % 5) * 38);
      const py = h - ph;

      ctx.fillStyle = 'rgba(11, 22, 46, 0.72)';
      ctx.fillRect(px, py, 44, ph);
      ctx.fillRect(px - 10, py + 26, 64, 10);
      ctx.fillRect(px - 6, py + 62, 56, 8);

      const pulse = 0.45 + 0.45 * Math.sin(time * 2.2 + i);

      ctx.fillStyle = level && level.id === 2
        ? `rgba(255, 59, 107, ${0.28 + pulse * 0.35})`
        : `rgba(0, 240, 255, ${0.25 + pulse * 0.35})`;

      ctx.fillRect(px + 10, py + 8, 24, 6);
    }

    const gridSize = 64;
    const gxOff = -(camera.x * 0.45) % gridSize;

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = gxOff; x < w; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }

    for (let y = 0; y < h; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }

    ctx.stroke();

    for (const m of this.bgMotes) {
      const sx = (
        (m.x - camera.x * m.parallax + time * m.speed) %
        (w + 40) + (w + 40)
      ) % (w + 40) - 20;

      const sy = (
        m.y + Math.sin(time * 1.4 + m.x) * 14 + h
      ) % h;

      ctx.fillStyle = `rgba(125, 249, 255, ${m.alpha})`;

      ctx.beginPath();
      ctx.arc(sx, sy, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  _drawHints(ctx, hints, time) {
    if (!hints) return;

    ctx.save();
    ctx.font = '700 12px Consolas, monospace';
    ctx.textAlign = 'center';

    for (const h of hints) {
      const alpha = 0.72 + 0.2 * Math.sin(time * 2.4 + h.x * 0.01);
      const metrics = ctx.measureText(h.text);
      const padX = 14;
      const boxW = metrics.width + padX * 2;

      ctx.fillStyle = 'rgba(6, 14, 30, 0.72)';
      ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.45})`;
      ctx.lineWidth = 1;

      this._roundRect(ctx, h.x - boxW / 2, h.y - 16, boxW, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(190, 248, 255, ${alpha})`;
      ctx.fillText(h.text, h.x, h.y + 1);
    }

    ctx.restore();
  },

  _drawConduits(ctx, level, time) {
    ctx.save();

    for (const node of level.nodes) {
      let targetX = null;
      let targetY = null;

      if (node.lockId) {
        const lock = level.locks.find(l => l.id === node.lockId);

        if (lock) {
          targetX = lock.x + lock.w / 2;
          targetY = lock.y + 24 + (node.pinIndex || 0) * 26;
        }
      } else if (node.bridgeGroup) {
        const plat = level.platforms.find(
          p => p.bridgeGroup === node.bridgeGroup
        );

        if (plat) {
          targetX = plat.x + 12;
          targetY = plat.y + plat.h / 2;
        }
      }

      if (targetX === null) continue;

      const midX = (node.x + targetX) * 0.5;

      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(midX, node.y);
      ctx.lineTo(midX, targetY);
      ctx.lineTo(targetX, targetY);

      ctx.lineWidth = node.energized ? 3 : 2;
      ctx.strokeStyle = node.energized
        ? 'rgba(16, 245, 160, 0.85)'
        : 'rgba(255, 184, 77, 0.25)';

      ctx.setLineDash(node.energized ? [] : [6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      if (node.energized) {
        const t = (time * 1.4) % 1;
        const px = CS.Utils.lerp(node.x, targetX, t);
        const py = t < 0.5 ? node.y : targetY;

        ctx.fillStyle = '#10f5a0';
        ctx.shadowColor = '#10f5a0';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
      }
    }

    ctx.restore();
  },

  _drawPlatforms(ctx, platforms, time) {
    for (const p of platforms) {
      if (p.kind === 'bridge') {
        this._drawBridgePlatform(ctx, p, time);
        continue;
      }

      ctx.save();

      if (p.kind === 'ice') {
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);

        grad.addColorStop(0, '#0e4c6b');
        grad.addColorStop(1, '#082036');

        ctx.fillStyle = grad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = '#7df9ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.fillRect(p.x, p.y, p.w, 5);
        ctx.shadowBlur = 0;

        ctx.strokeStyle = 'rgba(125, 249, 255, 0.45)';
        ctx.lineWidth = 2;

        const offset = (time * 55) % 28;

        ctx.beginPath();

        for (let sx = p.x + offset; sx < p.x + p.w - 10; sx += 28) {
          ctx.moveTo(sx, p.y + 10);
          ctx.lineTo(sx + 8, p.y + 14);
          ctx.lineTo(sx, p.y + 18);
        }

        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

      } else if (p.kind === 'drag') {
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);

        grad.addColorStop(0, '#3d2210');
        grad.addColorStop(1, '#1a0e07');

        ctx.fillStyle = grad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = '#ffb84d';
        ctx.shadowColor = '#ff8c24';
        ctx.shadowBlur = 10;
        ctx.fillRect(p.x, p.y, p.w, 5);
        ctx.shadowBlur = 0;

        ctx.fillStyle = 'rgba(255, 184, 77, 0.32)';

        for (let sx = p.x + 8; sx < p.x + p.w - 10; sx += 18) {
          ctx.fillRect(sx, p.y + 8, 8, Math.min(10, p.h - 10));
        }

        ctx.strokeStyle = 'rgba(255, 184, 77, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

      } else {
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);

        grad.addColorStop(0, '#162542');
        grad.addColorStop(1, '#0b1326');

        ctx.fillStyle = grad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = '#00d2ff';
        ctx.fillRect(p.x, p.y, p.w, 3);

        ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);

        for (let sx = p.x + 48; sx < p.x + p.w - 12; sx += 48) {
          ctx.beginPath();
          ctx.moveTo(sx, p.y + 4);
          ctx.lineTo(sx, p.y + Math.min(p.h - 2, 20));
          ctx.stroke();
        }
      }

      if (p.label) {
        ctx.font = '700 10px Consolas, monospace';
        ctx.fillStyle = p.kind === 'ice' ? '#7df9ff' : '#ffd089';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, p.x + p.w / 2, p.y - 6);
      }

      ctx.restore();
    }
  },

  _drawBridgePlatform(ctx, p, time) {
    ctx.save();

    if (p.active) {
      ctx.fillStyle = 'rgba(16, 245, 160, 0.25)';
      ctx.strokeStyle = '#10f5a0';
      ctx.shadowColor = '#10f5a0';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;

      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      ctx.fillStyle = '#7dffcf';
      ctx.fillRect(p.x, p.y, p.w, 4);
    } else {
      const flicker = 0.25 + 0.15 * Math.sin(time * 7);

      ctx.strokeStyle = `rgba(0, 240, 255, ${flicker})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.setLineDash([]);
    }

    ctx.restore();
  },

  _drawStorms(ctx, storms, time) {
    if (!storms) return;

    for (const s of storms) {
      const suppressed = s.suppressedTimer > 0;
      ctx.save();

      const grad = ctx.createRadialGradient(
        s.x + s.w / 2,
        s.y + s.h / 2,
        20,
        s.x + s.w / 2,
        s.y + s.h / 2,
        Math.max(s.w, s.h) * 0.65
      );

      if (suppressed) {
        grad.addColorStop(0, 'rgba(0, 240, 255, 0.12)');
        grad.addColorStop(1, 'rgba(0, 240, 255, 0.02)');
      } else {
        grad.addColorStop(0, 'rgba(255, 59, 107, 0.22)');
        grad.addColorStop(0.65, 'rgba(168, 85, 247, 0.14)');
        grad.addColorStop(1, 'rgba(255, 59, 107, 0.03)');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(s.x, s.y, s.w, s.h);

      ctx.strokeStyle = suppressed
        ? 'rgba(0, 240, 255, 0.45)'
        : 'rgba(255, 59, 107, 0.5)';

      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.setLineDash([]);

      const dirX = Math.sign(s.forceX) || 1;

      ctx.strokeStyle = suppressed
        ? 'rgba(0, 240, 255, 0.25)'
        : 'rgba(255, 110, 150, 0.55)';

      ctx.lineWidth = 1.6;
      const speed = suppressed ? 40 : 190;

      for (let i = 0; i < 10; i++) {
        const rowY = s.y + 24 + ((i * 31) % (s.h - 40));
        const travel = ((time * speed + i * 73) % (s.w - 40));
        const sx = dirX > 0 ? s.x + travel : s.x + s.w - travel;
        const len = 26 * dirX;

        ctx.beginPath();
        ctx.moveTo(sx, rowY);
        ctx.lineTo(sx + len, rowY + (s.forceY < -80 ? -8 : 0));
        ctx.stroke();
      }

      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = suppressed ? '#7df9ff' : '#ff85a6';

      ctx.fillText(
        suppressed
          ? `STORM SUPPRESSED (${s.suppressedTimer.toFixed(1)}s)`
          : `⚡ ${s.label}`,
        s.x + s.w / 2,
        s.y + 16
      );

      ctx.restore();
    }
  },

  _drawHazards(ctx, hazards, time) {
    if (!hazards) return;

    ctx.save();

    for (const h of hazards) {
      const count = Math.max(2, Math.floor(h.w / 14));
      const spikeW = h.w / count;
      const glow = 0.7 + 0.3 * Math.sin(time * 8 + h.x);

      ctx.fillStyle = `rgba(255, 59, 107, ${glow})`;
      ctx.shadowColor = '#ff3b6b';
      ctx.shadowBlur = 10;

      for (let i = 0; i < count; i++) {
        const sx = h.x + i * spikeW;

        ctx.beginPath();
        ctx.moveTo(sx + 1, h.y + h.h);
        ctx.lineTo(sx + spikeW / 2, h.y);
        ctx.lineTo(sx + spikeW - 1, h.y + h.h);
        ctx.closePath();
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#5c1028';
      ctx.fillRect(h.x, h.y + h.h - 4, h.w, 4);
    }

    ctx.restore();
  },

  _drawLocks(ctx, locks, time) {
    for (const lock of locks) {
      ctx.save();

      const slideOffset = lock.openProgress * (lock.h - 14);
      const drawH = Math.max(12, lock.h - slideOffset);

      if (!lock.unlocked || lock.openProgress < 0.98) {
        ctx.fillStyle = '#1c1229';
        ctx.fillRect(lock.x, lock.y, lock.w, drawH);

        const beamColor = lock.unlocked ? '#10f5a0' : '#ff3b6b';

        ctx.strokeStyle = beamColor;
        ctx.shadowColor = beamColor;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.strokeRect(lock.x + 2, lock.y + 2, lock.w - 4, drawH - 4);

        ctx.fillStyle = lock.unlocked
          ? 'rgba(16,245,160,0.28)'
          : 'rgba(255,59,107,0.28)';

        for (let sy = lock.y + 10; sy < lock.y + drawH - 10; sy += 16) {
          ctx.fillRect(lock.x + 6, sy, lock.w - 12, 6);
        }

        ctx.shadowBlur = 0;
      }

      const pinBoxW = lock.pinsRequired * 18 + 10;
      const pinBoxX = lock.x + lock.w / 2 - pinBoxW / 2;
      const pinBoxY = lock.y - 36;

      ctx.fillStyle = 'rgba(8, 14, 28, 0.92)';
      ctx.strokeStyle = lock.unlocked ? '#10f5a0' : '#ffb84d';
      ctx.lineWidth = 1.5;

      this._roundRect(ctx, pinBoxX, pinBoxY, pinBoxW, 28, 5);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < lock.pinsRequired; i++) {
        const px = pinBoxX + 9 + i * 18;
        const engaged = i < lock.pinsEngaged;
        const lift = engaged ? -5 : 0;

        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(px, pinBoxY + 6, 10, 16);

        ctx.fillStyle = engaged ? '#10f5a0' : '#ff8c42';

        if (engaged) {
          ctx.shadowColor = '#10f5a0';
          ctx.shadowBlur = 8;
        }

        ctx.fillRect(px + 1, pinBoxY + 12 + lift, 8, 9);
        ctx.shadowBlur = 0;
      }

      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = lock.unlocked ? '#10f5a0' : '#ffd285';

      ctx.fillText(
        lock.unlocked
          ? `${lock.label} [OPEN]`
          : `${lock.label} [${lock.pinsEngaged}/${lock.pinsRequired}]`,
        lock.x + lock.w / 2,
        pinBoxY - 6
      );

      ctx.restore();
    }
  },

  _drawNodes(ctx, nodes, player, time) {
    for (const node of nodes) {
      ctx.save();

      const d = CS.Utils.dist(
        player.x + player.w / 2,
        player.y + player.h / 2,
        node.x,
        node.y
      );

      const inRange = d <= 175 && !node.energized;

      if (inRange) {
        const ringR = 28 + Math.sin(time * 6) * 4;

        ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);

        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.font = '700 11px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00f0ff';
        ctx.fillText('PRESS [E]', node.x, node.y - 34);
      }

      ctx.translate(node.x, node.y);
      ctx.rotate(time * (node.energized ? 3.2 : 1.0));

      const color = node.energized
        ? '#10f5a0'
        : (node.bridgeGroup ? '#00f0ff' : '#ffb84d');

      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = node.energized ? 18 : 10;
      ctx.lineWidth = 2.5;

      ctx.beginPath();

      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const rx = Math.cos(ang) * node.radius;
        const ry = Math.sin(ang) * node.radius;

        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }

      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = node.energized
        ? '#10f5a0'
        : 'rgba(255, 184, 77, 0.45)';

      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.save();
      ctx.font = '700 9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = node.energized ? '#7dffcf' : '#cbd5e1';
      ctx.fillText(node.label || 'NODE', node.x, node.y + 30);
      ctx.restore();
    }
  },

  _drawMagneticPull(ctx, player, crystals, time) {
    if (!player || !player.isMagnetPulling) return;

    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    ctx.save();

    for (const c of crystals) {
      if (c.collected || !c.magnetized) continue;

      const cx = c.x;
      const cy = c.y;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);

      ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -time * 35;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 12;
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      const glow = 0.6 + Math.sin(time * 12 + c.x) * 0.2;

      ctx.globalAlpha = glow;
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(cx, cy, 19 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();

      const progress = (time * 1.8) % 1;
      const particleX = cx + (px - cx) * progress;
      const particleY = cy + (py - cy) * progress;

      ctx.fillStyle = '#e9d5ff';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.arc(particleX, particleY, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
    }

    ctx.restore();
  },

  _drawCrystals(ctx, crystals, time) {
    for (const c of crystals) {
      if (c.collected) continue;

      const bobY = c.y + Math.sin(time * 3.4 + c.bobPhase) * 5;

      ctx.save();
      ctx.translate(c.x, bobY);

      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      halo.addColorStop(0, 'rgba(0, 240, 255, 0.55)');
      halo.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(time * 2 + c.bobPhase) * 0.18);

      ctx.fillStyle = '#00f0ff';
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b6fcff';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(4, 0);
      ctx.lineTo(0, 4);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  },

  _drawPortal(ctx, portal, time) {
    if (!portal) return;

    ctx.save();

    const cx = portal.x + portal.w / 2;
    const cy = portal.y + portal.h / 2;

    ctx.strokeStyle = portal.unlocked ? '#10f5a0' : '#475569';
    ctx.lineWidth = 4;
    ctx.shadowColor = portal.unlocked ? '#10f5a0' : 'transparent';
    ctx.shadowBlur = portal.unlocked ? 18 : 0;

    this._roundRect(ctx, portal.x, portal.y, portal.w, portal.h, 14);
    ctx.stroke();

    if (portal.unlocked) {
      const vortex = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);

      vortex.addColorStop(0, '#ffffff');
      vortex.addColorStop(0.35, '#10f5a0');
      vortex.addColorStop(0.75, 'rgba(0, 240, 255, 0.45)');
      vortex.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = vortex;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 22, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9cf8ff';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        18 + Math.sin(time * 5) * 2,
        time * 3,
        time * 3 + Math.PI * 1.4
      );
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(
        portal.x + 6,
        portal.y + 6,
        portal.w - 12,
        portal.h - 12
      );
    }

    ctx.shadowBlur = 0;
    ctx.font = '700 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = portal.unlocked ? '#10f5a0' : '#94a3b8';

    ctx.fillText(
      portal.unlocked ? 'EXIT OPEN' : 'LOCKED EXIT',
      cx,
      portal.y - 10
    );

    ctx.restore();
  },

  _drawBoss(ctx, boss, time) {
    if (!boss) return;

    const cx = boss.x + boss.w / 2;
    const cy = boss.y + boss.h / 2;

    const defeated = boss.defeated;
    const stunned = boss.stunTimer > 0;
    const chasing = boss.state === 'chase';

    ctx.save();

    if (defeated) {
      ctx.globalAlpha = 0.35 + Math.sin(time * 5) * 0.12;
    }

    const pulse = 0.75 + Math.sin(time * 5) * 0.25;

    const coreColor = defeated
      ? '#10f5a0'
      : stunned
        ? '#00f0ff'
        : chasing
          ? '#ff3b6b'
          : '#a855f7';

    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 3;
    ctx.globalAlpha *= pulse;
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = stunned ? 24 : 16;

    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      boss.w * 0.68 + Math.sin(time * 4) * 5,
      time * 1.5,
      time * 1.5 + Math.PI * 1.7
    );
    ctx.stroke();

    ctx.globalAlpha = defeated ? 0.4 : 1;

    const bodyGrad = ctx.createLinearGradient(
      boss.x,
      boss.y,
      boss.x + boss.w,
      boss.y + boss.h
    );

    bodyGrad.addColorStop(0, '#475569');
    bodyGrad.addColorStop(0.5, '#1e293b');
    bodyGrad.addColorStop(1, '#080f20');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 12;

    this._roundRect(ctx, boss.x, boss.y, boss.w, boss.h, 16);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(boss.x - 8, boss.y + 20);
    ctx.lineTo(boss.x + 12, boss.y + 7);
    ctx.lineTo(boss.x + 25, boss.y + 30);
    ctx.lineTo(boss.x + 8, boss.y + 43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(boss.x + boss.w + 8, boss.y + 20);
    ctx.lineTo(boss.x + boss.w - 12, boss.y + 7);
    ctx.lineTo(boss.x + boss.w - 25, boss.y + 30);
    ctx.lineTo(boss.x + boss.w - 8, boss.y + 43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const coreRadius = 15 + Math.sin(time * 7) * 2;

    const coreGlow = ctx.createRadialGradient(
      cx,
      cy,
      2,
      cx,
      cy,
      coreRadius * 2.2
    );

    coreGlow.addColorStop(0, '#ffffff');
    coreGlow.addColorStop(0.3, coreColor);
    coreGlow.addColorStop(1, 'rgba(168,85,247,0)');

    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = coreColor;
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 22;

    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';

    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = chasing ? '#ff3b6b' : '#00f0ff';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;

    ctx.fillRect(boss.x + 20, boss.y + 23, 15, 5);
    ctx.fillRect(boss.x + boss.w - 35, boss.y + 23, 15, 5);

    ctx.shadowBlur = 0;

    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 13, time * 1.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, 13, 34, -time * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    if (!defeated) {
      const barWidth = 120;
      const barHeight = 9;
      const barX = cx - barWidth / 2;
      const barY = boss.y - 28;

      const maxHealth = Math.max(1, boss.maxHealth || 8);
      const health = Math.max(0, boss.health || 0);

      const healthRatio = CS.Utils.clamp(
        health / maxHealth,
        0,
        1
      );

      ctx.save();

      ctx.fillStyle = 'rgba(5, 10, 25, 0.9)';
      this._roundRect(
        ctx,
        barX - 3,
        barY - 3,
        barWidth + 6,
        barHeight + 6,
        5
      );
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.fillRect(barX, barY, barWidth, barHeight);

      ctx.fillStyle = healthRatio <= 0.3 ? '#ff3b6b' : '#a855f7';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;

      ctx.fillRect(
        barX,
        barY,
        barWidth * healthRatio,
        barHeight
      );

      ctx.shadowBlur = 0;
      ctx.font = '700 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('MAGNETIC GUARDIAN', cx, barY - 9);

      ctx.font = '700 9px Consolas, monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`${health} / ${maxHealth}`, cx, barY + 23);

      if (stunned) {
        ctx.fillStyle = '#00f0ff';
        ctx.fillText('GUARDIAN STUNNED', cx, boss.y - 47);
      }

      ctx.restore();
    } else {
      ctx.save();

      ctx.font = '800 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#10f5a0';
      ctx.shadowColor = '#10f5a0';
      ctx.shadowBlur = 12;

      ctx.fillText('GUARDIAN DEFEATED', cx, boss.y - 15);

      ctx.restore();
    }
  },

  _drawBossAttacks(ctx, boss, time) {
    if (!boss || boss.defeated) return;

    ctx.save();

    if (boss.attackWarning && boss.stunTimer <= 0) {
      const cx = boss.x + boss.w / 2;
      const cy = boss.y + boss.h / 2;
      const pulse = 0.5 + 0.5 * Math.sin(time * 18);

      const warningRadius = boss.w * 0.85 + pulse * 12;

      ctx.globalAlpha = 0.45 + pulse * 0.45;
      ctx.strokeStyle = '#ff3b6b';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 55;
      ctx.shadowColor = '#ff3b6b';
      ctx.shadowBlur = 18;

      ctx.beginPath();
      ctx.arc(cx, cy, warningRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.globalAlpha = 0.75 + pulse * 0.25;

      ctx.fillStyle = 'rgba(255, 59, 107, 0.14)';
      ctx.beginPath();
      ctx.arc(cx, cy, warningRadius * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.font = '800 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff9ab0';
      ctx.fillText('ENERGY CHARGING!', cx, boss.y - 57);
    }

    if (Array.isArray(boss.projectiles)) {
      for (const projectile of boss.projectiles) {
        if (!projectile) continue;

        const radius = projectile.radius || 13;
        const x = projectile.x;
        const y = projectile.y;

        const velocityX = projectile.vx || 0;
        const velocityY = projectile.vy || 0;
        const speed = Math.hypot(velocityX, velocityY) || 1;

        const directionX = velocityX / speed;
        const directionY = velocityY / speed;

        ctx.save();

        const trailLength = 30;

        const trail = ctx.createLinearGradient(
          x - directionX * trailLength,
          y - directionY * trailLength,
          x,
          y
        );

        trail.addColorStop(0, 'rgba(255, 59, 107, 0)');
        trail.addColorStop(1, 'rgba(255, 100, 150, 0.85)');

        ctx.strokeStyle = trail;
        ctx.lineWidth = radius * 1.5;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#ff3b6b';
        ctx.shadowBlur = 14;

        ctx.beginPath();
        ctx.moveTo(
          x - directionX * trailLength,
          y - directionY * trailLength
        );
        ctx.lineTo(x, y);
        ctx.stroke();

        const glow = ctx.createRadialGradient(
          x,
          y,
          1,
          x,
          y,
          radius * 2.2
        );

        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.25, '#ffb3c7');
        glow.addColorStop(0.6, '#ff3b6b');
        glow.addColorStop(1, 'rgba(255, 59, 107, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff668c';
        ctx.shadowColor = '#ff3b6b';
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 8;

        ctx.beginPath();
        ctx.arc(x, y, Math.max(3, radius * 0.35), 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffd1dc';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 8;

        const rotation = time * 8 + x * 0.01;

        for (let i = 0; i < 3; i++) {
          const angle = rotation + i * (Math.PI * 2 / 3);

          ctx.beginPath();
          ctx.moveTo(
            x + Math.cos(angle) * radius * 1.2,
            y + Math.sin(angle) * radius * 1.2
          );
          ctx.lineTo(
            x + Math.cos(angle) * radius * 1.8,
            y + Math.sin(angle) * radius * 1.8
          );
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    ctx.restore();
  },

  _drawBossVictoryEffect(ctx, boss, time) {
    if (!boss) return;

    const cx = boss.x + boss.w / 2;
    const cy = boss.y + boss.h / 2;

    ctx.save();

    for (let i = 0; i < 3; i++) {
      const phase = (time * 0.8 + i * 0.33) % 1;
      const radius = 35 + phase * 105;
      const alpha = (1 - phase) * 0.7;

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = i % 2 === 0 ? '#10f5a0' : '#00f0ff';
      ctx.lineWidth = 4 * (1 - phase) + 1;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#10f5a0';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#10f5a0';
    ctx.shadowBlur = 14;

    for (let i = 0; i < 12; i++) {
      const angle = time * 0.9 + (i / 12) * Math.PI * 2;
      const inner = 48;
      const outer = 75 + Math.sin(time * 5 + i) * 10;

      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(angle) * inner,
        cy + Math.sin(angle) * inner
      );

      ctx.lineTo(
        cx + Math.cos(angle) * outer,
        cy + Math.sin(angle) * outer
      );

      ctx.stroke();
    }

    const glow = ctx.createRadialGradient(cx, cy, 5, cx, cy, 100);

    glow.addColorStop(0, 'rgba(16, 245, 160, 0.30)');
    glow.addColorStop(0.45, 'rgba(0, 240, 255, 0.13)');
    glow.addColorStop(1, 'rgba(0, 240, 255, 0)');

    ctx.globalAlpha = 0.8;
    ctx.fillStyle = glow;

    ctx.beginPath();
    ctx.arc(cx, cy, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  _drawPlayer(ctx, p, time) {
    if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      return;
    }

    ctx.save();

    const cx = p.x + p.w / 2;
    const by = p.y + p.h;

    ctx.translate(cx, by);
    ctx.scale(p.facing * p.squashX, p.squashY);

    const readyColor = p.pulseCooldown <= 0 ? '#00f0ff' : '#ffb84d';

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = readyColor;
    ctx.lineWidth = 1.6;

    this._roundRect(ctx, -16, -34, 9, 20, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = readyColor;
    ctx.shadowColor = readyColor;
    ctx.shadowBlur = p.pulseCooldown <= 0 ? 12 : 4;

    ctx.beginPath();
    ctx.arc(-11.5, -24, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    if (p.isMagnetPulling) {
      ctx.strokeStyle = '#c084fc';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(0, -23, 23 + Math.sin(time * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowBlur = 0;
    }

    const speedRatio = Math.min(1, Math.abs(p.vx) / 260);
    const swing = p.onGround
      ? Math.sin(p.animTime * 16) * 6 * speedRatio
      : 4;

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(-4 - swing, -2);
    ctx.moveTo(5, -12);
    ctx.lineTo(5 + swing, -2);
    ctx.stroke();

    const suitGrad = ctx.createLinearGradient(0, -34, 0, -10);
    suitGrad.addColorStop(0, '#2a4365');
    suitGrad.addColorStop(1, '#142238');

    ctx.fillStyle = suitGrad;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;

    this._roundRect(ctx, -9, -32, 18, 21, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    this._roundRect(ctx, -9, -44, 19, 14, 6);
    ctx.fill();

    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;

    this._roundRect(ctx, 1, -41, 9, 7, 3);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  },

  _drawPulses(ctx, pulses) {
    ctx.save();

    for (const wave of pulses) {
      const alpha = 1 - wave.radius / wave.maxRadius;

      ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.9})`;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4 * alpha + 1;

      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (wave.radius > 22) {
        ctx.strokeStyle = `rgba(16, 245, 160, ${alpha * 0.55})`;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius * 0.68, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  },

  _drawParticles(ctx, particles) {
    ctx.save();

    for (const pt of particles) {
      const alpha = CS.Utils.clamp(pt.life / pt.maxLife, 0, 1);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 6;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  },

  _drawFloatingTexts(ctx, texts) {
    ctx.save();

    ctx.font = '800 13px Consolas, monospace';
    ctx.textAlign = 'center';

    for (const ft of texts) {
      const alpha = CS.Utils.clamp(ft.life / ft.maxLife, 0, 1);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = ft.color;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 4;

      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();
  },

  renderCompass(ctx, compass, time) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = w * 0.43;

    ctx.clearRect(0, 0, w, h);

    ctx.save();

    ctx.fillStyle = '#071022';
    ctx.strokeStyle = compass.pulseSpinTimer > 0
      ? '#00f0ff'
      : (compass.interference > 0.2 ? '#ff3b6b' : '#ffb84d');

    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (compass.pulseSpinTimer > 0) {
      ctx.strokeStyle = `rgba(0, 240, 255, ${compass.pulseSpinTimer * 1.3})`;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        r * (1.15 - compass.pulseSpinTimer * 0.6),
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const inner = i % 3 === 0 ? r - 7 : r - 4;

      ctx.strokeStyle = i % 3 === 0
        ? 'rgba(255, 255, 255, 0.6)'
        : 'rgba(255, 255, 255, 0.22)';

      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;

      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(a) * inner,
        cy + Math.sin(a) * inner
      );
      ctx.lineTo(
        cx + Math.cos(a) * (r - 1.5),
        cy + Math.sin(a) * (r - 1.5)
      );
      ctx.stroke();
    }

    if (compass.interference > 0.15) {
      ctx.strokeStyle = 'rgba(255, 59, 107, 0.65)';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(cx, cy, r - 10, time * 9, time * 9 + 1.8);
      ctx.stroke();
    }

    ctx.translate(cx, cy);
    ctx.rotate(compass.angle);

    ctx.fillStyle = compass.pulseSpinTimer > 0 ? '#00f0ff' : '#ff4d6d';
    ctx.shadowColor = compass.pulseSpinTimer > 0 ? '#00f0ff' : '#ff4d6d';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(r - 8, 0);
    ctx.lineTo(-2, -5.5);
    ctx.lineTo(-2, 5.5);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#94a3b8';

    ctx.beginPath();
    ctx.moveTo(-(r - 11), 0);
    ctx.lineTo(-2, -4);
    ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';

    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
};