// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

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
  fonts: ASTRO_FONTS,
  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare(),
});
