import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { pose } from './poses.js';

const LOOKS = {
  boy:  { skin: '#FFD3B0', hair: '#5A3A2A', top: '#4FA8FF', bottom: '#2F4B9B', accent: '#FFC83D' },
  girl: { skin: '#FFD3B0', hair: '#3B2A5A', top: '#FF7FB0', bottom: '#B24BD9', accent: '#FF5F7E' },
};

const lerp = THREE.MathUtils.lerp;

// Cute stylised doll built from primitives. Same API as the GLB doll:
//   ref.current.setAction('walk')  -> smooth crossfade to the new motion.
const ProceduralDoll = forwardRef(function ProceduralDoll({ character = 'boy', action = 'idle', speed = 1, ...props }, ref) {
  const L = LOOKS[character] || LOOKS.boy;
  const act = useRef(action);
  const parts = useRef({});
  const cur = useRef({ armL: [0, 0, 0], armR: [0, 0, 0], legL: 0, legR: 0, y: 0, tiltZ: 0, tiltX: 0, headY: 0 });
  const clock = useRef(0);
  act.current = action;
  useImperativeHandle(ref, () => ({ setAction: (a) => { act.current = a; } }));

  useFrame((_, dt) => {
    clock.current += dt * speed;
    const tgt = pose(act.current, clock.current);
    const k = 1 - Math.exp(-dt * 9); // ~0.4s blend
    const c = cur.current;
    c.armL = c.armL.map((v, i) => lerp(v, tgt.armL[i], k));
    c.armR = c.armR.map((v, i) => lerp(v, tgt.armR[i], k));
    ['legL', 'legR', 'y', 'tiltZ', 'tiltX', 'headY'].forEach((key) => { c[key] = lerp(c[key], tgt[key], k); });
    const p = parts.current;
    if (!p.root) return;
    p.root.position.y = c.y;
    p.root.rotation.set(c.tiltX, 0, c.tiltZ);
    p.armL.rotation.set(c.armL[0], 0, c.armL[2]);
    p.armR.rotation.set(c.armR[0], 0, c.armR[2]);
    p.legL.rotation.x = c.legL;
    p.legR.rotation.x = c.legR;
    p.head.rotation.y = c.headY;
  });

  const set = (name) => (el) => { if (el) parts.current[name] = el; };
  const dark = '#3B2A5A';

  return (
    <group {...props}>
      <group ref={set('root')}>
        {/* body */}
        <RoundedBox args={[0.62, 0.62, 0.42]} radius={0.2} smoothness={4} position={[0, 0.78, 0]} castShadow><meshStandardMaterial color={L.top} roughness={0.6} /></RoundedBox>
        <RoundedBox args={[0.64, 0.2, 0.44]} radius={0.09} smoothness={3} position={[0, 0.5, 0]} castShadow><meshStandardMaterial color={L.bottom} roughness={0.6} /></RoundedBox>
        {character === 'girl' && (
          <mesh position={[0, 0.5, 0]} castShadow><coneGeometry args={[0.52, 0.45, 20]} /><meshStandardMaterial color={L.bottom} roughness={0.6} /></mesh>
        )}
        {/* head */}
        <group ref={set('head')} position={[0, 1.4, 0]}>
          <mesh castShadow><sphereGeometry args={[0.46, 28, 24]} /><meshStandardMaterial color={L.skin} roughness={0.55} /></mesh>
          <mesh position={[0, 0.12, -0.04]} castShadow><sphereGeometry args={[0.49, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshStandardMaterial color={L.hair} roughness={0.7} /></mesh>
          {character === 'girl' && [-1, 1].map((x) => (
            <group key={x}>
              <mesh position={[x * 0.46, 0.0, 0]} castShadow><sphereGeometry args={[0.17, 16, 16]} /><meshStandardMaterial color={L.hair} /></mesh>
              <mesh position={[x * 0.4, 0.2, 0.05]}><sphereGeometry args={[0.09, 12, 12]} /><meshStandardMaterial color={L.accent} /></mesh>
            </group>
          ))}
          {character === 'boy' && <mesh position={[0, 0.5, 0.05]} castShadow><sphereGeometry args={[0.14, 12, 12]} /><meshStandardMaterial color={L.hair} /></mesh>}
          {/* face */}
          {[-1, 1].map((x) => (
            <group key={x}>
              <mesh position={[x * 0.16, 0.02, 0.41]}><sphereGeometry args={[0.055, 12, 12]} /><meshStandardMaterial color={dark} /></mesh>
              <mesh position={[x * 0.27, -0.12, 0.36]}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color="#FF8F8F" transparent opacity={0.6} /></mesh>
            </group>
          ))}
          <mesh position={[0, -0.12, 0.43]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.07, 0.016, 8, 16, Math.PI]} /><meshStandardMaterial color={dark} /></mesh>
        </group>
        {/* arms (pivot at shoulder) */}
        {[['armL', -1], ['armR', 1]].map(([n, x]) => (
          <group key={n} ref={set(n)} position={[x * 0.42, 1.0, 0]}>
            <RoundedBox args={[0.2, 0.5, 0.2]} radius={0.09} position={[x * 0.03, -0.22, 0]} castShadow><meshStandardMaterial color={L.top} /></RoundedBox>
            <mesh position={[x * 0.03, -0.5, 0]} castShadow><sphereGeometry args={[0.12, 14, 14]} /><meshStandardMaterial color={L.skin} /></mesh>
          </group>
        ))}
        {/* legs (pivot at hip) */}
        {[['legL', -1], ['legR', 1]].map(([n, x]) => (
          <group key={n} ref={set(n)} position={[x * 0.17, 0.42, 0]}>
            <RoundedBox args={[0.22, 0.4, 0.22]} radius={0.1} position={[0, -0.2, 0]} castShadow><meshStandardMaterial color={L.skin} /></RoundedBox>
            <RoundedBox args={[0.26, 0.14, 0.34]} radius={0.06} position={[0, -0.42, 0.04]} castShadow><meshStandardMaterial color={L.accent} /></RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
});

export default ProceduralDoll;
