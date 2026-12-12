// Keep in sync with pipeline/taxonomy/lanes.yaml and the public view.
export const LANE_LABELS: Record<string, string> = {
  cancer: 'Cancer and oncology',
  genomics: 'Genomics and genetics',
  single_cell: 'Single-cell and spatial',
  bioinformatics: 'Bioinformatics and computational biology',
  data_science: 'Biological data science and ML',
  lab_automation: 'Laboratory automation and scientific software',
  diagnostics: 'Diagnostics and clinical data',
  bioprocess: 'Bioprocess and manufacturing science',
  protein_drug: 'Protein science and drug discovery',
  neuro: 'Neuroscience and neurodegeneration',
  immunology: 'Immunology and infectious disease',
};
export const FOCUS_AREAS = Object.values(LANE_LABELS);

export function canonicalFocus(value: string): string | undefined {
  const key = value.trim().toLowerCase();
  return Object.hasOwn(LANE_LABELS, key) ? LANE_LABELS[key]
    : FOCUS_AREAS.find((label) => label.toLowerCase() === key);
}

export function allFocusAreas(fromData: Array<string | null>): string[] {
  const labels = new Set(FOCUS_AREAS);
  for (const value of fromData) {
    const label = canonicalFocus(value ?? '');
    if (label) labels.add(label);
  }
  return [...labels].sort();
}
