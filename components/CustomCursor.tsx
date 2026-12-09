import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  glow: string;
}

const MAX_PARTICLES = 28;

const PARTICLE_PALETTE = [
  { color: '#D4AF37', glow: 'rgba(212, 175, 55, 0.7)' },
  { color: '#C5A059', glow: 'rgba(197, 160, 89, 0.65)' },
  { color: '#F3E5AB', glow: 'rgba(243, 229, 171, 0.65)' },
  { color: '#34D399', glow: 'rgba(52, 211, 153, 0.5)' },
];

const CustomCursor: React.FC = () => {
  const coreRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rippleContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const core = coreRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!core || !ring || !label || !canvas || !ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let lastX = mouseX;
    let lastY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let isVisible = false;
    let isPressed = false;
    let cursorMode: 'default' | 'pointer' | 'view' | 'text' = 'default';
    let hoverEmitAccumulator = 0;

    const particles: Particle[] = [];

    const spawnParticle = (
      x: number,
      y: number,
      opts?: { spreadX?: number; initialVy?: number; radiusMin?: number; radiusMax?: number }
    ) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      const palette =
        Math.random() < 0.8
          ? PARTICLE_PALETTE[Math.floor(Math.random() * 3)]
          : PARTICLE_PALETTE[3];

      const spreadX = opts?.spreadX ?? 0.6;
      const radiusMin = opts?.radiusMin ?? 0.9;
      const radiusMax = opts?.radiusMax ?? 2.0;

      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spreadX,
        vy: (opts?.initialVy ?? 0.35) + Math.random() * 0.65,
        radius: radiusMin + Math.random() * (radiusMax - radiusMin),
        life: 0,
        maxLife: 0.5 + Math.random() * 0.45,
        color: palette.color,
        glow: palette.glow,
      });
    };

    const updateMode = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        cursorMode = 'default';
        return;
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        cursorMode = 'text';
      } else if (target.closest('[data-cursor="view"]')) {
        cursorMode = 'view';
      } else if (target.closest('a, button, [role="button"], label, .cursor-pointer')) {
        cursorMode = 'pointer';
      } else {
        cursorMode = 'default';
      }
    };

    const spawnRipple = (x: number, y: number) => {
      const container = rippleContainerRef.current;
      if (!container) return;

      const el = document.createElement('div');
      el.className = 'tassk-cursor-ripple';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      container.appendChild(el);

      window.setTimeout(() => {
        el.remove();
      }, 650);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        lastX = mouseX;
        lastY = mouseY;
      }
      updateMode(e.target);

      const moveDist = Math.hypot(mouseX - lastX, mouseY - lastY);
      if (moveDist > 28 && cursorMode !== 'text') {
        if (Math.random() < 0.45) {
          spawnParticle(
            mouseX + (Math.random() - 0.5) * 8,
            mouseY + (Math.random() - 0.5) * 6,
            { spreadX: 0.45, initialVy: 0.25, radiusMin: 0.8, radiusMax: 1.8 }
          );
        }
        lastX = mouseX;
        lastY = mouseY;
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      isPressed = true;
      spawnRipple(e.clientX, e.clientY);
      if (cursorMode !== 'text') {
        for (let i = 0; i < 4; i++) {
          const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.5;
          const speed = 0.7 + Math.random() * 0.8;
          if (particles.length >= MAX_PARTICLES) particles.shift();
          const palette = PARTICLE_PALETTE[Math.floor(Math.random() * 3)];
          particles.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.3,
            radius: 1.0 + Math.random() * 1.3,
            life: 0,
            maxLife: 0.5 + Math.random() * 0.35,
            color: palette.color,
            glow: palette.glow,
          });
        }
      }
    };

    const handleMouseUp = () => {
      isPressed = false;
    };

    const handleMouseLeave = () => {
      isVisible = false;
    };

    const handleMouseEnter = () => {
      isVisible = true;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    let rafId = 0;
    let lastFrameTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      // Spring-damped follow for outer round ring
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.16;
      ringY += dy * 0.16;

      const baseScale =
        cursorMode === 'view'
          ? 2.0
          : cursorMode === 'pointer'
            ? 1.35
            : cursorMode === 'text'
              ? 0.55
              : 1;
      const pressFactor = isPressed ? 0.85 : 1;
      const finalScale = baseScale * pressFactor;

      // Position instant round gold core dot
      core.style.opacity = isVisible ? (cursorMode === 'view' ? '0' : '1') : '0';
      const coreScale = cursorMode === 'text' ? 0.6 : isPressed ? 0.72 : 1;
      core.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${coreScale})`;

      // Position perfectly round lagging outer halo ring
      ring.style.opacity = isVisible ? (cursorMode === 'text' ? '0.25' : '1') : '0';
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${finalScale})`;
      ring.dataset.mode = cursorMode;

      // View label inside expanded round lens
      label.style.opacity = isVisible && cursorMode === 'view' ? '1' : '0';
      label.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${
        cursorMode === 'view' ? 1 : 0.7
      })`;

      // Subtle dropping round particles while hovering interactive elements
      if (isVisible && (cursorMode === 'pointer' || cursorMode === 'view')) {
        hoverEmitAccumulator += dt;
        const emitEvery = cursorMode === 'view' ? 0.18 : 0.22;
        if (hoverEmitAccumulator >= emitEvery) {
          hoverEmitAccumulator = 0;
          const haloRadius = cursorMode === 'view' ? 18 : 13;
          const angle = Math.random() * Math.PI * 2;
          const offsetR = Math.random() * haloRadius;
          spawnParticle(
            ringX + Math.cos(angle) * offsetR,
            ringY + Math.sin(angle) * offsetR * 0.6 + 4,
            { spreadX: 0.45, initialVy: 0.4, radiusMin: 1.0, radiusMax: 2.1 }
          );
        }
      } else {
        hoverEmitAccumulator = 0;
      }

      // Render & step falling round particles on canvas
      if (!document.hidden) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }

          // Smooth gentle gravity + subtle horizontal air drift
          p.vy += 2.2 * dt;
          p.vx *= 0.985;
          p.x += p.vx * (dt * 60);
          p.y += p.vy * (dt * 60);

          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * (1 - progress) * 0.55;
          const r = Math.max(0.35, p.radius * (1 - progress * 0.55));

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.shadowBlur = 4;
          ctx.shadowColor = p.glow;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  return (
    <>
      <style>
        {`
          @media (pointer: fine) {
            body, body * {
              cursor: none !important;
            }
            input, textarea, select, [contenteditable="true"] {
              cursor: text !important;
            }
          }

          .tassk-cursor-ring {
            width: 22px;
            height: 22px;
            border-radius: 9999px;
            border: 1px solid rgba(197, 160, 89, 0.72);
            background: radial-gradient(circle, rgba(16, 185, 129, 0.06) 0%, rgba(197, 160, 89, 0.03) 70%, transparent 100%);
            box-shadow: 0 0 10px rgba(197, 160, 89, 0.14);
            transition: opacity 220ms ease, background-color 260ms ease, border-color 260ms ease, box-shadow 260ms ease;
          }

          .tassk-cursor-ring[data-mode="pointer"] {
            border-color: rgba(212, 175, 55, 0.9);
            background: radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, rgba(6, 78, 59, 0.14) 100%);
            box-shadow: 0 0 14px rgba(212, 175, 55, 0.25);
          }

          .tassk-cursor-ring[data-mode="view"] {
            border-color: rgba(212, 175, 55, 0.9);
            background: rgba(2, 44, 34, 0.68);
            box-shadow: 0 0 18px rgba(16, 185, 129, 0.3), 0 0 12px rgba(212, 175, 55, 0.25);
          }

          @keyframes tasskCursorRipple {
            0% {
              transform: translate(-50%, -50%) scale(0.4);
              opacity: 0.6;
            }
            100% {
              transform: translate(-50%, -50%) scale(2.1);
              opacity: 0;
            }
          }

          .tassk-cursor-ripple {
            position: fixed;
            width: 20px;
            height: 20px;
            border-radius: 9999px;
            border: 1px solid rgba(212, 175, 55, 0.75);
            box-shadow: 0 0 8px rgba(16, 185, 129, 0.3);
            pointer-events: none;
            animation: tasskCursorRipple 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
        `}
      </style>

      {/* Click Ripples */}
      <div
        ref={rippleContainerRef}
        aria-hidden="true"
        className="fixed inset-0 z-[9997] pointer-events-none overflow-hidden"
      />

      {/* Falling Round Particles Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full z-[9998] pointer-events-none"
      />

      {/* Round Orbital Halo Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="tassk-cursor-ring fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform opacity-0"
      />

      {/* Context Lens Label ("VIEW" on portfolio images) */}
      <span
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform opacity-0 text-[8px] font-cinzel font-bold uppercase tracking-[0.22em] text-gold-400 transition-opacity duration-200"
      >
        View
      </span>

      {/* Instant Round Gold Core Dot */}
      <div
        ref={coreRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[9999] w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_6px_rgba(212,175,55,0.75)] pointer-events-none will-change-transform opacity-0 transition-opacity duration-150"
      />
    </>
  );
};

export default CustomCursor;
