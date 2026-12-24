# Astro portfolio

- Preserve the minimalist editorial design. Use Tailwind v4 via `@tailwindcss/vite`; reuse built-in tokens before adding tokens with `@theme` in `src/styles/global.css`. No arbitrary values (`w-10`, never `w-[40px]`).
- Consult the relevant [Astro guide](https://docs.astro.build/) before changing routing, components, content, styles, or internationalization.

## Development

- Install from the root with pnpm and Node `>=22.23.4`. The workspace includes the Sanity Studio and allows the `workerd` install script.
- Start the dev server with `pnpm exec astro dev --background`. Manage it with `pnpm exec astro dev status`, `pnpm exec astro dev logs`, and `pnpm exec astro dev stop`.
- Dev and build require Sanity configuration (see root `.env.example`) or `SANITY_LOCAL_CONTENT=1` (`$env:SANITY_LOCAL_CONTENT = '1'` in PowerShell). Local mode runs the same GROQ queries against `studio/seed.ndjson`, which has no articles; keep it out of production.
- Verify with `pnpm build`; there are no root test, lint, or typecheck scripts.
- Deploy the public site to Cloudflare Workers with `pnpm build` then `pnpm run deploy` (`cf deploy --prebuilt`). The deployable build is in `.cloudflare/output/` even if Astro logs `dist/`; both are gitignored. After editing bindings in `cloudflare.config.ts`, run `pnpm generate-types` to refresh `.cloudflare/types/index.d.ts`.

## Sanity content

- Astro reads published content at build time via `src/sanity/content.ts`. Article routes are generated from the published slugs.
- Studio runs separately with `pnpm --filter @juliopalencia/studio dev`; see [studio/README.md](studio/README.md) for dataset setup, migrations, and the publish hook that triggers a site rebuild.
- After changing `studio/schema.ts` or `src/sanity/queries.ts`, run `pnpm sanity:typegen` and include the regenerated `studio/schema.json` and `src/sanity/sanity.types.ts`.
