// Pair each editorial profile with a single attributed local example. Neither
// the work description nor the search suggestions imply an active opening.
export type RegionalProfile = {
  id: string;
  name: string;
  sector: string;
  archiveId: string;
  work: string;
  search: [string, string];
  ask: string;
  source: string;
  sourceLabel: string;
  pair: string;
};

export const PROFILES: RegionalProfile[] = [
  {
    id: 'amgen', name: 'Amgen', sector: 'Biopharmaceutical manufacturing',
    archiveId: 'archive-032', pair: 'henkel',
    work: 'Process development teams work out how to produce a medicine consistently as manufacturing moves to a larger scale.',
    search: ['Process development associate', 'Manufacturing associate'],
    ask: 'Which measurements tell you a process still works at a larger scale?',
    source: 'https://www.amgen.com/science/manufacturing', sourceLabel: 'Manufacturing at Amgen',
  },
  {
    id: 'cedars', name: 'Cedars-Sinai', sector: 'Academic medical center',
    archiveId: 'archive-034', pair: 'salk',
    work: 'The Clinical and Translational Research Center helps researchers run studies with patients. A study visit brings patient care and research documentation together.',
    search: ['Clinical research coordinator', 'Clinical research assistant'],
    ask: 'What does a coordinator prepare before a participant arrives for a study visit?',
    source: 'https://www.cedars-sinai.edu/health-sciences-university/research/departments-institutes/ctsi/ctrc.html', sourceLabel: 'Clinical and Translational Research Center',
  },
  {
    id: 'decibio', name: 'DeciBio', sector: 'Life science consulting',
    archiveId: 'archive-039', pair: 'scan',
    work: 'Consultants use scientific evidence and market research to help companies decide where to invest in precision medicine.',
    search: ['Life sciences analyst', 'Healthcare consulting analyst'],
    ask: 'How do you decide whether a promising technology meets a need in the clinic?',
    source: 'https://www.decibio.com/', sourceLabel: 'DeciBio consulting and analytics',
  },
  {
    id: 'enthalpy', name: 'Enthalpy Analytical', sector: 'Environmental testing',
    archiveId: 'archive-033', pair: 'coastkeeper',
    work: 'Onterris is the current name of this environmental laboratory business. Accredited labs document how samples were tested so others can assess the results.',
    search: ['Environmental laboratory technician', 'Sample receiving technician'],
    ask: 'How does a lab trace a result back to the original sample?',
    source: 'https://www.onterris.com/laboratory-accreditation-certifications', sourceLabel: 'Onterris laboratory accreditation',
  },
  {
    id: 'henkel', name: 'Henkel', sector: 'Materials and product development',
    archiveId: 'archive-038', pair: 'amgen',
    work: 'Henkel develops materials such as adhesives. A product chemist might compare how two formulations perform on the same surface.',
    search: ['Formulation chemist', 'Product development technician'],
    ask: 'How do you turn a customer’s description of a problem into a performance test?',
    source: 'https://www.henkel.com/our-businesses/adhesive-technologies/', sourceLabel: 'Henkel Adhesive Technologies',
  },
  {
    id: 'jnj', name: 'Johnson & Johnson Innovative Medicine', sector: 'Drug discovery',
    archiveId: 'archive-043', pair: 'terasaki',
    work: 'Immunology researchers study how immune responses contribute to disease and which biological targets might offer a route to treatment.',
    search: ['Immunology research associate', 'Discovery biology associate'],
    ask: 'What evidence would convince your team to keep investigating a target?',
    source: 'https://www.jnj.com/innovativemedicine/immunology', sourceLabel: 'J&J immunology research',
  },
  {
    id: 'labcorp', name: 'Labcorp', sector: 'Clinical laboratory services',
    archiveId: 'archive-031', pair: 'zymo',
    work: 'Labcorp offers prenatal screening that uses DNA in a blood sample to estimate the chance of certain chromosome conditions. A screening result can guide further testing.',
    search: ['Molecular diagnostics assistant', 'Clinical laboratory assistant'],
    ask: 'Which parts of this role require a license, and what training is available to new graduates?',
    source: 'https://www.labcorp.com/womens-health/patients/pregnancy/noninvasive-prenatal-screening', sourceLabel: 'Labcorp prenatal screening',
  },
  {
    id: 'coastkeeper', name: 'Orange County Coastkeeper', sector: 'Environmental advocacy',
    archiveId: 'archive-030', pair: 'enthalpy',
    work: 'Coastkeeper works to reduce pollution carried into local waterways by stormwater. Water quality evidence can help a community advocate for changes.',
    search: ['Watershed program assistant', 'Water quality intern'],
    ask: 'How do you explain a water quality finding to the people who use that waterway?',
    source: 'https://www.coastkeeper.org/advocacy/stormwater-pollution/', sourceLabel: 'Coastkeeper stormwater advocacy',
  },
  {
    id: 'salk', name: 'Salk Institute', sector: 'Basic research',
    archiveId: 'archive-036', pair: 'cedars',
    work: 'Salk labs investigate fundamental questions in biology, including how the brain works. The research question can vary considerably from one lab to the next.',
    search: ['Research technician', 'Neuroscience research assistant'],
    ask: 'Which part of a project could a new technician take responsibility for in the first few months?',
    source: 'https://www.salk.edu/science/research/', sourceLabel: 'Research at Salk',
  },
  {
    id: 'scan', name: 'SCAN Health Plan', sector: 'Health insurance and analytics',
    archiveId: 'archive-010', pair: 'decibio',
    work: 'SCAN offers Medicare Advantage plans. A health plan analyst might study whether members in different communities have similar access to care.',
    search: ['Healthcare data analyst', 'Health plan operations analyst'],
    ask: 'How do you distinguish an access problem from a gap in the available data?',
    source: 'https://www.scanhealthplan.com/-/media/scan/images/employer-groups/employer-group-retirees-page/b9261_presskit_factsheet_update_aug2024_final_print.pdf#page=1', sourceLabel: 'SCAN fact sheet (PDF)',
  },
  {
    id: 'terasaki', name: 'Terasaki Institute', sector: 'Biomedical engineering',
    archiveId: 'archive-028', pair: 'jnj',
    work: 'One Terasaki research team studies whether a material can change the local immune response in a chronic wound. The project connects materials science with immunology.',
    search: ['Biomaterials research assistant', 'Biomedical engineering intern'],
    ask: 'How do the engineering and biology teams agree on what counts as an improvement?',
    source: 'https://terasaki.org/institute/news/pr/terasaki-institute-faculty-awarded-nih-r01-grant-to-develop-next-generation-immunomodulatory-wound-healing-platform.html', sourceLabel: 'Terasaki wound healing research',
  },
  {
    id: 'varda', name: 'Varda Space Industries', sector: 'Pharmaceutical materials research',
    archiveId: 'archive-027', pair: 'henkel',
    work: 'Varda investigates how microgravity affects the way drug crystals form. Crystal properties can matter for how a medicine dissolves.',
    search: ['Solid state chemistry associate', 'Pharmaceutical development intern'],
    ask: 'What would make a change in crystal properties useful for a drug formulation?',
    source: 'https://www.varda.com/mission/w-7', sourceLabel: 'Varda W-7 research mission',
  },
  {
    id: 'zymo', name: 'Zymo Research', sector: 'Research tools',
    archiveId: 'archive-001', pair: 'labcorp',
    work: 'Zymo develops tools for researchers studying microbial communities. The way a sample is collected and processed can change which microbes appear in the data.',
    search: ['Research and development technician', 'Microbiome analyst'],
    ask: 'How does the team check whether a difference comes from the samples or the tools used to study them?',
    source: 'https://www.zymoresearch.com/pages/microbiome-learning-center', sourceLabel: 'Zymo microbiome resources',
  },
];

export function comparisonLink(profile: RegionalProfile) {
  return '/companies/compare?first=' + profile.id + '&second=' + profile.pair;
}
