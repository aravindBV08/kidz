import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { modelUrl } from '../lib/config.js';

// Real Blender doll. Both dolls share one skeleton + action names (see /blender/README.md).
// If an action named like the item's `animation` is missing, we fall back to happy_jump, then idle.
const GLBDoll = forwardRef(function GLBDoll({ character = 'boy', action = 'idle', ...props }, ref) {
  const url = modelUrl(`doll_${character}.glb`);
  const group = useRef();
  const { scene, animations } = useGLTF(url, true); // true -> Draco decoder from CDN
  const { actions } = useAnimations(animations, group);
  const current = useRef(null);

  const play = (name) => {
    const next = actions[name] || actions.happy_jump || actions.idle;
    if (!next || next === current.current) return;
    next.reset().fadeIn(0.4).play(); // crossfade 0.4s
    current.current?.fadeOut(0.4);
    current.current = next;
  };

  useImperativeHandle(ref, () => ({ setAction: play }));
  useEffect(() => { play(action); }, [action, actions]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); }, [scene]);

  return <group ref={group} {...props}><primitive object={scene} /></group>;
});

export default GLBDoll;
