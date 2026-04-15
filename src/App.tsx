/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { GameContainer } from './components/GameContainer';

export default function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmall = window.innerWidth < 1024;
      setIsMobile(isTouch || isSmall);
    };
    
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  if (isMobile) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-8 text-center font-mono">
        <div className="max-w-md space-y-6">
          <div className="text-yellow-400 text-6xl animate-pulse">⚠️</div>
          <h1 className="text-white text-2xl font-bold uppercase tracking-widest">Desktop Only</h1>
          <p className="text-neutral-400 leading-relaxed">
            This magical journey requires a keyboard and a larger screen to experience the full elemental power.
          </p>
          <div className="pt-4 text-neutral-600 text-xs">
            Please open this link on your computer to play.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <GameContainer />
    </div>
  );
}
