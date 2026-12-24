export const sites = {
  en: { origin: 'https://juliopalencia.com', worker: 'juliopalencia' },
  es: { origin: 'https://es.juliopalencia.com', worker: 'juliopalencia-es' },
};

/** @param {string} [value] */
export function getSiteLocale(value = 'en') {
  if (value === 'en' || value === 'es') return value;
  throw new Error(`Invalid SITE_LOCALE: ${value}. Use en or es.`);
}
