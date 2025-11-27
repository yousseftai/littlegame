import { Vector2 } from '../types';

export const Vec2 = {
  add: (v1: Vector2, v2: Vector2): Vector2 => ({ x: v1.x + v2.x, y: v1.y + v2.y }),
  sub: (v1: Vector2, v2: Vector2): Vector2 => ({ x: v1.x - v2.x, y: v1.y - v2.y }),
  mult: (v: Vector2, n: number): Vector2 => ({ x: v.x * n, y: v.y * n }),
  div: (v: Vector2, n: number): Vector2 => ({ x: v.x / n, y: v.y / n }),
  mag: (v: Vector2): number => Math.sqrt(v.x * v.x + v.y * v.y),
  normalize: (v: Vector2): Vector2 => {
    const m = Math.sqrt(v.x * v.x + v.y * v.y);
    return m === 0 ? { x: 0, y: 0 } : { x: v.x / m, y: v.y / m };
  },
  dist: (v1: Vector2, v2: Vector2): number => Math.sqrt(Math.pow(v2.x - v1.x, 2) + Math.pow(v2.y - v1.y, 2)),
  angle: (v: Vector2): number => Math.atan2(v.y, v.x),
  lerp: (v1: Vector2, v2: Vector2, t: number): Vector2 => ({
    x: v1.x + (v2.x - v1.x) * t,
    y: v1.y + (v2.y - v1.y) * t,
  }),
  limit: (v: Vector2, max: number): Vector2 => {
    const mSq = v.x * v.x + v.y * v.y;
    if (mSq > max * max) {
      const scale = max / Math.sqrt(mSq);
      return { x: v.x * scale, y: v.y * scale };
    }
    return v;
  }
};

export const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;
