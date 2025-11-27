export const WORLD_SIZE = { width: 3000, height: 3000 };
export const PLAYER_SPEED = 0.5;
export const PLAYER_MAX_SPEED = 8.0; // Restored agility
export const PLAYER_DRAG = 0.96;
export const PLAYER_ROTATION_SPEED = 0.1;

// Balanced shooting
export const BULLET_SPEED = 18;
export const BULLET_LIFETIME = 60;
export const FIRE_RATE = 12; // Moderate fire rate (Faster than hard mode)

// MEDIUM Difficulty Tuning
export const SQUID_COUNT = 35; // Moderate density
export const SQUID_SPEED = 4.0; // Faster than easy, but slower than hard
export const SQUID_HP = 10; // Takes ~3 hits to kill
export const SQUID_AGGRO_RANGE = 850; // Balanced awareness

export const FISH_COUNT = 80;
export const FISH_SPEED = 3;
export const FISH_PERCEPTION = 50;

export const PARTICLE_DRAG = 0.95;

export const COLORS = {
  deepWater: '#0f172a', // slate-900
  midWater: '#1e3a8a', // blue-900
  lightWater: '#3b82f6', // blue-500
  caustic: 'rgba(255, 255, 255, 0.05)',
  player: '#00d4ff',
  squidIdle: '#a855f7', // purple-500
  squidHit: '#ef4444', // red-500
  bullet: '#facc15', // yellow-400
};