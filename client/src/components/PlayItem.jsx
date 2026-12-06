import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox, useGLTF } from '@react-three/drei';
import { useStore } from '../store/useStore.js';
import { useAssetExists } from '../hooks/useAssetExists.js';
import { modelUrl } from '../lib/config.js';
import { ITEM_POS } from './DollCharacter.jsx';
import SafeBoundary from './SafeBoundary.jsx';

const PALETTE = ['#FF7A6B', '#FFC83D', '#7CC8F5', '#8EDDB0', '#C79CFF', '#FF9FD0', '#FFA94D'];
const colorFor = (id) => PALETTE[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

// Scale-in "spawn" so a new item pops into the scene.
function useSpawn(ref, key) {
  const t = useRef(0);
  useEffect(() => { t.current = 0; }, [key]);
  useFrame((_, dt) => {
    t.current = Math.min(1, t.current + dt * 2.5);
    const e = 1 - Math.pow(1 - t.current, 3);
    const s = e + Math.sin(e * Math.PI) * 0.18; // overshoot
    if (ref.current) ref.current.scale.setScalar(s);
  });
}

const Mat = ({ color, ...p }) => <meshStandardMaterial color={color} roughness={0.55} {...p} />;

/** Colourful primitive stand-in used when no GLB exists yet. */
function Placeholder({ item }) {
  const root = useRef();
  const mover = useRef();
  const c = colorFor(item.id);
  const a = item.animation;
  useSpawn(root, item.id);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = mover.current;
    if (!m) return;
    if (a === 'swing') m.rotation.z = Math.sin(t * 3) * 0.28;
    else if (a === 'seesaw') m.rotation.z = Math.sin(t * 3) * 0.25;
    else if (a === 'spin') m.rotation.y = t * 1.5;
    else if (['kick_ball', 'throw', 'bat_ball'].includes(a)) m.position.y = 0.45 + Math.abs(Math.sin(t * 4)) * 0.7;
    else { m.rotation.y = Math.sin(t) * 0.4; m.position.y = 0.5 + Math.sin(t * 2.5) * 0.05; }
  });

  let shape;
  if (a === 'swing') {
    shape = (
      <group>
        {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 1.1, 0]} rotation={[0, 0, x * 0.12]} castShadow><cylinderGeometry args={[0.07, 0.07, 2.2, 10]} /><Mat color="#8B5E3C" /></mesh>)}
        <mesh position={[0, 2.15, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.07, 1.8, 10]} /><Mat color="#8B5E3C" /></mesh>
        <group ref={mover} position={[0, 2.15, 0]}>
          {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, -0.85, 0]}><cylinderGeometry args={[0.02, 0.02, 1.7, 6]} /><Mat color="#444" /></mesh>)}
          <RoundedBox args={[0.9, 0.1, 0.4]} radius={0.04} position={[0, -1.7, 0]} castShadow><Mat color={c} /></RoundedBox>
        </group>
      </group>
    );
  } else if (a === 'slide') {
    shape = (
      <group>
        <RoundedBox args={[0.9, 0.08, 2.2]} radius={0.03} position={[0, 0.9, 0.4]} rotation={[0.62, 0, 0]} castShadow><Mat color={c} /></RoundedBox>
        <RoundedBox args={[0.9, 1.9, 0.5]} radius={0.08} position={[0, 0.95, -0.7]} castShadow><Mat color="#7CC8F5" /></RoundedBox>
      </group>
    );
  } else if (a === 'seesaw') {
    shape = (
      <group>
        <mesh position={[0, 0.3, 0]} castShadow><coneGeometry args={[0.4, 0.6, 3]} /><Mat color="#7CC8F5" /></mesh>
        <group ref={mover} position={[0, 0.6, 0]}><RoundedBox args={[3, 0.12, 0.5]} radius={0.05} castShadow><Mat color={c} /></RoundedBox></group>
      </group>
    );
  } else if (a === 'spin') {
    shape = (
      <group ref={mover} position={[0, 0.25, 0]}>
        <mesh castShadow><cylinderGeometry args={[1.2, 1.2, 0.18, 32]} /><Mat color={c} /></mesh>
        <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /><Mat color="#eee" /></mesh>
      </group>
    );
  } else if (['kick_ball', 'throw', 'bat_ball'].includes(a)) {
    shape = <mesh ref={mover} position={[0, 0.45, 0]} castShadow><sphereGeometry args={[0.4, 24, 24]} /><Mat color={c} /></mesh>;
  } else {
    shape = (
      <group ref={mover} position={[0, 0.5, 0]}>
        <RoundedBox args={[0.95, 0.95, 0.95]} radius={0.22} smoothness={4} castShadow><Mat color={c} /></RoundedBox>
      </group>
    );
  }

  return (
    <group ref={root}>
      {shape}
      <Html center position={[0, 2.6, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-plum shadow-soft">
          {item.emoji} {item.name}
        </div>
      </Html>
    </group>
  );
}

function GLBItem({ item }) {
  const ref = useRef();
  const { scene } = useGLTF(modelUrl(item.model), true);
  const clone = useMemo(() => {
    const s = scene.clone(true);
    s.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return s;
  }, [scene]);
  useSpawn(ref, item.id);
  return <group ref={ref}><primitive object={clone} /></group>;
}

export default function PlayItem() {
  const item = useStore((s) => s.currentItem);
  const exists = useAssetExists(item ? modelUrl(item.model) : '/__none__');
  if (!item) return null;
  const placeholder = <Placeholder key={item.id} item={item} />;
  return (
    <group position={ITEM_POS.toArray()}>
      {exists ? <SafeBoundary key={item.id} fallback={placeholder}><GLBItem key={item.id} item={item} /></SafeBoundary> : placeholder}
    </group>
  );
}
