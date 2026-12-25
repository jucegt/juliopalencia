import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { locale } from '@src/i18n/config';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (locale !== 'en') return new Response(null, { status: 404 });

  const { SANITY_WEBHOOK_TOKEN, DEPLOY_HOOK_EN, DEPLOY_HOOK_ES } = env;
  if (!SANITY_WEBHOOK_TOKEN || !DEPLOY_HOOK_EN || !DEPLOY_HOOK_ES || DEPLOY_HOOK_EN === DEPLOY_HOOK_ES) {
    return new Response('Deploy webhook is not configured', { status: 503 });
  }

  const encoder = new TextEncoder();
  const expected = encoder.encode(`Bearer ${SANITY_WEBHOOK_TOKEN}`);
  const received = encoder.encode(request.headers.get('Authorization') ?? '');
  if (received.length !== expected.length || !crypto.subtle.timingSafeEqual(received, expected)) {
    return new Response(null, { status: 401 });
  }

  const hooks = { en: DEPLOY_HOOK_EN, es: DEPLOY_HOOK_ES };
  const started = await Promise.all(Object.entries(hooks).map(async ([language, url]) => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return true;
      console.error(`Deploy Hook (${language}) returned HTTP ${response.status}`);
    } catch {
      console.error(`Deploy Hook (${language}) request failed`);
    }
    return false;
  }));

  if (started.includes(false)) {
    return new Response('One or more deploy hooks failed', { status: 502 });
  }
  return new Response(null, { status: 204 });
};
