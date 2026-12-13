'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const A = require('../source/transfer-assessment.js');
const T = require('../source/transfer-lab.js');
const day = 86400000, now = 200 * day;
const blank = {version:1,updatedAt:0,sessions:{},attempts:[],repairDrafts:{}};
const session = A.createSession(blank, now);
assert.equal(session.tasks.length,5);
assert.equal(new Set(session.tasks.map(t=>Math.floor((T.generate(t.family,t.variant).chapter-1)/5))).size,5,'interleaves five areas');
const started = {...blank,active:session.id,sessions:{[session.id]:session}};
const later = A.createSession(started,now+day);
for(const task of later.tasks){const previous=session.tasks.filter(x=>x.family===task.family);assert.ok(previous.every(x=>x.variant<task.variant),'never repeat a reserved variant');}
assert.equal(A.freshVariant('negative-window',blank,{drafts:{'negative-window-7':{assisted:true}}}),8,'seen hints also reserve a variant');
const task=T.generate(session.tasks[0].family,session.tasks[0].variant);
const first=A.resultRecord(session,0,JSON.stringify(task.answer),false,started,now);
assert.equal(first.record.passed,true);assert.equal(first.record.firstAttempt,true);assert.equal(first.record.assisted,false);
const withAttempt={...started,attempts:[first.record]};
const retry=A.resultRecord(session,0,JSON.stringify(task.answer),true,withAttempt,now+100);
assert.equal(retry.record.firstAttempt,false);assert.equal(retry.record.assisted,true);
const invalid=A.resultRecord(session,0,'{broken',false,withAttempt,now+100);
assert.equal(invalid.record,undefined,'invalid JSON does not consume a first attempt');
const f=session.tasks[0].family;
const record=(id,at,passed,assisted=false)=>({id,at,family:f,kind:'mixed',firstAttempt:true,passed,assisted,variant:Number(id)});
const repeated={...blank,attempts:[record('1',now,true),record('2',now+day,true),record('3',now+4*day,true)]};
let schedule=A.schedule(f,repeated,now+10*day);
assert.equal(schedule.streak,3);assert.equal(schedule.retained,2);assert.equal(schedule.checks,2);assert.equal(schedule.dueAt,now+11*day);assert.equal(schedule.due,false);
const failed={...blank,attempts:[...repeated.attempts,record('4',now+11*day,false)]};
schedule=A.schedule(f,failed,now+12*day);assert.equal(schedule.streak,0);assert.equal(schedule.retained,2);assert.equal(schedule.checks,3);assert.equal(schedule.due,true);
const assisted={...blank,attempts:[record('1',now,true,true)]};
assert.equal(A.metrics(assisted,now).independentPassed,0);assert.equal(A.metrics(assisted,now).assisted,1);
const sameDay={...blank,attempts:[record('1',now,true),record('2',now+300,true)]};
assert.equal(A.schedule(f,sameDay).streak,1);assert.equal(A.schedule(f,sameDay).checks,0,'same-day memorization is not delayed retention');
let caseCount=0;
for(const family of A.repairFamilies){
 for(let v=0;v<30;v++){
  const r=A.repairTask(family.id,v),w=A.evaluateWitness(r,r.example);
  assert.equal(w.passed,true,r.id+' reference reproducer');
  const actual=vm.runInNewContext(r.reference+'; solve',{}, {timeout:500});
  for(const test of r.tests){const result=actual(...structuredClone(test.args));assert.equal(JSON.stringify(result),JSON.stringify(test.expected),r.id+' '+test.label);caseCount++;}
  assert.equal(A.evaluateWitness(r,{...r.example,expected:'incorrect'}).passed,false,'wrong expected value rejected');
  assert.equal(A.evaluateWitness(r,'invalid json').passed,false);
  assert.equal(A.evaluateWitness(r,{args:[],expected:0}).passed,false);
 }
}
assert.equal(A.evaluateWitness(A.repairTask('repair-catalog'),{args:[[1,2,3],9],expected:3}).passed,false,'green tests do not satisfy bug reproduction');
const merged=A.merge({...withAttempt,updatedAt:1},{...blank,updatedAt:2,attempts:[retry.record],repairDrafts:{'repair-prefix-0':{source:'draft',updatedAt:2}}});
assert.equal(merged.attempts.length,2);assert.ok(merged.sessions[session.id]);assert.equal(merged.repairDrafts['repair-prefix-0'].source,'draft');assert.deepEqual(A.merge(merged,merged),merged);
const tainted=A.merge({...blank,repairDrafts:{x:{source:'old',assisted:true,updatedAt:1}}},{...blank,repairDrafts:{x:{source:'new',assisted:false,updatedAt:2}}});assert.equal(tainted.repairDrafts.x.assisted,true,'assistance survives a newer device draft');
assert.equal(A.createSession(failed,now+12*day).tasks[0].family,f,'due weakness precedes new topics');
assert.match(A.exportMarkdown(repeated),/隔日重測 2\/2/);

const failFirst=A.resultRecord(session,0,'null',false,started,now+1000).record;
const passLater=A.resultRecord(session,0,JSON.stringify(task.answer),false,started,now+2000).record;
assert.equal(failFirst.firstAttempt,true);assert.equal(failFirst.passed,false);
assert.equal(passLater.firstAttempt,true);assert.equal(passLater.passed,true);
const branch=(event,stamp,draft)=>({...started,updatedAt:stamp,attempts:[event],sessions:{[session.id]:{...structuredClone(session),updatedAt:stamp,drafts:{0:draft}}}});
const left=branch(failFirst,now+1000,'earlier failure'),right=branch(passLater,now+2000,'later correct');
const leftRight=A.merge(left,right),rightLeft=A.merge(right,left);
for(const state of [leftRight,rightLeft,A.merge(leftRight,right),A.merge(rightLeft,left)]){
 assert.equal(state.attempts.length,2,'keep both forked answers');
 assert.equal(state.attempts.filter(x=>x.firstAttempt).length,1,'one first attempt per session position');
 assert.equal(state.attempts[0].id,failFirst.id);
 assert.equal(state.attempts[0].firstAttempt,true);assert.equal(state.attempts[1].firstAttempt,false);
 assert.equal(A.metrics(state,now+3000).independentPassed,0,'later success cannot replace an earlier failure');
 assert.equal(A.schedule(f,state,now+3000).streak,0);
 assert.equal(state.sessions[session.id].drafts[0],'later correct','keep the existing latest-draft rule');
}
assert.deepEqual(leftRight.attempts,rightLeft.attempts);
const nextPosition={...passLater,id:'second-position',position:1,at:now+3000};
const third=branch(nextPosition,now+3000,'newest draft');
for(const state of [A.merge(A.merge(left,right),third),A.merge(left,A.merge(third,right)),A.merge(A.merge(third,left),right)]){
 assert.equal(state.attempts.length,3);assert.equal(A.metrics(state,now+4000).independentPassed,1);
 assert.deepEqual(state.attempts.map(x=>[x.id,x.firstAttempt]),[[failFirst.id,true],[passLater.id,false],['second-position',true]]);
}
const bothPass=A.merge(branch({...failFirst,passed:true},now+1000,'a'),right);
assert.equal(A.metrics(bothPass,now+3000).independentPassed,1,'two devices passing the same item earn one first pass');
const tiedFail={...failFirst,id:'a-tied',at:now},tiedPass={...passLater,id:'z-tied',at:now};
assert.deepEqual(A.merge(branch(tiedFail,1,'a'),branch(tiedPass,2,'b')).attempts,A.merge(branch(tiedPass,2,'b'),branch(tiedFail,1,'a')).attempts,'equal event times have stable order');
const oldStore=globalThis.localStorage;
globalThis.localStorage={getItem:()=>JSON.stringify({...leftRight,attempts:[{...failFirst,firstAttempt:true},{...passLater,firstAttempt:true}]})};
assert.equal(A.snapshot().attempts.filter(x=>x.firstAttempt).length,1,'normalize earlier saved progress when loading');
globalThis.localStorage=oldStore;

console.log(JSON.stringify({mixedAreas:5,repairFamilies:A.repairFamilies.length,repairVariants:150,referenceCases:caseCount,checks:'no-repeat reservations; first/assisted provenance; delayed retention; scheduler; reproducer validity; forked first attempts; merge order/idempotency; saved-state normalization'}));
