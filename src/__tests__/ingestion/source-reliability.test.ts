import {expect,it} from 'vitest';
import {verificationStage} from '../../lib/pipeline/stage-status';
import {fetchGreenhouseJobs} from '../../lib/ingestion/connectors/greenhouse';
import {assessFetchedPage} from '../../lib/pipeline/posting-evidence';
import {resolvePostingIdentity} from '../../lib/pipeline/posting-identity';
import {decideVerification} from '../../lib/pipeline/posting-verification';

it('distinguishes unavailable, deferred, empty, mixed and complete work',()=>{
  const base={errors:[], considered:0, deferred:0, outcomes:{}};
  expect(verificationStage(base)).toBe('empty');
  expect(verificationStage({...base,deferred:1})).toBe('deferred');
  expect(verificationStage({...base,considered:1,outcomes:{unresolved_governance:1}})).toBe('blocked');
  expect(verificationStage({...base,considered:2,outcomes:{unresolved_conflict:1,closed:1}})).toBe('partial');
  expect(verificationStage({...base,considered:1,outcomes:{closed:1}})).toBe('completed');
});

it('never interprets a truncated board as an empty snapshot', async ()=>{
  const raw=JSON.stringify({jobs:[],meta:{total:16}});
  const result=await fetchGreenhouseJobs({boardToken:'example',employerName:'Example',
    fetchFn:async()=>new Response(raw,{headers:{'content-type':'application/json'}})});
  expect(result).toMatchObject({ok:false,rawResponseText:raw});
});

it('retains degree constraints for review across student levels',()=>{
  const url='https://jobs.smartrecruiters.com/AbbVie/3743990016416916';
  const retrievedAt='2026-12-12T12:00:00Z';
  const title='Product Development Intern';
  const body='<h1>'+title+'</h1>Undergraduate students only. '+'AbbVie product development. '.repeat(12)+'<button>Apply now</button>';
  const assessment=assessFetchedPage({expected:resolvePostingIdentity(url),page:{requestedUrl:url,finalUrl:url,status:200,body,retrievedAt}});
  const decision=decideVerification({lead:{url,title,employer:'AbbVie'},assessment,existing:[],retrievedAt,audience:'all_students'});
  expect(decision.gates.degreeLevel.value).toBe('undergraduate_only');
  expect(decision.outcome).toBe('review_candidate');
});
