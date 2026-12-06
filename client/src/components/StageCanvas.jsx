import { Suspense, lazy } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useProgress } from '@react-three/drei';
import { useStore } from '../store/useStore.js';
import { useT } from '../i18n/index.js';
import DollCharacter from './DollCharacter.jsx';
import PlayItem from './PlayItem.jsx';
import Confetti from './Confetti.jsx';
import { SKY } from '../scenes/sky.js';

// Scenes are code-split + lazy loaded; their GLBs (if any) report through useProgress.
const Scene = lazy(() => import('../scenes/Scenes.jsx'));

function LoadingBar() {
  const { active, progress } = useProgress();
  const t = useT();
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto w-56 -translate-y-1/2 rounded-3xl bg-white/90 p-4 text-center shadow-soft" role="status">
      <p className="mb-2 font-semibold">{t('loading')}… {Math.round(progress)}%</p>
      <div className="h-3 overflow-hidden rounded-full bg-sky/40"><div className="h-full rounded-full bg-sun transition-all" style={{ width: `${progress}%` }} /></div>
    </div>
  );
}

export default function StageCanvas() {
  const category = useStore((s) => s.category);
  const night = useStore((s) => s.night);
  const autoRotate = useStore((s) => s.autoRotate);
  const reduced = useStore((s) => s.reducedMotion);
  const [day, dark] = SKY[category] || SKY.garden;
  const bg = night ? dark : day;
  const indoor = category === 'house' || category === 'school';

  return (
    <div className="absolute inset-0" style={{ background: bg }}>
      <Canvas
        shadows
        dpr={[1, 2]} // cap pixel ratio at 2 for phones
        camera={{ position: [0, 3.4, 9.2], fov: 42, near: 0.1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        aria-label="3D play stage. Drag to rotate, pinch to zoom."
      >
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, indoor ? 20 : 16, indoor ? 36 : 34]} />
        <hemisphereLight args={[night ? '#6C7BFF' : '#FFFFFF', night ? '#2A1F3D' : '#B7E4A6', night ? 0.5 : 0.9]} />
        <directionalLight
          castShadow
          position={[6, 10, 6]}
          intensity={night ? 0.5 : 1.6}
          color={night ? '#9AA8FF' : '#FFF4DD'}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9}
          shadow-bias={-0.0004}
        />
        <Environment resolution={64}>
          {/* procedural studio lights: no HDR download, works offline */}
          <Lightformer intensity={2} position={[0, 5, -6]} scale={[10, 3, 1]} />
          <Lightformer intensity={1.2} position={[-6, 2, 3]} scale={[3, 6, 1]} color="#FFE2B8" />
          <Lightformer intensity={1.2} position={[6, 2, 3]} scale={[3, 6, 1]} color="#BFE6FF" />
        </Environment>

        <Suspense fallback={null}>
          <Scene category={category} night={night} />
          <DollCharacter />
          <PlayItem />
          <Confetti />
        </Suspense>

        <OrbitControls
          makeDefault
          target={[0, 1, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minPolarAngle={0.45}
          maxPolarAngle={1.5}
          minDistance={4.5}
          maxDistance={14}
          autoRotate={autoRotate && !reduced}
          autoRotateSpeed={1.6}
        />
      </Canvas>
      <LoadingBar />
    </div>
  );
}
