import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store/useStore.js';
import { useAssetExists } from '../hooks/useAssetExists.js';
import { modelUrl } from '../lib/config.js';
import ProceduralDoll from '../models/ProceduralDoll.jsx';
import GLBDoll from '../models/GLBDoll.jsx';
import SafeBoundary from './SafeBoundary.jsx';

export const ITEM_POS = new THREE.Vector3(2.2, 0, 0);
const HOME = new THREE.Vector3(0, 0, 0.4);
const FRONT_SPOT = new THREE.Vector3(1.1, 0, 0.5);

// Where the doll stands for an item: on it (seat/top) or beside it (front).
export function anchorFor(item) {
  if (!item) return HOME;
  return ['seat', 'top'].includes(item.dollAnchor) ? ITEM_POS : FRONT_SPOT;
}

/**
 * The doll lives at the centre of the stage.
 * Tap an item -> walk to its anchor (smooth) -> crossfade to the item's action.
 * Stop -> walk back to the centre and idle.
 */
export default function DollCharacter() {
  const character = useStore((s) => s.character) || 'boy';
  const item = useStore((s) => s.currentItem);
  const reduced = useStore((s) => s.reducedMotion);
  const group = useRef();
  const [action, setAction] = useState('wave'); // greet on arrival
  const actionRef = useRef('wave');
  const greeting = useRef(true);
  const glbOk = useAssetExists(modelUrl(`doll_${character}.glb`));

  useEffect(() => {
    if (glbOk) useGLTF.preload(modelUrl(`doll_${character}.glb`));
  }, [glbOk, character]);

  useEffect(() => {
    const id = setTimeout(() => { greeting.current = false; }, 3000);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => { if (item) greeting.current = false; }, [item]);

  const change = (a) => {
    if (a !== actionRef.current) { actionRef.current = a; setAction(a); }
  };

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const target = anchorFor(item);
    const to = target.clone().sub(g.position);
    to.y = 0;
    const dist = to.length();
    const arrived = dist < 0.08;
    if (!arrived) {
      const step = Math.min(dist, (reduced ? 6 : 2.4) * dt);
      g.position.addScaledVector(to.normalize(), step);
      const yaw = Math.atan2(to.x, to.z);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, yaw, 1 - Math.exp(-dt * 10));
      change('walk');
    } else {
      // face the camera-ish / item once there
      const faceYaw = item ? (item.dollAnchor === 'front' ? 0.9 : 0) : 0;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, faceYaw, 1 - Math.exp(-dt * 6));
      change(item ? item.animation : greeting.current ? 'wave' : 'idle');
    }
  });

  const placeholder = <ProceduralDoll character={character} action={action} />;
  return (
    <group ref={group} position={HOME.toArray()}>
      {glbOk ? (
        <SafeBoundary fallback={placeholder}>
          <GLBDoll character={character} action={action} />
        </SafeBoundary>
      ) : placeholder}
    </group>
  );
}
