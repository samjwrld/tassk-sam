import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Service } from '../types';

interface CoreCapabilitiesGridProps {
  services: Service[];
  ctaTo?: string;
}

const CoreCapabilitiesGrid: React.FC<CoreCapabilitiesGridProps> = ({
  services,
  ctaTo = '/contact',
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-t border-l border-emerald-800/50 bg-emerald-950/65 backdrop-blur-sm">
      {services.map((service, index) => {
        const pillarNumber = String(index + 1).padStart(2, '0');

        return (
          <div
            key={service.title}
            className="reveal-on-scroll group relative flex flex-col justify-between min-h-[380px] xl:min-h-[440px] p-6 xl:p-7 border-r border-b border-emerald-800/50 bg-emerald-950/40 hover:bg-emerald-900/35 transition-colors duration-500 overflow-hidden"
            style={{ transitionDelay: `${index * 0.05}s` }}
          >
            {/* Top Subtle Gold Accent Line on Hover */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Top Content */}
            <div className="relative z-10">
              {/* Top Bar: Circular Icon & Pillar Number */}
              <div className="flex items-center justify-between gap-2 mb-10 xl:mb-12">
                <div className="w-11 h-11 rounded-full border border-emerald-700/60 group-hover:border-gold-500/80 bg-emerald-950/80 flex items-center justify-center shrink-0 group-hover:shadow-[0_0_20px_rgba(197,160,89,0.3)] transition-all duration-500">
                  <service.icon
                    className="text-gold-400 group-hover:text-gold-300 group-hover:scale-110 transition-all duration-300"
                    size={18}
                    strokeWidth={1.6}
                  />
                </div>
                <span className="text-[10px] font-sans uppercase tracking-[0.22em] text-stone-400/70 group-hover:text-gold-400/90 transition-colors whitespace-nowrap">
                  Pillar {pillarNumber}
                </span>
              </div>

              {/* Capability Title */}
              <h3 className="font-serif font-bold uppercase tracking-wide text-white text-base xl:text-lg leading-snug mb-6 group-hover:text-gold-400 transition-colors duration-300">
                {service.title}
              </h3>

              {/* Capability Description */}
              <p className="font-sans font-light text-stone-400 group-hover:text-stone-200 text-xs xl:text-[13px] leading-relaxed transition-colors duration-300">
                {service.description}
              </p>
            </div>

            {/* Large Background Watermark Number */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-10 right-2 font-serif font-bold text-[6.5rem] xl:text-[8rem] leading-none text-emerald-900/35 group-hover:text-gold-500/[0.09] transition-colors duration-500 z-0"
            >
              {pillarNumber}
            </span>

            {/* Bottom Action Link */}
            <div className="relative z-10 pt-10 mt-auto">
              <Link
                to={ctaTo}
                className="inline-flex items-center gap-2.5 text-[9px] xl:text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-gold-400 hover:text-white transition-colors whitespace-nowrap group/cta"
              >
                <span className="w-5 h-px bg-gold-500 group-hover:w-7 group-hover/cta:bg-white transition-all duration-300" />
                <span>Explore Expertise</span>
                <ArrowDownRight
                  size={13}
                  className="text-gold-400 group-hover/cta:text-white group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform duration-300"
                />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CoreCapabilitiesGrid;
