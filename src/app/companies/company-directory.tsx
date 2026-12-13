'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { companyLogoAsset } from '@/lib/companyLogos';
import { EmployerLogo } from '@/components/employer-logo';
import { comparisonLink } from '@/lib/regionalProfiles';
import { FIELDS, getField } from '@/lib/fields';
import type { DirectoryCompany } from '@/lib/employerDirectory';
import { COUNTIES, employerMatches, localHistory } from '@/lib/employerSearch';
import { useShortlist } from './use-shortlist';

const PAGE_SIZE = 15;
const views = [
  ['all', 'All'], ['current', 'Listed'], ['archive', 'Past roles'],
  ['socal', 'Southern California'], ['saved', 'Saved'],
] as const;

export function CompanyDirectory({companies, currentUnavailable}: {
  companies: DirectoryCompany[]; currentUnavailable: boolean;
}) {
  const {saved, ready, temporary, toggle} = useShortlist();
  const params = useSearchParams();
  const focusNext = useRef<number | null>(null);
  const sectors = [...new Set(companies.flatMap(c => [
    ...(c.sector ? [c.sector] : []), ...(c.industry_tags ?? []),
  ]))].sort();
  // Next may defer URL updates. Keep keystrokes synchronous until the field loses focus.
  const [draft, setDraft] = useState<string | null>(null);
  const query = draft ?? (params.get('q') ?? '').slice(0, 160);
  const field = getField(params.get('field') ?? '')?.id ?? '';
  const sector = sectors.find(s => s === params.get('sector')) ?? '';
  const requested = params.get('past') === 'socal' ? 'socal' : params.get('view');
  const status = views.find(([key]) => key === requested && !(currentUnavailable && key === 'current'))?.[0] ?? 'all';
  const place = params.get('county') ?? '';
  const county = status === 'socal' && COUNTIES.has(place) ? place : '';
  const limit = Math.min(companies.length, Math.max(1, Math.floor(Number(params.get('page'))) || 1) * PAGE_SIZE);
  const matches = companies.filter(c => employerMatches(c, query, sector, field));
  const groups = {
    all: matches,
    current: matches.filter(c => c.open_count > 0),
    socal: matches.filter(c => localHistory(c).length > 0),
    archive: matches.filter(c => c.historical_roles.length),
    saved: matches.filter(c => saved.has(c.name)),
  };
  const filtered = county ? groups.socal.filter(c => localHistory(c, county).length) : groups[status];
  const displayed = filtered.slice(0, limit);

  // Keep Back, refresh and links to the directory consistent without refetching the feed.
  function update(changes: Record<string, string>) {
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.hash = '';
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', url);
  }
  function reset() {
    setDraft(null);
    window.history.replaceState(null, '', '/companies');
  }
  useEffect(() => {
    if (focusNext.current !== null) {
      document.getElementById('employer-' + focusNext.current)?.focus();
      focusNext.current = null;
    }
  }, [limit]);
  function showMore() {
    focusNext.current = displayed.length;
    update({page: String(1 + limit / PAGE_SIZE)});
  }

  return (
    <>
      <div id="directory-filters" className="directory-search">
        <label>Search employers
          <input type="search" value={query} maxLength={160} placeholder="Employer, city or role"
            onChange={e => {
              setDraft(e.target.value);
              update({q: e.target.value});
            }}
            onBlur={() => setDraft(null)}
          />
        </label>
        <label>Career field
          <select value={field} onChange={e => update({field: e.target.value})}>
            <option value="">All fields</option>
            {FIELDS.map(f => <option value={f.id} key={f.id}>{f.title}</option>)}
          </select>
        </label>
        <label>Sector or role focus
          <select value={sector} onChange={e => update({sector: e.target.value})}>
            <option value="">All sectors</option>
            {sectors.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className="journey-link" type="button" onClick={reset}>Reset</button>
      </div>
      <div className="interest-bar" role="group" aria-label="Employer lists">
        {views.map(([key,label]) =>
          <button type="button" key={key} disabled={currentUnavailable && key === 'current'}
            aria-pressed={status === key} onClick={() => update({
              view: key === 'all' || key === 'socal' ? '' : key, past: key === 'socal' ? key : '', county: '',
            })}>{label} <span>{key === 'current' && currentUnavailable ? 'unavailable' : groups[key].length}</span></button>)}
      </div>
      {status === 'socal' && <div className="county-panel">
        <label>Past role location
          <select value={county} onChange={e => update({county: e.target.value})}>
            <option value="">All four counties</option>
            {[...COUNTIES.keys()].map(c => <option key={c} value={c}>{c} County ({groups.socal.filter(item => localHistory(item, c).length).length})</option>)}
          </select>
        </label>
        <p>Locations refer to earlier postings. Current roles may be elsewhere. <Link className="journey-link" href="/companies/compare">Compare local employers →</Link></p>
      </div>}
      {temporary ? <p className="directory-note" role="status">Browser storage is unavailable. Saves last only while this page is open.</p>
        : status === 'saved' && <p className="directory-note">Saved in this browser only. A saved employer may disappear from this view if its public record becomes unavailable.</p>}
      {field && <p className="directory-note">This field connects to a career guide, a past role or a current listing. Check each posting for the specific work involved.</p>}
      <p className="finder-count" aria-live="polite">{filtered.length} employer{filtered.length === 1 ? '' : 's'}{field && <> · <Link href={'/explore/' + field}>{getField(field)?.title} guide →</Link></>}</p>
      {!filtered.length ? <div className="journey-empty">
        {status === 'saved' && !saved.size ? 'Use Save on an employer to start your list.' : 'No matching employers.'}{' '}
        <button type="button" onClick={reset}>See all employers</button>{' '}
        <Link href="/explore">Explore other fields →</Link>
      </div> : (
        <ul className="employer-list">
          {displayed.map((company, index) => {
            const history = status === 'socal' ? localHistory(company, county) : company.historical_roles;
            const locations = [...new Set(history.map(role => role.location).filter(Boolean))];
            const sectorLabel = company.sector || company.industry_tags?.slice(0, 2).join(' · ');
            const context = [sectorLabel, company.location].filter(Boolean).join(' · ');
            const logo = companyLogoAsset(company.name);
            const isSaved = saved.has(company.name);
            const term = query.trim().toLowerCase();
            const suggested = term && company.profile?.search.find(title => title.toLowerCase().includes(term));
            const listed = company.listed.find(r => [r.title, r.location].join(' ').toLowerCase().includes(term)) ?? company.listed[0];
            const past = history.find(r => [r.title, r.location].join(' ').toLowerCase().includes(term)) ?? history[0];
            return (
              <li key={company.id}>
                <div className="employer-identity">
                  <div className={`company-directory-mark${logo ? ` has-logo logo-${logo.fit}${logo.surface ? ' logo-surface-' + logo.surface : ''}${logo.presentation ? ' image-' + logo.presentation : ''}` : ''}`}>
                    {logo ? <EmployerLogo src={logo.src} name={company.name} decorative /> :
                      <span aria-hidden="true">{company.name.split(' ').slice(0, 2).map(s => s[0]).join('')}</span>}
                  </div>
                  <button type="button" className="save-employer" disabled={!ready}
                    aria-label={`${isSaved ? 'Saved' : 'Save'} ${company.name}`} aria-pressed={isSaved}
                    onClick={() => {
                      toggle(company.name);
                      if (status === 'saved') document.querySelector<HTMLButtonElement>('.company-page .interest-bar button[aria-pressed=true]')?.focus();
                    }}>
                    <svg width="15" height="18" viewBox="0 0 16 20" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path d="M2 2h12v16l-6-4-6 4Z" strokeLinejoin="round"/>
                    </svg>
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
                <div className="employer-info">
                  <h2 tabIndex={-1} id={'employer-' + index}>{company.name}</h2>
                  {company.rebrand && <p>Now <a className="journey-link" href={company.rebrand.source} target="_blank" rel="noreferrer">{company.rebrand.name} ↗</a></p>}
                  {context && <p>{context}</p>}
                  {company.profile ? <p>{company.profile.work}</p> : company.description && <p>{company.description}</p>}
                  {suggested && <p><strong>Suggested search title</strong> · {suggested}</p>}
                  {company.fields.length > 0 && <div className="field-refs">
                    {company.fields.map(id => <Link key={id} href={'/explore/' + id} aria-label={getField(id)?.title + ' career guide'}>{getField(id)?.title} →</Link>)}
                  </div>}
                  {listed && <p className="role-example"><strong>On the board</strong>{listed.title}{listed.location && <span>{listed.location}</span>}</p>}
                  {past && <p className="role-example past"><strong>Past role · {past.cycle}</strong>{past.title}
                    {past.location && <span>{past.location}</span>}</p>}
                  {locations.length > 1 && <p className="past-sites">All past locations · {locations.join(' / ')}</p>}
                  {history.length > 0 && <details key={status + county} className="company-history">
                    <summary>{history.length === 1 ? 'Past role details' : `All ${history.length} past roles`}</summary>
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
                  {company.profile && <>
                    <Link href={comparisonLink(company.profile)} aria-label={`Compare employers starting with ${company.name}`}>Compare employers →</Link>
                    <a href={company.profile.source} target="_blank" rel="noreferrer">{company.profile.sourceLabel} →</a>
                  </>}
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
