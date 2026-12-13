import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import archive from '../../data/historical-opportunities.json';
import { FIELDS, INTERESTS, getField, fieldForFocus, matchesField, boardFor } from '../lib/fields';
import { PROFILES, comparisonLink } from '../lib/regionalProfiles';
import { LANE_LABELS } from '../lib/focusAreas';
import { buildDirectory, unnamedRoles, type PublicCompany } from '../lib/employerDirectory';
import { employerMatches, localHistory, readShortlist } from '../lib/employerSearch';

describe('scientific career guides', () => {
  it('maps each public discipline exactly once and preserves its board query', () => {
    expect(FIELDS.map(f => f.id).sort()).toEqual(Object.keys(LANE_LABELS).sort());
    for (const f of FIELDS) {
      const url = new URL(boardFor(f.id), 'https://example.org');
      expect(url.pathname).toBe('/internships');
      expect(url.searchParams.get('focus')).toEqual(LANE_LABELS[f.id]);
      expect(fieldForFocus(LANE_LABELS[f.id])).toBe(f);
      expect(fieldForFocus(f.id)).toBe(f);
      expect(getField(f.related)).toBeDefined();
      expect(f.related).not.toBe(f.id);
    }
    expect(fieldForFocus('Unknown')).toBeUndefined();
  });

  it('checks both evidence links, the local image and archive references', () => {
    for (const f of FIELDS) {
      expect(f.roles.length).toBeGreaterThanOrEqual(2);
      expect(existsSync('public/brand/' + f.image + '.webp')).toBe(true);
      expect(new URL(f.source[1]).protocol).toBe('https:');
      expect(new URL(f.employer[1]).protocol).toBe('https:');
      expect(archive.roles.filter(r => f.examples.includes(r.id))).toHaveLength(f.examples.length);
    }
  });

  it('combines work type, skill and employer without requiring a job title', () => {
    for (const interest of INTERESTS) expect(FIELDS.some(f => matchesField(f, interest, ''))).toBe(true);
    const bio = getField('bioinformatics')!;
    expect(matchesField(bio, 'Data analysis', ' PYTHON  linux ')).toBe(true);
    expect(matchesField(bio, 'Lab work', 'python')).toBe(false);
    expect(matchesField(bio, '', 'EMBL')).toBe(true);
    expect(FIELDS.some(f => matchesField(f, '', 'microscopy'))).toBe(true);
    expect(FIELDS.some(f => matchesField(f, '', 'nonsense12345'))).toBe(false);
  });
});

const employer: PublicCompany = {
  id: 'sample', name: 'Zymo Research', location: null, website: null,
  description: null, industry_tags: null, open_count: 2,
};

describe('employer history and availability', () => {
  it('retains all records and a useful directory at zero active listings', () => {
    const directory = buildDirectory([], []);
    expect(directory.every(c => c.open_count === 0)).toBe(true);
    expect(directory.some(c => c.name === 'Employer not recorded')).toBe(false);
    const all = [...directory.flatMap(c => c.historical_roles), ...unnamedRoles];
    expect(all.map(r => r.id).sort()).toEqual(archive.roles.map(r => r.id).sort());
    for (const f of FIELDS) {
      expect(directory.some(c => c.name === f.employer[0] && c.fields.includes(f.id))).toBe(true);
    }
    const zymo = directory.find(c => c.name === employer.name)!;
    expect(employerMatches(zymo, 'irvine', 'Research & Development', 'genomics')).toBe(true);
    expect(employerMatches(zymo, 'rna analysis', '', '')).toBe(true);
    expect(employerMatches(zymo, 'irvine', 'unrelated', '')).toBe(false);
  });

  it('locates only named historical sites and excludes remote or statewide records', () => {
    const directory = buildDirectory([], []);
    const byName = (name: string) => directory.find(c => c.name === name)!;
    expect(localHistory(byName('SCAN Health Plan'))[0].location).toBe('Long Beach, CA');
    expect(localHistory(byName('GE HealthCare'))).toEqual([]);
    expect(localHistory(byName('Amgen')).map(r => r.location)).toEqual(['Thousand Oaks, CA']);
    expect(localHistory(byName('Genentech'))).toEqual([]);
    expect(directory.filter(c => localHistory(c).length > 0).every(c => c.open_count === 0)).toBe(true);
  });

  it('scopes historical sites to a named county without treating remote or unknown sites as local', () => {
    const directory = buildDirectory([], []);
    const sites = (name: string, county: string) =>
      localHistory(directory.find(c => c.name === name)!, county).map(r => r.location);
    expect(sites('Zymo Research', 'Orange')).toContain('Tustin, CA');
    expect(sites('Zymo Research', 'Los Angeles')).toEqual([]);
    expect(sites('SCAN Health Plan', 'Los Angeles')).toEqual(['Long Beach, CA']);
    expect(sites('Salk Institute', 'San Diego')).toEqual(['La Jolla, CA']);
    expect(sites('Amgen', 'Ventura')).toEqual(['Thousand Oaks, CA']);
    expect(sites('Amgen', 'unknown')).toEqual([]);
    expect(sites('GE HealthCare', 'Orange')).toEqual([]);
  });

  it('keeps the archived employer identity searchable under its documented new name', () => {
    const found = buildDirectory([], []).filter(c => employerMatches(c, 'Onterris', '', ''));
    expect(found.map(c => c.name)).toEqual(['Enthalpy Analytical']);
    expect(found[0].open_count).toBe(0);
    expect(found[0].rebrand?.source).toMatch(/^https:\/\/www\.onterris\.com\//);
  });

  it('ignores malformed browser saves and keeps exact organization names distinct', () => {
    for (const value of [null, '{', '42', '{}']) expect(readShortlist(value).size).toBe(0);
    expect([...readShortlist('[null, 1, "", "Test", "Test", "Test Labs"]')]).toEqual(['Test', 'Test Labs']);
  });

  it('finds listed titles and sectors without making a zero-count employer look active', () => {
    const rows = [{company_name: employer.name, scientific_lanes: [], title: 'Protein assay fellow', location: 'Flagstaff'}];
    const find = (count: number) => buildDirectory([{...employer, open_count: count}], rows)
      .find(c => c.name === employer.name)!;
    expect(employerMatches(find(1), 'protein assay', '', '')).toBe(true);
    expect(employerMatches(find(1), 'Flagstaff', '', '')).toBe(true);
    expect(employerMatches({...find(1), sector: 'Tools'}, '', 'Tools', '')).toBe(true);
    expect(find(0).listed).toEqual([]);
    const sf = {...find(0), name: 'Anto Bio', historical_roles: [], location: 'San Francisco, CA', description: null,
      listed: [{title: 'Research intern', location: 'San Francisco, CA'}]};
    expect(employerMatches(sf, 'NCI', '', '')).toBe(false);
    expect(employerMatches(sf, 'San', '', '')).toBe(true);
    expect(employerMatches({...sf, name: 'National Cancer Institute (NCI)'}, 'NCI', '', '')).toBe(true);
  });

  it('keeps public counts authoritative even when a company occurs in several sources', () => {
    const result = buildDirectory([employer], [
      { company_name: employer.name, scientific_lanes: ['neuro', 'genomics', 'unknown'] },
      { company_name: 'A missing organization', scientific_lanes: null },
    ]);
    const found = result.filter(c => c.name === employer.name);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ id: 'sample', open_count: 2 });
    expect(found[0].historical_roles.length).toBeGreaterThan(0);
    expect(found[0].fields.filter(id => id === 'genomics')).toHaveLength(1);
    expect(found[0].fields).toContain('neuro');
    expect(found[0].fields).not.toContain('unknown');
    expect(result.some(c => c.name === 'A missing organization')).toBe(false);
  });

  it('finds a distinct employer beyond the first two hundred, despite sparse metadata', () => {
    const many = Array.from({ length: 230 }, (_,i) => ({...employer, name: 'Institution ' + i, id: String(i)}));
    const directory = buildDirectory(many, []);
    expect(directory.filter(c => employerMatches(c, 'INSTITUTION 229', '', ''))).toHaveLength(1);
    expect(directory.filter(c => c.open_count > 0)).toHaveLength(230);
  });
});

describe('Southern California employer comparisons', () => {
  const local = buildDirectory([], []).filter(c => localHistory(c).length);

  it('anchors each profile to a local role from the same employer without creating listings', () => {
    expect(PROFILES.map(p => p.name).sort()).toEqual(local.map(c => c.name).sort());
    for (const company of local) {
      expect(company.open_count).toBe(0);
      expect(company.listed).toEqual([]);
      const profile = company.profile!;
      expect(localHistory(company).some(r => r.id === profile.archiveId)).toBe(true);
      expect(new URL(profile.source).protocol).toBe('https:');
      expect(profile.sourceLabel).toBeTruthy();
      for (const title of profile.search) expect(employerMatches(company, title, '', '')).toBe(true);
    }
  });

  it('offers a distinct, shareable comparison for each employer', () => {
    const ids = new Set(PROFILES.map(p => p.id));
    expect(ids.size).toBe(PROFILES.length);
    for (const profile of PROFILES) {
      const link = new URL(comparisonLink(profile), 'https://example.org');
      expect(link.pathname).toBe('/companies/compare');
      expect(link.searchParams.get('first')).toBe(profile.id);
      expect(link.searchParams.get('second')).toBe(profile.pair);
      expect(profile.pair).not.toBe(profile.id);
      expect(ids.has(profile.pair)).toBe(true);
    }
  });
});
