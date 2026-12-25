import { createContext, useContext } from "react";

const UiLanguage = createContext({
  locale: "en-IN",
  translate: (text: string) => text,
});

export const UiLanguageProvider = UiLanguage.Provider;
export const useUiLanguage = () => useContext(UiLanguage);
