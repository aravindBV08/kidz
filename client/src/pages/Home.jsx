import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore.js';
import { useT } from '../i18n/index.js';
import { categories } from '../data/catalog.js';
import { startMusic } from '../lib/audio.js';
import StageCanvas from '../components/StageCanvas.jsx';
import CategoryButton from '../components/CategoryButton.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import ItemGrid from '../components/ItemGrid.jsx';
import SettingsModal from '../components/SettingsModal.jsx';

function RoundTool({ label, active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={active}
      className={`pointer-events-auto grid h-12 w-12 place-items-center rounded-full text-2xl shadow-pop transition-colors ${active ? 'bg-sun' : 'bg-white/95'}`}>
      {children}
    </button>
  );
}

export default function Home() {
  const { category, setCategory, currentItem, stop, autoRotate, sound, night, music, toggle } = useStore();
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const [settings, setSettings] = useState(false);

  useEffect(() => {
    if (!music || !sound) return undefined;
    return startMusic();
  }, [music, sound]);

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <section className="relative min-h-0 flex-1 overflow-hidden">
        <StageCanvas />

        {/* round category buttons */}
        <nav aria-label="Categories" className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between gap-1 px-3 pt-[calc(0.75rem+var(--safe-top))] sm:justify-center sm:gap-4">
          {categories.map((c) => (
            <div key={c.id} className="pointer-events-auto">
              <CategoryButton cat={c} active={c.id === category} onClick={() => setCategory(c.id)} />
            </div>
          ))}
        </nav>

        {/* tools */}
        <div className="pointer-events-none absolute right-3 top-[calc(7.5rem+var(--safe-top))] z-10 flex flex-col gap-2">
          <RoundTool label={t('autoRotate')} active={autoRotate} onClick={() => toggle('autoRotate')}>🔄</RoundTool>
          <RoundTool label={t('sound')} active={sound} onClick={() => toggle('sound')}>{sound ? '🔊' : '🔇'}</RoundTool>
          <RoundTool label={t('night')} active={night} onClick={() => toggle('night')}>{night ? '🌙' : '☀️'}</RoundTool>
          <RoundTool label={t('settings')} onClick={() => setSettings(true)}>⚙️</RoundTool>
        </div>

        {/* now playing */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
          <AnimatePresence mode="wait">
            {currentItem ? (
              <motion.div key={currentItem.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
                className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-full bg-white px-4 py-2 shadow-soft" role="status">
                <span className="text-2xl" aria-hidden>{currentItem.emoji}</span>
                <span className="truncate text-lg font-bold">{t('playing')}: {currentItem.name} <span aria-hidden>⭐</span></span>
              </motion.div>
            ) : (
              <p className="pointer-events-none rounded-full bg-white/80 px-4 py-2 text-base font-semibold">👆 {t('drag')}</p>
            )}
          </AnimatePresence>
          {currentItem && (
            <button type="button" onClick={stop} className="pointer-events-auto h-12 shrink-0 rounded-full bg-coral px-5 text-lg font-bold text-white shadow-pop active:scale-95">⏹ {t('stop')}</button>
          )}
        </div>
      </section>

      <BottomSheet expanded={expanded} setExpanded={setExpanded}>
        <ItemGrid onPick={() => setExpanded(false)} />
      </BottomSheet>

      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </div>
  );
}
