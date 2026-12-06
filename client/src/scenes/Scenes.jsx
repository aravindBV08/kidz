import { useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { modelUrl } from '../lib/config.js';
import { useAssetExists } from '../hooks/useAssetExists.js';
import SafeBoundary from '../components/SafeBoundary.jsx';

// ---------- helpers ----------
const rand = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
const ring = (n, rMin, rMax, seed, skip = 0) => {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r() * 0.3;
    const d = rMin + r() * (rMax - rMin);
    return { p: [Math.cos(a) * d, 0, Math.sin(a) * d], r: r() * 6, s: 0.8 + r() * 0.6 };
  }).filter((_, i) => i >= skip);
};

/** One draw call for many copies of the same shape (instancing). */
function Scatter({ items, y = 0, children, color }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.p[0], y + (it.y || 0), it.p[2]);
      o.rotation.set(0, it.r || 0, 0);
      o.scale.setScalar(it.s || 1);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items, y]);
  return (
    <instancedMesh ref={ref} args={[null, null, items.length]} castShadow receiveShadow>
      {children}
      <meshStandardMaterial color={color} roughness={0.6} />
    </instancedMesh>
  );
}

const Tree = ({ p, s = 1, leaf = '#5FCB6B' }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.18, 0.26, 1.4, 10]} /><meshStandardMaterial color="#9A6B43" /></mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 1.7 + i * 0.7, 0]} castShadow><coneGeometry args={[1.15 - i * 0.28, 1.2, 14]} /><meshStandardMaterial color={leaf} roughness={0.7} /></mesh>
    ))}
  </group>
);

const Ground = ({ color, stage }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><circleGeometry args={[16, 48]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
    <mesh position={[0, 0.02, 0]} receiveShadow><cylinderGeometry args={[4.6, 4.8, 0.16, 48]} /><meshStandardMaterial color={stage} roughness={0.9} /></mesh>
  </>
);

// ---------- scenes ----------
function Garden() {
  const flowers = useMemo(() => ring(70, 5.4, 9, 11), []);
  const trees = useMemo(() => ring(9, 8, 11, 5), []);
  const fence = useMemo(() => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return { p: [Math.cos(a) * 7, 0.35, Math.sin(a) * 7], r: -a, s: 1 }; }), []);
  return (
    <group>
      <Ground color="#8EDD7A" stage="#B4EE9C" />
      {trees.map((t, i) => <Tree key={i} p={t.p} s={t.s * 1.1} leaf={i % 3 ? '#5FCB6B' : '#8AD94F'} />)}
      <Scatter items={fence} color="#FFF3D6"><boxGeometry args={[0.7, 0.7, 0.12]} /></Scatter>
      <Scatter items={flowers.filter((_, i) => i % 3 === 0)} y={0.25} color="#FF7FB0"><sphereGeometry args={[0.16, 10, 10]} /></Scatter>
      <Scatter items={flowers.filter((_, i) => i % 3 === 1)} y={0.25} color="#FFD84D"><sphereGeometry args={[0.16, 10, 10]} /></Scatter>
      <Scatter items={flowers.filter((_, i) => i % 3 === 2)} y={0.25} color="#B58CFF"><sphereGeometry args={[0.16, 10, 10]} /></Scatter>
    </group>
  );
}

function House() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><circleGeometry args={[9, 48]} /><meshStandardMaterial color="#E9C99B" roughness={0.9} /></mesh>
      {/* single-sided walls: invisible from outside while you orbit */}
      <mesh position={[0, 3, -8]} receiveShadow><planeGeometry args={[18, 6]} /><meshStandardMaterial color="#FFD9E4" /></mesh>
      <mesh position={[-8, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[18, 6]} /><meshStandardMaterial color="#D9F0FF" /></mesh>
      <mesh position={[8, 3, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[18, 6]} /><meshStandardMaterial color="#E4FFD9" /></mesh>
      <mesh position={[0, 3, 8]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[18, 6]} /><meshStandardMaterial color="#FFF2C9" /></mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow><cylinderGeometry args={[4.4, 4.4, 0.08, 48]} /><meshStandardMaterial color="#FF8FA3" /></mesh>
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[3.2, 3.2, 0.06, 48]} /><meshStandardMaterial color="#FFC83D" /></mesh>
      {/* window */}
      <RoundedBox args={[3, 2.4, 0.15]} radius={0.06} position={[-3, 3.4, -7.9]}><meshStandardMaterial color="#9AD8FF" emissive="#9AD8FF" emissiveIntensity={0.25} /></RoundedBox>
      {/* shelf with blocks */}
      <RoundedBox args={[3.4, 2.4, 0.9]} radius={0.08} position={[3.5, 1.2, -7.4]} castShadow><meshStandardMaterial color="#C68B59" /></RoundedBox>
      {['#FF7A6B', '#FFC83D', '#7CC8F5', '#8EDDB0'].map((c, i) => (
        <RoundedBox key={c} args={[0.6, 0.6, 0.6]} radius={0.1} position={[2.4 + i * 0.75, 2.75, -7.3]} castShadow><meshStandardMaterial color={c} /></RoundedBox>
      ))}
      {/* beanbags */}
      {[[-5.5, 0.5, -3, '#7CC8F5'], [5.6, 0.5, 2.5, '#FF9FD0'], [-5, 0.5, 4, '#8EDDB0']].map(([x, y, z, c], i) => (
        <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[0.75, 20, 16]} /><meshStandardMaterial color={c} /></mesh>
      ))}
    </group>
  );
}

function Farm() {
  const rows = useMemo(() => Array.from({ length: 5 }, (_, r) => Array.from({ length: 14 }, (_, i) => ({ p: [-7 + i * 1.05, 0, -9 - r * 1.2], r: 0, s: 0.9 + ((i * 7 + r * 3) % 5) * 0.06 }))).flat(), []);
  const trees = useMemo(() => ring(6, 8, 11, 21), []);
  return (
    <group>
      <Ground color="#C9E36E" stage="#E4F29A" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -11]} receiveShadow><planeGeometry args={[16, 8]} /><meshStandardMaterial color="#A9784C" /></mesh>
      <Scatter items={rows} y={0.45} color="#5FCB6B"><coneGeometry args={[0.3, 0.9, 8]} /></Scatter>
      {trees.map((t, i) => <Tree key={i} p={t.p} s={1.2} leaf="#7DDB5A" />)}
      {/* tractor */}
      <group position={[-6.5, 0, 3.5]} rotation={[0, 0.6, 0]}>
        <RoundedBox args={[2, 0.9, 1.1]} radius={0.15} position={[0, 0.9, 0]} castShadow><meshStandardMaterial color="#FF6B5B" /></RoundedBox>
        <RoundedBox args={[0.9, 0.9, 1]} radius={0.15} position={[-0.5, 1.7, 0]} castShadow><meshStandardMaterial color="#FFD84D" /></RoundedBox>
        {[[-0.7, 0.55, 0.7, 0.55], [0.8, 0.4, 0.7, 0.4], [-0.7, 0.55, -0.7, 0.55], [0.8, 0.4, -0.7, 0.4]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[r, r, 0.3, 20]} /><meshStandardMaterial color="#3B2A5A" /></mesh>
        ))}
      </group>
      {/* hay bales */}
      {[[6, 0.45, 4], [7.2, 0.45, 2.8], [6.6, 1.3, 3.4]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.6, 0.6, 1, 20]} /><meshStandardMaterial color="#F2C94C" /></mesh>
      ))}
      <mesh position={[9, 7, -12]}><sphereGeometry args={[1.4, 20, 20]} /><meshBasicMaterial color="#FFF0A0" toneMapped={false} /></mesh>
    </group>
  );
}

function School() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><circleGeometry args={[11, 48]} /><meshStandardMaterial color="#FFE9A8" roughness={0.9} /></mesh>
      <mesh position={[0, 3, -8]} receiveShadow><planeGeometry args={[22, 6]} /><meshStandardMaterial color="#CFE8FF" /></mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow><cylinderGeometry args={[4.6, 4.6, 0.08, 48]} /><meshStandardMaterial color="#8EDDB0" /></mesh>
      {/* blackboard */}
      <RoundedBox args={[6.4, 2.8, 0.2]} radius={0.08} position={[0, 3.2, -7.8]}><meshStandardMaterial color="#2F6B4F" /></RoundedBox>
      <mesh position={[-1.5, 3.6, -7.68]}><boxGeometry args={[1.5, 0.08, 0.02]} /><meshBasicMaterial color="#fff" /></mesh>
      <mesh position={[0.4, 3.1, -7.68]}><boxGeometry args={[2.6, 0.08, 0.02]} /><meshBasicMaterial color="#FFE27A" /></mesh>
      {/* desks */}
      {[[-6, -3], [-6, 1.5], [6, -3], [6, 1.5]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, x > 0 ? -0.5 : 0.5, 0]}>
          <RoundedBox args={[1.8, 0.14, 1]} radius={0.05} position={[0, 1, 0]} castShadow><meshStandardMaterial color="#E7B26B" /></RoundedBox>
          {[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].map(([a, b], j) => <mesh key={j} position={[a, 0.5, b]}><cylinderGeometry args={[0.05, 0.05, 1, 8]} /><meshStandardMaterial color="#8A8A9A" /></mesh>)}
          <RoundedBox args={[0.5, 0.1, 0.65]} radius={0.04} position={[0.4, 1.12, 0]} rotation={[0, 0.2, 0]}><meshStandardMaterial color={['#FF7A6B', '#7CC8F5', '#FFC83D', '#C79CFF'][i]} /></RoundedBox>
        </group>
      ))}
      {/* globe */}
      <group position={[-3.6, 0, -6]}>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.35, 0.45, 1, 12]} /><meshStandardMaterial color="#8B5E3C" /></mesh>
        <mesh position={[0, 1.5, 0]} castShadow><sphereGeometry args={[0.6, 24, 20]} /><meshStandardMaterial color="#4FA8FF" /></mesh>
      </group>
      <mesh position={[3.8, 1.1, -6.6]} castShadow><boxGeometry args={[2.4, 2.2, 0.9]} /><meshStandardMaterial color="#C68B59" /></mesh>
    </group>
  );
}

function Temple({ night }) {
  const marigolds = useMemo(() => ring(50, 4.9, 6.2, 31), []);
  const diyas = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ p: [-3.2 + i * 0.8, 0, 3.9] })), []);
  return (
    <group>
      <Ground color="#EBD9C2" stage="#F8EBD8" />
      {/* rangoli */}
      {['#FF7A6B', '#FFC83D', '#7CC8F5', '#C79CFF'].map((c, i) => (
        <mesh key={c} position={[0, 0.115 + i * 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[3.4 - i * 0.7, 3.8 - i * 0.7, 40, 1]} /><meshStandardMaterial color={c} /></mesh>
      ))}
      {/* stepped shrine */}
      {[0, 1, 2, 3].map((i) => (
        <RoundedBox key={i} args={[7 - i * 1.3, 0.9, 3.2 - i * 0.4]} radius={0.1} position={[0, 0.5 + i * 0.9, -8.5]} castShadow><meshStandardMaterial color={['#F4CFA0', '#F1B27A', '#EE9A64', '#FFC83D'][i]} /></RoundedBox>
      ))}
      {/* pillars + bell frame */}
      {[-3.6, 3.6].map((x) => <mesh key={x} position={[x, 2, -2.6]} castShadow><cylinderGeometry args={[0.3, 0.38, 4, 16]} /><meshStandardMaterial color="#E8C9A0" /></mesh>)}
      <RoundedBox args={[8, 0.45, 0.6]} radius={0.12} position={[0, 4.1, -2.6]} castShadow><meshStandardMaterial color="#F1B27A" /></RoundedBox>
      <mesh position={[0, 3.2, -2.6]} castShadow><coneGeometry args={[0.45, 0.8, 16, 1, true]} /><meshStandardMaterial color="#FFC83D" metalness={0.4} roughness={0.35} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 3.85, -2.6]}><cylinderGeometry args={[0.03, 0.03, 0.6, 6]} /><meshStandardMaterial color="#888" /></mesh>
      {/* diyas */}
      {diyas.map((d, i) => (
        <group key={i} position={d.p}>
          <mesh position={[0, 0.2, 0]} castShadow><sphereGeometry args={[0.2, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#C8643B" side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.08, 10, 10]} /><meshBasicMaterial color="#FFD25A" toneMapped={false} /></mesh>
          {night && <pointLight position={[0, 0.5, 0]} intensity={0.6} distance={3} color="#FFB347" />}
        </group>
      ))}
      <Scatter items={marigolds} y={0.2} color="#FFA928"><sphereGeometry args={[0.17, 10, 10]} /></Scatter>
      {ring(5, 8.5, 11, 9).map((t, i) => <Tree key={i} p={t.p} s={1.1} leaf="#6BD07A" />)}
    </group>
  );
}

const SCENES = { garden: Garden, house: House, farm: Farm, school: School, temple: Temple };

// Drop `env_<category>.glb` (e.g. env_garden.glb) into /assets/models to replace the procedural scene.
function EnvGLB({ category }) {
  const { scene } = useGLTF(modelUrl(`env_${category}.glb`), true);
  const s = useMemo(() => { const c = scene.clone(true); c.traverse((o) => { if (o.isMesh) o.receiveShadow = o.castShadow = true; }); return c; }, [scene]);
  return <primitive object={s} />;
}

export default function Scene({ category, night }) {
  const Proc = SCENES[category] || Garden;
  const hasGLB = useAssetExists(modelUrl(`env_${category}.glb`));
  const fallback = <Proc night={night} />;
  return hasGLB ? <SafeBoundary fallback={fallback}><EnvGLB category={category} /></SafeBoundary> : fallback;
}
