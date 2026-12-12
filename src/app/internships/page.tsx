import { FOCUS_AREAS } from '@/lib/focusAreas';
import { sanitizeSearchTerm } from '@/lib/normalize';
import {
  normalizeOpportunityAudienceFilter,
} from '@/lib/opportunityAudience';
import { createPublicServerClient } from '@/lib/supabase/public-server';
import type { PublicOpportunity } from '@/lib/types';
import { Board } from './board';
import './board-refinements.css';

export const dynamic = 'force-dynamic';

interface Search {
  q?: string;
  focus?: string;
  loc?: string;
  paid?: string;
  sort?: string;
  audience?: string;
}

type CompanyContextFields =
  | 'company_website'
  | 'company_location'
  | 'company_industry_tags'
  | 'company_description';

type PublicOpportunityRow = Omit<PublicOpportunity, CompanyContextFields>;

interface PublicCompanyContext {
  name: string;
  website: string | null;
  location: string | null;
  industry_tags: string[] | null;
  description: string | null;
}

function companyKey(name: string): string {
  return name.trim().toLowerCase();
}

export default async function InternshipsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const q = sanitizeSearchTerm(params.q);
  const focus = sanitizeSearchTerm(params.focus);
  const loc = sanitizeSearchTerm(params.loc);
  const paid = params.paid === 'paid' ? 'paid' : undefined;
  const sort = ['deadline', 'newest', 'company'].includes(params.sort ?? '') ? params.sort : undefined;
  const audience = normalizeOpportunityAudienceFilter(params.audience);
  const supabase = createPublicServerClient();

  const [opportunityResult, companyResult] = await Promise.all([
    supabase.rpc('search_public_opportunities', {
      p_query: q ?? null,
      p_focus: focus ?? null,
      p_location: loc ?? null,
      p_paid_only: !!paid,
      p_sort: sort ?? 'recommended',
      p_limit: 200,
    }),
    supabase
      .from('public_companies')
      .select('name,website,location,industry_tags,description'),
  ]);

  const { data, error } = opportunityResult;
  const companyRows = (companyResult.data ?? []) as PublicCompanyContext[];
  const companyByName = new Map(companyRows.map((company) => [companyKey(company.name), company]));
  const opportunities = ((data ?? []) as PublicOpportunityRow[]).map((opportunity): PublicOpportunity => {
    const company = companyByName.get(companyKey(opportunity.company_name));
    return {
      ...opportunity,
      company_website: company?.website ?? null,
      company_location: company?.location ?? null,
      company_industry_tags: company?.industry_tags ?? [],
      company_description: company?.description ?? null,
    };
  });

  if (companyResult.error) {
    console.warn('[opportunities] public company context unavailable', {
      code: companyResult.error.code ?? null,
      message: companyResult.error.message,
    });
  }

  return (
    <div className="site-wrap">
      <header className="page-head">
        <h1>Biotech opportunities</h1>
        <p className="lede">
          Search internships, co-ops, and research roles. Compare eligibility,
          timing, location, and pay, then confirm the details at the employer source.
        </p>
      </header>

      <section className="board-shell" aria-labelledby="board-title">
        <h2 className="sr-only" id="board-title">Opportunity board</h2>

        <form className="filters" id="opportunity-filters" method="get">
          <label className="filter-field filter-search">
            <span>Search</span>
            <input name="q" defaultValue={q ?? ''} placeholder="Employer, role, method, or location" maxLength={80} />
          </label>
          <label className="filter-field">
            <span>Discipline</span>
            <select name="focus" defaultValue={focus ?? ''}>
              <option value="">All disciplines</option>
              {FOCUS_AREAS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>Location</span>
            <input name="loc" defaultValue={loc ?? ''} placeholder="City, state, or remote" maxLength={40} />
          </label>
          <label className="filter-field">
            <span>Sort</span>
            <select name="sort" defaultValue={sort ?? ''}>
              <option value="">Recommended</option>
              <option value="deadline">Deadline</option>
              <option value="newest">Newest</option>
              <option value="company">Company A to Z</option>
            </select>
          </label>
          <button className="primary-button">Search</button>
          <label className="filter-field paid-filter">
            <input name="paid" type="checkbox" value="paid" defaultChecked={!!paid} />
            <span>Paid or stipend only</span>
          </label>
        </form>

        {audience && opportunities.length === 0 && (
          <input type="hidden" form="opportunity-filters" name="audience" value={audience} />
        )}
        {error && <div className="notice"><span>!</span><span>Could not load opportunities. Please try again later.</span></div>}
        {!error && opportunities.length === 0 && (
          <div className="notice"><span>◇</span><span>No matching opportunities right now. Try another filter, <a href="/internships">clear filters</a> or <a href="/submit">submit a role</a>.</span></div>
        )}
        {opportunities.length > 0 && (
          <Board
            opportunities={opportunities}
            sorted={!!sort}
            initialAudience={audience}
            referenceTime={new Date().toISOString()}
          />
        )}
      </section>
    </div>
  );
}
