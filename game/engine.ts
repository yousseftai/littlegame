import { GameState, Squid, Bullet, Particle, Fish, Vector2, TentacleSegment } from '../types';
import { Vec2, randomRange } from '../utils/math';
import { 
  WORLD_SIZE, PLAYER_SPEED, PLAYER_MAX_SPEED, PLAYER_DRAG, 
  BULLET_SPEED, FIRE_RATE, SQUID_HP, SQUID_SPEED, SQUID_COUNT,
  SQUID_AGGRO_RANGE, FISH_COUNT, FISH_SPEED, FISH_PERCEPTION,
  PARTICLE_DRAG
} from './constants';

export class GameEngine {
  state: GameState;
  bullets: Bullet[] = [];
  squids: Squid[] = [];
  particles: Particle[] = [];
  fish: Fish[] = [];
  
  private lastShot = 0;
  private frameCount = 0;

  constructor() {
    this.state = {
      player: {
        pos: { x: WORLD_SIZE.width / 2, y: WORLD_SIZE.height / 2 },
        vel: { x: 0, y: 0 },
        angle: 0,
        hp: 100,
        maxHp: 100,
        score: 0,
      },
      keys: {},
      mouse: { x: 0, y: 0 },
      isMouseDown: false,
      camera: { x: 0, y: 0 }
    };

    this.initSquids();
    this.initFish();
  }

  initSquids() {
    for (let i = 0; i < SQUID_COUNT; i++) {
      this.spawnSquid();
    }
  }

  spawnSquid() {
    // Spawn away from player initially to prevent instant death
    let pos = { x: 0, y: 0 };
    let safe = false;
    while (!safe) {
        pos = {
            x: randomRange(0, WORLD_SIZE.width),
            y: randomRange(0, WORLD_SIZE.height)
        };
        if (Vec2.dist(pos, this.state.player.pos) > 800) {
            safe = true;
        }
    }
    
    // Procedural Tentacles setup
    const tentacles: TentacleSegment[][] = [];
    const tentacleCount = Math.floor(randomRange(4, 8));
    const segmentsPerTentacle = 12;

    for(let t=0; t<tentacleCount; t++) {
      const segments: TentacleSegment[] = [];
      for(let s=0; s<segmentsPerTentacle; s++) {
        segments.push({ pos: { ...pos } });
      }
      tentacles.push(segments);
    }

    this.squids.push({
      id: Math.random(),
      pos,
      vel: { x: 0, y: 0 },
      radius: randomRange(15, 25),
      angle: 0,
      tentacles,
      hp: SQUID_HP,
      state: 'idle',
      hitTimer: 0,
      seed: Math.random() * 100
    });
  }

  initFish() {
    for (let i = 0; i < FISH_COUNT; i++) {
      this.fish.push({
        id: i,
        pos: { x: randomRange(0, WORLD_SIZE.width), y: randomRange(0, WORLD_SIZE.height) },
        vel: { x: randomRange(-1, 1), y: randomRange(-1, 1) }
      });
    }
  }

  update() {
    this.frameCount++;
    this.updatePlayer();
    this.updateBullets();
    this.updateSquids();
    this.updateFish();
    this.updateParticles();
    this.checkCollisions();
    this.updateCamera();
  }

  updatePlayer() {
    const { player, keys } = this.state;

    // Acceleration
    const acc = { x: 0, y: 0 };
    if (keys['w'] || keys['arrowup']) acc.y -= 1;
    if (keys['s'] || keys['arrowdown']) acc.y += 1;
    if (keys['a'] || keys['arrowleft']) acc.x -= 1;
    if (keys['d'] || keys['arrowright']) acc.x += 1;

    // Normalize acceleration
    const normAcc = Vec2.normalize(acc);
    player.vel = Vec2.add(player.vel, Vec2.mult(normAcc, PLAYER_SPEED));
    
    // Apply Drag
    player.vel = Vec2.mult(player.vel, PLAYER_DRAG);
    
    // Limit Speed
    player.vel = Vec2.limit(player.vel, PLAYER_MAX_SPEED);

    // Apply Velocity
    player.pos = Vec2.add(player.pos, player.vel);

    // World Bounds (Bounce)
    if (player.pos.x < 0 || player.pos.x > WORLD_SIZE.width) player.vel.x *= -1;
    if (player.pos.y < 0 || player.pos.y > WORLD_SIZE.height) player.vel.y *= -1;

    // Rotate player towards mouse (handled in renderer primarily, but logic state here)
    const mouseWorld = Vec2.add(this.state.mouse, this.state.camera);
    player.angle = Vec2.angle(Vec2.sub(mouseWorld, player.pos));

    // Shooting
    if (this.state.isMouseDown && this.frameCount - this.lastShot > FIRE_RATE) {
      this.shoot();
      this.lastShot = this.frameCount;
    }
  }

  shoot() {
    const { player } = this.state;
    // Offset spawn point to tip of player
    const spawnDist = 30;
    const spawnPos = {
      x: player.pos.x + Math.cos(player.angle) * spawnDist,
      y: player.pos.y + Math.sin(player.angle) * spawnDist
    };

    // Add some random spread
    const spread = (Math.random() - 0.5) * 0.1;
    const angle = player.angle + spread;

    const vel = {
      x: Math.cos(angle) * BULLET_SPEED,
      y: Math.sin(angle) * BULLET_SPEED
    };

    // Add player velocity influence (momentum conservation)
    const combinedVel = Vec2.add(vel, Vec2.mult(player.vel, 0.2));

    this.bullets.push({
      id: Math.random(),
      pos: spawnPos,
      vel: combinedVel,
      angle: angle
    });

    // Recoil
    this.state.player.vel = Vec2.sub(this.state.player.vel, Vec2.mult(Vec2.normalize(vel), 1));
  }

  updateBullets() {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.pos = Vec2.add(b.pos, b.vel);
      
      // Cleanup if out of bounds or too far
      if (
        b.pos.x < -100 || b.pos.x > WORLD_SIZE.width + 100 ||
        b.pos.y < -100 || b.pos.y > WORLD_SIZE.height + 100
      ) {
        this.bullets.splice(i, 1);
      }
    }
  }

  updateSquids() {
    const { player } = this.state;

    this.squids.forEach(squid => {
      // Logic
      const distToPlayer = Vec2.dist(squid.pos, player.pos);
      
      let desiredVel = { x: 0, y: 0 };

      // State Machine
      if (squid.state === 'hit') {
        squid.hitTimer--;
        if (squid.hitTimer <= 0) squid.state = 'chase';
      } else if (distToPlayer < SQUID_AGGRO_RANGE) {
        // Chase behavior
        squid.state = 'chase';
        const dir = Vec2.normalize(Vec2.sub(player.pos, squid.pos));
        desiredVel = Vec2.mult(dir, SQUID_SPEED * (1 + Math.random() * 0.5)); // Slight variation
      } else {
        // Idle wandering
        squid.state = 'idle';
        const noise = Math.sin(this.frameCount * 0.01 + squid.seed) * Math.cos(this.frameCount * 0.02 + squid.seed);
        desiredVel = {
          x: Math.cos(noise * Math.PI * 2) * SQUID_SPEED * 0.5,
          y: Math.sin(noise * Math.PI * 2) * SQUID_SPEED * 0.5
        };
      }

      // Physics integration for head
      const steer = Vec2.sub(desiredVel, squid.vel);
      const steerForce = Vec2.limit(steer, 0.2); // Reduced from 0.3 for medium steering
      squid.vel = Vec2.add(squid.vel, steerForce);
      squid.pos = Vec2.add(squid.pos, squid.vel);

      // Bounce off walls
      if (squid.pos.x < 0 || squid.pos.x > WORLD_SIZE.width) squid.vel.x *= -1;
      if (squid.pos.y < 0 || squid.pos.y > WORLD_SIZE.height) squid.vel.y *= -1;

      // Update Rotation
      squid.angle = Math.atan2(squid.vel.y, squid.vel.x);

      // Inverse Kinematics / Procedural Animation for Tentacles
      squid.tentacles.forEach((tentacle, tIndex) => {
        // Base of tentacle attaches to head, slightly offset based on angle
        const offsetAngle = squid.angle + Math.PI + (tIndex - squid.tentacles.length/2) * 0.5;
        const targetX = squid.pos.x + Math.cos(offsetAngle) * squid.radius;
        const targetY = squid.pos.y + Math.sin(offsetAngle) * squid.radius;
        
        // Drag segments
        let target = { x: targetX, y: targetY };
        tentacle.forEach((segment, i) => {
          // Sway movement
          if (i > 0) {
            const sway = Math.sin(this.frameCount * 0.1 + i * 0.5 + tIndex) * 2;
            target.x += Math.cos(squid.angle + Math.PI/2) * sway;
            target.y += Math.sin(squid.angle + Math.PI/2) * sway;
          }

          const dir = Vec2.sub(segment.pos, target);
          const dist = Vec2.mag(dir);
          const segmentLen = 8; // Length constraint
          
          if (dist > 0) {
            const pull = Vec2.mult(Vec2.normalize(dir), segmentLen);
            segment.pos = Vec2.add(target, pull);
          }
          target = segment.pos;
        });
      });
    });
  }

  updateFish() {
    // Optimized Boids (Flocking)
    // We only process neighbors within a grid or simple distance check for performance
    
    const { player } = this.state;

    this.fish.forEach(f => {
      // Cohesion, Alignment, Separation logic simplified
      
      // Simple avoid player
      const dToP = Vec2.dist(f.pos, player.pos);
      if (dToP < 150) {
        const fleeDir = Vec2.normalize(Vec2.sub(f.pos, player.pos));
        f.vel = Vec2.add(f.vel, Vec2.mult(fleeDir, 0.5));
      }

      // Wander
      if (Math.random() < 0.05) {
        f.vel = Vec2.add(f.vel, {
          x: (Math.random() - 0.5) * 0.5,
          y: (Math.random() - 0.5) * 0.5
        });
      }

      f.vel = Vec2.limit(f.vel, FISH_SPEED);
      f.pos = Vec2.add(f.pos, f.vel);

      // Wrap around world
      if (f.pos.x < 0) f.pos.x = WORLD_SIZE.width;
      if (f.pos.x > WORLD_SIZE.width) f.pos.x = 0;
      if (f.pos.y < 0) f.pos.y = WORLD_SIZE.height;
      if (f.pos.y > WORLD_SIZE.height) f.pos.y = 0;
    });
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.pos = Vec2.add(p.pos, p.vel);
      p.vel = Vec2.mult(p.vel, PARTICLE_DRAG);
      p.life--;
      p.size *= 0.95;
      
      if (p.life <= 0 || p.size < 0.1) {
        this.particles.splice(i, 1);
      }
    }
  }

  checkCollisions() {
    // Bullets vs Squids
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      let hit = false;

      for (let j = this.squids.length - 1; j >= 0; j--) {
        const s = this.squids[j];
        if (Vec2.dist(b.pos, s.pos) < s.radius + 10) {
          // HIT
          hit = true;
          s.hp--;
          s.state = 'hit';
          s.hitTimer = 10;
          
          // Knockback
          const knockback = Vec2.mult(Vec2.normalize(b.vel), 4);
          s.vel = Vec2.add(s.vel, knockback);

          // Particles
          this.spawnParticles(b.pos, 'blood', 5, s.vel);

          if (s.hp <= 0) {
            this.killSquid(j);
          }
          break;
        }
      }

      if (hit) {
        this.bullets.splice(i, 1);
      }
    }

    // Player vs Squids
    this.squids.forEach(s => {
      if (Vec2.dist(this.state.player.pos, s.pos) < s.radius + 15) {
        // MEDIUM: Moderate damage, fair invulnerability window
        if (this.frameCount % 20 === 0) {
          this.state.player.hp -= 10; // Manageable damage
          const push = Vec2.normalize(Vec2.sub(this.state.player.pos, s.pos));
          this.state.player.vel = Vec2.add(this.state.player.vel, Vec2.mult(push, 6)); 
          this.spawnParticles(this.state.player.pos, 'spark', 10, push);
        }
      }
    });

    if (this.state.player.hp <= 0) {
        // Reset
        this.state.player.hp = 100;
        this.state.player.score = Math.max(0, this.state.player.score - 500); // Penalty
        this.state.player.pos = { x: WORLD_SIZE.width / 2, y: WORLD_SIZE.height / 2 };
        
        // Reset surrounding enemies to give a moment of breath
        this.squids.forEach(s => {
            if (Vec2.dist(s.pos, this.state.player.pos) < 500) {
                s.pos.x += 1000; // Teleport away
            }
        });
    }
  }

  killSquid(index: number) {
    const s = this.squids[index];
    this.spawnParticles(s.pos, 'blood', 20, s.vel);
    this.squids.splice(index, 1);
    this.state.player.score += 100;
    
    // Respawn immediately to maintain pressure
    this.spawnSquid();
  }

  spawnParticles(pos: Vector2, type: 'bubble' | 'blood' | 'spark', count: number, baseVel: Vector2) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      const vel = {
        x: Math.cos(angle) * speed + baseVel.x * 0.5,
        y: Math.sin(angle) * speed + baseVel.y * 0.5
      };
      
      let color = '#fff';
      if (type === 'blood') color = '#ef4444'; // Red
      if (type === 'spark') color = '#facc15'; // Yellow
      
      this.particles.push({
        id: Math.random(),
        pos: { ...pos },
        vel,
        life: randomRange(20, 40),
        maxLife: 40,
        size: randomRange(2, 5),
        alpha: 1,
        type: type as any
      });
    }
  }

  updateCamera() {
    // Smooth camera follow
    const { player, camera } = this.state;
    const targetX = player.pos.x - window.innerWidth / 2;
    const targetY = player.pos.y - window.innerHeight / 2;
    
    // Lerp camera
    camera.x += (targetX - camera.x) * 0.1;
    camera.y += (targetY - camera.y) * 0.1;

    // Constrain camera to world
    camera.x = Math.max(0, Math.min(camera.x, WORLD_SIZE.width - window.innerWidth));
    camera.y = Math.max(0, Math.min(camera.y, WORLD_SIZE.height - window.innerHeight));
  }
}