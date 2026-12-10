import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useLocation, Outlet, Link, useNavigate } from 'react-router-dom';
import { Menu, X, Linkedin, Instagram, Phone, ArrowRight } from 'lucide-react';
import { BRAND_NAME, NAV_ITEMS } from '../constants';
import { Loading } from './Loading';
import IntroSplash from './IntroSplash';
import InkFluidBackground from './InkFluidBackground';
import CustomCursor from './CustomCursor';
import { preloadSiteImages } from '../utils/imagePreloader';

export const Layout: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [imagesReady, setImagesReady] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [footerInfo, setFooterInfo] = useState<{ text: string; url: string }>({
    text: 'Hand Crafted by BoldBlank',
    url: 'https://boldblank.com',
  });

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  // Preload optimized high-resolution site images alongside the initial loading screen
  useEffect(() => {
    let active = true;
    const isMobileViewport =
      (window.matchMedia?.('(pointer: coarse)').matches ?? false) ||
      window.innerWidth < 768;

    const hardFallback = window.setTimeout(() => {
      if (active) setImagesReady(true);
    }, 3000);

    // Yield briefly on mobile so the initial WebGL fluid frames start completely uncontested
    const startDelay = window.setTimeout(() => {
      if (!active) return;
      preloadSiteImages({
        timeoutMs: 2600,
        concurrency: isMobileViewport ? 3 : 8,
      }).finally(() => {
        window.clearTimeout(hardFallback);
        if (active) setImagesReady(true);
      });
    }, isMobileViewport ? 180 : 0);

    return () => {
      active = false;
      window.clearTimeout(startDelay);
      window.clearTimeout(hardFallback);
    };
  }, []);

  useEffect(() => {
    fetch('/api/footer')
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => {
        if (data && typeof data.url === 'string' && data.url) {
          setFooterInfo(data);
        }
      })
      .catch(() => {
        // Keep default BoldBlank credit on static hosts where /api/footer is absent
      });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Global Mouse Effect & Anti-Download Media Protection
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        const x = e.clientX;
        const y = e.clientY;
        setMousePosition({ x, y });
        document.body.style.setProperty('--mouse-x', `${x}px`);
        document.body.style.setProperty('--mouse-y', `${y}px`);
    };

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('[data-protected-media="true"], img, canvas, picture, svg')
      ) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('[data-protected-media="true"], img, canvas, picture')
      ) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 's' || key === 'u' || key === 'p')) {
        e.preventDefault();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll when menu or intro splash is open, and close menu on Escape
  useEffect(() => {
    if (isMobileMenuOpen || showIntro) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen, showIntro]);

  // Scroll Reveal Observer for all pages - Robust Implementation
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px" 
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-reveal');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const observeElements = () => {
        const elements = document.querySelectorAll('.reveal-on-scroll:not(.animate-reveal)');
        elements.forEach((el) => observer.observe(el));
    };

    // Initial check
    observeElements();

    // Use MutationObserver to detect when Suspense resolves and content mounts
    const mutationObserver = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          shouldUpdate = true;
        }
      });
      if (shouldUpdate) {
        observeElements();
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    // Fallback timer just in case
    const timeout = setTimeout(observeElements, 500);

    return () => {
        observer.disconnect();
        mutationObserver.disconnect();
        clearTimeout(timeout);
    };
  }, [location.pathname]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string, section?: string) => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen font-sans bg-emerald-950 text-white selection:bg-gold-500 selection:text-emerald-950 overflow-x-hidden relative">
      {/* GLOBAL STYLES & ANIMATIONS */}
      <style>
        {`
          @keyframes reveal {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-reveal {
            animation: reveal 0.8s cubic-bezier(0.2, 1, 0.3, 1) forwards;
          }
          .reveal-on-scroll {
            opacity: 0;
            will-change: opacity, transform;
          }
          .global-spotlight {
            background: radial-gradient(600px circle at var(--mouse-x, -500px) var(--mouse-y, -500px), rgba(255, 255, 255, 0.1), rgba(197, 160, 89, 0.05) 25%, transparent 60%);
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 30; /* Behind header and menu, above content */
            mix-blend-mode: screen;
          }
          
          @keyframes beam {
            0% { transform: translateY(-100%); opacity: 0; }
            50% { opacity: 0.3; }
            100% { transform: translateY(100%); opacity: 0; }
          }
          .animate-beam {
            background: linear-gradient(to bottom, transparent, rgba(197, 160, 89, 0.4), transparent);
            width: 1px;
            height: 40%;
            position: absolute;
            top: 0;
            left: 0;
            animation: beam 12s infinite linear;
          }
          .noise-bg {
             background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
             position: fixed;
             top: 0;
             left: 0;
             width: 100%;
             height: 100%;
             pointer-events: none;
             z-index: 1;
             opacity: 0.3;
          }
          .glow-text:hover {
            text-shadow: 0 0 40px rgba(255, 255, 255, 0.8), 0 0 80px rgba(197, 160, 89, 0.8);
            transition: text-shadow 0.4s ease;
          }
           /* Refined Elegant Buttons */
          .glow-button {
             box-shadow: 0 0 0 rgba(197, 160, 89, 0);
             transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .glow-button:hover {
             box-shadow: 0 10px 30px -5px rgba(197, 160, 89, 0.3), 0 0 15px rgba(197, 160, 89, 0.2);
             transform: translateY(-2px);
          }
          
          /* Mobile Menu Animations */
          .mobile-menu-enter {
            opacity: 0;
            transform: translateX(100%);
          }
          .mobile-menu-enter-active {
            opacity: 1;
            transform: translateX(0);
            transition: opacity 300ms, transform 400ms cubic-bezier(0.2, 1, 0.3, 1);
          }
          .mobile-menu-exit {
            opacity: 1;
            transform: translateX(0);
          }
          .mobile-menu-exit-active {
            opacity: 0;
            transform: translateX(100%);
            transition: opacity 300ms, transform 400ms cubic-bezier(0.2, 1, 0.3, 1);
          }
          
          .mobile-link-enter {
             opacity: 0;
             transform: translateY(20px);
          }
          .mobile-link-active {
             opacity: 1;
             transform: translateY(0);
             transition: all 0.5s ease-out;
          }

          /* Anti-Download Media Protection */
          [data-protected-media="true"],
          [data-protected-media="true"] *,
          img,
          canvas {
            -webkit-user-select: none;
            user-select: none;
            -webkit-user-drag: none;
            -webkit-touch-callout: none;
          }

          @media print {
            [data-protected-media="true"] {
              visibility: hidden !important;
            }
          }
        `}
      </style>

      {/* INNOVATIVE CUSTOM PRECISION CURSOR */}
      <CustomCursor />

      {/* INITIAL FULL-SCREEN LOGO INTRO */}
      {showIntro && <IntroSplash onComplete={handleIntroComplete} assetsReady={imagesReady} />}

      {/* GLOBAL INTERACTIVE INK FLUID BACKGROUND */}
      <InkFluidBackground isIntroActive={showIntro} />

      {/* SUBTLE OVERLAY TEXTURES & ACCENTS (desktop only, mounted after intro so mobile splash stays locked at 60fps) */}
      {!showIntro && (
        <>
          <div className="noise-bg hidden md:block"></div>
          <div 
            className="global-spotlight hidden md:block" 
            style={{ '--mouse-x': `${mousePosition.x}px`, '--mouse-y': `${mousePosition.y}px` } as React.CSSProperties}
          ></div>
        </>
      )}
      
      {/* Vertical Architectural Beams */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <div className="absolute top-0 left-8 md:left-24 w-px h-full bg-emerald-900/15 hidden lg:block overflow-hidden">
            <div className="animate-beam"></div>
          </div>
          <div className="absolute top-0 right-8 md:right-24 w-px h-full bg-emerald-900/15 hidden lg:block overflow-hidden">
            <div className="animate-beam" style={{ animationDelay: '5s' }}></div>
          </div>
      </div>

      {/* Website Content — completely hidden until loading intro finishes */}
      <div
        className={`flex flex-col flex-grow transition-opacity duration-700 ease-out ${
          showIntro ? 'opacity-0 invisible pointer-events-none' : 'opacity-100 visible'
        }`}
      >
      {/* Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-500 border-b ${
          isScrolled || isMobileMenuOpen ? 'bg-emerald-950/90 backdrop-blur-md border-emerald-900 py-4 shadow-lg' : 'bg-transparent border-transparent py-6'
        }`}
      >
        <div className="container mx-auto px-6 md:px-12 flex items-center justify-between">
          <Link 
            to="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="text-2xl md:text-3xl font-['Comforter_Brush'] font-bold tracking-widest relative z-50 group"
          >
            <span className="text-white group-hover:text-gold-400 transition-colors duration-500">ta</span>
            <span className="text-gold-400 group-hover:text-white transition-colors duration-500">Ssk&gt;</span>
          </Link>

          {/* Hamburger Menu Toggle (Mobile & Desktop) */}
          <button
            className="text-white hover:text-gold-400 transition-colors relative z-50 focus:outline-none p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Full-Screen Navigation Menu Overlay (Mobile & Desktop) */}
      <div
        className={`fixed inset-0 bg-[#022c22]/95 backdrop-blur-xl z-[60] flex flex-col items-center justify-center transition-all duration-500 ${
          isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
         {/* Decorative Elements for Menu Overlay */}
         <div className={`absolute top-0 right-0 w-[50vh] h-[50vh] bg-gold-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 pointer-events-none ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}></div>
         <div className={`absolute bottom-0 left-0 w-[40vh] h-[40vh] bg-emerald-800/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2 transition-opacity duration-1000 pointer-events-none ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}></div>

          <nav className="flex flex-col items-center space-y-6 md:space-y-7 relative z-10 w-full px-6">
          {NAV_ITEMS.map((item, index) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={(e) => handleNavClick(e, item.path, item.section)}
              className={`text-2xl md:text-4xl font-serif tracking-wider hover:text-gold-400 transition-all duration-500 transform ${
                 isMobileMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
              } ${location.pathname === item.path ? 'text-gold-400 italic' : 'text-white'}`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              {item.label}
            </Link>
          ))}
          
          <div 
             className={`w-16 h-px bg-emerald-800 my-2 transition-all duration-700 ${isMobileMenuOpen ? 'w-16 opacity-100' : 'w-0 opacity-0'}`}
             style={{ transitionDelay: '480ms' }}
          ></div>

          <Link
            to="/contact"
            onClick={(e) => handleNavClick(e, '/contact', 'contact')}
            className={`flex items-center gap-3 px-7 py-3.5 border border-gold-500 text-gold-400 text-xs md:text-sm uppercase tracking-widest font-bold hover:bg-gold-500 hover:text-emerald-950 transition-all duration-500 transform ${
               isMobileMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}
            style={{ transitionDelay: '560ms' }}
          >
            Start Project <ArrowRight size={16} />
          </Link>

          <div 
             className={`flex gap-6 mt-4 transition-all duration-500 transform ${
               isMobileMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
             }`}
             style={{ transitionDelay: '640ms' }}
          >
             <a
               href="https://www.linkedin.com/company/the-art-of-ssk-private-limited/"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="Tassk on LinkedIn"
               className="text-stone-400 hover:text-gold-400 transition-colors"
             >
               <Linkedin size={20} />
             </a>
             <a
               href="https://www.instagram.com/tassk.co.in?dmpr=NmRqOWE2ZTd5YjJ0"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="Tassk on Instagram"
               className="text-stone-400 hover:text-gold-400 transition-colors"
             >
               <Instagram size={20} />
             </a>
          </div>
         </nav>
      </div>

      {/* Main Content */}
      <main className="flex-grow relative z-10">
        <Suspense fallback={<Loading />}>
          <Outlet context={{ introDone: !showIntro }} />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="bg-emerald-950/80 backdrop-blur-md text-white pt-20 pb-10 border-t border-emerald-900 relative z-10">
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <h2 className="text-3xl font-['Comforter_Brush'] font-bold mb-6 tracking-widest group cursor-default">
              <span className="text-white group-hover:text-gold-400 transition-colors duration-500">ta</span>
              <span className="text-gold-400 group-hover:text-white transition-colors duration-500">Ssk&gt;</span>
            </h2>
            <p className="text-stone-400 text-sm leading-relaxed mb-6">
              Where disciplined execution meets artistic thinking. Bridging global standards with Indian emotion.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.linkedin.com/company/the-art-of-ssk-private-limited/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Tassk on LinkedIn"
                className="text-stone-400 hover:text-gold-400 transition-colors"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="https://www.instagram.com/tassk.co.in?dmpr=NmRqOWE2ZTd5YjJ0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Tassk on Instagram"
                className="text-stone-400 hover:text-gold-400 transition-colors"
              >
                <Instagram size={20} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-gold-500 font-bold uppercase tracking-widest text-sm mb-6">Explore</h3>
            <ul className="space-y-4 text-stone-300 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/verticals" className="hover:text-white transition-colors">Business Verticals</Link></li>
              <li><Link to="/portfolio" className="hover:text-white transition-colors">Portfolio</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-gold-500 font-bold uppercase tracking-widest text-sm mb-6">Expertise</h3>
            <ul className="space-y-4 text-stone-300 text-sm">
              <li>Film Production</li>
              <li>Corporate Events</li>
              <li>Data Consulting</li>
              <li>Digital Innovations</li>
            </ul>
          </div>

          <div>
            <h3 className="text-gold-500 font-bold uppercase tracking-widest text-sm mb-6">Contact</h3>
            <ul className="space-y-4 text-stone-300 text-sm">
              <li className="flex items-start">
                <span className="block w-full">Tassk HQ, H.No. 22-8-19/6 Balaji Nagar, Doctors Colony 2, Warangal Telangana-506002</span>
              </li>
              <li>
                <a href="mailto:info@tassk.co.in" className="hover:text-white transition-colors">info@tassk.co.in</a>
              </li>
              <li className="flex items-center gap-2">
                 <Phone size={14} className="text-gold-500" />
                 <span>+91 98663 94415</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-emerald-900 text-center md:text-left flex flex-col md:flex-row justify-between text-stone-500 text-xs">
          <div>
            <p>&copy; {new Date().getFullYear()} taSsk&gt;. All rights reserved.</p>
            <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className="text-stone-400 text-[11px] uppercase tracking-[0.2em]">Hand Crafted by</span>
              <a 
                href={footerInfo.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="group relative inline-flex items-center transition-all duration-300"
              >
                <span
                  className="text-xs uppercase tracking-[0.24em] font-extrabold text-metallic-gold relative z-10 transition-all duration-300 group-hover:brightness-125"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(212, 175, 55, 0.55))' }}
                >
                  BoldBlank
                </span>
                <span className="absolute -bottom-0.5 -right-1 text-[14px] font-black text-white/[0.03] select-none pointer-events-none transition-all duration-700 group-hover:text-gold-500/5">
                  boldblank.com
                </span>
              </a>
            </div>
          </div>
          <div className="space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-stone-300">Privacy Policy</a>
            <a href="#" className="hover:text-stone-300">Terms of Service</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
};