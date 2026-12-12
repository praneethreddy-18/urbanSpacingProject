import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function ArchitecturalSculpture() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.18;
    groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.25) * 0.08;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Outer architectural bronze frame */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.1, 2.7, 2.1]} />
          <meshStandardMaterial color="#C9A978" wireframe opacity={0.55} transparent />
        </mesh>

        {/* Inner floating travertine-toned monolith */}
        <mesh position={[-0.25, -0.1, 0.15]}>
          <boxGeometry args={[1.1, 1.9, 0.35]} />
          <meshStandardMaterial color="#EAE2D6" metalness={0.15} roughness={0.65} />
        </mesh>

        {/* Sculptural warm bronze arch accent */}
        <mesh position={[0.4, 0.25, -0.25]} rotation={[0, Math.PI / 4, 0]}>
          <torusGeometry args={[0.62, 0.045, 16, 64]} />
          <meshStandardMaterial color="#B08D57" metalness={0.75} roughness={0.25} />
        </mesh>

        {/* Base plinth */}
        <mesh position={[0, -1.15, 0]}>
          <cylinderGeometry args={[1.25, 1.35, 0.14, 32]} />
          <meshStandardMaterial color="#9A7B4F" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </Float>
  );
}

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const BlueprintFallback = () => (
  <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#C9A978]/30 bg-[#1F1D1B]/40 backdrop-blur-md p-6">
    <svg viewBox="0 0 200 200" className="w-40 h-40 text-[#C9A978]" fill="none">
      <rect x="30" y="30" width="140" height="140" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <rect x="55" y="45" width="90" height="110" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="100" cy="95" r="32" stroke="#FAF8F5" strokeWidth="1" opacity="0.7" />
      <path d="M55 130H145M100 45V155" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
  </div>
);

export const ThreeArchitecturalAccent: React.FC<{ className?: string }> = ({
  className = 'h-64 w-64',
}) => {
  return (
    <div className={className}>
      <WebGLErrorBoundary fallback={<BlueprintFallback />}>
        <Canvas camera={{ position: [0, 0.4, 4.6], fov: 42 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[4, 6, 4]} intensity={1.3} color="#FFF8EE" />
          <pointLight position={[-4, -2, 3]} intensity={0.7} color="#C9A978" />
          <ArchitecturalSculpture />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
