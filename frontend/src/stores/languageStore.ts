import { create } from 'zustand';

export type Language = 'hi' | 'en';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (hindiText: string, englishText: string) => string;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: (localStorage.getItem('jan_samvad_admin_lang') as Language) || 'hi',

  setLanguage: (lang: Language) => {
    localStorage.setItem('jan_samvad_admin_lang', lang);
    set({ language: lang });
  },

  toggleLanguage: () => {
    const nextLang = get().language === 'hi' ? 'en' : 'hi';
    localStorage.setItem('jan_samvad_admin_lang', nextLang);
    set({ language: nextLang });
  },

  t: (hindiText: string, englishText: string) => {
    return get().language === 'hi' ? hindiText : englishText;
  },
}));
