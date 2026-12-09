import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_scroll;
  uniform vec4 u_trail[10];

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (st - 0.5) * vec2(aspect, 1.0) * 2.15;

    // Subtle scroll-coupled vertical ink drift
    p.y -= u_scroll * 0.00012;

    float t = u_time * 0.045;

    // Gentle interactive cursor fluid swirl & ink plume injection
    vec2 swirlOffset = vec2(0.0);
    float inkBloom = 0.0;

    for (int i = 0; i < 10; i++) {
      vec4 pt = u_trail[i];
      if (pt.z > 0.001) {
        vec2 tp = (pt.xy - 0.5) * vec2(aspect, 1.0) * 2.15;
        tp.y -= u_scroll * 0.00012;
        vec2 diff = p - tp;
        float dist2 = dot(diff, diff);
        float radius = 0.16 + pt.w * 0.24;
        float influence = exp(-dist2 / max(radius * radius, 0.004)) * pt.z;

        // Subtle rotational fluid vortex
        vec2 vortex = vec2(-diff.y, diff.x);
        swirlOffset += (vortex * 0.85 - diff * 0.25) * influence;
        inkBloom += influence * 0.28;
      }
    }

    vec2 wp = p + swirlOffset * 0.28;

    // 3-layer domain-warped fluid ink marbling
    vec2 q = vec2(
      fbm(wp + vec2(0.0, 0.0) + vec2(t * 0.65, -t * 0.45)),
      fbm(wp + vec2(5.2, 1.3) + vec2(-t * 0.52, t * 0.58))
    );

    vec2 r = vec2(
      fbm(wp + 3.1 * q + vec2(1.7, 9.2) + vec2(t * 0.48, t * 0.32)),
      fbm(wp + 3.1 * q + vec2(8.3, 2.8) + vec2(-t * 0.41, -t * 0.36))
    );

    float f = fbm(wp + 2.65 * r);

    // Luxury Tassk Emerald & Gilded Ink Palette
    vec3 colObsidian = vec3(0.007, 0.112, 0.088);   // Deep emerald-950 base
    vec3 colBase     = vec3(0.008, 0.173, 0.133);   // Luxury emerald-950 (#022c22)
    vec3 colEmerald  = vec3(0.024, 0.345, 0.258);   // Swirling emerald ink
    vec3 colJade     = vec3(0.048, 0.485, 0.358);   // Soft fluid jade crest
    vec3 colGold     = vec3(0.773, 0.627, 0.349);   // Muted gold (#C5A059)
    vec3 colGoldBright = vec3(0.89, 0.76, 0.45);    // Warm liquid gold highlight

    // Emerald ink fluid layer
    vec3 fluidColor = mix(colObsidian, colBase, smoothstep(0.12, 0.58, f));
    fluidColor = mix(fluidColor, colEmerald, smoothstep(0.32, 0.82, f * f + 0.35 * length(q)));
    float ridge = smoothstep(0.54, 0.92, f * 0.72 + length(r) * 0.42);
    fluidColor = mix(fluidColor, colJade, ridge * 0.34);

    // Reduce emerald ink fluid visibility by 40% (blend at 60% over deep emerald-950)
    vec3 color = mix(colBase * 0.82, fluidColor, 0.60);

    // Delicate intermittent liquid-gold fluid lines ("here and there" across currents)
    float streamA = sin(wp.x * 1.9 + r.x * 5.6 + q.y * 2.4 + t * 0.42)
                  + cos(wp.y * 1.6 + q.x * 4.2 - t * 0.31) * 0.65;
    float patchA = smoothstep(0.46, 0.78, fbm(wp * 0.75 + vec2(t * 0.25, -t * 0.2)));
    float goldLineCoreA = exp(-abs(streamA) * 26.0) * patchA;
    float goldLineHaloA = exp(-abs(streamA) * 6.5) * patchA;

    float streamB = cos(wp.y * 2.1 - r.y * 5.2 + q.x * 2.6 - t * 0.36)
                  + sin(wp.x * 1.5 + r.x * 3.8 + t * 0.28) * 0.6;
    float patchB = smoothstep(0.50, 0.82, fbm(wp * 0.9 + vec2(-t * 0.22, t * 0.18) + vec2(3.4, 7.1)));
    float goldLineCoreB = exp(-abs(streamB) * 30.0) * patchB;
    float goldLineHaloB = exp(-abs(streamB) * 7.5) * patchB;

    float goldLinesCore = clamp(goldLineCoreA + goldLineCoreB * 0.85, 0.0, 1.0);
    float goldLinesHalo = clamp(goldLineHaloA + goldLineHaloB * 0.8, 0.0, 1.0);

    // Add soft metallic gold glow and crisp liquid-gold filament cores
    color += colGold * goldLinesHalo * 0.16;
    color += colGoldBright * goldLinesCore * 0.48;

    // Subtle secondary gold dust along fluid shear lines
    float shear = 1.0 - abs(r.x - r.y) * 2.6;
    float goldVein = pow(clamp(shear, 0.0, 1.0), 5.0) * smoothstep(0.48, 0.88, f);
    color += colGold * goldVein * 0.16;

    // Interactive cursor ink plume glow (softened emerald + liquid gold shimmer)
    float bloomMask = clamp(inkBloom, 0.0, 1.0);
    color = mix(color, colJade, bloomMask * 0.18);
    color += colGold * bloomMask * (0.12 + 0.18 * smoothstep(0.35, 0.85, f));

    // Soft editorial vignette to frame content cleanly
    float distEdge = length(st - 0.5);
    float vignette = 1.0 - smoothstep(0.40, 0.94, distEdge) * 0.42;
    color *= vignette;

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface TrailPoint {
  x: number;
  y: number;
  strength: number;
  age: number;
}

const TRAIL_COUNT = 10;

interface InkFluidBackgroundProps {
  isIntroActive?: boolean;
}

const InkFluidBackground: React.FC<InkFluidBackgroundProps> = ({ isIntroActive = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const introActiveRef = useRef(isIntroActive);

  useEffect(() => {
    introActiveRef.current = isIntroActive;
  }, [isIntroActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    const trail: TrailPoint[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0.5,
      y: 0.5,
      strength: 0,
      age: 1,
    }));
    let trailCursor = 0;
    let lastEmitTime = 0;
    let lastPointer = { x: 0.5, y: 0.5 };
    let scrollY = window.scrollY;

    const emitTrail = (clientX: number, clientY: number) => {
      const now = performance.now();
      const nx = clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - clientY / Math.max(window.innerHeight, 1);
      const dx = nx - lastPointer.x;
      const dy = ny - lastPointer.y;
      const speed = Math.min(Math.hypot(dx, dy) * 16, 1.0);
      lastPointer = { x: nx, y: ny };

      if (now - lastEmitTime > 45 || speed > 0.25) {
        trail[trailCursor] = {
          x: nx,
          y: ny,
          strength: Math.max(0.35, speed),
          age: 0,
        };
        trailCursor = (trailCursor + 1) % TRAIL_COUNT;
        lastEmitTime = now;
      }
    };

    const handleMouseMove = (e: MouseEvent) => emitTrail(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        emitTrail(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    let rafId = 0;

    // Graceful 2D Canvas Fallback if WebGL is unavailable
    if (!gl) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize2D = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(window.innerWidth * dpr * 0.5);
        canvas.height = Math.floor(window.innerHeight * dpr * 0.5);
      };
      resize2D();
      window.addEventListener('resize', resize2D);

      let lastTime2D = performance.now();
      let elapsed2D = 0;
      let currentSpeed2D = introActiveRef.current ? 4.5 : 1.0;
      const render2D = (now: number) => {
        const dt = Math.min((now - lastTime2D) / 1000, 0.05);
        lastTime2D = now;
        if (!document.hidden) {
          const targetSpeed = introActiveRef.current ? 4.5 : 1.0;
          currentSpeed2D += (targetSpeed - currentSpeed2D) * Math.min(1, dt * 2.2);
          elapsed2D += dt * currentSpeed2D * (prefersReducedMotion ? 0.25 : 1);
          const t = elapsed2D * 0.1;
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = '#02221a';
          ctx.fillRect(0, 0, w, h);

          const blobs = [
            { x: 0.3 + Math.sin(t) * 0.2, y: 0.35 + Math.cos(t * 0.8) * 0.2, r: 0.65, c: 'rgba(6, 95, 70, 0.27)' },
            { x: 0.72 + Math.cos(t * 0.9) * 0.18, y: 0.62 + Math.sin(t * 1.1) * 0.2, r: 0.6, c: 'rgba(4, 120, 87, 0.21)' },
            { x: 0.5 + Math.sin(t * 0.6) * 0.25, y: 0.48 + Math.cos(t * 0.7) * 0.2, r: 0.45, c: 'rgba(197, 160, 89, 0.08)' },
          ];
          blobs.forEach((b) => {
            const g = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, b.r * Math.max(w, h));
            g.addColorStop(0, b.c);
            g.addColorStop(1, 'rgba(2, 44, 34, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
          });

          // Subtle liquid-gold fluid lines for 2D fallback
          ctx.save();
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
          ctx.lineWidth = 1.25;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            const yBase = h * (0.25 + i * 0.25);
            ctx.moveTo(0, yBase + Math.sin(t + i) * h * 0.08);
            ctx.bezierCurveTo(
              w * 0.33,
              yBase + Math.cos(t * 1.2 + i * 2) * h * 0.16,
              w * 0.66,
              yBase - Math.sin(t * 0.9 + i) * h * 0.16,
              w,
              yBase + Math.cos(t + i) * h * 0.08
            );
            ctx.stroke();
          }
          ctx.restore();
        }
        rafId = requestAnimationFrame(render2D);
      };
      rafId = requestAnimationFrame(render2D);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize2D);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('scroll', handleScroll);
      };
    }

    // WebGL Shader Setup
    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const scrollLoc = gl.getUniformLocation(program, 'u_scroll');
    const trailLoc = gl.getUniformLocation(program, 'u_trail[0]');

    const trailData = new Float32Array(TRAIL_COUNT * 4);

    const resize = () => {
      // Smooth fluid shader looks crisp and silky at ~0.75x capped resolution
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.65;
      canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastFrameTime = performance.now();
    let elapsed = 0;
    let currentSpeed = introActiveRef.current ? 4.5 : 1.0;
    let introSwirlAngle = 0;
    let introEmitAccum = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (!document.hidden) {
        const targetSpeed = introActiveRef.current ? 4.5 : 1.0;
        currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 2.0);
        elapsed += dt * currentSpeed * (prefersReducedMotion ? 0.25 : 1.0);

        // Autonomous flowing ink currents during the loading screen
        if (introActiveRef.current && !prefersReducedMotion) {
          introSwirlAngle += dt * 1.9;
          introEmitAccum += dt;
          if (introEmitAccum >= 0.09) {
            introEmitAccum = 0;
            const orbitX = 0.5 + Math.cos(introSwirlAngle) * 0.26;
            const orbitY = 0.5 + Math.sin(introSwirlAngle * 1.35) * 0.22;
            trail[trailCursor] = {
              x: orbitX,
              y: orbitY,
              strength: 0.78,
              age: 0,
            };
            trailCursor = (trailCursor + 1) % TRAIL_COUNT;
          }
        }

        for (let i = 0; i < TRAIL_COUNT; i++) {
          const pt = trail[i];
          pt.strength *= Math.pow(0.28, dt);
          pt.age = Math.min(1.0, pt.age + dt * 0.45);
          if (pt.strength < 0.002) pt.strength = 0;

          trailData[i * 4] = pt.x;
          trailData[i * 4 + 1] = pt.y;
          trailData[i * 4 + 2] = pt.strength;
          trailData[i * 4 + 3] = pt.age;
        }

        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform1f(timeLoc, elapsed);
        gl.uniform1f(scrollLoc, scrollY);
        gl.uniform4fv(trailLoc, trailData);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('scroll', handleScroll);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none"
    />
  );
};

export default InkFluidBackground;
