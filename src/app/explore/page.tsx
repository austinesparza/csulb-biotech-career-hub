import Link from 'next/link';
import { INTERESTS } from '@/lib/fields';
import { FieldFinder } from '@/components/field-finder';

export const metadata = { title: 'Explore careers | CSULB Biotech Career Hub' };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{interest?: string}> }) {
  const { interest } = await searchParams;
  const selected = INTERESTS.find(i => i === interest) ?? '';
  return (
    <div className="site-wrap collection">
      <header className="journey-head">
        <div>
          <p className="kicker">Career guides</p>
          <h1>Explore biotech careers</h1>
          <p>Start with a skill you enjoyed in class or a kind of work you want to try. Each guide includes job titles and an organization to research.</p>
        </div>
        <Link className="journey-button" href="/explore/compare">Compare fields <span aria-hidden="true">→</span></Link>
      </header>
      <FieldFinder key={selected} initialInterest={selected} />
    </div>
  );
}
