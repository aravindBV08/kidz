import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore.js';
import { useT } from '../i18n/index.js';

const BUBBLES = ['🧸', '🎈', '⚽', '🧩', '🪁', '🎨'];

export default function Splash() {
  const { character, setScreen, reducedMotion } = useStore();
  const t = useT();
  const go = () => setScreen(character ? 'home' : 'character');
  useEffect(() => { const id = setTimeout(go, 2600); return () => clearTimeout(id); }, []); // eslint-disable-line

  return (
    <button type="button" onClick={go} className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-sun via-[#FFE29A] to-sky px-6 text-center">
      {BUBBLES.map((b, i) => (
        <motion.span key={b} aria-hidden className="absolute text-5xl"
          style={{ left: `${8 + i * 16}%`, top: `${12 + ((i * 37) % 60)}%` }}
          animate={reducedMotion ? {} : { y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 2.4 + i * 0.3, repeat: Infinity, ease: 'easeInOut' }}>{b}</motion.span>
      ))}
      <motion.div initial={{ scale: 0.4, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}
        className="grid h-40 w-40 place-items-center rounded-full bg-white text-8xl shadow-soft">
        <motion.span animate={reducedMotion ? {} : { rotate: [0, 12, -12, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>👶</motion.span>
      </motion.div>
      <h1 className="mt-8 text-4xl font-bold leading-tight text-plum sm:text-5xl">Koushik Kidzz<br />Playing Zone</h1>
      <p className="mt-3 text-xl font-medium text-plum/80">{t('tagline')}</p>
      <p className="absolute bottom-[calc(2rem+var(--safe-bottom))] rounded-full bg-white/80 px-5 py-2 text-lg font-semibold">{t('tapStart')}</p>
    </button>
  );
}
