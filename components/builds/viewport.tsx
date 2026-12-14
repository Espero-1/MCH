'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Grid, Center } from '@react-three/drei';
import * as THREE from 'three';
import type { BuildDoc } from '@/lib/builds/model';
import { getBlockDef, parseKey } from '@/lib/builds/model';

export type ToolMode = 'place' | 'remove' | 'replace' | 'pick';

export interface HoverInfo {
  key: string;
  x: number;
  y: number;
  z: number;
}

interface ViewportProps {
  doc: BuildDoc;
  tool: ToolMode;
  activeBlock: string;
  showGrid: boolean;
  selectedKey: string | null;
  onHover: (info: HoverInfo | null) => void;
  /** Called with (targetKey, faceNormalKeyOrNull). targetKey is the voxel clicked; faceKey is the empty voxel in front of the clicked face. */
  onEdit: (clickedKey: string, faceKey: string | null, clickedBlock: string) => void;
}

const FACES = [
  { dir: [1, 0, 0], axis: 'x' as const, sign: 1 },
  { dir: [-1, 0, 0], axis: 'x' as const, sign: -1 },
  { dir: [0, 1, 0], axis: 'y' as const, sign: 1 },
  { dir: [0, -1, 0], axis: 'y' as const, sign: -1 },
  { dir: [0, 0, 1], axis: 'z' as const, sign: 1 },
  { dir: [0, 0, -1], axis: 'z' as const, sign: -1 },
];

const MAX_BUILD_SIZE = 64;

function VoxelMesh({
  position,
  color,
  selected,
  onPointerOver,
  onPointerOut,
  onClick,
}: {
  position: [number, number, number];
  color: string;
  selected: boolean;
  onPointerOver: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut: () => void;
  onClick: (e: ThreeEvent<MouseEvent>) => void;
}) {
  return (
    <mesh
      position={position}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        roughness={0.9}
        metalness={0.05}
        transparent={selected}
        opacity={selected ? 0.7 : 1}
      />
      {selected && <Edges />}
    </mesh>
  );
}

function Edges() {
  return (
    <lineSegments>
      <edgesGeometry args={[new THREE.BoxGeometry(1.001, 1.001, 1.001)]} />
      <lineBasicMaterial color="#FFFFFF" linewidth={2} />
    </lineSegments>
  );
}

export function BuildViewport({
  doc,
  tool,
  activeBlock,
  showGrid,
  selectedKey,
  onHover,
  onEdit,
}: ViewportProps) {
  const blockMap = useMemo(() => doc.blocks, [doc.blocks]);
  const voxelList = useMemo(
    () =>
      Object.entries(blockMap).map(([key, block]) => {
        const { x, y, z } = parseKey(key);
        return { key, x, y, z, block };
      }),
    [blockMap]
  );

  // Ghost preview position (placement target for place tool)
  const [ghost, setGhost] = useState<{ x: number; y: number; z: number } | null>(null);

  const handleVoxelPointerOver = (key: string, x: number, y: number, z: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover({ key, x, y, z });
    if (tool === 'place' || tool === 'replace') {
      // show ghost at face position computed during click; simple highlight here
      setGhost(null);
    }
  };

  const handleVoxelClick = (key: string, x: number, y: number, z: number, block: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onEdit(key, null, block);
  };

  const handleGroundClick = (e: ThreeEvent<MouseEvent>) => {
    if (tool !== 'place') return;
    const plane = e.object;
    if (!(plane instanceof THREE.Mesh)) return;
    const point = e.point;
    const gx = Math.floor(point.x + 0.5);
    const gz = Math.floor(point.z + 0.5);
    onEdit('', null, '__ground__' + gx + ',' + 0 + ',' + gz);
  };

  return (
    <Canvas
      camera={{ position: [12, 12, 12], fov: 50, near: 0.1, far: 500 }}
      shadows
      className="touch-none"
      dpr={[1, 2]}
    >
      <color attach="background" args={['#0d1512']} />
      <fog attach="fog" args={['#0d1512', 60, 140]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[20, 30, 10]} intensity={1.1} castShadow />
      <hemisphereLight intensity={0.35} groundColor="#1a2620" />

      {showGrid && (
        <Grid
          position={[0, -0.5, 0]}
          args={[MAX_BUILD_SIZE, MAX_BUILD_SIZE]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#3a4a42"
          sectionSize={8}
          sectionThickness={1.2}
          sectionColor="#4F6F5E"
          fadeDistance={70}
          fadeStrength={1.2}
          infiniteGrid={false}
        />
      )}

      {/* Clickable ground plane for placing the first block at y=0 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, 0]}
        onClick={handleGroundClick}
        onPointerOver={() => onHover(null)}
        visible
      >
        <planeGeometry args={[MAX_BUILD_SIZE, MAX_BUILD_SIZE]} />
        <meshStandardMaterial color="#131d18" roughness={1} transparent opacity={0.35} />
      </mesh>

      {voxelList.map(({ key, x, y, z, block }) => {
        const def = getBlockDef(block);
        return (
          <VoxelMesh
            key={key}
            position={[x, y, z]}
            color={def.color}
            selected={selectedKey === key}
            onPointerOver={handleVoxelPointerOver(key, x, y, z)}
            onPointerOut={() => onHover(null)}
            onClick={handleVoxelClick(key, x, y, z, block)}
          />
        );
      })}

      {ghost && (
        <mesh position={[ghost.x, ghost.y, ghost.z]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={getBlockDef(activeBlock).color}
            transparent
            opacity={0.45}
          />
        </mesh>
      )}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={4}
        maxDistance={80}
        maxPolarAngle={Math.PI / 2 + 0.35}
        target={[0, 1, 0]}
      />
      <Center bottom={false}>{null}</Center>
    </Canvas>
  );
}
