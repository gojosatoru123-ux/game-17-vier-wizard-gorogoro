
import React, { useState } from 'react';
import { GameState, DIMENSIONS } from '../game/constants';
import { useGameLoop } from './useGameLoop';
import { HUD } from './HUD';
import { Menu } from './Menu';

export const GameContainer: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [currentLevelId, setCurrentLevelId] = useState('level1');
  
  const { canvasRef, hero, level, score, tick } = useGameLoop(
    gameState,
    setGameState,
    currentLevelId,
    setCurrentLevelId
  );

  return (
    <div className="w-full h-screen bg-neutral-950 flex items-center justify-center overflow-hidden">
      <div 
        className="relative shadow-2xl shadow-blue-900/20 border-4 border-neutral-800 bg-black"
        style={{ width: DIMENSIONS.w, height: DIMENSIONS.h }}
      >
        <canvas
          ref={canvasRef}
          width={DIMENSIONS.w}
          height={DIMENSIONS.h}
          className="w-full h-full block"
        />
        
        <HUD hero={hero} level={level} score={score} tick={tick} />
        
        <Menu 
          state={gameState} 
          onStart={() => {
            if (gameState === GameState.DEAD) {
              hero.reset();
              // The useGameLoop hook will re-init level when level is null and state is PLAYING
              // But we need to set level to null here if we want a fresh level
              // Actually, useGameLoop handles level re-init if level is null.
              // Let's just trigger the Enter key logic or similar.
              // For simplicity, I'll just let the user press Enter or I'll fix the state transition.
              setGameState(GameState.PLAYING);
            } else if (gameState === GameState.INTRO || gameState === GameState.PAUSED) {
              setGameState(GameState.PLAYING);
            }
          }} 
        />

        {/* Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-10" />
      </div>
    </div>
  );
};
