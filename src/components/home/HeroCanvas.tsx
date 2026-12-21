import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface HeroCanvasProps {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
}

const MedicalForm: React.FC<HeroCanvasProps> = ({ pointer }) => {
  const group = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const lean = useRef({ x: 0, z: 0 });

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    spin.current += delta * 0.16;
    lean.current.x = THREE.MathUtils.damp(lean.current.x, pointer.current.y * 0.16, 1.5, delta);
    lean.current.z = THREE.MathUtils.damp(lean.current.z, pointer.current.x * 0.18, 1.5, delta);
    node.rotation.x = lean.current.x;
    node.rotation.y = spin.current + lean.current.z * 0.35;
    node.rotation.z = lean.current.z * 0.12;
  });

  return (
    <group ref={group}>
      <Float speed={0.7} rotationIntensity={0.12} floatIntensity={0.35} floatingRange={[-0.05, 0.05]}>
        <mesh>
          <torusGeometry args={[1.25, 0.075, 24, 80]} />
          <meshStandardMaterial color="#0284c7" metalness={0.28} roughness={0.32} />
        </mesh>
        <mesh rotation={[Math.PI / 2.3, 0.35, 0.2]}>
          <torusGeometry args={[0.92, 0.04, 20, 64]} />
          <meshStandardMaterial color="#0d9488" metalness={0.2} roughness={0.38} />
        </mesh>
        <mesh rotation={[0.4, 0.8, 0.15]}>
          <torusGeometry args={[0.58, 0.028, 16, 48]} />
          <meshStandardMaterial color="#0369a1" metalness={0.22} roughness={0.4} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#7cc5fb" metalness={0.15} roughness={0.28} />
        </mesh>
        <mesh position={[0.95, 0.55, 0.2]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="#14b8a6" />
        </mesh>
        <mesh position={[-0.85, -0.4, 0.15]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#0c87e8" />
        </mesh>
      </Float>
    </group>
  );
};

const HeroCanvas: React.FC<HeroCanvasProps> = ({ pointer }) => {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 0, 4.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[2.4, 3.2, 4]} intensity={1.15} color="#ffffff" />
      <directionalLight position={[-2, -1, 2]} intensity={0.35} color="#bae0fd" />
      <MedicalForm pointer={pointer} />
    </Canvas>
  );
};

export default HeroCanvas;
