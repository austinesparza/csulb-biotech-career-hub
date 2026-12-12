// Run from either checkout with --conditions=react-server --import tsx
const root = process.cwd() + '/src/lib/';
const {fetchGreenhouseJobs} = require(root+'ingestion/connectors/greenhouse.ts');
const {resolvePostingIdentity: resolve} = require(root+'pipeline/posting-identity.ts');
const {assessFetchedPage} = require(root+'pipeline/posting-evidence.ts');
const boards = require('../docs/pipeline-2026-12/boards.json');
const urls = require('../docs/pipeline-2026-12/urls.json');
const fs = require('node:fs');
async function run(split) {
  const labels = boards.filter(r=>r.split===split);
  const jobs = labels.map(({id,title,location,absolute_url})=>({id,title,location,absolute_url}));
  const boardToken = labels[0].board;
  const raw = process.env.BOARD_DIR ? fs.readFileSync(process.env.BOARD_DIR+'/'+boardToken+'.json','utf8') : JSON.stringify({jobs,meta:{total:jobs.length}});
  const feed = await fetchGreenhouseJobs({boardToken,employerName:split==='dev'?'Xaira Therapeutics':'Ginkgo Bioworks',
    fetchFn:async()=>new Response(raw,{headers:{'content-type':'application/json'}})});
  if (!feed.ok) throw Error(feed.error.message);
  const expected = labels.filter(l=>l.intern).length;
  let extracted=0, matched=0, predicted=0;
  for (const row of feed.candidates) {
    const l=labels.find(j=>String(j.id)===row.externalPostingId);
    if (l && row.titleRaw===l.title && row.locationRaw===l.location.name) extracted++;
    if (row.classification==='internship') {
      predicted++;
      if (l?.intern) matched++;
    }
  }
  const cases=[...labels.map(l=>({url:l.absolute_url,id:String(l.id)})),...urls.filter(u=>u.split===split)];
  let ids=0,called=0;
  for (const {url,id} of cases) {
    const result=resolve(url);
    if (result.detailPage && result.requisitionId) {
      called++;
      if (result.requisitionId===id) ids++;
    }
  }
  if (process.env.CHECK_BENCH && (extracted!==jobs.length || matched!==expected || predicted!==expected ||
      ids!==cases.filter(r=>r.id).length || called!==ids)) process.exitCode=1;
  console.log({split,rows:jobs.length,normalized:feed.recordsNormalized,extracted,expected,predicted,matched,
    detailURLs:cases.filter(r=>r.id).length,called,ids});
}
// Reconstructions of failure modes, not archived HTML or evidence of current status.
async function main() {
  for (const split of ['dev','held']) await run(split);
  const url=boards.find(b=>b.intern).absolute_url;
  const intro='<h1>Research Internship</h1>'+'Research opportunity for students. '.repeat(12);
  const checks=[
    [200,'<button>Apply now</button>','apply_visible'],
    [200,'Apply now','ambiguous'],
    [200,'<button disabled>Apply now</button>','ambiguous'],
    [200,'Relocation is no longer available.','ambiguous'],
    [200,'We are no longer accepting applications','closed'],
    [200,'Job ID: 88888888. This job is closed.','requisition_conflict'],
    [403,'','blocked'],[404,'','removed'],[503,'','fetch_error'],
    [200,'<button>Apply now</button>','redirected_away',url.replace('xairatherapeutics','other')],
  ];
  const states=checks.map(([status,html,,finalUrl=url])=>assessFetchedPage({expected:resolve(url),
    page:{requestedUrl:url,finalUrl,status,body:intro+html,contentType:'text/html',retrievedAt:'2026-12-12T12:00:00Z'}}).state);
  const summary={states,correct:states.filter((s,i)=>s===checks[i][2]).length,
    falseClosed:states.filter((s,i)=>s==='closed' && checks[i][2]!=='closed').length,
    falseApply:states.filter((s,i)=>s==='apply_visible' && checks[i][2]!=='apply_visible').length,
    leverDuplicate:resolve(urls[10].url).identityKey===resolve(urls[12].url).identityKey,
    distinctQTAS:!!resolve(urls[2].url).identityKey && resolve(urls[2].url).identityKey!==resolve(urls[3].url).identityKey};
  console.log(summary);
  if (process.env.CHECK_BENCH && (!summary.leverDuplicate || !summary.distinctQTAS)) process.exitCode=1;
  if (process.env.CHECK_BENCH && states.some((s,i)=>s!==checks[i][2])) process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
