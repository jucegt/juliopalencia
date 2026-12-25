import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' };
import { existsSync } from 'node:fs';
import { getSiteLocale, sites } from './src/i18n/sites.mjs';

if (existsSync('.env')) process.loadEnvFile();

const locale = getSiteLocale(process.env.SITE_LOCALE);

export default defineConfig({
  worker: {
    name: sites[locale].worker,
    compatibilityDate: '2026-12-08',
    compatibilityFlags: ['global_fetch_strictly_public'],
    workersDev: false,
    previewUrls: false,
    ...(locale === 'es' ? { domains: [new URL(sites.es.origin).hostname] } : {}),
    assets: { notFoundHandling: '404-page' },
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      SANITY_WEBHOOK_TOKEN: locale === 'en' && bindings.secret(),
      DEPLOY_HOOK_EN: locale === 'en' && bindings.secret(),
      DEPLOY_HOOK_ES: locale === 'en' && bindings.secret(),
    },
    observability: {
      enabled: false,
    },
  },
});
