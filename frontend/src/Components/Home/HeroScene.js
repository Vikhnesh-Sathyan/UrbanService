import React from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  ContactShadows,
  Sparkles,
  Float,
  MeshDistortMaterial
} from "@react-three/drei";

import { Scene } from "./HomeServiceScene";

/* =================================
   FLOATING 3D TOOLS
================================= */

function Wrench(props) {
  return (
    <group {...props}>
      <mesh castShadow>
        <cylinderGeometry args={[0.07, 0.07, 1.1, 20]} />
        <meshStandardMaterial color="#8b5cf6" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation={[0, 0, -Math.PI * 1.3]} castShadow>
        <torusGeometry args={[0.17, 0.07, 16, 32, Math.PI * 1.6]} />
        <meshStandardMaterial color="#8b5cf6" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.56, 0]} castShadow>
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshStandardMaterial color="#8b5cf6" metalness={0.6} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Bulb(props) {
  return (
    <group {...props}>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshPhysicalMaterial
          color="#fff3c4"
          emissive="#ffd36b"
          emissiveIntensity={0.9}
          roughness={0.1}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, -0.08, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.2, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.07, 0.05, 0.1, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
      </mesh>
      <pointLight position={[0, 0.2, 0]} intensity={4} color="#ffd36b" distance={3} />
    </group>
  );
}

function Broom(props) {
  return (
    <group {...props}>
      <mesh castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.2, 12]} />
        <meshStandardMaterial color="#b8793f" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.7, 0]} castShadow>
        <boxGeometry args={[0.42, 0.26, 0.14]} />
        <meshStandardMaterial color="#34d399" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.58, 0]}>
        <boxGeometry args={[0.46, 0.05, 0.18]} />
        <meshStandardMaterial color="#10b981" roughness={0.5} />
      </mesh>
    </group>
  );
}

/* =================================
   RESPONSIVE LAYOUT
   Desktop: house sits in the right half, text on the left.
   Mobile : house sits below the text.
================================= */

function Layout() {
  const { viewport, size } = useThree();
  const mobile = size.width < 900;

  const s = mobile
    ? Math.min(0.78, viewport.width / 6.2)
    : Math.min(1, Math.max(0.8, viewport.width / 13));

  const x = mobile ? 0 : viewport.width * 0.25;
  const y = mobile ? 1.3 - viewport.height * 0.25 - 1.3 * s : -0.1;

  return (
    <>
      <group position={[x, y, 0]} scale={s}>
        {/* Backdrop orbs */}
        <mesh position={[0.3, 1.8, -3.2]}>
          <sphereGeometry args={[2.7, 64, 64]} />
          <MeshDistortMaterial
            color="#c4b5fd"
            transparent
            opacity={0.32}
            distort={0.28}
            speed={1.4}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-3.4, -0.6, -1.2]}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <MeshDistortMaterial
            color="#a5b4fc"
            transparent
            opacity={0.55}
            distort={0.35}
            speed={2}
          />
        </mesh>

        {/* The house diorama with its service cards */}
        <Scene />

        {/* Floating tools */}
        {!mobile && (
          <>
            <Float speed={1.6} rotationIntensity={0.9} floatIntensity={1.3}>
              <Wrench position={[-3.6, 4.1, -1]} rotation={[0.3, 0.4, 0.6]} scale={1.1} />
            </Float>
            <Float speed={1.3} rotationIntensity={0.6} floatIntensity={1.2}>
              <Bulb position={[3.6, 4.7, -1.2]} scale={1.2} />
            </Float>
            <Float speed={1.8} rotationIntensity={0.7} floatIntensity={1}>
              <Broom position={[-4, -0.2, 0.4]} rotation={[0.2, 0.3, -0.5]} scale={1} />
            </Float>
          </>
        )}

        <ContactShadows
          position={[0, -0.41, 0]}
          opacity={0.35}
          scale={9}
          blur={2.6}
          far={2}
          color="#4c3a8a"
        />
      </group>

      {/* Dust across the whole hero */}
      <Sparkles
        count={60}
        scale={[viewport.width, viewport.height, 6]}
        position={[0, 1.5, 0]}
        size={2.4}
        speed={0.35}
        opacity={0.65}
        color="#a78bfa"
      />
    </>
  );
}

/* =================================
   FULL-HERO CANVAS
================================= */

export default function HeroScene({ eventSource }) {
  return (
    <Canvas
      shadows="soft"
      camera={{ position: [3.4, 3.6, 9.4], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      eventSource={eventSource}
      eventPrefix="client"
    >
      <ambientLight intensity={0.7} />

      <directionalLight
        position={[5, 8, 6]}
        intensity={2}
        color="#fff7ed"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />

      <pointLight position={[-4, 4, 3]} intensity={25} color="#c4b5fd" />
      <pointLight position={[3, 3, 4]} intensity={15} color="#fde68a" />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2} position={[0, 5, 5]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1} color="#c4b5fd" position={[-6, 2, 2]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1} color="#fde68a" position={[6, 2, 2]} scale={[4, 6, 1]} />
      </Environment>

      <Layout />
    </Canvas>
  );
}