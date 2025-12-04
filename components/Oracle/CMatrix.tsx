// components/Oracle/CMatrix.tsx
'use client';

import React, { useEffect, useRef } from 'react';

interface CMatrixProps {
  intensity?: number; // 0–1, how “loud” the oracle field should feel
  className?: string;
}

/**
 * CMatrix
 *
 * Canvas-based “consciousness matrix” used by Oracle.
 * Renders a subtle pulsing grid whose motion responds to `intensity`.
 */
export const CMatrix: React.FC<CMatrixProps> = ({ intensity = 0.6, className }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const gridSize = 32;

    const render = (timeMs: number) => {
      const time = timeMs / 1000;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / gridSize);
      const rows = Math.ceil(height / gridSize);

      const effectiveIntensity = Math.max(0, Math.min(1, intensity));
      const baseAlpha = 0.08 + effectiveIntensity * 0.15;
      const pulseAmplitude = 3 + effectiveIntensity * 4;

      ctx.lineWidth = 1;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          // organic offset
          const posX =
            x * gridSize +
            Math.sin(time * 0.7 + x * 0.4 + y * 0.1) * effectiveIntensity * 5;
          const posY =
            y * gridSize +
            Math.cos(time * 0.7 + y * 0.4 + x * 0.1) * effectiveIntensity * 5;

          // pulse
          const phase = time * 1.5 + (x + y) * 0.3;
          const radius =
            1.5 + Math.sin(phase) * pulseAmplitude * (0.5 + 0.5 * effectiveIntensity);

          // alpha falloff from centre
          const normX = x / cols - 0.5;
          const normY = y / rows - 0.5;
          const dist = Math.sqrt(normX * normX + normY * normY);
          const alpha = baseAlpha * (1 - Math.min(1, dist * 2));

          ctx.beginPath();
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`; // cyan-ish
          ctx.arc(posX, posY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  return (
    <div className={className ?? 'relative w-full h-full overflow-hidden rounded-xl'}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/30 to-slate-900/80 pointer-events-none" />
    </div>
  );
};

export default CMatrix;
