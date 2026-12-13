import Link from 'next/link';
import { createPublicServerClient, publicFeedSignal } from '@/lib/supabase/public-server';
import { buildDirectory, unnamedRoles } from '@/lib/employerDirectory';
import './directory.css';
import { CompanyDirectory } from './company-directory';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Employers | CSULB Biotech Career Hub' };

export default async function CompaniesPage() {
  const client = createPublicServerClient();
  const [companies, roles] = await Promise.all([
    client.from('public_companies').select('*').order('name').abortSignal(publicFeedSignal()).retry(false),
    client.from('public_opportunities').select('company_name,scientific_lanes,title,location').limit(1000)
      .abortSignal(publicFeedSignal()).retry(false),
  ]);
  const directory = buildDirectory(companies.data ?? [], roles.data ?? []);
  return (
    <div className="site-wrap company-page">
      <header className="journey-head employer-cover">
        <div>
          <p className="kicker">Employer directory</p>
          <h1>Who works in your field?</h1>
          <p>Find employers by field or past internship location. Save a few to revisit.</p>
        </div>
        <Link className="journey-link" href="/explore">Career guides →</Link>
      </header>
      {companies.error && <p className="journey-empty" role="status">Current counts are unavailable. You can still explore employers and earlier roles.</p>}
      {(roles.error || roles.data?.length === 1000) && <p role="status">Some current roles may be missing from field matches. Check the opportunity board.</p>}
      <CompanyDirectory companies={directory} currentUnavailable={!!companies.error} />
      <details className="unattributed">
        <summary>Earlier titles without a recorded employer ({unnamedRoles.length})</summary>
        <p>Use these historical titles for search ideas. The club could not attribute them to an organization.</p>
        <ul className="guide-rows">{unnamedRoles.map(r => <li key={r.id}>{r.title} · {r.cycle}</li>)}</ul>
      </details>
    </div>
  );
}
