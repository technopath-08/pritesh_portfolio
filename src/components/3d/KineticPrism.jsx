import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

const PRISM_PILLARS = [
  {
    key: 'Analytics & Data',
    shortLabel: 'Data',
    position: [-0.46, 0.32, 0.18],
  },
  {
    key: 'AI & ML Literacy',
    shortLabel: 'AI/ML',
    position: [0.46, 0.16, -0.22],
  },
  {
    key: 'Product & Growth',
    shortLabel: 'Product',
    position: [0.0, -0.44, 0.14],
  },
];

function createChamferedPrismGeometry() {
  const shape = new THREE.Shape();
  const radius = 1.05;
  const sides = 6;

  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 1.15,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.16,
    bevelSegments: 2,
    curveSegments: 1,
  });

  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function PrismAssembly({
  isMotionEnabled,
  activePillar,
  onSelectPillar,
  isContainerHovered,
}) {
  const groupRef = useRef(null);
  const nodeRefs = useRef([]);
  const elapsedRef = useRef(0);
  const [hoveredNodeKey, setHoveredNodeKey] = useState(null);

  const prismGeometry = useMemo(() => createChamferedPrismGeometry(), []);
  const edgesGeometry = useMemo(
    () => new THREE.EdgesGeometry(prismGeometry, 18),
    [prismGeometry]
  );

  const strutGeometries = useMemo(() => {
    const pairs = [
      [0, 1],
      [1, 2],
      [2, 0],
    ];
    return pairs.map(([a, b]) => {
      const start = new THREE.Vector3(...PRISM_PILLARS[a].position);
      const end = new THREE.Vector3(...PRISM_PILLARS[b].position);
      return new THREE.BufferGeometry().setFromPoints([start, end]);
    });
  }, []);

  const effectivePillar = hoveredNodeKey || activePillar;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (isMotionEnabled) {
      elapsedRef.current += delta;
    }

    if (groupRef.current) {
      const baseRotY = elapsedRef.current * 0.24;
      const pointerTiltX = isContainerHovered ? -state.pointer.y * 0.28 : 0.14;
      const pointerTiltY = isContainerHovered ? state.pointer.x * 0.32 : 0;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointerTiltX,
        0.08
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        baseRotY + pointerTiltY,
        0.08
      );
      groupRef.current.position.y = isMotionEnabled
        ? Math.sin(elapsedRef.current * 1.1) * 0.06
        : 0;
    }

    PRISM_PILLARS.forEach((pillar, idx) => {
      const mesh = nodeRefs.current[idx];
      if (!mesh) return;

      const isActive = effectivePillar === pillar.key;
      const isDimmed = Boolean(effectivePillar) && !isActive;

      const bobOffset = isMotionEnabled
        ? Math.sin(elapsedRef.current * 1.6 + idx * 2.1) * 0.045
        : 0;

      mesh.position.set(
        pillar.position[0],
        pillar.position[1] + bobOffset,
        pillar.position[2]
      );

      const targetScale = isActive ? 1.42 : isDimmed ? 0.82 : 1.0;
      const nextScale = THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.12);
      mesh.scale.setScalar(nextScale);

      if (isMotionEnabled) {
        mesh.rotation.y += delta * (isActive ? 1.1 : 0.45);
        mesh.rotation.x += delta * 0.25;
      }

      const material = mesh.material;
      if (material) {
        const targetEmissive = isActive ? 1.65 : isDimmed ? 0.18 : 0.45;
        material.emissiveIntensity = THREE.MathUtils.lerp(
          material.emissiveIntensity,
          targetEmissive,
          0.12
        );
      }
    });
  });

  return (
    <group ref={groupRef} scale={0.92}>
      {/* Frosted chamfered glass outer prism */}
      <mesh geometry={prismGeometry} renderOrder={2}>
        <meshPhysicalMaterial
          color="#d4d4d8"
          transmission={0.85}
          roughness={0.15}
          thickness={0.6}
          ior={1.46}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.92}
          depthWrite={false}
        />
      </mesh>

      {/* Architectural 1px edge wireframe in #27272A */}
      <lineSegments geometry={edgesGeometry} renderOrder={3}>
        <lineBasicMaterial color="#27272A" />
      </lineSegments>

      {/* Subtle internal struts linking the 3 pillars */}
      {strutGeometries.map((geo, idx) => (
        <line key={idx} geometry={geo}>
          <lineBasicMaterial color="#BC9C74" transparent opacity={0.32} />
        </line>
      ))}

      {/* 3 Suspended Kinetic Bronze core nodes: Data, AI/ML, Product */}
      {PRISM_PILLARS.map((pillar, idx) => (
        <mesh
          key={pillar.key}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          position={pillar.position}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredNodeKey(pillar.key);
            onSelectPillar?.(pillar.key);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredNodeKey(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectPillar?.(
              activePillar === pillar.key ? null : pillar.key
            );
          }}
        >
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            color="#BC9C74"
            emissive="#BC9C74"
            emissiveIntensity={0.45}
            roughness={0.22}
            metalness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function KineticPrism({
  isMotionEnabled = true,
  activePillar = null,
  onSelectPillar,
}) {
  const [isHovered, setIsHovered] = useState(false);

  const activeNodeMeta = PRISM_PILLARS.find((p) => p.key === activePillar);

  return (
    <div
      className="relative w-full h-full min-h-[360px] flex flex-col justify-between select-none"
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 pointer-events-none">
        <span className="font-mono text-[11px] tracking-wider uppercase text-[#A1A1AA]">
          Kinetic Prism
        </span>
        <span className="font-mono text-[11px] text-bronze">
          {activeNodeMeta ? activeNodeMeta.key : 'Data • AI/ML • Product'}
        </span>
      </div>

      {/* Interactive 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0.15, 4.15], fov: 40 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 5, 4]} intensity={1.35} color="#F4F4F5" />
          <pointLight position={[-3, -2, 3]} intensity={0.9} color="#BC9C74" />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#F4F4F5"
              scale={[5, 2, 1]}
              position={[0, 4, 3]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#BC9C74"
              scale={[4, 2, 1]}
              position={[-4, -1, 2]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.2}
              color="#A1A1AA"
              scale={3}
              position={[4, 0, -2]}
              target={[0, 0, 0]}
            />
          </Environment>

          <PrismAssembly
            isMotionEnabled={isMotionEnabled}
            activePillar={activePillar}
            onSelectPillar={onSelectPillar}
            isContainerHovered={isHovered}
          />
        </Canvas>
      </div>

      {/* Bottom Interactive Node Pills */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-5 pb-4 pt-2 pointer-events-auto">
        <div className="flex items-center gap-1.5 flex-wrap">
          {PRISM_PILLARS.map((pillar) => {
            const isActive = activePillar === pillar.key;
            return (
              <button
                key={pillar.key}
                type="button"
                onMouseEnter={() => onSelectPillar?.(pillar.key)}
                onMouseLeave={() => onSelectPillar?.(null)}
                onClick={() =>
                  onSelectPillar?.(isActive ? null : pillar.key)
                }
                className={`px-2.5 py-1 rounded-md font-mono text-[11px] border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-bronze/15 border-bronze text-bronze'
                    : 'bg-obsidian/70 border-zinc-border text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-zinc-border'
                }`}
              >
                {pillar.shortLabel}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] text-[#A1A1AA]/70 hidden sm:inline">
          Hover to tilt
        </span>
      </div>
    </div>
  );
}
