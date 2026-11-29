import { createContext, useContext } from 'react';
import { translate } from '../lib/locale.js';

export const LanguageContext = createContext('en');
export const useLocale = () => useContext(LanguageContext);
const translateEnglish = text => text;
const translateIndonesian = text => translate('id', text);
export const useCopy = () => useLocale() === 'id' ? translateIndonesian : translateEnglish;
