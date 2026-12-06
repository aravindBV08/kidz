import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore.js';
import { LANGS, useT } from '../i18n/index.js';

function Toggle({ label, on, onClick }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick}
      className="flex h-14 w-full items-center justify-between rounded-2xl bg-white px-4 text-lg font-semibold shadow-pop">
      <span>{label}</span>
      <span className={`flex h-8 w-14 items-center rounded-full p-1 transition-colors ${on ? 'bg-mint' : 'bg-plum/20'}`}>
        <span className={`h-6 w-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : ''}`} />
      </span>
    </button>
  );
}

// Simple parental gate: a grown-up sum before settings open.
export default function SettingsModal({ onClose }) {
  const t = useT();
  const { lang, setLang, music, reducedMotion, toggle, setScreen } = useStore();
  const [ok, setOk] = useState(false);
  const gate = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 6), b = 6 + Math.floor(Math.random() * 6);
    const answers = [...new Set([a * b, a * b + a, a * b - b, a * b + 10])].sort(() => Math.random() - 0.5);
    return { a, b, answers };
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-plum/50 p-4" role="dialog" aria-modal="true" aria-label={t('settings')}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-[2rem] bg-cloud p-5 shadow-soft">
        <h2 className="mb-4 text-2xl font-bold">⚙️ {t('settings')}</h2>
        {!ok ? (
          <div>
            <p className="mb-3 text-lg font-semibold">{t('gate')} {gate.a} × {gate.b} = ?</p>
            <div className="grid grid-cols-2 gap-3">
              {gate.answers.map((n) => (
                <button key={n} type="button" onClick={() => n === gate.a * gate.b && setOk(true)} className="h-14 rounded-2xl bg-white text-xl font-bold shadow-pop active:scale-95">{n}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-lg font-semibold">{t('language')}</p>
            <div className="grid grid-cols-2 gap-2">
              {LANGS.map((l) => (
                <button key={l.id} type="button" onClick={() => setLang(l.id)} aria-pressed={lang === l.id}
                  className={`h-12 rounded-2xl text-lg font-semibold ${lang === l.id ? 'bg-plum text-white' : 'bg-white shadow-pop'}`}>{l.label}</button>
              ))}
            </div>
            <Toggle label={`🎵 ${t('music')}`} on={music} onClick={() => toggle('music')} />
            <Toggle label={`🌿 ${t('reduceMotion')}`} on={reducedMotion} onClick={() => toggle('reducedMotion')} />
            <button type="button" onClick={() => { setScreen('character'); onClose(); }} className="h-14 w-full rounded-2xl bg-sun text-lg font-bold shadow-pop">🧒 {t('changeChar')}</button>
          </div>
        )}
        <button type="button" onClick={onClose} className="mt-4 h-14 w-full rounded-2xl bg-plum text-lg font-bold text-white">{t('close')}</button>
      </motion.div>
    </div>
  );
}
