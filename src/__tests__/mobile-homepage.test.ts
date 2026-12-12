import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync('src/app/layout.tsx', 'utf8');
const home = readFileSync('src/app/page.tsx', 'utf8');
const journey = readFileSync('src/app/journeys.css', 'utf8');
const plate = readFileSync('src/components/science-plate.tsx', 'utf8');
const reductionStyles = readFileSync('src/app/design-reduction.css', 'utf8');

describe('mobile homepage finishing contract', () => {
  it('loads the narrow-screen polish after the core editorial stylesheet', () => {
    const coreIndex = layout.indexOf("import './career-hub-v2.css';");
    const polishIndex = layout.indexOf("import './mobile-polish.css';");

    expect(coreIndex).toBeGreaterThanOrEqual(0);
    expect(polishIndex).toBeGreaterThan(coreIndex);
  });

  it('offers a direct route for each student intent on small screens', () => {
    expect(home).toContain('A field guide to');
    expect(home).toContain('href="/explore"');
    expect(home).toContain('href="/internships"');
    expect(home).toContain('<FieldFinder compact');
    expect(layout.indexOf("import './journeys.css';")).toBeGreaterThan(layout.indexOf("import './design-reduction.css';"));
  });

  it('keeps the illustration below the introduction on phones', () => {
    expect(journey).toMatch(/@media \(max-width: 740px\)[^@]+\.cover-spread[^@]+grid-template-columns: minmax\(0,1fr\)/);
    expect(journey).toContain('.journal .home-zebrafish-coda {position: relative}');
  });

  it('keeps the full Career Hub name visible in the mobile masthead', () => {
    expect(layout).toContain('<span className="brand-product">Biotech Career Hub</span>');
    expect(reductionStyles).not.toMatch(/\.brand-product\s*\{\s*display:\s*none;/);
  });

  it('keeps scientific images under reader control with a route to a field', () => {
    expect(home).toContain('<SciencePlate');
    expect(plate).toContain('/brand/hero-epithelial-cells.webp');
    expect(plate).toContain('Previous scientific image');
    expect(plate).toContain('Next scientific image');
    expect(plate).toContain("'/explore/' + plate.field");
    expect(plate).not.toContain('setInterval');
    expect(home).toContain('/brand/zebrafish-vasculature.webp');
  });
});
