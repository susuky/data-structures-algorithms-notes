/* Deterministic differential cases and input-access scaling probes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ArenaEvaluation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
function cases(challenge){
 const out=challenge.tests.map(copy),id=challenge.id;
 const add=(args,expected,label)=>out.push({args,expected,label:'延伸 · '+label,tolerance:id==='code-stable-softmax'?1e-9:0});
 for(let seed=1;seed<=20;seed++){
  const n=seed%11,a=Array.from({length:n},(_,i)=>(i*i+seed*7+i*seed)%13-6);
  if(id==='code-lower-bound'){const arr=a.slice().sort((x,y)=>x-y),target=seed%17-8,index=arr.findIndex(x=>x>=target);add([arr,target],index<0?arr.length:index,'重複／負數／邊界 '+seed);}
  if(id==='code-prefix-count'){const target=seed%7-3;let total=0;for(let i=0;i<n;i++){let sum=0;for(let j=i;j<n;j++){sum+=a[j];if(sum===target)total++;}}add([a,target],total,'列舉所有區間 '+seed);}
  if(id==='code-window-max'){const k=1+seed%(n+2),answer=[];for(let i=0;i+k<=n;i++)answer.push(Math.max(...a.slice(i,i+k)));add([a,k],answer,'直接掃描視窗 '+seed);}
  if(id==='code-unique-window'){const chars=a.map(x=>['a','b','😀','你','é','z'][(x+6)%6]);let best=0;for(let i=0;i<chars.length;i++){const seen=new Set();for(let j=i;j<chars.length&&!seen.has(chars[j]);j++){seen.add(chars[j]);best=Math.max(best,j-i+1);}}add([chars.join('')],best,'Unicode 與重複視窗 '+seed);}
  if(id==='code-brackets'){let text=['()','[]','{}','([{}])','([)]','(()','}{'][seed%7].repeat(seed%4);let prior;do{prior=text;text=text.replace(/\(\)|\[\]|\{\}/g,'');}while(text!==prior);add([['()','[]','{}','([{}])','([)]','(()','}{'][seed%7].repeat(seed%4)],text.length===0,'消去配對的差分檢查 '+seed);}
  if(id==='code-top-frequency'){const k=seed%9,counts={};a.forEach(x=>counts[x]=(counts[x]||0)+1);add([a,k],Object.keys(counts).map(Number).sort((x,y)=>counts[y]-counts[x]||x-y).slice(0,k),'出現次數與平手 '+seed);}
  if(id==='code-bfs-distance'){const count=2+seed%10,edges=[];for(let u=0;u<count;u++)for(let v=u;v<count;v++)if((u*7+v*3+seed)%5===0)edges.push([u,v]);const d=Array.from({length:count},(_,i)=>Array.from({length:count},(_,j)=>i===j?0:Infinity));for(const [u,v]of edges){if(u!==v)d[u][v]=d[v][u]=1;}for(let k=0;k<count;k++)for(let i=0;i<count;i++)for(let j=0;j<count;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);const start=seed%count;add([count,edges,start],d[start].map(x=>Number.isFinite(x)?x:-1),'Floyd–Warshall 交叉檢查 '+seed);}
  if(id==='code-coin-change'){const coins=[2+seed%4,3+seed%5],amount=seed*2,queue=[[0,0]],seen=new Set([0]);let answer=-1;while(queue.length){const [s,c]=queue.shift();if(s===amount){answer=c;break;}for(const x of coins)if(s+x<=amount&&!seen.has(s+x)){seen.add(s+x);queue.push([s+x,c+1]);}}add([coins,amount],answer,'用金額圖 BFS 交叉檢查 '+seed);}
  if(id==='code-merge-intervals'){const input=a.map((x,i)=>[x,x+(i+seed)%4]),merged=input.map(x=>x.slice());let changed=true;while(changed){changed=false;outer:for(let i=0;i<merged.length;i++)for(let j=i+1;j<merged.length;j++)if(merged[i][0]<=merged[j][1]&&merged[j][0]<=merged[i][1]){merged[i]=[Math.min(merged[i][0],merged[j][0]),Math.max(merged[i][1],merged[j][1])];merged.splice(j,1);changed=true;break outer;}}add([input],merged.sort((x,y)=>x[0]-y[0]),'重複合併交叉檢查 '+seed);}
  if(id==='code-union-find'){const count=2+seed%7,ops=[],graph=Array.from({length:count},()=>new Set()),answer=[];for(let i=0;i<20;i++){const u=(i*3+seed)%count,v=(i*5+seed+1)%count,kind=i%3?'union':'same';ops.push([kind,u,v]);if(kind==='union'){graph[u].add(v);graph[v].add(u);}else{const seen=new Set([u]),stack=[u];while(stack.length)for(const next of graph[stack.pop()])if(!seen.has(next)){seen.add(next);stack.push(next);}answer.push(seen.has(v));}}add([count,ops],answer,'走訪圖確認連通 '+seed);}
  if(id==='code-lru-cache'){const capacity=seed%5,ops=[],list=[],answer=[];for(let i=0;i<24;i++){const key=(i*7+seed)%7;if(i%3){const value=i-seed;ops.push(['put',key,value]);const at=list.findIndex(x=>x[0]===key);if(at>=0)list.splice(at,1);list.push([key,value]);if(list.length>capacity)list.shift();}else{ops.push(['get',key]);const at=list.findIndex(x=>x[0]===key);if(at<0)answer.push(-1);else{const item=list.splice(at,1)[0];list.push(item);answer.push(item[1]);}}}add([capacity,ops],answer,'陣列模型交叉檢查 '+seed);}
  if(id==='code-stable-softmax'){const xs=a.length?a.map(x=>x+seed*100):[];const max=Math.max(...xs),exp=xs.map(x=>Math.exp(x-max)),sum=exp.reduce((x,y)=>x+y,0);add([xs],exp.map(x=>x/sum),'平移後仍穩定 '+seed);}
  if(id==='code-nearest-k'){const points=a.map((x,i)=>[x,i%3]),query=[seed%7-3,seed%3],k=seed%(n+2);add([points,query,k],points.map((p,i)=>({i,d:(p[0]-query[0])**2+(p[1]-query[1])**2})).sort((x,y)=>x.d-y.d||x.i-y.i).slice(0,k).map(x=>x.i),'精確距離交叉檢查 '+seed);}
  if(id==='code-token-scheduler'){const lengths=a.map(x=>(x+6)%5),budget=1+seed%5,remaining=lengths.slice(),queue=remaining.map((x,i)=>i).filter(i=>remaining[i]),rounds=[];while(queue.length){const batch=queue.splice(0,budget);rounds.push(batch.slice());for(const i of batch)if(--remaining[i]>0)queue.push(i);}add([lengths,budget],rounds,'批次與公平性 '+seed);}
  if(id==='code-rate-limiter'){const times=Array.from({length:seed*3},(_,i)=>Math.floor(i/3)),limit=seed%5,window=1+seed%4,accepted=[],answer=[];for(const time of times){const ok=accepted.filter(t=>t>time-window).length<limit;answer.push(ok);if(ok)accepted.push(time);}add([times,limit,window],answer,'列舉可接受的請求 '+seed);}
  if(id==='code-rag-consistency'){const count=1+seed%9,events=[],visible=[];for(let i=0;i<count;i++){events.push(['put','doc'+i,1,i,i%2?['admin']:['r']]);if(i%2===0)visible.unshift('doc'+i);}events.push(['search'],['delete','doc0',2],['put','doc0',1,999,['r']],['search'],['put','doc0',3,999,['r']],['search']);const k=seed%5;add([events,'r',k],[visible.slice(0,k),visible.filter(x=>x!=='doc0').slice(0,k),['doc0',...visible.filter(x=>x!=='doc0')].slice(0,k)],'亂序重送與撤權 '+seed);}
  if(id==='code-admission-control'){const requests=Array.from({length:seed},(_,i)=>({id:i,tokens:(i*3+seed)%8,deadline:(i*7+seed)%13})),budget=seed*2,capacity=seed%6,now=4,answer={selected:[],expired:requests.filter(r=>r.deadline<=now).map(r=>r.id),deferred:[],used:0};const active=requests.filter(r=>r.deadline>now).sort((x,y)=>x.deadline-y.deadline||x.id-y.id);for(const r of active){if(answer.selected.length<capacity&&answer.used+r.tokens<=budget){answer.selected.push(r.id);answer.used+=r.tokens;}else answer.deferred.push(r.id);}add([requests,budget,capacity,now],answer,'預算與活躍容量 '+seed);}
  if(id==='code-retry-ledger'){const events=[['charge','a','x',seed],['charge','a','x',seed],['charge','a','y',1],['charge','b','x',2],['window'],['charge','a','x',seed],['charge','a','y',1],['charge','a','x',seed+1]],answer=[['applied',seed],['duplicate',seed],['limited',seed],['applied',2],['duplicate',seed],['applied',seed+1],['conflict',seed+1]];add([events,1],answer,'去重順序與租戶公平性 '+seed);}
  if(id==='code-diverse-ranking'){const items=a.map((x,i)=>({id:i,score:x,category:String(i%3)})),k=seed%8,quota=seed%4,selected=[],counts={};for(const item of items.slice().sort((x,y)=>y.score-x.score||x.id-y.id)){if(selected.length===k)break;if((counts[item.category]||0)<quota){selected.push(item.id);counts[item.category]=(counts[item.category]||0)+1;}}add([items,k,quota],selected,'配額與平手交叉檢查 '+seed);}
 }
 if(id==='code-rag-consistency'){const events=[],expected=[];for(let i=0;i<3000;i++)events.push(['put','d'+i,1,i,['r']]);for(let i=0;i<3000;i+=3){events.push(['delete','d'+i,2],['put','d'+i,1,99999,['r']]);}for(let i=2999;i>=0&&expected.length<25;i--)if(i%3!==0)expected.push('d'+i);events.push(['search']);add([events,'r',25],[expected],'大量刪除標記與延遲舊事件');}
 if(id==='code-admission-control'){const requests=Array.from({length:10000},(_,i)=>({id:i,tokens:i%7+1,deadline:i+1})),selected=Array.from({length:1000},(_,i)=>i),deferred=Array.from({length:9000},(_,i)=>1000+i);add([requests,10000,1000,0],{selected,expired:[],deferred,used:selected.reduce((s,i)=>s+i%7+1,0)},'一萬筆請求的容量上限');}
 if(id==='code-retry-ledger'){const events=[],answer=[];for(let i=0;i<3000;i++){events.push(['charge','tenant'+i,'request',1],['charge','tenant'+i,'request',1]);answer.push(['applied',1],['duplicate',1]);}add([events,1],answer,'多租戶大量重送');}
 return out;
}
function performanceCases(challenge,scale=65536){
 const id=challenge.id,tests=[];
 const nmax=Math.max(64,Math.min(100000,Math.round(Number(scale)||65536)));
 if(id==='code-lower-bound')for(const n of [...new Set([64,1024,nmax])].sort((a,b)=>a-b))for(const target of [n,2*n]){
  const nums=Array.from({length:n},(_,i)=>i*2);
  tests.push({n,args:[nums,target],expected:Math.min(n,Math.ceil(target/2)),limit:2*Math.ceil(Math.log2(n+1))+4,label:target===n?'答案在中間':'答案在尾端之外'});
 }
 if(id==='code-prefix-count')for(const n of [...new Set([128,1024,nmax])].sort((a,b)=>a-b)){tests.push({n,args:[Array.from({length:n},(_,i)=>i%2?-1:1),0],expected:Math.floor(n*n/4),limit:4*n+8,label:'正負交替數列的所有零和區間'});}
 if(id==='code-window-max')for(const n of [...new Set([128,1024,nmax])].sort((a,b)=>a-b)){const k=Math.floor(n/2);tests.push({n,args:[Array.from({length:n},(_,i)=>n-i),k],expected:Array.from({length:n-k+1},(_,i)=>n-i),limit:14*n+8,label:'遞減資料，舊最大值逐一到期'});}
 return tests;
}
function measureCandidate(candidate,test,equal){
 const meter={reads:0},cache=new WeakMap();
 const wrap=value=>{
  if(!value||typeof value!=='object')return value;
  if(cache.has(value))return cache.get(value);
  const p=new Proxy(value,{get(target,key,receiver){if(Array.isArray(target)&&typeof key==='string'&&/^(0|[1-9]\d*)$/.test(key))meter.reads++;const item=Reflect.get(target,key,receiver);return item&&typeof item==='object'?wrap(item):item;}});
  cache.set(value,p);return p;
 };
 const args=test.args.map(wrap);
 try{const actual=candidate(...args),reads=meter.reads,correct=equal(actual,test.expected,test.tolerance||0);return {n:test.n,reads,limit:test.limit,correct,passed:correct&&reads<=test.limit,label:test.label};}
 catch(error){return {n:test.n,reads:meter.reads,limit:test.limit,correct:false,passed:false,label:test.label,error:String(error.message||error)};}
}
return {cases,performanceCases,measureCandidate};
});
