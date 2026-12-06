import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Text,
  RoundedBox,
  Environment,
  Lightformer,
  ContactShadows,
  Sparkles
} from "@react-three/drei";

import "./HomeServiceScene.css";

console.log(
  "HOUSE CHECK",
  "Html:", typeof Html,
  "Environment:", typeof Environment,
  "Lightformer:", typeof Lightformer,
  "ContactShadows:", typeof ContactShadows,
  "Sparkles:", typeof Sparkles
);

/* =================================
   PALETTE
================================= */

const C = {
  wall: "#fffaf2",
  trim: "#514276",
  roofL: "#8c6bd5",
  roofR: "#7655c5",
  roofRidge: "#6a49b8",
  door: "#b8793f",
  grass: "#8fbd73"
};

/* =================================
   TREE
================================= */

function Tree({ position, scale = 1, phase = 0 }) {
  const crown = useRef();

  // gentle wind sway
  useFrame((state) => {
    if (crown.current) {
      crown.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.9 + phase) * 0.025;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 1.1, 12]} />
        <meshStandardMaterial color="#94613e" roughness={0.9} />
      </mesh>

      <group ref={crown} position={[0, 1.0, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <sphereGeometry args={[0.65, 24, 24]} />
          <meshStandardMaterial color="#55a84f" roughness={0.85} />
        </mesh>
        <mesh position={[-0.3, 0.55, 0.08]} castShadow>
          <sphereGeometry args={[0.42, 20, 20]} />
          <meshStandardMaterial color="#69b957" roughness={0.85} />
        </mesh>
        <mesh position={[0.32, 0.5, -0.08]} castShadow>
          <sphereGeometry args={[0.42, 20, 20]} />
          <meshStandardMaterial color="#438e42" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

/* =================================
   BUSH
================================= */

function Bush({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.3, 20, 20]} />
        <meshStandardMaterial color="#63a84e" roughness={0.9} />
      </mesh>
      <mesh position={[0.22, 0.17, 0.05]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#438d3d" roughness={0.9} />
      </mesh>
      <mesh position={[-0.2, 0.16, 0.08]} castShadow>
        <sphereGeometry args={[0.23, 16, 16]} />
        <meshStandardMaterial color="#75b85c" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* =================================
   WINDOW
================================= */

function Window({ position, size = [0.55, 0.65, 0.08] }) {
  const [w, h, d] = size;

  return (
    <group position={position}>
      {/* Frame */}
      <mesh castShadow>
        <boxGeometry args={[w + 0.12, h + 0.12, d]} />
        <meshStandardMaterial color={C.trim} roughness={0.5} />
      </mesh>

      {/* Glass */}
      <mesh position={[0, 0, d * 0.55]}>
        <boxGeometry args={[w, h, 0.025]} />
        <meshStandardMaterial
          color="#ffe6a3"
          emissive="#ffca65"
          emissiveIntensity={0.5}
          roughness={0.2}
        />
      </mesh>

      {/* Dividers */}
      <mesh position={[0, 0, d * 0.8]}>
        <boxGeometry args={[0.035, h, 0.035]} />
        <meshStandardMaterial color={C.trim} />
      </mesh>
      <mesh position={[0, 0, d * 0.8]}>
        <boxGeometry args={[w, 0.035, 0.035]} />
        <meshStandardMaterial color={C.trim} />
      </mesh>

      {/* Sill */}
      <mesh position={[0, -(h / 2) - 0.09, 0.07]} castShadow>
        <boxGeometry args={[w + 0.22, 0.06, 0.16]} />
        <meshStandardMaterial color="#e6dff0" roughness={0.7} />
      </mesh>
    </group>
  );
}

/* =================================
   HOUSE
================================= */

const WALL_W = 2.65;
const WALL_H = 2.3;
const WALL_D = 1.9;
const ROOF_ANGLE = 0.53;

function House() {
  const houseRef = useRef();

  // Triangular gable that fills the space under the roof
  const gableShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-WALL_W / 2, WALL_H);
    s.lineTo(WALL_W / 2, WALL_H);
    s.lineTo(0, 3.0);
    s.closePath();
    return s;
  }, []);

  useFrame((state) => {
    if (houseRef.current) {
      const t = state.clock.elapsedTime;
      houseRef.current.position.y = Math.sin(t * 0.8) * 0.02;
    }
  });

  return (
    <group ref={houseRef}>
      {/* Main body */}
      <mesh position={[0, WALL_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL_W, WALL_H, WALL_D]} />
        <meshStandardMaterial color={C.wall} roughness={0.8} />
      </mesh>

      {/* Base plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[WALL_W + 0.1, 0.2, WALL_D + 0.1]} />
        <meshStandardMaterial color="#e6dff0" roughness={0.85} />
      </mesh>

      {/* Gable fill */}
      <mesh position={[0, 0, -WALL_D / 2]} castShadow>
        <extrudeGeometry args={[gableShape, { depth: WALL_D, bevelEnabled: false }]} />
        <meshStandardMaterial color={C.wall} roughness={0.8} />
      </mesh>

      {/* Roof — left slope rises toward the ridge (+angle), right slope the opposite */}
      <mesh position={[-0.8, 2.68, 0]} rotation={[0, 0, ROOF_ANGLE]} castShadow>
        <boxGeometry args={[1.85, 0.17, 2.3]} />
        <meshStandardMaterial color={C.roofL} roughness={0.5} metalness={0.08} />
      </mesh>

      <mesh position={[0.8, 2.68, 0]} rotation={[0, 0, -ROOF_ANGLE]} castShadow>
        <boxGeometry args={[1.85, 0.17, 2.3]} />
        <meshStandardMaterial color={C.roofR} roughness={0.5} metalness={0.08} />
      </mesh>

      {/* Ridge cap */}
      <mesh position={[0, 3.2, 0]} castShadow>
        <boxGeometry args={[0.3, 0.14, 2.36]} />
        <meshStandardMaterial color={C.roofRidge} roughness={0.5} />
      </mesh>

      {/* Chimney */}
      <mesh position={[0.72, 3.05, -0.35]} castShadow>
        <boxGeometry args={[0.38, 1.1, 0.42]} />
        <meshStandardMaterial color={C.wall} roughness={0.8} />
      </mesh>
      <mesh position={[0.72, 3.62, -0.35]} castShadow>
        <boxGeometry args={[0.5, 0.12, 0.54]} />
        <meshStandardMaterial color={C.roofL} />
      </mesh>

      {/* Attic round window */}
      <group position={[0, 2.62, WALL_D / 2 + 0.01]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.06, 32]} />
          <meshStandardMaterial color={C.trim} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 32]} />
          <meshStandardMaterial
            color="#ffe6a3"
            emissive="#ffca65"
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* Ground-floor windows */}
      <Window position={[-0.85, 1.15, 0.97]} size={[0.55, 0.85, 0.08]} />
      <Window position={[0.85, 1.15, 0.97]} size={[0.55, 0.85, 0.08]} />

      {/* Door */}
      <mesh position={[0, 0.7, 0.98]} castShadow>
        <boxGeometry args={[0.62, 1.3, 0.1]} />
        <meshStandardMaterial color={C.door} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.7, 1.04]}>
        <boxGeometry args={[0.04, 1.15, 0.015]} />
        <meshStandardMaterial color="#8e542e" />
      </mesh>
      <mesh position={[0.21, 0.7, 1.07]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color="#d6b36b" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Door canopy */}
      <mesh position={[0, 1.5, 1.3]} castShadow>
        <boxGeometry args={[1.1, 0.08, 0.7]} />
        <meshStandardMaterial color={C.roofL} roughness={0.5} />
      </mesh>
      <mesh position={[-0.5, 0.78, 1.58]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.5, 10]} />
        <meshStandardMaterial color={C.trim} />
      </mesh>
      <mesh position={[0.5, 0.78, 1.58]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.5, 10]} />
        <meshStandardMaterial color={C.trim} />
      </mesh>

      {/* Porch lamp */}
      <mesh position={[0.5, 1.15, 1.02]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          color="#fff1c2"
          emissive="#ffd36b"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Steps */}
      <mesh position={[0, 0.1, 1.25]} receiveShadow castShadow>
        <boxGeometry args={[1.05, 0.14, 0.5]} />
        <meshStandardMaterial color="#e6dff0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.04, 1.52]} receiveShadow castShadow>
        <boxGeometry args={[1.25, 0.08, 0.45]} />
        <meshStandardMaterial color="#d9d2e7" roughness={0.8} />
      </mesh>

      {/* Stone path */}
      {[1.95, 2.2].map((z, i) => (
        <mesh key={z} position={[0, 0.02, z]} receiveShadow>
          <boxGeometry args={[0.7 - i * 0.1, 0.04, 0.2]} />
          <meshStandardMaterial color="#e6dff0" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* =================================
   FLOWER POT
================================= */

function FlowerPot({ position, bloom = "#f472b6" }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 0.32, 20]} />
        <meshStandardMaterial color="#f5eee5" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial color="#4c9a48" roughness={0.9} />
      </mesh>
      {[
        [0.08, 0.55, 0.06],
        [-0.09, 0.5, 0.05],
        [0.0, 0.58, -0.08]
      ].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color={bloom} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* =================================
   FLOATING SERVICE CARD
   Screen-space HTML (no `transform`), so the cards stay
   crisp, readable and are never skewed or oversized by the camera.
================================= */


function FloatingServiceCard({
  position,
  title,
  subtitle,
  monogram,
  color,
  delay = 0
}) {
  const ref = useRef();

  useFrame((state) => {
    if (!ref.current) return;

    const t = state.clock.elapsedTime + delay;

    ref.current.position.y =
      position[1] + Math.sin(t * 0.9) * 0.09;

    ref.current.rotation.z =
      Math.sin(t * 0.65) * 0.025;
  });

  return (
    <group ref={ref} position={position}>

      {/* Soft floating shadow */}
      <mesh position={[0, -0.045, -0.07]}>
        <planeGeometry args={[1.85, 0.72]} />
        <meshBasicMaterial
          color="#65528f"
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Premium card body */}
      <RoundedBox
        args={[1.85, 0.72, 0.09]}
        radius={0.09}
        smoothness={5}
        castShadow
      >
        <meshPhysicalMaterial
          color="#fffdfb"
          roughness={0.3}
          metalness={0.02}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
        />
      </RoundedBox>

      {/* Lavender accent strip */}
      <RoundedBox
        args={[0.045, 0.48, 0.025]}
        radius={0.02}
        smoothness={3}
        position={[-0.84, 0, 0.065]}
      >
        <meshBasicMaterial color={color} />
      </RoundedBox>

      {/* Icon background */}
      <mesh position={[-0.55, 0, 0.075]}>
        <circleGeometry args={[0.19, 40]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Service monogram */}
      <Text
        position={[-0.55, 0, 0.105]}
        fontSize={0.13}
        color="#514276"
        anchorX="center"
        anchorY="middle"
        depthOffset={-1}
      >
        {monogram}
      </Text>

      {/* Service title */}
      <Text
        position={[-0.27, 0.075, 0.075]}
        fontSize={0.155}
        color="#352b50"
        anchorX="left"
        anchorY="middle"
        maxWidth={1.0}
        depthOffset={-1}
      >
        {title}
      </Text>

      {/* Service subtitle */}
      <Text
        position={[-0.27, -0.13, 0.075]}
        fontSize={0.075}
        color="#92869f"
        anchorX="left"
        anchorY="middle"
        maxWidth={1.0}
        letterSpacing={0.5}
        depthOffset={-1}
      >
        {subtitle}
      </Text>

      {/* Small premium status indicator */}
      <mesh position={[0.73, 0.22, 0.08]}>
        <circleGeometry args={[0.035, 20]} />
        <meshBasicMaterial color="#83bd83" />
      </mesh>

    </group>
  );
}


/* =================================
   SCENE
================================= */

const SERVICES = [
  {
    title: "Plumbing",
    subtitle: "REPAIR & INSTALLATION",
    monogram: "PL",
    color: "#e6dcff",
    position: [-2.0, 3.1, 0.6],
    delay: 0
  },
  {
    title: "Electrical",
    subtitle: "SAFE & RELIABLE",
    monogram: "EL",
    color: "#fff0c9",
    position: [2.0, 3.0, 0.4],
    delay: 1
  },
  {
    title: "Beauty",
    subtitle: "PERSONAL CARE",
    monogram: "BE",
    color: "#ffe1ed",
    position: [-2.2, 1.0, 1.2],
    delay: 1.6
  },
  {
    title: "Cleaning",
    subtitle: "HOME CARE",
    monogram: "CL",
    color: "#dff3df",
    position: [2.3, 0.9, 1.2],
    delay: 2.2
  }
];

export function Scene({ baseYaw = -0.1, controlCamera = true }) {
  const rig = useRef();

  // Soft pointer parallax: the whole diorama turns slightly toward the cursor
  useFrame((state) => {
    if (!rig.current) return;
    const targetY = state.pointer.x * 0.25 + baseYaw;
    const targetX = -state.pointer.y * 0.05;
    rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, targetY, 0.05);
    rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, targetX, 0.05);
    if (controlCamera) state.camera.lookAt(0, 1.3, 0);
  });

  return (
    <group ref={rig}>
      {/* Platform */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.65, 2.65, 0.28, 96]} />
        <meshStandardMaterial color="#e5def4" roughness={0.45} metalness={0.05} />
      </mesh>

      <mesh position={[0, -0.09, 0]} receiveShadow>
        <cylinderGeometry args={[2.57, 2.57, 0.08, 96]} />
        <meshStandardMaterial color="#f5f0ff" roughness={0.6} />
      </mesh>

      {/* Glowing ring */}
      <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.62, 0.028, 16, 128]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#8b5cf6"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Grass */}
      <mesh position={[0, -0.025, 0]} receiveShadow>
        <cylinderGeometry args={[2.25, 2.25, 0.035, 96]} />
        <meshStandardMaterial color={C.grass} roughness={1} />
      </mesh>

      <House />

      {/* Trees */}
      <Tree position={[-1.85, -0.02, 0.1]} scale={0.8} phase={0} />
      <Tree position={[1.9, -0.02, -0.2]} scale={0.72} phase={1.4} />

      {/* Bushes */}
      <Bush position={[-1.3, 0, 1.1]} scale={0.8} />
      <Bush position={[-1.7, 0, 0.8]} scale={0.6} />
      <Bush position={[1.3, 0, 1.1]} scale={0.8} />
      <Bush position={[1.7, 0, 0.75]} scale={0.6} />

      {/* Flower pots */}
      <FlowerPot position={[-0.75, 0, 1.75]} bloom="#f472b6" />
      <FlowerPot position={[0.75, 0, 1.75]} bloom="#fbbf24" />

      {/* Service cards */}
      {SERVICES.map((s) => (
        <FloatingServiceCard key={s.title} {...s} />
      ))}
    </group>
  );
}

/* =================================
   CANVAS
================================= */

function HomeServiceScene() {
  return (
    <div className="home-3d-scene">
      <Canvas
        shadows="soft"
        camera={{ position: [3.4, 3.6, 9.4], fov: 34 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
      >
        {/* Lighting */}
        <ambientLight intensity={0.7} />

        <directionalLight
          position={[5, 8, 6]}
          intensity={2}
          color="#fff7ed"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0004}
        />

        <pointLight position={[-4, 4, 3]} intensity={25} color="#c4b5fd" />
        <pointLight position={[3, 3, 4]} intensity={15} color="#fde68a" />

        {/* Offline studio reflections (no HDR download needed) */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 5, 5]} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={1} color="#c4b5fd" position={[-6, 2, 2]} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={1} color="#fde68a" position={[6, 2, 2]} scale={[4, 6, 1]} />
        </Environment>

        <Scene />

        {/* Soft grounded shadow under the platform */}
        <ContactShadows
          position={[0, -0.41, 0]}
          opacity={0.35}
          scale={9}
          blur={2.6}
          far={2}
          color="#4c3a8a"
        />

        {/* Ambient floating dust */}
        <Sparkles
          count={36}
          scale={[7, 4.5, 5]}
          position={[0, 2, 0]}
          size={2.2}
          speed={0.35}
          opacity={0.7}
          color="#c4b5fd"
        />
      </Canvas>
    </div>
  );
}

export default HomeServiceScene;