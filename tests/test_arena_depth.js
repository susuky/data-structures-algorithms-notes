'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const arena=require('../source/code-arena.js');
const ids=arena.challenges.map(c=>c.id);
assert.equal(new Set(arena.challenges.map(c=>c.chapter)).size,25,'all chapters lead to executable work');
for(const c of arena.challenges){
 const chapter=fs.readFileSync(path.join(__dirname,'../chapters',c.chapter.slice(-2)+'.html'),'utf8');
 assert.ok(chapter.includes('id="'+c.lesson+'"'),c.id+' lesson anchor');
 for(const related of c.variants||[])assert.ok(ids.includes(related),c.id+' variant '+related);
 if(c.transferOf)assert.ok(ids.includes(c.transferOf),c.id+' transfer origin');
 for(const prerequisite of c.prerequisites||[])assert.ok(ids.includes(prerequisite),c.id+' prerequisite link');
 if(c.transferOf)assert.ok(c.transferReason,c.id+' explains the method reused');
}
const mutations={
 'work-count':n=>{let count=0;for(let step=1;step<=n;step*=2)count+=Math.floor(n/step);return count;},
 'deduplicate':a=>[...new Set(a)],
 'reverse-links':(next,head)=>({head:next.length-1,next:next.slice().reverse()}),
 'combination-once':(a,target)=>a.filter(x=>x===target).map(x=>[x]),
 'wall-route':g=>g.length?g.length+g[0].length-2:-1,
 'inversion-count':a=>a.reduce((n,x,i)=>n+a.slice(i+1).filter(y=>x>=y).length,0),
 'mod-power':(base,exponent,modulus)=>{let v=(base%modulus+modulus)%modulus,out=1%modulus;while(exponent){if(exponent%2)out=out*v%modulus;v=v*v%modulus;exponent=Math.floor(exponent/2);}return out;},
 'kmp-matches':(s,p)=>{s=Array.from(s);p=Array.from(p);if(!p.length)return Array.from({length:s.length+1},(_,i)=>i);const out=[];for(let i=0;i+p.length<=s.length;i++){if(p.every((x,j)=>x===s[i+j])){out.push(i);i+=p.length-1;}}return out;},
 'reservoir':(a,k,draws)=>{const out=a.slice(0,k);if(!k)return out;for(let i=k;i<a.length;i++)out[draws[i-k]%k]=a[i];return out;},
 'range-add-sum':(a,ops)=>{const out=[];for(const [op,l,r,x]of ops){if(op==='add')for(let i=l;i<=r&&i<a.length;i++)a[i]+=x;else out.push(a.slice(l,r+1).reduce((s,x)=>s+x,0));}return out;},
 'bridges':(n,edges)=>{const graph=Array.from({length:n},()=>new Set());for(const [u,v]of edges){graph[u].add(v);graph[v].add(u);}return edges.flatMap(([u,v],i)=>{const seen=new Set([u]),stack=[u];while(stack.length){const x=stack.pop();for(const y of graph[x])if(!(x===u&&y===v||x===v&&y===u)&&!seen.has(y)){seen.add(y);stack.push(y);}}return seen.has(v)?[]:[i];});},
 'segment-intersection':(a,b,c,d)=>{const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;},
 'subtraction-game':(n,moves)=>[...new Set(moves)].filter(x=>x<=n).sort((a,b)=>a-b),
 'build-schedule':durations=>{let time=0;return {finish:durations.map(d=>time+=d),makespan:time};},
 'nqueens':n=>{let ways=1;for(let i=1;i<=n;i++)ways*=i;return ways;},
 'fft-convolution':(a,b)=>{if(!a.length||!b.length)return [];const out=Array(Math.max(a.length,b.length)).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>out[(i+j)%out.length]+=x*y));return out;},
 'distinct-substrings':s=>Array.from(s).length*(Array.from(s).length+1)/2,
 'max-flow':(n,edges,source)=>edges.reduce((sum,[u,v,c])=>sum+(u===source?c:0),0),
 'fenwick-orders':a=>a.map((x,i)=>a.slice(0,i).filter(y=>y<=x).length),
 'stable-sort':a=>a.slice().sort((x,y)=>x.score-y.score||x.id.localeCompare(y.id)).map(x=>x.id)
};
for(const [suffix,mutant]of Object.entries(mutations)){
 const c=arena.challenges.find(c=>c.id==='code-'+suffix);assert.ok(c,suffix);
 let failed=null;
 for(const test of arena.evaluationCases(c)){try{if(!arena.equal(mutant(...structuredClone(test.args)),test.expected,test.tolerance)){failed=test.label;break;}}catch(_){failed=test.label;break;}}
 assert.ok(failed,c.id+' must reject a realistic wrong implementation');
 console.log('REJECT '+c.id+' · '+failed);
}
// Reservoir sampling fairness is checked exhaustively for n=4,k=2: every pair occurs twice.
const sampler=vm.runInNewContext(arena.challenges.find(c=>c.id==='code-reservoir').solution+';solve');
const frequencies=new Map();
for(let x=0;x<3;x++)for(let y=0;y<4;y++){
 const key=sampler(['a','b','c','d'],2,[x,y]).sort().join('');
 frequencies.set(key,(frequencies.get(key)||0)+1);
}
assert.equal(frequencies.size,6);assert.ok([...frequencies.values()].every(n=>n===2));
console.log('PASS 20 realistic buggy implementations rejected; all 25 chapter/variant links; exhaustive reservoir uniformity');

for(const id of ['code-fft-convolution','code-range-add-sum','code-max-flow','code-bridges','code-distinct-substrings','code-fenwick-orders'])assert.equal(arena.challenges.find(c=>c.id===id).transferOf,undefined,id+' learns a new main method');
