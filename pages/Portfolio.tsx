import React from 'react';
import { PORTFOLIO } from '../constants';
import PortfolioCarousel from '../components/PortfolioCarousel';

const Portfolio: React.FC = () => {
  return (
    <div className="text-white min-h-screen pt-20">
      <div className="py-24 text-center">
        <div className="animate-reveal flex items-center justify-center gap-6 mb-8">
          <div className="h-px w-12 bg-gradient-to-r from-gold-500 to-transparent"></div>
          <span className="uppercase tracking-[0.3em] md:tracking-[0.38em] text-gold-400 text-xs md:text-sm font-bold font-cinzel">The Art of Sai Surakshith Keshava</span>
          <div className="h-px w-12 bg-gradient-to-l from-gold-500 to-transparent"></div>
        </div>
        <h1 className="animate-reveal text-4xl md:text-6xl font-serif font-bold" style={{ animationDelay: '0.1s' }}>Our Portfolio</h1>
        <p className="animate-reveal mt-4 text-stone-300 text-lg" style={{ animationDelay: '0.2s' }}>A showcase of disciplined execution.</p>
      </div>

      <div className="container mx-auto px-6 md:px-12 pb-28">
        <PortfolioCarousel items={PORTFOLIO} intervalMs={2000} />
      </div>
    </div>
  );
};

export default Portfolio;