import { useMemo, useState } from 'react';
import { useStore } from '../store/useStore.js';
import { useT } from '../i18n/index.js';
import { itemById, itemsByCategory } from '../data/catalog.js';
import { playItemSound } from '../lib/audio.js';

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-12 shrink-0 rounded-full px-5 text-base font-semibold transition-colors ${active ? 'bg-plum text-white' : 'bg-white text-plum shadow-pop'}`}
    >
      {children}
    </button>
  );
}

export default function ItemGrid({ onPick }) {
  const t = useT();
  const { category, currentItem, favorites, recent, sound, playItem, toggleFavorite } = useStore();
  const [filter, setFilter] = useState('all'); // all | fav | recent
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    let base = filter === 'fav' ? favorites.map((id) => itemById[id]).filter(Boolean)
      : filter === 'recent' ? recent.map((id) => itemById[id]).filter(Boolean)
      : itemsByCategory(category);
    if (filter !== 'all') base = base.filter((i) => i.category === category);
    const s = q.trim().toLowerCase();
    return s ? base.filter((i) => i.name.toLowerCase().includes(s)) : base;
  }, [filter, favorites, recent, category, q]);

  const pick = (item) => {
    playItem(item);
    if (sound) playItemSound(item);
    onPick?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 px-4 pb-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{t('search')}</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`🔍 ${t('search')}`}
            className="h-12 w-full rounded-full border-0 bg-white px-5 text-base font-medium text-plum shadow-pop placeholder:text-plum/50 focus:outline-none focus:ring-4 focus:ring-sky"
          />
        </label>
      </div>
      <div className="scroll-hide flex gap-2 overflow-x-auto px-4 pb-3">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>{t('all')}</Chip>
        <Chip active={filter === 'fav'} onClick={() => setFilter('fav')}>❤️ {t('favourites')}</Chip>
        <Chip active={filter === 'recent'} onClick={() => setFilter('recent')}>🕒 {t('recent')}</Chip>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1rem+var(--safe-bottom))]">
        {list.length === 0 ? (
          <p className="py-10 text-center text-lg font-medium text-plum/70">🧸 {t('empty')}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((item) => {
              const active = currentItem?.id === item.id;
              const fav = favorites.includes(item.id);
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => pick(item)}
                    aria-pressed={active}
                    className={`flex min-h-[6.25rem] w-full flex-col items-center justify-center gap-1 rounded-3xl p-2 pt-3 text-center transition-transform active:scale-95 ${active ? 'bg-sun shadow-pop ring-4 ring-plum' : 'bg-white shadow-pop'}`}
                  >
                    <span className="text-4xl leading-none" aria-hidden>{item.emoji}</span>
                    <span className="line-clamp-2 text-[13px] font-semibold leading-4">{item.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={`${fav ? 'Remove' : 'Add'} ${item.name} ${fav ? 'from' : 'to'} favourites`}
                    aria-pressed={fav}
                    className="absolute -right-1 -top-1 grid h-11 w-11 place-items-center text-xl"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-base shadow">{fav ? '❤️' : '🤍'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
