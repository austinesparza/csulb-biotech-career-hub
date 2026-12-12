import type { DirectoryCompany } from './employerDirectory';
import { getField } from './fields';

export function employerMatches(company: DirectoryCompany, query: string, tag: string, field: string) {
  const keywords = [
    company.name, company.location, company.description, company.sector, ...(company.industry_tags ?? []),
    ...company.historical_roles.flatMap(r => [r.location, r.title]), ...company.fields.map(id => getField(id)?.title),
  ].join(' ').toLowerCase();
  return (!tag || !!company.industry_tags?.includes(tag))
    && (!field || company.fields.includes(field))
    && keywords.includes(query.trim().toLowerCase());
}

// Match specific sites in the club's archive. Remote or statewide records do not locate an office.
const localSites = new Set([
  'Anaheim, CA', 'Costa Mesa, CA', 'El Segundo, CA', 'Irvine, CA', 'La Jolla, CA',
  'Long Beach, CA', 'Los Angeles, CA', 'San Diego, CA', 'Thousand Oaks, CA', 'Tustin, CA',
]);

export function localHistory(company: DirectoryCompany) {
  return company.historical_roles.filter(role => role.location && localSites.has(role.location));
}
