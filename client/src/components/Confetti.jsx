import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store/useStore.js';

const N = 36;
const COLORS = ['#FFC83D', '#FF7A6B', '#7CC8F5', '#8EDDB0', '#C79CFF'].map((c) => new THREE.Color(c));
const dummy = new THREE.Object3D();

// Little burst of stars every time an item is tapped.
export default function Confetti() {
  const token = useStore((s) => s.playToken);
  const reduced = useStore((s) => s.reducedMotion);
  const mesh = useRef();
  const st = useRef({ t: 99, p: [], v: [] });

  useEffect(() => {
    if (!token || reduced) return;
    const s = st.current;
    s.t = 0;
    s.p = Array.from({ length: N }, () => new THREE.Vector3(1.4, 1.6, 0.4));
    s.v = Array.from({ length: N }, () => new THREE.Vector3((Math.random() - 0.3) * 3.2, Math.random() * 3 + 2, (Math.random() - 0.5) * 3));
    for (let i = 0; i < N; i++) mesh.current?.setColorAt(i, COLORS[i % COLORS.length]);
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [token, reduced]);

  useFrame((_, dt) => {
    const m = mesh.current, s = st.current;
    if (!m) return;
    if (s.t > 1.5) { m.visible = false; return; }
    m.visible = true;
    s.t += dt;
    for (let i = 0; i < N; i++) {
      s.v[i].y -= 7 * dt;
      s.p[i].addScaledVector(s.v[i], dt);
      dummy.position.copy(s.p[i]);
      dummy.rotation.set(s.t * 5 + i, s.t * 3, 0);
      dummy.scale.setScalar(Math.max(0, 1 - s.t / 1.5) * 0.16);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, N]} visible={false} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
