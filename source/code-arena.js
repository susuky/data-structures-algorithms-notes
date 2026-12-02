/* Offline implementation practice. Browser submissions execute in a disposable Worker. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CodeArena=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const storageKey='dsa-code-arena-v1', challenges=[];
let liveState=null,liveOpen=null,pendingChallenge=null;
const evaluationTools=typeof require==='function'?require('./arena-evaluation.js'):globalThis.ArenaEvaluation;
const pythonTools=typeof require==='function'?require('./arena-python.js'):globalThis.ArenaPython;
const projectTools=typeof require==='function'?require('./arena-projects.js'):globalThis.ArenaProjects;
function open(id){if(!challenges.some(c=>c.id===id))return false;pendingChallenge=id;return liveOpen?liveOpen(id):true;}
function evaluationCases(c){return evaluationTools?evaluationTools.cases(c):c.tests;}
function performanceCases(c,n){return evaluationTools?evaluationTools.performanceCases(c,n):[];}
function shortFormat(x){const text=format(x);return text.length>1200?text.slice(0,1200)+'…':text;}
const t=(args,expected,label)=>({args,expected,label});
function add(item){item.id='code-'+item.id;item.chapter='chapter-'+String(item.chapter).padStart(2,'0');item.tests.forEach(test=>{test.tolerance=item.id==='code-stable-softmax'?1e-9:0;});item.examples=item.tests.slice(0,2);challenges.push(item);}
add({id:'lower-bound',title:'找出第一個合格位置',chapter:9,lesson:'c09-invariant',skill:'二分與單調性',level:'基礎',minutes:15,
 prompt:'實作 solve(nums, target)，回傳第一個 nums[i] >= target 的索引；全部較小時回傳陣列長度。nums 已升序排列，允許重複與空陣列。',
 constraints:'0 ≤ n ≤ 100,000。目標 O(log n) 時間、O(1) 空間。回傳零起算索引。',
 starter:'function solve(nums, target) {\n  // 維持半開區間 [lo, hi)\n  return 0;\n}',
 hints:['區間外的不變量：lo 左邊都太小，hi 右邊（含 hi）都夠大。','nums[mid] < target 時 lo = mid + 1；其餘情況 hi = mid。'],
 solution:'function solve(nums, target) {\n  let lo = 0, hi = nums.length;\n  while (lo < hi) {\n    const mid = lo + Math.floor((hi - lo) / 2);\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid;\n  }\n  return lo;\n}',
 python:'def solve(nums, target):\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n',
 pythonStarter:'def solve(nums, target):\n    # 回傳第一個不小於 target 的索引\n    return 0\n',
 explanation:'每輪排除不可能的半邊；相等時保留 mid，繼續尋找最左位置。hi 從 n 開始，答案自然可以是 n。',
 tests:[t([[1,3,3,7],3],1,'重複值的左界'),t([[],5],0,'空輸入'),t([[1,2,3],4],3,'答案在尾端之外'),t([[3,3,3],3],0,'全部相等'),t([[-5,-2,0],-3],1,'負數'),t([[4],4],0,'單一命中'),t([[4],5],1,'單一未命中'),t([Array.from({length:1000},(_,i)=>i*2),999],500,'較長序列')]});
add({id:'unique-window',title:'不重複的最長片段',chapter:3,lesson:'c03-unique-window',skill:'雜湊與歷史狀態',level:'基礎',minutes:20,
 prompt:'實作 solve(text)，回傳不含重複字元的最長連續片段長度。每個 Unicode code point 算一個字元，長度與索引都以字元計算。',
 constraints:'0 ≤ 字元數 ≤ 100,000。目標 O(n) 時間；以字元數計算長度。',
 starter:'function solve(text) {\n  const chars = Array.from(text);\n  return 0;\n}',
 hints:['保存每個字元上次出現的索引。','遇到重複字元，left = Math.max(left, lastIndex + 1)，避免左界倒退。'],
 solution:'function solve(text) {\n  const chars = Array.from(text), last = new Map();\n  let left = 0, best = 0;\n  chars.forEach((ch, right) => {\n    if (last.has(ch)) left = Math.max(left, last.get(ch) + 1);\n    last.set(ch, right);\n    best = Math.max(best, right - left + 1);\n  });\n  return best;\n}',
 python:'def solve(text):\n    last = {}\n    left = best = 0\n    for right, ch in enumerate(text):\n        if ch in last:\n            left = max(left, last[ch] + 1)\n        last[ch] = right\n        best = max(best, right - left + 1)\n    return best\n',
 pythonStarter:'def solve(text):\n    return 0\n',
 explanation:'left 只往右移。上次出現的位置若已在視窗外，不能把 left 拉回去。Unicode 以 code point 遍歷，才能使中文與 emoji 的長度一致。',
 tests:[t(['abcabcbb'],3,'重複片段'),t(['abba'],2,'左界不可倒退'),t([''],0,'空字串'),t(['aaaa'],1,'全部相同'),t(['pwwkew'],3,'片段必須連續'),t(['你好世你好'],3,'中文字元'),t(['😀a😀b'],3,'Unicode code point'),t(['abcdef'],6,'全部不同')]});
add({id:'prefix-count',title:'把所有達標區間算進來',chapter:3,lesson:'c03-prefix-hash',skill:'雜湊與歷史狀態',level:'基礎',minutes:20,
 prompt:'實作 solve(nums, target)，回傳總和等於 target 的非空連續子陣列數量。nums 可包含負數與 0。',
 constraints:'0 ≤ n ≤ 100,000；所有整數與答案的絕對值不超過 2^53−1。目標 O(n) 平均時間。',
 starter:'function solve(nums, target) {\n  // prefix 與歷史出現次數\n  return 0;\n}',
 hints:['目前前綴為 s，需要找幾個舊前綴等於 s - target。','初始 freq[0] = 1。先查詢，再把目前前綴加入字典。'],
 solution:'function solve(nums, target) {\n  const freq = new Map([[0, 1]]);\n  let prefix = 0, count = 0;\n  for (const value of nums) {\n    prefix += value;\n    count += freq.get(prefix - target) || 0;\n    freq.set(prefix, (freq.get(prefix) || 0) + 1);\n  }\n  return count;\n}',
 python:'def solve(nums, target):\n    freq = {0: 1}\n    prefix = count = 0\n    for value in nums:\n        prefix += value\n        count += freq.get(prefix - target, 0)\n        freq[prefix] = freq.get(prefix, 0) + 1\n    return count\n',
 pythonStarter:'def solve(nums, target):\n    return 0\n',
 explanation:'相同前綴可以出現多次，每個位置都代表不同區間起點，所以字典存次數而非布林值。',
 tests:[t([[1,1,1],2],2,'相同值不同起點'),t([[1,-1,0],0],3,'負數與零'),t([[],0],0,'不計空區間'),t([[0,0,0],0],6,'所有前綴相同'),t([[-2,-1,-2],-3],2,'負目標'),t([[3],3],1,'從索引零開始'),t([[1,2,3],7],0,'無解'),t([[2,-2,2,-2],0],4,'交替前綴')]});
add({id:'brackets',title:'找出不合法的括號',chapter:5,lesson:'c05-brackets',skill:'堆疊與佇列',level:'基礎',minutes:15,
 prompt:'實作 solve(text)，判斷只包含 ()[]{} 的字串是否正確配對，回傳布林值。空字串視為合法。',
 constraints:'0 ≤ n ≤ 100,000。目標 O(n) 時間、O(n) 最壞空間。',
 starter:'function solve(text) {\n  const stack = [];\n  return false;\n}',
 hints:['右括號必須對應最近尚未配對的左括號。','處理完所有字元後，堆疊也必須為空。'],
 solution:'function solve(text) {\n  const stack = [], match = {")":"(", "]":"[", "}":"{"};\n  for (const ch of text) {\n    if ("([{".includes(ch)) stack.push(ch);\n    else if (stack.pop() !== match[ch]) return false;\n  }\n  return stack.length === 0;\n}',
 python:'def solve(text):\n    stack = []\n    match = {")": "(", "]": "[", "}": "{"}\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)\n        elif not stack or stack.pop() != match[ch]:\n            return False\n    return not stack\n',
 pythonStarter:'def solve(text):\n    return False\n',
 explanation:'每次讀到右括號就結束最近的一層；只比較數量會漏掉交錯的 ([)]。',
 tests:[t(['([]{})'],true,'巢狀配對'),t(['([)]'],false,'交錯配對'),t([''],true,'空字串'),t(['('],false,'未結束'),t([')'],false,'沒有開頭'),t(['()[]{}'],true,'連續群組'),t(['{[()]}'],true,'多層'),t(['((())'],false,'剩餘開括號')]});
add({id:'bfs-distance',title:'配送路線最少幾站',chapter:6,lesson:'c06-graph-bfs',skill:'圖走訪與相依',level:'進階',minutes:25,
 prompt:'實作 solve(n, edges, start)，在 n 個節點（0 到 n-1）的無向、無權圖中，回傳 start 到各節點的最少邊數陣列。無法抵達填 -1。',
 constraints:'1 ≤ n ≤ 10,000。edges 是 [u,v] 陣列，可有重複邊與自環。目標 O(V+E)；使用不搬移整列元素的佇列。',
 starter:'function solve(n, edges, start) {\n  const distance = Array(n).fill(-1);\n  return distance;\n}',
 hints:['建好兩個方向的鄰接表。第一次入列時設定距離。','用 head 索引向前讀 queue，不需要把整個陣列向左搬。'],
 solution:'function solve(n, edges, start) {\n  const graph = Array.from({length:n}, () => []);\n  for (const [u,v] of edges) { graph[u].push(v); graph[v].push(u); }\n  const distance = Array(n).fill(-1), queue = [start];\n  distance[start] = 0;\n  for (let head=0; head<queue.length; head++) {\n    const u = queue[head];\n    for (const v of graph[u]) if (distance[v] === -1) {\n      distance[v] = distance[u] + 1; queue.push(v);\n    }\n  }\n  return distance;\n}',
 python:'from collections import deque\n\ndef solve(n, edges, start):\n    graph = [[] for _ in range(n)]\n    for u, v in edges:\n        graph[u].append(v)\n        graph[v].append(u)\n    distance = [-1] * n\n    distance[start] = 0\n    queue = deque([start])\n    while queue:\n        u = queue.popleft()\n        for v in graph[u]:\n            if distance[v] == -1:\n                distance[v] = distance[u] + 1\n                queue.append(v)\n    return distance\n',
 pythonStarter:'def solve(n, edges, start):\n    return [-1] * n\n',
 explanation:'FIFO 讓距離逐層增加。入列時標記，重複邊與環就不會讓節點重複工作。',
 tests:[t([4,[[0,1],[0,2],[2,3]],0],[0,1,1,2],'分支路線'),t([3,[[0,1]],0],[0,1,-1],'無法抵達'),t([1,[],0],[0],'只有起點'),t([3,[[0,1],[1,2],[2,0]],2],[1,1,0],'環'),t([3,[[0,1],[0,1],[1,1]],0],[0,1,-1],'重邊與自環'),t([4,[[0,1],[1,2],[2,3]],3],[3,2,1,0],'反向走訪'),t([4,[],2],[-1,-1,0,-1],'孤立起點'),t([5,[[0,1],[0,2],[1,3],[2,3],[3,4]],0],[0,1,1,2,3],'同一節點多條來路')]});
add({id:'coin-change',title:'最少硬幣與不可達狀態',chapter:11,lesson:'c11-tabulation',skill:'動態規劃',level:'進階',minutes:25,
 prompt:'實作 solve(coins, amount)，每種正整數面額可用不限次，回傳湊出 amount 的最少枚數。無解回傳 -1；amount 為 0 時回傳 0。',
 constraints:'0 ≤ amount ≤ 10,000；0 ≤ 面額數 ≤ 30。可有重複面額。目標 O(amount × 面額數)。',
 starter:'function solve(coins, amount) {\n  return -1;\n}',
 hints:['dp[s] 表示湊出金額 s 最少幾枚，初始化 dp[0]=0。','不可達可用 Infinity。每種硬幣嘗試 dp[s-coin]+1。'],
 solution:'function solve(coins, amount) {\n  const dp = Array(amount + 1).fill(Infinity); dp[0] = 0;\n  for (let s=1; s<=amount; s++) {\n    for (const coin of coins) if (coin<=s) dp[s] = Math.min(dp[s], dp[s-coin]+1);\n  }\n  return Number.isFinite(dp[amount]) ? dp[amount] : -1;\n}',
 python:'def solve(coins, amount):\n    dp = [float("inf")] * (amount + 1)\n    dp[0] = 0\n    for s in range(1, amount + 1):\n        for coin in coins:\n            if coin <= s:\n                dp[s] = min(dp[s], dp[s-coin] + 1)\n    return dp[amount] if dp[amount] != float("inf") else -1\n',
 pythonStarter:'def solve(coins, amount):\n    return -1\n',
 explanation:'比較所有可能的最後一枚，而不是先選最大面額。不可達狀態要一路傳遞，不能用 0 代替。',
 tests:[t([[1,3,4],6],2,'貪婪的反例'),t([[2],3],-1,'無解'),t([[2,4],0],0,'零金額'),t([[],7],-1,'沒有面額'),t([[5],10],2,'可重複使用'),t([[1,1,3],4],2,'重複面額'),t([[7,2,3],12],3,'多種組合'),t([[4,6],7],-1,'不可達金額')]});
add({id:'top-frequency',title:'熱門項目的固定平手規則',chapter:7,lesson:'c07-topk',skill:'候選與優先序',level:'進階',minutes:20,
 prompt:'實作 solve(nums, k)，回傳出現次數最多的 k 個不同整數。次數由高到低；次數相同時數值由小到大。k 超過不同值數量時全部回傳。',
 constraints:'0 ≤ n ≤ 100,000，0 ≤ k ≤ 100,000。先做計數，再處理不同鍵。可用排序 O(n + u log u)。',
 starter:'function solve(nums, k) {\n  return [];\n}',
 hints:['字典的鍵是數值，值是次數。','排序比較器先比較次數差，再比較鍵值差。不要使用字串排序。'],
 solution:'function solve(nums, k) {\n  const counts = new Map();\n  for (const x of nums) counts.set(x, (counts.get(x)||0)+1);\n  return [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||a-b).slice(0,k);\n}',
 python:'from collections import Counter\n\ndef solve(nums, k):\n    counts = Counter(nums)\n    return sorted(counts, key=lambda x: (-counts[x], x))[:k]\n',
 pythonStarter:'def solve(nums, k):\n    return []\n',
 explanation:'固定平手規則讓輸出可重現。若 u 很大且 k 很小，可再改成大小 k 的堆積。',
 tests:[t([[1,1,1,2,2,3],2],[1,2],'依次數'),t([[3,2,1],2],[1,2],'同頻率'),t([[],3],[],'空輸入'),t([[1,2],0],[],'不取項目'),t([[-1,-1,2,2],2],[-1,2],'負數平手'),t([[10,2,10,2],9],[2,10],'數值排序'),t([[4,4,4],3],[4],'不同值不足'),t([[2,3,3,4,4,1],3],[3,4,1],'跨頻率平手')]});
add({id:'merge-intervals',title:'合併維護時段',chapter:13,lesson:'c13-intervals',skill:'區間與視窗',level:'基礎',minutes:20,
 prompt:'實作 solve(intervals)，合併所有重疊或相接的區間，依起點由小到大回傳。每段為 [start,end]，start ≤ end；相接的 [1,3] 與 [3,5] 要合成 [1,5]。',
 constraints:'0 ≤ n ≤ 100,000。目標 O(n log n) 時間。不要依賴輸入原本的順序。',
 starter:'function solve(intervals) {\n  return [];\n}',
 hints:['先按起點排序。','新起點不超過上一段終點，就擴張終點為兩者最大值。'],
 solution:'function solve(intervals) {\n  const ordered = intervals.map(x=>x.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]), result=[];\n  for (const [start,end] of ordered) {\n    const last=result[result.length-1];\n    if (last && start<=last[1]) last[1]=Math.max(last[1],end);\n    else result.push([start,end]);\n  }\n  return result;\n}',
 python:'def solve(intervals):\n    result = []\n    for start, end in sorted(intervals):\n        if result and start <= result[-1][1]:\n            result[-1][1] = max(result[-1][1], end)\n        else:\n            result.append([start, end])\n    return result\n',
 pythonStarter:'def solve(intervals):\n    return []\n',
 explanation:'起點已排序時，只需要與答案尾端比較。被包含的區間不應把終點縮小。',
 tests:[t([[[1,3],[2,6],[8,10]]],[[1,6],[8,10]],'重疊'),t([[[1,3],[3,5]]],[[1,5]],'相接'),t([[]],[],'空輸入'),t([[[2,3],[1,10],[4,5]]],[[1,10]],'完全包含'),t([[[5,7],[1,2]]],[[1,2],[5,7]],'輸入未排序'),t([[[-3,0],[-1,2]]],[[-3,2]],'負端點'),t([[[1,1],[1,2]]],[[1,2]],'零長度'),t([[[1,2],[1,2]]],[[1,2]],'重複區間')]});
add({id:'window-max',title:'即時視窗最大值',chapter:5,lesson:'c05-monotonic-deque',skill:'堆疊與佇列',level:'進階',minutes:30,
 prompt:'實作 solve(nums, k)，回傳每個連續長度 k 視窗的最大值。若 nums 為空或 k 大於 n，回傳空陣列。',
 constraints:'0 ≤ n ≤ 100,000，1 ≤ k ≤ 100,000。目標 O(n) 時間。deque 保存索引。',
 starter:'function solve(nums, k) {\n  return [];\n}',
 hints:['索引過期由頭部清理；數值被新元素支配由尾部清理。','只要 i >= k-1，就能輸出 deque 頭部對應的值。'],
 solution:'function solve(nums, k) {\n  const deque=[], result=[]; let head=0;\n  for(let i=0;i<nums.length;i++){\n    while(head<deque.length && deque[head]<=i-k) head++;\n    while(deque.length>head && nums[deque[deque.length-1]]<=nums[i]) deque.pop();\n    deque.push(i);\n    if(i>=k-1) result.push(nums[deque[head]]);\n  }\n  return result;\n}',
 python:'from collections import deque\n\ndef solve(nums, k):\n    q = deque()\n    result = []\n    for i, x in enumerate(nums):\n        while q and q[0] <= i-k:\n            q.popleft()\n        while q and nums[q[-1]] <= x:\n            q.pop()\n        q.append(i)\n        if i >= k-1:\n            result.append(nums[q[0]])\n    return result\n',
 pythonStarter:'def solve(nums, k):\n    return []\n',
 explanation:'每個索引最多入列與出列各一次，所以巢狀 while 的總工作量仍為 O(n)。',
 tests:[t([[1,3,-1,-3,5,3,6,7],3],[3,3,5,5,6,7],'一般滑動'),t([[9,8,7,6],2],[9,8,7],'最大值到期'),t([[],1],[],'空輸入'),t([[2,2,2],2],[2,2],'相同值'),t([[-5,-1,-3],2],[-1,-1],'負數'),t([[1,2,3],1],[1,2,3],'長度一'),t([[1,2],3],[],'視窗大於資料'),t([[1,2,3],3],[3],'完整視窗')]});
add({id:'union-find',title:'連線後能否互通',chapter:13,lesson:'c13-union-find',skill:'進階資料結構',level:'進階',minutes:25,
 prompt:'實作 solve(n, operations)。操作 ["union",a,b] 連接兩組；["same",a,b] 查詢是否同組。回傳每次 same 的布林值陣列。',
 constraints:'0 ≤ 節點編號 < n；1 ≤ n ≤ 100,000。用路徑壓縮與按大小合併。',
 starter:'function solve(n, operations) {\n  return [];\n}',
 hints:['每個節點的 parent 初始指向自己。','union 合併的是兩個根，same 比較 find(a) 與 find(b)。'],
 solution:'function solve(n, operations) {\n  const parent=Array.from({length:n},(_,i)=>i), size=Array(n).fill(1), result=[];\n  function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;}\n  for(const [op,a,b] of operations){\n    let ra=find(a), rb=find(b);\n    if(op==="same") result.push(ra===rb);\n    else if(ra!==rb){if(size[ra]<size[rb]) [ra,rb]=[rb,ra];parent[rb]=ra;size[ra]+=size[rb];}\n  }\n  return result;\n}',
 python:'def solve(n, operations):\n    parent = list(range(n))\n    size = [1] * n\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    result = []\n    for op, a, b in operations:\n        ra, rb = find(a), find(b)\n        if op == "same":\n            result.append(ra == rb)\n        elif ra != rb:\n            if size[ra] < size[rb]:\n                ra, rb = rb, ra\n            parent[rb] = ra\n            size[ra] += size[rb]\n    return result\n',
 pythonStarter:'def solve(n, operations):\n    return []\n',
 explanation:'連通關係具有遞移性。union 連接代表節點，find 壓縮路徑使後續查詢更短。',
 tests:[t([3,[['union',0,1],['same',0,1],['same',0,2]]],[true,false],'基本連通'),t([4,[['union',0,1],['union',1,2],['same',0,2]]],[true],'遞移連通'),t([1,[['same',0,0]]],[true],'自己與自己'),t([3,[]],[],'沒有查詢'),t([2,[['union',0,1],['union',0,1],['same',1,0]]],[true],'重複連接'),t([4,[['union',0,1],['union',2,3],['same',1,3],['union',1,2],['same',0,3]]],[false,true],'合併兩群'),t([2,[['same',0,1]]],[false],'尚未連接'),t([3,[['union',2,2],['same',1,2]]],[false],'自我連接')]});
add({id:'lru-cache',title:'專題：實作 LRU 快取',chapter:21,lesson:'c21-design',skill:'狀態系統設計',level:'專題',minutes:40,
 prompt:'實作 solve(capacity, operations)。["put",key,value] 寫入或更新並設為最近使用；["get",key] 回傳值並更新最近使用，未命中回傳 -1。只回傳所有 get 的結果。',
 constraints:'0 ≤ capacity ≤ 10,000；鍵和值是整數。目標 get/put 平均 O(1)。使用可維持最近使用順序的資料結構。',
 starter:'function solve(capacity, operations) {\n  const cache = new Map();\n  return [];\n}',
 hints:['命中或更新時，先刪掉舊鍵再放回尾端。','容量超過上限就淘汰最早的鍵。capacity=0 時每次 put 都應被淘汰。'],
 solution:'function solve(capacity, operations) {\n  const cache=new Map(), result=[];\n  for(const [op,key,value] of operations){\n    if(op==="get"){\n      if(!cache.has(key)){result.push(-1);continue;}\n      const found=cache.get(key);cache.delete(key);cache.set(key,found);result.push(found);\n    }else{\n      cache.delete(key);cache.set(key,value);\n      if(cache.size>capacity) cache.delete(cache.keys().next().value);\n    }\n  }\n  return result;\n}',
 python:'from collections import OrderedDict\n\ndef solve(capacity, operations):\n    cache = OrderedDict()\n    result = []\n    for op, key, *rest in operations:\n        if op == "get":\n            if key not in cache:\n                result.append(-1)\n                continue\n            cache.move_to_end(key)\n            result.append(cache[key])\n        else:\n            cache[key] = rest[0]\n            cache.move_to_end(key)\n            if len(cache) > capacity:\n                cache.popitem(last=False)\n    return result\n',
 pythonStarter:'def solve(capacity, operations):\n    return []\n',
 explanation:'查詢與淘汰需要兩種能力：依鍵直接找到資料，以及維持最近使用次序。也可用雜湊表加雙向鏈結串列實作。',
 tests:[t([2,[['put',1,10],['put',2,20],['get',1],['put',3,30],['get',2],['get',3]]],[10,-1,30],'讀取改變淘汰次序'),t([0,[['put',1,10],['get',1]]],[-1],'零容量'),t([1,[['put',1,0],['get',1]]],[0],'值為零'),t([2,[['put',1,10],['put',2,20],['put',1,15],['put',3,30],['get',1],['get',2]]],[15,-1],'更新既有鍵'),t([2,[['get',9],['get',0]]],[-1,-1],'未命中'),t([1,[['put',1,1],['put',2,2],['get',1],['get',2]]],[-1,2],'容量一'),t([3,[]],[],'沒有操作'),t([2,[['put',-1,7],['put',0,8],['get',-1],['put',2,9],['get',0]]],[7,-1],'負鍵與零鍵')]});
add({id:'rate-limiter',title:'專題：精確滑動窗限流',chapter:24,lesson:'c24-simulation',skill:'狀態系統設計',level:'專題',minutes:35,
 prompt:'實作 solve(times, limit, window)。請求時間非遞減，每次只計算已接受的請求。時間 t 的有效區間為 (t-window,t]；區間內已接受數量小於 limit 才接受，回傳布林陣列。',
 constraints:'0 ≤ 請求數 ≤ 100,000；limit ≥ 0、window > 0。相同時間的請求依輸入順序判斷。目標 O(n)。',
 starter:'function solve(times, limit, window) {\n  return [];\n}',
 hints:['保存已接受請求的時間，拒絕的請求不要加入。','先移除 time <= t-window 的過期項目，再檢查剩餘數量。'],
 solution:'function solve(times, limit, window) {\n  const accepted=[], result=[];let head=0;\n  for(const time of times){\n    while(head<accepted.length && accepted[head]<=time-window) head++;\n    const allowed=accepted.length-head<limit;\n    result.push(allowed);if(allowed) accepted.push(time);\n  }\n  return result;\n}',
 python:'from collections import deque\n\ndef solve(times, limit, window):\n    accepted = deque()\n    result = []\n    for time in times:\n        while accepted and accepted[0] <= time-window:\n            accepted.popleft()\n        allowed = len(accepted) < limit\n        result.append(allowed)\n        if allowed:\n            accepted.append(time)\n    return result\n',
 pythonStarter:'def solve(times, limit, window):\n    return []\n',
 explanation:'端點定義決定何時釋放容量。拒絕不占用額度，否則流量越大反而可能延長封鎖。',
 tests:[t([[0,1,2,10],2,10],[true,true,false,true],'拒絕與到期'),t([[5,5,5],2,10],[true,true,false],'相同時間'),t([[],2,10],[],'沒有請求'),t([[0,10,20],1,10],[true,true,true],'恰好到期'),t([[0,9,10],1,10],[true,false,true],'拒絕不占額度'),t([[1,2,3],0,10],[false,false,false],'零額度'),t([[0,1,100],2,5],[true,true,true],'長時間空閒'),t([[0,0,4,5,5],2,5],[true,true,false,true,true],'同時過期多項')]});
add({id:'stable-softmax',title:'AI：數值穩定的 Softmax',chapter:25,lesson:'c25-softmax',skill:'AI 數值與排程',level:'進階',minutes:25,
 prompt:'實作 solve(scores)，回傳 softmax 機率陣列。scores 可有很大的正負值；空輸入回傳 []。評測接受每項絕對誤差不超過 1e-9。',
 constraints:'0 ≤ n ≤ 100,000；scores 是有限數字。目標 O(n) 時間。',
 starter:'function solve(scores) {\n  return [];\n}',
 hints:['找最大值 m，計算 exp(x-m)。','除以所有 exp(x-m) 的總和。至少最大值那項為 1，分母不會變成零。'],
 solution:'function solve(scores) {\n  if(!scores.length) return [];\n  let maximum=-Infinity;\n  for(const x of scores) maximum=Math.max(maximum,x);\n  const values=scores.map(x=>Math.exp(x-maximum));\n  const total=values.reduce((sum,x)=>sum+x,0);\n  return values.map(x=>x/total);\n}',
 python:'import math\n\ndef solve(scores):\n    if not scores:\n        return []\n    maximum = max(scores)\n    values = [math.exp(x-maximum) for x in scores]\n    total = sum(values)\n    return [x/total for x in values]\n',
 pythonStarter:'def solve(scores):\n    return []\n',
 explanation:'共同減去最大值後，相對差距不變。測試同時包含巨大值、全相等與大幅負值，確保結果有限且總和接近 1。',
 tests:[t([[0,0]],[0.5,0.5],'同分'),t([[1000,1001]],[0.2689414213699951,0.7310585786300049],'巨大正值'),t([[]],[],'空輸入'),t([[-1000,-999]],[0.2689414213699951,0.7310585786300049],'巨大負值'),t([[7]],[1],'單一項'),t([[10000,-10000]],[1,0],'極大差距'),t([[1,2,3]],[0.09003057317038046,0.24472847105479764,0.6652409557748218],'一般分布'),t([[5,5,5]],[1/3,1/3,1/3],'三項平手')]});
add({id:'nearest-k',title:'AI：向量檢索的精確基準',chapter:25,lesson:'c25-vector',skill:'AI 數值與排程',level:'進階',minutes:25,
 prompt:'實作 solve(points, query, k)，使用平方歐氏距離回傳最近 k 個點的索引。每個點與 query 維度相同；距離平手時較小索引在前。',
 constraints:'0 ≤ n ≤ 10,000；維度 1 到 64，0 ≤ k ≤ n。目標 O(nd+n log n)。距離無須開根號。',
 starter:'function solve(points, query, k) {\n  return [];\n}',
 hints:['逐維加總 (point[d]-query[d])²。','依 (距離, 原索引) 排序；回傳的是索引，不是向量本身。'],
 solution:'function solve(points, query, k) {\n  return points.map((point,index)=>({index,distance:point.reduce((sum,x,d)=>sum+(x-query[d])**2,0)}))\n    .sort((a,b)=>a.distance-b.distance||a.index-b.index).slice(0,k).map(x=>x.index);\n}',
 python:'def solve(points, query, k):\n    ranked = []\n    for index, point in enumerate(points):\n        distance = sum((x-y)**2 for x, y in zip(point, query))\n        ranked.append((distance, index))\n    return [index for _, index in sorted(ranked)[:k]]\n',
 pythonStarter:'def solve(points, query, k):\n    return []\n',
 explanation:'精確排序提供可驗證的答案。評估近似索引時，可以用這個結果計算 Recall@K，再比較延遲與記憶體。',
 tests:[t([[[1,1],[0,2],[2,0]],[0,0],2],[0,1],'距離與平手'),t([[[5],[1],[3]],[2],2],[1,2],'一維'),t([[],[0,0],0],[],'空索引'),t([[[1,2]],[1,2],0],[],'不取結果'),t([[[0,0],[0,0]],[0,0],2],[0,1],'重複向量'),t([[[-1,0],[2,0],[0,0]],[0,0],3],[2,0,1],'負座標'),t([[[1,0,0],[0,1,0],[0,0,1]],[0,0,1],1],[2],'三維'),t([[[0],[10],[20]],[19],2],[2,1],'查詢不在原點')]});
add({id:'token-scheduler',title:'AI：公平的 Token 排程',chapter:25,lesson:'c25-schedule',skill:'AI 數值與排程',level:'專題',minutes:35,
 prompt:'實作 solve(lengths, budget)，回傳每輪產生 token 的請求索引陣列。初始依索引排隊，長度 0 的請求略過；每輪從隊首取最多 budget 個「不同的活躍請求」，各產生一個 token，未完成者依序排回尾端。',
 constraints:'0 ≤ 請求數 ≤ 100；0 ≤ 每個長度 ≤ 100；budget ≥ 1。每輪的處理數在該輪開始時決定，避免同一請求在同一輪重複取 token。',
 starter:'function solve(lengths, budget) {\n  return [];\n}',
 hints:['每輪 take = min(budget, 本輪開始時的 queue.length)。','出隊後減少剩餘長度，只有還沒完成的請求才排回。'],
 solution:'function solve(lengths, budget) {\n  const remaining=lengths.slice(), queue=remaining.map((n,i)=>n>0?i:-1).filter(i=>i>=0), rounds=[];\n  while(queue.length){\n    const take=Math.min(budget,queue.length), batch=[];\n    for(let j=0;j<take;j++){\n      const id=queue.shift();batch.push(id);remaining[id]--;\n      if(remaining[id]>0) queue.push(id);\n    }\n    rounds.push(batch);\n  }\n  return rounds;\n}',
 python:'from collections import deque\n\ndef solve(lengths, budget):\n    remaining = list(lengths)\n    queue = deque(i for i, n in enumerate(remaining) if n > 0)\n    rounds = []\n    while queue:\n        take = min(budget, len(queue))\n        batch = []\n        for _ in range(take):\n            index = queue.popleft()\n            batch.append(index)\n            remaining[index] -= 1\n            if remaining[index] > 0:\n                queue.append(index)\n        rounds.append(batch)\n    return rounds\n',
 pythonStarter:'def solve(lengths, budget):\n    return []\n',
 explanation:'先固定本輪的人數，再回填佇列；這樣短請求會及早離開，長請求也有固定的服務機會。把 budget、總 token 與每輪等待拆開觀察。',
 tests:[t([[2,1,3],2],[[0,1],[2,0],[2],[2]],'不同長度'),t([[3],5],[[0],[0],[0]],'同輪不重複'),t([[],2],[],'沒有請求'),t([[0,0],1],[],'全都已完成'),t([[1,1,1],2],[[0,1],[2]],'尾端未滿批次'),t([[2,2],1],[[0],[1],[0],[1]],'輪流服務'),t([[0,2,0,1],3],[[1,3],[1]],'跳過零長度'),t([[2,1],9],[[0,1],[0]],'預算大於活躍數')]});
add({id:'diverse-ranking',title:'專題：有類別配額的推薦排序',chapter:8,lesson:'c08-choice',skill:'貪婪與反例',level:'專題',minutes:30,
 prompt:'實作 solve(items, k, perCategory)。每項為 {id,score,category}，依 score 降序、id 升序掃描；同類別最多選 perCategory 項，直到選滿 k 或沒有候選。回傳選中 id。',
 constraints:'id 為不同整數，score 是有限數字，category 是字串。k、perCategory ≥ 0。此題的規則是依序挑選，不加入其他重排條件。',
 starter:'function solve(items, k, perCategory) {\n  return [];\n}',
 hints:['先排序，再用字典保存各類別已選數。','k=0 或 perCategory=0 時，任何候選都不應進入結果。'],
 solution:'function solve(items, k, perCategory) {\n  const counts=new Map(), result=[];\n  for(const item of [...items].sort((a,b)=>b.score-a.score||a.id-b.id)){\n    if(result.length>=k) break;\n    const used=counts.get(item.category)||0;\n    if(used<perCategory){result.push(item.id);counts.set(item.category,used+1);}\n  }\n  return result;\n}',
 python:'def solve(items, k, perCategory):\n    counts = {}\n    result = []\n    for item in sorted(items, key=lambda x: (-x["score"], x["id"])):\n        if len(result) >= k:\n            break\n        category = item["category"]\n        if counts.get(category, 0) < perCategory:\n            result.append(item["id"])\n            counts[category] = counts.get(category, 0) + 1\n    return result\n',
 pythonStarter:'def solve(items, k, perCategory):\n    return []\n',
 explanation:'排序決定優先序，配額檢查決定可選性。先定義規則與端點，再用小案例測試：全同類、平手、零配額及不足 k 項。',
 tests:[t([[{id:1,score:9,category:'a'},{id:2,score:8,category:'a'},{id:3,score:7,category:'b'}],2,1],[1,3],'類別配額'),t([[{id:2,score:8,category:'b'},{id:1,score:8,category:'a'}],2,1],[1,2],'分數平手'),t([[],3,1],[],'空輸入'),t([[{id:1,score:2,category:'a'}],0,1],[],'k 為零'),t([[{id:1,score:2,category:'a'}],2,0],[],'配額為零'),t([[{id:1,score:5,category:'a'},{id:2,score:4,category:'a'},{id:3,score:3,category:'a'}],3,2],[1,2],'同類不足'),t([[{id:5,score:-1,category:'x'},{id:3,score:-2,category:'y'}],3,1],[5,3],'負分'),t([[{id:3,score:4,category:'__proto__'},{id:1,score:5,category:'constructor'}],2,1],[1,3],'任意類別名稱')]});

if(projectTools)projectTools.forEach(add);

function equal(actual, expected, tolerance=0) {
 if(typeof expected==='number') return typeof actual==='number' && Number.isFinite(actual) && Math.abs(actual-expected)<=tolerance;
 if(Array.isArray(expected)) return Array.isArray(actual)&&actual.length===expected.length&&expected.every((v,i)=>equal(actual[i],v,tolerance));
 if(expected && typeof expected==='object') return actual&&typeof actual==='object'&&!Array.isArray(actual)&&Object.keys(actual).length===Object.keys(expected).length&&Object.keys(expected).every(k=>Object.prototype.hasOwnProperty.call(actual,k)&&equal(actual[k],expected[k],tolerance));
 return actual===expected;
}
function workerSource(source) {
 return '"use strict";\n'+source+'\n;const __candidate = typeof solve === "function" ? solve : null;\n'+
 'const __equal='+equal.toString()+';\nconst __measure='+(evaluationTools?evaluationTools.measureCandidate.toString():'()=>({passed:false})')+';\n'+
 'self.onmessage=async function(event){if(!__candidate){self.postMessage({fatal:"請保留 solve 函式名稱。"});return;}const results=[];for(const test of event.data.tests){try{const actual=await __candidate(...test.args);results.push({passed:test.preview||__equal(actual,test.expected,test.tolerance||0),actual});}catch(error){results.push({passed:false,error:String(error&&error.message||error)});}}const performance=(event.data.performance||[]).map(test=>__measure(__candidate,test,__equal));self.postMessage({results,performance});};';
}
function loadState() {try{const data=JSON.parse(localStorage.getItem(storageKey)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}catch(_){return {};}}
function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
function snapshot(){return JSON.parse(JSON.stringify(liveState||loadState()));}
function saveState(state) {try{localStorage.setItem(storageKey,JSON.stringify(state));return true;}catch(_){return false;}}
function format(value) {if(value===undefined)return 'undefined';try{return JSON.stringify(value);}catch(_){return String(value);}}
function escape(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function mount(container) {
 if(!container||container.dataset.arenaMounted)return;
 container.dataset.arenaMounted='true';container.classList.add('code-arena');
 let state=loadState(), language=state.language==='py'?'py':'js', requested=pendingChallenge||new URLSearchParams(location.search).get('challenge');
 let current=challenges.find(c=>c.id===requested)||challenges.find(c=>c.id===state.selected)||challenges[0], worker=null,timer=null,serial=0,assisted=false,runTests=[],expectedProbes=[],previewMode=false;
 if(state.evaluationVersion!==2){for(const id of ['code-lower-bound','code-prefix-count','code-window-max'])if(state.passed)delete state.passed[id];state.evaluationVersion=2;}
 liveState=state;
 container.innerHTML='<div class="arena-top"><label>實作題目<select class="arena-select" aria-label="實作題目"></select></label><p class="arena-progress"></p></div><nav class="arena-jump" aria-label="實作區快速移動"><button type="button" data-jump="brief">題目</button><button type="button" data-jump="editor">程式</button><button type="button" data-jump="results">結果</button></nav><div class="arena-body"><section class="arena-brief" tabindex="-1"><div class="arena-level"></div><h3 class="arena-title"></h3><p class="arena-prompt"></p><p class="arena-constraints"></p><a class="arena-lesson">回到相關單元</a><div class="arena-examples"></div><details class="arena-hints"><summary>需要一點提示</summary><ol></ol><button type="button" class="arena-hint-next">再給我一個提示</button></details><details class="arena-solution"><summary>參考解法</summary><p class="arena-explanation"></p><label>語言<select class="arena-solution-language" aria-label="參考解法語言"><option value="js">JavaScript</option><option value="py">Python</option></select></label><pre><code></code></pre></details><details class="arena-further"><summary>延伸實作</summary><div class="arena-variants"></div><div class="arena-sources"></div></details></section><section class="arena-work"><div class="arena-editor-header"><label class="arena-language-label">程式語言<select class="arena-language" aria-label="程式語言"><option value="js">JavaScript</option><option value="py">Python</option></select></label><span class="arena-saved">草稿自動保存</span></div><label class="sr-only" for="arena-editor">程式碼</label><textarea id="arena-editor" class="arena-editor" aria-label="JavaScript 程式碼" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea><div class="arena-actions"><button class="arena-run" type="button">執行評測</button><button class="arena-stop" type="button" hidden>停止</button><button class="arena-reset" type="button">還原起始碼</button></div><p class="arena-shortcut">Ctrl／⌘ + Enter 執行。Tab 插入兩個空白。</p><details class="arena-options"><summary>自訂輸入與規模</summary><label>輸入參數（JSON 陣列）<textarea class="arena-custom-input" aria-label="自訂輸入參數" spellcheck="false"></textarea></label><button class="arena-try" type="button">試跑我的輸入</button><label class="arena-scale-label">規模 n<input class="arena-scale" type="number" min="64" max="100000" step="1" value="65536"></label><p class="arena-scale-help">元素讀取量會隨 n 一起顯示。二分搜尋、前綴和與單調佇列會檢查操作上限。</p></details><div class="arena-results" role="status" aria-live="polite" tabindex="-1"></div><button class="arena-next" type="button" hidden>下一個挑戰 →</button><details class="arena-python"><summary>下載 Python 練習與結果</summary><p>網頁可直接執行 Python。下載版使用相同案例與規模評量。</p><button class="arena-download" type="button">下載 Python 練習檔</button><code class="arena-command"></code><label class="arena-import-label">匯入 Python 評測結果<input class="arena-import" type="file" accept=".json,application/json"></label></details></section></div>';
 const $=s=>container.querySelector(s),select=$('.arena-select'),editor=$('.arena-editor'),results=$('.arena-results');
 for(const chapter of [...new Set(challenges.map(c=>c.chapter))].sort()){
  const group=document.createElement('optgroup');group.label='第 '+Number(chapter.slice(-2))+' 章';
  challenges.filter(c=>c.chapter===chapter).forEach(c=>{const option=document.createElement('option');option.value=c.id;option.textContent=c.title+' · '+c.level;group.append(option);});select.append(group);
 }
 function persist(){state.selected=current.id;state.language=language;$('.arena-saved').textContent=saveState(state)?'草稿已保存':'目前瀏覽器無法保存草稿';}
 function saveDraft(){const key=language==='py'?'pythonDrafts':'drafts',stamp=language==='py'?'pythonDraftUpdatedAt':'draftUpdatedAt';state[key]=state[key]||{};state[stamp]=state[stamp]||{};state[key][current.id]=editor.value;state[stamp][current.id]=Date.now();persist();}
 function cancel(){serial++;if(worker){worker.terminate();worker=null;}if(timer){clearTimeout(timer);timer=null;}$('.arena-run').disabled=false;$('.arena-try').disabled=false;$('.arena-stop').hidden=true;}
 function progress(){const count=challenges.filter(c=>state.passed&&state.passed[c.id]).length;$('.arena-progress').textContent=count+' / '+challenges.length+' 題獨立通過';}
 function starter(){return language==='py'?current.pythonStarter:current.starter;}
 function render(){
  cancel();assisted=Boolean(state.assisted&&state.assisted[current.id]);select.value=current.id;$('.arena-language').value=language;
  $('.arena-level').textContent=current.level+' · 約 '+current.minutes+' 分鐘';$('.arena-title').textContent=current.title;$('.arena-prompt').textContent=current.prompt;$('.arena-constraints').textContent=current.constraints;$('.arena-lesson').href='#'+current.lesson;
  const drafts=state[language==='py'?'pythonDrafts':'drafts'];editor.value=drafts&&typeof drafts[current.id]==='string'?drafts[current.id]:starter();editor.setAttribute('aria-label',(language==='py'?'Python':'JavaScript')+' 程式碼');
  $('.arena-shortcut').textContent='Ctrl／⌘ + Enter 執行。Tab 插入'+(language==='py'?'四':'兩')+'個空白。';
  $('.arena-hints').open=false;$('.arena-hints ol').innerHTML=current.hints.map((h,i)=>'<li'+(i?' hidden':'')+'>'+escape(h)+'</li>').join('');$('.arena-hint-next').hidden=current.hints.length<2;
  $('.arena-solution').open=false;$('.arena-solution-language').value=language;$('.arena-solution code').textContent=language==='py'?current.python:current.solution;$('.arena-explanation').textContent=current.explanation;
  const relatives=[...new Set([...(current.variants||[]),...challenges.filter(c=>c.transferOf===current.id||(c.prerequisites||[]).includes(current.id)).map(c=>c.id)])].map(id=>challenges.find(c=>c.id===id)).filter(Boolean);
  $('.arena-variants').replaceChildren();$('.arena-sources').replaceChildren();
  for(const related of relatives){const button=document.createElement('button');button.type='button';button.textContent=related.title;button.addEventListener('click',()=>{choose(related.id);$('.arena-brief').scrollIntoView({block:'start'});$('.arena-brief').focus({preventScroll:true});});$('.arena-variants').append(button);}
  for(const source of current.sources||[]){const link=document.createElement('a');link.href=source.url;link.textContent=source.title;link.target='_blank';link.rel='noopener noreferrer';$('.arena-sources').append(link);}
  $('.arena-further').hidden=!relatives.length&&!(current.sources||[]).length;$('.arena-further').open=false;

  $('.arena-examples').innerHTML='<h4>先看兩個案例</h4>'+current.examples.map((test,i)=>'<div><strong>案例 '+(i+1)+' · '+escape(test.label)+'</strong><pre>solve('+escape(test.args.map(format).join(', '))+')\n→ '+escape(format(test.expected))+'</pre></div>').join('');
  $('.arena-custom-input').value=JSON.stringify(current.examples[0].args);$('.arena-scale-label').hidden=performanceCases(current).length===0;$('.arena-scale-help').hidden=performanceCases(current).length===0;
  results.replaceChildren();$('.arena-next').hidden=true;$('.arena-command').textContent='python '+current.id+'.py → '+current.id+'.result.json';progress();persist();
 }
 function finish(payload,runId,imported=false){
  if(runId!==serial)return;cancel();results.replaceChildren();
  const items=payload.results||[],passed=items.filter(x=>x.passed).length,probes=payload.performance||[];
  const outputOK=!payload.fatal&&items.length===runTests.length&&passed===runTests.length;
  const scaleOK=probes.length===expectedProbes.length&&probes.every(x=>x.passed);
  const all=outputOK&&scaleOK&&!payload.legacy;
  const heading=document.createElement('h4');
  heading.textContent=payload.fatal?payload.fatal:previewMode?'我的輸入結果':all?(assisted?'全部通過 · 已使用提示或解法':'全部通過'):outputOK?(payload.legacy?'案例正確 · 執行完整評測可檢查規模':'輸出正確 · 操作量尚未達標'):'通過 '+passed+' / '+runTests.length+' 個案例';
  results.append(heading);
  if(payload.fatal){const p=document.createElement('p');p.textContent=payload.guidance||'檢查 solve 函式與錯誤訊息後再執行。';results.append(p);}
  if(previewMode){
   const pre=document.createElement('pre');pre.textContent=items[0]?.error||format(items[0]?.actual);results.append(pre);return;
  }
  if(items.length){
   const list=document.createElement('ol');list.className='arena-test-list';
   items.forEach((result,i)=>{const test=runTests[i];if(!test)return;const li=document.createElement('li');li.className=result.passed?'arena-pass':'arena-fail';const label=document.createElement('strong');label.textContent=(result.passed?'通過':'未通過')+' · '+test.label;li.append(label);
    if(!result.passed){const pre=document.createElement('pre');pre.textContent='輸入：'+shortFormat(test.args)+'\n預期：'+shortFormat(test.expected)+'\n實際：'+(result.error||shortFormat(result.actual));li.append(pre);}list.append(li);
   });
   const detail=document.createElement('details');detail.className='arena-case-details';detail.open=!outputOK;const summary=document.createElement('summary');summary.textContent=passed+' / '+runTests.length+' 個案例';detail.append(summary,list);results.append(detail);
  }
  if(expectedProbes.length){
   const title=document.createElement('h5');title.textContent='操作量隨輸入規模的變化';results.append(title);
   const table=document.createElement('table');table.className='arena-performance';table.innerHTML='<thead><tr><th scope="col">n</th><th scope="col">元素讀取</th><th scope="col">上限</th><th scope="col">結果</th></tr></thead><tbody></tbody>';
   for(const row of probes){const tr=document.createElement('tr');for(const val of [row.n,row.reads,row.limit,row.passed?'通過':row.correct?'超過上限':'輸出錯誤']){const td=document.createElement('td');td.textContent=String(val);tr.append(td);}table.tBodies[0].append(tr);}results.append(table);
   const p=document.createElement('p');p.className='arena-metric-note';p.textContent=current.id==='code-lower-bound'?'比較大小前必須讀到元素。n 放大時，二分搜尋的讀取量只緩慢增加；線性掃描或先複製全部資料會超過 O(log n) 的讀取預算。':'讀取次數包含索引、迭代與切片。前綴和與單調佇列應隨 n 線性成長；重算所有視窗或區間會超過讀取預算。';results.append(p);
  }
  if(all){
   state.passed=state.passed||{};state.languagePassed=state.languagePassed||{js:{},py:{}};
   if(!assisted){state.passed[current.id]=true;state.languagePassed[language]=state.languagePassed[language]||{};state.languagePassed[language][current.id]=true;}
   $('.arena-next').hidden=current===challenges[challenges.length-1];const p=document.createElement('p');p.textContent=assisted?'關閉解法後，另找一天從起始碼再做一次，檢查是否能獨立完成。':current.explanation;results.append(p);
  }
  if(imported){const p=document.createElement('p');p.textContent='已匯入 Python 評測結果。';results.prepend(p);}
  persist();progress();
  window.dispatchEvent(new CustomEvent('course:attempt',{detail:{id:current.id,skill:current.skill,chapter:current.chapter,lesson:current.lesson,score:all?1:Math.min(.99,passed/Math.max(1,runTests.length)),passed:all,kind:'code',language,assisted,transferOf:current.transferOf||null,family:current.family||null}}));
 }
 function run(custom=false){
  cancel();saveDraft();previewMode=custom;const runId=serial;
  if(custom){try{const args=JSON.parse($('.arena-custom-input').value);if(!Array.isArray(args))throw new Error('最外層須為參數陣列，例如 [[1,3,5],3]。');runTests=[{args,preview:true,label:'自訂輸入'}];expectedProbes=[];}catch(error){results.textContent='輸入格式：'+error.message;return;}}
  else{const scale=$('.arena-scale');if(performanceCases(current).length&&(!Number.isInteger(scale.valueAsNumber)||scale.valueAsNumber<64||scale.valueAsNumber>100000)){results.textContent='規模 n 請填入 64 至 100000 的整數。';return;}runTests=evaluationCases(current);expectedProbes=performanceCases(current,scale.valueAsNumber);}
  results.textContent=language==='py'?'正在啟動 Python…':'正在執行 '+runTests.length+' 個案例…';$('.arena-run').disabled=true;$('.arena-try').disabled=true;$('.arena-stop').hidden=false;
  function timeout(ms,label){if(timer)clearTimeout(timer);timer=setTimeout(()=>finish({fatal:label,guidance:'檢查迴圈是否會結束，以及每一輪是否縮小問題。'},runId),ms);}
  let url;
  try{
   if(language==='py'){
    if(!pythonTools)throw new Error('Python 執行環境尚未載入。');
    url='data:text/javascript;charset=utf-8,'+encodeURIComponent(pythonTools.workerSource());worker=new Worker(url,{type:'module'});
    worker.onmessage=event=>{if(event.data.ready){if(runId!==serial)return;results.textContent='Python 正在執行 '+runTests.length+' 個案例…';timeout(5000,'Python 執行超過 5 秒，已停止');return;}finish(event.data,runId);};
    timeout(30000,'Python 啟動超過 30 秒，請再試一次');
    worker.postMessage({runtime:pythonTools.runtimeData(),source:editor.value,tests:runTests,performance:expectedProbes});
   }else{
    url=URL.createObjectURL(new Blob([workerSource(editor.value)],{type:'text/javascript'}));worker=new Worker(url);
    worker.onmessage=event=>finish(event.data,runId);timeout(2000,'執行超過 2 秒，已停止');worker.postMessage({tests:runTests,performance:expectedProbes});
   }
   worker.onerror=event=>{event.preventDefault();finish({fatal:'程式無法執行',guidance:event.message||'請檢查語法與 solve 函式名稱。'},runId);};
  }catch(error){finish({fatal:'無法啟動評測',guidance:String(error.message||error)},runId);}
  finally{if(url&&url.startsWith('blob:'))URL.revokeObjectURL(url);}
 }
 function choose(id){const found=challenges.find(c=>c.id===id);if(!found)return false;saveDraft();current=found;render();return true;}
 liveOpen=choose;
 select.addEventListener('change',()=>choose(select.value));
 $('.arena-language').addEventListener('change',()=>{saveDraft();language=$('.arena-language').value==='py'?'py':'js';render();});
 function editDraft(){cancel();saveDraft();results.textContent='程式已修改，重新執行評測。';$('.arena-next').hidden=true;}
 editor.addEventListener('input',editDraft);
 editor.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();run();}
  if(event.key==='Tab'){event.preventDefault();const a=editor.selectionStart,b=editor.selectionEnd;editor.setRangeText(language==='py'?'    ':'  ',a,b,'end');editDraft();}
 });
 $('.arena-run').addEventListener('click',()=>run());$('.arena-try').addEventListener('click',()=>run(true));$('.arena-stop').addEventListener('click',()=>{cancel();results.textContent='已停止，可修改程式後再執行。';});
 $('.arena-reset').addEventListener('click',()=>{cancel();editor.value=starter();state.assisted=state.assisted||{};const viewed=state.assisted[current.id];if(typeof viewed==='string'&&viewed<dayKey())delete state.assisted[current.id];assisted=Boolean(state.assisted[current.id]);$('.arena-solution').open=false;$('.arena-hints').open=false;$('.arena-hints').querySelectorAll('li').forEach((item,i)=>{item.hidden=i>0;});$('.arena-hint-next').hidden=current.hints.length<2;saveDraft();results.textContent='已還原起始碼。';$('.arena-next').hidden=true;});
 function markAssisted(){assisted=true;state.assisted=state.assisted||{};state.assisted[current.id]=dayKey();persist();}
 $('.arena-hints summary').addEventListener('click',()=>{if(!$('.arena-hints').open)markAssisted();});
 $('.arena-hints').addEventListener('toggle',()=>{if($('.arena-hints').open)markAssisted();});
 $('.arena-hint-next').addEventListener('click',()=>{const next=$('.arena-hints li[hidden]');if(next)next.hidden=false;$('.arena-hint-next').hidden=!$('.arena-hints li[hidden]');});
 $('.arena-solution summary').addEventListener('click',()=>{if(!$('.arena-solution').open)markAssisted();});
 $('.arena-solution').addEventListener('toggle',()=>{if($('.arena-solution').open)markAssisted();});
 $('.arena-solution-language').addEventListener('change',()=>{$('.arena-solution code').textContent=$('.arena-solution-language').value==='py'?current.python:current.solution;});
 $('.arena-next').addEventListener('click',()=>{const i=challenges.indexOf(current);if(i+1<challenges.length){choose(challenges[i+1].id);select.focus();}});
 container.querySelectorAll('[data-jump]').forEach(button=>button.addEventListener('click',()=>{const target=button.dataset.jump==='brief'?$('.arena-brief'):button.dataset.jump==='editor'?editor:results;target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});target.focus({preventScroll:true});}));
 $('.arena-download').addEventListener('click',()=>{const blob=new Blob([pythonExercise(current,false,language==='py'?editor.value:state.pythonDrafts?.[current.id])],{type:'text/x-python;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=current.id+'.py';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 $('.arena-import').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try{const imported=validatePythonReport(JSON.parse(await file.text()));saveDraft();current=imported.challenge;language='py';render();runTests=imported.tests;expectedProbes=performanceCases(current);previewMode=false;finish({results:imported.results,performance:imported.performance,legacy:imported.legacy},serial,true);}
  catch(error){results.textContent='匯入失敗：'+error.message;}event.target.value='';
 });
 window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#engineering-workshop')&&worker){cancel();results.textContent='已停止，可修改程式後再執行。';}});
 window.addEventListener('course:import',()=>{cancel();state=loadState();liveState=state;language=state.language==='py'?'py':'js';current=challenges.find(c=>c.id===state.selected)||current;render();});
 window.addEventListener('course:open-challenge',event=>{if(event.detail?.id)choose(event.detail.id);});
 render();return {select:choose,cancel};
}
function validatePythonReport(report){
 if(!report||!['course-python-result-v1','course-python-result-v2'].includes(report.format)||report.course!=='dsa')throw new Error('請選擇本課程產生的 Python 評測紀錄。');
 const challenge=challenges.find(c=>c.id===report.id);
 if(!challenge||!Array.isArray(report.results))throw new Error('題目或案例數量與目前版本不符。');
 const full=evaluationCases(challenge),tests=report.total===full.length?full:report.total===challenge.tests.length?challenge.tests:null;
 if(!tests||report.results.length!==tests.length)throw new Error('題目或案例數量與目前版本不符。');
 const results=report.results.map((item,i)=>{if(!item||typeof item!=='object')throw new Error('案例格式不完整。');return {passed:!item.error&&equal(item.actual,tests[i].expected,tests[i].tolerance),actual:item.actual,error:item.error?String(item.error):undefined};});
 const probes=performanceCases(challenge),performance=[];
 for(let i=0;i<probes.length;i++){
  const item=report.performance?.[i],test=probes[i];if(!item)continue;
  const reads=Number(item.reads),correct=!item.error&&equal(item.actual,test.expected,test.tolerance||0);
  performance.push({n:test.n,limit:test.limit,reads,correct,passed:correct&&Number.isInteger(reads)&&reads>=0&&reads<=test.limit&&item.n===test.n,label:test.label});
 }
 return {challenge,tests,results,performance,legacy:report.format!=='course-python-result-v2'||tests.length!==full.length};
}
function pythonExercise(challenge,reference=false,draft){
 const cases=evaluationCases(challenge),probes=performanceCases(challenge);
 const candidate=typeof draft==='string'?draft:reference?challenge.python:challenge.pythonStarter;
 const header='# -*- coding: utf-8 -*-\n# '+challenge.title+'\n# '+challenge.prompt+'\n# 執行：python '+challenge.id+'.py\n\n'+candidate;
 const judge=pythonTools?pythonTools.judgeScript():'raise RuntimeError("Python evaluator missing")';
 return header+'\n# === COURSE EVALUATOR ===\n'+
 'if __name__ == "__main__":\n'+
 '    import json\n    from pathlib import Path\n    from datetime import datetime, timezone\n'+
 '    __arena_source = Path(__file__).read_text(encoding="utf-8").split("\\n# === COURSE EVALUATOR ===")[0]\n'+
 '    __arena_tests = '+JSON.stringify(JSON.stringify(cases))+'\n'+
 '    __arena_probes = '+JSON.stringify(JSON.stringify(probes))+'\n'+
 '    exec('+JSON.stringify(judge)+')\n'+
 '    for case, row in zip(json.loads(__arena_tests), results):\n        print(("PASS " if row["passed"] else "FAIL ") + case["label"])\n'+
 '    for row in performance:\n        print(("PASS " if row["passed"] else "FAIL ") + " n=" + str(row["n"]) + " reads=" + str(row["reads"]) + " limit=" + str(row["limit"]))\n'+
 '    passed = sum(row["passed"] for row in results)\n'+
 '    report = {"format":"course-python-result-v2","course":"dsa","id":'+JSON.stringify(challenge.id)+',"total":len(results),"passed":passed,"results":results,"performance":performance,"at":datetime.now(timezone.utc).isoformat()}\n'+
 '    output = Path(__file__).with_suffix(".result.json")\n'+
 '    output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")\n'+
 '    print(str(passed)+"/"+str(len(results))+" passed")\n'+
 '    print("匯入網頁：",output)\n'+
 '    raise SystemExit(0 if passed==len(results) and all(row["passed"] for row in performance) else 1)\n';
}

return {mount,open,snapshot,dayKey,challenges,storageKey,storageKeys:[storageKey],equal,workerSource,pythonExercise,validatePythonReport,evaluationCases,performanceCases};
});
