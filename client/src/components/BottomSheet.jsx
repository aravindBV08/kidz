import { motion } from 'framer-motion';
import { useStore } from '../store/useStore.js';

// Mobile: draggable bottom sheet (drag the handle or tap it). Desktop (lg): fixed side panel.
export default function BottomSheet({ expanded, setExpanded, children }) {
  const night = useStore((s) => s.night);
  const reduced = useStore((s) => s.reducedMotion);
  return (
    <motion.aside
      initial={false}
      animate={{ height: expanded ? '80dvh' : '42dvh' }}
      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 34 }}
      className={`relative z-10 flex w-full shrink-0 flex-col rounded-t-[2rem] shadow-[0_-10px_30px_rgba(59,42,90,.2)] lg:!h-full lg:w-[26rem] lg:rounded-none lg:rounded-l-[2rem] xl:w-[30rem] ${night ? 'bg-[#40306A] text-white' : 'bg-cloud'}`}
    >
      <motion.button
        type="button"
        onClick={() => setExpanded(!expanded)}
        onPanEnd={(_, info) => {
          if (info.offset.y < -30) setExpanded(true);
          if (info.offset.y > 30) setExpanded(false);
        }}
        aria-label={expanded ? 'Collapse toy list' : 'Expand toy list'}
        className="flex h-9 w-full shrink-0 touch-none items-center justify-center lg:hidden"
      >
        <span className="h-1.5 w-14 rounded-full bg-plum/30" />
      </motion.button>
      <div className="hidden h-4 lg:block" />
      {children}
    </motion.aside>
  );
}
