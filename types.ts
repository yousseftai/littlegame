export interface Vector2 {
  x: number;
  y: number;
}

export interface Particle {
  id: number;
  pos: Vector2;
  vel: Vector2;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  type: 'bubble' | 'blood' | 'spark' | 'glow';
}

export interface Bullet {
  id: number;
  pos: Vector2;
  vel: Vector2;
  angle: number;
}

export interface TentacleSegment {
  pos: Vector2;
}

export interface Squid {
  id: number;
  pos: Vector2;
  vel: Vector2;
  radius: number;
  angle: number;
  tentacles: TentacleSegment[][];
  hp: number;
  state: 'idle' | 'chase' | 'flee' | 'hit';
  hitTimer: number;
  seed: number; // For procedural variation
}

export interface Fish {
  id: number;
  pos: Vector2;
  vel: Vector2;
}

export interface GameState {
  player: {
    pos: Vector2;
    vel: Vector2;
    angle: number;
    hp: number;
    maxHp: number;
    score: number;
  };
  keys: { [key: string]: boolean };
  mouse: Vector2;
  isMouseDown: boolean;
  camera: Vector2;
}