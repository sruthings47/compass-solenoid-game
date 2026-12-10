
window.CS = window.CS || {};

CS.Game = {
  canvas: null,
  ctx: null,
  compassCanvas: null,
  compassCtx: null,

  mode: 'menu',
  currentLevelIndex: 0,
  level: null,
  player: null,
  compass: null,
  camera: { x: 0, y: 0 },

  time: 0,
  elapsedLevelTime: 0,
  remainingTime: 0,
  totalTime: 0,
  carriedScore: 0,
  levelScore: 0,
  totalCrystalsCollected: 0,

  activeCheckpointId: null,

  pulses: [],
  particles: [],
  floatingTexts: [],

  keys: {
    left: false,
    right: false,
    jump: false
  },

  ui: {},
  lastTimestamp: 0,

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.compassCanvas = document.getElementById('compassCanvas');
    this.compassCtx = this.compassCanvas.getContext('2d');

    this._cacheUI();
    this._renderSectorSelect();
    this._bindEvents();

    this.loadLevel(0, false);
    this.mode = 'menu';
    this._syncScreens();

    this.lastTimestamp = performance.now();
    requestAnimationFrame(ts => this._loop(ts));
  },

  _cacheUI() {
    this.ui = {
      hudOverlay: document.getElementById('hudOverlay'),
      hudLevelTitle: document.getElementById('hudLevelTitle'),
      hudShields: document.getElementById('hudShields'),
      hudPulseFill: document.getElementById('hudPulseFill'),
      hudPulseState: document.getElementById('hudPulseState'),
      hudCrystals: document.getElementById('hudCrystals'),
      hudScore: document.getElementById('hudScore'),
      hudCompassStatus: document.getElementById('hudCompassStatus'),
      hudZoneBadge: document.getElementById('hudZoneBadge'),
      hudLocks: document.getElementById('hudLocks'),
      hudTime: document.getElementById('hudTime'),

      startScreen: document.getElementById('startScreen'),
      levelCompleteScreen: document.getElementById('levelCompleteScreen'),
      gameOverScreen: document.getElementById('gameOverScreen'),
      victoryScreen: document.getElementById('victoryScreen'),

      completeTitle: document.getElementById('completeTitle'),
      completeSubtitle: document.getElementById('completeSubtitle'),
      completeScore: document.getElementById('completeScore'),
      completeCrystals: document.getElementById('completeCrystals'),
      completeTime: document.getElementById('completeTime'),
      completeBonus: document.getElementById('completeBonus'),

      gameOverReason: document.getElementById('gameOverReason'),
      failSector: document.getElementById('failSector'),
      failScore: document.getElementById('failScore'),
      failCrystals: document.getElementById('failCrystals'),

      victoryScore: document.getElementById('victoryScore'),
      victoryCrystals: document.getElementById('victoryCrystals'),
      victoryTime: document.getElementById('victoryTime'),

      btnMute: document.getElementById('btnMute'),
      btnRestartTop: document.getElementById('btnRestartTop'),
      btnStartGame: document.getElementById('btnStartGame'),
      sectorSelect: document.getElementById('sectorSelect'),
      btnNextLevel: document.getElementById('btnNextLevel'),
      btnReplayLevel: document.getElementById('btnReplayLevel'),
      btnRetryLevel: document.getElementById('btnRetryLevel'),
      btnReturnMenu: document.getElementById('btnReturnMenu'),
      btnPlayAgain: document.getElementById('btnPlayAgain'),
      btnVictoryMenu: document.getElementById('btnVictoryMenu')
    };
  },

  _bindEvents() {
    window.addEventListener('keydown', e => this._onKeyDown(e));
    window.addEventListener('keyup', e => this._onKeyUp(e));

    this.ui.btnMute.addEventListener('click', () => {
      const enabled = CS.Audio.toggle();
      this.ui.btnMute.textContent = enabled ? 'AUDIO: ON' : 'AUDIO: OFF';
    });

    this.ui.btnRestartTop.addEventListener('click', () => this.restartCurrentLevel());
    this.ui.btnStartGame.addEventListener('click', () => this.startNewGame(0));
    this.ui.btnNextLevel.addEventListener('click', () => {
      if (this.mode === 'levelComplete') this.proceedNextLevel();
    });
    this.ui.btnReplayLevel.addEventListener('click', () => {
      if (this.mode === 'levelComplete') this.restartCurrentLevel();
    });
    this.ui.btnRetryLevel.addEventListener('click', () => {
      if (this.mode === 'gameOver') this.restartCurrentLevel();
    });

    document.querySelectorAll('#btnReturnMenu').forEach(btn => {
      btn.addEventListener('click', () => {
        if (
          this.mode === 'levelComplete' ||
          this.mode === 'gameOver' ||
          this.mode === 'victory'
        ) {
          this.returnToMenu();
        }
      });
    });

    this.ui.btnPlayAgain.addEventListener('click', () => {
      if (this.mode === 'victory') this.startNewGame(0);
    });
    this.ui.btnVictoryMenu.addEventListener('click', () => {
      if (this.mode === 'victory') this.returnToMenu();
    });
  },

  _onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    CS.Audio.init();

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;

    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!this.keys.jump && this.mode === 'playing' && this.player) {
        this.player.jumpBuffer = 0.12;
      }
      this.keys.jump = true;
    }

    if (
      (e.code === 'ShiftLeft' || e.code === 'ShiftRight') &&
      !e.repeat &&
      this.mode === 'playing' &&
      this.player &&
      this.player.dashCooldown <= 0
    ) {
      const p = this.player;

      p.isDashing = true;
      p.dashTimer = p.dashDuration;
      p.dashCooldown = p.dashMaxCooldown;
      p.vx = p.facing * p.dashSpeed;
      p.vy = 0;
      p.jumpBuffer = 0;

      this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#00f0ff', 12, 160);
    }

    if (e.code === 'KeyQ' && !e.repeat && this.mode === 'playing') {
      this.activateMagneticPull();
    }

    if (e.code === 'KeyE' && !e.repeat && this.mode === 'playing') {
      this.triggerMagneticPulse();
    }

    if (e.code === 'KeyR' && !e.repeat) {
      if (this.mode === 'playing' || this.mode === 'gameOver' || this.mode === 'levelComplete') {
        this.restartCurrentLevel();
      }
    }
  },

  _onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.jump = false;
  },

  startNewGame(startIndex = 0) {
    CS.Audio.init();
    this.carriedScore = 0;
    this.totalTime = 0;
    this.totalCrystalsCollected = 0;
    this.loadLevel(startIndex, true);
  },

  loadLevel(index, enterPlay = true) {
    this.currentLevelIndex = index;
    const template = CS.Levels[index];

    this.level = CS.Entities.cloneLevel(template);
    this.player = CS.Entities.createPlayer(this.level.spawn);
    this.compass = CS.Entities.createCompassState();

    this.camera.x = 0;
    this.camera.y = 0;

    this.elapsedLevelTime = 0;
    this.remainingTime = Math.max(0, this.level.parTime || 60);

    this.levelScore = 0;
    this.activeCheckpointId = null;

    this.pulses = [];
    this.particles = [];
    this.floatingTexts = [];

    this.keys.left = false;
    this.keys.right = false;
    this.keys.jump = false;

    this.ui.hudLevelTitle.textContent = this.level.title;

    if (enterPlay) {
      this.mode = 'playing';
    }

    this._syncScreens();
    this._updateHUD();
  },

  restartCurrentLevel() {
    this.loadLevel(this.currentLevelIndex, true);
  },

  proceedNextLevel() {
    if (this.mode !== 'levelComplete') return;

    if (this.currentLevelIndex + 1 < CS.Levels.length) {
      this.carriedScore += this.levelScore;
      this.totalTime += this.elapsedLevelTime;

      const collectedHere = this.level.crystals.filter(c => c.collected).length;
      this.totalCrystalsCollected += collectedHere;

      this.loadLevel(this.currentLevelIndex + 1, true);
    }
  },

  returnToMenu() {
    this.loadLevel(0, false);
    this.mode = 'menu';
    this._syncScreens();
  },

  _formatSectorNum(id) {
    return String(id).padStart(2, '0');
  },

  _getSectorName(level) {
    if (level.shortName) return level.shortName;

    if (level.title && level.title.includes('//')) {
      return level.title.split('//')[1].trim();
    }

    return level.title || `SECTOR ${this._formatSectorNum(level.id)}`;
  },

  _renderSectorSelect() {
    const container = this.ui.sectorSelect;
    if (!container) return;

    container.innerHTML = '';

    CS.Levels.forEach((level, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sector-btn';
      btn.dataset.levelIndex = String(idx);
      btn.title = level.subtitle || level.title;

      const numSpan = document.createElement('span');
      numSpan.className = 'sector-btn-num';
      numSpan.textContent = `SECTOR ${this._formatSectorNum(level.id)}`;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'sector-btn-name';
      nameSpan.textContent = this._getSectorName(level);

      btn.appendChild(numSpan);
      btn.appendChild(nameSpan);

      btn.addEventListener('click', () => this.startNewGame(idx));
      container.appendChild(btn);
    });
  },

  _syncScreens() {
    this.ui.startScreen.classList.toggle('hidden', this.mode !== 'menu');
    this.ui.levelCompleteScreen.classList.toggle('hidden', this.mode !== 'levelComplete');
    this.ui.gameOverScreen.classList.toggle('hidden', this.mode !== 'gameOver');
    this.ui.victoryScreen.classList.toggle('hidden', this.mode !== 'victory');
    this.ui.hudOverlay.classList.toggle('hidden', this.mode !== 'playing');

    if (this.mode !== 'playing') {
      this.keys.left = false;
      this.keys.right = false;
      this.keys.jump = false;

      if (this.player) {
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.jumpBuffer = 0;
      }
    }
  },

  _loop(timestamp) {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.04);

    this.time += dt;

    if (this.mode === 'playing') {
      this.elapsedLevelTime += dt;
      this.remainingTime = Math.max(0, this.remainingTime - dt);

      if (this.remainingTime <= 0) {
        this.remainingTime = 0;
        this._triggerGameOver('TIME EXPIRED // SECTOR TIMER DEPLETED.');
      } else {
        this._update(dt);
      }

      this._updateHUD();

    } else if (this.mode === 'menu') {
      this.camera.x = (Math.sin(this.time * 0.25) * 0.5 + 0.5) * 320;
    }

    CS.Renderer.render(this.ctx, {
      level: this.level,
      player: this.player,
      camera: this.camera,
      time: this.time,
      pulses: this.pulses,
      particles: this.particles,
      floatingTexts: this.floatingTexts
    });

    if (this.mode === 'playing') {
      CS.Renderer.renderCompass(this.compassCtx, this.compass, this.time);
    }

    requestAnimationFrame(ts => this._loop(ts));
  },

  _update(dt) {
    const p = this.player;
    const lvl = this.level;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.pulseCooldown > 0) p.pulseCooldown = Math.max(0, p.pulseCooldown - dt);
    if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    if (p.jumpBuffer > 0) p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);

    p.isDashing = p.dashTimer > 0;

    if (p.magnetPullCooldown > 0) p.magnetPullCooldown = Math.max(0, p.magnetPullCooldown - dt);
    if (p.magnetPullTimer > 0) p.magnetPullTimer = Math.max(0, p.magnetPullTimer - dt);

    p.isMagnetPulling = p.magnetPullTimer > 0;

    p.squashX = CS.Utils.lerp(p.squashX, 1, dt * 12);
    p.squashY = CS.Utils.lerp(p.squashY, 1, dt * 12);

    // Storm detection
    p.inStorm = false;
    let stormForceX = 0;
    let stormForceY = 0;

    for (const s of lvl.storms) {
      if (s.suppressedTimer > 0) {
        s.suppressedTimer = Math.max(0, s.suppressedTimer - dt);
      }

      if (CS.Utils.aabb(p, s)) {
        p.inStorm = true;

        if (s.suppressedTimer <= 0) {
          stormForceX += s.forceX;
          stormForceY += s.forceY;
        }
      }
    }

    // Magnetic Field Zones
    p.inMagneticField = false;
    p.magneticFieldLabel = '';

    let fieldForceX = 0;
    let fieldForceY = 0;

    for (const field of (lvl.magneticFields || [])) {
      if (CS.Utils.aabb(p, field)) {
        p.inMagneticField = true;
        p.magneticFieldLabel = field.label || 'MAGNETIC FIELD';

        fieldForceX += field.forceX || 0;
        fieldForceY += field.forceY || 0;
      }
    }

    // Phase 17: Detect active friction zone.
    const activeFrictionZone = p.onGround
      ? (lvl.frictionZones || []).find(zone => CS.Utils.aabb(p, zone)) || null
      : null;

    p.inFrictionZone = Boolean(activeFrictionZone);
    p.frictionZoneType = activeFrictionZone ? activeFrictionZone.type : '';
    p.frictionZoneLabel = activeFrictionZone ? activeFrictionZone.label : '';

    // Movement physics
    const surface = p.onGround ? p.surfaceKind : 'air';

    let maxSpeed = 310;
    let accel = 2100;
    let decel = 2200;
    let jumpVel = -570;

    if (surface === 'ice') {
      maxSpeed = 395;
      accel = 820;
      decel = 135;
    } else if (surface === 'drag') {
      maxSpeed = 200;
      accel = 2600;
      decel = 3800;
      jumpVel = -535;
    } else if (surface === 'air') {
      accel = 1550;
      decel = 280;
    }

    // Apply custom friction-zone physics.
    if (activeFrictionZone) {
      const friction = CS.Utils.clamp(
        Number(activeFrictionZone.friction) || 0,
        0,
        1
      );

      maxSpeed = 395 - friction * 135;
      accel = 650 + friction * 1950;
      decel = 80 + friction * 3700;

      if (activeFrictionZone.type === 'high') {
        jumpVel = -570;
      }
    }

    // Horizontal movement
    const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);

    if (p.isDashing) {
      p.vx = p.facing * p.dashSpeed;
    } else if (moveDir !== 0) {
      p.facing = moveDir;

      if (Math.sign(p.vx) === moveDir && Math.abs(p.vx) > maxSpeed && surface === 'ice') {
        p.vx = CS.Utils.approach(p.vx, moveDir * maxSpeed, 120 * dt);
      } else {
        p.vx = CS.Utils.approach(p.vx, moveDir * maxSpeed, accel * dt);
      }

      p.animTime += dt;
    } else {
      p.vx = CS.Utils.approach(p.vx, 0, decel * dt);
    }

    if (stormForceX !== 0 && !p.isDashing) {
      p.vx = CS.Utils.clamp(p.vx + stormForceX * dt, -430, 430);
    }

    if (!p.isDashing) {
      p.vx = CS.Utils.clamp(p.vx + fieldForceX * dt, -500, 500);
    }

    // Wall Jump + Double Jump
    if (!p.isDashing && p.jumpBuffer > 0) {
      if (!p.onGround && p.touchingWall && p.wallSide !== 0) {
        p.vx = -p.wallSide * p.wallJumpPush;
        p.vy = -p.wallJumpLift;
        p.facing = -p.wallSide;

        p.touchingWall = false;
        p.wallSide = 0;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        p.jumpsUsed = 1;

        p.squashX = 0.82;
        p.squashY = 1.22;

        CS.Audio.playJump();

        this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#00f0ff', 12, 120);

      } else if (p.coyoteTimer > 0 || p.jumpsUsed < p.maxJumps) {
        p.vy = jumpVel;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        p.jumpsUsed++;

        p.squashX = 0.82;
        p.squashY = 1.22;

        CS.Audio.playJump();

        this._spawnBurst(p.x + p.w / 2, p.y + p.h, '#00f0ff', 7, 90);
      }
    }

    // Gravity + vertical forces
    const gravity = 1450;

    if (p.isDashing) {
      p.vy = 0;
    } else {
      p.vy += (gravity + stormForceY + fieldForceY) * dt;
      p.vy = Math.min(p.vy, 900);
    }

    // Solid colliders
    const solids = [];

    for (const plat of lvl.platforms) {
      if (plat.active !== false) solids.push(plat);
    }

    for (const lock of lvl.locks) {
      if (!lock.unlocked) solids.push(lock);
    }

    // Improved Collision Detection
    const wasOnGround = p.onGround;
    p.onGround = false;

    const totalMoveX = p.vx * dt;
    const totalMoveY = p.vy * dt;

    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(totalMoveX), Math.abs(totalMoveY)) / 8)
    );

    const stepX = totalMoveX / steps;
    const stepY = totalMoveY / steps;

    let landedPlatform = null;
    let blockedX = false;
    let blockedY = false;
    let playedLandingSound = false;

    for (let i = 0; i < steps; i++) {
      if (!blockedX && stepX !== 0) {
        p.x += stepX;

        const previousX = p.x;
        p.x = CS.Utils.clamp(p.x, 0, lvl.worldWidth - p.w);

        if (p.x !== previousX) {
          p.vx = 0;
          blockedX = true;
        }

        for (const s of solids) {
          if (CS.Utils.aabb(p, s)) {
            if (stepX > 0) {
              p.x = s.x - p.w;
              p.vx = 0;
              blockedX = true;
            } else if (stepX < 0) {
              p.x = s.x + s.w;
              p.vx = 0;
              blockedX = true;
            }
          }
        }
      }

      if (!blockedY && stepY !== 0) {
        p.y += stepY;

        for (const s of solids) {
          if (CS.Utils.aabb(p, s)) {
            if (stepY > 0) {
              p.y = s.y - p.h;

              if (!playedLandingSound && !wasOnGround && p.vy > 220) {
                p.squashX = 1.2;
                p.squashY = 0.82;
                CS.Audio.playLand();
                playedLandingSound = true;
              }

              p.vy = 0;
              p.onGround = true;
              p.jumpsUsed = 0;
              p.coyoteTimer = 0.11;
              p.surfaceKind = s.kind || 'normal';
              landedPlatform = s;
              blockedY = true;

            } else if (stepY < 0) {
              p.y = s.y + s.h;
              p.vy = 0;
              blockedY = true;
            }

            break;
          }
        }
      }
    }

    // Detect nearby vertical walls
    p.touchingWall = false;
    p.wallSide = 0;

    if (!p.onGround && !p.isDashing) {
      const wallProbe = 3;

      const leftProbe = {
        x: p.x - wallProbe,
        y: p.y + 3,
        w: wallProbe,
        h: p.h - 6
      };

      const rightProbe = {
        x: p.x + p.w,
        y: p.y + 3,
        w: wallProbe,
        h: p.h - 6
      };

      for (const s of solids) {
        if (CS.Utils.aabb(leftProbe, s)) {
          p.touchingWall = true;
          p.wallSide = -1;
          break;
        }

        if (CS.Utils.aabb(rightProbe, s)) {
          p.touchingWall = true;
          p.wallSide = 1;
          break;
        }
      }
    }

    if (!p.onGround) {
      p.surfaceKind = 'normal';
      p.inFrictionZone = false;
      p.frictionZoneType = '';
      p.frictionZoneLabel = '';

    } else if (landedPlatform && landedPlatform.kind !== 'bridge') {
      const center = p.x + p.w / 2;

      const nearEdge =
        center < landedPlatform.x + 16 ||
        center > landedPlatform.x + landedPlatform.w - 16;

      const nearHazard = lvl.hazards.some(h =>
        Math.abs((h.x + h.w / 2) - center) < h.w / 2 + 28 &&
        Math.abs(h.y - (p.y + p.h)) < 25
      );

      if (!nearEdge && !nearHazard) {
        p.lastSafeX = p.x;
        p.lastSafeY = p.y;
      }
    }

    // Phase 14: Checkpoint activation
    this._updateCheckpoints();

    // Abyss fall check
    if (p.y > lvl.worldHeight + 50) {
      this._damagePlayer(1, true, 'Fell into unshielded solenoid abyss.');
    }

    if (this.mode !== 'playing') return;

    // Hazard collisions
    for (const h of lvl.hazards) {
      const hurtBox = {
        x: h.x + 4,
        y: h.y + 4,
        w: h.w - 8,
        h: h.h - 4
      };

      if (CS.Utils.aabb(p, hurtBox)) {
        this._damagePlayer(1, false, 'Shield breached by plasma discharge spikes.');
        if (this.mode !== 'playing') return;
      }
    }

    this._updateEnemies(dt);

    if (this.mode !== 'playing') return;

    this._updateBoss(dt);

    if (this.mode !== 'playing') return;

    // Magnetic Pull: attract nearby crystals
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    for (const c of lvl.crystals) {
      if (c.collected) continue;

      const dx = pcx - c.x;
      const dy = pcy - c.y;
      const distance = Math.hypot(dx, dy);

      c.magnetized = false;

      if (p.isMagnetPulling && distance <= p.magnetPullRange && distance > 1) {
        c.magnetized = true;

        const pullX = dx / distance;
        const pullY = dy / distance;

        c.vx += pullX * p.magnetPullStrength * dt;
        c.vy += pullY * p.magnetPullStrength * dt;

        const maxCrystalSpeed = 520;
        const speed = Math.hypot(c.vx, c.vy);

        if (speed > maxCrystalSpeed) {
          c.vx = (c.vx / speed) * maxCrystalSpeed;
          c.vy = (c.vy / speed) * maxCrystalSpeed;
        }
      }

      c.vx *= Math.pow(0.94, dt * 60);
      c.vy *= Math.pow(0.94, dt * 60);

      c.x += c.vx * dt;
      c.y += c.vy * dt;

      c.pullGlow = CS.Utils.lerp(c.pullGlow || 0, c.magnetized ? 1 : 0, dt * 8);
    }

    // Crystal collection
    for (const c of lvl.crystals) {
      if (c.collected) continue;

      if (CS.Utils.dist(pcx, pcy, c.x, c.y) <= c.r + 20) {
        c.collected = true;
        c.vx = 0;
        c.vy = 0;

        this.levelScore += 100;
        p.pulseCooldown = 0;

        CS.Audio.playCrystal();

        this._spawnBurst(c.x, c.y, '#00f0ff', 14, 150);
        this._addFloatingText(c.x, c.y - 12, '+100 CRYSTAL', '#7df9ff');
      }
    }

    // Lock open animations
    for (const lock of lvl.locks) {
      if (lock.unlocked && lock.openProgress < 1) {
        lock.openProgress = Math.min(1, lock.openProgress + dt * 2.6);
      }
    }

    // Exit portal check
    if (lvl.portal.unlocked && CS.Utils.aabb(p, lvl.portal)) {
      this._completeLevel();
      return;
    }

    // Update pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const wave = this.pulses[i];
      wave.radius += wave.speed * dt;

      if (wave.radius >= wave.maxRadius) {
        this.pulses.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];

      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;

      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];

      ft.y -= 28 * dt;
      ft.life -= dt;

      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    this._updateCompass(dt);

    // Smooth camera tracking
    const viewW = this.canvas.width;

    const targetCamX = CS.Utils.clamp(
      pcx - viewW * 0.38,
      0,
      Math.max(0, lvl.worldWidth - viewW)
    );

    this.camera.x = CS.Utils.lerp(this.camera.x, targetCamX, Math.min(1, dt * 7.5));
  },

  _updateCheckpoints() {
    const p = this.player;
    const checkpoints = this.level.checkpoints || [];

    for (const checkpoint of checkpoints) {
      const triggerArea = {
        x: checkpoint.x - 8,
        y: checkpoint.y - 8,
        w: 48,
        h: 60
      };

      if (!checkpoint.active && CS.Utils.aabb(p, triggerArea)) {
        for (const other of checkpoints) {
          other.active = false;
        }

        checkpoint.active = true;
        this.activeCheckpointId = checkpoint.id;

        p.lastSafeX = checkpoint.x;
        p.lastSafeY = checkpoint.y;

        CS.Audio.playPinLock();

        this._spawnBurst(
          checkpoint.x + 15,
          checkpoint.y + 22,
          '#10f5a0',
          24,
          160
        );

        this._addFloatingText(
          checkpoint.x + 15,
          checkpoint.y - 20,
          'CHECKPOINT ACTIVATED!',
          '#10f5a0'
        );
      }
    }
  },

  _respawnAtCheckpoint(reason) {
    const p = this.player;
    const checkpoints = this.level.checkpoints || [];

    const checkpoint = checkpoints.find(
      cp => cp.id === this.activeCheckpointId
    );

    if (!checkpoint) {
      this._triggerGameOver(reason);
      return;
    }

    p.x = checkpoint.x;
    p.y = checkpoint.y;

    p.vx = 0;
    p.vy = 0;

    p.shields = p.maxShields || 3;
    p.invulnTimer = 2.2;

    p.isDashing = false;
    p.dashTimer = 0;
    p.dashCooldown = 0;

    p.isMagnetPulling = false;
    p.magnetPullTimer = 0;

    p.jumpBuffer = 0;
    p.jumpsUsed = 0;
    p.coyoteTimer = 0;
    p.touchingWall = false;
    p.wallSide = 0;
    p.onGround = false;
    p.surfaceKind = 'normal';

    p.inFrictionZone = false;
    p.frictionZoneType = '';
    p.frictionZoneLabel = '';

    p.lastSafeX = checkpoint.x;
    p.lastSafeY = checkpoint.y;

    this.keys.left = false;
    this.keys.right = false;
    this.keys.jump = false;

    this.pulses = [];

    this._spawnBurst(
      checkpoint.x + p.w / 2,
      checkpoint.y + p.h / 2,
      '#10f5a0',
      30,
      220
    );

    this._addFloatingText(
      checkpoint.x + p.w / 2,
      checkpoint.y - 24,
      'CHECKPOINT RESPAWN!',
      '#10f5a0'
    );

    this.camera.x = CS.Utils.clamp(
      checkpoint.x - this.canvas.width * 0.38,
      0,
      Math.max(0, this.level.worldWidth - this.canvas.width)
    );

    this._updateHUD();
  },

  _updateEnemies(dt) {
    const p = this.player;
    const enemies = this.level.enemies || [];

    const playerCenterX = p.x + p.w / 2;
    const playerCenterY = p.y + p.h / 2;

    for (const enemy of enemies) {
      enemy.animTime = (enemy.animTime || 0) + dt;

      if (enemy.stunTimer > 0) {
        enemy.stunTimer = Math.max(0, enemy.stunTimer - dt);
        enemy.state = 'stunned';
        continue;
      }

      if (enemy.stunTimer === 0 && enemy.state === 'stunned') {
        enemy.state = 'patrol';
      }

      const enemyCenterX = enemy.x + enemy.w / 2;
      const enemyCenterY = enemy.y + enemy.h / 2;

      const dx = playerCenterX - enemyCenterX;
      const dy = playerCenterY - enemyCenterY;

      const canDetect =
        Math.abs(dx) <= enemy.detectionRange &&
        Math.abs(dy) <= 110;

      if (canDetect) {
        enemy.state = 'chase';
        enemy.facing = dx >= 0 ? 1 : -1;
        enemy.x += enemy.facing * enemy.speed * 1.35 * dt;

      } else {
        enemy.state = 'patrol';
        enemy.x += enemy.facing * enemy.speed * dt;

        if (enemy.x <= enemy.patrolMin) {
          enemy.x = enemy.patrolMin;
          enemy.facing = 1;
        }

        if (enemy.x + enemy.w >= enemy.patrolMax) {
          enemy.x = enemy.patrolMax - enemy.w;
          enemy.facing = -1;
        }
      }

      enemy.x = CS.Utils.clamp(enemy.x, enemy.patrolMin, enemy.patrolMax - enemy.w);

      if (CS.Utils.aabb(p, enemy) && p.invulnTimer <= 0 && !p.isDashing) {
        this._damagePlayer(1, false, 'Shield breached by a Magnetic Sentinel.');

        if (this.mode !== 'playing') return;
      }
    }
  },

  _updateBoss(dt) {
    const boss = this.level.boss;
    if (!boss || boss.defeated || !boss.active) return;

    const p = this.player;

    const playerCenterX = p.x + p.w / 2;
    const playerCenterY = p.y + p.h / 2;

    const bossCenterX = boss.x + boss.w / 2;
    const bossCenterY = boss.y + boss.h / 2;

    const dx = playerCenterX - bossCenterX;
    const dy = playerCenterY - bossCenterY;
    const distance = Math.hypot(dx, dy);

    boss.animTime += dt;

    if (!Array.isArray(boss.projectiles)) boss.projectiles = [];
    if (typeof boss.attackMaxCooldown !== 'number') boss.attackMaxCooldown = 2.5;
    if (typeof boss.attackCooldown !== 'number') boss.attackCooldown = 0;
    if (typeof boss.attackTimer !== 'number') boss.attackTimer = 0;
    if (typeof boss.contactCooldown !== 'number') boss.contactCooldown = 0;

    // Update energy projectiles.
    for (let i = boss.projectiles.length - 1; i >= 0; i--) {
      const projectile = boss.projectiles[i];

      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      projectile.life -= dt;
      projectile.animTime = (projectile.animTime || 0) + dt;

      if (
        projectile.life <= 0 ||
        projectile.x < 0 ||
        projectile.x > this.level.worldWidth ||
        projectile.y < -100 ||
        projectile.y > this.level.worldHeight + 100
      ) {
        boss.projectiles.splice(i, 1);
        continue;
      }

      const closestX = CS.Utils.clamp(projectile.x, p.x, p.x + p.w);
      const closestY = CS.Utils.clamp(projectile.y, p.y, p.y + p.h);

      const hitDistance = Math.hypot(
        projectile.x - closestX,
        projectile.y - closestY
      );

      if (hitDistance <= projectile.radius) {
        boss.projectiles.splice(i, 1);

        if (p.invulnTimer <= 0 && !p.isDashing) {
          this._damagePlayer(
            projectile.damage || 1,
            false,
            'Hit by Magnetic Guardian energy blast.'
          );

          this._spawnBurst(
            projectile.x,
            projectile.y,
            '#ff3b6b',
            18,
            170
          );

          if (this.mode !== 'playing') return;
        } else {
          this._spawnBurst(
            projectile.x,
            projectile.y,
            '#00f0ff',
            10,
            120
          );
        }
      }
    }

    if (boss.state === 'dormant') {
      if (distance <= boss.detectionRange) {
        boss.state = 'chase';

        this._addFloatingText(
          bossCenterX,
          boss.y - 24,
          'MAGNETIC GUARDIAN ACTIVATED!',
          '#c084fc'
        );

        this._spawnBurst(
          bossCenterX,
          bossCenterY,
          '#a855f7',
          30,
          200
        );
      } else {
        return;
      }
    }

    if (boss.stunTimer > 0) {
      boss.stunTimer = Math.max(0, boss.stunTimer - dt);
      boss.state = 'stunned';
      boss.attackWarning = false;
      boss.attackTimer = 0;

      if (boss.stunTimer <= 0) {
        boss.state = 'chase';
      }

      return;
    }

    if (boss.attackCooldown > 0) {
      boss.attackCooldown = Math.max(0, boss.attackCooldown - dt);
    }

    if (boss.contactCooldown > 0) {
      boss.contactCooldown = Math.max(0, boss.contactCooldown - dt);
    }

    if (Math.abs(dx) > 8) {
      boss.facing = dx > 0 ? 1 : -1;
    }

    if (
      distance > boss.attackRange * 0.45 &&
      boss.attackTimer <= 0
    ) {
      const movement = (boss.speed || 65) * dt;
      boss.x += boss.facing * movement;
    }

    boss.x = CS.Utils.clamp(boss.x, 2800, 2940);

    if (boss.attackTimer > 0) {
      boss.attackTimer = Math.max(0, boss.attackTimer - dt);
      boss.attackWarning = true;
      boss.state = 'warning';

      if (boss.attackTimer <= 0) {
        boss.attackWarning = false;

        const currentBossCenterX = boss.x + boss.w / 2;
        const currentBossCenterY = boss.y + boss.h / 2;

        const targetX = p.x + p.w / 2;
        const targetY = p.y + p.h / 2;

        const aimX = targetX - currentBossCenterX;
        const aimY = targetY - currentBossCenterY;
        const aimDistance = Math.max(1, Math.hypot(aimX, aimY));

        const projectileSpeed = 390;

        boss.projectiles.push({
          x: currentBossCenterX + boss.facing * 35,
          y: currentBossCenterY,
          vx: (aimX / aimDistance) * projectileSpeed,
          vy: (aimY / aimDistance) * projectileSpeed,
          radius: 13,
          damage: boss.attackDamage || 1,
          life: 4,
          animTime: 0
        });

        boss.attackCooldown = boss.attackMaxCooldown;
        boss.state = 'attack';

        this._spawnBurst(
          currentBossCenterX,
          currentBossCenterY,
          '#ff3b6b',
          18,
          160
        );

        this._addFloatingText(
          currentBossCenterX,
          boss.y - 30,
          'ENERGY BLAST!',
          '#ff6b8b'
        );
      }

      return;
    }

    if (
      boss.attackCooldown <= 0 &&
      distance <= (boss.attackRange || 500)
    ) {
      boss.attackTimer = 0.7;
      boss.attackWarning = true;
      boss.state = 'warning';

      this._addFloatingText(
        boss.x + boss.w / 2,
        boss.y - 30,
        'ENERGY CHARGING!',
        '#facc15'
      );

      this._spawnBurst(
        boss.x + boss.w / 2,
        boss.y + boss.h / 2,
        '#facc15',
        12,
        110
      );

      return;
    }

    if (
      CS.Utils.aabb(p, boss) &&
      boss.contactCooldown <= 0 &&
      p.invulnTimer <= 0 &&
      !p.isDashing
    ) {
      boss.state = 'attack';
      boss.contactCooldown = 2.2;

      this._damagePlayer(
        1,
        false,
        'Magnetic Guardian energy impact.'
      );

      this._spawnBurst(
        playerCenterX,
        playerCenterY,
        '#ff3b6b',
        16,
        160
      );

      if (this.mode !== 'playing') return;
    } else if (boss.state === 'attack') {
      boss.state = 'chase';
    }
  },

  _damageBoss(boss) {
    if (!boss || boss.defeated || boss.stunTimer > 0) return;

    boss.health = Math.max(0, boss.health - 1);
    boss.stunTimer = 1.25;
    boss.state = 'stunned';
    boss.attackCooldown = 0.7;
    boss.attackTimer = 0;
    boss.attackWarning = false;

    const centerX = boss.x + boss.w / 2;
    const centerY = boss.y + boss.h / 2;

    this._spawnBurst(centerX, centerY, '#00f0ff', 24, 210);

    this._addFloatingText(
      centerX,
      boss.y - 24,
      `GUARDIAN HIT! ${boss.health}/${boss.maxHealth}`,
      '#7df9ff'
    );

    if (boss.health <= 0) {
      boss.defeated = true;
      boss.state = 'defeated';
      boss.projectiles = [];

      this.levelScore += 1000;

      this._spawnBurst(centerX, centerY, '#a855f7', 55, 280);
      this._spawnBurst(centerX, centerY, '#00f0ff', 35, 220);

      this._addFloatingText(
        centerX,
        boss.y - 45,
        'MAGNETIC GUARDIAN DEFEATED!',
        '#10f5a0'
      );

      this._addFloatingText(
        centerX,
        boss.y - 70,
        '+1000 BOSS BONUS',
        '#facc15'
      );

      CS.Audio.playVictory();

      this._tryUnlockPortal();
    }
  },

  _tryUnlockPortal() {
    const allLocksOpen = this.level.locks.every(lock => lock.unlocked);
    const boss = this.level.boss;
    const bossDefeated = !boss || boss.defeated;

    if (allLocksOpen && bossDefeated && !this.level.portal.unlocked) {
      this.level.portal.unlocked = true;

      this._addFloatingText(
        this.level.portal.x + 28,
        this.level.portal.y - 24,
        'EXIT PORTAL ACTIVE!',
        '#10f5a0'
      );
    }
  },

  activateMagneticPull() {
    const p = this.player;

    if (!p || p.magnetPullCooldown > 0) return;

    p.magnetPullTimer = p.magnetPullDuration;
    p.magnetPullCooldown = p.magnetPullMaxCooldown;
    p.isMagnetPulling = true;

    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    this._spawnBurst(pcx, pcy, '#a855f7', 22, 190);
    this._addFloatingText(pcx, p.y - 18, 'MAGNETIC PULL!', '#c084fc');
  },

  triggerMagneticPulse() {
    const p = this.player;

    if (!p || p.pulseCooldown > 0) return;

    p.pulseCooldown = p.pulseMaxCooldown;

    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    const pulseRange = 175;

    this.pulses.push({
      x: pcx,
      y: pcy,
      radius: 14,
      maxRadius: pulseRange,
      speed: 540
    });

    CS.Audio.playPulse();

    this._spawnBurst(pcx, pcy, '#00f0ff', 18, 180);

    this.compass.pulseSpinTimer = 0.75;
    this.compass.angularVel += 26;

    for (const s of this.level.storms) {
      const closestX = CS.Utils.clamp(pcx, s.x, s.x + s.w);
      const closestY = CS.Utils.clamp(pcy, s.y, s.y + s.h);

      if (CS.Utils.dist(pcx, pcy, closestX, closestY) <= pulseRange) {
        s.suppressedTimer = 2.4;
        this._addFloatingText(pcx, p.y - 16, 'STORM SUPPRESSED', '#7df9ff');
      }
    }

    let stunnedAny = false;

    for (const enemy of (this.level.enemies || [])) {
      const enemyCenterX = enemy.x + enemy.w / 2;
      const enemyCenterY = enemy.y + enemy.h / 2;

      const distance = CS.Utils.dist(pcx, pcy, enemyCenterX, enemyCenterY);

      if (distance <= pulseRange) {
        enemy.stunTimer = 2;
        enemy.state = 'stunned';
        stunnedAny = true;

        this._spawnBurst(enemyCenterX, enemyCenterY, '#a855f7', 18, 150);
      }
    }

    if (stunnedAny) {
      this._addFloatingText(pcx, p.y - 38, 'SENTINELS STUNNED!', '#c084fc');
    }

    const boss = this.level.boss;

    if (boss && !boss.defeated && boss.active) {
      const bossCenterX = boss.x + boss.w / 2;
      const bossCenterY = boss.y + boss.h / 2;

      const bossDistance = CS.Utils.dist(
        pcx,
        pcy,
        bossCenterX,
        bossCenterY
      );

      if (bossDistance <= pulseRange) {
        this._damageBoss(boss);
      }
    }

    let activatedAny = false;

    for (const node of this.level.nodes) {
      if (node.energized) continue;

      if (CS.Utils.dist(pcx, pcy, node.x, node.y) <= pulseRange) {
        node.energized = true;
        activatedAny = true;

        this.levelScore += 150;

        CS.Audio.playPinLock();

        this._spawnBurst(node.x, node.y, '#10f5a0', 18, 170);
        this._addFloatingText(node.x, node.y - 24, '+150 NODE CHARGED', '#10f5a0');

        if (node.lockId) {
          const lock = this.level.locks.find(l => l.id === node.lockId);

          if (lock) {
            lock.pinsEngaged = this.level.nodes.filter(
              n => n.lockId === lock.id && n.energized
            ).length;

            if (lock.pinsEngaged >= lock.pinsRequired && !lock.unlocked) {
              lock.unlocked = true;
              this.levelScore += 250;

              CS.Audio.playGateOpen();

              this._spawnBurst(lock.x + lock.w / 2, lock.y + lock.h / 2, '#10f5a0', 26, 200);
              this._addFloatingText(lock.x + lock.w / 2, lock.y - 68, 'PIN-LOCK OPEN!', '#10f5a0');
            }
          }
        }

        if (node.bridgeGroup) {
          for (const plat of this.level.platforms) {
            if (plat.bridgeGroup === node.bridgeGroup) {
              plat.active = true;
            }
          }

          CS.Audio.playGateOpen();
          this._addFloatingText(node.x, node.y - 42, 'MAG-BRIDGE ONLINE', '#00f0ff');
        }
      }
    }

    if (activatedAny) {
      this._tryUnlockPortal();
    }
  },

  _updateCompass(dt) {
    const p = this.player;
    const lvl = this.level;
    const c = this.compass;

    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    let targetX = lvl.portal.x + lvl.portal.w / 2;
    let targetY = lvl.portal.y + lvl.portal.h / 2;
    let label = 'EXIT PORTAL';

    const boss = lvl.boss;

    if (boss && !boss.defeated) {
      targetX = boss.x + boss.w / 2;
      targetY = boss.y + boss.h / 2;
      label = 'MAGNETIC GUARDIAN';
    } else {
      const pendingNodes = lvl.nodes.filter(n => !n.energized);

      if (pendingNodes.length > 0) {
        let bestDist = Infinity;

        for (const n of pendingNodes) {
          const d = CS.Utils.dist(pcx, pcy, n.x, n.y);

          if (d < bestDist) {
            bestDist = d;
            targetX = n.x;
            targetY = n.y;
            label = n.label || 'MAG NODE';
          }
        }
      }
    }

    c.targetLabel = label;

    const activeStorm = p.inStorm &&
      lvl.storms.some(s => CS.Utils.aabb(p, s) && s.suppressedTimer <= 0);

    c.interference = CS.Utils.lerp(c.interference, activeStorm ? 1 : 0, dt * 8);

    if (c.pulseSpinTimer > 0) {
      c.pulseSpinTimer = Math.max(0, c.pulseSpinTimer - dt);
    }

    const desiredAngle = Math.atan2(targetY - pcy, targetX - pcx);

    const jitter = c.interference * (
      Math.sin(this.time * 27) * 0.9 +
      Math.cos(this.time * 19) * 0.55
    );

    const diff = CS.Utils.normalizeAngle(desiredAngle + jitter - c.angle);

    const stiffness = c.pulseSpinTimer > 0 ? 18 : 42;
    const damping = c.pulseSpinTimer > 0 ? 3.4 : 7.5;

    c.angularVel += (diff * stiffness - c.angularVel * damping) * dt;
    c.angle = CS.Utils.normalizeAngle(c.angle + c.angularVel * dt);
  },

  _damagePlayer(amount, respawnToSafe, reason) {
    const p = this.player;

    if (p.invulnTimer > 0 && !respawnToSafe) return;

    p.shields = Math.max(0, p.shields - amount);
    p.invulnTimer = 1.4;
    p.isDashing = false;
    p.dashTimer = 0;
    p.isMagnetPulling = false;
    p.magnetPullTimer = 0;
    p.touchingWall = false;
    p.wallSide = 0;

    CS.Audio.playHit();

    this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#ff3b6b', 20, 180);

    if (p.shields <= 0) {
      this._respawnAtCheckpoint(reason);
      return;
    }

    if (respawnToSafe) {
      p.x = p.lastSafeX;
      p.y = p.lastSafeY - 6;
      p.vx = 0;
      p.vy = 0;

      this._addFloatingText(p.x + p.w / 2, p.y - 12, 'SHIELD -1 // RECOVERED', '#ff6b8b');

    } else {
      p.vy = -340;
      p.vx = -p.facing * 180;

      this._addFloatingText(p.x + p.w / 2, p.y - 12, 'SHIELD -1', '#ff6b8b');
    }
  },

  _completeLevel() {
    if (this.mode !== 'playing') return;

    CS.Audio.playVictory();

    const collected = this.level.crystals.filter(c => c.collected).length;
    const total = this.level.crystals.length;

    const timeBonus = Math.max(
      0,
      Math.round((this.level.parTime - this.elapsedLevelTime) * 15)
    );

    const shieldBonus = this.player.shields * 100;
    const totalBonus = timeBonus + shieldBonus;

    this.levelScore += totalBonus;

    if (this.currentLevelIndex + 1 < CS.Levels.length) {
      const nextLevel = CS.Levels[this.currentLevelIndex + 1];

      this.mode = 'levelComplete';

      this.ui.completeTitle.textContent =
        `SECTOR ${this._formatSectorNum(this.level.id)} CLEARED`;

      this.ui.completeSubtitle.textContent =
        `${this.level.subtitle} — Complete!`;

      this.ui.completeScore.textContent =
        String(this.carriedScore + this.levelScore);

      this.ui.completeCrystals.textContent = `${collected} / ${total}`;
      this.ui.completeTime.textContent = CS.Utils.formatTime(this.elapsedLevelTime);
      this.ui.completeBonus.textContent = `+${totalBonus}`;

      this.ui.btnNextLevel.textContent =
        `PROCEED TO SECTOR ${this._formatSectorNum(nextLevel.id)}`;

    } else {
      this.mode = 'victory';

      const finalScore = this.carriedScore + this.levelScore;
      const finalCrystals = this.totalCrystalsCollected + collected;
      const finalTime = this.totalTime + this.elapsedLevelTime;

      this.ui.victoryScore.textContent = String(finalScore);
      this.ui.victoryCrystals.textContent = String(finalCrystals);
      this.ui.victoryTime.textContent = CS.Utils.formatTime(finalTime);
    }

    this._syncScreens();
  },

  _triggerGameOver(reason) {
    if (this.mode !== 'playing') return;

    this.mode = 'gameOver';

    const collected = this.level.crystals.filter(c => c.collected).length;

    this.ui.gameOverReason.textContent = reason;
    this.ui.failSector.textContent = this._formatSectorNum(this.level.id);

    this.ui.failScore.textContent =
      String(this.carriedScore + this.levelScore);

    this.ui.failCrystals.textContent =
      `${collected} / ${this.level.crystals.length}`;

    this._syncScreens();
  },

  _updateHUD() {
    const p = this.player;
    const lvl = this.level;

    if (!p || !lvl) return;

    // Shields
    const pips = this.ui.hudShields.children;

    for (let i = 0; i < pips.length; i++) {
      pips[i].className = 'pip';

      if (i < p.shields) {
        pips[i].classList.add(p.shields === 1 ? 'danger' : 'active');
      }
    }

    // Pulse bar
    const readyPct = 1 - p.pulseCooldown / p.pulseMaxCooldown;

    this.ui.hudPulseFill.style.width = `${Math.round(readyPct * 100)}%`;

    this.ui.hudPulseState.textContent =
      p.pulseCooldown <= 0 ? 'READY' : `${p.pulseCooldown.toFixed(1)}s`;

    this.ui.hudPulseState.style.color =
      p.pulseCooldown <= 0 ? '#10f5a0' : '#ffb84d';

    // Crystals and Score
    const collected = lvl.crystals.filter(c => c.collected).length;

    this.ui.hudCrystals.textContent = `${collected} / ${lvl.crystals.length}`;

    this.ui.hudScore.textContent =
      String(this.carriedScore + this.levelScore).padStart(4, '0');

    // Pin-locks and Countdown Timer
    const unlockedLocks = lvl.locks.filter(l => l.unlocked).length;

    this.ui.hudLocks.textContent = `${unlockedLocks} / ${lvl.locks.length}`;

    this.ui.hudTime.textContent =
      `TIME ${CS.Utils.formatTime(this.remainingTime)}`;

    this.ui.hudTime.style.color =
      this.remainingTime <= 10 ? '#ff3b6b' : '#10f5a0';

    // Compass Status
    if (this.compass.pulseSpinTimer > 0.1) {
      this.ui.hudCompassStatus.textContent = 'PULSE SURGE!';
      this.ui.hudCompassStatus.className = 'status-cyan';

    } else if (this.compass.interference > 0.25) {
      this.ui.hudCompassStatus.textContent = 'INTERFERENCE!';
      this.ui.hudCompassStatus.className = 'status-crimson';

    } else if (lvl.boss && !lvl.boss.defeated) {
      this.ui.hudCompassStatus.textContent = 'BOSS: GUARDIAN';
      this.ui.hudCompassStatus.className = 'status-crimson';

    } else if (lvl.portal.unlocked) {
      this.ui.hudCompassStatus.textContent = 'LOCK: EXIT';
      this.ui.hudCompassStatus.className = 'status-emerald';

    } else {
      this.ui.hudCompassStatus.textContent = `-> ${this.compass.targetLabel}`;
      this.ui.hudCompassStatus.className = 'status-gold';
    }

    // Active Zone Badge
    const badge = this.ui.hudZoneBadge;
    badge.className = 'hud-zone-badge';

    if (p.inMagneticField) {
      badge.textContent = p.magneticFieldLabel;
      badge.classList.add('storm');

    } else if (p.inStorm) {
      const suppressed = lvl.storms.some(
        s => CS.Utils.aabb(p, s) && s.suppressedTimer > 0
      );

      badge.textContent = suppressed ? 'STORM SUPPRESSED' : 'DECLINATION STORM';
      badge.classList.add(suppressed ? 'ice' : 'storm');

    } else if (p.inFrictionZone) {
      badge.textContent = p.frictionZoneLabel ||
        (p.frictionZoneType === 'zero' ? 'ZERO FRICTION' : 'HIGH FRICTION');

      badge.classList.add(
        p.frictionZoneType === 'zero' ? 'ice' : 'drag'
      );

    } else if (p.onGround && p.surfaceKind === 'ice') {
      badge.textContent = 'LOW FRICTION (CRYO)';
      badge.classList.add('ice');

    } else if (p.onGround && p.surfaceKind === 'drag') {
      badge.textContent = 'HIGH FRICTION (DRAG)';
      badge.classList.add('drag');

    } else {
      badge.textContent = 'NOMINAL FIELD';
    }
  },

  _spawnBurst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      const life = 0.28 + Math.random() * 0.35;

      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 1.8 + Math.random() * 2.5,
        color,
        life,
        maxLife: life
      });
    }
  },

  _addFloatingText(x, y, text, color) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15
    });
  }
};

window.addEventListener('DOMContentLoaded', () => {
  CS.Game.init();
});
