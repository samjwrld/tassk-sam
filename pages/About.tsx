import React from 'react';
import ImageSlot from '../components/ImageSlot';
import { SITE_IMAGES } from '../constants';

const About: React.FC = () => {
  return (
    <div className="text-white min-h-screen pt-20">
      <style>
        {`
           @keyframes slideUp {
             from { transform: translateY(50px); opacity: 0; }
             to { transform: translateY(0); opacity: 1; }
           }
           .animate-slide-up {
             animation: slideUp 1s cubic-bezier(0.2, 1, 0.3, 1) forwards;
           }
        `}
      </style>

      {/* Hero */}
      <div className="relative py-32 md:py-48 overflow-hidden">
         <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-emerald-900/40 to-transparent"></div>
         <div className="container mx-auto px-6 md:px-12 relative z-10">
            <div className="animate-slide-up flex items-center gap-6 mb-10 md:mb-12">
               <div className="h-px w-16 bg-gradient-to-r from-gold-500 to-transparent"></div>
               <span className="uppercase tracking-[0.32em] md:tracking-[0.38em] text-gold-400 text-sm md:text-base font-bold font-cinzel">The Art of Sai Surakshith Keshava</span>
            </div>
            <span className="block animate-slide-up text-gold-500 uppercase tracking-[0.3em] text-xs font-bold mb-6" style={{ animationDelay: '0.1s' }}>Since 2020</span>
            <h1 className="animate-slide-up text-5xl md:text-7xl font-serif font-bold mb-8 leading-tight" style={{ animationDelay: '0.2s' }}>
              The Architect of <br/> <span className="text-emerald-400 italic">Excellence.</span>
            </h1>
            <p className="animate-slide-up text-xl text-stone-300 max-w-3xl font-light leading-relaxed" style={{ animationDelay: '0.2s' }}>
               TASSK – The Art of SSK is a multidisciplinary creative enterprise specialising in filmmaking, photography, ad films, event management, strategic marketing and digital innovation. Our vision is to transform ideas into extraordinary experiences through creativity, storytelling, technology and excellence.
            </p>
         </div>
      </div>

      {/* Leadership */}
      <section className="py-32 border-t border-emerald-900/50">
        <div className="container mx-auto px-6 md:px-12">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-20 text-center">Our Leadership</h2>
            
            {/* Top Level */}
            <div className="mb-20">
                <div className="text-center max-w-sm mx-auto">
                    <div className="w-48 h-48 mx-auto rounded-full bg-emerald-900 mb-6 overflow-hidden border-2 border-gold-500">
                        <ImageSlot
                          variant="avatar"
                          src={SITE_IMAGES.leadershipFounder}
                          alt="Sai Surakshith Keshava"
                          placeholderLabel="LD01"
                          className="w-full h-full object-cover grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700"
                        />
                    </div>
                    <h3 className="text-2xl font-serif font-bold mb-2">Sai Surakshith Keshava</h3>
                    <p className="text-gold-500 uppercase tracking-widest text-xs font-bold">Managing Director, Founder and CEO</p>
                </div>
            </div>

            {/* Board of Directors */}
            <div>
                <h3 className="text-2xl font-serif font-bold mb-12 text-center text-emerald-400">Board of Directors</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-3xl mx-auto">
                    <div className="text-center">
                        <div className="w-32 h-32 mx-auto rounded-full bg-emerald-900 mb-4 overflow-hidden border border-gold-500">
                            <ImageSlot
                              variant="avatar"
                              src={SITE_IMAGES.leadershipDirector1}
                              alt="Ramaswamy. T"
                              placeholderLabel="LD02"
                              className="w-full h-full object-cover grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700"
                            />
                        </div>
                        <h4 className="text-xl font-serif font-bold mb-1">Ramaswamy. T</h4>
                    </div>
                    <div className="text-center">
                        <div className="w-32 h-32 mx-auto rounded-full bg-emerald-900 mb-4 overflow-hidden border border-gold-500">
                            <ImageSlot
                              variant="avatar"
                              src={SITE_IMAGES.leadershipDirector2}
                              alt="Surekha Ramaswamy"
                              placeholderLabel="LD03"
                              className="w-full h-full object-cover grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700"
                            />
                        </div>
                        <h4 className="text-xl font-serif font-bold mb-1">Surekha Ramaswamy</h4>
                    </div>
                </div>
            </div>
        </div>
      </section>
    </div>
  );
};

export default About;