// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';
import sanity from '@sanity/astro';
import { getSiteLocale, sites } from './src/i18n/sites.mjs';

if (existsSync('.env')) process.loadEnvFile();

const localContent = process.env.SANITY_LOCAL_CONTENT === '1';
const locale = getSiteLocale(process.env.SITE_LOCALE);
const astroProjectId = process.env.SANITY_PROJECT_ID;
const projectId = localContent ? 'local' : astroProjectId || process.env.SANITY_STUDIO_PROJECT_ID;
const readToken = localContent ? undefined : process.env.SANITY_API_READ_TOKEN || undefined;
if (!projectId) {
  throw new Error('Set SANITY_PROJECT_ID or SANITY_STUDIO_PROJECT_ID in the root .env, or use SANITY_LOCAL_CONTENT=1.');
}

const sanityConfig = {
  projectId,
  dataset: process.env.SANITY_DATASET || (!astroProjectId && process.env.SANITY_STUDIO_DATASET) || 'production',
  apiVersion: '2026-03-01',
  perspective: /** @type {const} */ ('published'),
  useCdn: false,
};

/** @type {NonNullable<import("astro").AstroUserConfig["fonts"]>} */
const ASTRO_FONTS = [
  {
    provider: fontProviders.fontsource(),
    name: 'DM Sans Variable',
    cssVariable: '--font-dm-sans',
    subsets: ['latin'],
  },
  {
    provider: fontProviders.fontsource(),
    name: 'DM Mono',
    cssVariable: '--font-dm-mono',
    subsets: ['latin'],
    styles: ['normal'],
    fallbacks: ['monospace'],
  },
];

// https://astro.build/config
export default defineConfig({
  site: sites[locale].origin,
  fonts: ASTRO_FONTS,
  integrations: [
    sanity({
      injectTypes: true,
      clients: {
        default: sanityConfig,
        build: { ...sanityConfig, token: readToken },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    define: {
      __SANITY_LOCAL_CONTENT__: JSON.stringify(localContent),
      __SITE_LOCALE__: JSON.stringify(locale),
      __SITES__: JSON.stringify(sites),
    },
  },

  adapter: cloudflare(),
});
