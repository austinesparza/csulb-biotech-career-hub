import Link from 'next/link';
import { PROFILES, comparisonLink, type RegionalProfile } from '@/lib/regionalProfiles';
import { buildDirectory } from '@/lib/employerDirectory';
import './comparison.css';

export const metadata = { title: 'Compare local employers | CSULB Biotech Career Hub' };

// Comparisons deliberately work without the recruiting feed.
const history = buildDirectory([], []).flatMap(c => c.historical_roles);

function Choice({profile, name}: {profile: RegionalProfile; name: 'first' | 'second'}) {
  return <label>{name === 'first' ? 'First employer' : 'Second employer'}
    <select name={name} defaultValue={profile.id}>
      {PROFILES.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
    </select>
  </label>;
}

function Profile({profile, index}: {profile: RegionalProfile; index: number}) {
  const example = history.find(role => role.id === profile.archiveId && role.company === profile.name);
  return <article className="regional-profile">
    <header>
      <p><span aria-hidden="true">{index === 0 ? 'A' : 'B'}</span>{profile.sector}</p>
      <h2>{profile.name}</h2>
    </header>
    <section>
      <h3>What the work involves</h3>
      <p>{profile.work}</p>
      <a href={profile.source} target="_blank" rel="noreferrer">{profile.sourceLabel} →</a>
    </section>
    <section className="regional-example">
      <h3>Past local role</h3>
      {example ? <><strong>{example.title}</strong><p>{example.location} · {example.cycle}</p></> : <p>No archived example available.</p>}
    </section>
    <section>
      <h3>Job titles to search</h3>
      <ul>{profile.search.map(title => <li key={title}>{title}</li>)}</ul>
    </section>
    <section>
      <h3>Ask someone who works here</h3>
      <p>{profile.ask}</p>
    </section>
    <Link href={'/companies?q=' + encodeURIComponent(profile.name)}>View employer and history →</Link>
  </article>;
}

export default async function CompareEmployers({searchParams}: {
  searchParams: Promise<{first?: string; second?: string}>;
}) {
  const params = await searchParams;
  const first = PROFILES.find(p => p.id === params.first) ?? PROFILES.find(p => p.id === 'zymo')!;
  const second = PROFILES.find(p => p.id === params.second) ?? PROFILES.find(p => p.id === first.pair)!;
  return <div className="site-wrap regional-comparison">
    <Link className="journey-link" href="/companies?past=socal">← Southern California employers</Link>
    <h1>Compare employers</h1>
    <p>Choose two organizations from the club’s Southern California archive. The titles below are ideas for your next search. Check the <Link href="/internships">board</Link> for current listings.</p>
    <form className="compare-pick" method="get" key={first.id + ':' + second.id}>
      <Choice profile={first} name="first" />
      <Choice profile={second} name="second" />
      <button type="submit" className="journey-button">Compare →</button>
    </form>
    {first.id === second.id
      ? <p className="journey-empty" role="alert">Choose two different employers. <Link href={comparisonLink(first)}>Try a suggested pairing →</Link></p>
      : <div className="regional-pair">
          <Profile profile={first} index={0} />
          <Profile profile={second} index={1} />
        </div>}
  </div>;
}
