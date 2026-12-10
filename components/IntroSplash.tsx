import React, { useEffect, useState } from 'react';
import { TAGLINE } from '../constants';

interface IntroSplashProps {
  onComplete: () => void;
  assetsReady?: boolean;
}

const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete, assetsReady = true }) => {
  const [minDurationDone, setMinDurationDone] = useState(false);
  const [forceExit, setForceExit] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const minTimer = window.setTimeout(() => {
      setMinDurationDone(true);
    }, 2200);

    // Hard failsafe: never allow the loading screen to hang past 3.4s under any circumstance
    const maxTimer = window.setTimeout(() => {
      setForceExit(true);
    }, 3400);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (isExiting) return;
    if ((minDurationDone && assetsReady) || forceExit) {
      setIsExiting(true);
    }
  }, [minDurationDone, assetsReady, forceExit, isExiting]);

  useEffect(() => {
    if (!isExiting) return;
    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 700);

    return () => {
      window.clearTimeout(completeTimer);
    };
  }, [isExiting, onComplete]);

  const handleDismiss = () => {
    if (isExiting) return;
    setIsExiting(true);
  };

  return (
    <div
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-transparent overflow-hidden select-none transform-gpu will-change-transform transition-all duration-700 ease-out ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>
        {`
          @keyframes splashLogoIn {
            0% {
              opacity: 0;
              transform: translate3d(0, 18px, 0) scale(0.93);
            }
            100% {
              opacity: 1;
              transform: translate3d(0, 0, 0) scale(1);
            }
          }
          @keyframes splashLineDraw {
            0% {
              opacity: 0;
              transform: scaleX(0) translateZ(0);
            }
            100% {
              opacity: 1;
              transform: scaleX(1) translateZ(0);
            }
          }
          @keyframes splashTaglineIn {
            0% {
              opacity: 0;
              transform: translate3d(0, 12px, 0) scale(0.96);
            }
            100% {
              opacity: 1;
              transform: translate3d(0, 0, 0) scale(1);
            }
          }
          .splash-logo-in {
            will-change: transform, opacity;
            animation: splashLogoIn 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .splash-line-draw {
            opacity: 0;
            will-change: transform, opacity;
            animation: splashLineDraw 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards;
          }
          .splash-tagline-in {
            opacity: 0;
            will-change: transform, opacity;
            animation: splashTaglineIn 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.6s forwards;
          }
        `}
      </style>

      {/* Ambient Vignette & Subtle Gold Aura (pure radial gradients — zero mobile blur passes) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(212, 175, 55, 0.06) 0%, rgba(6, 95, 70, 0.05) 30%, rgba(2, 44, 34, 0.28) 68%, rgba(2, 44, 34, 0.60) 100%)',
        }}
      />

      {/* Subtle Vertical Accent Lines Matching Layout */}
      <div className="absolute top-0 left-8 md:left-24 w-px h-full bg-emerald-900/20 hidden lg:block pointer-events-none" />
      <div className="absolute top-0 right-8 md:right-24 w-px h-full bg-emerald-900/20 hidden lg:block pointer-events-none" />

      {/* Centered Big Logo + Line + Tagline */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="splash-logo-in text-7xl sm:text-8xl md:text-9xl lg:text-[10.5rem] font-['Comforter_Brush'] font-bold tracking-widest leading-none"
          style={{ textShadow: '0 0 28px rgba(197, 160, 89, 0.22)' }}
        >
          <span className="text-white">ta</span>
          <span className="text-gold-400">Ssk&gt;</span>
        </div>

        {/* Gold Signature Divider Line */}
        <div
          className="splash-line-draw my-8 md:my-10 h-[2.5px] md:h-[3px] w-44 sm:w-60 md:w-80 bg-[linear-gradient(90deg,transparent_0%,rgba(197,160,89,0.9)_20%,#e5c878_50%,rgba(197,160,89,0.9)_80%,transparent_100%)]"
          style={{ boxShadow: '0 0 12px rgba(212, 175, 55, 0.45)' }}
        />

        {/* Tagline with Flanking Lines */}
        <div className="splash-tagline-in flex items-center justify-center gap-4 md:gap-6">
          <div className="h-px w-8 sm:w-14 md:w-20 bg-gradient-to-r from-transparent to-gold-500/80" />
          <span className="uppercase tracking-[0.25em] sm:tracking-[0.34em] md:tracking-[0.4em] text-gold-400 text-xs sm:text-base md:text-lg lg:text-xl font-bold font-cinzel">
            {TAGLINE}
          </span>
          <div className="h-px w-8 sm:w-14 md:w-20 bg-gradient-to-l from-transparent to-gold-500/80" />
        </div>
      </div>
    </div>
  );
};

export default IntroSplash;
