import { describe, expect, it } from 'vitest';
import {
  companyContextLine,
  disciplineForTag,
  formatOpportunityDate,
  noteLabel,
  opportunityTags,
  postingLinkLabel,
  relatedPostingIds,
  sourceEvidenceLabel,
  timingFallbackLabel,
} from '../lib/opportunityCard';
import type { PublicOpportunity } from '../lib/types';

function opportunity(overrides: Partial<PublicOpportunity> = {}): PublicOpportunity {
  return {
    id: 'role-1',
    company_name: 'Example Biotech',
    company_website: 'https://example.com/',
    company_location: 'South San Francisco, CA',
    company_industry_tags: ['biotechnology', 'protein design'],
    company_description: 'Example company.',
    title: 'Research Intern',
    posting_url: 'https://careers.example.com/jobs/1',
    location: 'San Francisco, CA',
    eligibility: null,
    focus_area: null,
    deadline: null,
    deadline_text: null,
    start_date_text: null,
    paid_status: 'unknown',
    application_type: null,
    status: 'open_verified',
    public_notes: null,
    relevance_score: 80,
    last_checked_at: null,
    first_seen_at: '2026-09-13T00:00:00.000Z',
    source_name: null,
    audience_bucket: 'graduate',
    audience_reason: null,
    scientific_lanes: [],
    job_functions: [],
    methods: [],
    industry_context: [],
    graduate_stage: 'msc_any',
    ...overrides,
  };
}

describe('opportunity card tags', () => {
  it('links compact labels to the original discipline and excludes methods and superseded fields', () => {
    const role = opportunity({
      scientific_lanes: ['Cancer and oncology'], focus_area: 'Genomics and genetics', methods: ['python'],
    });
    expect(disciplineForTag(role, 'Oncology')).toBe('Cancer and oncology');
    expect(disciplineForTag(role, 'Genomics')).toBeUndefined();
    expect(disciplineForTag(role, 'Python')).toBeUndefined();
  });

  it('uses the legacy discipline when controlled lanes are blank', () => {
    const role = opportunity({ scientific_lanes: [' '], focus_area: 'Genomics and genetics' });
    expect(disciplineForTag(role, opportunityTags(role)[0])).toBe('Genomics and genetics');
  });

  it('prefers controlled scientific lanes over legacy focus-area prose', () => {
    expect(opportunityTags(opportunity({
      focus_area: 'Laboratory automation and scientific software; Biological data science and ML',
      scientific_lanes: [
        'Laboratory automation and scientific software',
        'Biological data science and ML',
      ],
      methods: ['python'],
    }))).toEqual(['Lab automation', 'Data science & ML', 'Python']);
  });

  it('compacts legacy focus-area prose when no controlled lane exists', () => {
    expect(opportunityTags(opportunity({
      focus_area: 'Translational cancer research and biomarkers',
    }))).toEqual(['Oncology']);
  });

  it('deduplicates and shortens long job-function labels', () => {
    expect(opportunityTags(opportunity({
      scientific_lanes: ['Bioprocess and manufacturing science'],
      job_functions: ['Process, manufacturing and quality', 'Technical product and program'],
    }))).toEqual(['Bioprocess', 'Manufacturing & quality', 'Technical programs']);
  });
});

describe('company context', () => {
  it('skips generic industry labels and uses the first specific descriptor', () => {
    expect(companyContextLine(opportunity())).toBe('protein design');
  });
});

describe('separate employer postings', () => {
  it('shows distinct graduate and general application tracks without merging their requisitions', () => {
    const graduate = opportunity({ id: 'grad', company_name: 'Ginkgo Bioworks', title: 'Software Graduate Intern, Autonomous Lab', location: 'Emeryville, California', posting_url: 'https://job-boards.greenhouse.io/ginkgobioworks/jobs/5033171007' });
    const general = opportunity({ id: 'general', company_name: 'Ginkgo Bioworks', title: 'Software Intern, Autonomous Lab', location: 'Emeryville, California', posting_url: 'https://job-boards.greenhouse.io/ginkgobioworks/jobs/5033167007' });
    expect(relatedPostingIds([graduate, general])).toEqual(new Set(['grad', 'general']));
    expect(relatedPostingIds([graduate, { ...general, posting_url: graduate.posting_url }])).toEqual(new Set());
    expect(relatedPostingIds([graduate, { ...general, company_name: 'Another employer' }])).toEqual(new Set());
  });
});

describe('posting evidence and CTA labels', () => {
  it('distinguishes a LinkedIn listing from an official employer posting', () => {
    const linkedIn = opportunity({
      posting_url: 'https://www.linkedin.com/jobs/view/example-123',
      company_website: 'https://example.com/',
    });
    expect(postingLinkLabel(linkedIn)).toBe('View LinkedIn posting →');
    expect(sourceEvidenceLabel(linkedIn)).toBe('LinkedIn job posting');
  });

  it('recognizes employer-owned career domains', () => {
    const employer = opportunity({
      posting_url: 'https://careers.example.com/jobs/123',
      company_website: 'https://www.example.com/',
    });
    expect(postingLinkLabel(employer)).toBe('Official posting →');
    expect(sourceEvidenceLabel(employer)).toBe('Employer application page');
  });

  it('recognizes common employer ATS hosts', () => {
    const greenhouse = opportunity({
      posting_url: 'https://job-boards.greenhouse.io/example/jobs/123',
    });
    expect(postingLinkLabel(greenhouse)).toBe('Official posting →');
    expect(sourceEvidenceLabel(greenhouse)).toBe('Employer application page');
  });

  it('preserves named source evidence when available', () => {
    expect(sourceEvidenceLabel(opportunity({ source_name: 'Example careers board' })))
      .toBe('Official employer feed: Example');
  });
});

describe('small public-facing labels', () => {
  it('formats opportunity dates in UTC for hydration-stable output', () => {
    expect(formatOpportunityDate('2026-09-18T00:30:00.000Z')).toBe('Sep 18, 2026');
  });

  it('does not expose internal officer language for ordinary notes', () => {
    expect(noteLabel('Confirm timing before applying.')).toBe('Context');
    expect(noteLabel('Expected monthly compensation: $10,000.')).toBe('Compensation');
  });

  it('normalizes ambiguous deadline text without inventing a date', () => {
    expect(timingFallbackLabel(null)).toBe('Deadline not verified');
    expect(timingFallbackLabel('Unknown')).toBe('Deadline not verified');
    expect(timingFallbackLabel('Unknown; posting was active when checked'))
      .toBe('Deadline not verified; posting was active when checked');
    expect(timingFallbackLabel('Rolling')).toBe('Rolling / no fixed deadline stated');
    expect(timingFallbackLabel('Not stated or rolling')).toBe('Deadline not verified');
  });
});
