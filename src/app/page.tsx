import { studentRows } from '@/lib/previewReview';
import Image from 'next/image';
import { studentDeadlineNote } from '@/lib/publicDeadlines';
import Link from 'next/link';
import { companyLogoAsset } from '@/lib/companyLogos';
import { createPublicServerClient, publicFeedSignal } from '@/lib/supabase/public-server';
import { formatOpportunityDate } from '@/lib/opportunityCard';
import { needsConfirmation } from '@/lib/opportunityLifecycle';
import { FieldFinder } from '@/components/field-finder';
import { SciencePlate } from '@/components/science-plate';
import { EmployerLogo } from '@/components/employer-logo';
import zebrafishVasculature from '../../public/brand/zebrafish-vasculature.webp';
import type { PublicOpportunity } from '@/lib/types';

export const dynamic = 'force-dynamic';

function FeaturedCompany({ name }: { name: string }) {
  const logo = companyLogoAsset(name);
  return (
    <span className={`featured-company${logo ? ` has-logo logo-${logo.fit}${logo.surface ? ' logo-surface-' + logo.surface : ''}${logo.presentation ? ' image-' + logo.presentation : ''}` : ' is-wordmark'}`}>
      {logo ? <EmployerLogo src={logo.src} name={name} /> : <span>{name}</span>}
    </span>
  );
}

export default async function HomePage() {
  const { data, error } = await createPublicServerClient()
    .from('public_opportunities')
    .select('id,title,posting_url,company_name,location,deadline,deadline_text,date_basis,status,last_checked_at,source_check_result')
    .order('first_seen_at', { ascending: false }).limit(16)
    .abortSignal(publicFeedSignal()).retry(false);
  const now = new Date().getTime();
  const featured = studentRows((data ?? []) as PublicOpportunity[], now).slice(0, 4);

  return (
    <div className="journal">
      <header className="cover">
        <div className="site-wrap cover-spread">
          <div className="cover-copy">
            <p className="kicker">CSULB Biotechnology Club</p>
            <h1>A field guide to<br /><em>biotech careers.</em></h1>
            <p>Explore the work behind a job title. Find biotech employers and internships that fit your interests.</p>
            <div className="cover-links">
              <Link href="/explore" className="journey-button">Explore careers <span aria-hidden="true">→</span></Link>
              <Link href="/internships" className="journey-link">Browse roles <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <SciencePlate />
        </div>
      </header>
      <div className="site-wrap">
        <FieldFinder compact />
        <section className="featured-ledger" aria-labelledby="featured-title">
          <header className="finder-heading">
            <h2 id="featured-title">Recently listed</h2>
            <Link className="journey-link" href="/internships">All opportunities <span aria-hidden="true">→</span></Link>
          </header>
          {error ? <p role="status">Listings are unavailable. <Link href="/companies">Explore employers</Link> while the board reconnects.</p>
            : featured.length ? (
              <ol className="featured-list">
                {featured.map(o => <li key={o.id}>
                  <Link href={'/internships?q=' + encodeURIComponent(o.company_name) + '#role-' + o.id}>
                    <FeaturedCompany name={o.company_name} />
                    <span className="featured-role"><strong>{o.title}</strong>
                      <small>{[o.company_name, o.location, needsConfirmation(o, now) && 'Check availability'].filter(Boolean).join(' · ')}</small>
                    </span>
                    <time>{o.deadline ? 'Apply by ' + formatOpportunityDate(o.deadline) : 'Deadline not verified'} {studentDeadlineNote(o)}</time>
                    <span className="featured-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>)}
              </ol>
            ) : <p>No current listings. <Link href="/companies">Explore past roles by employer</Link> to plan your next search.</p>}
        </section>
      </div>
      <section className="home-zebrafish-coda" aria-label="Application planning">
        <div className="home-zebrafish-media">
          <Image src={zebrafishVasculature} alt="Blood vessels in a developing zebrafish embryo" fill sizes="100vw" />
        </div>
        <div className="home-zebrafish-copy">
          <h2>When should you start looking?</h2>
          <Link href="/calendar">See past recruiting cycles and current deadlines <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
