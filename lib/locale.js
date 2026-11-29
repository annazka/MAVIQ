import indonesian from './indonesian.js';

export function translate(language, text) {
  if (language !== 'id' || typeof text !== 'string') return text;
  const key = text.trim();
  return Object.hasOwn(indonesian, key) ? text.replace(key, indonesian[key]) : text;
}
