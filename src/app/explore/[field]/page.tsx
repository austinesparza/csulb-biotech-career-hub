import Image from 'next/image';
import { activePublicRows } from '@/lib/publicDeadlines';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import history from '../../../../data/historical-opportunities.json';
import { boardFor, getField } from '@/lib/fields';
import { LANE_LABELS } from '@/lib/focusAreas';
import { createPublicServerClient, publicFeedSignal } from '@/lib/supabase/public-server';
import { needsConfirmation } from '@/lib/opportunityLifecycle';
import type { PublicOpportunity } from '@/lib/types';

type Props = { params: Promise<{ field: string }> };

export async function generateMetadata({ params }: Props) {
  const field = getField((await params).field);
  return { title: (field?.title ?? 'Explore') + ' | CSULB Biotech Career Hub' };
}

export default async function GuidePage({ params }: Props) {
  const field = getField((await params).field);
  if (!field) notFound();
  const adjacent = getField(field.related)!;
  const examples = history.roles.filter(r => field.examples.includes(r.id));
  const { data, error } = await createPublicServerClient().rpc('search_public_opportunities', {
    p_query: null, p_focus: LANE_LABELS[field.id], p_location: null, p_paid_only: false, p_sort: 'newest', p_limit: 12,
  }).abortSignal(publicFeedSignal());
  const now = new Date().getTime();
  const roles = activePublicRows((data ?? []) as PublicOpportunity[], now).slice(0, 3);
  const [employer, url, context] = field.employer;

  return (
    <article className="site-wrap field-guide">
      <Link className="journey-link trail" href="/explore">← All career guides</Link>
      <header className="field-cover">
        <div>
          <p className="kicker">Career guide</p>
          <h1>{field.title}</h1>
          <p>{field.question}</p>
          <Link className="journey-button" href={'/explore/compare?first=' + field.id + '&second=' + adjacent.id}>Compare fields <span aria-hidden="true">→</span></Link>
        </div>
        <figure>
          <Image src={'/brand/' + field.image + '.webp'} fill alt="" preload sizes="(max-width: 740px) 95vw, 45vw" />
          <figcaption>{field.subject} · <Link href="/image-credits">Credits</Link></figcaption>
        </figure>
      </header>
      <section className="chapter">
        <h2>What the work looks like</h2>
        <div>
          {field.roles.map(([title, description]) => <div key={title}><h3>{title}</h3><p>{description}</p></div>)}
          <p className="guide-note">These examples give you titles to search. Responsibilities and entry requirements vary by employer.</p>
          <a href={field.source[1]} className="journey-link" target="_blank" rel="noreferrer">{field.source[0]} →</a>
        </div>
      </section>
      <section className="chapter">
        <h2>Try it yourself</h2>
        <div>
          <div><h3>A practice project</h3><p>{field.project}</p></div>
          <div><h3>Terms to look for</h3><ul className="skill-list">{field.skills.map(s => <li key={s}>{s}</li>)}</ul></div>
          <Link className="journey-link" href="/eligibility">Use your experience in an application →</Link>
        </div>
      </section>
      <section className="chapter">
        <h2>Where to look</h2>
        <div>
          <div><h3><a href={url} rel="noreferrer" target="_blank">{employer} →</a></h3><p>{context}</p></div>
          {examples.length > 0 && <div>
            <h3>Past examples from the club</h3>
            <p className="guide-note">These titles are from earlier cycles. Use them as search terms. They carry no current hiring or eligibility information.</p>
            <ul className="guide-rows">{examples.map(r => <li key={r.id}>
              <strong>{r.title}</strong>
              <span>{r.company === 'Employer not recorded' ? r.company : <Link href={'/companies?q=' + encodeURIComponent(r.company)}>{r.company}</Link>} · {r.cycle}</span>
            </li>)}</ul>
          </div>}
          <Link className="journey-link" href={'/companies?field=' + field.id}>Explore employers in this field →</Link>
        </div>
      </section>
      <section className="chapter">
        <h2>On the board</h2>
        <div>
          {error ? <p role="status">We couldn’t check current listings. The guide and employer resources are still available.</p>
            : roles.length ? <ul className="guide-rows">{roles.map(o => <li key={o.id}>
              <Link href={boardFor(field.id) + '#role-' + o.id}>{o.title} →</Link>
              <span>{o.company_name}{needsConfirmation(o, now) && ' · Check availability'}</span>
            </li>)}</ul>
              : <p>No matching roles are listed today. Try the employer above or explore {adjacent.title.toLowerCase()}.</p>}
          <Link className="journey-link" href={roles.length ? boardFor(field.id) : '/internships'}>{roles.length ? 'See all roles in this field' : 'Browse all roles'} →</Link>
        </div>
      </section>
      <aside className="guide-next">
        <p className="kicker">Related field</p>
        <h2><Link href={'/explore/' + adjacent.id}>{adjacent.title} →</Link></h2>
        <p>{field.difference}</p>
      </aside>
    </article>
  );
}
