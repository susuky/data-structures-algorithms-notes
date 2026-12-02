'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const arena=require('../source/code-arena.js');
const root=path.join(__dirname,'..'),fixtures=JSON.parse(fs.readFileSync(path.join(root,'practice/fixtures.json'),'utf8'));
assert.deepEqual(fixtures.map(c=>c.id),arena.challenges.map(c=>c.id),'published offline IDs match current course');
let cases=0,probes=0;
for(const c of arena.challenges){
 const fixture=fixtures.find(x=>x.id===c.id);
 assert.deepEqual(fixture.tests,arena.evaluationCases(c),c.id+' full differential cases');
 assert.deepEqual(fixture.performance,arena.performanceCases(c),c.id+' scaling probes');
 assert.equal(fs.readFileSync(path.join(root,'practice/templates',c.id+'.py'),'utf8'),arena.pythonExercise(c),c.id+' current starter and evaluator');
 cases+=fixture.tests.length;probes+=fixture.performance.length;
}
const readme=fs.readFileSync(path.join(root,'practice/README.md'),'utf8');
assert.ok(readme.includes(arena.challenges.length+' 道實作題'));
assert.ok(readme.includes(cases+' 個案例'));
assert.ok(readme.includes(probes+' 個操作量檢查'));
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'dsa-published-practice-'));
try{
 for(const c of arena.challenges){
  const solution=path.join(temporary,c.id+'.py'),report=path.join(temporary,c.id+'.json');
  fs.writeFileSync(solution,c.python);
  const outcome=spawnSync('python',['-X','utf8',path.join(root,'practice/judge.py'),c.id,solution,'--report',report],{encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024});
  assert.equal(outcome.status,0,c.id+'\n'+outcome.stdout+'\n'+outcome.stderr);
  const imported=arena.validatePythonReport(JSON.parse(fs.readFileSync(report,'utf8')));
  assert.equal(imported.legacy,false,c.id+' current report version');
  assert.ok(imported.results.every(x=>x.passed),c.id+' imported output correctness');
  assert.ok(imported.performance.every(x=>x.passed),c.id+' imported scaling results');
  console.log('PASS offline reference + current browser import '+c.id);
 }
 const solution=path.join(temporary,'linear.py'),report=path.join(temporary,'linear.json');
 fs.writeFileSync(solution,'def solve(nums,target):\n    for i,value in enumerate(nums):\n        if value >= target:\n            return i\n    return len(nums)\n');
 const outcome=spawnSync('python',['-X','utf8',path.join(root,'practice/judge.py'),'code-lower-bound',solution,'--report',report],{encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024});
 assert.equal(outcome.status,1,'correct output with excessive reads must fail the offline judge');
 const imported=arena.validatePythonReport(JSON.parse(fs.readFileSync(report,'utf8')));
 assert.equal(imported.legacy,false);
 assert.ok(imported.results.every(x=>x.passed),'linear solution has correct results');
 assert.ok(imported.performance.some(x=>!x.passed),'import preserves the failed read budget');
 console.log('PASS '+arena.challenges.length+' published Python references, '+cases+' cases, '+probes+' scaling probes, v2 browser import and output-correct slow implementation rejection');
}finally{fs.rmSync(temporary,{recursive:true,force:true});}
