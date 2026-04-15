
import React from 'react';
import { GameState } from '../game/constants';

interface MenuProps {
  state: GameState;
  onStart: () => void;
}

export const Menu: React.FC<MenuProps> = ({ state, onStart }) => {
  if (state !== GameState.INTRO && state !== GameState.PAUSED && state !== GameState.DEAD && state !== GameState.WON) return null;

  return (
    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 font-mono">
      <div className="text-center space-y-8 animate-in fade-in zoom-in duration-500">
        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-800 tracking-tighter italic">
          VIER
        </h1>
        <p className="text-blue-400/60 text-xl tracking-[0.5em] uppercase">
          Wizard Wars
        </p>

        <div className="space-y-4 pt-12">
          {state === GameState.INTRO && (
            <button 
              onClick={onStart}
              className="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white text-2xl font-bold border-b-4 border-blue-900 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-widest"
            >
              Start Game
            </button>
          )}

          {state === GameState.PAUSED && (
            <div className="space-y-6">
              <h2 className="text-4xl text-white font-bold uppercase">Game Paused</h2>
              <button 
                onClick={onStart}
                className="px-12 py-4 bg-green-600 hover:bg-green-500 text-white text-2xl font-bold border-b-4 border-green-900 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-widest"
              >
                Resume
              </button>
            </div>
          )}

          {state === GameState.DEAD && (
            <div className="space-y-6">
              <h2 className="text-6xl text-red-600 font-black uppercase italic">You Perished</h2>
              <button 
                onClick={onStart}
                className="px-12 py-4 bg-red-600 hover:bg-red-500 text-white text-2xl font-bold border-b-4 border-red-900 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-widest"
              >
                Try Again
              </button>
            </div>
          )}

          {state === GameState.WON && (
            <div className="space-y-6">
              <h2 className="text-6xl text-yellow-400 font-black uppercase italic">Victory!</h2>
              <p className="text-white text-xl">You have mastered the elements.</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-12 py-4 bg-yellow-600 hover:bg-yellow-500 text-white text-2xl font-bold border-b-4 border-yellow-900 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-widest"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        <div className="pt-16 grid grid-cols-2 gap-x-12 gap-y-4 text-left text-white/40 text-sm uppercase">
          <div className="flex justify-between gap-4"><span>Move</span> <span className="text-white">Arrows</span></div>
          <div className="flex justify-between gap-4"><span>Jump</span> <span className="text-white">Space</span></div>
          <div className="flex justify-between gap-4"><span>Shoot</span> <span className="text-white">S Key</span></div>
          <div className="flex justify-between gap-4"><span>Next Element</span> <span className="text-white">D Key</span></div>
          <div className="flex justify-between gap-4"><span>Prev Element</span> <span className="text-white">A Key</span></div>
          <div className="flex justify-between gap-4"><span>Pause</span> <span className="text-white">Enter</span></div>
        </div>
      </div>
    </div>
  );
};
