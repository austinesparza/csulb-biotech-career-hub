'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { FOCUS_AREAS } from '@/lib/focusAreas';

const sortLabels = { deadline: 'Deadline', newest: 'Newest', company: 'Company A to Z' };
type Filters = Partial<Record<'q' | 'loc' | 'sort' | 'paid' | 'focus', string | null>>;

export function BoardSearch({ values }: { values: Filters }) {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const { q, focus, loc, sort, paid } = values;
  const applied = Object.entries(values).filter(([, value]) => !!value);
  const count = applied.filter(([key]) => key !== 'q').length;
  function without(key: string) {
    const next = new URLSearchParams();
    for (const [name, value] of applied) if (name !== key && value) next.set(name, value);
    const level = params.get('audience');
    if (level) next.set('audience', level);
    return '/internships' + (next.size ? '?' + next : '') + '#results';
  }

  return (
    <form className="filters" id="opportunity-filters" action="/internships#results" method="get" role="search" aria-label="Opportunities">
      <label className="filter-field filter-search">
        <span>Search</span>
        <input type="search" name="q" defaultValue={q ?? ''} placeholder="Employer, role or method" maxLength={80} />
      </label>
      <button type="button" className="filter-toggle" aria-expanded={open} aria-controls="search-fields" onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 7h5m6 0h9M2 17h10m6 0h4"/><circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
        </svg>
        Filters &amp; sort{count ? ` (${count})` : ''} <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div id="search-fields" data-open={open}>
        <label className="filter-field">
          <span>Discipline</span>
          <select name="focus" defaultValue={focus ?? ''}>
            <option value="">All disciplines</option>
            {focus && !FOCUS_AREAS.includes(focus) && <option value={focus}>{focus}</option>}
            {FOCUS_AREAS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Location</span>
          <input name="loc" defaultValue={loc ?? ''} placeholder="City or remote" maxLength={40} />
        </label>
        <label className="filter-field">
          <span>Sort</span>
          <select name="sort" defaultValue={sort ?? ''}>
            <option value="">Best match</option>
            {Object.entries(sortLabels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="filter-field paid-filter">
          <input name="paid" type="checkbox" value="paid" defaultChecked={!!paid} />
          <span>Paid or stipend only</span>
        </label>
      </div>
      <button type="submit" className="primary-button">Search</button>
      <div className="applied-filters">
        {applied.map(([key,value]) => {
          const label = key === 'sort' ? sortLabels[value as keyof typeof sortLabels]
            : key === 'paid' ? 'Paid or stipend' : value;
          return <Link key={key} href={without(key)} aria-label={`Remove ${label} ${key === 'sort' ? 'sort' : 'filter'}`}>
            {label} <span aria-hidden="true">×</span>
          </Link>;
        })}
        <Link href="/internships" className="clear-search" onClick={event => event.currentTarget.closest('form')?.reset()}>Clear filters</Link>
      </div>
    </form>
  );
}
