/* Small editable traces for the advanced DSA lessons. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else{root.CurriculumLabs=api;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',api.mount);else api.mount();}})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const F=(title,columns,rows,note)=>({title,columns,rows,note});
const ints=(value,max=20)=>{const s=String(value).trim();if(!s)return [];const parts=s.split(/[,，\s]+/);if(parts.length>max||parts.some(x=>!/^[-+]?\d+$/.test(x)))throw Error('請輸入最多 '+max+' 個整數，以逗號分隔。');const a=parts.map(Number);if(a.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1000000))throw Error('整數範圍請介於 −1,000,000 與 1,000,000。');return a;};
const num=(v,lo,hi)=>{if(String(v).trim()===''||!Number.isInteger(Number(v))||+v<lo||+v>hi)throw Error('請輸入 '+lo+' 到 '+hi+' 的整數。');return +v;};
const field=(name,label,value,kind='text',options)=>({name,label,value,kind,options});
const models={};
models.probes={title:'比較搜尋工作量',fields:[field('power','n = 2 的幾次方？','10','number'),field('target','目標位置','end','select',[['end','尾後位置'],['middle','中間'],['first','第一格']])],run(x){
 const n=2**num(x.power,1,20),target=x.target==='first'?0:x.target==='middle'?n/2:n;
 let lo=0,hi=n,count=0,frames=[F('先預測比較次數',['n','target'],[[n,target]],'二分搜尋每次只看一個中點，線性搜尋則從索引 0 一個個往後掃。')];
 while(lo<hi){const mid=Math.floor((lo+hi)/2);count++;if(mid<target)lo=mid+1;else hi=mid;frames.push(F('第 '+count+' 次比較',['mid','lo','hi','剩餘長度'],[[mid,lo,hi,hi-lo]],'mid '+(mid<target?'太小了，連同 mid 以左都直接排除。':'已經不小於目標，收緊右界繼續往左找。')));}
 return {frames,answer:count,predict:'二分搜尋總共讀取幾個中點？',summary:'二分 '+count+' 次；線性 '+Math.min(target+1,n)+' 次；插入位置 '+lo};
}};
models.property={title:'讓反例指出邊界錯誤',fields:[field('values','有序數值（可留空）','1,3,3,7'),field('mutation','被測版本','bug','select',[['bug','把 < 寫成 <='],['correct','正確 lower_bound']])],run(x){
 const a=ints(x.values).sort((a,b)=>a-b),targets=[...new Set([-1,0,...a.map(v=>v-1),...a,...a.map(v=>v+1)])],frames=[];let failed=0;
 for(const target of targets){let lo=0,hi=a.length;while(lo<hi){const mid=(lo+hi)>>1;if(x.mutation==='bug'?a[mid]<=target:a[mid]<target)lo=mid+1;else hi=mid;}let want=a.findIndex(v=>v>=target);if(want<0)want=a.length;if(lo!==want)failed++;
 frames.push(F('target = '+target,['輸入','預期位置','實際位置','結果'],[[a.join(', ')||'空陣列',want,lo,lo===want?'通過':'找到反例']],lo===want?'這組測試的輸出跟基準實作一致。':'遇到相等元素時也繼續往右移，結果直接跳過了第一個相等的位置。'));}
 return {frames,answer:failed,predict:'這組測試會找出幾個失敗案例？',summary:targets.length+' 個案例，'+failed+' 個反例。'};
}};
models.cover={title:'用小圖找精確頂點覆蓋',fields:[field('n','節點數（2–8）','4','number'),field('edges','無向邊','0-1,1-2,2-0,2-3')],run(x){
 const n=num(x.n,2,8),edges=parseEdges(x.edges,n,false),frames=[];let best=Array.from({length:n},(_,i)=>i);
 for(let mask=0;mask<2**n;mask++){const selected=Array.from({length:n},(_,i)=>i).filter(i=>mask&(1<<i));if(selected.length>=best.length)continue;const missed=edges.filter(([u,v])=>!(mask&(1<<u))&&!(mask&(1<<v)));frames.push(F('候選 '+(selected.join(', ')||'空集合'),['選擇數','未覆蓋邊','可行'],[[selected.length,missed.map(e=>e.join('—')).join(', ')||'無',missed.length?'否':'是']],'逐條檢查每條邊是不是至少有一個端點被選中。'));if(!missed.length)best=selected;}
 return {frames,answer:best.length,predict:'這張圖最少要選幾個節點？',summary:'最小覆蓋 {'+best.join(', ')+'}，大小 '+best.length+'；補集合是大小 '+(n-best.length)+' 的最大獨立集。'};
}};
models.digit={title:'逐位累積餘數',fields:[field('bound','上界 N（1–999999）','30','number'),field('divisor','數字和除數 D（1–12）','4','number')],run(x){
 const bound=String(num(x.bound,1,999999)),d=num(x.divisor,1,12);let tight=Array(d).fill(0),loose=Array(d).fill(0);tight[0]=1;
 const frames=[F('尚未讀入任何位數',['餘數','相等前綴','較小前綴'],tight.map((v,r)=>[r,v,loose[r]]),'一開始什麼都還沒填（空前綴）有 1 種方式，而且還緊貼著上界。')];
 for(const char of bound){const limit=+char,nt=Array(d).fill(0),nl=Array(d).fill(0);for(let r=0;r<d;r++)for(let digit=0;digit<=9;digit++){let v=(r+digit)%d;nl[v]+=loose[r];if(digit<limit)nl[v]+=tight[r];else if(digit===limit)nt[v]+=tight[r];}tight=nt;loose=nl;frames.push(F('讀入上界數字 '+char,['餘數','相等前綴','較小前綴'],tight.map((v,r)=>[r,v,loose[r]]),'緊貼上界的前綴這一位不能超過對應數字，已經較小的前綴則可以自由選 0 到 9。'));}
 const answer=tight[0]+loose[0]-1;return {frames,answer,predict:'1 到 N 之間共有幾個符合的整數？',summary:'餘數為 0 的組合共有 '+(answer+1)+' 種，扣掉全 0 之後剩下 '+answer+' 個。'};
}};
models.cht={title:'跟著高度選直線',fields:[field('heights','嚴格遞增高度（最多12個）','1,3,4,8'),field('cost','固定成本 C（0–100）','2','number')],run(x){
 const h=ints(x.heights,12),cost=num(x.cost,0,100);if(!h.length||h.some((v,i)=>Math.abs(v)>1000||(i&&v<=h[i-1])))throw Error('高度需嚴格遞增，且介於 −1000 與 1000。');
 const hull=[],frames=[],dp=[0];function add(m,b,j){while(hull.length>=2){const a=hull[hull.length-2],z=hull[hull.length-1];if((z.b-a.b)*(z.m-m)<(b-z.b)*(a.m-z.m))break;hull.pop();}hull.push({m,b,j});}
 add(-2*h[0],h[0]*h[0],0);frames.push(F('加入第0個狀態',['來源j','m','b'],hull.map(l=>[l.j,l.m,l.b]),'dp[0] = 0，之後每一條直線都對應一個可以從那裡跳過來的先前位置。'));
 for(let i=1;i<h.length;i++){const at=l=>l.m*h[i]+l.b;while(hull.length>=2&&at(hull[0])>=at(hull[1]))hull.shift();dp[i]=h[i]*h[i]+cost+at(hull[0]);frames.push(F('查詢高度 '+h[i],['來源j','m','b','線值'],hull.map(l=>[l.j,l.m,l.b,at(l)]),'最佳前驅是 '+hull[0].j+'，dp['+i+']='+dp[i]+'。'));add(-2*h[i],dp[i]+h[i]*h[i],i);}
 return {frames,answer:dp[dp.length-1],predict:'到最後一個高度的最小總成本是多少？',summary:'DP：'+dp.join(' → ')};
}};
function fftRun(a,inverse,frames,label){const n=a.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j)[a[i],a[j]]=[a[j],a[i]];}
 for(let len=2;len<=n;len*=2){const angle=(inverse?2:-2)*Math.PI/len;for(let i=0;i<n;i+=len){for(let k=0;k<len/2;k++){const theta=angle*k,wr=Math.cos(theta),wi=Math.sin(theta),u=a[i+k],z=a[i+k+len/2],vr=z[0]*wr-z[1]*wi,vi=z[0]*wi+z[1]*wr;a[i+k]=[u[0]+vr,u[1]+vi];a[i+k+len/2]=[u[0]-vr,u[1]-vi];}}frames.push(F(label+' 蝶形長度 '+len,['位置','實部','虛部'],a.map((v,i)=>[i,+v[0].toFixed(3),+v[1].toFixed(3)]),'這層把偶數項跟奇數項的頻率分量合併起來。'));}
 if(inverse)for(const v of a){v[0]/=n;v[1]/=n;}return a;
}
models.fft={title:'逐層查看 FFT 卷積',fields:[field('a','係數 A（最多8個）','1,2'),field('b','係數 B（最多8個）','3,4')],run(x){
 const a=ints(x.a,8),b=ints(x.b,8);if(!a.length||!b.length||[...a,...b].some(v=>Math.abs(v)>100))throw Error('兩組都需至少1個係數，每個介於 −100 與 100。');let size=1;while(size<a.length+b.length-1)size*=2;const frames=[F('補零到 '+size,['A','B'],[[a.join(', '),b.join(', ')]],'乘完的結果總共會有 '+(a.length+b.length-1)+' 個係數，所以先把長度補零到 '+size+'。')];
 const fa=fftRun(Array.from({length:size},(_,i)=>[a[i]||0,0]),false,frames,'A'),fb=fftRun(Array.from({length:size},(_,i)=>[b[i]||0,0]),false,frames,'B'),prod=fa.map((v,i)=>[v[0]*fb[i][0]-v[1]*fb[i][1],v[0]*fb[i][1]+v[1]*fb[i][0]]);frames.push(F('逐點相乘',['位置','實部','虛部'],prod.map((v,i)=>[i,+v[0].toFixed(3),+v[1].toFixed(3)]),'在頻域把點值逐一相乘，等一下再做逆轉換變回多項式係數。'));const conv=fftRun(prod,true,frames,'逆轉換').slice(0,a.length+b.length-1).map(v=>Math.round(v[0]));
 frames.push(F('除以 '+size+' 並取整數係數',['次方','係數'],conv.map((v,i)=>[i,v]),'後面多補的零不屬於真正的乘積，把輸出截斷在 n + m − 1 項。'));return {frames,answer:conv[Math.floor(conv.length/2)],predict:'結果中央係數（索引 '+Math.floor(conv.length/2)+'）是多少？',summary:'卷積：['+conv.join(', ')+']',values:conv};
}};

models.aho={title:'逐字走過多模式自動機',fields:[field('patterns','模式（逗號分隔）','he,she,his,hers'),field('text','文字（最多60字）','ushers')],run(x){
 const patterns=String(x.patterns).split(/[,，]/).map(s=>s.trim()),text=String(x.text);if(patterns.length>8||patterns.some(p=>!p||p.length>12)||text.length>60)throw Error('最多8個非空模式，每個最多12字；文字最多60字。');
 const go=[{}],fail=[0],out=[[]],label=['∅'],emit=[0],alphabet=[...new Set(patterns.join(''))];
 for(let pid=0;pid<patterns.length;pid++){let node=0;for(const char of patterns[pid]){if(go[node][char]===undefined){go[node][char]=go.length;go.push({});fail.push(0);out.push([]);label.push((node?label[node]:'')+char);emit.push(0);}node=go[node][char];}out[node].push(pid);}
 const queue=[];for(const char of alphabet){if(go[0][char]===undefined)go[0][char]=0;else queue.push(go[0][char]);}
 for(let at=0;at<queue.length;at++){const node=queue[at];for(const char of alphabet){const child=go[node][char];if(child===undefined)go[node][char]=go[fail[node]][char];else{fail[child]=go[fail[node]][char];const f=fail[child];emit[child]=out[f].length?f:emit[f];queue.push(child);}}}
 const frames=[F('建立失敗與輸出連結',['狀態','代表字首','失敗指向'],label.map((s,i)=>[i,s,fail[i]]),'失敗連結指回目前還接得下去的最長真後綴。')],matches=[];let node=0;
 Array.from(text).forEach((char,index)=>{node=go[node][char]===undefined?0:go[node][char];const found=[];for(let v=node;v;v=emit[v])for(const pid of out[v]){found.push([patterns[pid],index-Array.from(patterns[pid]).length+1,index]);matches.push([index-Array.from(patterns[pid]).length+1,pid]);}frames.push(F('位置 '+index+'：讀入 '+char,['模式','起點','終點'],found.length?found:[['—','—','—']],'到達狀態 '+node+'（'+label[node]+'），累計 '+matches.length+' 次匹配。'));});
 return {frames,answer:matches.length,predict:'允許重疊時，總共出現幾次匹配？',summary:matches.length+' 次匹配，'+go.length+' 個狀態。',matches:matches.sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
}};
models.sam={title:'逐字新增後綴自動機狀態',fields:[field('text','文字（最多20字）','ababa')],run(x){
 const text=String(x.text);if(text.length>20)throw Error('文字請在20字以內。');const length=[0],link=[-1],next=[{}],frames=[F('只有根狀態',['狀態','最長長度','suffix link','貢獻'],[[0,0,'—',0]],'尚無非空子字串。')];let last=0;
 for(const char of text){const cur=length.length;length.push(length[last]+1);link.push(0);next.push({});let p=last,cloneNote='';while(p!==-1&&next[p][char]===undefined){next[p][char]=cur;p=link[p];}
 if(p!==-1){const q=next[p][char];if(length[p]+1===length[q])link[cur]=q;else{const clone=length.length;length.push(length[p]+1);link.push(link[q]);next.push({...next[q]});while(p!==-1&&next[p][char]===q){next[p][char]=clone;p=link[p];}link[q]=link[cur]=clone;cloneNote='這輪需要拆分狀態，建立複本 clone '+clone+' 來區分不同長度範圍。';}}last=cur;
 frames.push(F('加入 '+char,['狀態','最長長度','suffix link','貢獻'],length.map((len,i)=>[i,len,link[i],i?len-length[link[i]]:0]),cloneNote||'除了根節點以外，每個狀態都各自貢獻 len[v] − len[link[v]] 個相異子字串。'));}
 const answer=length.reduce((sum,len,i)=>sum+(i?len-length[link[i]]:0),0);return {frames,answer,predict:'不同非空子字串共有幾個？',summary:'不同子字串 '+answer+' 個；自動機 '+length.length+' 個狀態。'};
}};
function treeData(raw){const parent=ints(raw,16);if(!parent.length||parent[0]!==0||parent.some((p,v)=>v>0&&(p<0||p>=v)))throw Error('parent[0]需為0；每個其他節點的父節點編號需小於自己。');const n=parent.length,children=parent.map(()=>[]),depth=parent.map(()=>0);for(let v=1;v<n;v++){children[parent[v]].push(v);depth[v]=depth[parent[v]]+1;}return {parent,n,children,depth};}
models.lca={title:'看兩個節點如何一起上跳',fields:[field('parent','父節點陣列','0,0,0,1,1,2,2'),field('u','節點 u','3','number'),field('v','節點 v','6','number')],run(x){
 const {parent,n,depth}=treeData(x.parent),up=[parent.slice()];for(let k=1;2**k<=n;k++)up.push(parent.map((_,v)=>up[k-1][up[k-1][v]]));
 let a=num(x.u,0,n-1),b=num(x.v,0,n-1);const initial=[a,b],frames=[F('預先建立跳躍表',['節點','深度',...up.map((_,k)=>2**k+'步')],parent.map((_,v)=>[v,depth[v],...up.map(row=>row[v])]),'根節點往上跳的祖先一樣指向根節點自己。')];
 if(depth[a]<depth[b])[a,b]=[b,a];const gap=depth[a]-depth[b];for(let k=0;k<up.length;k++)if(gap&(1<<k)){a=up[k][a];frames.push(F('較深端上跳 '+2**k+' 步',['a','b'],[[a,b]],'先把比較深的那一端往上拉，直到兩個節點在同一層。'));}
 if(a!==b){for(let k=up.length-1;k>=0;k--)if(up[k][a]!==up[k][b]){a=up[k][a];b=up[k][b];frames.push(F('兩端一起上跳 '+2**k+' 步',['a','b'],[[a,b]],'跳完之後兩邊的祖先還不同，表示還沒跨過最近共同祖先（LCA）。'));}a=parent[a];}
 frames.push(F('最近共同祖先',['LCA','兩點距離'],[[a,depth[initial[0]]+depth[initial[1]]-2*depth[a]]],'把兩個節點各自走到 LCA 的邊數加起來，就是兩點距離。'));return {frames,answer:a,predict:'最近共同祖先的節點編號是多少？',summary:'LCA = '+a};
}};
models.sparse={title:'比較重疊區塊查詢',fields:[field('values','數列','5,2,8,1,7,3'),field('left','左界（含）','1','number'),field('right','右界（不含）','6','number')],run(x){
 const a=ints(x.values,20);if(!a.length)throw Error('最小值查詢需要至少一個數值。');const left=num(x.left,0,a.length-1),right=num(x.right,left+1,a.length),table=[a.slice()],frames=[F('長度1區塊',['起點','最小值'],a.map((v,i)=>[i,v]),'長度為 1 時，每個位置先記下自己的值。')];
 for(let len=2;len<=a.length;len*=2){const prev=table[table.length-1],row=[];for(let i=0;i+len<=a.length;i++)row.push(Math.min(prev[i],prev[i+len/2]));table.push(row);frames.push(F('長度 '+len+' 區塊',['起點','最小值'],row.map((v,i)=>[i,v]),'合併兩個一半長度的相鄰區塊。'));}
 const k=Math.floor(Math.log2(right-left)),len=2**k,answer=Math.min(table[k][left],table[k][right-len]);frames.push(F('覆蓋查詢 ['+left+','+right+')',['區塊','最小值'],[['['+left+','+(left+len)+')',table[k][left]],['['+(right-len)+','+right+')',table[k][right-len]]],'這兩塊可以重疊；min 重疊到同一格取兩次也不會改變答案。'));return {frames,answer,predict:'查詢區間的最小值是多少？',summary:'區間最小值 '+answer};
}};
models.hld={title:'把一條樹路徑拆成區間',fields:[field('parent','父節點陣列','0,0,0,1,1,2,2'),field('u','節點 u','3','number'),field('v','節點 v','6','number')],run(x){
 const {parent,n,children,depth}=treeData(x.parent),size=parent.map(()=>1),heavy=parent.map(()=>-1),head=[],pos=[];for(let v=n-1;v>=0;v--)for(const u of children[v]){size[v]+=size[u];if(heavy[v]===-1||size[u]>size[heavy[v]])heavy[v]=u;}
 let clock=0;const stack=[[0,0]];while(stack.length){let [v,h]=stack.pop();while(v!==-1){head[v]=h;pos[v]=clock++;for(const u of children[v])if(u!==heavy[v])stack.push([u,u]);v=heavy[v];}}
 const frames=[F('重鏈優先編號',['節點','子樹大小','重孩子','鏈頭','陣列位置'],parent.map((_,v)=>[v,size[v],heavy[v]===-1?'—':heavy[v],head[v],pos[v]]),'把每個節點權重設成「編號 + 1」，看看樹上路徑是怎麼拆成幾段連續區間加總的。')],segments=[];let a=num(x.u,0,n-1),b=num(x.v,0,n-1);
 while(head[a]!==head[b]){if(depth[head[a]]<depth[head[b]])[a,b]=[b,a];segments.push([pos[head[a]],pos[a]+1]);frames.push(F('取較深鏈的一段',['左界','右界（不含）'],[segments[segments.length-1]],'端點 '+a+' 跳到鏈頭的父親 '+parent[head[a]]+'。'));a=parent[head[a]];}
 segments.push([Math.min(pos[a],pos[b]),Math.max(pos[a],pos[b])+1]);let answer=0;const rows=segments.map(([l,r])=>{const nodes=parent.map((_,v)=>v).filter(v=>l<=pos[v]&&pos[v]<r),sum=nodes.reduce((s,v)=>s+v+1,0);answer+=sum;return ['['+l+','+r+')',nodes.join(', '),sum];});frames.push(F('最後同鏈，合併路徑',['陣列區間','節點','小計'],rows,'兩端進到同一條重鏈後直接取這一段，路徑上每個節點（包含 LCA）都剛好只算一次。'));return {frames,answer,predict:'每個節點權重為編號+1，整條路徑和是多少？',summary:segments.length+' 段區間，路徑和 '+answer,segments,pos};
}};
function parseEdges(raw,n,weighted){const text=String(raw).trim();if(!text)return [];const parts=text.split(/[,，]+/);if(parts.length>32)throw Error('最多32條邊。');return parts.map(s=>{const m=s.trim().match(weighted?/^(\d+)\s*>\s*(\d+)\s*:\s*(-?\d+)$/:/^(\d+)\s*-\s*(\d+)$/);if(!m)throw Error(weighted?'邊格式為 0>1:3，以逗號分隔。':'邊格式為 0-1，以逗號分隔。');const u=num(m[1],0,n-1),v=num(m[2],0,n-1);return weighted?[u,v,num(m[3],-100,100)]:[u,v];});}
function allPairs(n,edges){const d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));for(const [u,v,w] of edges)d[u][v]=Math.min(d[u][v],w);for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);return d;}
models.astar={title:'調整啟發值，追蹤展開順序',fields:[field('n','節點數（2–8）','4','number'),field('edges','有向加權邊','0>1:2,0>2:5,1>3:4,2>3:1'),field('h','各節點啟發值','5,4,1,0')],run(x){
 const n=num(x.n,2,8),edges=parseEdges(x.edges,n,true),h=ints(x.h,8);if(edges.some(e=>e[2]<0)||h.length!==n||h.some(v=>v<0))throw Error('A*使用非負邊，且每個節點需一個非負啟發值。');const graph=Array.from({length:n},()=>[]);for(const [u,v,w] of edges)graph[u].push([v,w]);const valid=h[n-1]===0&&edges.every(([u,v,w])=>h[u]<=w+h[v]),best=Array(n).fill(Infinity),heap=[[h[0],0,0]],frames=[];best[0]=0;let found=Infinity;
 while(heap.length){heap.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);const [f,g,u]=heap.shift();if(g!==best[u])continue;frames.push(F('展開節點 '+u,['節點','g','h','f=g+h'],[[u,g,h[u],f]],valid?'這組啟發值在每條邊上都滿足一致性。':'這組啟發值不滿足一致性，可以跟底下的精確答案對照看看差在哪裡。'));if(u===n-1){found=g;break;}for(const [v,w] of graph[u])if(g+w<best[v]){best[v]=g+w;heap.push([g+w+h[v],g+w,v]);}}
 const exact=allPairs(n,edges)[0][n-1],answer=Number.isFinite(exact)?exact:-1;return {frames:frames.length?frames:[F('沒有路徑',['結果'],[['不可達']],'從起點出發找不到任何可走的路徑。')],answer,predict:'0到最後節點的真正最短成本是多少？不可達填−1。',summary:'A*得到 '+(Number.isFinite(found)?found:'不可達')+'；精確對照 '+(Number.isFinite(exact)?exact:'不可達')+'；'+(valid?'一致性通過':'一致性未通過')};
}};
models.floyd={title:'逐輪開放中繼點',fields:[field('n','節點數（2–8）','4','number'),field('edges','有向加權邊','0>1:4,1>2:-2,0>2:9,2>3:3')],run(x){
 const n=num(x.n,2,8),edges=parseEdges(x.edges,n,true),d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity)),frames=[];for(const [u,v,w] of edges)d[u][v]=Math.min(d[u][v],w);
 const frame=(title,note)=>F(title,['起點',...Array.from({length:n},(_,i)=>'到'+i)],d.map((r,i)=>[i,...r.map(v=>Number.isFinite(v)?v:'∞')]),note);frames.push(frame('只允許直接邊','對角線自己到自己是 0，目前走不到的則標記為 ∞。'));
 for(let k=0;k<n;k++){let changes=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(d[i][k]+d[k][j]<d[i][j]){d[i][j]=d[i][k]+d[k][j];changes++;}frames.push(frame('開放中繼點 '+k,'開放這個中繼點後，本輪有 '+changes+' 格最短距離被刷新。'));}
 const negative=d.some((row,i)=>row[i]<0),answer=negative?1:0;return {frames,answer,predict:'完成後是否存在負環？有填1，沒有填0。',summary:negative?'對角線出現負值，存在負環。':'0到'+(n-1)+'的距離：'+(Number.isFinite(d[0][n-1])?d[0][n-1]:'不可達'),distances:d};
}};
models.flow={title:'增廣路徑與最小割',fields:[field('n','節點數（2–8）','4','number'),field('edges','有向容量邊','0>1:3,0>2:2,1>2:1,1>3:2,2>3:3')],run(x){
 const n=num(x.n,2,8),edges=parseEdges(x.edges,n,true);if(edges.some(e=>e[2]<0))throw Error('容量必須非負。');const r=Array.from({length:n},()=>Array(n).fill(0)),frames=[];for(const [u,v,c] of edges)r[u][v]+=c;let total=0,reachable=[];
 while(true){const p=Array(n).fill(-1),q=[0];p[0]=0;for(let at=0;at<q.length&&p[n-1]<0;at++){const u=q[at];for(let v=0;v<n;v++)if(p[v]<0&&r[u][v]>0){p[v]=u;q.push(v);}}
 if(p[n-1]<0){reachable=q;break;}let v=n-1,amount=Infinity,path=[v];while(v){amount=Math.min(amount,r[p[v]][v]);v=p[v];path.push(v);}v=n-1;while(v){const u=p[v];r[u][v]-=amount;r[v][u]+=amount;v=u;}total+=amount;frames.push(F('沿 '+path.reverse().join(' → ')+' 增廣',['本次瓶頸','累計流量'],[[amount,total]],'扣掉正向剩餘容量、同時補上反向剩餘容量，這樣後面還有機會反悔重配流量。'));}
 const set=new Set(reachable),cutEdges=edges.filter(([u,v])=>set.has(u)&&!set.has(v)),cut=cutEdges.reduce((s,e)=>s+e[2],0);frames.push(F('找不到增廣路',['割邊','容量'],cutEdges.length?cutEdges.map(([u,v,c])=>[u+' → '+v,c]):[['無',0]],'殘餘網路中起點還能到達 {'+reachable.join(', ')+'}；跨出這個集合的割容量 '+cut+' 剛好等於最大流量 '+total+'。'));return {frames,answer:total,predict:'0到最後節點的最大流量是多少？',summary:'最大流 '+total+' = 最小割 '+cut,cut};
}};

function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function drawGraph(host,data,modelId,active){
 host.replaceChildren();let n,edges;try{if(data.parent){const t=treeData(data.parent);n=t.n;edges=t.parent.slice(1).map((p,i)=>[p,i+1]);}else if(data.n&&data.edges){n=+data.n;edges=parseEdges(data.edges,n,modelId!=='cover');}else return;}catch{return;}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 260');svg.setAttribute('role','img');svg.setAttribute('aria-label',data.parent?'可編輯父節點陣列對應的樹':'輸入邊對應的圖');
 const title=document.createElementNS(ns,'title');title.textContent='節點編號與'+(data.parent?'父子關係':'邊的方向、權重');svg.append(title);
 const markerId='curriculum-arrow-'+host.id,defs=document.createElementNS(ns,'defs'),marker=document.createElementNS(ns,'marker');marker.setAttribute('id',markerId);marker.setAttribute('viewBox','0 0 10 10');marker.setAttribute('refX','9');marker.setAttribute('refY','5');marker.setAttribute('markerWidth','5');marker.setAttribute('markerHeight','5');marker.setAttribute('orient','auto-start-reverse');const arrow=document.createElementNS(ns,'path');arrow.setAttribute('d','M 0 0 L 10 5 L 0 10 z');arrow.setAttribute('fill','var(--muted)');marker.append(arrow);defs.append(marker);svg.append(defs);
 const points=Array.from({length:n},(_,i)=>{const t=-Math.PI/2+2*Math.PI*i/n;return [180+145*Math.cos(t),130+100*Math.sin(t)];});
 for(const [u,v,w] of edges){if(u===v)continue;const [x1,y1]=points[u],[x2,y2]=points[v],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),line=document.createElementNS(ns,'line');line.setAttribute('x1',x1+dx*16/len);line.setAttribute('y1',y1+dy*16/len);line.setAttribute('x2',x2-dx*20/len);line.setAttribute('y2',y2-dy*20/len);line.setAttribute('stroke','var(--muted)');line.setAttribute('stroke-width','1.7');if(w!==undefined)line.setAttribute('marker-end','url(#'+markerId+')');svg.append(line);if(w!==undefined){const text=document.createElementNS(ns,'text');text.setAttribute('x',(x1+x2)/2-dy*15/len);text.setAttribute('y',(y1+y2)/2+dx*15/len-3);text.setAttribute('fill','var(--ink)');text.setAttribute('font-size','18');text.setAttribute('paint-order','stroke');text.setAttribute('stroke','var(--surface)');text.setAttribute('stroke-width','4');text.textContent=String(w);svg.append(text);}}
 points.forEach(([x,y],i)=>{const circle=document.createElementNS(ns,'circle');circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r','16');circle.setAttribute('fill',i===active?'var(--accent)':'var(--tint)');circle.setAttribute('stroke','var(--accent)');svg.append(circle);const text=document.createElementNS(ns,'text');text.setAttribute('x',x);text.setAttribute('y',y+5);text.setAttribute('text-anchor','middle');text.setAttribute('font-size','18');text.setAttribute('fill',i===active?'white':'var(--ink)');text.textContent=i;svg.append(text);});host.append(svg);
}
function mount(){if(typeof document==='undefined')return;document.querySelectorAll('[data-curriculum-lab]').forEach((root,index)=>{
 if(root.dataset.mounted)return;const key=root.dataset.curriculumLab,model=models[key];if(!model)return;root.dataset.mounted='true';const prefix='curriculum-'+key+'-'+index;
 const title=element('h4',model.title),form=element('form',undefined,'curriculum-inputs'),controls={},apply=element('button','套用輸入'),error=element('p',undefined,'curriculum-error');apply.type='submit';error.setAttribute('role','status');error.hidden=true;
 for(const f of model.fields){const label=element('label',f.label),input=element(f.kind==='select'?'select':'input');input.id=prefix+'-'+f.name;input.name=f.name;label.htmlFor=input.id;if(f.kind==='select'){for(const [value,text] of f.options){const option=element('option',text);option.value=value;input.append(option);}}else{input.type=f.kind;input.autocomplete='off';input.spellcheck=false;if(f.kind==='number')input.step='1';}input.value=f.value;label.append(input);form.append(label);controls[f.name]=input;}
 form.append(apply);const predictForm=element('form',undefined,'curriculum-prediction'),predictLabel=element('label'),predict=element('input'),check=element('button','檢查預測'),feedback=element('p');predict.type='number';predict.step='any';predict.id=prefix+'-prediction';predictLabel.htmlFor=predict.id;check.type='submit';predictForm.append(predictLabel,predict,check);feedback.setAttribute('role','status');
 const nav=element('div',undefined,'curriculum-controls'),prev=element('button','上一步'),next=element('button','下一步'),reset=element('button','回到開始'),slider=element('input'),progress=element('span');for(const b of [prev,next,reset])b.type='button';slider.type='range';slider.min='0';slider.step='1';slider.setAttribute('aria-label',model.title+' 步驟');nav.append(prev,next,reset,progress,slider);
 const graph=element('div',undefined,'curriculum-graph');graph.id=prefix+'-graph';const stage=element('div',undefined,'curriculum-stage'),heading=element('h5'),tableWrap=element('div',undefined,'curriculum-table-wrap'),note=element('p'),summary=element('p',undefined,'curriculum-summary');note.setAttribute('aria-live','polite');stage.append(heading,graph,tableWrap,note);root.append(title,form,error,predictForm,feedback,nav,stage,summary);let result,at=0,data={};
 function render(){const frame=result.frames[at];heading.textContent=frame.title;note.textContent=frame.note;prev.disabled=at===0;next.disabled=at===result.frames.length-1;reset.disabled=at===0;progress.textContent=(at+1)+' / '+result.frames.length;slider.max=String(result.frames.length-1);slider.value=String(at);slider.setAttribute('aria-valuetext',frame.title);summary.textContent=at===result.frames.length-1?result.summary:'';summary.hidden=at!==result.frames.length-1;
 const table=element('table'),caption=element('caption',frame.title);table.append(caption);const head=element('thead'),tr=element('tr');for(const col of frame.columns){const th=element('th',col);th.scope='col';tr.append(th);}head.append(tr);table.append(head);const body=element('tbody');for(const row of frame.rows){const tr=element('tr');for(const value of row)tr.append(element('td',String(value)));body.append(tr);}table.append(body);tableWrap.replaceChildren(table);
 const match=frame.title.match(/展開節點 (\d+)/);drawGraph(graph,data,key,match?+match[1]:-1);graph.hidden=!graph.childElementCount;
 }
 function invalidate(){result=null;predict.value='';predictForm.hidden=true;check.disabled=true;predict.disabled=true;nav.hidden=true;stage.hidden=true;summary.hidden=true;feedback.textContent='套用輸入後開始預測。';}
 function run(){try{const candidate=Object.fromEntries(Object.entries(controls).map(([name,input])=>[name,input.value]));const generated=model.run(candidate);result=generated;data=candidate;at=0;error.hidden=true;predictForm.hidden=false;check.disabled=false;predict.disabled=false;nav.hidden=false;stage.hidden=false;predictLabel.textContent=result.predict;predict.value='';feedback.textContent='';render();}catch(e){invalidate();error.textContent=e.message;error.hidden=false;}}
 form.addEventListener('input',()=>{invalidate();error.hidden=true;});form.addEventListener('change',()=>{invalidate();error.hidden=true;});
 form.addEventListener('submit',event=>{event.preventDefault();run();});predictForm.addEventListener('submit',event=>{event.preventDefault();if(!result)return;const value=predict.value.trim();if(value===''||!Number.isFinite(Number(value))){feedback.textContent='先填入你的預測。';return;}feedback.textContent=Number(value)===result.answer?'答對了！可以往下翻步驟，對照每次狀態變化是怎麼推出這個答案的。':'再想一次：'+result.frames[0].note;});
 prev.addEventListener('click',()=>{if(at>0){at--;render();}});next.addEventListener('click',()=>{if(at<result.frames.length-1){at++;render();}});reset.addEventListener('click',()=>{at=0;render();});slider.addEventListener('input',()=>{at=Number(slider.value);render();});run();
 });}
return {models,mount};
});
