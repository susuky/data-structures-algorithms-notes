'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {models}=require('../source/curriculum-labs.js'),bank=require('../source/practice-data.js').questions;
let checks=0,cases=0,seed=9321;
const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
const int=(a,b)=>a+Math.floor(random()*(b-a+1));
function test(name,fn){fn();checks++;console.log('PASS '+name);}
function run(id,change={}){const model=models[id],input={...Object.fromEntries(model.fields.map(f=>[f.name,f.value])),...change},result=model.run(input);cases++;assert(Number.isFinite(result.answer),id);assert(result.frames.length>0);for(const frame of result.frames){assert(frame.title);assert(frame.note);assert(frame.columns.length);for(const row of frame.rows)assert.equal(row.length,frame.columns.length);}return result;}
test('every lesson has a gradeable retrieval question and valid in-course references',()=>{
 const chapters=fs.readdirSync(path.join(__dirname,'../chapters')).filter(f=>f.endsWith('.html')).map(f=>fs.readFileSync(path.join(__dirname,'../chapters',f),'utf8'));
 const combined=chapters.join('\n'),lessons=[...combined.matchAll(/data-lesson=["']([^"']+)/g)].map(m=>m[1]),ids=new Set([...combined.matchAll(/\bid=["']([^"']+)/g)].map(m=>m[1]));
 assert(lessons.length>=177);assert(bank.length>=190);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 for(const lesson of lessons)assert(bank.some(q=>q.lesson===lesson),'unassessed '+lesson);
 for(const q of bank){assert(ids.has(q.lesson),'invalid question anchor '+q.id);if(q.type==='choice'){assert.equal(new Set(q.choices.map(c=>c.feedback)).size,q.choices.length,q.id+' has generic feedback');}}
 for(const id of ['c09-boundary','c06-graph-bfs','c11-knapsack','c13-union-find','c01-big-o','c25-softmax'])assert(bank.filter(q=>q.lesson===id).length>=2,id+' lacks transfer question');
 console.log(JSON.stringify({lessons:lessons.length,assessed:new Set(bank.map(q=>q.lesson)).size,questions:bank.length}));
});
test('all 14 edited trace defaults produce independently checked answers',()=>{
 const expected={probes:10,property:3,cover:2,digit:6,cht:27,fft:10,aho:3,sam:9,lca:0,sparse:1,hld:17,astar:6,floyd:0,flow:5};
 for(const [id,answer] of Object.entries(expected))assert.equal(run(id).answer,answer,id);
});
test('digit DP and suffix automaton match enumeration',()=>{
 for(let k=0;k<70;k++){
  const bound=int(1,500),divisor=int(1,10);let expected=0;
  for(let n=1;n<=bound;n++)if([...String(n)].reduce((s,c)=>s+(+c),0)%divisor===0)expected++;
  assert.equal(run('digit',{bound,divisor}).answer,expected);
  const text=Array.from({length:int(0,10)},()=>String.fromCharCode(97+int(0,2))).join(''),set=new Set();
  for(let i=0;i<text.length;i++)for(let j=i+1;j<=text.length;j++)set.add(text.slice(i,j));
  assert.equal(run('sam',{text}).answer,set.size);
 }
});
test('CHT and FFT traces match direct quadratic calculations',()=>{
 for(let k=0;k<70;k++){
  const h=Array.from(new Set(Array.from({length:int(1,12)},()=>int(-50,50)))).sort((a,b)=>a-b),cost=int(0,50),dp=[0];
  for(let i=1;i<h.length;i++)dp.push(Math.min(...h.slice(0,i).map((v,j)=>dp[j]+(h[i]-v)**2+cost)));
  assert.equal(run('cht',{heights:h.join(','),cost}).answer,dp.at(-1));
  const a=Array.from({length:int(1,8)},()=>int(-20,20)),b=Array.from({length:int(1,8)},()=>int(-20,20)),want=Array(a.length+b.length-1).fill(0);
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)want[i+j]+=a[i]*b[j];
  assert.deepEqual(run('fft',{a:a.join(','),b:b.join(',')}).values,want);
 }
});
test('Aho emits overlapping matches, repeated patterns and Unicode positions',()=>{
 for(let k=0;k<50;k++){
  const patterns=Array.from({length:int(1,6)},()=>Array.from({length:int(1,4)},()=>int(0,1)?'a':'b').join('')),text=Array.from({length:int(0,30)},()=>int(0,1)?'a':'b').join(''),want=[];
  patterns.forEach((p,pid)=>{for(let i=0;i+p.length<=text.length;i++)if(text.startsWith(p,i))want.push([i,pid]);});
  want.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  assert.deepEqual(run('aho',{patterns:patterns.join(','),text}).matches,want);
 }
 assert.deepEqual(run('aho',{patterns:'😀,😀a',text:'😀a😀'}).matches,[[0,0],[0,1],[2,0]]);
});
test('tree traces and sparse minima agree with plain traversal',()=>{
 for(let k=0;k<50;k++){
  const n=int(2,16),parent=[0];for(let i=1;i<n;i++)parent.push(int(0,i-1));
  const u=int(0,n-1),v=int(0,n-1),a=[u],b=[v];while(a.at(-1))a.push(parent[a.at(-1)]);while(b.at(-1))b.push(parent[b.at(-1)]);
  const common=a.find(i=>b.includes(i)),nodes=[...a.slice(0,a.indexOf(common)+1),...b.slice(0,b.indexOf(common))];
  assert.equal(run('lca',{parent:parent.join(','),u,v}).answer,common);
  assert.equal(run('hld',{parent:parent.join(','),u,v}).answer,nodes.reduce((s,v)=>s+v+1,0));
  const values=Array.from({length:int(1,20)},()=>int(-90,90)),left=int(0,values.length-1),right=int(left+1,values.length);
  assert.equal(run('sparse',{values:values.join(','),left,right}).answer,Math.min(...values.slice(left,right)));
 }
});
test('maximum flow equals the minimum among all cuts',()=>{
 for(let k=0;k<60;k++){
  const n=int(2,7),edges=[];for(let u=0;u<n;u++)for(let v=0;v<n;v++)if(u!==v&&random()<.25)edges.push([u,v,int(0,9)]);
  let minimum=Infinity;for(let mask=0;mask<2**(n-2);mask++){const side=new Set([0]);for(let v=1;v<n-1;v++)if(mask&(1<<(v-1)))side.add(v);minimum=Math.min(minimum,edges.reduce((s,[u,v,c])=>s+(side.has(u)&&!side.has(v)?c:0),0));}
  const got=run('flow',{n,edges:edges.map(([u,v,w])=>u+'>'+v+':'+w).join(',')});assert.equal(got.answer,minimum);assert.equal(got.cut,minimum);
 }
});
test('Floyd and zero-heuristic A* agree with repeated edge relaxation',()=>{
 for(let k=0;k<50;k++){
  const n=int(2,8),edges=[];for(let u=0;u<n;u++)for(let v=0;v<n;v++)if(u!==v&&random()<.23)edges.push([u,v,int(0,9)]);
  const raw=edges.map(([u,v,w])=>u+'>'+v+':'+w).join(','),dist=Array(n).fill(Infinity);dist[0]=0;
  for(let iteration=0;iteration<n-1;iteration++){const old=dist.slice();for(const [u,v,w] of edges)dist[v]=Math.min(dist[v],old[u]+w);}
  assert.deepEqual(run('floyd',{n,edges:raw}).distances[0],dist);
  assert.equal(run('astar',{n,edges:raw,h:Array(n).fill(0).join(',')}).answer,Number.isFinite(dist.at(-1))?dist.at(-1):-1);
 }
 assert.equal(run('floyd',{n:2,edges:'0>1:2,1>0:-3'}).answer,1);
});
test('invalid editable inputs fail with an actionable message',()=>{
 for(const [id,input] of [['sparse',{values:'',left:0,right:1}],['cht',{heights:'1,1,2'}],['flow',{edges:'0>1:-1'}],['lca',{parent:'0,2,1'}],['fft',{a:'abc'}],['digit',{bound:''}],['aho',{patterns:'a,'}]]){
  const m=models[id],args={...Object.fromEntries(m.fields.map(f=>[f.name,f.value])),...input};
  assert.throws(()=>m.run(args),e=>typeof e.message==='string'&&e.message.length>5,id);
 }
});
test('mutation explorer catches upper-bound bug and accepts lower-bound',()=>{
 assert(run('property',{mutation:'bug',values:'1,1,1'}).answer>0);
 assert.equal(run('property',{mutation:'correct',values:'1,1,1'}).answer,0);
 assert.equal(run('probes',{power:20,target:'end'}).answer,20);
});
console.log(JSON.stringify({checks,cases,models:Object.keys(models).length}));
