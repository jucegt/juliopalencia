import { defineArrayMember, defineField, defineType } from 'sanity';

const title = defineField({
  name: 'title', type: 'string', validation: (rule) => rule.required(),
});
const description = defineField({
  name: 'description', type: 'text', rows: 2, validation: (rule) => rule.required(),
});
const pageGroups = [
  { name: 'content', title: 'Content', default: true },
  { name: 'seo', title: 'SEO' },
  { name: 'openGraph', title: 'Open Graph' },
];
const seoTitle = defineField({
  name: 'seoTitle', title: 'Title', type: 'string', group: 'seo',
});
const seoDescription = defineField({
  name: 'seoDescription', title: 'Description', type: 'text', rows: 2, group: 'seo',
});
const openGraphField = defineField({
  name: 'openGraph',
  title: 'Social preview',
  type: 'object',
  group: 'openGraph',
  fields: [
    defineField({ name: 'title', type: 'string', description: 'Defaults to the SEO title.' }),
    defineField({ name: 'description', type: 'text', rows: 2, description: 'Defaults to the SEO description.' }),
    defineField({ name: 'image', type: 'image' }),
    defineField({ name: 'imageAlt', title: 'Image alt text', type: 'string' }),
  ],
});
const pageMetadata = [
  defineField({ ...seoTitle, validation: (rule) => rule.required() }),
  defineField({ ...seoDescription, validation: (rule) => rule.required() }),
  openGraphField,
];

const spanish = (fields: ReturnType<typeof defineField>[], group?: string) => defineField({
  name: 'es',
  title: 'Español',
  type: 'object',
  group,
  fields,
});
const spanishGroup = { name: 'es', title: 'Español' };
const spanishMetadata = pageMetadata.map((field) => ({ ...field, group: undefined }));
const yearMonth = /^\d{4}-(0[1-9]|1[0-2])$/;

function monthField(name: 'start' | 'end', title: string) {
  return defineField({
    name,
    title,
    type: 'string',
    description: 'YYYY-MM',
    validation: (rule) => {
      const month = rule.regex(yearMonth, { name: 'YYYY-MM' });
      return name === 'start' ? month.required() : month.custom((value, { parent }) => {
        const start = (parent as { start?: string } | undefined)?.start;
        return !value || !start || value >= start || 'End cannot be before start';
      });
    },
  });
}

const richText = defineType({
  name: 'richText',
  type: 'array',
  of: [defineArrayMember({
    type: 'block',
    styles: [
      { title: 'Normal', value: 'normal' },
      { title: 'Heading 2', value: 'h2' },
      { title: 'Heading 3', value: 'h3' },
      { title: 'Quote', value: 'blockquote' },
    ],
    marks: {
      annotations: [defineArrayMember({
        name: 'link',
        title: 'Link',
        type: 'object',
        fields: [defineField({
          name: 'href',
          type: 'url',
          validation: (rule) => rule.required().uri({
            scheme: ['http', 'https', 'mailto'],
            allowRelative: true,
          }),
        })],
      })],
    },
  })],
});

const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  preview: {
    prepare: () => ({ title: 'Site settings' }),
  },
  fields: [
    defineField({ name: 'email', type: 'email', validation: (rule) => rule.required() }),
    defineField({
      name: 'socialLinks',
      type: 'array',
      of: [defineArrayMember({
        name: 'socialLink',
        type: 'object',
        fields: [
          defineField({ name: 'label', type: 'string', validation: (rule) => rule.required() }),
          defineField({
            name: 'href', type: 'url',
            validation: (rule) => rule.required().uri({ scheme: ['https', 'http'] }),
          }),
        ],
      })],
    }),
    // Keep legacy values readable for the migration and older builds.
    defineField({ name: 'siteName', type: 'string', hidden: true }),
    defineField({ name: 'title', type: 'string', hidden: true }),
    defineField({ name: 'description', type: 'text', hidden: true }),
  ],
});

const home = defineType({
  name: 'home',
  title: 'Home',
  type: 'document',
  preview: {
    prepare: () => ({ title: 'Home' }),
  },
  groups: [...pageGroups, spanishGroup],
  fields: [
    defineField({ ...title, title: 'Name', group: 'content' }),
    defineField({ name: 'subtitle', type: 'string', group: 'content', validation: (rule) => rule.required() }),
    defineField({ name: 'content', type: 'richText', group: 'content', validation: (rule) => rule.required().min(1) }),
    ...pageMetadata,
    spanish([
      defineField({ name: 'subtitle', type: 'string', validation: (rule) => rule.required() }),
      defineField({ name: 'content', type: 'richText', validation: (rule) => rule.required().min(1) }),
      ...spanishMetadata,
    ], 'es'),
    defineField({ name: 'intro', type: 'text', hidden: true }),
    defineField({ name: 'bio', type: 'richText', hidden: true }),
  ],
});

const sectionPage = defineType({
  name: 'sectionPage',
  title: 'Section page',
  type: 'document',
  groups: [...pageGroups, spanishGroup],
  fields: [
    defineField({ ...title, title: 'Page heading', group: 'content' }),
    defineField({ name: 'cta', title: 'Home link label', type: 'string', group: 'content', validation: (rule) => rule.required() }),
    defineField({
      name: 'emptyMessage',
      title: 'Empty-state message',
      type: 'string',
      group: 'content',
      hidden: ({ document }) => document?._id.split('.').at(-1) !== 'writingPage',
    }),
    ...pageMetadata,
    spanish([
      title,
      defineField({ name: 'cta', type: 'string', validation: (rule) => rule.required() }),
      defineField({
        name: 'emptyMessage',
        type: 'string',
        hidden: ({ document }) => document?._id.split('.').at(-1) !== 'writingPage',
      }),
      ...spanishMetadata,
    ], 'es'),
  ],
});

const order = defineField({
  name: 'order',
  type: 'number',
  description: 'Lower numbers appear first. The first item also appears on the home page.',
  validation: (rule) => rule.required().integer().min(0),
});
const anchor = defineField({
  name: 'anchor',
  type: 'slug',
  description: 'Keep this stable after publishing to preserve links to this entry.',
  options: { source: 'title' },
  validation: (rule) => rule.custom((value) =>
    !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current ?? '') || 'Use lowercase letters, numbers, and hyphens',
  ),
});

const company = defineType({
  name: 'company',
  title: 'Experience',
  type: 'document',
  orderings: [{ name: 'order', title: 'Display order', by: [{ field: 'order', direction: 'asc' }] }],
  fields: [
    defineField({ ...title, title: 'Company' }),
    anchor,
    order,
    defineField({
      name: 'roles',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [defineArrayMember({
        name: 'role',
        type: 'object',
        fields: [
          title,
          monthField('start', 'Start month'),
          monthField('end', 'End month (leave blank for current roles)'),
          defineField({ ...description, name: 'summary' }),
          spanish([title, defineField({ ...description, name: 'summary' })]),
        ],
      })],
    }),
  ],
});

const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  orderings: [{ name: 'order', title: 'Display order', by: [{ field: 'order', direction: 'asc' }] }],
  fields: [
    title,
    anchor,
    order,
    description,
    spanish([
      defineField({ name: 'title', type: 'string', description: 'Leave blank to use the shared project name.' }),
      description,
    ]),
    defineField({ name: 'href', title: 'Project URL', type: 'url', validation: (rule) => rule.uri({ scheme: ['https', 'http'] }) }),
  ],
});

const post = defineType({
  name: 'post',
  title: 'Article',
  type: 'document',
  groups: pageGroups,
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      readOnly: true,
      hidden: true,
      validation: (rule) => rule.valid('en', 'es'),
    }),
    defineField({ ...title, group: 'content' }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        documentInternationalization: { exclude: true },
        async isUnique(slug, { document, getClient }) {
          const id = document?._id.replace(/^drafts\./, '');
          return getClient({ apiVersion: '2026-03-01' }).fetch<boolean>(`!defined(*[
            _type == "post" && coalesce(language, "en") == $language
            && slug.current == $slug && !(_id in $ids)
          ][0]._id)`, {
            language: document?.language ?? 'en',
            slug,
            ids: id ? [id, `drafts.${id}`] : [],
          }, { perspective: 'raw' });
        },
      },
      validation: (rule) => rule.required().custom((value) =>
        !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current ?? '') || 'Use lowercase letters, numbers, and hyphens',
      ),
    }),
    defineField({ ...description, group: 'content' }),
    defineField({ name: 'date', title: 'Publication date', type: 'date', group: 'content', validation: (rule) => rule.required() }),
    defineField({ name: 'body', type: 'richText', group: 'content', validation: (rule) => rule.required().min(1) }),
    seoTitle,
    seoDescription,
    openGraphField,
  ],
});

export const singletons = [
  { id: 'siteSettings', type: siteSettings.name, title: 'Site settings' },
  { id: 'home', type: home.name, title: 'Home' },
  { id: 'experiencePage', type: sectionPage.name, title: 'Experience page' },
  { id: 'projectsPage', type: sectionPage.name, title: 'Projects page' },
  { id: 'writingPage', type: sectionPage.name, title: 'Writing page' },
];
export const schemaTypes = [siteSettings, home, sectionPage, richText, company, project, post];
