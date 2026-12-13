import type { DirectoryCompany } from './employerDirectory';
import { getField } from './fields';

export function employerMatches(company: DirectoryCompany, query: string, tag: string, field: string) {
  const term = query.trim().toLowerCase();
  // "NCI" must not match a posting in San Francisco. For short city queries,
  // match the beginning of a word, while retaining method matches like RNA in mRNA.
  const locations = [company.location, ...company.listed.map(r => r.location),
    ...company.historical_roles.map(r => r.location)].join(' ').toLowerCase();
  const locationMatch = term.length <= 3
    ? locations.split(/[^a-z0-9]+/).some(word => word.startsWith(term))
    : locations.includes(term);
  const keywords = [
    company.profile?.sector, company.profile?.work, ...(company.profile?.search ?? []),
    company.name, company.rebrand?.name, company.description, company.sector, ...(company.industry_tags ?? []),
    ...company.listed.map(r => r.title),
    ...company.historical_roles.map(r => r.title), ...company.fields.map(id => getField(id)?.title),
  ].join(' ').toLowerCase();
  return (!tag || company.sector === tag || !!company.industry_tags?.includes(tag))
    && (!field || company.fields.includes(field))
    && (locationMatch || keywords.includes(term));
}

// Match specific sites in the club's archive. Remote or statewide records do not locate an office.
export const COUNTIES = new Map([
  ['Los Angeles', ['El Segundo, CA', 'Long Beach, CA', 'Los Angeles, CA']],
  ['Orange', ['Anaheim, CA', 'Costa Mesa, CA', 'Irvine, CA', 'Tustin, CA']],
  ['San Diego', ['La Jolla, CA', 'San Diego, CA']],
  ['Ventura', ['Thousand Oaks, CA']],
]);

const localSites = new Set([...COUNTIES.values()].flat());

export function localHistory(company: DirectoryCompany, county = '') {
  return company.historical_roles.filter(({location}) => location && (county
    ? COUNTIES.get(county)?.includes(location)
    : localSites.has(location)));
}

export function readShortlist(raw: string | null): Set<string> {
  try {
    const data: unknown = JSON.parse(raw ?? '[]');
    if (Array.isArray(data)) return new Set(data.filter(name => typeof name === 'string' && name.trim()));
  } catch { /* Invalid browser data should never prevent browsing. */ }
  return new Set();
}
