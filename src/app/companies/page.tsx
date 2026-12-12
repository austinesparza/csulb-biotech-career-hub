import Link from 'next/link';
import { createPublicServerClient, publicFeedSignal } from '@/lib/supabase/public-server';
import { buildDirectory, unnamedRoles } from '@/lib/employerDirectory';
import { getField } from '@/lib/fields';
import { CompanyDirectory } from './company-directory';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Employers | CSULB Biotech Career Hub' };

export default async function CompaniesPage({ searchParams }: {searchParams: Promise<{q?:string; field?:string; past?:string}>}) {
  const params = await searchParams;
  const localOnly = params.past === 'socal';
  const initialField = getField(params.field)?.id ?? '';
  const initialQuery = typeof params.q === 'string' ? params.q.slice(0, 160).trim() : '';
  const client = createPublicServerClient();
  const [companies, roles] = await Promise.all([
    client.from('public_companies').select('*').order('name').abortSignal(publicFeedSignal()).retry(false),
    client.from('public_opportunities').select('company_name,scientific_lanes').limit(1000)
      .abortSignal(publicFeedSignal()).retry(false),
  ]);
  const directory = buildDirectory(companies.data ?? [], roles.data ?? []);
  return (
    <div className="site-wrap company-page">
      <header className="journey-head">
        <div>
          <p className="kicker">Employer directory</p>
          <h1>Who works in your field?</h1>
          <p>Explore the organizations behind the science. A field match can come from a guide or a past role. Check the board for current listings.</p>
        </div>
        <Link className="journey-link" href="/explore">All career guides →</Link>
      </header>
      {companies.error && <p className="journey-empty" role="status">Current counts are unavailable. You can still explore employers and earlier roles.</p>}
      {(roles.error || roles.data?.length === 1000) && <p role="status">Some current roles may be missing from field matches. Check the opportunity board.</p>}
      <CompanyDirectory key={JSON.stringify([initialQuery, initialField, localOnly])} localOnly={localOnly} companies={directory}
        initialField={initialField} initialQuery={initialQuery} currentUnavailable={!!companies.error} />
      <details className="unattributed">
        <summary>Earlier titles without a recorded employer ({unnamedRoles.length})</summary>
        <p>Use these historical titles for search ideas. The club could not attribute them to an organization.</p>
        <ul className="guide-rows">{unnamedRoles.map(r => <li key={r.id}>{r.title} · {r.cycle}</li>)}</ul>
      </details>
    </div>
  );
}
