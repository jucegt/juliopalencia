import { at, createIfNotExists, defineMigration, setIfMissing } from 'sanity/migrate';

export default defineMigration({
  title: 'Move portfolio copy and metadata into individual pages',
  documentTypes: ['siteSettings', 'home', 'sectionPages'],
  filter: '_id in ["siteSettings", "home", "sectionPages", "drafts.home", "drafts.sectionPages"]',
  migrate: {
    async document(doc, { filtered }) {
      if (doc._type === 'siteSettings') return [];

      const settings = await filtered.getDocument('siteSettings');
      if (doc._type === 'home') {
        const intro = typeof doc.intro === 'string' && doc.intro.trim() ? [{
          _key: 'legacyIntro',
          _type: 'block',
          style: 'normal',
          children: [{ _key: 'text', _type: 'span', text: doc.intro, marks: [] }],
          markDefs: [],
        }] : [];
        const content = [...intro, ...(Array.isArray(doc.bio) ? doc.bio : [])];
        const seoTitle = settings?.title ?? doc.title;
        const seoDescription = settings?.description ?? doc.subtitle;

        return [
          ...(content.length && !doc.content ? [at('content', setIfMissing(content))] : []),
          ...(typeof seoTitle === 'string' && !doc.seoTitle ? [at('seoTitle', setIfMissing(seoTitle))] : []),
          ...(typeof seoDescription === 'string' && !doc.seoDescription ? [at('seoDescription', setIfMissing(seoDescription))] : []),
        ];
      }

      const prefix = doc._id.startsWith('drafts.') ? 'drafts.' : '';
      const siteName = typeof settings?.siteName === 'string' ? settings.siteName : 'Julio Palencia';
      return ['experience', 'projects', 'writing'].flatMap((section) => {
        const copy = doc[section];
        if (!copy || typeof copy !== 'object' || Array.isArray(copy)) return [];
        const { title, description, cta } = copy as Record<string, unknown>;
        if (typeof title !== 'string' || typeof description !== 'string' || typeof cta !== 'string') return [];

        return [createIfNotExists({
          _id: `${prefix}${section}Page`,
          _type: 'sectionPage',
          title,
          cta,
          seoTitle: `${title} — ${siteName}`,
          seoDescription: description,
          ...(section === 'writing' && typeof doc.writingEmpty === 'string' ? { emptyMessage: doc.writingEmpty } : {}),
        })];
      });
    },
  },
});
