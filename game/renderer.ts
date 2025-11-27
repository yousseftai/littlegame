import { GameEngine } from './engine';
import { COLORS, WORLD_SIZE } from './constants';
import { Vector2 } from '../types';

export class GameRenderer {
  ctx: CanvasRenderingContext2D;
  width: number = 0;
  height: number = 0;
  offscreenCanvas: HTMLCanvasElement;
  offscreenCtx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    
    // Create offscreen canvas for background caching (performance optimization)
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCtx = this.offscreenCanvas.getContext('2d')!;
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
    // Keep offscreen canvas reasonable size for pattern generation
    this.offscreenCanvas.width = 512;
    this.offscreenCanvas.height = 512;
    this.preRenderBackground();
  }

  preRenderBackground() {
    const ctx = this.offscreenCtx;
    ctx.fillStyle = COLORS.midWater;
    ctx.fillRect(0, 0, 512, 512);
    
    // Draw some noise/texture
    ctx.fillStyle = COLORS.caustic;
    for(let i=0; i<50; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 40 + 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  draw(engine: GameEngine) {
    const { ctx, width, height } = this;
    const { player, camera } = engine.state;

    // Clear
    ctx.fillStyle = COLORS.deepWater;
    ctx.fillRect(0, 0, width, height);

    // Save context for camera transform
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    this.drawWorld(ctx, camera, width, height);
    this.drawFish(ctx, engine.fish, camera, width, height);
    this.drawSquids(ctx, engine.squids);
    this.drawBullets(ctx, engine.bullets);
    this.drawParticles(ctx, engine.particles);
    this.drawPlayer(ctx, player);

    ctx.restore();

    // Overlay Effects
    this.drawVignette(ctx, width, height);
  }

  drawWorld(ctx: CanvasRenderingContext2D, camera: Vector2, w: number, h: number) {
    // Draw grid or seabed hints
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 2;
    const gridSize = 200;
    
    const startX = Math.floor(camera.x / gridSize) * gridSize;
    const startY = Math.floor(camera.y / gridSize) * gridSize;

    for (let x = startX; x < camera.x + w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, camera.y);
      ctx.lineTo(x, camera.y + h);
      ctx.stroke();
    }
    for (let y = startY; y < camera.y + h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(camera.x, y);
      ctx.lineTo(camera.x + w, y);
      ctx.stroke();
    }

    // World Borders
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, WORLD_SIZE.width, WORLD_SIZE.height);
  }

  drawFish(ctx: CanvasRenderingContext2D, fish: any[], camera: Vector2, w: number, h: number) {
    ctx.fillStyle = '#60a5fa'; // Light blue fish
    fish.forEach(f => {
      // Culling
      if (f.pos.x < camera.x - 50 || f.pos.x > camera.x + w + 50 || 
          f.pos.y < camera.y - 50 || f.pos.y > camera.y + h + 50) return;

      const angle = Math.atan2(f.vel.y, f.vel.x);
      
      ctx.save();
      ctx.translate(f.pos.x, f.pos.y);
      ctx.rotate(angle);
      
      // Simple fish shape
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-4, 4);
      ctx.lineTo(-4, -4);
      ctx.fill();
      
      ctx.restore();
    });
  }

  drawPlayer(ctx: CanvasRenderingContext2D, player: any) {
    ctx.save();
    ctx.translate(player.pos.x, player.pos.y);
    ctx.rotate(player.angle);

    // Dynamic Banking effect based on rotation/turning could go here
    // Visual Banking (pseudo-3D roll)
    
    // Submarine/Diver Body
    ctx.fillStyle = COLORS.player;
    ctx.shadowBlur = 15;
    ctx.shadowColor = COLORS.player;

    ctx.beginPath();
    ctx.moveTo(15, 0); // Nose
    ctx.lineTo(-10, 8); // Rear Left
    ctx.lineTo(-5, 0); // Engine
    ctx.lineTo(-10, -8); // Rear Right
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(5, 0, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  drawSquids(ctx: CanvasRenderingContext2D, squids: any[]) {
    squids.forEach(s => {
      // Color based on state
      if (s.state === 'hit') {
        ctx.fillStyle = COLORS.squidHit;
        ctx.strokeStyle = COLORS.squidHit;
      } else {
        ctx.fillStyle = COLORS.squidIdle;
        ctx.strokeStyle = '#c084fc';
      }

      // Draw Tentacles
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      s.tentacles.forEach((t: any[]) => {
        ctx.beginPath();
        // Start from head radius
        // const startPos = t[0].pos; // Actually base logic in engine handles attachment
        // We just draw the segments
        if (t.length > 0) {
            ctx.moveTo(t[0].pos.x, t[0].pos.y);
            for(let i=1; i<t.length; i++) {
                // Bezier curve for smoothness
                const prev = t[i-1];
                const curr = t[i];
                const xc = (prev.pos.x + curr.pos.x) / 2;
                const yc = (prev.pos.y + curr.pos.y) / 2;
                ctx.quadraticCurveTo(prev.pos.x, prev.pos.y, xc, yc);
            }
            ctx.lineTo(t[t.length-1].pos.x, t[t.length-1].pos.y);
        }
        ctx.stroke();
      });

      // Draw Head
      ctx.save();
      ctx.translate(s.pos.x, s.pos.y);
      ctx.rotate(s.angle);
      
      ctx.beginPath();
      ctx.ellipse(0, 0, s.radius, s.radius * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(8, -6, 4, 0, Math.PI * 2);
      ctx.arc(8, 6, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(10, -6, 2, 0, Math.PI * 2);
      ctx.arc(10, 6, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  drawBullets(ctx: CanvasRenderingContext2D, bullets: any[]) {
    ctx.fillStyle = COLORS.bullet;
    ctx.shadowBlur = 10;
    ctx.shadowColor = COLORS.bullet;
    
    bullets.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.pos.x, b.pos.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.shadowBlur = 0;
  }

  drawParticles(ctx: CanvasRenderingContext2D, particles: any[]) {
    particles.forEach(p => {
      ctx.globalAlpha = p.alpha * (p.life / p.maxLife);
      
      if (p.type === 'bubble') ctx.fillStyle = '#fff';
      else if (p.type === 'blood') ctx.fillStyle = '#ef4444';
      else ctx.fillStyle = '#facc15';

      ctx.beginPath();
      ctx.arc(p.pos.x, p.pos.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const grad = ctx.createRadialGradient(w/2, h/2, h/3, w/2, h/2, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}