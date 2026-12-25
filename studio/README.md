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

### Add Spanish to an existing dataset

Export a backup first, then preview and apply the additive migration. Run the commands from the repository root, using the configured dataset:

```sh
pnpm --filter @juliopalencia/studio exec sanity datasets export production before-spanish.tar.gz
pnpm --filter @juliopalencia/studio exec sanity migrations run spanish-content
pnpm --filter @juliopalencia/studio exec sanity migrations run spanish-content --no-dry-run
```

The migration uses the initial translations in `seed.ndjson`, fills missing Spanish objects for matching documents and roles, and marks legacy articles as English. It preserves existing translations, article slugs, and document IDs. Review the initial translations against the current English copy in Studio, and translate any additional entries created outside the seed. New imports of `seed.ndjson` already include the Spanish copy.

Edit **Español** on the home and section pages, projects, and individual experience roles. The Spanish build requires translated title/copy and SEO fields on the home and section pages. Projects or roles without Spanish copy are omitted from Spanish listings. For articles, choose a language when creating a document, or create a linked translation from the language menu on an existing article. Each article is published independently; a draft does not create a public language link. Use the destinations appropriate to the language when inserting links in article copy.

## Build the public site on publish

1. Connect both Workers to this repository in [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/). Keep the existing `juliopalencia` Worker for English (`SITE_LOCALE=en`, also the default). Set `SITE_LOCALE=es` on the new `juliopalencia-es` Worker's **build** variables. The Spanish Worker declares `es.juliopalencia.com` as its Custom Domain; Cloudflare provisions DNS and TLS in the `juliopalencia.com` zone. Keep the existing English domain configuration. For the initial launch, deploy Spanish before the English version that links to it.
2. For both Workers, keep the repository root as the build directory, set `pnpm build` as the build command, and set `pnpm run deploy` as the deploy command. Add `SANITY_PROJECT_ID` and `SANITY_DATASET` to the **build** variables, plus the read-only secret if needed. For manual builds, build and deploy each locale before building the next one: both builds use `.cloudflare/output/`.
3. Create or reuse a Deploy Hook for the production branch of each Worker under **Settings → Builds → Deploy Hooks**. On the English Worker (`juliopalencia`), set three **runtime secrets** under **Settings → Variables and Secrets**: `DEPLOY_HOOK_EN` and `DEPLOY_HOOK_ES` with their respective hook URLs, and `SANITY_WEBHOOK_TOKEN` with a randomly generated token. Deploy the updated English Worker before switching Sanity over.
4. In Sanity Manage, configure one webhook for the production dataset with URL `https://juliopalencia.com/api/redeploy`, method `POST`, and the custom HTTP header `Authorization: Bearer <SANITY_WEBHOOK_TOKEN>` (use the token value). Enable **Create**, **Update**, and **Delete**; leave draft and release-version events disabled. Use this GROQ filter:

   ```groq
   coalesce(after()._type, before()._type) in ["siteSettings", "home", "sectionPage", "company", "project", "post", "translation.metadata"]
   ```

   Use `{}` as the projection. The endpoint starts both builds in parallel and returns `204` once Cloudflare accepts both. If either hook fails, Sanity retries the delivery, which may start another build for the language whose hook already succeeded.
5. Save a draft in a test environment and check that it does not start a build. Publish and unpublish a test translation to verify that the new webhook starts a build for each Worker and that successful deployments add and remove its public route and update the other language's selector. Once verified, disable the two old direct webhooks in Sanity. Keep both Cloudflare Deploy Hooks.

For local verification in PowerShell, set `$env:SANITY_LOCAL_CONTENT='1'` and `$env:SITE_LOCALE='es'` (or `'en'`), then run `pnpm build` or `pnpm exec astro dev --background`. Stop the dev server before changing locales.
