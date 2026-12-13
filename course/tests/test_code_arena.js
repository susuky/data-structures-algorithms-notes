'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const arena=require('../source/code-arena.js'),bank=require('../source/practice-data.js');
const arenaSource=fs.readFileSync(path.join(__dirname,'../source/code-arena.js'),'utf8');
const saved={selected:'code-lower-bound',drafts:{'code-lower-bound':'function solve(){return 7;}'}};
const cold=vm.createContext({module:{exports:{}},localStorage:{getItem(){return JSON.stringify(saved);}}});
vm.runInContext(arenaSource,cold);
assert.equal(JSON.stringify(cold.module.exports.snapshot()),JSON.stringify(saved),'snapshot before mount reads saved state');
cold.localStorage.getItem=()=>'{bad json';assert.equal(JSON.stringify(cold.module.exports.snapshot()),'{}','invalid saved state');
cold.localStorage.getItem=()=>{throw new Error('blocked');};assert.equal(JSON.stringify(cold.module.exports.snapshot()),'{}','unavailable saved state');
const localDates=spawnSync(process.execPath,['-e',"const a=require('./source/code-arena.js');console.log(a.dayKey(new Date('2026-12-01T15:30:00Z')));console.log(a.dayKey(new Date('2026-12-01T16:30:00Z')));"],{cwd:path.join(__dirname,'..'),env:{...process.env,TZ:'Asia/Taipei'},encoding:'utf8'});
assert.equal(localDates.status,0,localDates.stderr);
assert.deepEqual(localDates.stdout.trim().split(/\s+/),['2026-12-01','2026-12-02'],'Taipei midnight changes day before UTC midnight');
assert.equal(arena.challenges.length,39);
assert.equal(new Set(arena.challenges.map(c=>c.chapter)).size,25,'every chapter has an executable challenge');
assert.equal(new Set(arena.challenges.map(c=>c.id)).size,arena.challenges.length,'unique challenge identifiers');
assert.ok(bank.questions.length>=50);
assert.equal(new Set(bank.questions.map(q=>q.chapter)).size,25);
assert.equal(new Set(bank.questions.map(q=>q.id)).size,bank.questions.length);
for(const q of bank.questions){
 const chapter=fs.readFileSync(path.join(__dirname,'../chapters',q.chapter.slice(-2)+'.html'),'utf8');
 assert.ok(chapter.includes('id="'+q.lesson+'"'),q.id+' lesson exists');
 assert.ok(q.hint&&q.explanation&&q.skill,q.id+' teaching fields');
 if(q.type==='choice'){assert.ok(q.answer>=0&&q.answer<q.choices.length);assert.ok(q.choices.every(x=>x.feedback));}
}
assert.equal(arena.equal(0,0),true);assert.equal(arena.equal(0.0000000001,0),false);assert.equal(arena.equal(false,0),false);assert.equal(arena.equal(1,true),false);assert.equal(arena.equal(NaN,0),false);assert.equal(arena.equal(Infinity,1),false);assert.equal(arena.equal([1,2],[1,2]),true);assert.equal(arena.equal([1,2],[1]),false);assert.equal(arena.equal([.5+.00000000001],[.5],1e-9),true);
let assertions=0;
for(const c of arena.challenges){
 let starterPass=0;
 for(const test of c.tests){
  const context=vm.createContext({args:structuredClone(test.args)});
  const actual=vm.runInContext(c.solution+'\nsolve(...args)',context,{timeout:1000});
  assert.ok(arena.equal(actual,test.expected,test.tolerance),c.id+' '+test.label+' actual='+JSON.stringify(actual));assertions++;
  try{const starter=vm.runInNewContext(c.starter+'\nsolve(...args)',{args:structuredClone(test.args)},{timeout:100});if(arena.equal(starter,test.expected,test.tolerance))starterPass++;}catch(_){}
 }
 assert.ok(starterPass<c.tests.length,c.id+' starter must not pass all cases');
 assert.ok(c.pythonStarter&&c.python&&c.explanation&&c.hints.length>=2,c.id+' learning support');
}
const sample=arena.challenges[0], validReport={format:'course-python-result-v1',course:'dsa',id:sample.id,total:sample.tests.length,results:sample.tests.map(test=>({actual:test.expected,passed:false}))};
assert.ok(arena.validatePythonReport(validReport).results.every(row=>row.passed),'recompute from actual values, not imported flags');
assert.throws(()=>arena.validatePythonReport({...validReport,total:1}),/案例數量/);
assert.throws(()=>arena.validatePythonReport({...validReport,course:'sd'}),/本課程/);
const badReport=structuredClone(validReport);badReport.results[0].actual=999;assert.equal(arena.validatePythonReport(badReport).results[0].passed,false);
assert.throws(()=>vm.runInNewContext(arena.workerSource('function solve(')),{name:'SyntaxError'});
assert.throws(()=>vm.runInNewContext('while(true){}',{}, {timeout:50}),/timed out/);
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'dsa-python-test-'));
try{
 for(const c of arena.challenges){
  const file=path.join(temporary,c.id+'.py');fs.writeFileSync(file,arena.pythonExercise(c,true));
  const result=spawnSync('python',['-X','utf8',file],{encoding:'utf8',timeout:10000});
  assert.equal(result.status,0,c.id+' Python reference failed:\n'+result.stdout+'\n'+result.stderr);
  assert.ok(result.stdout.includes(arena.evaluationCases(c).length+'/'+arena.evaluationCases(c).length+' passed'),c.id+' Python cases');
 }
}finally{fs.rmSync(temporary,{recursive:true,force:true});}
console.log('PASS curriculum questions / 25 chapters; 39 code challenges across all 25 chapters; '+assertions+' JavaScript and all Python evaluation cases; starter, comparator and timeout regressions');
