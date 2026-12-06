import { useStore } from './store/useStore.js';
import Splash from './pages/Splash.jsx';
import CharacterSelect from './pages/CharacterSelect.jsx';
import Home from './pages/Home.jsx';

export default function App() {
  const screen = useStore((s) => s.screen);
  const reduced = useStore((s) => s.reducedMotion);
  const lang = useStore((s) => s.lang);
  return (
    <div className={`h-[100dvh] w-full overflow-hidden ${reduced ? 'reduced' : ''}`} lang={lang}>
      {screen === 'splash' && <Splash />}
      {screen === 'character' && <CharacterSelect />}
      {screen === 'home' && <Home />}
    </div>
  );
}
