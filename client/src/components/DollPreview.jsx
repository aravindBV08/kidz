import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import ProceduralDoll from '../models/ProceduralDoll.jsx';

function Spinner({ character }) {
  const g = useRef();
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.9; });
  return <group ref={g} position={[0, -1, 0]}><ProceduralDoll character={character} action="idle" /></group>;
}

// Live rotating 3D preview used on the character-select cards.
export default function DollPreview({ character }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.7, 4.4], fov: 38 }} className="pointer-events-none">
      <hemisphereLight args={['#fff', '#cde', 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <Spinner character={character} />
    </Canvas>
  );
}
