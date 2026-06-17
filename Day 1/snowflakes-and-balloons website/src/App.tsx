/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Snowflake, 
  Settings, 
  Trash2,
  ListRestart
} from 'lucide-react';

interface Particle {
  id: string;
  type: 'snowflake' | 'balloon';
  left: number; // percentage (0 - 100)
  size: number; // size in pixels
  duration: number; // travel duration in seconds
  swayDuration: number; // sway period in seconds
  color?: string; // hex color
  rotationStart?: number; // degree
}

export default function App() {
  const [particles, setParticles] = useState<Particle[]>([]);
  
  // Real-time generators active countdowns
  const [snowCountdown, setSnowCountdown] = useState<number>(0);
  const [balloonCountdown, setBalloonCountdown] = useState<number>(0);
  
  // Audio state
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false);

  // Spawning speed preset (defaulting to standard)
  const [densityMode, setDensityMode] = useState<'calm' | 'standard' | 'intense'>('standard');

  // Trigger snowflakes emitter for 5 seconds
  const triggerSnowflakes = () => {
    setSnowCountdown(5.0);
    if (isAudioEnabled) playSoftTick();
  };

  // Trigger balloons emitter for 5 seconds
  const triggerBalloons = () => {
    setBalloonCountdown(5.0);
    if (isAudioEnabled) playSoftTick();
  };

  // Immediate environment cleanup
  const resetSimulation = () => {
    setParticles([]);
    setSnowCountdown(0);
    setBalloonCountdown(0);
    if (isAudioEnabled) playWipeSound();
  };

  const playSoftTick = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // Audio context blocked or unsupported
    }
  };

  const playWipeSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {
      // Audio context blocked or unsupported
    }
  };

  // Snowflakes spawning interval & state control
  useEffect(() => {
    if (snowCountdown === 0) return;

    // Density interval rate calculation
    const rate = densityMode === 'calm' ? 220 : densityMode === 'intense' ? 70 : 120;

    const spawnTimer = setInterval(() => {
      const id = crypto.randomUUID();
      // Medium size snowflake range (18px to 30px)
      const size = Math.floor(Math.random() * 12) + 18; 
      const left = Math.random() * 100;
      // Fluid falling rate (average 4.5 seconds)
      const duration = Math.random() * 1.8 + 3.6; 
      const swayDuration = Math.random() * 1.5 + 2.0; 
      const rotationStart = Math.floor(Math.random() * 360);

      setParticles(prev => [
        ...prev,
        { id, type: 'snowflake', left, size, duration, swayDuration, rotationStart }
      ]);

      // Complete lifecycle garbage collection
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== id));
      }, (duration + 1) * 1000);
    }, rate);

    const countTimer = setInterval(() => {
      setSnowCountdown(prev => {
        if (prev <= 0.1) {
          return 0;
        }
        return parseFloat((prev - 0.1).toFixed(1));
      });
    }, 100);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(countTimer);
    };
  }, [snowCountdown > 0, densityMode]);

  // Balloons spawning interval & state control
  useEffect(() => {
    if (balloonCountdown === 0) return;

    // Soft editorial watercolor palette
    const balloonColors = [
      '#c58d8d', // clay rose
      '#8ca3c5', // steel dusty blue
      '#97c58c', // dynamic olive sage
      '#c5b78c', // golden mustard
      '#af92ab', // elegant lilac
    ];

    const rate = densityMode === 'calm' ? 260 : densityMode === 'intense' ? 90 : 150;

    const spawnTimer = setInterval(() => {
      const id = crypto.randomUUID();
      // Medium size balloon width range (26px to 38px)
      const size = Math.floor(Math.random() * 12) + 26; 
      const left = Math.random() * 88 + 6; // slightly inside bounds to prevent clipping
      // Fluid rising rate (average 5 seconds)
      const duration = Math.random() * 2.0 + 4.0; 
      const swayDuration = Math.random() * 1.2 + 1.8; 
      const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];

      setParticles(prev => [
        ...prev,
        { id, type: 'balloon', left, size, duration, swayDuration, color }
      ]);

      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== id));
      }, (duration + 1) * 1000);
    }, rate);

    const countTimer = setInterval(() => {
      setBalloonCountdown(prev => {
        if (prev <= 0.1) {
          return 0;
        }
        return parseFloat((prev - 0.1).toFixed(1));
      });
    }, 100);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(countTimer);
    };
  }, [balloonCountdown > 0, densityMode]);

  const activeSystem = snowCountdown > 0 && balloonCountdown > 0 
    ? 'HYBRID SYSTEM' 
    : snowCountdown > 0 
      ? 'PRECIPITATION ACTIVE' 
      : balloonCountdown > 0 
        ? 'BUOYANCY ACTIVE' 
        : 'STANDBY';

  return (
    <div className="bg-[#f9f7f4] min-h-screen text-[#2c2c2c] font-serif flex flex-col justify-between overflow-hidden relative select-none">
      
      {/* Decorative vertical lines representing high-fashion architectural guidelines */}
      <div className="absolute left-6 md:left-16 bottom-16 w-px h-32 bg-[#e2e2de] hidden md:block z-10 pointer-events-none" />
      <div className="absolute right-6 md:right-16 top-32 w-px h-32 bg-[#e2e2de] hidden md:block z-10 pointer-events-none" />

      {/* Navigation Header */}
      <nav className="px-6 md:px-16 py-6 md:py-8 flex justify-between items-center border-b border-[#e2e2de] relative z-20 bg-[#f9f7f4]/90 backdrop-blur-md">
        <div className="text-xs tracking-[0.4em] uppercase font-sans font-bold text-[#2c2c2c]">
          Aesthetica Control
        </div>
        <div className="flex items-center gap-6 text-[11px] uppercase tracking-widest text-[#6a6a6a] font-sans">
          <span className="hidden sm:inline opacity-70">Simulation Nodes</span>
          <span className="hidden sm:inline w-1 h-1 rounded-full bg-[#2c2c2c] opacity-30" />
          
          <button
            id="audio-toggle"
            onClick={() => setIsAudioEnabled(!isAudioEnabled)}
            className={`text-[10px] uppercase tracking-[0.25em] font-sans transition-all focus:outline-none ${
              isAudioEnabled 
                ? 'text-[#2c2c2c] font-bold border-b border-[#2c2c2c]' 
                : 'text-[#6a6a6a] opacity-60 hover:opacity-100 hover:text-[#2c2c2c]'
            }`}
            title={isAudioEnabled ? "Silence Stage Ticks" : "Activate Soft Audio Feedback"}
          >
            Haptics: {isAudioEnabled ? 'On' : 'Off'}
          </button>
        </div>
      </nav>

      {/* Interactive Simulation Bounds */}
      <main className="flex-grow flex flex-col items-center justify-center relative px-6 py-12">
        
        {/* Dynamic Interactive Stage bounds holding falling/rising particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <AnimatePresence>
            {particles.map(particle => {
              if (particle.type === 'snowflake') {
                return (
                  <div
                    key={particle.id}
                    className="absolute top-0 animate-snowfall pointer-events-none flex items-center justify-center"
                    style={{
                      left: `${particle.left}%`,
                      width: `${particle.size}px`,
                      height: `${particle.size}px`,
                      '--fall-duration': `${particle.duration}s`,
                      '--sway-duration': `${particle.swayDuration}s`,
                    } as React.CSSProperties}
                  >
                    <div className="animate-sway w-full h-full flex items-center justify-center">
                      <Snowflake 
                        className="text-[#7a8a9a]/75 pointer-events-none filter drop-shadow-[0_2px_4px_rgba(44,44,44,0.06)]" 
                        style={{ 
                          width: '100%', 
                          height: '100%',
                          transform: `rotate(${particle.rotationStart}deg)`
                        }} 
                      />
                    </div>
                  </div>
                );
              } else {
                return (
                  <div
                    key={particle.id}
                    className="absolute bottom-0 animate-balloon-float pointer-events-none"
                    style={{
                      left: `${particle.left}%`,
                      width: `${particle.size}px`,
                      height: `${particle.size * 1.3}px`,
                      '--float-duration': `${particle.duration}s`,
                      '--sway-duration': `${particle.swayDuration}s`,
                      color: particle.color,
                    } as React.CSSProperties}
                  >
                    <div className="animate-sway w-full h-full">
                      <svg viewBox="0 0 30 40" fill="currentColor" className="w-full h-full filter drop-shadow-[0_6px_12px_rgba(44,44,44,0.18)]">
                        {/* Elegant Balloon shape */}
                        <path d="M 15 2 C 24.5 2, 29 12, 29 19.5 C 29 27, 23 32, 15 32 C 7 32, 1 27, 1 19.5 C 1 12, 5.5 2, 15 2 Z" />
                        <polygon points="12,32 18,32 15,34" />
                        
                        {/* Soft classic shine highlight */}
                        <path 
                          d="M 7.5 13 C 7.5 8.5, 10.5 5, 12.5 4" 
                          stroke="rgba(255,255,255,0.45)" 
                          strokeWidth="1.2" 
                          strokeLinecap="round" 
                          fill="none" 
                        />
                        
                        {/* Wavy thin string */}
                        <path 
                          d="M 15 34 Q 13 40, 16 46 T 14 54" 
                          stroke="rgba(44,44,44,0.3)" 
                          strokeWidth="0.8" 
                          fill="none" 
                        />
                      </svg>
                    </div>
                  </div>
                );
              }
            })}
          </AnimatePresence>
        </div>

        {/* Central Display & Trigger Box */}
        <section className="z-10 text-center max-w-2xl w-full">
          <h1 className="text-4xl sm:text-6xl font-serif font-light italic mb-6 leading-tight tracking-tight text-[#2c2c2c]">
            Environmental <br class="hidden sm:inline" /> Manifestation Engine
          </h1>
          
          <p className="max-w-md mx-auto text-xs sm:text-sm leading-relaxed text-[#6a6a6a] mb-12 font-sans tracking-wide">
            Invoke natural and festive phenomena within the digital perimeter. 
            Calculated physics trajectories for five-second intervals.
          </p>

          {/* Action Trigger Buttons - styled highly editorialized */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-14 mb-16">
            
            {/* Precipitation (Snowflakes) Trigger block */}
            <div className="flex flex-col items-center gap-3">
              <button
                id="snowflake-trigger"
                onClick={triggerSnowflakes}
                disabled={snowCountdown > 0}
                className={`group relative px-12 py-5 text-xs uppercase tracking-[0.25em] font-sans border transition-all duration-300 active:scale-[0.98] ${
                  snowCountdown > 0
                    ? 'bg-[#2c2c2c]/10 border-[#e2e2de] text-[#2c2c2c]/40 cursor-not-allowed'
                    : 'bg-[#2c2c2c] text-[#f9f7f4] border-[#2c2c2c] hover:bg-transparent hover:text-[#2c2c2c] cursor-pointer'
                }`}
              >
                {/* Slim countdown visual state indicator within the button */}
                {snowCountdown > 0 && (
                  <motion.div 
                    className="absolute bottom-0 left-0 h-0.5 bg-[#2c2c2c] opacity-80"
                    initial={{ width: '100%' }}
                    animate={{ width: `${(snowCountdown / 5.0) * 100}%` }}
                    transition={{ ease: 'linear', duration: 0.1 }}
                  />
                )}
                <span>
                  {snowCountdown > 0 ? `Snowing (${snowCountdown.toFixed(1)}s)` : 'Snowflakes'}
                </span>
              </button>
              <span className="text-[10px] uppercase tracking-widest text-[#6a6a6a] opacity-60 font-sans">
                Precipitation Mode
              </span>
            </div>

            {/* Buoyancy (Balloons) Trigger block */}
            <div className="flex flex-col items-center gap-3">
              <button
                id="balloon-trigger"
                onClick={triggerBalloons}
                disabled={balloonCountdown > 0}
                className={`group relative px-12 py-5 text-xs uppercase tracking-[0.25em] font-sans border transition-all duration-300 active:scale-[0.98] ${
                  balloonCountdown > 0
                    ? 'bg-[#2c2c2c]/10 border-[#e2e2de] text-[#2c2c2c]/50 cursor-not-allowed'
                    : 'bg-transparent text-[#2c2c2c] border-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-[#f9f7f4] cursor-pointer'
                }`}
              >
                {/* Slim countdown visual state indicator within the button */}
                {balloonCountdown > 0 && (
                  <motion.div 
                    className="absolute bottom-0 left-0 h-0.5 bg-[#2c2c2c] opacity-80"
                    initial={{ width: '100%' }}
                    animate={{ width: `${(balloonCountdown / 5.0) * 100}%` }}
                    transition={{ ease: 'linear', duration: 0.1 }}
                  />
                )}
                <span>
                  {balloonCountdown > 0 ? `Floating (${balloonCountdown.toFixed(1)}s)` : 'Balloons'}
                </span>
              </button>
              <span className="text-[10px] uppercase tracking-widest text-[#6a6a6a] opacity-60 font-sans">
                Buoyancy Mode
              </span>
            </div>

          </div>

          {/* Settings & Configuration Frame */}
          <div className="max-w-md mx-auto border border-[#e2e2de] bg-white/45 backdrop-blur-sm p-6 sm:p-8 rounded-none text-left relative">
            <div className="flex items-center justify-between border-b border-[#e2e2de] pb-4 mb-5">
              <span className="text-xs uppercase tracking-widest font-sans font-bold text-[#2c2c2c] flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-[#2c2c2c]" />
                <span>FLOW PRESSURE COEFFICIENT</span>
              </span>
              <span className="text-[9px] font-mono tracking-wider font-bold text-white bg-[#2c2c2c] px-2 py-0.5 rounded-none uppercase">
                {densityMode} rate
              </span>
            </div>

            {/* Custom Density Selector */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {(['calm', 'standard', 'intense'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setDensityMode(mode)}
                  className={`py-2 px-3 text-[10px] tracking-wider uppercase font-sans border text-center transition-all ${
                    densityMode === mode
                      ? 'bg-[#2c2c2c] border-[#2c2c2c] text-[#f9f7f4]'
                      : 'bg-transparent border-[#e2e2de] text-[#6a6a6a] hover:border-[#2c2c2c] hover:text-[#2c2c2c]'
                  }`}
                >
                  {mode === 'calm' ? 'Calm' : mode === 'standard' ? 'Medium' : 'Intense'}
                </button>
              ))}
            </div>

            {/* Metrics Info Board */}
            <div className="space-y-3 font-sans text-xs tracking-wide">
              <div className="flex justify-between items-center text-[#6a6a6a]">
                <span>Stage Status</span>
                <span className="font-serif italic text-[#2c2c2c] font-semibold">{activeSystem}</span>
              </div>
              <div className="flex justify-between items-center text-[#6a6a6a]">
                <span>Active Render Count</span>
                <span className="font-bold text-[#2c2c2c]">{particles.length} instances</span>
              </div>
            </div>

            {/* Interactive termination bar if stage has active particle streams */}
            {particles.length > 0 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-6 pt-5 border-t border-[#e2e2de]"
              >
                <button
                  id="clear-trigger"
                  onClick={resetSimulation}
                  className="w-full h-10 border border-[#c58d8d] hover:bg-[#c58d8d]/10 text-xs tracking-widest font-sans uppercase text-[#c58d8d] flex items-center justify-center gap-2 transition-all duration-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Abort Precipitation</span>
                </button>
              </motion.div>
            )}
          </div>

        </section>

      </main>

      {/* Editorial Footer */}
      <footer className="px-6 md:px-16 py-8 border-t border-[#e2e2de] flex flex-col md:flex-row justify-between items-center gap-4 relative z-20 bg-[#f9f7f4]/90 backdrop-blur-md">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[#6a6a6a] font-sans">
          Ref. No. 992-01 / Experimental State Stage Simulator
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              particles.length > 0 ? 'bg-[#c58d8d]' : 'bg-[#97c58c]'
            }`} />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              particles.length > 0 ? 'bg-[#c58d8d]' : 'bg-[#97c58c]'
            }`} />
          </div>
          <span className="text-[10px] uppercase tracking-[0.1em] font-sans text-[#2c2c2c] font-semibold">
            {particles.length > 0 ? 'STREAMING ACTIVE' : 'ENGINE COLD'}
          </span>
        </div>
      </footer>

    </div>
  );
}
