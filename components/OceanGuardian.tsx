import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { GameRenderer } from '../game/renderer';

const OceanGuardian: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine>();
  const rendererRef = useRef<GameRenderer>();
  const requestRef = useRef<number>();
  
  // UI State sync (keep minimal to avoid re-renders)
  const [hud, setHud] = useState({ hp: 100, score: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Initialize Engine & Renderer
    engineRef.current = new GameEngine();
    rendererRef.current = new GameRenderer(ctx);

    const engine = engineRef.current;
    const renderer = rendererRef.current;

    // Handle Resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderer.resize(canvas.width, canvas.height);
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    // Input Listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      engine.state.keys[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      engine.state.keys[e.key.toLowerCase()] = false;
    };
    const handleMouseMove = (e: MouseEvent) => {
      // Mouse pos relative to center for calculation, but we store absolute screen coords
      // Actually we need screen coords to map to world coords via camera
      engine.state.mouse = { x: e.clientX, y: e.clientY };
    };
    const handleMouseDown = () => {
      engine.state.isMouseDown = true;
    };
    const handleMouseUp = () => {
      engine.state.isMouseDown = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // Game Loop
    let lastTime = 0;
    let uiSyncTimer = 0;

    const loop = (time: number) => {
      // Delta time calculation if needed, currently using fixed step logic in engine
      // const dt = (time - lastTime) / 1000;
      lastTime = time;

      engine.update();
      renderer.draw(engine);

      // Sync UI occasionally (every 10 frames) to avoid React overhead
      uiSyncTimer++;
      if (uiSyncTimer > 10) {
        setHud({
          hp: engine.state.player.hp,
          score: engine.state.player.score
        });
        uiSyncTimer = 0;
      }

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div className="relative w-full h-full cursor-crosshair">
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* UI Overlay */}
      <div className="absolute top-6 left-6 pointer-events-none select-none">
        <h1 className="text-3xl font-bold text-cyan-400 tracking-wider drop-shadow-lg mb-2">OCEAN GUARDIAN</h1>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4">
             <span className="text-cyan-200 font-mono text-xl w-16">HULL</span>
             <div className="w-48 h-4 bg-gray-900 border border-cyan-700 rounded overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 to-green-500 transition-all duration-300" 
                  style={{ width: `${Math.max(0, hud.hp)}%` }}
                />
             </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-cyan-200 font-mono text-xl w-16">SCORE</span>
            <span className="text-yellow-400 font-mono text-2xl font-bold">{hud.score.toString().padStart(6, '0')}</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 pointer-events-none text-cyan-600/50 text-sm font-mono">
        <p>WASD to Move | Mouse to Aim | Click to Fire</p>
      </div>
    </div>
  );
};

export default OceanGuardian;