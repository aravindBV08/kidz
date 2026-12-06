import { motion } from 'framer-motion';
import { useT } from '../i18n/index.js';
import { useStore } from '../store/useStore.js';

// Round category button. Active state: lifts, grows a thick ring in the category colour and bounces once.
export default function CategoryButton({ cat, active, onClick }) {
  const t = useT();
  const reduced = useStore((s) => s.reducedMotion);
  const label = t(cat.id);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className="group flex w-[4.25rem] shrink-0 flex-col items-center gap-1 focus:outline-none sm:w-20"
    >
      <motion.span
        animate={active && !reduced ? { y: [0, -8, 0], scale: 1.1 } : { y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 14 }}
        className="grid h-14 w-14 place-items-center rounded-full text-3xl shadow-pop sm:h-16 sm:w-16"
        style={{
          background: active ? cat.color : '#FFFFFF',
          boxShadow: active ? `0 0 0 4px #fff, 0 0 0 8px ${cat.color}, 0 8px 18px rgba(59,42,90,.25)` : '0 5px 0 rgba(59,42,90,.16)',
        }}
      >
        <span aria-hidden>{cat.emoji}</span>
      </motion.span>
      <span className={`max-w-full truncate rounded-full px-2 text-[13px] font-semibold leading-5 ${active ? 'bg-plum text-white' : 'bg-white/80 text-plum'}`}>{label}</span>
    </button>
  );
}
