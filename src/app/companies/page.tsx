import { studentRows } from '@/lib/previewReview';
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
    client.from('public_opportunities').select('id,posting_url,status,last_checked_at,source_check_result,company_name,scientific_lanes,title,location,deadline,deadline_text,date_basis').limit(1000)
      .abortSignal(publicFeedSignal()).retry(false),
  ]);
  const incomplete = !!roles.error || roles.data?.length === 1000;
  const active = studentRows(roles.data ?? [], new Date().getTime());
  // Never subtract by an ambiguous employer name or trust a truncated feed.
  const counts = new Map<string, number>();
  for (const row of active) counts.set(row.company_name, (counts.get(row.company_name) ?? 0) + 1);
  const directory = buildDirectory((companies.data ?? []).map(company => ({
    ...company, open_count: incomplete ? 0 : Math.min(company.open_count, counts.get(company.name) ?? 0),
  })), active);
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
      {(companies.error || incomplete) && <p className="journey-empty" role="status">Current counts are unavailable. You can still explore employers and earlier roles.</p>}
      <CompanyDirectory companies={directory} currentUnavailable={!!companies.error || incomplete} />
      <details className="unattributed">
        <summary>Earlier titles without a recorded employer ({unnamedRoles.length})</summary>
        <p>Use these historical titles for search ideas. The club could not attribute them to an organization.</p>
        <ul className="guide-rows">{unnamedRoles.map(r => <li key={r.id}>{r.title} · {r.cycle}</li>)}</ul>
      </details>
    </div>
  );
}
