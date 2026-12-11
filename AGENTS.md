# Project

- Professional Astro portfolio with a minimalist editorial aesthetic.
- Use Tailwind v4 tokens for all styling. Never use arbitrary values: use `w-10` instead of `w-[40px]`. Reuse built-in tokens first; define any missing design tokens with `@theme` in `src/styles/global.css`.
- Tailwind is configured via `@tailwindcss/vite`.

## Development

- Use pnpm and Node `>=22.23.4`. `pnpm-workspace.yaml` allows the `workerd` install script.
- Start the dev server with `pnpm exec astro dev --background`. Manage it with `pnpm exec astro dev status`, `pnpm exec astro dev logs`, and `pnpm exec astro dev stop`.
- Verify with `pnpm build`; there are no test, lint, or typecheck scripts. The Cloudflare adapter writes the final build to `.cloudflare/output/` despite the `dist/` path in Astro's log. `.cloudflare/` is not ignored; keep generated files out of commits.
- The deployment target is Cloudflare Workers. Edit bindings in `cloudflare.config.ts` and run `pnpm generate-types` to regenerate `.cloudflare/types/index.d.ts`.
- Consult the relevant [Astro guide](https://docs.astro.build/) before changing routing, components, content, styles, or internationalization.
