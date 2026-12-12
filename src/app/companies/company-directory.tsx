'use client';

import Link from 'next/link';
import { useState } from 'react';
import { companyLogoAsset } from '@/lib/companyLogos';
import { EmployerLogo } from '@/components/employer-logo';
import { FIELDS, getField } from '@/lib/fields';
import type { DirectoryCompany } from '@/lib/employerDirectory';
import { employerMatches, localHistory } from '@/lib/employerSearch';

const PAGE_SIZE = 15;

export function CompanyDirectory({companies, currentUnavailable, initialField, initialQuery, localOnly}: {
  companies: DirectoryCompany[]; currentUnavailable: boolean; initialField: string; initialQuery: string; localOnly: boolean;
}) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [query, setQuery] = useState(initialQuery);
  const [field, setField] = useState(initialField);
  const [sector, setSector] = useState('');
  const [status, setStatus] = useState<'all' | 'current' | 'archive' | 'local'>(localOnly ? 'local' : 'all');
  const sectors = [...new Set(companies.flatMap(c => c.industry_tags ?? []))].sort();
  const matches = companies.filter(c => employerMatches(c, query, sector, field));
  const groups = {
    all: matches,
    current: matches.filter(c => c.open_count > 0),
    local: matches.filter(c => localHistory(c).length > 0),
    archive: matches.filter(c => c.historical_roles.length),
  };
  const filtered = groups[status];
  const displayed = filtered.slice(0, limit);

  function showMore() {
    const next = displayed.length;
    setLimit(limit + PAGE_SIZE);
    requestAnimationFrame(() => document.getElementById('employer-' + next)?.focus());
  }

  return (
    <>
      <div id="directory-filters" className="directory-search" onChange={() => setLimit(PAGE_SIZE)}>
        <label>Search employers
          <input type="search" value={query} maxLength={160} onChange={e => setQuery(e.target.value)} placeholder="Employer, city or earlier role" />
        </label>
        <label>Career field
          <select value={field} onChange={e => setField(e.target.value)}>
            <option value="">All fields</option>
            {FIELDS.map(f => <option value={f.id} key={f.id}>{f.title}</option>)}
          </select>
        </label>
        <label>Sector or role focus
          <select value={sector} onChange={e => setSector(e.target.value)}>
            <option value="">All sectors and roles</option>
            {sectors.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className="journey-link" type="button" onClick={() => {setQuery('');setField('');setSector('');setStatus('all');setLimit(PAGE_SIZE);}}>Reset</button>
      </div>
      <div className="interest-bar" role="group" aria-label="Filter by employer history">
        {([['all','All employers'], ['current','On the board'], ['archive','Past roles'], ['local','Southern California history']] as const).map(([key,label]) =>
          <button type="button" key={key} disabled={currentUnavailable && key === 'current'}
            aria-pressed={status === key} onClick={() => {setStatus(key); setLimit(PAGE_SIZE);}}>{label} {key === 'current' && currentUnavailable ? 'unavailable' : groups[key].length}</button>)}
      </div>
      <p className="finder-count" aria-live="polite">{filtered.length} employer{filtered.length === 1 ? '' : 's'}{field && <> · <Link href={'/explore/' + field}>{getField(field)?.title} guide →</Link></>}</p>
      {status === 'local' && <p className="directory-note">These employers appeared in earlier club searches in Los Angeles, Orange, San Diego or Ventura County. Locations describe past roles. Current listings may be elsewhere.</p>}
      {!filtered.length ? <div className="journey-empty">
        No matching employers. {status !== 'all' && <button type="button" onClick={() => setStatus('all')}>Include all employers</button>}{' '}
        <Link href="/explore">Explore other fields →</Link>
      </div> : (
        <ul className="employer-list">
          {displayed.map((company, index) => {
            const history = status === 'local' ? localHistory(company) : company.historical_roles;
            const locations = [...new Set(history.map(role => role.location).filter(Boolean))];
            const logo = companyLogoAsset(company.name);
            return (
              <li key={company.id}>
                <div className={`company-directory-mark${logo ? ` has-logo logo-${logo.fit}${logo.surface ? ' logo-surface-' + logo.surface : ''}${logo.presentation ? ' image-' + logo.presentation : ''}` : ''}`}>
                  {logo ? <EmployerLogo src={logo.src} name={company.name} decorative /> :
                    <span aria-hidden="true">{company.name.split(' ').slice(0, 2).map(s => s[0]).join('')}</span>}
                </div>
                <div>
                  <h2 tabIndex={-1} id={'employer-' + index}>{company.name}</h2>
                  <p>{[company.sector || company.industry_tags?.slice(0, 2).join(' · '), company.location].filter(Boolean).join(' · ')}</p>
                  {company.description && <p>{company.description}</p>}
                  <div className="field-refs">
                    {company.fields.map(id => <Link key={id} href={'/explore/' + id}>{getField(id)?.title} →</Link>)}
                  </div>
                  {locations.length > 0 && <p className="past-sites">Past locations · {locations.join(' / ')}</p>}
                  {history.length > 0 && <details key={status} className="company-history">
                    <summary>{history.length} past role{history.length === 1 ? '' : 's'}</summary>
                    <ol>{history.map(r => <li key={r.id}>
                      <div><span>{r.cycle}</span><span>{r.focus}</span></div>
                      <h3>{r.title}</h3>
                      {r.location && <p>{r.location}</p>}
                      <a href={r.url} target="_blank" rel="noopener noreferrer nofollow">Archived source →</a>
                    </li>)}</ol>
                    <p className="company-history-note">Earlier posts may have expired. Verify new openings with the employer.</p>
                  </details>}
                </div>
                <div className="directory-actions">
                  {company.open_count > 0 &&
                    <Link className="journey-link" href={'/internships?q=' + encodeURIComponent(company.name)}>{company.open_count} listed role{company.open_count === 1 ? '' : 's'} →</Link>}
                  {company.website && <a href={company.website} target="_blank" rel="noopener noreferrer nofollow">Employer site →</a>}
                  {company.resources.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{company.resources.length > 1 ? name : 'Explore organization'} →</a>)}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="finder-foot">
        {filtered.length > displayed.length &&
          <button type="button" className="journey-button" onClick={showMore}>
            Show {Math.min(PAGE_SIZE, filtered.length - displayed.length)} more employers ({filtered.length - displayed.length} remaining)
          </button>}
        <a className="journey-link" href="#directory-filters">Back to filters ↑</a>
      </div>
    </>
  );
}
