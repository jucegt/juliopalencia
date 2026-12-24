import { getClient } from 'sanity:client';
import type { SanityQueries } from '@sanity/client';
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
export const getHome = () => requireDocument(homeQuery, 'home');
export async function getSectionPages() {
  const pages = await fetchContent(sectionPagesQuery);

  function getPage(id: string) {
    const page = pages.find((entry) => entry._id === id);
    if (!page) throw new Error(`Missing published Sanity page: ${id}. Import the seed or run the page metadata migration.`);
    return page;
  }

  return {
    experience: getPage('experiencePage'),
    projects: getPage('projectsPage'),
    writing: getPage('writingPage'),
  };
}

export const getExperience = () => fetchContent(experienceQuery);
export const getProjects = () => fetchContent(projectsQuery);
export const getPosts = () => fetchContent(postsQuery);
