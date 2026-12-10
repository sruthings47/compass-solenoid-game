// Phase 9: Draw Magnetic Sentinel enemies
_drawEnemies(ctx, enemies, time) {
  if (!enemies) return;

  for (const enemy of enemies) {
    ctx.save();

    const pulse = 0.7 + Math.sin(time * 7 + enemy.x * 0.02) * 0.3;
    const color = enemy.state === 'chase' ? '#ff3b6b' : '#a855f7';

    // Enemy glow
    ctx.shadowColor = color;
    ctx.shadowBlur = 16 * pulse;

    // Enemy body
    const grad = ctx.createLinearGradient(
      enemy.x,
      enemy.y,
      enemy.x,
      enemy.y + enemy.h
    );

    grad.addColorStop(0, '#475569');
    grad.addColorStop(1, '#111827');

    ctx.fillStyle = grad;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    this._roundRect(
      ctx,
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h,
      8
    );

    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Glowing eye
    const eyeX = enemy.facing === 1
      ? enemy.x + enemy.w - 9
      : enemy.x + 9;

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(
      eyeX,
      enemy.y + 12,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.shadowBlur = 0;

    // Magnetic core
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(
      enemy.x + enemy.w / 2,
      enemy.y + enemy.h / 2 + 5,
      5 + Math.sin(time * 9) * 1.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Chase indicator
    if (enemy.state === 'chase') {
      ctx.font = '700 9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff6b8b';
      ctx.fillText(
        'DETECTED!',
        enemy.x + enemy.w / 2,
        enemy.y - 10
      );
    }

    ctx.restore();
  }
}