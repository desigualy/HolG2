// lib/emotional/emotionalTextures.ts
export const generateEmotionalTexture = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  resonance: number,
  intensity: number,
  deltaTime: number
) => {
  // Base emotional color
  const hue = Math.round(resonance * 120);
  const baseColor = `hsla(${hue}, 70%, 50%, ${0.1 * intensity})`;
  
  // Fill background with base emotional color
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);
  
  // Create wave pattern based on resonance
  ctx.strokeStyle = `hsla(${hue}, 85%, 60%, ${0.3 * intensity})`;
  ctx.lineWidth = 1 + (intensity * 3);
  
  const frequency = 0.02 + (1 - resonance) * 0.03;
  const amplitude = 30 * intensity;
  const speed = 0.002 * intensity;
  const time = Date.now() * speed;
  
  // Draw horizontal waves
  for (let y = 0; y < height; y += 40) {
    ctx.beginPath();
    for (let x = 0; x < width; x += 5) {
      const waveY = y + Math.sin(x * frequency + time) * amplitude;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
  
  // Draw resonance points
  const pointCount = Math.floor(50 * intensity);
  for (let i = 0; i < pointCount; i++) {
    const size = 5 + Math.random() * 20 * intensity;
    const x = Math.random() * width;
    const y = Math.random() * height;
    const alpha = 0.2 + Math.random() * 0.5 * intensity;
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    
    // Create gradient
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, `hsla(${hue}, 90%, 70%, ${alpha})`);
    gradient.addColorStop(1, `hsla(${hue}, 70%, 50%, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.fill();
  }
  
  // Add resonance pulse effect if needed
  if (intensity > 0.7) {
    const pulseSize = (Math.sin(time * 0.002) * 50 + 100) * intensity;
    const centerX = width / 2;
    const centerY = height / 2;
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2);
    
    const pulseGradient = ctx.createRadialGradient(
      centerX, centerY, 0, 
      centerX, centerY, pulseSize
    );
    pulseGradient.addColorStop(0, `hsla(${hue}, 90%, 70%, 0.2)`);
    pulseGradient.addColorStop(1, `hsla(${hue}, 70%, 50%, 0)`);
    
    ctx.fillStyle = pulseGradient;
    ctx.fill();
  }
};