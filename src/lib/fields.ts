import { canonicalFocus, LANE_LABELS } from './focusAreas';

export const INTERESTS = ['Lab work', 'Data analysis', 'Imaging', 'Engineering', 'Clinical research'] as const;
export type Interest = typeof INTERESTS[number];

/** These are editorial examples. Only the public feed can supply current roles. */
export interface Field {
  id: string;
  title: string;
  image: string;
  subject: string;
  question: string;
  interests: Interest[];
  roles: [string, string][];
  skills: string[];
  project: string;
  related: string;
  difference: string;
  employer: [name: string, url: string, context: string];
  source: [string, string];
  examples: string[];
}

export const FIELDS: Field[] = [
  {
    id: 'genomics', title: 'Genomics & genetics', image: 'discipline-genomics', subject: 'Chromosome research under a fluorescence microscope',
    question: 'What can a difference in DNA tell us about a trait?',
    interests: ['Lab work', 'Data analysis', 'Clinical research'],
    roles: [
      ['Genomics research assistant', 'Track samples and check sequencing quality. A team may rely on your report to decide which data are ready for analysis.'],
      ['Variant analyst', 'Compare evidence about a DNA change and document where studies agree or disagree. Look for the qualifications required for clinical interpretation.'],
    ],
    skills: ['DNA sequencing', 'RNA analysis', 'Variant annotation', 'Quality control'],
    project: 'Choose a gene in a public genome browser. Make a one-page figure showing its location and explain what the figure alone cannot tell you about disease.',
    related: 'bioinformatics', difference: 'Genomics centers on the genome. A bioinformatician may build software that researchers use across many kinds of biological data.',
    employer: ['Zymo Research', 'https://www.zymoresearch.com/pages/careers', 'A research tools company. Look for roles connecting sample quality with DNA and RNA analysis.'],
    source: ['NHGRI · Careers in genomics', 'https://www.genome.gov/careers-in-genomics'],
    examples: ['archive-001', 'archive-008', 'archive-031'],
  },
  {
    id: 'bioinformatics', title: 'Bioinformatics', image: 'discipline-data-science', subject: 'Published maps of cell states from single-cell sequencing',
    question: 'How do you turn sequencing data into a biological explanation?',
    interests: ['Data analysis', 'Engineering'],
    roles: [
      ['Bioinformatics analyst', 'Investigate a biological question using existing data. Check that differences between samples are not explained by a change in how they were measured.'],
      ['Scientific software engineer', 'Build and test reusable analysis tools. Your colleagues need to reproduce results when the input data or software version changes.'],
    ],
    skills: ['Python', 'R programming', 'Linux', 'Genomics', 'Reproducible analysis'],
    project: 'Reproduce one figure from a public dataset. Include a README with the input source, software versions and one limitation of your analysis.',
    related: 'data_science', difference: 'Bioinformatics often requires familiarity with how biological measurements were made. Data science roles may put more weight on prediction and model evaluation.',
    employer: ['EMBL-EBI', 'https://www.ebi.ac.uk/about/jobs/internships/', 'A European research institute that maintains biological databases and analysis tools. Check location and program eligibility.'],
    source: ['O*NET · Bioinformatics scientists', 'https://www.onetonline.org/link/summary/19-1029.01'],
    examples: ['archive-008', 'archive-042', 'archive-029'],
  },
  {
    id: 'cancer', title: 'Cancer & oncology', image: 'discipline-cancer', subject: 'Fluorescently labeled DNA in oral cancer cells',
    question: 'Why can two tumors respond differently to the same treatment?',
    interests: ['Lab work', 'Imaging', 'Clinical research'],
    roles: [
      ['Oncology research assistant', 'Compare tissue images and organize observations for a lab studying differences between tumors.'],
      ['Clinical research coordinator', 'Track study visits, maintain records and help a clinical team resolve gaps in study data. Check patient-facing experience requirements.'],
    ],
    skills: ['Microscopy', 'Biomarkers', 'Study coordination', 'Pathology'],
    project: 'Choose a published cancer paper and make a figure guide. Explain what the authors measured and what evidence would be needed to use it in a clinical decision.',
    related: 'diagnostics', difference: 'Oncology teams investigate cancer. Diagnostics teams ask whether a test gives a reliable answer for a defined use, including uses outside cancer.',
    employer: ['National Cancer Institute', 'https://www.cancer.gov/grants-training/training', 'A federal research setting with laboratory and clinical training programs. Check the stage each program serves.'],
    source: ['NCI · Find a training program', 'https://trainatnci.cancer.gov/info/find-training/'],
    examples: [],
  },
  {
    id: 'bioprocess', title: 'Bioprocess & manufacturing', image: 'discipline-bioprocess', subject: 'Cell culture bioreactors in a laboratory',
    question: 'How can a team make a biological product consistently at scale?',
    interests: ['Engineering', 'Lab work'],
    roles: [
      ['Process development associate', 'Compare production records to understand sources of variability as a process moves from research into manufacturing.'],
      ['Quality assurance specialist', 'Review production documents and investigate discrepancies with manufacturing staff before the team signs off.'],
    ],
    skills: ['Process development', 'Manufacturing', 'Quality assurance', 'Documentation'],
    project: 'Build a mock production record using invented numbers. Flag a missing measurement and write a short note explaining why it matters for traceability.',
    related: 'lab_automation', difference: 'Process development focuses on the product and its consistency. Automation focuses on the instruments and software that perform the work.',
    employer: ['Amgen', 'https://careers.amgen.com/en/category/operations-jobs/87/8643008/1/6477967900', 'A biotechnology manufacturer. Compare operations roles with process development and quality positions.'],
    source: ['O*NET · Bioengineers and biomedical engineers', 'https://www.onetonline.org/link/summary/17-2031.00'],
    examples: ['archive-032', 'archive-007', 'archive-009'],
  },
  {
    id: 'single_cell', title: 'Single-cell & spatial biology', image: 'discipline-single-cell', subject: 'Fluorescent signals in individual U-2 OS cell nuclei',
    question: 'Which cells are present in a tissue, and where do they sit?',
    interests: ['Lab work', 'Imaging', 'Data analysis'],
    roles: [
      ['Imaging research assistant', 'Review tissue images and document which regions can be compared across specimens.'],
      ['Single-cell data analyst', 'Work with cell-level measurements to describe populations that a tissue average might obscure. Explain why a proposed cell label fits the evidence.'],
    ],
    skills: ['Microscopy', 'Spatial biology', 'Single-cell RNA sequencing', 'Image analysis'],
    project: 'Find a public cell atlas. Compare a cell-type map with a tissue image and write down one question that requires knowing the physical location of the cells.',
    related: 'genomics', difference: 'Single-cell and spatial work asks what varies between individual cells or locations. A genomics team might study variation across individuals instead.',
    employer: ['10x Genomics', 'https://www.10xgenomics.com/careers/jobs', 'A tools company supporting researchers who measure individual cells and tissues. Look for both product development and applications roles.'],
    source: ['BRAIN Initiative Cell Census Network', 'https://biccn.org/'],
    examples: ['archive-022'],
  },
  {
    id: 'diagnostics', title: 'Diagnostics & clinical data', image: 'about-dna-analysts', subject: 'Analysts working in a DNA identification laboratory',
    question: 'When can a clinical team rely on a test result?',
    interests: ['Lab work', 'Clinical research', 'Data analysis'],
    roles: [
      ['Assay development associate', 'Summarize how consistently a candidate test performs across samples and document unexpected results for review.'],
      ['Clinical data associate', 'Check study records against a data dictionary and follow up with research sites about missing or inconsistent entries.'],
    ],
    skills: ['Validation', 'Clinical data', 'Laboratory quality', 'Assay development'],
    project: 'Use a fictional test dataset to explain a false positive and a false negative in plain language. Compare the credential requirements in a research posting and a clinical laboratory posting.',
    related: 'cancer', difference: 'A diagnostics team can work across many diseases. An oncology team may investigate one cancer using a range of tests.',
    employer: ['Labcorp', 'https://careers.labcorp.com/career-areas', 'A laboratory services organization. Read the specific license and certification requirements for clinical roles.'],
    source: ['BLS · Clinical laboratory occupations', 'https://www.bls.gov/OOH/healthcare/clinical-laboratory-technologists-and-technicians.htm'],
    examples: ['archive-031', 'archive-015'],
  },
  {
    id: 'data_science', title: 'Biological data science & ML', image: 'about-research-teamwork', subject: 'Researchers reviewing cancer data together',
    question: 'Will a prediction hold up when the next dataset arrives?',
    interests: ['Data analysis', 'Engineering', 'Clinical research'],
    roles: [
      ['Biomedical data analyst', 'Join records from different sources and explain which comparisons the dataset supports.'],
      ['Machine learning scientist', 'Evaluate a model on independent data and look for groups where its predictions are less reliable. Check advanced degree requirements.'],
    ],
    skills: ['Statistics', 'Python', 'SQL', 'Machine learning', 'Data visualization'],
    project: 'Compare a simple baseline with a model on a public dataset. Show an example where each fails and explain which error would matter more to the intended user.',
    related: 'bioinformatics', difference: 'Data science emphasizes how well a method answers a quantitative question. Bioinformatics often starts with a specific molecular data type.',
    employer: ['National Cancer Institute', 'https://dceg.cancer.gov/fellowship-training/apply/dserg', 'A setting for quantitative research on cancer risk and population health. Look for data science training in epidemiology.'],
    source: ['BLS · Data scientists', 'https://www.bls.gov/ooh/math/data-scientists.htm'],
    examples: ['archive-025', 'archive-035', 'archive-010'],
  },
  {
    id: 'lab_automation', title: 'Lab automation & software', image: 'about-collaborating-research', subject: 'Researchers working together at the laboratory bench',
    question: 'How can you make a repetitive lab task easier to check?',
    interests: ['Engineering', 'Data analysis', 'Lab work'],
    roles: [
      ['Automation engineer', 'Connect laboratory instruments with software. Work with scientists to identify where a failed run should pause for a human decision.'],
      ['Lab informatics analyst', 'Trace a sample identifier across different systems and investigate records that fail to match.'],
    ],
    skills: ['Python', 'Robotics', 'Instrument integration', 'Laboratory information systems', 'LIMS'],
    project: 'Make a fictional sample log. Design a check that catches two identical identifiers, then show a user how to correct the record without losing the original.',
    related: 'bioprocess', difference: 'Automation teams own the behavior of tools. Manufacturing teams own a production process and the documentation that supports it.',
    employer: ['Opentrons', 'https://opentrons.com/about/about-us', 'An instrument company that brings robotics and software into laboratories. Look for roles at the boundary of science and engineering.'],
    source: ['O*NET · Robotics engineers', 'https://www.onetonline.org/link/summary/17-2199.08'],
    examples: [],
  },
  {
    id: 'protein_drug', title: 'Protein science & drug discovery', image: 'discipline-protein', subject: 'Protein crystals photographed for crystallography',
    question: 'Which molecules merit closer study as potential medicines?',
    interests: ['Lab work', 'Data analysis'],
    roles: [
      ['Protein science associate', 'Review measurements of protein identity and quality so a team knows whether it can interpret a comparison.'],
      ['Discovery research associate', 'Organize evidence about candidate molecules and discuss which observations warrant follow-up.'],
    ],
    skills: ['Protein chemistry', 'Biochemistry', 'Pharmacology', 'Drug discovery'],
    project: 'Choose a published protein structure. Label one feature in a figure and explain which questions about function the structure leaves unanswered.',
    related: 'immunology', difference: 'Protein science focuses on molecular properties. Immunology teams can use those measurements to investigate how immune cells respond.',
    employer: ['Bristol Myers Squibb', 'https://careers.bms.com/research/', 'A drug developer. Compare early discovery research with roles that study how a medicine works in people.'],
    source: ['BLS · Biochemists and biophysicists', 'https://www.bls.gov/OOH/life-physical-and-social-science/biochemists-and-biophysicists.htm'],
    examples: ['archive-002', 'archive-041', 'archive-045'],
  },
  {
    id: 'neuro', title: 'Neuroscience', image: 'discipline-neuroscience', subject: 'Green fluorescent neurons and their branching processes',
    question: 'How does a cell’s shape relate to its role in a neural circuit?',
    interests: ['Imaging', 'Data analysis', 'Lab work'],
    roles: [
      ['Neuroscience research assistant', 'Annotate images of neural tissue and check how consistently different reviewers identify the same features.'],
      ['Computational neuroscience analyst', 'Compare patterns in neural recordings and explain how an analysis choice affects the interpretation.'],
    ],
    skills: ['Microscopy', 'Neurodegeneration', 'Image analysis', 'Signal processing'],
    project: 'Choose a public brain atlas image. Create a labeled view and a legend explaining what the colors represent and what cannot be inferred about function.',
    related: 'single_cell', difference: 'Neuroscience starts with a question about the nervous system. Single-cell approaches can address similar questions across many organs.',
    employer: ['Allen Institute', 'https://alleninstitute.org/careers', 'A research institute that produces public atlases. Look for work connecting neuroanatomy with computation.'],
    source: ['NIH · Neuroscience research at NINDS', 'https://irp.nih.gov/about-us/our-programs/ninds'],
    examples: [],
  },
  {
    id: 'immunology', title: 'Immunology & infectious disease', image: 'discipline-immunology', subject: 'Toxoplasma parasites in a fibroblast host cell',
    question: 'Why do immune responses vary from person to person?',
    interests: ['Lab work', 'Clinical research', 'Imaging'],
    roles: [
      ['Immunology research associate', 'Summarize how immune cell measurements differ across study groups and identify unusual observations for the team to review.'],
      ['Translational research assistant', 'Connect laboratory results with observations from a research study and document limits on what can be inferred.'],
    ],
    skills: ['Immunology', 'Flow cytometry', 'Biomarkers', 'Translational research'],
    project: 'Take an immune cell figure from a paper. Explain what the comparison shows and suggest an alternative explanation for the pattern.',
    related: 'protein_drug', difference: 'Immunology centers on a biological response. A drug discovery team could focus on the properties of one molecule involved in that response.',
    employer: ['Genentech', 'https://www.gene.com/scientists/our-scientists', 'A biotechnology company. Read scientist profiles to compare immune mechanisms with therapeutic research.'],
    source: ['BLS · Medical scientists', 'https://www.bls.gov/ooh/life-physical-and-social-science/medical-scientists.htm'],
    examples: ['archive-043'],
  },
];

export function getField(id?: string) {
  return FIELDS.find((field) => field.id === id);
}

export function fieldForFocus(value: string) {
  const focus = canonicalFocus(value);
  return FIELDS.find(field => LANE_LABELS[field.id] === focus);
}

export function boardFor(id: string) {
  return '/internships?focus=' + encodeURIComponent(LANE_LABELS[id]);
}

export function matchesField(field: Field, interest: string, term: string) {
  const text = [field.title, LANE_LABELS[field.id], field.question, ...field.skills,
    ...field.roles.flat(), ...field.interests, field.employer[0]].join(' ').toLowerCase();
  return (!interest || field.interests.some(i => i === interest))
    && term.toLowerCase().trim().split(/\s+/).every(part => text.includes(part));
}
