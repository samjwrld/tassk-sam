import React, { useEffect, useState, useRef } from 'react';
import { ArrowRight, CheckCircle2, ArrowUpRight, Target, Award, Phone, Mail, MapPin, Star } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { VERTICALS, PORTFOLIO, SERVICES, SITE_IMAGES } from '../constants';
import ImageSlot from '../components/ImageSlot';
import PortfolioCarousel from '../components/PortfolioCarousel';
import CoreCapabilitiesGrid from '../components/CoreCapabilitiesGrid';

const HERO_PHRASES = [
  ['Make', 'Moments', 'Memorable.'],
  ['Discipline.', 'Design.', 'Delivery.'],
];

const Home: React.FC = () => {
  const outletContext = useOutletContext<{ introDone?: boolean } | null>();
  const introDone = outletContext?.introDone ?? true;
  const [scrollY, setScrollY] = useState(0);
  const [heroPhraseIndex, setHeroPhraseIndex] = useState(0);

  // Parallax Scroll Effect Logic
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Start alternating hero headline every 2 seconds only once the hero is visible after intro loads
  useEffect(() => {
    if (!introDone) {
      setHeroPhraseIndex(0);
      return;
    }
    const interval = window.setInterval(() => {
      setHeroPhraseIndex((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [introDone]);

  return (
    <div className="relative text-white min-h-screen">
      <style>
        {`
          /* Home Specific Animations */
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-marquee {
            animation: marquee 40s linear infinite;
          }
        `}
      </style>

      {/* 1. HERO SECTION */}
      <section 
        id="home" 
        className="relative min-h-screen flex items-center pt-24 pb-[10mm] overflow-hidden scroll-mt-24 md:scroll-mt-32"
      >
        <div className="container mx-auto px-6 md:px-12 relative z-10">
          <div className="max-w-6xl mx-auto">
            
            {/* Pre-title */}
            <div className="reveal-on-scroll flex items-center gap-6 mb-10 md:mb-12">
               <div className="h-px w-16 bg-gradient-to-r from-gold-500 to-transparent"></div>
               <span className="uppercase tracking-[0.32em] md:tracking-[0.38em] text-gold-400 text-sm md:text-base font-bold font-cinzel">The Art of Sai Surakshith Keshava</span>
            </div>
            
            {/* Main Title — Staggered Per-Line Word Transition */}
            <h1 className="reveal-on-scroll font-serif font-medium text-5xl md:text-7xl lg:text-8xl xl:text-9xl leading-[1.1] tracking-tight mb-16 text-white cursor-default">
              {[0, 1, 2].map((lineIdx) => {
                const isSecond = heroPhraseIndex === 1;
                const lineStyleClass =
                  lineIdx === 0
                    ? 'text-white'
                    : lineIdx === 1
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-emerald-200 italic font-light pr-4'
                      : 'text-gold-500 font-bold';

                const staggerDelay = `${lineIdx * 180}ms`;

                return (
                  <span
                    key={lineIdx}
                    className="relative grid overflow-hidden py-[0.04em] -my-[0.04em]"
                  >
                    <span
                      aria-hidden={isSecond}
                      style={{ transitionDelay: staggerDelay }}
                      className={`col-start-1 row-start-1 block transition-all duration-500 ease-out ${lineStyleClass} ${
                        !isSecond
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 -translate-y-full pointer-events-none select-none'
                      }`}
                    >
                      {HERO_PHRASES[0][lineIdx]}
                    </span>
                    <span
                      aria-hidden={!isSecond}
                      style={{ transitionDelay: staggerDelay }}
                      className={`col-start-1 row-start-1 block transition-all duration-500 ease-out ${lineStyleClass} ${
                        isSecond
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-full pointer-events-none select-none'
                      }`}
                    >
                      {HERO_PHRASES[1][lineIdx]}
                    </span>
                  </span>
                );
              })}
            </h1>
            
            {/* Subtext Grid */}
            <div className="reveal-on-scroll grid grid-cols-1 md:grid-cols-12 gap-8 items-start border-t border-emerald-900/30 pt-10">
                <div className="md:col-span-7">
                  <p className="text-lg md:text-xl text-stone-300/80 font-light leading-relaxed tracking-wide">
                    Bridging the gap between <span className="text-white font-normal">artistic vision</span> and <span className="text-white font-normal">rigorous execution</span> across Film, Events, IT, and Digital Innovations.
                  </p>
                </div>
                
                {/* CTAs */}
                <div className="md:col-span-5 flex flex-col sm:flex-row gap-6 justify-start md:justify-end">
                  <Link
                    to="/contact"
                    className="glow-button group relative px-8 py-4 bg-metallic-gold text-emerald-950 font-bold tracking-[0.2em] uppercase text-xs overflow-hidden text-center"
                  >
                    <span className="relative z-10 group-hover:text-emerald-950 transition-colors duration-300">Start Project</span>
                    <div className="absolute inset-0 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></div>
                  </Link>
                  
                  <Link 
                    to="/about" 
                    className="glow-button-outline group flex items-center justify-center gap-3 px-8 py-4 border border-white/10 transition-all cursor-pointer"
                  >
                    <span className="uppercase tracking-[0.2em] text-xs font-bold text-stone-300 group-hover:text-gold-400 transition-colors">About Us</span>
                  </Link>
                </div>
            </div>
          </div>
        </div>

         {/* Scroll Indicator */}
         <div className="absolute bottom-12 right-12 hidden md:flex flex-col items-center gap-4 z-20">
          <span className="text-[10px] uppercase tracking-[0.3em] text-stone-500 -rotate-90 origin-center translate-y-8">Scroll</span>
          <div className="w-px h-24 bg-gradient-to-b from-stone-500/0 via-stone-500/50 to-stone-500/0 animate-pulse"></div>
        </div>
      </section>

      {/* MARQUEE SEPARATOR */}
      <div className="bg-emerald-900/50 border-y border-emerald-800 py-1.5 overflow-hidden flex relative z-20 backdrop-blur-sm shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="animate-marquee whitespace-nowrap flex gap-16 text-[#C5A059] font-['Times_New_Roman',Times,serif] text-lg md:text-2xl not-italic leading-tight">
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Film Production</span> <span className="text-[#C5A059]">•</span>
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Event Management</span> <span className="text-[#C5A059]">•</span>
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Data Consulting</span> <span className="text-[#C5A059]">•</span>
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Digital Innovations</span> <span className="text-[#C5A059]">•</span>
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Brand Development</span> <span className="text-[#C5A059]">•</span>
          <span className="hover:text-white hover:drop-shadow-[0_0_10px_rgba(197,160,89,0.6)] transition-all cursor-default">Digital Transformation</span> <span className="text-[#C5A059]">•</span>
        </div>
      </div>

      {/* 2. ABOUT SECTION */}
      <section id="about" className="py-32 relative z-10 border-b border-emerald-900/50 scroll-mt-24 md:scroll-mt-32">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
             <div className="reveal-on-scroll">
               <h4 className="text-gold-400 uppercase tracking-widest font-bold mb-6 text-xs flex items-center gap-2 drop-shadow-[0_0_5px_rgba(197,160,89,0.5)]">
                 <Star size={12} className="fill-gold-400" /> The Philosophy
               </h4>
               <h2 className="text-4xl md:text-6xl font-serif font-bold mb-8 leading-tight glow-text">
                 Structure Enables <br/><span className="italic text-emerald-400">Creativity.</span>
               </h2>
               <p className="text-stone-300 mb-8 leading-relaxed text-lg font-light">
                 Tassk was born from a powerful realization: creativity without discipline is chaos. We bridge the gap between artistic vision and rigorous execution.
               </p>
               
               <div className="grid grid-cols-2 gap-8 mt-12 mb-12">
                  <div className="border-l border-gold-500/30 pl-6 hover:border-gold-500 hover:shadow-[inset_10px_0_20px_-10px_rgba(197,160,89,0.2)] transition-all duration-500 bg-emerald-900/20 p-4 rounded-sm backdrop-blur-sm">
                    <Target className="text-gold-500 mb-4 drop-shadow-[0_0_8px_rgba(197,160,89,0.6)]" size={32} />
                    <h3 className="text-lg font-serif font-bold mb-2 text-white">Precision</h3>
                    <p className="text-sm text-stone-400">Detailed planning down to the micro-second and rupee.</p>
                  </div>
                  <div className="border-l border-gold-500/30 pl-6 hover:border-gold-500 hover:shadow-[inset_10px_0_20px_-10px_rgba(197,160,89,0.2)] transition-all duration-500 bg-emerald-900/20 p-4 rounded-sm backdrop-blur-sm">
                    <Award className="text-gold-500 mb-4 drop-shadow-[0_0_8px_rgba(197,160,89,0.6)]" size={32} />
                    <h3 className="text-lg font-serif font-bold mb-2 text-white">Excellence</h3>
                    <p className="text-sm text-stone-400">Global standards delivered with local nuance.</p>
                  </div>
               </div>
               
               <Link to="/about" className="inline-flex items-center gap-3 text-gold-400 uppercase tracking-widest text-xs font-bold hover:text-white transition-colors group">
                  Read Full Vision <ArrowRight className="group-hover:translate-x-1 transition-transform" size={16} />
               </Link>
             </div>

             <div className="reveal-on-scroll relative group">
                <div className="aspect-[4/5] bg-emerald-900/30 relative overflow-hidden rounded-sm border border-emerald-800 group-hover:border-gold-500/50 group-hover:shadow-[0_0_50px_rgba(197,160,89,0.15)] transition-all duration-700">
                   <ImageSlot
                     src={SITE_IMAGES.homePhilosophy}
                     alt="Philosophy"
                     placeholderLabel="HM01"
                     className="w-full h-full object-cover opacity-60 group-hover:opacity-90 transition-opacity duration-700"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-transparent pointer-events-none"></div>
                   <div className="absolute bottom-10 left-10 right-10">
                      <p className="font-serif text-2xl italic text-white/90 group-hover:text-white group-hover:drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] transition-all">"We do not compromise. From the smallest detail to the grandest vision, quality is non-negotiable."</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* 3. VERTICALS SECTION */}
      <section id="verticals" className="py-32 relative z-10 scroll-mt-24 md:scroll-mt-32">
        <div className="container mx-auto px-6 md:px-12 mb-20 flex flex-col md:flex-row justify-between items-end">
           <div>
               <h2 className="reveal-on-scroll text-5xl md:text-7xl font-serif font-bold text-white mb-6 glow-text">Our Verticals</h2>
               <p className="reveal-on-scroll text-emerald-200/60 text-lg max-w-2xl">Four distinct domains. One unified standard of excellence.</p>
           </div>
           <Link to="/verticals" className="reveal-on-scroll glow-button-outline px-6 py-3 border border-emerald-800 text-gold-400 uppercase tracking-widest text-xs font-bold mt-8 md:mt-0 hover:bg-gold-500 hover:text-emerald-950 transition-all">
             View All Domains
           </Link>
        </div>

        <div className="space-y-0">
          {VERTICALS.map((vertical, index) => (
            <div key={vertical.id} className="group relative grid grid-cols-1 lg:grid-cols-2 min-h-[80vh] border-t border-emerald-900/30">
              {/* Image Side */}
              <div className={`relative overflow-hidden h-[360px] lg:h-auto lg:min-h-full ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                 <div className="absolute inset-0 bg-emerald-950/60 group-hover:bg-emerald-950/20 transition-colors duration-700 z-10 mix-blend-multiply pointer-events-none"></div>
                 <div className="absolute inset-0">
                   <ImageSlot
                     src={vertical.image}
                     alt={vertical.title}
                     placeholderLabel={`VR${String(index + 1).padStart(2, '0')}`}
                     className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                   />
                 </div>
                 <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 to-transparent lg:hidden z-10 pointer-events-none"></div>
                 <div className="absolute bottom-10 left-10 z-20 lg:hidden">
                    <h3 className="text-3xl font-serif font-bold text-white drop-shadow-md">{vertical.title}</h3>
                 </div>
              </div>
              
              {/* Content Side - Added backdrop blur and semi-transparent bg to let pattern show but ensure readability */}
              <div className={`flex flex-col justify-center p-12 md:p-24 bg-emerald-950/80 backdrop-blur-md relative ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                   <span className="text-[8rem] font-serif font-bold text-white leading-none drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">0{index + 1}</span>
                </div>

                <div className="max-w-lg relative z-10">
                  <span className="text-gold-500 font-bold tracking-widest uppercase text-xs mb-4 block drop-shadow-[0_0_5px_rgba(197,160,89,0.5)]">Vertical 0{index + 1}</span>
                  <h3 className="text-4xl md:text-5xl font-serif font-bold text-white mb-8 hidden lg:block group-hover:text-shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all">{vertical.title}</h3>
                  <p className="text-stone-300 text-xl mb-10 leading-relaxed font-light">{vertical.description}</p>
                  
                  <div className="space-y-4 mb-12">
                    {vertical.features.map(f => (
                      <div key={f} className="flex items-center gap-4 group/item">
                        <CheckCircle2 size={18} className="text-gold-500/50 group-hover/item:text-gold-500 group-hover/item:drop-shadow-[0_0_5px_#C5A059] transition-all" />
                        <span className="text-emerald-100 uppercase tracking-widest text-xs font-bold group-hover/item:text-white transition-colors">{f}</span>
                      </div>
                    ))}
                  </div>

                  <Link 
                    to="/verticals" 
                    className="inline-flex items-center gap-3 border-b border-gold-500 pb-2 text-gold-400 font-bold uppercase tracking-widest hover:text-white hover:border-white hover:shadow-[0_10px_20px_-10px_rgba(255,255,255,0.3)] transition-all duration-300"
                  >
                    {vertical.cta} <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SERVICES SECTION (Glass Grid) */}
      <section id="services" className="py-32 relative z-10 border-t border-emerald-900/50 scroll-mt-24 md:scroll-mt-32">
        <div className="max-w-[1600px] mx-auto px-4 md:px-10">
           <div className="text-center mb-20">
              <h2 className="reveal-on-scroll text-4xl md:text-5xl font-serif font-bold mb-4 glow-text">Core Capabilities</h2>
              <p className="reveal-on-scroll text-emerald-200/60 mb-8">Holistic solutions for complex challenges.</p>
              <Link to="/services" className="reveal-on-scroll inline-block text-gold-400 border-b border-gold-400 uppercase tracking-widest text-xs font-bold hover:text-white hover:border-white transition-colors">
                View All Services
              </Link>
           </div>

           <CoreCapabilitiesGrid services={SERVICES} ctaTo="/services" />
        </div>
      </section>

      {/* 5. PORTFOLIO SECTION */}
      <section id="portfolio" className="py-32 relative z-10 overflow-hidden scroll-mt-24 md:scroll-mt-32">
        {/* Parallax Background */}
        <div
           className="absolute inset-0 w-full z-0"
           style={{
               height: '140%',
               top: '-20%',
               transform: `translateY(${scrollY * 0.1}px)`
           }}
        >
           <ImageSlot
             variant="background"
             src={SITE_IMAGES.homePortfolioBg}
             alt="Portfolio Background"
             placeholderLabel="HM02"
             className="w-full h-full object-cover"
           />
        </div>
        <div className="absolute inset-0 bg-emerald-950/55 z-10"></div>

        <div className="container mx-auto px-6 md:px-12 relative z-20">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div className="reveal-on-scroll">
              <span className="text-gold-500 uppercase tracking-widest text-sm font-bold mb-4 block drop-shadow-[0_0_5px_rgba(197,160,89,0.5)]">Portfolio</span>
              <h2 className="text-5xl md:text-6xl font-serif font-bold glow-text">Excellence in Action</h2>
            </div>

            <div className="reveal-on-scroll mt-8 md:mt-0">
               <Link to="/portfolio" className="text-gold-400 uppercase tracking-widest text-xs font-bold hover:text-white flex items-center gap-2">
                  View Full Portfolio <ArrowRight size={14} />
               </Link>
            </div>
          </div>

          <PortfolioCarousel items={PORTFOLIO} intervalMs={2000} />
        </div>
      </section>

      {/* 6. CONTACT SECTION */}
      <section id="contact" className="py-32 relative z-10 border-t border-emerald-900 scroll-mt-24 md:scroll-mt-32">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 className="reveal-on-scroll text-5xl md:text-7xl font-serif font-bold mb-6 glow-text">Let's Build.</h2>
            <p className="reveal-on-scroll text-stone-400 max-w-2xl mx-auto mb-8">
               Ready to bring structure to your vision? Reach out to us.
            </p>
             <Link to="/contact" className="reveal-on-scroll glow-button inline-flex bg-gold-500 text-emerald-950 px-10 py-5 font-bold tracking-widest uppercase text-xs hover:bg-white transition-colors duration-300">
               Start A Project
             </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Info */}
            <div className="reveal-on-scroll bg-emerald-900/20 p-10 border border-emerald-800/50 backdrop-blur-sm hover:shadow-[0_0_40px_rgba(16,185,129,0.1)] transition-all duration-500">
               <h3 className="text-2xl font-serif font-bold mb-8 text-white">Contact Information</h3>
               <div className="space-y-8">
                  <div className="flex items-start gap-4 group">
                     <Phone className="text-gold-500 mt-1 group-hover:drop-shadow-[0_0_8px_rgba(197,160,89,0.8)] transition-all" size={20} />
                     <div>
                        <p className="text-xs uppercase tracking-widest text-emerald-400 mb-1">Call Us</p>
                        <p className="text-xl text-white group-hover:text-gold-400 transition-colors">+91 98663 94415</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 group">
                     <Mail className="text-gold-500 mt-1 group-hover:drop-shadow-[0_0_8px_rgba(197,160,89,0.8)] transition-all" size={20} />
                     <div>
                        <p className="text-xs uppercase tracking-widest text-emerald-400 mb-1">Email Us</p>
                        <p className="text-xl text-white group-hover:text-gold-400 transition-colors">info@tassk.co.in</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 group">
                     <MapPin className="text-gold-500 mt-1 group-hover:drop-shadow-[0_0_8px_rgba(197,160,89,0.8)] transition-all" size={20} />
                     <div>
                        <p className="text-xs uppercase tracking-widest text-emerald-400 mb-1">Visit Us</p>
                        <p className="text-lg text-stone-300 group-hover:text-white transition-colors">Tassk HQ, H.No. 22-8-19/6 Balaji Nagar, Doctors Colony 2, Warangal Telangana-506002</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Form */}
            <div className="reveal-on-scroll bg-emerald-900/10 p-8 rounded-sm backdrop-blur-sm border border-emerald-800/30">
               <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-xs uppercase tracking-widest text-stone-500 font-bold mb-2">First Name</label>
                        <input type="text" className="w-full bg-emerald-900/40 border-b border-emerald-700 p-3 focus:outline-none focus:border-gold-500 focus:shadow-[0_0_15px_rgba(197,160,89,0.3)] text-white transition-all placeholder-emerald-800" placeholder="John" />
                     </div>
                     <div>
                        <label className="block text-xs uppercase tracking-widest text-stone-500 font-bold mb-2">Last Name</label>
                        <input type="text" className="w-full bg-emerald-900/40 border-b border-emerald-700 p-3 focus:outline-none focus:border-gold-500 focus:shadow-[0_0_15px_rgba(197,160,89,0.3)] text-white transition-all placeholder-emerald-800" placeholder="Doe" />
                     </div>
                  </div>
                  <div>
                     <label className="block text-xs uppercase tracking-widest text-stone-500 font-bold mb-2">Email</label>
                     <input type="email" className="w-full bg-emerald-900/40 border-b border-emerald-700 p-3 focus:outline-none focus:border-gold-500 focus:shadow-[0_0_15px_rgba(197,160,89,0.3)] text-white transition-all placeholder-emerald-800" placeholder="john@example.com" />
                  </div>
                  <div>
                     <label className="block text-xs uppercase tracking-widest text-stone-500 font-bold mb-2">Message</label>
                     <textarea className="w-full bg-emerald-900/40 border-b border-emerald-700 p-3 h-32 focus:outline-none focus:border-gold-500 focus:shadow-[0_0_15px_rgba(197,160,89,0.3)] text-white transition-all placeholder-emerald-800" placeholder="Tell us about your vision..."></textarea>
                  </div>
                  <button type="submit" className="glow-button w-full bg-gold-500 text-emerald-950 py-4 font-bold tracking-widest uppercase hover:bg-white hover:text-emerald-950 transition-all duration-300">
                     Send Request
                  </button>
               </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;