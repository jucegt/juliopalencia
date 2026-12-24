import type { sites } from './sites.mjs';

export type Locale = keyof typeof sites;
declare const __SITE_LOCALE__: Locale;
declare const __SITES__: typeof sites;
export const locale = __SITE_LOCALE__;
export const otherLocale = locale === 'en' ? 'es' : 'en';

export const routes = {
  en: { home: '/', experience: '/experience', projects: '/projects', writing: '/writing' },
  es: { home: '/', experience: '/experiencia', projects: '/proyectos', writing: '/articulos' },
} as const;

export type Section = Exclude<keyof typeof routes.en, 'home'>;
export const sections = ['experience', 'projects', 'writing'] as const satisfies readonly Section[];

export function siteUrl(path: string, language: Locale = locale) {
  return new URL(path, __SITES__[language].origin).href;
}

export function pageUrl(path: string, language: Locale = locale) {
  return siteUrl(path.endsWith('/') ? path : `${path}/`, language);
}

export function articlePath(slug: string, language: Locale = locale) {
  return `${routes[language].writing}/${slug}`;
}

const en = {
  back: 'Back',
  backToWriting: 'Back to writing',
  present: 'Present',
  email: 'Email',
  colorTheme: 'Color theme',
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  emptyWriting: 'No articles published yet.',
  otherLanguageArticles: 'Articles in Spanish',
  notFound: 'Page not found',
  backHome: 'Back to home',
};
const es: typeof en = {
  back: 'Volver',
  backToWriting: 'Volver a artículos',
  present: 'Actualidad',
  email: 'Correo',
  colorTheme: 'Tema de color',
  light: 'Claro',
  dark: 'Oscuro',
  system: 'Sistema',
  emptyWriting: 'Aún no hay artículos publicados.',
  otherLanguageArticles: 'Artículos en inglés',
  notFound: 'Página no encontrada',
  backHome: 'Ir al inicio',
};

export const ui = locale === 'en' ? en : es;
