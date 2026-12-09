import React, { useEffect, useState } from 'react';
import { TAGLINE } from '../constants';

interface IntroSplashProps {
  onComplete: () => void;
  assetsReady?: boolean;
}

const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete, assetsReady = true }) => {
  const [minDurationDone, setMinDurationDone] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const minTimer = window.setTimeout(() => {
      setMinDurationDone(true);
    }, 2300);

    return () => {
      window.clearTimeout(minTimer);
    };
  }, []);

  useEffect(() => {
    if (!minDurationDone || !assetsReady || isExiting) return;
    setIsExiting(true);
  }, [minDurationDone, assetsReady, isExiting]);

  useEffect(() => {
    if (!isExiting) return;
    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 750);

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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-transparent overflow-hidden select-none transition-all duration-700 ease-out ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>
        {`
          @keyframes splashLogoIn {
            0% {
              opacity: 0;
              transform: translateY(20px) scale(0.92);
              filter: blur(8px);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
              filter: blur(0);
            }
          }
          @keyframes splashLineDraw {
            0% {
              opacity: 0;
              transform: scaleX(0);
            }
            100% {
              opacity: 1;
              transform: scaleX(1);
            }
          }
          @keyframes splashTaglineIn {
            0% {
              opacity: 0;
              transform: translateY(14px);
              letter-spacing: 0.55em;
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .splash-logo-in {
            animation: splashLogoIn 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .splash-line-draw {
            opacity: 0;
            animation: splashLineDraw 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards;
          }
          .splash-tagline-in {
            opacity: 0;
            animation: splashTaglineIn 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.65s forwards;
          }
        `}
      </style>

      {/* Ambient Vignette Blending With Global Ink Fluid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(6, 95, 70, 0.06) 0%, rgba(2, 44, 34, 0.28) 65%, rgba(2, 44, 34, 0.62) 100%)',
        }}
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[680px] max-h-[680px] rounded-full bg-gold-500/[0.05] blur-3xl pointer-events-none" />

      {/* Subtle Vertical Accent Lines Matching Layout */}
      <div className="absolute top-0 left-8 md:left-24 w-px h-full bg-emerald-900/20 hidden lg:block pointer-events-none" />
      <div className="absolute top-0 right-8 md:right-24 w-px h-full bg-emerald-900/20 hidden lg:block pointer-events-none" />

      {/* Centered Big Logo + Line + Tagline */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="splash-logo-in text-7xl sm:text-8xl md:text-9xl lg:text-[10.5rem] font-['Comforter_Brush'] font-bold tracking-widest leading-none drop-shadow-[0_0_35px_rgba(197,160,89,0.2)]"
        >
          <span className="text-white">ta</span>
          <span className="text-gold-400">Ssk&gt;</span>
        </div>

        {/* Gold Signature Divider Line */}
        <div className="splash-line-draw my-8 md:my-10 h-[2.5px] md:h-[3px] w-44 sm:w-60 md:w-80 bg-[linear-gradient(90deg,transparent_0%,rgba(197,160,89,0.9)_20%,#e5c878_50%,rgba(197,160,89,0.9)_80%,transparent_100%)] drop-shadow-[0_0_10px_rgba(212,175,55,0.55)]" />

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
