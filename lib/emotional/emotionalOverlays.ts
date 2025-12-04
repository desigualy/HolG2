// lib/emotional/emotionalOverlays.ts
import L from 'leaflet';

export const generateEmotionalOverlay = (resonance: number, intensity: number) => {
  // Create a canvas-based overlay
  const EmotionalOverlay = L.GridLayer.extend({
    createTile: function(coords: any) {
      const tile = L.DomUtil.create('canvas', 'leaflet-tile');
      const size = this.getTileSize();
      tile.width = size.x;
      tile.height = size.y;
      
      const ctx = tile.getContext('2d');
      if (!ctx) return tile;
      
      // Calculate color based on resonance
      const hue = Math.round(resonance * 120);
      const saturation = 70;
      const lightness = 50;
      const alpha = intensity * 0.3;
      
      // Create emotional texture
      ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`;
      ctx.fillRect(0, 0, size.x, size.y);
      
      // Add resonance wave pattern
      ctx.strokeStyle = `hsla(${hue + 20}, ${saturation}%, ${lightness}%, ${alpha * 1.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const frequency = 0.1 + (1 - resonance) * 0.2;
      const amplitude = 20 * intensity;
      
      for (let x = 0; x < size.x; x += 5) {
        const y = size.y / 2 + Math.sin(x * frequency + resonance * 10) * amplitude;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      
      ctx.stroke();
      
      return tile;
    }
  });

  return new EmotionalOverlay();
};