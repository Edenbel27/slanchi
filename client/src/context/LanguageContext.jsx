import { createContext, useContext, useState, useEffect } from 'react';
import { translations, LANGUAGES } from './i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('slanchi_lang') || localStorage.getItem('herspace_lang') || 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLang(code) {
    setLang(code);
    localStorage.setItem('slanchi_lang', code);
    document.documentElement.lang = code;
  }

  const t = (key, vars = {}) => {
    let str = translations[lang]?.[key] ?? translations['en']?.[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, v);
    });
    return str;
  };

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
