import { readFileSync } from 'node:fs';
import { at, defineMigration, setIfMissing } from 'sanity/migrate';

interface SeedDocument {
  _id: string;
  es?: Record<string, unknown>;
  roles?: { _key: string; es?: Record<string, unknown> }[];
}

const seed = new Map(readFileSync('seed.ndjson', 'utf8').trim().split(/\r?\n/).map((line) => {
  const document: SeedDocument = JSON.parse(line);
  return [document._id, document] as const;
}));

export default defineMigration({
  title: 'Add Spanish portfolio copy and mark existing articles as English',
  documentTypes: ['home', 'sectionPage', 'company', 'project', 'post'],
  migrate: {
    document(doc) {
      if (doc._type === 'post') return doc.language ? [] : [at('language', setIfMissing('en'))];

      const initial = seed.get(doc._id.replace(/^drafts\./, ''));
      if (!initial) return [];
      const patches = initial.es && !doc.es ? [at('es', setIfMissing(initial.es))] : [];
      if (Array.isArray(doc.roles)) {
        for (const role of doc.roles) {
          if (!role || typeof role !== 'object' || Array.isArray(role) || typeof role._key !== 'string' || role.es) continue;
          const translation = initial.roles?.find(({ _key }) => _key === role._key)?.es;
          if (translation) patches.push(at(['roles', { _key: role._key }, 'es'], setIfMissing(translation)));
        }
      }
      return patches;
    },
  },
});
