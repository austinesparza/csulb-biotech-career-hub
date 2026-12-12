import { FIELDS, fieldForFocus } from './fields';
import archive from '../../data/historical-opportunities.json';
import { WATCHED_EMPLOYERS } from './recruitingCalendar';

export interface PublicCompany {
  id: string;
  name: string;
  website: string | null;
  location: string | null;
  industry_tags: string[] | null;
  description: string | null;
  open_count: number;
}

export type ArchiveRole = typeof archive.roles[number];
export type DirectoryCompany = PublicCompany & {
  historical_roles: ArchiveRole[];
  fields: string[];
  resources: [string, string][];
  sector: string | null;
};

type PublicFocus = {company_name: string; scientific_lanes: string[] | null};
export const unnamedRoles = archive.roles.filter(role => role.company === 'Employer not recorded');

export function buildDirectory(current: PublicCompany[], focuses: PublicFocus[]): DirectoryCompany[] {
  // Only identical names join. Similar subsidiaries and recruiting divisions can have different eligibility.
  const entries = new Map<string, DirectoryCompany>();
  function entry(name: string, live?: PublicCompany) {
    const existing = entries.get(name);
    if (existing) return existing;
    const target: DirectoryCompany = {
      id: 'reference:' + name, name, website: null, location: null, industry_tags: [],
      description: null, open_count: 0, ...live, historical_roles: [], fields: [], resources: [],
      sector: WATCHED_EMPLOYERS.find(w => w.employer === name)?.category ?? null,
    };
    entries.set(name, target);
    return target;
  }
  for (const c of current) entry(c.name, c);
  for (const role of archive.roles) {
    if (role.company === 'Employer not recorded') continue;
    const item = entry(role.company);
    item.historical_roles.push(role);
    item.fields.push(...FIELDS.filter(f => f.examples.includes(role.id)).map(f => f.id));
  }
  for (const field of FIELDS) {
    const [name, url] = field.employer;
    const item = entry(name);
    item.fields.push(field.id);
    item.description ||= field.employer[2];
    if (!item.resources.some(([, href]) => url === href)) item.resources.push([field.title, url]);
  }
  for (const r of focuses) {
    const item = entries.get(r.company_name);
    if (!item) continue;
    for (const label of r.scientific_lanes ?? []) {
      const field = fieldForFocus(label);
      if (field) item.fields.push(field.id);
    }
  }
  for (const item of entries.values()) {
    item.fields = [...new Set(item.fields)];
    item.historical_roles.sort((a, b) => (b.dateAdded ?? '').localeCompare(a.dateAdded ?? ''));
    item.industry_tags = [...new Set([...(item.industry_tags ?? []), ...item.historical_roles.map(r => r.focus)])].filter(Boolean);
  }
  return [...entries.values()].sort((a, b) => a.name.localeCompare(b.name));
}
