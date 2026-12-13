'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FIELDS, INTERESTS, matchesField } from '@/lib/fields';
import { FieldCards } from './field-cards';

export function FieldFinder({ compact = false, initialInterest = '' }: { compact?: boolean; initialInterest?: string }) {
  const [term, setTerm] = useState('');
  const [interest, setInterest] = useState(initialInterest);
  const fields = FIELDS.filter(f => matchesField(f, interest, term));
  const featured = ['cancer', 'bioprocess', 'protein_drug'];
  const shown = compact
    ? (interest ? fields.slice(0, 3) : fields.filter(f => featured.includes(f.id)))
    : fields;
  const heading = compact ? 'Explore by interest' : 'Find a field';
  return (
    <section className="finder" aria-label={heading}>
      <div className="finder-heading">
        <h2>{heading}</h2>
        {compact
          ? <Link className="journey-link" href={interest ? '/explore?interest=' + encodeURIComponent(interest) : '/explore'}>All {fields.length} {interest ? 'matches' : 'fields'} <span aria-hidden="true">→</span></Link>
          : <label className="finder-search">
            <span className="sr-only">Search fields, roles or skills</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
            <input type="search" value={term} maxLength={80} onChange={e => setTerm(e.target.value)} placeholder="Try Python, DNA or microscopy" />
          </label>}
      </div>
      <div className="interest-bar" role="group" aria-label="Type of work">
        {['', ...INTERESTS].map(option => <button key={option} type="button" onClick={() => setInterest(option)} aria-pressed={interest === option}>{option || (compact ? 'Featured' : 'All fields')}</button>)}
      </div>
      <p className={compact ? 'sr-only' : 'finder-count'} aria-live="polite">{shown.length} {shown.length === 1 ? 'field' : 'fields'}{interest ? ' · ' + interest : ''}{term ? ' matching “' + term + '”' : ''}</p>
      {fields.length > 0
        ? <FieldCards fields={shown} />
        : <div className="journey-empty">Try a broader skill or interest. <button type="button" onClick={() => {setTerm(''); setInterest('');}}>Reset search</button></div>}
      {compact && <div className="finder-foot">
        <Link href="/explore/compare" className="journey-link">Compare two fields <span aria-hidden="true">→</span></Link>
        <Link href="/companies?past=socal" className="journey-link">Past roles in Southern California <span aria-hidden="true">→</span></Link>
        <Link href="/companies" className="journey-link">Browse employers <span aria-hidden="true">→</span></Link>
      </div>}
    </section>
  );
}
