import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, Player, Projectile, Enemy, Particle } from '../types';
import * as Constants from '../constants';
import { PumpkinIcon, HunterIcon } from './Icons';

// Helper to generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

export const GameCanvas: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [scale, setScale] = useState(1);

  // Refs
  const requestRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Entities Refs (Mutable state for performance)
  const playerRef = useRef<Player>({
    id: 'player',
    x: Constants.GAME_WIDTH / 2 - Constants.PLAYER_WIDTH / 2,
    y: Constants.GAME_HEIGHT - Constants.PLAYER_HEIGHT - 10,
    width: Constants.PLAYER_WIDTH,
    height: Constants.PLAYER_HEIGHT,
    speed: Constants.PLAYER_SPEED
  });
  
  const projectilesRef = useRef<Projectile[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  
  // Input State
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // --- Responsive Scaling with ResizeObserver ---
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      
      const { clientWidth, clientHeight } = containerRef.current;
      
      // Calculate scale to fit nicely within the container
      const scaleX = clientWidth / Constants.GAME_WIDTH;
      const scaleY = clientHeight / Constants.GAME_HEIGHT;
      
      // Use the smaller scale to ensure it fits completely
      setScale(Math.min(scaleX, scaleY) * 0.95); // 0.95 adds a tiny breathing room
    };

    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  // --- Initialization ---

  const initGame = useCallback(() => {
    setScore(0);
    projectilesRef.current = [];
    particlesRef.current = [];
    
    // Create Grid of Enemies
    const newEnemies: Enemy[] = [];
    const totalEnemiesWidth = (Constants.ENEMY_COLS - 1) * Constants.ENEMY_SPACING + Constants.ENEMY_WIDTH;
    const startX = (Constants.GAME_WIDTH - totalEnemiesWidth) / 2;
    
    for (let row = 0; row < Constants.ENEMY_ROWS; row++) {
      for (let col = 0; col < Constants.ENEMY_COLS; col++) {
        newEnemies.push({
          id: generateId(),
          x: startX + col * Constants.ENEMY_SPACING,
          y: 60 + row * Constants.ENEMY_SPACING, // Started lower to account for bigger sprites
          initialX: startX + col * Constants.ENEMY_SPACING,
          initialY: 60 + row * Constants.ENEMY_SPACING,
          width: Constants.ENEMY_WIDTH,
          height: Constants.ENEMY_HEIGHT,
          offset: col * 0.5 + row, // Phase offset for dancing
          type: row === 0 ? 'angry' : 'basic'
        });
      }
    }
    enemiesRef.current = newEnemies;
    setGameState(GameState.PLAYING);
  }, []);

  // --- Game Loop Logic ---

  const update = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // 1. Move Player
    if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
      playerRef.current.x = Math.max(0, playerRef.current.x - playerRef.current.speed);
    }
    if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
      playerRef.current.x = Math.min(Constants.GAME_WIDTH - playerRef.current.width, playerRef.current.x + playerRef.current.speed);
    }

    // 2. Move Projectiles
    projectilesRef.current.forEach(p => {
      p.y -= Constants.PROJECTILE_SPEED;
      if (p.y < -50) p.active = false;
    });
    projectilesRef.current = projectilesRef.current.filter(p => p.active);

    // 3. Move Enemies (Dance + March)
    // Global horizontal movement
    const globalXOffset = Math.sin(time * 0.001) * 50; 
    
    enemiesRef.current.forEach(enemy => {
      // Horizontal Sway
      enemy.x = enemy.initialX + globalXOffset;
      // Vertical Bob (Dance)
      enemy.y = enemy.initialY + Math.sin(time * Constants.ENEMY_DANCE_SPEED + enemy.offset) * Constants.ENEMY_DANCE_AMPLITUDE;
      
      // Check Game Over (Enemy hit bottom)
      if (enemy.y + enemy.height > playerRef.current.y) {
        setGameState(GameState.GAME_OVER);
      }
    });

    // 4. Collision Detection
    projectilesRef.current.forEach(proj => {
      if (!proj.active) return;
      
      // Check against enemies
      for (let i = 0; i < enemiesRef.current.length; i++) {
        const enemy = enemiesRef.current[i];
        
        if (
          proj.x < enemy.x + enemy.width &&
          proj.x + proj.width > enemy.x &&
          proj.y < enemy.y + enemy.height &&
          proj.y + proj.height > enemy.y
        ) {
          // Hit!
          proj.active = false; // Destroy bullet
          
          // Create Particles
          for(let k=0; k<8; k++) {
            particlesRef.current.push({
              id: generateId(),
              x: enemy.x + enemy.width/2,
              y: enemy.y + enemy.height/2,
              width: 5,
              height: 5,
              vx: (Math.random() - 0.5) * 12,
              vy: (Math.random() - 0.5) * 12,
              life: 1.0,
              color: '#f97316' // Orange
            });
          }

          // Remove Enemy
          enemiesRef.current.splice(i, 1);
          setScore(prev => prev + 100);
          break; // Projectile can only hit one enemy
        }
      }
    });

    // 5. Update Particles
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      p.vy += 0.5; // Gravity
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    // 6. Check Win
    if (enemiesRef.current.length === 0) {
      setGameState(GameState.VICTORY);
    }
  }, [gameState]);

  const loop = useCallback((time: number) => {
    requestRef.current = requestAnimationFrame(loop);
    update(time);
    setTick(prev => prev + 1); 
  }, [update]);
  
  const [, setTick] = useState(0); // Dummy state to force re-render

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  // --- Input Handling ---

  const handleShoot = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;
    
    projectilesRef.current.push({
      id: generateId(),
      x: playerRef.current.x + playerRef.current.width / 2 - Constants.PROJECTILE_WIDTH / 2,
      y: playerRef.current.y,
      width: Constants.PROJECTILE_WIDTH,
      height: Constants.PROJECTILE_HEIGHT,
      active: true
    });
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = true;
      if (e.code === 'Space') {
        handleShoot();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleShoot]);

  // Touch Handlers for Virtual Controls
  const handleTouchStart = (key: string) => {
    if (key === 'Space') {
      handleShoot();
    } else {
      keysPressed.current[key] = true;
    }
  };

  const handleTouchEnd = (key: string) => {
    if (key !== 'Space') {
      keysPressed.current[key] = false;
    }
  };

  // High score handling
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);


  // --- Render Helpers ---

  return (
    // Use 100dvh (Dynamic Viewport Height) to properly fit mobile screens with browser bars
    <div className="flex flex-col h-[100dvh] w-full bg-slate-900 overflow-hidden touch-none select-none">
      
      {/* 1. HUD Area (Fixed Height) */}
      <div className="h-16 w-full flex justify-between items-center px-6 bg-slate-800 border-b-2 border-slate-700 shadow-md z-10 shrink-0">
        <div className="text-xl md:text-2xl font-bold text-orange-400 font-creepy tracking-wider drop-shadow-sm">
          PUNTOS: <span className="text-white font-mono">{score.toString().padStart(5, '0')}</span>
        </div>
        <div className="text-sm md:text-lg text-slate-400">
          RECORD: <span className="font-mono text-white">{highScore.toString().padStart(5, '0')}</span>
        </div>
      </div>

      {/* 2. Game Area (Flex Grow - takes remaining space) */}
      <div ref={containerRef} className="flex-1 w-full relative flex items-center justify-center bg-black/50 overflow-hidden">
        
        {/* The Scaled Game Canvas */}
        <div 
          className="relative bg-black overflow-hidden shadow-2xl border-2 border-slate-700 origin-center"
          style={{ 
            width: Constants.GAME_WIDTH, 
            height: Constants.GAME_HEIGHT,
            transform: `scale(${scale})`,
            // Hardware acceleration hints
            willChange: 'transform',
          }}
        >
          {/* Background Gradients/Effects */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-slate-900 via-black to-black opacity-80 pointer-events-none"></div>
          <div className="absolute inset-0 opacity-20" style={{ 
              backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)',
              backgroundSize: '20px 20px' 
          }}></div>

          {/* Entities */}
          {gameState === GameState.PLAYING && (
            <>
              {/* Player */}
              <div 
                className="absolute drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                style={{
                  left: playerRef.current.x,
                  top: playerRef.current.y,
                  width: playerRef.current.width,
                  height: playerRef.current.height,
                  transition: 'none'
                }}
              >
                <HunterIcon className="w-full h-full" />
              </div>

              {/* Projectiles */}
              {projectilesRef.current.map(p => (
                <div 
                  key={p.id}
                  className="absolute bg-yellow-400 rounded-full shadow-[0_0_8px_#facc15]"
                  style={{
                    left: p.x,
                    top: p.y,
                    width: p.width,
                    height: p.height
                  }}
                />
              ))}

              {/* Enemies */}
              {enemiesRef.current.map(e => (
                <div 
                  key={e.id}
                  className="absolute text-orange-500 drop-shadow-[0_0_5px_rgba(249,115,22,0.4)]"
                  style={{
                    left: e.x,
                    top: e.y,
                    width: e.width,
                    height: e.height
                  }}
                >
                  <PumpkinIcon className={`w-full h-full ${e.type === 'angry' ? 'text-red-500' : ''}`} />
                </div>
              ))}

              {/* Particles */}
              {particlesRef.current.map(p => (
                <div
                  key={p.id}
                  className="absolute rounded-sm"
                  style={{
                    left: p.x,
                    top: p.y,
                    width: p.width,
                    height: p.height,
                    backgroundColor: p.color,
                    opacity: p.life
                  }}
                />
              ))}
            </>
          )}

          {/* Start Screen */}
          {gameState === GameState.START && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 backdrop-blur-sm">
              <h1 className="text-7xl md:text-8xl font-creepy text-orange-500 mb-6 drop-shadow-[0_0_15px_rgba(249,115,22,0.8)] animate-pulse text-center px-4">
                CAZADOR<br/>DE CALABAZAS
              </h1>
              <div className="text-center space-y-6 max-w-lg px-6">
                <p className="text-gray-300 text-xl leading-relaxed">
                  Evita que las calabazas toquen el suelo.
                </p>
                <button 
                  onClick={initGame}
                  className="px-10 py-5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-2xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(234,88,12,0.5)] border-2 border-orange-400"
                >
                  JUGAR AHORA
                </button>
              </div>
            </div>
          )}

          {/* Game Over Screen */}
          {(gameState === GameState.GAME_OVER || gameState === GameState.VICTORY) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 backdrop-blur-md">
               <h2 className={`text-6xl md:text-7xl font-creepy mb-6 text-center px-2 ${gameState === GameState.VICTORY ? 'text-green-500' : 'text-red-600'}`}>
                {gameState === GameState.VICTORY ? '¡VICTORIA!' : '¡FIN DEL JUEGO!'}
              </h2>
              <div className="bg-slate-800/80 p-8 rounded-2xl border border-slate-600 mb-8 text-center">
                <p className="text-slate-400 text-lg mb-2">Puntuación Final</p>
                <p className="text-5xl text-white font-bold font-mono text-orange-400">{score}</p>
              </div>
              <button 
                onClick={initGame}
                className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xl transition-all hover:scale-105 shadow-lg border-2 border-blue-400"
              >
                JUGAR DE NUEVO
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Controls Area (Fixed Height) */}
      <div className="h-32 md:h-0 md:hidden w-full bg-slate-900 border-t border-slate-800 flex justify-between items-center px-8 shrink-0 pb-safe">
          {/* Left / Right */}
          <div className="flex gap-6">
            <button
              className="w-20 h-20 bg-slate-700 rounded-full border-4 border-slate-600 active:bg-slate-600 active:border-slate-500 active:scale-95 flex items-center justify-center shadow-lg"
              onMouseDown={() => handleTouchStart('ArrowLeft')}
              onMouseUp={() => handleTouchEnd('ArrowLeft')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowLeft'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowLeft'); }}
            >
              <span className="text-4xl text-slate-300">←</span>
            </button>
            <button
              className="w-20 h-20 bg-slate-700 rounded-full border-4 border-slate-600 active:bg-slate-600 active:border-slate-500 active:scale-95 flex items-center justify-center shadow-lg"
              onMouseDown={() => handleTouchStart('ArrowRight')}
              onMouseUp={() => handleTouchEnd('ArrowRight')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowRight'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowRight'); }}
            >
               <span className="text-4xl text-slate-300">→</span>
            </button>
          </div>

          {/* Shoot */}
          <button
            className="w-24 h-24 bg-red-600/90 rounded-full border-[6px] border-red-800 active:bg-red-600 active:scale-95 flex items-center justify-center shadow-[0_4px_14px_rgba(220,38,38,0.5)]"
            onMouseDown={() => handleTouchStart('Space')}
            onMouseUp={() => handleTouchEnd('Space')}
            onTouchStart={(e) => { e.preventDefault(); handleTouchStart('Space'); }}
            onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('Space'); }}
          >
             {/* Target Icon */}
             <svg viewBox="0 0 24 24" fill="white" className="w-12 h-12">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
              <circle cx="12" cy="12" r="5"/>
            </svg>
          </button>
      </div>
      
      {/* Desktop Footer Instructions */}
      <div className="hidden md:flex h-12 w-full items-center justify-center bg-slate-950 text-slate-500 text-sm border-t border-slate-900">
        Teclado: Flechas para mover • Espacio para disparar
      </div>
    </div>
  );
};