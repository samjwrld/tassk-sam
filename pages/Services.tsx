import React from 'react';
import { SERVICES } from '../constants';
import CoreCapabilitiesGrid from '../components/CoreCapabilitiesGrid';

const Services: React.FC = () => {
  return (
    <div className="text-white min-h-screen pt-20">
      {/* Header */}
      <div className="bg-emerald-900/50 text-white py-24 text-center relative overflow-hidden">
        <div className="animate-reveal flex items-center justify-center gap-6 mb-8 relative z-10">
          <div className="h-px w-12 bg-gradient-to-r from-gold-500 to-transparent"></div>
          <span className="uppercase tracking-[0.3em] md:tracking-[0.38em] text-gold-400 text-xs md:text-sm font-bold font-cinzel">The Art of Sai Surakshith Keshava</span>
          <div className="h-px w-12 bg-gradient-to-l from-gold-500 to-transparent"></div>
        </div>
        <h1 className="animate-reveal text-4xl md:text-6xl font-serif font-bold relative z-10" style={{ animationDelay: '0.1s' }}>Core Capabilities</h1>
        <p className="animate-reveal mt-4 text-emerald-200 text-lg relative z-10" style={{ animationDelay: '0.2s' }}>Holistic solutions for complex challenges.</p>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-10 py-20">
        <CoreCapabilitiesGrid services={SERVICES} ctaTo="/contact" />
      </div>
    </div>
  );
};

export default Services;