import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { documentInternationalization } from '@sanity/document-internationalization';
import { schemaTypes, singletons } from './schema';

const singletonTypes = new Set<string>(singletons.map(({ type }) => type));

export default defineConfig({
  name: 'portfolio',
  title: 'Julio Palencia',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'local',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  plugins: [
    documentInternationalization({
      supportedLanguages: [{ id: 'en', title: 'English' }, { id: 'es', title: 'Español' }],
      schemaTypes: ['post'],
      weakReferences: true,
    }),
    structureTool({
      structure: (S) => S.list().title('Portfolio').items([
        ...singletons.map(({ id, type, title }) =>
          S.listItem().id(id).title(title).child(
            S.document().schemaType(type).documentId(id),
          ),
        ),
        S.divider(),
        ...S.documentTypeListItems()
          .filter((item) => !singletonTypes.has(item.getId() ?? '') && item.getId() !== 'translation.metadata')
          .map((item) => item.getId() === 'company' ? item.title('Experience') : item),
      ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((template) => !singletonTypes.has(template.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) => singletonTypes.has(schemaType)
      ? actions.filter(({ action }) => action !== 'duplicate' && action !== 'delete' && action !== 'unpublish')
      : actions,
  },
});
