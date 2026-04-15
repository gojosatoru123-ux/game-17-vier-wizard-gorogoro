
import { useEffect, useRef, useState } from 'react';
import { GameState, DIMENSIONS, VIEWPORT_OFFSET_Y } from '../game/constants';
import { Hero } from '../game/entities/Hero';
import { Level } from '../game/engine/Level';
import { createLevel } from '../game/levels/levelDefinitions';
import { Power } from '../game/entities/Power';
import { Enemy } from '../game/entities/Enemy';
import { Particle } from '../game/entities/Particle';
import { Booster } from '../game/entities/Booster';

import { sounds } from '../game/engine/SoundManager';

export function useGameLoop(
  gameState: GameState,
  setGameState: (s: GameState) => void,
  currentLevelId: string,
  setCurrentLevelId: (id: string) => void
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<Hero>(new Hero());
  const [level, setLevel] = useState<Level | null>(null);
  const [score, setScore] = useState(0);
  const [tick, setTick] = useState(0);
  const powersRef = useRef<Power[]>([]);
  const enemyPowersRef = useRef<Power[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const boostersRef = useRef<Booster[]>([]);
  const viewportRef = useRef({ x: 0, y: -720, oY: VIEWPORT_OFFSET_Y });
  const keysRef = useRef<Record<string, boolean>>({});
  const loopRef = useRef(0);
  const currentEnemyRef = useRef<Enemy | null>(null);
  const shakeRef = useRef(0);
  const flashRef = useRef(0);

  // Initialize Level
  useEffect(() => {
    if (gameState === GameState.PLAYING && !level) {
      setLevel(createLevel(currentLevelId, heroRef.current));
    }
  }, [gameState, currentLevelId, level]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Enter') {
        if (gameState === GameState.INTRO) setGameState(GameState.PLAYING);
        else if (gameState === GameState.PLAYING) setGameState(GameState.PAUSED);
        else if (gameState === GameState.PAUSED) setGameState(GameState.PLAYING);
        else if (gameState === GameState.DEAD) {
          heroRef.current.reset();
          setLevel(createLevel(currentLevelId, heroRef.current));
          setGameState(GameState.PLAYING);
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, currentLevelId, setGameState]);

  useEffect(() => {
    if (gameState !== GameState.PLAYING) return;

    let animationFrameId: number;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const update = () => {
      if (gameState !== GameState.PLAYING) return;
      
      const hero = heroRef.current;
      if (!level) {
        animationFrameId = requestAnimationFrame(update);
        return;
      }

      loopRef.current++;
      const loop = loopRef.current;
      setTick(loop);

      // Hero Input
      if (keysRef.current['ArrowLeft']) hero.sprite.left();
      else if (keysRef.current['ArrowRight']) hero.sprite.right();
      else {
        hero.sprite.vx *= 0.8;
        if (Math.abs(hero.sprite.vx) < 0.1) hero.sprite.stopX();
      }

      if (keysRef.current['Space']) {
        if (hero.sprite.landed || hero.sprite.canDoubleJump) {
          hero.sprite.jump();
          sounds.playJump();
        }
        keysRef.current['Space'] = false; // Prevent auto-jump
      }
      if (keysRef.current['KeyS']) {
        if (hero.power(powersRef.current)) {
          sounds.playShoot();
        }
      }
      if (keysRef.current['KeyD']) {
        hero.next();
        keysRef.current['KeyD'] = false;
      }
      if (keysRef.current['KeyA']) {
        hero.prev();
        keysRef.current['KeyA'] = false;
      }
      hero.up = keysRef.current['ArrowUp'] ? 1 : 0;
      hero.down = keysRef.current['ArrowDown'] ? 1 : 0;

      // Physics
      if (hero.sprite.gravityEnabled) {
        hero.sprite.vy += 0.8;
        if (hero.sprite.vy > 15) hero.sprite.vy = 15;
      }
      
      hero.update();
      hero.sprite.x += hero.sprite.vx;

      if (hero.sprite.x < 0) hero.sprite.x = 0;
      
      // Check collision AFTER moving X but BEFORE moving Y
      level.collides(hero.sprite);
      
      hero.sprite.y += hero.sprite.vy;

      // Level Logic
      level.onPlayerX(hero.sprite.x);
      // Spawn enemies from level vector
      if (level.enemiesVector.length > 0) {
        const nextEnemy = level.enemiesVector[0];
        if (hero.sprite.x + DIMENSIONS.w - 300 > nextEnemy.sprite.x) {
          nextEnemy.sprite.y = viewportRef.current.y;
          enemiesRef.current.push(nextEnemy);
          level.enemiesVector.shift();
        }
      }

      // Projectiles
      powersRef.current.forEach((p, i) => {
        p.update(level.w);
        if (loop % 4 === 0) p.animate();
        enemiesRef.current.forEach(e => {
          if (p.checkCollision(e.sprite.bounds())) {
            e.hit(p.type, p.damage, p.sprite.direction, particlesRef.current, boostersRef.current);
            p.onHit(particlesRef.current);
            currentEnemyRef.current = e;
            sounds.playHit();
            shakeRef.current = 5;
          }
        });
      });
      powersRef.current = powersRef.current.filter(p => !p.outside && !p.del);

      // Enemy Projectiles
      enemyPowersRef.current.forEach(p => {
        p.update(level.w);
        if (loop % 4 === 0) p.animate();
        if (p.checkCollision(hero.sprite.bounds())) {
          hero.hit(p.type, p.damage, p.sprite.direction, particlesRef.current);
          p.onHit(particlesRef.current);
          sounds.playHit();
          shakeRef.current = 10;
        }
      });
      enemyPowersRef.current = enemyPowersRef.current.filter(p => !p.outside && !p.del);

      // Enemies
      enemiesRef.current.forEach(e => {
        if (e.sprite.gravityEnabled) {
          e.sprite.vy += 0.8;
          if (e.sprite.vy > 15) e.sprite.vy = 15;
        }
        level.collides(e.sprite);
        e.update(hero.sprite.x, hero.sprite.y, hero.sprite.direction, enemyPowersRef.current, level.maxH);
        e.sprite.x += e.sprite.vx;
        e.sprite.y += e.sprite.vy;
        if (loop % 2 === 0) e.sprite.animate();
      });
      const deadEnemies = enemiesRef.current.filter(e => e.del);
      if (deadEnemies.length > 0) {
        level.remainingEnemies += deadEnemies.length;
        setScore(prev => prev + deadEnemies.length * 100);
        sounds.playEnemyDie();
        if (level.remainingEnemies >= level.totalEnemies) {
          // Level Won!
          const nextLevelId = level.nextl || 'ends';
          hero.sprite.vx = 0;
          hero.sprite.vy = 0;
          hero.sprite.gravityEnabled = false;
          sounds.playWin();
          flashRef.current = 1;
          
          setTimeout(() => {
            if (nextLevelId === 'ends') {
              setGameState(GameState.WON);
            } else {
              hero.reset();
              setCurrentLevelId(nextLevelId);
              setLevel(null); // Trigger re-init
              viewportRef.current = { x: 0, y: -720, oY: VIEWPORT_OFFSET_Y };
              enemiesRef.current = [];
              powersRef.current = [];
              enemyPowersRef.current = [];
              boostersRef.current = [];
            }
          }, 2000);
        }
      }
      enemiesRef.current = enemiesRef.current.filter(e => !e.del);

      // Boosters
      boostersRef.current.forEach(b => {
        b.update(loop);
        level.collides(b.sprite);
        b.sprite.y += b.sprite.vy;
        if (b.checkCollision(hero.sprite.bounds())) {
          hero.charge(b.type, b.quantity);
          b.onCollect(particlesRef.current);
          sounds.playPowerUp();
        }
      });
      boostersRef.current = boostersRef.current.filter(b => !b.del);

      // Particles
      particlesRef.current = particlesRef.current.filter(p => !p.update());

      // Viewport
      // Smoothly follow the player horizontally
      const targetX = -hero.sprite.x + DIMENSIONS.w / 2;
      viewportRef.current.x += (targetX - viewportRef.current.x) * 0.15;
      // Clamp viewport X to level bounds
      viewportRef.current.x = Math.min(0, Math.max(viewportRef.current.x, -level.w + DIMENSIONS.w));

      // Smoothly follow the player vertically
      const targetY = hero.sprite.y - DIMENSIONS.h / 2;
      viewportRef.current.y += (targetY - viewportRef.current.y) * 0.1; // Slightly faster Y follow

      if (hero.del || hero.sprite.y > level.maxH + 600) {
        setGameState(GameState.DEAD);
        setLevel(null);
      }

      // Render
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, DIMENSIONS.w, DIMENSIONS.h);
      
      // Screen Shake
      if (shakeRef.current > 0) {
        const sx = (Math.random() - 0.5) * shakeRef.current;
        const sy = (Math.random() - 0.5) * shakeRef.current;
        ctx.translate(sx, sy);
        shakeRef.current *= 0.9;
        if (shakeRef.current < 0.1) shakeRef.current = 0;
      }

      ctx.translate(viewportRef.current.x, -viewportRef.current.y);

      level.draw(ctx, -viewportRef.current.x, viewportRef.current.y);
      
      boostersRef.current.forEach(b => b.sprite.draw(ctx));
      enemiesRef.current.forEach(e => e.sprite.draw(ctx));
      powersRef.current.forEach(p => p.sprite.draw(ctx));
      enemyPowersRef.current.forEach(p => p.sprite.draw(ctx));
      particlesRef.current.forEach(p => p.draw(ctx));
      
      if (!hero.del) {
        hero.sprite.draw(ctx);
        if (loop % 2 === 0) hero.sprite.animate();
      }

      // Win Flash
      if (flashRef.current > 0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = `rgba(255, 255, 255, ${flashRef.current})`;
        ctx.fillRect(0, 0, DIMENSIONS.w, DIMENSIONS.h);
        flashRef.current -= 0.02;
      }

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, level, setGameState, currentLevelId]);

  return { canvasRef, hero: heroRef.current, level, currentEnemy: currentEnemyRef.current, score, tick };
}
