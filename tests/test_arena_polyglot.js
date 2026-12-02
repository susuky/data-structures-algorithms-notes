'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const arena=require('../source/code-arena.js'),evaluation=require('../source/arena-evaluation.js');
let cases=0,probes=0;
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'arena-polyglot-'));
try{
 for(const challenge of arena.challenges){
  const candidate=vm.runInNewContext(challenge.solution+';solve');
  for(const test of arena.evaluationCases(challenge)){const actual=candidate(...structuredClone(test.args));assert.ok(arena.equal(actual,test.expected,test.tolerance),challenge.id+' '+test.label);cases++;}
  for(const probe of arena.performanceCases(challenge)){const result=evaluation.measureCandidate(candidate,structuredClone(probe),arena.equal);assert.ok(result.passed,challenge.id+' '+JSON.stringify(result));probes++;}
  const file=path.join(temporary,challenge.id+'.py');fs.writeFileSync(file,arena.pythonExercise(challenge,true));
  const execution=spawnSync('python',['-X','utf8',file],{encoding:'utf8',timeout:20000});assert.equal(execution.status,0,challenge.id+' native Python\n'+execution.stdout+'\n'+execution.stderr);
  const imported=arena.validatePythonReport(JSON.parse(fs.readFileSync(file.replace('.py','.result.json'),'utf8')));
  assert.equal(imported.legacy,false);assert.ok(imported.results.every(r=>r.passed));assert.ok(imported.performance.every(r=>r.passed));
 }
 const binary=arena.challenges.find(c=>c.id==='code-lower-bound');
 const linear=(nums,target)=>{let i=0;while(i<nums.length&&nums[i]<target)i++;return i;};
 assert.ok(arena.evaluationCases(binary).every(t=>arena.equal(linear(...t.args),t.expected)),'linear code is output-correct');
 assert.ok(arena.performanceCases(binary).some(t=>!evaluation.measureCandidate(linear,t,arena.equal).passed),'linear scan fails the logarithmic access budget');
 const earlyWrong=(nums,target)=>nums.indexOf(target);
 assert.ok(arena.evaluationCases(binary).some(t=>!arena.equal(earlyWrong(...t.args),t.expected)),'exact-match bug rejected');
 const window=arena.challenges.find(c=>c.id==='code-window-max'),quadratic=(a,k)=>Array.from({length:Math.max(0,a.length-k+1)},(_,i)=>Math.max(...a.slice(i,i+k)));
 assert.ok(arena.performanceCases(window,4096).some(t=>!evaluation.measureCandidate(quadratic,t,arena.equal).passed),'repeated window scan rejected');
 const prefix=arena.challenges.find(c=>c.id==='code-prefix-count'),slow=(a,target)=>{let count=0;for(let i=0;i<a.length;i++){let sum=0;for(let j=i;j<a.length;j++){sum+=a[j];if(sum===target)count++;}}return count;};
 assert.ok(!evaluation.measureCandidate(slow,arena.performanceCases(prefix)[0],arena.equal).passed,'quadratic prefix scan rejected');
 const oddProbe=arena.performanceCases(prefix,65).find(t=>t.n===65);assert.ok(oddProbe,'requested odd scale is preserved');assert.equal(oddProbe.expected,1056);
 const legacy={format:'course-python-result-v1',course:'dsa',id:binary.id,total:binary.tests.length,results:binary.tests.map(t=>({actual:t.expected}))};
 assert.equal(arena.validatePythonReport(legacy).legacy,true,'old correctness-only reports require current evaluation');
 console.log('PASS '+arena.challenges.length+' JavaScript/Python reference solutions, '+cases+' differential cases per language, '+probes+' input-access probes per language; linear binary search, quadratic window/prefix and legacy credit regressions');
}finally{fs.rmSync(temporary,{recursive:true,force:true});}
