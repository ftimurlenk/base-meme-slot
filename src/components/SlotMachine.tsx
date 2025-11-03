import React, { useRef, useEffect, useState } from 'react';
import baseIcon from '../assets/BASE.svg';
import brettIcon from '../assets/BRETT.svg';
import degenIcon from '../assets/DEGEN.svg';
import toshiIcon from '../assets/TOSHI.svg';
import mochiIcon from '../assets/MOCHI.svg';

export interface Symbol {
  id: string;
  label: string;
  icon: string;
  color: string;
  payout: number;
}

export const SYMBOLS: Symbol[] = [
  { id: 'base', label: 'BASE', icon: baseIcon, color: '#0052FF', payout: 1 },
  { id: 'brett', label: 'BRETT', icon: brettIcon, color: '#4CAF50', payout: 1 },
  { id: 'degen', label: 'DEGEN', icon: degenIcon, color: '#8B00FF', payout: 1 },
  { id: 'toshi', label: 'TOSHI', icon: toshiIcon, color: '#FF6B6B', payout: 1 },
  { id: 'mochi', label: 'MOCHI', icon: mochiIcon, color: '#FFC107', payout: 1 }
];

interface SlotMachineProps {
  isSpinning: boolean;
  onSpinEnd: (result: Symbol[][]) => void;
  lastWin: boolean;
}

const REEL_HEIGHT = 70; // Height of each symbol cell
const VISIBLE_ROWS = 3;
const SPIN_DURATION = 2000; // ms
const REEL_DELAYS = [0, 200, 400]; // Staggered stop times for reels

export const SlotMachine: React.FC<SlotMachineProps> = ({ isSpinning, onSpinEnd, lastWin }) => {
  const reelRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const [reelSymbols, setReelSymbols] = useState<Symbol[][]>([[], [], []]);
  const animationFrameIds = useRef<number[]>([]);
  const spinStartTime = useRef<number>(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate random symbols for a reel (extended for smooth scrolling)
  const generateReelSymbols = (): Symbol[] => {
    const symbols: Symbol[] = [];
    // Generate enough symbols for smooth spinning (20+ symbols)
    for (let i = 0; i < 25; i++) {
      symbols.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
    }
    return symbols;
  };

  // Initialize reels with random symbols
  useEffect(() => {
    const initialReels = [
      generateReelSymbols(),
      generateReelSymbols(),
      generateReelSymbols()
    ];
    setReelSymbols(initialReels);
    
    // Set initial positions
    reelRefs.current.forEach((reel) => {
      if (reel) {
        reel.style.transform = `translate3d(0, 0, 0)`;
      }
    });
  }, []);

  // Handle spinning animation
  useEffect(() => {
    if (!isSpinning) return;

    // Generate new symbols for this spin
    const newReels = [
      generateReelSymbols(),
      generateReelSymbols(),
      generateReelSymbols()
    ];
    setReelSymbols(newReels);

    spinStartTime.current = performance.now();

    // Animate each reel
    reelRefs.current.forEach((reel, index) => {
      if (!reel) return;

      let lastPosition = 0;
      let velocity = 40; // pixels per frame
      let stopped = false;

      const animate = () => {
        if (stopped) return;

        const elapsed = performance.now() - spinStartTime.current;
        const stopTime = SPIN_DURATION + REEL_DELAYS[index];

        if (elapsed < stopTime) {
          // Spinning phase
          lastPosition += velocity;
          
          // Loop back when reaching the end
          const maxPosition = (newReels[index].length - VISIBLE_ROWS) * REEL_HEIGHT;
          if (lastPosition > maxPosition) {
            lastPosition = lastPosition % maxPosition;
          }

          reel.style.transform = `translate3d(0, -${lastPosition}px, 0)`;
          
          // Slow down near the end
          if (elapsed > stopTime - 300) {
            velocity *= 0.95;
          }

          animationFrameIds.current[index] = requestAnimationFrame(animate);
        } else {
          // Stop at a specific position (middle row alignment)
          stopped = true;
          const finalPosition = Math.round(lastPosition / REEL_HEIGHT) * REEL_HEIGHT;
          reel.style.transform = `translate3d(0, -${finalPosition}px, 0)`;
          reel.style.transition = 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)';
          
          setTimeout(() => {
            reel.style.transition = '';
          }, 200);

          // Check if all reels have stopped
          if (index === 2) {
            setTimeout(() => {
              // Get the middle row result
              const result: Symbol[][] = newReels.map((reel, reelIndex) => {
                const offset = Math.round(parseFloat(reelRefs.current[reelIndex]?.style.transform.match(/-?[\d.]+/)?.[0] || '0') / REEL_HEIGHT);
                return [
                  reel[offset] || reel[0],
                  reel[offset + 1] || reel[1],
                  reel[offset + 2] || reel[2]
                ];
              });
              onSpinEnd(result);
            }, 100);
          }
        }
      };

      animationFrameIds.current[index] = requestAnimationFrame(animate);
    });

    return () => {
      animationFrameIds.current.forEach(id => cancelAnimationFrame(id));
    };
  }, [isSpinning, onSpinEnd]);

  // Confetti animation
  useEffect(() => {
    if (!showConfetti || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size with DPR support
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.scale(dpr, dpr);

    // Particle system
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      rotation: number;
      rotationSpeed: number;
    }> = [];

    // Create particles (density-aware)
    const particleCount = Math.min(150, Math.floor(window.innerWidth / 10));
    const colors = ['#0052FF', '#4CAF50', '#8B00FF', '#FF6B6B', '#FFC107'];
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -10,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 3 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 4 + 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2
      });
    }

    const startTime = performance.now();
    const duration = 1600; // 1.6 seconds

    const animateConfetti = () => {
      const elapsed = performance.now() - startTime;
      const progress = elapsed / duration;

      if (progress >= 1) {
        setShowConfetti(false);
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1; // gravity
        p.rotation += p.rotationSpeed;

        const opacity = 1 - progress;
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = opacity;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      requestAnimationFrame(animateConfetti);
    };

    requestAnimationFrame(animateConfetti);
  }, [showConfetti]);

  // Trigger confetti on win
  useEffect(() => {
    if (lastWin) {
      setShowConfetti(true);
    }
  }, [lastWin]);

  return (
    <div className="slot-machine-container">
      {showConfetti && (
        <canvas
          ref={canvasRef}
          className="confetti-canvas"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            pointerEvents: 'none',
            zIndex: 1000
          }}
        />
      )}
      
      <div className={`slot-machine ${lastWin ? 'win-pulse' : ''}`}>
        {[0, 1, 2].map(reelIndex => (
          <div key={reelIndex} className="reel-container">
            <div className="reel-window">
              <div className="hotzone-overlay" />
              <div
                ref={el => reelRefs.current[reelIndex] = el}
                className="reel-strip"
              >
                {reelSymbols[reelIndex].map((symbol, index) => (
                  <div key={index} className="symbol-cell">
                    <img src={symbol.icon} alt={symbol.label} className="symbol-icon" />
                    <div className="symbol-label" style={{ color: symbol.color }}>
                      {symbol.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
