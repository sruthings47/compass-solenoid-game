
window.CS = window.CS || {};

CS.Entities = {
  createPlayer(spawn) {
    return {
      x: spawn.x,
      y: spawn.y,
      w: 30,
      h: 44,
      vx: 0,
      vy: 0,
      facing: 1,

      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      jumpsUsed: 0,
      maxJumps: 2,

      // Dash ability
      dashTimer: 0,
      dashDuration: 0.16,
      dashCooldown: 0,
      dashMaxCooldown: 0.8,
      dashSpeed: 620,
      isDashing: false,

      // Wall jump ability
      touchingWall: false,
      wallSide: 0,
      wallJumpTimer: 0,
      wallJumpPush: 360,
      wallJumpLift: 520,

      // Magnetic Pull ability
      magnetPullTimer: 0,
      magnetPullDuration: 0.8,
      magnetPullCooldown: 0,
      magnetPullMaxCooldown: 1.5,
      magnetPullRange: 230,
      magnetPullStrength: 620,
      isMagnetPulling: false,

      animTime: 0,
      squashX: 1,
      squashY: 1,
      shields: 3,
      maxShields: 3,
      invulnTimer: 0,
      pulseCooldown: 0,
      pulseMaxCooldown: 0.9,
      surfaceKind: 'normal',
      inStorm: false,
      lastSafeX: spawn.x,
      lastSafeY: spawn.y
    };
  },

  createCompassState() {
    return {
      angle: 0,
      angularVel: 0,
      pulseSpinTimer: 0,
      interference: 0,
      targetLabel: 'SCANNING'
    };
  },

  cloneLevel(template) {
    return {
      id: template.id,
      title: template.title,
      subtitle: template.subtitle,
      worldWidth: template.worldWidth,
      worldHeight: template.worldHeight,
      spawn: { ...template.spawn },
      parTime: template.parTime,

      hints: (template.hints || []).map(h => ({ ...h })),

      // Phase 14: Checkpoint data
      checkpoints: (template.checkpoints || []).map((checkpoint, idx) => ({
        ...checkpoint,
        id: checkpoint.id || `CHECKPOINT_${idx + 1}`,
        active: false
      })),

      platforms: template.platforms.map(p => ({
        ...p,
        active: p.kind === 'bridge' ? Boolean(p.startActive) : true
      })),

      crystals: template.crystals.map((c, idx) => ({
        id: idx,
        x: c.x,
        y: c.y,
        r: 12,
        vx: 0,
        vy: 0,
        collected: false,
        magnetized: false,
        pullGlow: 0,
        bobPhase: idx * 0.85
      })),

      nodes: template.nodes.map(n => ({
        ...n,
        radius: 18,
        energized: false,
        chargeAnim: 0
      })),

      locks: template.locks.map(l => ({
        ...l,
        pinsEngaged: 0,
        unlocked: false,
        openProgress: 0,
        pinAnims: new Array(l.pinsRequired).fill(0)
      })),

      storms: (template.storms || []).map(s => ({
        ...s,
        suppressedTimer: 0
      })),

      hazards: (template.hazards || []).map(h => ({ ...h })),

      // Phase 9 + Phase 10: Magnetic Sentinel enemies
      enemies: (template.enemies || []).map((e, idx) => ({
        id: idx,
        x: e.x,
        y: e.y,
        w: e.w || 34,
        h: e.h || 34,
        patrolMin: e.patrolMin,
        patrolMax: e.patrolMax,
        speed: e.speed || 75,
        detectionRange: e.detectionRange || 190,
        facing: e.facing || 1,
        state: 'patrol',
        animTime: 0,
        stunTimer: 0
      })),

      // Phase 15 + Phase 17: Magnetic Guardian Boss
      boss: template.boss ? {
        ...template.boss,
        w: template.boss.w || 90,
        h: template.boss.h || 90,
        health: template.boss.health || 8,
        maxHealth: template.boss.maxHealth || template.boss.health || 8,
        facing: template.boss.facing || -1,
        state: 'dormant',
        animTime: 0,

        // Boss attack system
        attackCooldown: 0,
        attackMaxCooldown: template.boss.attackMaxCooldown || 2.5,
        attackTimer: 0,
        attackWarning: false,
        attackDamage: template.boss.attackDamage || 1,
        attackRange: template.boss.attackRange || 500,
        projectiles: [],

        stunTimer: 0,
        defeated: false,
        active: template.boss.active !== false
      } : null,

      portal: {
        ...template.portal,
        w: 56,
        h: 82,
        unlocked: false
      }
    };
  }
};
