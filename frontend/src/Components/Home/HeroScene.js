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

console.log(
  "HERO CHECK",
  "Scene:", typeof Scene,
  "Canvas:", typeof Canvas,
  "Environment:", typeof Environment,
  "Lightformer:", typeof Lightformer,
  "ContactShadows:", typeof ContactShadows,
  "Sparkles:", typeof Sparkles,
  "Float:", typeof Float,
  "MeshDistortMaterial:", typeof MeshDistortMaterial
);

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

// Extents of the diorama in local units
const REACH = 2.9; // how far the platform / cards reach sideways from the centre
const SCENE_H = 5.0;
const SCENE_MID_Y = 1.9; // vertical centre of the house
const LOOK_Y = 1.5; // camera target height
const TEXT_MAX_W = 680; // must match .hero-content max-width in Hero.css

function Layout() {
  const { viewport, size } = useThree();
  const mobile = size.width < 900;
  const vw = viewport.width;
  const vh = viewport.height;

  // Cards are screen-space HTML (fixed pixel size), so convert half a card to world units
  const cardHalf = ((mobile ? 55 : 100) * vh) / size.height;

  let s, x, y;

  if (mobile) {
    const regionPx = Math.min(size.height * 0.46, 420);
    const regionH = (vh * regionPx) / size.height;

    s = Math.min(
      0.92,
      (regionH * 0.95) / SCENE_H,
      ((vw * 0.96) / 2 - cardHalf) / REACH
    );
    s = Math.max(s, 0.4);
    x = 0;

    const regionCenterY =
      LOOK_Y - (vh * (size.height / 2 - regionPx / 2)) / size.height;
    y = regionCenterY - SCENE_MID_Y * s;
  } else {
    const pad = Math.min(64, size.width * 0.05);
    const textRightPx = Math.max(0, (size.width - 1320) / 2) + pad + TEXT_MAX_W;
    const freeW = vw * (1 - textRightPx / size.width);
    const margin = vw * 0.03;

    s = Math.min(
      0.92,
      (vh * 0.82) / SCENE_H,
      ((freeW - margin) / 2 - cardHalf) / REACH
    );
    s = Math.max(s, 0.45);

    // Right edge of the scene (platform or card) stays `margin` inside the screen
    const halfExtent = REACH * s + cardHalf;
    x = vw / 2 - margin - halfExtent;
    y = LOOK_Y - SCENE_MID_Y * s;
  }

  return (
    <>
      <group position={[x, y, 0]} scale={s}>
        {/* Backdrop orbs */}
        <mesh position={[0.2, 1.9, -3]}>
          <sphereGeometry args={[2.1, 64, 64]} />
          <MeshDistortMaterial
            color="#c4b5fd"
            transparent
            opacity={0.28}
            distort={0.25}
            speed={1.4}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-2.8, 0.1, -1.6]}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <MeshDistortMaterial
            color="#a5b4fc"
            transparent
            opacity={0.55}
            distort={0.35}
            speed={2}
          />
        </mesh>

        {/* The house diorama with its service cards */}
        <Scene baseYaw={0.35} controlCamera={false} />

        {/* Floating tools (desktop only) */}
        {!mobile && (
          <>
            <Float speed={1.6} rotationIntensity={0.6} floatIntensity={0.8}>
              <Wrench position={[-3.2, 3.5, -1]} rotation={[0.3, 0.4, 0.6]} scale={0.9} />
            </Float>
            <Float speed={1.3} rotationIntensity={0.5} floatIntensity={0.8}>
              <Bulb position={[3.3, 4.0, -1.5]} scale={1} />
            </Float>
            <Float speed={1.8} rotationIntensity={0.5} floatIntensity={0.7}>
              <Broom position={[-3.7, -0.1, -0.5]} rotation={[0.2, 0.3, -0.5]} scale={0.85} />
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
      camera={{ position: [0, 3.6, 11.5], fov: 34 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.5, 0)}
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