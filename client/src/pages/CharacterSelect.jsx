import { motion } from 'framer-motion';
import { useStore } from '../store/useStore.js';
import { useT } from '../i18n/index.js';
import DollPreview from '../components/DollPreview.jsx';

const OPTIONS = [
  { id: 'boy', bg: 'from-[#BFE6FF] to-[#7CC8F5]', emoji: '👦' },
  { id: 'girl', bg: 'from-[#FFD3EA] to-[#FF9FD0]', emoji: '👧' },
];

export default function CharacterSelect() {
  const { chooseCharacter, character, setScreen } = useStore();
  const t = useT();
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-cloud to-[#FFF1C9] px-4 pb-[calc(1.5rem+var(--safe-bottom))] pt-[calc(1.5rem+var(--safe-top))]">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t('chooseChar')}</h1>
        {character && <button type="button" onClick={() => setScreen('home')} className="h-12 rounded-full bg-white px-5 text-lg font-semibold shadow-pop">{t('close')}</button>}
      </div>
      <div className="mx-auto grid min-h-0 w-full max-w-3xl flex-1 grid-cols-2 gap-4">
        {OPTIONS.map((o, i) => (
          <motion.button
            key={o.id}
            type="button"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 * i, type: 'spring', stiffness: 200, damping: 16 }}
            onClick={() => chooseCharacter(o.id)}
            aria-label={t(o.id)}
            className={`relative flex min-h-0 flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b ${o.bg} shadow-soft active:scale-[0.98] ${character === o.id ? 'ring-8 ring-plum' : ''}`}
          >
            <div className="min-h-0 flex-1"><DollPreview character={o.id} /></div>
            <span className="m-3 rounded-full bg-white py-3 text-2xl font-bold shadow-pop">{o.emoji} {t(o.id)}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
