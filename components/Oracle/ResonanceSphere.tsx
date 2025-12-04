// components/Oracle/ResonanceSphere.tsx
'use client';

import React, { useRef } from 'react';
import CalmSection from '../ui/CalmSection';
import GentleTitle from '../ui/GentleTitle';
import { useResonance } from '../../hooks/emotional/useResonance';

import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';

type ResonanceSphereVisualProps = {
  level: number; // 0–1
};

const ResonanceSphereVisual: React.FC<ResonanceSphereVisualProps> = ({ level }) => {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const getResonanceColor = () => {
    if (level < 0.3) return new THREE.Color('#4F46E5'); // low – cool blue
    if (level < 0.7) return new THREE.Color('#10B981'); // medium – calm green
    return new THREE.Color('#FBBF24'); // high – warm gold
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (meshRef.current) {
      // Gentle pulse
      const pulse = Math.sin(t * 0.6) * 0.06 + 1;
      meshRef.current.scale.set(pulse, pulse, pulse);

      // Slow rotation
      meshRef.current.rotation.y = t * 0.18;
    }

    if (materialRef.current) {
      // Smoothly lerp towards current resonance color
      materialRef.current.color.lerp(getResonanceColor(), 0.08);
      materialRef.current.emissive.lerp(getResonanceColor(), 0.04);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 48, 48]} />
      <meshStandardMaterial
        ref={materialRef}
        color={getResonanceColor()}
        transparent
        opacity={0.85}
        roughness={0.25}
        metalness={0.65}
      />
    </mesh>
  );
};

export const ResonanceSphere: React.FC = () => {
  const { emotionalState, resonanceLevel, oracleTone } = useResonance('calm');

  const percentage = Math.round(Math.max(0, Math.min(1, resonanceLevel)) * 100);

  return (
    <CalmSection title="Emotional Resonance">
      <GentleTitle>Emotional Resonance</GentleTitle>

      <div className="h-64 w-full relative mt-2">
        <Canvas camera={{ position: [0, 0, 3.2] }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[6, 6, 6]} intensity={1.2} />
          <pointLight position={[-4, -3, -5]} intensity={0.6} />
          <ResonanceSphereVisual level={resonanceLevel} />
        </Canvas>

        <div className="absolute bottom-4 left-0 right-0 flex flex-col items-center gap-1">
          <div className="inline-block bg-black/60 text-white px-3 py-1 rounded-lg text-xs sm:text-sm">
            <span className="font-semibold">{percentage}%</span> resonance ·{' '}
            <span className="capitalize">{emotionalState}</span>
          </div>
          <div className="text-[10px] sm:text-xs text-gray-300">
            Oracle tone:&nbsp;
            <span className="font-medium capitalize">{oracleTone}</span>
          </div>
        </div>
      </div>
    </CalmSection>
  );
};

export default ResonanceSphere;
