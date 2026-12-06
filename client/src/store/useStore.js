import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncFavorite, trackPlay } from '../lib/api.js';

export const useStore = create(
  persist(
    (set, get) => ({
      // ---- persisted
      character: null, // 'boy' | 'girl'
      lang: 'en',
      favorites: [],
      recent: [],
      sound: true,
      music: false,
      night: false,
      reducedMotion: false,
      // ---- session
      screen: 'splash', // splash | character | home
      category: 'garden',
      currentItem: null,
      playToken: 0, // bumps on every tap so effects (confetti, sound) retrigger
      autoRotate: false,

      setScreen: (screen) => set({ screen }),
      chooseCharacter: (character) => set({ character, screen: 'home' }),
      setCategory: (category) => set({ category, currentItem: null }),
      setLang: (lang) => set({ lang }),
      toggle: (key) => set((s) => ({ [key]: !s[key] })),

      playItem: (item) => {
        const { recent, character } = get();
        set({
          currentItem: item,
          playToken: get().playToken + 1,
          recent: [item.id, ...recent.filter((id) => id !== item.id)].slice(0, 12),
        });
        trackPlay(item, character || 'boy');
      },
      stop: () => set({ currentItem: null }),

      toggleFavorite: (id) => {
        const has = get().favorites.includes(id);
        set({ favorites: has ? get().favorites.filter((f) => f !== id) : [id, ...get().favorites] });
        syncFavorite(id, !has);
      },
    }),
    {
      name: 'kkpz-v1',
      partialize: (s) => ({
        character: s.character, lang: s.lang, favorites: s.favorites, recent: s.recent,
        sound: s.sound, music: s.music, night: s.night, reducedMotion: s.reducedMotion,
      }),
    },
  ),
);
