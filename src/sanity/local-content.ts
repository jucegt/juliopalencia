import { evaluate, parse } from 'groq-js';
import type { SanityQueries } from '@sanity/client';
import seed from '../../studio/seed.ndjson?raw';

const dataset = seed.trim().split(/\r?\n/)
  .map((line) => JSON.parse(line))
  .filter(({ _id }) => !_id.startsWith('drafts.') && !_id.startsWith('versions.'));

export async function fetchLocalContent<Query extends keyof SanityQueries>(query: Query): Promise<SanityQueries[Query]> {
  const value = await evaluate(parse(query), { dataset });
  return value.get();
}
