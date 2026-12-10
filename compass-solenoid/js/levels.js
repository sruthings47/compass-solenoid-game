
window.CS = window.CS || {};

CS.Levels = [
  {
    id: 1,
    title: 'SECTOR 01 // FLUX FOUNDRY',
    subtitle: 'Movement, Energy Crystals & Magnetic Pin-Locks',
    worldWidth: 2520,
    worldHeight: 620,
    spawn: { x: 70, y: 470 },

    checkpoints: [
      { id: 'CP_1', x: 900, y: 476, label: 'FLUX CHECKPOINT' }
    ],

    parTime: 65,

    hints: [
      { x: 165, y: 390, text: 'MOVE: [A/D] or [←/→]  •  JUMP: [SPACE]' },
      { x: 455, y: 330, text: 'PRESS [E] NEAR NODE TO ENGAGE PIN-LOCK' },
      { x: 1915, y: 300, text: 'FOLLOW THE COMPASS NEEDLE TO REMAINING NODES' }
    ],

    platforms: [
      { x: 0, y: 520, w: 720, h: 100, kind: 'solid' },
      { x: 240, y: 455, w: 120, h: 22, kind: 'solid' },
      { x: 640, y: 0, w: 34, h: 390, kind: 'solid' },
      { x: 840, y: 520, w: 260, h: 100, kind: 'solid' },
      { x: 1080, y: 450, w: 130, h: 22, kind: 'solid' },
      { x: 1260, y: 385, w: 140, h: 22, kind: 'solid' },
      { x: 1160, y: 520, w: 340, h: 100, kind: 'solid' },
      { x: 1610, y: 520, w: 910, h: 100, kind: 'solid' },
      { x: 1810, y: 445, w: 130, h: 22, kind: 'solid' },
      { x: 1960, y: 375, w: 150, h: 22, kind: 'solid' },
      { x: 2180, y: 0, w: 34, h: 390, kind: 'solid' }
    ],

    frictionZones: [
      {
        id: 'L1_HIGH_FRICTION',
        x: 0,
        y: 400,
        w: 720,
        h: 120,
        type: 'high',
        friction: 1.0,
        label: 'HIGH FRICTION'
      },
      {
        id: 'L1_ZERO_FRICTION',
        x: 840,
        y: 400,
        w: 260,
        h: 120,
        type: 'zero',
        friction: 0.04,
        label: 'ZERO FRICTION'
      },
      {
        id: 'L1_HIGH_FRICTION_2',
        x: 1160,
        y: 400,
        w: 340,
        h: 120,
        type: 'high',
        friction: 1.0,
        label: 'HIGH FRICTION'
      },
      {
        id: 'L1_ZERO_FRICTION_2',
        x: 1610,
        y: 400,
        w: 570,
        h: 120,
        type: 'zero',
        friction: 0.04,
        label: 'ZERO FRICTION'
      }
    ],

    crystals: [
      { x: 300, y: 418 },
      { x: 420, y: 485 },
      { x: 940, y: 485 },
      { x: 1145, y: 412 },
      { x: 1330, y: 348 },
      { x: 1875, y: 408 },
      { x: 2295, y: 485 }
    ],

    nodes: [
      { id: 'L1_N1', x: 560, y: 488, lockId: 'L1_LOCK1', pinIndex: 0, label: 'NODE A1' },
      { id: 'L1_N2A', x: 1730, y: 488, lockId: 'L1_LOCK2', pinIndex: 0, label: 'NODE B1' },
      { id: 'L1_N2B', x: 2035, y: 343, lockId: 'L1_LOCK2', pinIndex: 1, label: 'NODE B2' }
    ],

    locks: [
      { id: 'L1_LOCK1', x: 640, y: 390, w: 34, h: 130, pinsRequired: 1, label: 'GATE 01' },
      { id: 'L1_LOCK2', x: 2180, y: 390, w: 34, h: 130, pinsRequired: 2, label: 'CORE GATE' }
    ],

    storms: [],

    magneticFields: [
      {
        id: 'FIELD_1',
        x: 900,
        y: 350,
        w: 250,
        h: 170,
        forceX: 170,
        forceY: 0,
        label: 'EASTWARD MAGNETIC FIELD'
      },
      {
        id: 'FIELD_2',
        x: 1780,
        y: 250,
        w: 300,
        h: 270,
        forceX: -190,
        forceY: -35,
        label: 'REVERSE POLARITY FIELD'
      }
    ],

    hazards: [
      { x: 1305, y: 502, w: 54, h: 18, kind: 'spikes' }
    ],

    enemies: [
      {
        x: 400,
        y: 486,
        w: 34,
        h: 34,
        patrolMin: 300,
        patrolMax: 560,
        speed: 75,
        detectionRange: 190
      }
    ],

    portal: { x: 2390, y: 438 }
  },

  {
    id: 2,
    title: 'SECTOR 02 // DECLINATION CORE',
    subtitle: 'Advanced Magnetic Navigation & Guardian Challenge',
    worldWidth: 3320,
    worldHeight: 620,
    spawn: { x: 60, y: 470 },

    checkpoints: [
      { id: 'CP_2', x: 2500, y: 456, label: 'CORE CHECKPOINT' }
    ],

    parTime: 120,

    hints: [
      { x: 300, y: 425, text: 'CRYO-FLUX: BUILD SPEED ON LOW-FRICTION SURFACES' },
      { x: 820, y: 315, text: 'USE THE FLOATING PLATFORMS TO CROSS THE MAGNETIC ZONE' },
      { x: 1120, y: 205, text: 'DECLINATION STORM: PULSE [E] TO SUPPRESS WIND' },
      { x: 1450, y: 350, text: 'ACTIVATE BOTH FLUX NODES TO OPEN THE GATE' },
      { x: 1730, y: 350, text: 'PULSE THE BRIDGE NODE TO MATERIALIZE THE MAG-BRIDGE' },
      { x: 2190, y: 365, text: 'EDDY-DRAG ZONE: HIGH MAGNETIC FRICTION' },
      { x: 2530, y: 330, text: 'ACTIVATE ALL THREE CORE PINS' },
      { x: 2820, y: 200, text: 'MAGNETIC GUARDIAN DETECTED: WATCH FOR ATTACK WARNINGS' }
    ],

    platforms: [
      { x: 0, y: 520, w: 280, h: 100, kind: 'solid' },
      { x: 370, y: 500, w: 280, h: 24, kind: 'ice', label: 'CRYO-FLUX' },

      { x: 740, y: 465, w: 220, h: 155, kind: 'solid' },
      { x: 770, y: 385, w: 130, h: 22, kind: 'solid' },

      // Phase 18: New upper traversal route
      { x: 950, y: 350, w: 120, h: 18, kind: 'solid' },
      { x: 1110, y: 295, w: 130, h: 18, kind: 'ice', label: 'CRYO PLATFORM' },
      { x: 1280, y: 340, w: 110, h: 18, kind: 'solid' },

      { x: 1020, y: 445, w: 140, h: 22, kind: 'solid' },
      { x: 1220, y: 390, w: 140, h: 22, kind: 'solid' },
      { x: 1410, y: 460, w: 270, h: 160, kind: 'solid' },
      { x: 1580, y: 0, w: 34, h: 330, kind: 'solid' },

      { x: 1740, y: 460, w: 120, h: 18, kind: 'bridge', bridgeGroup: 'bridgeA', startActive: false },
      { x: 1900, y: 430, w: 110, h: 18, kind: 'bridge', bridgeGroup: 'bridgeA', startActive: false },

      { x: 2060, y: 460, w: 330, h: 160, kind: 'drag', label: 'EDDY-DRAG' },

      // Phase 18: Additional elevated route near the final magnetic field
      { x: 2320, y: 365, w: 110, h: 18, kind: 'solid' },
      { x: 2400, y: 420, w: 100, h: 18, kind: 'solid' },

      { x: 2450, y: 500, w: 870, h: 120, kind: 'solid' },
      { x: 2580, y: 420, w: 120, h: 22, kind: 'ice', label: 'CRYO-FLUX' },
      { x: 2740, y: 350, w: 130, h: 22, kind: 'solid' },
      { x: 2590, y: 275, w: 130, h: 22, kind: 'drag', label: 'EDDY-DRAG' },

      { x: 2980, y: 0, w: 34, h: 370, kind: 'solid' }
    ],

    frictionZones: [
      {
        id: 'L2_ZERO_FRICTION_1',
        x: 370,
        y: 420,
        w: 280,
        h: 80,
        type: 'zero',
        friction: 0.04,
        label: 'CRYO-FLUX // ZERO FRICTION'
      },
      {
        id: 'L2_HIGH_FRICTION_1',
        x: 740,
        y: 400,
        w: 220,
        h: 65,
        type: 'high',
        friction: 1.0,
        label: 'HIGH FRICTION'
      },
      {
        id: 'L2_ZERO_FRICTION_2',
        x: 1020,
        y: 350,
        w: 340,
        h: 100,
        type: 'zero',
        friction: 0.04,
        label: 'ZERO FRICTION'
      },
      {
        id: 'L2_HIGH_FRICTION_2',
        x: 1410,
        y: 400,
        w: 270,
        h: 60,
        type: 'high',
        friction: 1.0,
        label: 'HIGH FRICTION'
      },
      {
        id: 'L2_ZERO_FRICTION_3',
        x: 1740,
        y: 390,
        w: 270,
        h: 80,
        type: 'zero',
        friction: 0.04,
        label: 'ZERO FRICTION'
      },
      {
        id: 'L2_HIGH_FRICTION_3',
        x: 2060,
        y: 400,
        w: 330,
        h: 60,
        type: 'high',
        friction: 1.0,
        label: 'EDDY-DRAG // HIGH FRICTION'
      },
      {
        id: 'L2_ZERO_FRICTION_4',
        x: 2580,
        y: 380,
        w: 120,
        h: 40,
        type: 'zero',
        friction: 0.04,
        label: 'CRYO-FLUX // ZERO FRICTION'
      },
      {
        id: 'L2_HIGH_FRICTION_4',
        x: 2450,
        y: 440,
        w: 870,
        h: 60,
        type: 'high',
        friction: 1.0,
        label: 'HIGH FRICTION'
      }
    ],

    crystals: [
      { x: 470, y: 462 },
      { x: 590, y: 462 },

      // Phase 18: Crystals along the new upper route
      { x: 990, y: 315 },
      { x: 1165, y: 260 },
      { x: 1330, y: 305 },

      { x: 1090, y: 408 },
      { x: 1800, y: 422 },
      { x: 1955, y: 392 },
      { x: 2203, y: 396 },

      // Phase 18: Reward for exploring the elevated route
      { x: 2365, y: 325 },

      { x: 2640, y: 382 },
      { x: 2795, y: 245 },
      { x: 3090, y: 462 }
    ],

    nodes: [
      { id: 'L2_N1A', x: 835, y: 353, lockId: 'L2_LOCK1', pinIndex: 0, label: 'NODE S1' },
      { id: 'L2_N1B', x: 1290, y: 358, lockId: 'L2_LOCK1', pinIndex: 1, label: 'NODE S2' },
      { id: 'L2_BR1', x: 1650, y: 428, bridgeGroup: 'bridgeA', label: 'BRIDGE COIL' },
      { id: 'L2_N2A', x: 2530, y: 468, lockId: 'L2_LOCK2', pinIndex: 0, label: 'CORE PIN 1' },
      { id: 'L2_N2B', x: 2805, y: 318, lockId: 'L2_LOCK2', pinIndex: 1, label: 'CORE PIN 2' },
      { id: 'L2_N2C', x: 2655, y: 243, lockId: 'L2_LOCK2', pinIndex: 2, label: 'CORE PIN 3' }
    ],

    locks: [
      { id: 'L2_LOCK1', x: 1580, y: 330, w: 34, h: 130, pinsRequired: 2, label: 'FLUX GATE' },
      { id: 'L2_LOCK2', x: 2980, y: 370, w: 34, h: 130, pinsRequired: 3, label: 'MASTER LOCK' }
    ],

    storms: [
      {
        id: 'STORM_1',
        x: 980,
        y: 220,
        w: 390,
        h: 310,
        forceX: -270,
        forceY: -45,
        label: 'WESTWARD DECLINATION'
      },
      {
        id: 'STORM_2',
        x: 2520,
        y: 165,
        w: 410,
        h: 335,
        forceX: 230,
        forceY: -185,
        label: 'UPDRAFT VORTEX'
      }
    ],

    magneticFields: [
      {
        id: 'FIELD_3',
        x: 400,
        y: 360,
        w: 250,
        h: 150,
        forceX: 0,
        forceY: -190,
        label: 'UPWARD MAGNETIC FIELD'
      },
      {
        id: 'FIELD_4',
        x: 2100,
        y: 220,
        w: 280,
        h: 240,
        forceX: 210,
        forceY: 65,
        label: 'EASTWARD MAGNETIC FIELD'
      },
      {
        id: 'FIELD_5',
        x: 2580,
        y: 120,
        w: 300,
        h: 150,
        forceX: -170,
        forceY: 120,
        label: 'CORE REPULSION FIELD'
      },

      // Phase 18: New magnetic field around the upper traversal route
      {
        id: 'FIELD_6',
        x: 930,
        y: 245,
        w: 470,
        h: 160,
        forceX: 65,
        forceY: -115,
        label: 'DECLINATION LIFT FIELD'
      }
    ],

    hazards: [
      { x: 2180, y: 442, w: 48, h: 18, kind: 'spikes' },
      { x: 2710, y: 482, w: 62, h: 18, kind: 'spikes' },

      // Phase 18: Additional hazard on the lower approach
      { x: 2350, y: 482, w: 48, h: 18, kind: 'spikes' }
    ],

    enemies: [
      {
        x: 480,
        y: 466,
        w: 34,
        h: 34,
        patrolMin: 390,
        patrolMax: 610,
        speed: 70,
        detectionRange: 190
      }
    ],

    boss: {
      id: 'MAGNETIC_GUARDIAN',
      x: 2850,
      y: 410,
      w: 90,
      h: 90,
      health: 8,
      maxHealth: 8,
      detectionRange: 420,
      speed: 85,
      attackRange: 190,
      attackCooldown: 2.2,
      active: true
    },

    portal: { x: 3180, y: 418 }
  }
];
