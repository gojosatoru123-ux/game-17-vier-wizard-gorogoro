
import React from 'react';
import { Hero } from '../game/entities/Hero';
import { Level } from '../game/engine/Level';
import { BASIC_COLORS, ELEMENT_NAMES } from '../game/constants';

interface HUDProps {
  hero: Hero;
  level: Level | null;
  score: number;
  tick: number;
}

export const HUD: React.FC<HUDProps> = ({ hero, level, score, tick }) => {
  if (!level) return null;

  const healthPercent = (hero.sprite.hp / hero.maxhp) * 100;
  const currentSkill = hero.skills.current;

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between font-mono">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-black/50 border-2 border-yellow-400 overflow-hidden flex items-center justify-center">
               {/* We could render the face here but for now just a placeholder or icon */}
               <div className="text-yellow-400 text-2xl font-bold">W</div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-yellow-400 text-sm uppercase tracking-widest">Wizard Health</div>
              <div className="w-64 h-4 bg-red-900/50 border border-yellow-400/50 relative">
                <div 
                  className="h-full bg-yellow-400 transition-all duration-300"
                  style={{ width: `${healthPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <div className="text-white text-xl uppercase tracking-[0.2em] drop-shadow-lg">
            - {level.title} -
          </div>
          <div className="text-white/60 text-xs mt-1">
            Enemies: {level.remainingEnemies} / {level.totalEnemies}
          </div>
        </div>

        <div className="text-right">
          <div className="text-white/80 text-sm uppercase">Score</div>
          <div className="text-white text-2xl font-bold tracking-tighter">
            {String(score).padStart(6, '0')}
          </div>
        </div>
      </div>

      {/* Bottom Bar - Elemental Skills */}
      <div className="flex justify-center items-end gap-8 pb-4">
        {ELEMENT_NAMES.map((name, i) => {
          const isLocked = hero.skills.locks[i];
          const isActive = currentSkill === i;
          const charge = hero.skills.charges[i];
          
          if (isLocked) return null;

          return (
            <div 
              key={name}
              className={`flex flex-col items-center transition-all duration-300 ${isActive ? 'scale-125 -translate-y-4' : 'opacity-60 scale-90'}`}
            >
              <div 
                className="w-12 h-12 border-2 flex items-center justify-center mb-1 relative"
                style={{ 
                  borderColor: isActive ? BASIC_COLORS[i] : 'rgba(255,255,255,0.2)',
                  backgroundColor: isActive ? `${BASIC_COLORS[i]}22` : 'transparent'
                }}
              >
                <div className="text-xs font-bold" style={{ color: BASIC_COLORS[i] }}>
                  {name[0]}
                </div>
                {isActive && (
                   <div className="absolute -top-1 -right-1 w-3 h-3 bg-white animate-ping rounded-full" />
                )}
              </div>
              <div className="text-white text-xs font-bold">{charge}</div>
              <div className="text-[10px] uppercase tracking-tighter" style={{ color: BASIC_COLORS[i] }}>
                {name}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
