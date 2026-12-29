import { useEffect, useRef } from 'react';

interface StaticOverlayProps {
  opacity?: number;
  className?: string;
}

/** Animated low-res VHS static noise overlay drawn at ~20fps for crisp analog horror texture. */
export function StaticOverlay({ opacity = 0.22, className = '' }: StaticOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 220;
    const h = 124;
    canvas.width = w;
    canvas.height = h;
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    let rafId = 0;
    let lastDraw = 0;

    const renderFrame = (ts: number) => {
      if (ts - lastDraw > 48) {
        lastDraw = ts;
        for (let i = 0; i < data.length; i += 4) {
          const v = Math.random() > 0.5 ? 235 : 22 + Math.floor(Math.random() * 70);
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = Math.random() > 0.18 ? 190 : 60;
        }
        // Occasional horizontal VHS tracking tear line
        if (Math.random() > 0.72) {
          const row = Math.floor(Math.random() * h);
          const barHeight = 2 + Math.floor(Math.random() * 4);
          for (let y = row; y < Math.min(h, row + barHeight); y++) {
            for (let x = 0; x < w; x++) {
              const idx = (y * w + x) * 4;
              data[idx] = 250;
              data[idx + 1] = 250;
              data[idx + 2] = 255;
              data[idx + 3] = 230;
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full mix-blend-screen [image-rendering:pixelated] ${className}`}
      style={{ opacity }}
    />
  );
}
