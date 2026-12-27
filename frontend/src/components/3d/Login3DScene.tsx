import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Rotating executive crystalline monolith with inner geometric core
function CrystallineMonolith({ mouse }: { mouse: React.MutableRefObject<[number, number]> }) {
  const meshRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth cursor tracking with gentle spring lag
    const targetX = (mouse.current[0] * Math.PI) / 6;
    const targetY = (mouse.current[1] * Math.PI) / 6;

    meshRef.current.rotation.y = THREE.MathUtils.damp(meshRef.current.rotation.y, targetX + state.clock.getElapsedTime() * 0.15, 2, delta);
    meshRef.current.rotation.x = THREE.MathUtils.damp(meshRef.current.rotation.x, -targetY, 2, delta);

    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.3;
      innerRef.current.rotation.z += delta * 0.2;
    }

    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.25;
      ringRef.current.rotation.y += delta * 0.15;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.2;
      ring2Ref.current.rotation.z += delta * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      {/* Outer Titanium / Platinum multifaceted Icosahedron */}
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={1.2}>
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[1.55, 0]} />
          <meshStandardMaterial
            color="#1e293b"
            roughness={0.15}
            metalness={0.9}
            wireframe={true}
          />
        </mesh>
      </Float>

      {/* Inner Core: Deep Obsidian glass with subtle light dispersion */}
      <mesh ref={innerRef} scale={0.9}>
        <octahedronGeometry args={[1.1, 0]} />
        <MeshDistortMaterial
          color="#0f172a"
          roughness={0.1}
          metalness={0.8}
          distort={0.25}
          speed={1.5}
        />
      </mesh>

      {/* Thin Polished Platinum Orbital Rings */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2.2, 0.015, 16, 100]} />
        <meshStandardMaterial
          color="#94a3b8"
          roughness={0.2}
          metalness={0.95}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.5, 0.012, 16, 100]} />
        <meshStandardMaterial
          color="#64748b"
          roughness={0.2}
          metalness={0.95}
        />
      </mesh>
    </group>
  );
}

// Subtle monochrome ambient dust motes
function AmbientParticles({ count = 80 }: { count?: number }) {
  const points = useMemo(() => {
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 12;
      coords[i * 3 + 1] = (Math.random() - 0.5) * 10;
      coords[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return coords;
  }, [count]);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.03;
      pointsRef.current.rotation.x += delta * 0.01;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#cbd5e1"
        transparent
        opacity={0.4}
        sizeAttenuation
      />
    </points>
  );
}

export default function Login3DScene() {
  const mouse = useRef<[number, number]>([0, 0]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mouse.current = [x, y];
  };

  return (
    <div 
      className="absolute inset-0 pointer-events-auto cursor-grab active:cursor-grabbing"
      onPointerMove={handlePointerMove}
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Studio Lighting - Professional Neutral & Deep Oceanic */}
        <ambientLight intensity={0.8} />
        
        {/* Key Light: Crisp pure platinum white */}
        <directionalLight position={[6, 8, 6]} intensity={2.2} color="#f8fafc" />
        
        {/* Fill Light: Deep Slate Navy */}
        <directionalLight position={[-6, -4, -4]} intensity={1.2} color="#334155" />
        
        {/* Rim Light: Sharp cool specular reflection */}
        <pointLight position={[0, 4, -3]} intensity={1.5} color="#94a3b8" />

        <CrystallineMonolith mouse={mouse} />
        <AmbientParticles />

        <ContactShadows
          position={[0, -2.4, 0]}
          opacity={0.45}
          scale={7}
          blur={2.5}
          far={4}
          color="#020617"
        />
      </Canvas>
    </div>
  );
}

