import { useStore } from '../store/useStore.js';

export const LANGS = [
  { id: 'en', label: 'English' },
  { id: 'te', label: 'తెలుగు' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'kn', label: 'ಕನ್ನಡ' },
];

// Add a key here, then use t('key'). Missing translations fall back to English.
const dict = {
  en: { chooseChar: 'Who is playing?', boy: 'Boy', girl: 'Girl', garden: 'Garden', house: 'House', farm: 'Farm Land', school: 'School', temple: 'Temple',
    search: 'Search toys', all: 'All', favourites: 'Favourites', recent: 'Recent', playing: 'Playing', stop: 'Stop', settings: 'Settings', language: 'Language',
    sound: 'Sound', music: 'Music', night: 'Night mode', reduceMotion: 'Calm motion', changeChar: 'Change player', autoRotate: 'Spin', gate: 'Grown-ups only:',
    close: 'Close', empty: 'Nothing here yet', loading: 'Loading', tapStart: 'Tap to start', tagline: 'Pick a toy. Watch the fun!', drag: 'Drag to look around' },
  te: { chooseChar: 'ఎవరు ఆడుతున్నారు?', boy: 'అబ్బాయి', girl: 'అమ్మాయి', garden: 'తోట', house: 'ఇల్లు', farm: 'పొలం', school: 'బడి', temple: 'గుడి',
    search: 'బొమ్మలు వెతకండి', all: 'అన్నీ', favourites: 'ఇష్టమైనవి', recent: 'ఇటీవల', playing: 'ఆడుతోంది', stop: 'ఆపు', settings: 'సెట్టింగ్స్', language: 'భాష',
    sound: 'శబ్దం', music: 'సంగీతం', night: 'రాత్రి మోడ్', reduceMotion: 'తక్కువ కదలిక', changeChar: 'ఆటగాడిని మార్చు', autoRotate: 'తిప్పు', gate: 'పెద్దలకు మాత్రమే:',
    close: 'మూసివేయి', empty: 'ఇక్కడ ఏమీ లేదు', loading: 'లోడ్ అవుతోంది', tapStart: 'మొదలుపెట్టడానికి తాకండి' },
  hi: { chooseChar: 'कौन खेल रहा है?', boy: 'लड़का', girl: 'लड़की', garden: 'बगीचा', house: 'घर', farm: 'खेत', school: 'स्कूल', temple: 'मंदिर',
    search: 'खिलौने खोजें', all: 'सभी', favourites: 'पसंदीदा', recent: 'हाल के', playing: 'खेल रहा है', stop: 'रुको', settings: 'सेटिंग्स', language: 'भाषा',
    sound: 'आवाज़', music: 'संगीत', night: 'रात मोड', reduceMotion: 'कम गति', changeChar: 'खिलाड़ी बदलें', autoRotate: 'घुमाओ', gate: 'सिर्फ बड़ों के लिए:',
    close: 'बंद करें', empty: 'यहाँ अभी कुछ नहीं', loading: 'लोड हो रहा है', tapStart: 'शुरू करने के लिए टैप करें' },
  kn: { chooseChar: 'ಯಾರು ಆಡುತ್ತಿದ್ದಾರೆ?', boy: 'ಹುಡುಗ', girl: 'ಹುಡುಗಿ', garden: 'ತೋಟ', house: 'ಮನೆ', farm: 'ಹೊಲ', school: 'ಶಾಲೆ', temple: 'ದೇವಸ್ಥಾನ',
    search: 'ಆಟಿಕೆ ಹುಡುಕಿ', all: 'ಎಲ್ಲಾ', favourites: 'ಇಷ್ಟವಾದವು', recent: 'ಇತ್ತೀಚಿನ', playing: 'ಆಡುತ್ತಿದೆ', stop: 'ನಿಲ್ಲಿಸು', settings: 'ಸೆಟ್ಟಿಂಗ್ಸ್', language: 'ಭಾಷೆ',
    sound: 'ಶಬ್ದ', music: 'ಸಂಗೀತ', night: 'ರಾತ್ರಿ ಮೋಡ್', reduceMotion: 'ಕಡಿಮೆ ಚಲನೆ', changeChar: 'ಆಟಗಾರನನ್ನು ಬದಲಿಸಿ', autoRotate: 'ತಿರುಗಿಸು', gate: 'ಹಿರಿಯರಿಗೆ ಮಾತ್ರ:',
    close: 'ಮುಚ್ಚಿ', empty: 'ಇಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ', loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ', tapStart: 'ಪ್ರಾರಂಭಿಸಲು ಒತ್ತಿ' },
};

export function useT() {
  const lang = useStore((s) => s.lang);
  return (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;
}
