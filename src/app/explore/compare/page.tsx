import Image from 'next/image';
import Link from 'next/link';
import { FIELDS, getField, type Field } from '@/lib/fields';

export const metadata = { title: 'Compare fields | CSULB Biotech Career Hub' };

function FieldSelect({ field, name, label }: { field: Field; name: string; label: string }) {
  return <label>{label}
    <select name={name} defaultValue={field.id}>
      {FIELDS.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
    </select>
  </label>;
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{first?: string; second?: string}> }) {
  const params = await searchParams;
  const first = getField(params.first) ?? FIELDS[0];
  const second = getField(params.second) ?? getField(first.related)!;
  const selected = [first, second];
  return (
    <div className="site-wrap compare">
      <Link className="journey-link trail" href="/explore">← All career guides</Link>
      <h1>Compare fields</h1>
      <p>Choose two fields to see how the work differs. Bookmark this page to revisit your comparison.</p>
      <form method="get" className="compare-pick">
        <FieldSelect name="first" field={first} label="First field" />
        <FieldSelect name="second" field={second} label="Second field" />
        <button type="submit" className="journey-button">Compare →</button>
      </form>
      {first.id === second.id ? <p className="journey-empty" role="alert">Choose two different fields. <Link href={'/explore/compare?first=' + first.id}>Compare with a related field</Link></p>
        : <div className="compare-sheet">
          {selected.map(f => <article key={f.id}>
            <div className="tile-art"><Image src={'/brand/' + f.image + '.webp'} alt={f.subject} fill sizes="(max-width: 600px) 95vw, 45vw" /></div>
            <h2><Link href={'/explore/' + f.id}>{f.title} →</Link></h2>
            <p>{f.question}</p>
            <div><h3>Example role</h3><strong>{f.roles[0][0]}</strong><p>{f.roles[0][1]}</p></div>
            <div><h3>Search terms</h3><ul className="skill-list">{f.skills.map(s => <li key={s}>{s}</li>)}</ul></div>
            <div><h3>Practice project</h3><p>{f.project}</p></div>
            <div><h3>Organization to research</h3><a href={f.employer[1]} target="_blank" rel="noreferrer">{f.employer[0]} →</a><p>{f.employer[2]}</p></div>
            <Link className="journey-link" href={'/explore/' + f.id}>Read the guide →</Link>
          </article>)}
        </div>}
    </div>
  );
}
