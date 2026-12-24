# Sanity Studio

Astro builds the public site on Cloudflare Workers. The Studio in this directory deploys separately to Sanity hosting.

## Connect a project

1. In [Sanity Manage](https://www.sanity.io/manage), create or select a project and dataset. Copy the root `.env.example` to `.env` and `studio/.env.example` to `studio/.env`. Set the same project ID and dataset in both. The root `.env` can also use `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` in place of the Astro names. If the dataset is private, give Astro a read-only `SANITY_API_READ_TOKEN` in the root `.env`.
2. From the repo root, run `pnpm --filter @juliopalencia/studio exec sanity login`, then import the portfolio:

   ```sh
   pnpm --filter @juliopalencia/studio exec sanity datasets import seed.ndjson -d production --missing
   ```

   Use your configured dataset instead of `production` if different. This imports the existing portfolio content without overwriting existing documents. No articles are included. Keep the singleton IDs in `seed.ndjson` when provisioning a dataset.

3. Run `pnpm --filter @juliopalencia/studio dev` to edit content locally. Run `pnpm --filter @juliopalencia/studio run deploy` to publish the Studio to Sanity hosting. Run `pnpm build` to verify Astro against the configured dataset. Without an account, `SANITY_LOCAL_CONTENT=1 pnpm build` uses the local import file to render the same queries; keep that flag out of production.
4. After changing a schema or a GROQ query, run `pnpm sanity:typegen` and commit the updated `studio/schema.json` and `src/sanity/sanity.types.ts`.

## Update an existing dataset

If the dataset already has the old `Section pages` document, migrate it before deploying the updated frontend:

```sh
pnpm --filter @juliopalencia/studio exec sanity migrations run page-metadata
pnpm --filter @juliopalencia/studio exec sanity migrations run page-metadata --no-dry-run
```

The first command previews the mutations. The migration combines the home copy, carries over existing SEO values, and creates the three individual section pages without overwriting edits to the new fields or deleting legacy documents. `company` remains the stored type for existing Experience entries.

## Build the public site on publish

1. Connect the Worker to this repository in [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/). Keep its root directory at the repo root. Set the build command to `pnpm build` and the deploy command to `pnpm run deploy`, which uploads Astro's existing Cloudflare Build Output without workspace auto-detection. Add `SANITY_PROJECT_ID` and `SANITY_DATASET` to its **build** variables, plus the read-only secret if needed.
2. Create a Deploy Hook for the production branch under **Settings → Builds → Deploy Hooks**. In Sanity Manage, create a webhook for the production dataset with that URL, method `POST`, and **Create**, **Update**, and **Delete** enabled. Leave draft and release-version events disabled. Use this GROQ filter:

   ```groq
   coalesce(after()._type, before()._type) in ["siteSettings", "home", "sectionPage", "company", "project", "post"]
   ```

   Use `{}` as the projection; Cloudflare only needs the POST. Treat the hook URL as a secret.
3. Save a draft in a test environment and check that it does not start a build. Publish and unpublish a test article there to verify that the next successful deployment adds and removes its route. The public site reads only published content at build time.
