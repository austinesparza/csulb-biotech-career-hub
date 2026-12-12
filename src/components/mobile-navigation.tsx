'use client';

import Link from 'next/link';
import { useRef } from 'react';

const LINKS = [
  ['/explore', 'Explore careers'],
  ['/explore/compare', 'Compare fields'],
  ['/internships', 'Opportunities'],
  ['/calendar', 'Calendar'],
  ['/eligibility', 'Application help'],
  ['/companies', 'Employers'],
  ['/about', 'About'],
  ['/submit', 'Submit a role'],
] as const;

export function MobileNavigation() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function closeNavigation() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  return (
    <details className="mobile-nav" ref={detailsRef}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          closeNavigation();
          detailsRef.current?.querySelector('summary')?.focus();
        }
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeNavigation();
      }}>
      <summary aria-label="Menu">
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span className="mobile-nav-label">Menu</span>
      </summary>
      <nav aria-label="Mobile navigation">
        {LINKS.map(([href, label]) => (
          <Link href={href} onNavigate={closeNavigation} key={href}>{label}</Link>
        ))}
      </nav>
    </details>
  );
}
