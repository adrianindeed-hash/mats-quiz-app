import React, { useEffect, useRef } from 'react';

const COLORS = ['#0ea5e9', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#facc15'];
const PARTICLE_COUNT = 78;
const DURATION_MS = 2600;

export default function ConfettiBurst({ active = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const spreadX = (Math.random() - 0.5) * 14;
      const originX = width * (0.28 + Math.random() * 0.44);
      return {
        x: originX,
        y: height * 0.16 + (Math.random() - 0.5) * 40,
        vx: spreadX,
        vy: -5.5 - Math.random() * 6.5,
        gravity: 0.22 + Math.random() * 0.1,
        size: 6 + Math.random() * 6,
        color: COLORS[i % COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      };
    });

    const startTime = performance.now();
    let rafId = null;

    const draw = (now) => {
      const elapsed = now - startTime;
      const fade = elapsed > DURATION_MS * 0.65
        ? Math.max(0, 1 - (elapsed - DURATION_MS * 0.65) / (DURATION_MS * 0.35))
        : 1;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.vy += p.gravity;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }

      if (elapsed < DURATION_MS) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-50 print:hidden"
    />
  );
}
