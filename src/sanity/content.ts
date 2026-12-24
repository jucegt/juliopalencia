import { getClient } from 'sanity:client';
import type { SanityQueries } from '@sanity/client';
import { locale, type Locale } from '@src/i18n/config';
import {
  experienceQuery, homeQuery, postsQuery, projectsQuery, sectionPagesQuery, settingsQuery,
} from './queries';

declare const __SANITY_LOCAL_CONTENT__: boolean;

async function fetchContent<Query extends keyof SanityQueries>(query: Query): Promise<SanityQueries[Query]> {
  if (__SANITY_LOCAL_CONTENT__) {
    const { fetchLocalContent } = await import('./local-content');
    return fetchLocalContent(query);
  }

  return getClient('build').fetch<SanityQueries[Query]>(query);
}

async function requireDocument<Query extends keyof SanityQueries>(query: Query, id: string) {
  const doc = await fetchContent(query);
  if (!doc) throw new Error(`Missing published Sanity document: ${id}. Import the initial portfolio content first.`);
  return doc;
}

export const getSettings = () => requireDocument(settingsQuery, 'siteSettings');

function translatedMetadata(
  english: { openGraph: NonNullable<SanityQueries[typeof homeQuery]>['openGraph'] },
  spanish: { openGraph: NonNullable<SanityQueries[typeof homeQuery]>['openGraph'] },
) {
  const imageUrl = spanish.openGraph?.imageUrl || english.openGraph?.imageUrl;
  return {
    ...spanish.openGraph,
    imageUrl,
    imageAlt: spanish.openGraph?.imageAlt,
  };
}

export async function getHome() {
  const home = await requireDocument(homeQuery, 'home');
  if (locale === 'en') return home;
  const { es } = home;
  if (!es?.subtitle?.trim() || !es.content?.length || !es.seoTitle?.trim() || !es.seoDescription?.trim()) {
    throw new Error('Missing Spanish translation for the published Sanity document: home.');
  }
  return { ...home, ...es, openGraph: translatedMetadata(home, es) };
}

export async function getSectionPages() {
  const pages = await fetchContent(sectionPagesQuery);

  function getPage(id: string) {
    const page = pages.find((entry) => entry._id === id);
    if (!page) throw new Error(`Missing published Sanity page: ${id}. Import the seed or run the page metadata migration.`);
    if (locale === 'en') return page;
    const { es } = page;
    if (!es?.title?.trim() || !es.cta?.trim() || !es.seoTitle?.trim() || !es.seoDescription?.trim()) {
      throw new Error(`Missing Spanish translation for the published Sanity page: ${id}.`);
    }
    return { ...page, ...es, openGraph: translatedMetadata(page, es) };
  }

  return {
    experience: getPage('experiencePage'),
    projects: getPage('projectsPage'),
    writing: getPage('writingPage'),
  };
}

export async function getExperience(language: Locale = locale) {
  const entries = await fetchContent(experienceQuery);
  if (language === 'en') return entries;
  return entries.flatMap((entry) => {
    const roles = entry.roles.flatMap((role) =>
      role.es?.title?.trim() && role.es.summary?.trim() ? [{ ...role, ...role.es }] : [],
    );
    return roles.length ? [{ ...entry, roles }] : [];
  });
}

export async function getProjects(language: Locale = locale) {
  const projects = await fetchContent(projectsQuery);
  if (language === 'en') return projects;
  return projects.flatMap((project) => project.es?.description?.trim()
    ? [{ ...project, title: project.es.title?.trim() || project.title, description: project.es.description }]
    : []);
}

export async function getArticles() {
  const posts = await fetchContent(postsQuery);
  const slugs = { en: new Set<string>(), es: new Set<string>() };
  return posts.flatMap((post) => {
    const { language, slug } = post;
    if (language !== 'en' && language !== 'es') return [];
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs[language].has(slug)) {
      throw new Error(`Invalid or duplicate Sanity article slug (${language}): ${slug}`);
    }
    slugs[language].add(slug);
    return [{ ...post, language, slug }];
  });
}

export async function getPosts(language: Locale = locale) {
  const articles = await getArticles();
  const translations = new Map(articles.filter((post) => post.language !== language)
    .map((post) => [post._id, post.slug]));

  return articles.filter((post) => post.language === language).map((post) => ({
    ...post,
    translatedSlug: post.translationIds?.map((id) => id ? translations.get(id) : undefined).find(Boolean),
  }));
}
