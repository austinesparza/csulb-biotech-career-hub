// Rebuild the planning inventory without network or service credentials.
const {employers} = require('../data/alumni-employer-inventory.json');
const {tenants} = require('../data/ats-tenant-registry.json');
const history = new Set(require('../data/historical-opportunities.json').roles.map(r=>r.company));
const rows = [];
function add(company,origin,kind,source) {
  const local = employers.find(e=>e.company===company)?.locations.some(l=>/^CA - /.test(l) && !/Bakersfield|Santa Maria|Carpinteria/.test(l));
  const prior = history.has(company);
  const active = origin==='tenant' && ['Ginkgo Bioworks','Xaira Therapeutics'].includes(company);
  const priority = active ? '0 monitor' : company==='Flagship Pioneering' ? '4 paused' :
    (local && (prior || tenants.some(t=>t.employer===company))) ||
    /AbbVie|Amgen|Cedars-Sinai|Fred Hutch|MD Anderson|ORISE|National Cancer Institute/.test(company)
    ? '1 validate' : local || prior ? '2 research' : '3 backlog';
  rows.push([priority,company,origin,kind,source,!!local,prior,active?'feed only':'no permission inferred']);
}
for (const e of employers) add(e.company,'inventory','website',e.website);
for (const t of tenants) add(t.employer,'tenant',t.kind,[t.host,t.site].filter(Boolean).join('/'));
for (const company of history) if (!rows.some(r=>r[1]===company)) add(company,'historical','unmapped','');
console.log('priority,employer,origin,kind,locator,regional_hint,prior_program,scope');
for (const row of rows.sort()) console.log(row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(','));
