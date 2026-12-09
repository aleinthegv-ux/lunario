import React, { createContext, useContext, useEffect } from 'react';
import type { CountryCode } from '../lib/calendar';
import { LANG_META, STRINGS, type Lang, type Strings } from './strings';

interface I18nContextValue {
  lang: Lang;
  locale: string;
  country: CountryCode;
  t: (key: keyof Strings) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  const meta = LANG_META[lang];
  const dict = STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = dict.pageTitle;
  }, [lang, dict.pageTitle]);

  const value: I18nContextValue = {
    lang,
    locale: meta.locale,
    country: meta.country,
    t: (key) => dict[key],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useT must be used inside I18nProvider');
  }
  return ctx;
}
