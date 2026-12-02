/* Original engineering questions. Each answer points back to its working lesson. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoursePractice=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const questions=[];
function choice(id,chapter,lesson,skill,difficulty,prompt,answers,correct,explanation,hint){
 questions.push({id:'dsa-'+id,chapter:'chapter-'+String(chapter).padStart(2,'0'),lesson,skill,difficulty,type:'choice',prompt,choices:answers.map(a=>({text:a[0],feedback:a[1]})),answer:correct,explanation,hint,minutes:difficulty===3?4:2});
}
function number(id,chapter,lesson,skill,difficulty,prompt,answer,explanation,hint,tolerance=0){
 questions.push({id:'dsa-'+id,chapter:'chapter-'+String(chapter).padStart(2,'0'),lesson,skill,difficulty,type:'number',prompt,answer,tolerance,explanation,hint,minutes:difficulty===3?4:2});
}
number('pairs',1,'c01-count','複雜度與成本',1,'8 筆資料彼此比較一次，不比較自己，也不重複比較 (i, j) 與 (j, i)。共做幾次比較？',28,'第一筆配 7 筆，接著是 6、5、…、1，共 8 × 7 / 2 = 28。資料翻倍時工作量約成四倍。','把每筆資料可以配到的「後面幾筆」加起來。');
choice('slice-cost',1,'c01-python-cost','複雜度與成本',2,'Python 逐一計算 sum(a[:i])，i 從 1 到 n。a 是長度 n 的 list。最壞時間成本是哪個？',[['O(n)','a[:i] 會複製 i 個元素，sum 也會逐個讀取。'],['O(n log n)','這段程式沒有每次把工作量減半的步驟。'],['O(n²)','每次切片與加總都花 O(i)，1 + 2 + … + n 是二次成本。']],2,'可改成 running_sum，每讀入一個值加一次，總時間降為 O(n)。','一行 Python 可以同時藏著切片與走訪。');
number('prefix-range',2,'c02-prefix','區間與視窗',1,'a = [4, -2, 5, 1, -3, 6, 2]。用零起算的半開區間 [2, 5)，區間和是多少？',3,'[2, 5) 包含索引 2、3、4：5 + 1 - 3 = 3。前綴和公式是 prefix[5] - prefix[2]。','右邊界 5 不包含在區間內。');
choice('negative-window',2,'c02-window','區間與視窗',2,'找總和至少 3 的最短子陣列。資料含負數 [1, -1, 3]。原本「總和不足就只向右擴張」的正數滑窗為何可能漏解？',[['負數離開左端時，總和反而增加','例如總和不足時移除 -1，可能立刻達標；單調條件已改變。'],['負數使前綴和無法計算','前綴和對負數仍可使用。'],['只能排序後再做滑窗','排序會改變連續子陣列的語意。']],0,'這類問題可用前綴和搭配單調佇列；選法前要確認收縮與擴張的方向能否保證答案。','觀察左端若是 -1，把它移出會發生什麼事。');
number('prefix-count',3,'c03-prefix-hash','雜湊與歷史狀態',2,'[1, -1, 0] 有幾個非空連續子陣列，總和等於 0？',3,'三段是 [1, -1]、[0]、[1, -1, 0]。初始 freq[0] = 1 代表尚未讀取元素的前綴。','寫出前綴和 [0, 1, 0, 0]，找相同前綴的配對。');
choice('prefix-query-order',3,'c03-checklist','雜湊與歷史狀態',2,'用前綴和字典計算和為 0 的非空子陣列。每次讀到新前綴，應該先做哪件事？',[['先把目前前綴次數加一，再查詢','這會把目前前綴與自己配對，誤算長度 0 的區間。'],['先查詢舊前綴次數，再加入目前前綴','查到的每個舊位置都比目前位置早，區間長度至少為 1。'],['把字典清空，再放目前前綴','清空會失去所有較早的候選區間。']],1,'字典在查詢時代表「目前位置以前」的前綴，查完才更新，才能維持這個不變量。','目前位置和自己配對時，區間長度是多少？');
choice('reverse-next',4,'c04-reverse','指標與結構不變量',1,'反轉單向鏈結串列時，要執行 current.next = previous。這一步之前必須先保存什麼？',[['原本的 current.next','改線後原本下一個節點的入口會消失，所以先用 next_node 留住。'],['previous 的值','保存值無法找回尚未反轉的串列入口。'],['串列的長度','長度有助限制迴圈，但不能找回被覆寫的指標。']],0,'每輪保存 next_node，反轉一條邊，再讓 previous 與 current 前進。','哪一個指標會被這行賦值覆寫？');
choice('cycle-identity',4,'c04-fast-slow','指標與結構不變量',2,'Floyd 快慢指標在一條值為 7 → 7 → 9 的無環串列上執行。判定相遇時應比較什麼？',[['兩個節點的數值','不同節點可以保存同樣的值，會造成誤判。'],['兩個指標是否指向同一個節點','環讓指標重新走到同一個節點，節點身分才是判準。'],['走過的數值是否出現過','重複數值在無環串列中也很常見。']],1,'Python 用 is 比較節點身分；若用值比較，重複資料會被當成環。','兩個人名字一樣，是否一定是同一個人？');
number('next-warmer',5,'c05-monotonic-stack','堆疊與佇列',2,'數列 [2, 1, 2, 4, 3] 要找「下一個嚴格更大值」的距離。索引 0 的距離是多少？',3,'索引 2 的值也是 2，不符合嚴格更大。下一個更大值是索引 3 的 4，距離為 3。','嚴格更大使用 >，相等時不能結案。');
choice('deque-expiry',5,'c05-monotonic-deque','堆疊與佇列',2,'滑動視窗最大值的 deque 存索引。新視窗左界變成 left，哪個清理條件正確？',[['從頭部移除 index < left 的索引','過期的索引已不在視窗，無論數值多大都必須移除。'],['從尾部移除所有 index > left 的索引','這些索引多半仍在視窗，移除會失去正確候選。'],['只存值，遇到相同值便全部刪掉','缺少索引會分不清哪個重複值已過期。']],0,'過期由頭部依索引清理；被新值支配的候選由尾部依值清理。兩種條件各有目的。','一個很大的值離開視窗後，還能繼續當答案嗎？');
choice('bfs-discovery',6,'c06-graph-bfs','圖走訪與相依',2,'無權圖 BFS 中，A 同時連到 B、C，而 B、C 都連到 D。何時標記 D 已發現，能避免重複入列？',[['D 第一次入列時','B 發現 D 後就標記，C 再看到 D 時可以略過。'],['D 第一次出列後','在 D 出列前，B 與 C 都可能把它放入佇列。'],['所有節點出列後','這無法阻止同一節點被反覆加入。']],0,'入列時標記可使每個節點最多入列一次，距離也在第一次發現時確定。','B 與 C 可能都比 D 更早出列。');
choice('topo-cycle',6,'c06-topological','圖走訪與相依',2,'Kahn 拓樸排序：圖有 7 個節點，處理完佇列只輸出 5 個，且所有邊與入度都建得正確。能得出什麼結論？',[['一定只是圖不連通','不連通的 DAG 仍可把所有零入度節點依序取完。'],['圖中存在有向環','剩下的節點互相依賴，沒有任何一個能降為零入度。'],['把剩下的節點接到答案尾端即可','這會輸出不滿足前置關係的順序。']],1,'Kahn 的完成條件是輸出節點數等於總節點數。未完成時應回報循環相依。','孤立節點的入度為 0，它會不會進入最初的佇列？');
number('stream-kth',7,'c07-stream','候選與優先序',1,'串流依序收到 [4, 1, 8, 7, 8]，要回報第 3 大元素，重複值分別計數。答案是多少？',7,'降序為 [8, 8, 7, 4, 1]，第三個是 7。大小 3 的最小堆積保留 [7, 8, 8]，根就是答案。','題目問第 3 大元素，不是第 3 個不同的值。');
choice('heap-tie',7,'c07-stable-priority','候選與優先序',2,'工作佇列希望優先權相同時保持加入順序，payload 物件也不能互相比較。堆積的鍵該如何設計？',[['(priority, sequence, payload)','遞增 sequence 打破平手，不必比較 payload。'],['(priority, payload)','優先權相同時會繼續比較 payload，可能報錯或違反先來先處理。'],['只放 payload，取出後再排序','堆積需要可比較的鍵，否則排序規則不明確。']],0,'把排序規則完整放進鍵；sequence 每加入一份工作就遞增。','優先權平手時，下一個比較欄位應代表什麼？');
number('interval-choice',8,'c08-example-intervals','貪婪與反例',2,'半開區間 [1,4)、[2,3)、[3,5)、[4,6) 中，最多能選幾個彼此不重疊的區間？',2,'按結束時間選 [2,3)，接著可選 [3,5)。選 [1,4) 與 [4,6) 也有 2 個。','前一場結束時，下一場可以立刻開始。');
choice('coin-counterexample',8,'c08-counterexamples','貪婪與反例',2,'面額 [1, 3, 4]，目標 6。每次拿最大的可用面額會發生什麼事？',[['拿 4、1、1，共 3 枚；最優解是 3、3，共 2 枚','這個小反例直接推翻最大面額優先的通用性。'],['一定拿到最優 2 枚','第一次拿 4 後只剩 2，必須再拿兩枚 1。'],['因為有 1 元，所以所有貪婪規則都正確','有 1 元保證可湊出金額，並未決定最少枚數。']],0,'當交換論證不成立時，用動態規劃比較不同最後一枚硬幣。','把貪婪真的走一次，再找另一種湊法。');
number('lower-bound',9,'c09-boundary','二分與單調性',1,'有序陣列 [1, 3, 3, 7] 中，lower_bound(3) 回傳的零起算索引是多少？',1,'lower_bound 找第一個不小於 3 的位置，索引 1 即符合。','遇到等於 target 時，還要向左找邊界。');
choice('capacity-monotone',9,'c09-answer-space','二分與單調性',2,'同一批貨按順序裝運，容量 C 能在 D 天內送完。下列哪個推論支持對容量做二分搜尋？',[['容量大於 C 時仍能在 D 天內送完','增加容量不會強迫多用一天，可行性由 False 單調變成 True。'],['容量小於 C 時必定無法送完','C 可能比最小可行容量大很多，這個推論不成立。'],['容量翻倍，運送天數一定減半','貨物不可拆分與順序限制會讓天數呈階梯變化。']],0,'二分搜尋依賴單調可行性，不需要天數隨容量線性變化。','沿用原本的裝運方案，較大的車有沒有裝不下的理由？');
number('subset-sum',10,'c10-tree','搜尋與狀態復原',2,'從 1、2、3、4 各取最多一次，不同順序算同一組。總和為 5 的子集合有幾組？',2,'兩組為 {1,4} 與 {2,3}。每層只往更大的索引選，可避免把順序當成新答案。','從最小值 1 開始列出配對。');
choice('backtrack-copy',10,'c10-undo','搜尋與狀態復原',2,'Python 回溯在答案達成時執行 answers.append(path)，之後又用 path.pop() 還原狀態。為何答案會跟著改變？',[['answers 存到同一個可變 list，應存 path.copy()','每個答案要保存當下快照，後續回溯才不會改到它。'],['應把所有 pop 移到整個搜尋結束後','這會讓不同分支共用尚未還原的路徑，連搜尋狀態都會出錯。'],['只要在每次遞迴前清空 answers','清空會丟掉先前找到的解，仍未建立 path 的獨立快照。']],0,'探索路徑重用一份 list 可以省空間；將完整解加入答案時，要建立獨立副本。','answers 裡的是值的快照，還是同一個 list 的參考？');
choice('knapsack-direction',11,'c11-knapsack','動態規劃',2,'0/1 背包每件物品只能用一次，壓成一維 dp 後，容量迴圈為何要由大到小？',[['避免本輪剛更新的狀態再次使用同一件物品','倒序讀到的是上一輪狀態，每件物品只貢獻一次。'],['因為背包容量必須排序','容量是狀態索引，不是等待排序的物品。'],['正序與倒序永遠等價','正序可能形成同一件物品被重複選入的完全背包。']],0,'看 dp[c-weight] 的時間版本：0/1 背包需要上一件物品處理完的結果。','假設只有一件重 2、值 3 的物品，容量是 4。');
number('coin-unreachable',11,'c11-tabulation','動態規劃',2,'面額只有 2 與 4，可用不限次。湊出 7 所需的最少枚數是多少？無解填 -1。',-1,'偶數面額的任何總和都是偶數，7 無解。DP 的不可達狀態要保留，不能當成 0 枚。','先看所有面額的公因數。');
choice('test-boundary',12,'c12-validation','工程驗證',2,'lower_bound 的正常案例已通過。哪一組回歸案例最能抓住常見邊界錯誤？',[['空陣列、全相等、target 大於所有值','分別測空區間、第一個相等位置，以及答案為 n 的插入位置。'],['再測 100 次相同的正常輸入','重複同一條路徑不會增加邊界覆蓋。'],['只看執行時間，不比對回傳值','速度無法驗證索引是否正確。']],0,'讓每個案例對應一個容易出錯的決定，失敗時才能知道要檢查哪條不變量。','哪三種情況最容易讓 lo、hi 的邊界出錯？');
choice('quadratic-budget',12,'c12-python-costs','工程驗證',2,'輸入上限是 200,000 筆。原解法每筆都用 x in list 掃描已看過的資料。哪個調整最直接減少重複工作？',[['用 set 保存已看過的鍵，平均每次查詢 O(1)','總查詢工作量可由 O(n²) 降為平均 O(n)，代價是額外 O(n) 空間。'],['每次先把已看過的 list 排序，再做二分搜尋','查詢雖然變快，每次重排仍會重做大量工作。'],['用 list.count(x) 代替 x in list','count 仍需走訪 list，甚至每次都必須掃到尾端。']],0,'先改資料結構與查詢方式，再量測實際輸入的時間和記憶體。','重複工作的來源是成員查詢，還是迴圈的寫法？');
choice('difference-end',13,'c13-difference','進階資料結構',2,'零起算、閉區間 [l, r] 全部加 v，差分陣列要更新哪兩處？',[['diff[l] += v；diff[r + 1] -= v','從 l 開始生效，r 後面的第一格取消。尾端可配置哨兵。'],['diff[l] += v；diff[r] -= v','這會讓 r 自己漏掉加值。'],['diff[l - 1] += v；diff[r] -= v','左界與右界都偏移一格。']],0,'把更新想成一段持續作用：開始點打開，區間結束後一格關閉。','更新 [2,2] 時，哪一格應該得到 v？');
choice('dijkstra-negative',13,'c13-dijkstra','進階資料結構',3,'有向邊 S→A=2、S→B=5、B→A=-4。把出堆積的節點立刻永久定案，A 會先得到 2。真正最短距離是多少，應怎麼改？',[['1；選可處理負邊的演算法，例如 Bellman–Ford','S→B→A 的成本為 1，負邊打破 Dijkstra 永久定案的條件。'],['2；第一次出堆積一定最佳','這個推論需要非負邊。'],['-4；取最小單條邊即可','路徑成本還要加上抵達 B 的 5。']],0,'決定最短路演算法前先看邊權條件；若存在可達負環，還需要回報最短值無下界。','把兩條 S 到 A 的路徑分別加總。');
number('inversions',14,'c14-divide-conquer','排序與選擇',1,'[3, 1, 2] 有幾個逆序對？定義是 i < j 且 a[i] > a[j]。',2,'逆序對是 (3,1) 與 (3,2)。Merge sort 合併時可一次累加尚未取出的左半元素。','逐一比較左邊的值是否大於右邊。');
choice('radix-stability',14,'c14-radix-sort','排序與選擇',2,'LSD radix sort 已依個位排序，接著依十位排序。第二輪為何需要穩定排序？',[['十位相同時，必須保留前一輪建立的個位順序','較高位決定大群組，較低位的順序要保留在群組內。'],['穩定排序永遠比不穩定排序快','穩定性描述平手元素的次序，與固定速度高低無直接關係。'],['否則數值會被改寫','排序不應修改數值，問題是相對次序。']],0,'多輪排序是在累積已建立的次序；破壞低位順序會使最後結果錯亂。','觀察 21、23、22 在十位相同時應如何排列。');
number('factorial-zero',15,'c15-math','數學與組合',2,'100! 的十進位表示尾端有幾個 0？',24,'因數 2 足夠，計算因數 5 的數量：⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = 24。','25、50、75、100 各額外提供一個因數 5。');
number('euclid',15,'c15-number-theory','數學與組合',1,'長度 84 與 30 的兩條線，想切成相同的整數長度且完全不剩。每段最長可以是多少？',6,'gcd(84,30)=gcd(30,24)=gcd(24,6)=6。','用輾轉相除法，直到餘數為 0。');
choice('hash-collision',16,'c16-rolling-hash','字串與索引',2,'用 rolling hash 找重複片段，兩段的 hash 值相同。若要輸出完全正確的重複片段，下一步該做什麼？',[['比對兩段實際內容','Hash 可先篩候選；實際字元比較處理碰撞。'],['直接宣告兩段相同','有限範圍的 hash 可能碰撞。'],['直接宣告兩段不同','相同內容也一定會得到相同 hash。']],0,'先用 hash 排除大多數不匹配，再以內容比較確認候選；測試應刻意包含碰撞案例。','不同字串能不能映射到同一個有限整數？');
number('kmp-prefix',16,'c16-string-matching','字串與索引',2,'KMP 模式字串 "abab" 的最後一格 prefix function 是多少？這裡求最長、但不等於整串的相同前綴與後綴長度。',2,'最長相同前後綴是 "ab"，長度為 2；整串長度 4 不算真前綴。','列出前綴 a、ab、aba，哪一個也出現在尾端？');
number('reservoir-prob',17,'c17-reservoir','機率與取樣',2,'Reservoir sampling 保留 k=2 筆，串流最後共 10 筆。第 1 筆最終仍在樣本中的機率是多少？請填 0 到 1 的數字。',0.2,'均勻抽樣讓每一筆留下的機率都是 k/n = 2/10 = 0.2。它需要一路通過後續替換。','同樣的保留機率乘上 10 筆，期望留下幾筆？',1e-9);
number('rejection-cost',17,'c17-rejection','機率與取樣',3,'rand7 均勻回傳 1 到 7。反覆抽樣，遇到 1 到 5 就回傳，遇到 6、7 就重抽。平均呼叫 rand7 幾次才得到一個結果？',1.4,'每次成功機率 p=5/7，幾何分布的期望次數為 1/p=7/5=1.4。','期望 E = 1 + (2/7)E。',1e-9);
number('fenwick-steps',18,'c18-fenwick','區間資料結構',2,'Fenwick tree 查前綴和時，index 從 13 開始，每輪 index -= index & -index，直到 0。總共讀取幾格？',3,'依序讀取 13、12、8，共 3 格；每次清除最低位的 1。','把 13 寫成二進位 1101。');
choice('compression-distance',18,'c18-compression','區間資料結構',2,'把座標 [10, 20, 1000] 壓成名次 [0, 1, 2]。哪項資訊保留下來？',[['大小順序與相等關係','排序、前綴統計可用名次；若計算距離或面積，還要保留原座標。'],['原本的幾何距離','10 到 20 與 20 到 1000 的距離差很多，但名次距離都為 1。'],['每兩點的差值','名次差值表示中間有多少個不同座標，不是數值差。']],0,'壓縮適合只依賴順序的查詢；計算區段長度時用原座標差。','原座標的兩段距離分別是多少？');
number('mst-cost',19,'c19-mst','圖的連通與最短路',2,'無向圖邊為 A–B:1、B–C:2、A–C:5、C–D:3、B–D:7。最小生成樹的總權重是多少？',6,'選 A–B、B–C、C–D，總重 1+2+3=6，四個點全部連通且沒有環。','按邊重排序，加入不會形成環的邊。');
choice('zero-one-queue',19,'c19-zero-one-bfs','圖的連通與最短路',2,'0–1 BFS 成功鬆弛一條權重為 0 的邊。下一個節點應放到 deque 哪裡？',[['頭部','距離沒有增加，應優先於多付 1 的候選處理。'],['尾部','權重 1 的候選才放尾部；全部放尾部會失去距離順序。'],['隨機位置','隨機位置無法維持所需的優先順序。']],0,'0 邊放頭、1 邊放尾，以 deque 維持兩層相鄰距離。','走免費通道，是否應排在需要多付一次費用的候選之後？');
number('cross-product',20,'c20-orientation','幾何與事件順序',1,'A=(0,0)、B=(2,0)、C=(1,1)。向量 AB 與 AC 的二維叉積是多少？',2,'2×1 - 0×1 = 2，大於 0 表示 A→B→C 逆時針轉彎。','公式是 dx1×dy2 - dy1×dx2。');
choice('half-open-events',20,'c20-sweep-line','幾何與事件順序',2,'統計半開預約區間 [start,end) 的同時使用量。同一時刻有一場結束、一場開始，哪個事件先處理？',[['先結束，再開始','結束時刻不屬於前一場，兩場不會因同時刻而重疊。'],['先開始，再結束','這會瞬間多算一場，可能把相接的預約誤當重疊。'],['不必定義順序','同時刻的先後會影響掃描時看到的最大值。']],0,'把端點定義落到事件排序上，才能保持模型與程式一致。','[1,2) 和 [2,3) 在時刻 2 是否重疊？');
number('lru-evict',21,'c21-design','狀態系統設計',2,'LRU 容量 2。依序 put(1,A)、put(2,B)、get(1)、put(3,C)、get(2)。最後 get(2) 回傳什麼？未命中填 -1。',-1,'get(1) 把 1 更新成最近使用，put(3) 應淘汰較久未用的 2。','讀取命中也會改變 LRU 次序。');
number('stream-median',21,'c21-data-stream','狀態系統設計',2,'串流依序收到 2、8、3、4，偶數筆時中位數取中間兩數平均。此時中位數是多少？',3.5,'排序後為 [2,3,4,8]，中位數 (3+4)/2=3.5。兩個堆積要保持大小最多差 1。','偶數個元素要讀兩個中間值。',1e-9);
choice('take-game',22,'c22-game-theory','博弈與不變量',2,'每次可拿 1 到 3 顆，拿到最後一顆者獲勝。雙方都採最佳策略，輪到你且剩 12 顆，是什麼狀態？',[['必敗位置，因為 12 是 4 的倍數','你拿 k 顆後，對方拿 4-k 顆，持續把 4 的倍數留給你。'],['必勝，先拿 3 顆就好','留下 9 後，對方可拿 1，讓你面對 8。'],['由奇偶決定，12 是偶數所以必勝','這個規則的不變量是模 4，不是模 2。']],0,'從 0、1、2、3、4 顆逐步推，會看到必敗位置每隔 4 顆重複。','對手能讓你們兩次合計剛好拿掉幾顆？');
number('minimax',22,'c22-minimax','博弈與不變量',2,'你先選左或右分支，接著對手選該分支的較小報酬。左分支 [3,5]，右分支 [2,9]。你能保證的最佳報酬是多少？',3,'對手使左分支得到 min(3,5)=3，右分支得到 min(2,9)=2；你選 max(3,2)=3。','先算對手各自會選什麼，再做你的選擇。');
choice('lost-update',23,'c23-concurrency','協作與資料查詢',2,'兩個執行緒都讀到 counter=10，各自算 11 並寫回，最後只有 11。要讓兩次加一都生效，應保護哪一段？',[['整個讀取、加一、寫回步驟','這組操作要形成不可交錯的臨界區，或改用原子加法。'],['只保護讀取','兩個執行緒仍可能在各自讀完後覆蓋對方結果。'],['只在最後加 sleep','排程延遲不會建立正確的同步條件。']],0,'鎖需要保護共享狀態的不變量；只鎖其中一行仍可能發生遺失更新。','哪幾步合起來才代表一次完整加一？');
choice('sql-having',23,'c23-database','協作與資料查詢',2,'要找「訂單總額超過 1000 的客戶」。資料需要 GROUP BY customer_id，總額條件應放在哪裡？',[['HAVING SUM(amount) > 1000','HAVING 在分組聚合後篩選客戶。'],['WHERE amount > 1000','這會先刪掉小額訂單，改變每個客戶的總額。'],['ORDER BY amount > 1000','排序不會完成所需的分組篩選。']],0,'WHERE 篩選原始列，HAVING 篩選聚合結果。多筆小訂單的合計也可能超過 1000。','一位客戶有三筆 400 的訂單，是否應被選中？');
number('mitm-size',24,'c24-meet-in-middle','列舉與模擬',2,'40 個元素做子集合和，meet-in-the-middle 平分成兩邊。每一邊需要列舉多少個子集合（含空集合）？',1048576,'每邊 20 個元素，共 2^20 = 1,048,576 組；之後排序或查表配對兩邊。','每一個元素都有選或不選兩種可能。');
choice('event-jump',24,'c24-simulation','列舉與模擬',2,'單機工作模擬，目前沒有等待工作，下一筆工作在時間 1,000,000 到達。要保留正確結果並加快模擬，該怎麼做？',[['把時間直接跳到下一個到達事件','空閒期間沒有狀態變化，逐格走沒有增加資訊。'],['每次只讓時間加 1','結果可能正確，但工作量與空閒時間長度綁在一起。'],['把工作到達時間改成 0','這會改變等待時間與排程語意。']],0,'事件模擬只處理會改變狀態的時刻，適合到達與完成時間稀疏的情境。','沒有工作時，哪些中間時刻會改變狀態？');
choice('softmax-stable',25,'c25-softmax','AI 數值與排程',2,'對 logits [1000,1001,1002] 算 softmax，直接 exp 容易溢位。哪個轉換能保留結果並改善數值穩定性？',[['每項減去最大值 1002，再取 exp','共同平移會在分子分母抵消；最大的指數成為 exp(0)=1。'],['每項除以 1002','縮放會改變機率分布，相當於改變溫度。'],['把大於 1000 的值都截成 1000','截斷會丟失相對差距。']],0,'Online softmax 在最大值更新時，也必須把先前分母按新舊最大值差重新縮放。','把 exp(x-m) 的共同因子 exp(-m) 寫出來。');
choice('nearest-tie',25,'c25-vector','AI 數值與排程',2,'查詢向量 (0,0)，候選索引 0:(1,1)、1:(0,2)、2:(2,0)。距離相同時取較小索引，Top-2 應回傳哪個？',[['[0,1]','平方距離為 2、4、4；第二名依索引順序取 1。'],['[1,2]','這兩個距離都是 4，比索引 0 的距離 2 更遠。'],['[0,2]','第二、三名平手時，題目指定較小索引優先。']],0,'Exact Top-K 可作為 ANN 召回率的基準；固定平手規則能讓實驗與回歸結果可重現。','先算平方距離，排序鍵為 (距離, 索引)。');
// BEGIN UNIT MASTERY
questions.push(...[
 {
  "id": "dsa-check-c01-contract",
  "chapter": "chapter-01",
  "lesson": "c01-contract",
  "skill": "輸入輸出契約",
  "difficulty": 1,
  "type": "number",
  "prompt": "要回傳最大值的最早索引。輸入 [5, 9, 4, 9]，索引從 0 開始，應回傳多少？",
  "answer": 1,
  "tolerance": 0,
  "explanation": "最大值 9 出現在索引 1 與 3，規格指定最早位置，因此回傳 1。若更新條件寫 >=，會留下較晚的索引 3。",
  "hint": "平手時保留原本候選，還是改成新候選？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c01-big-o",
  "chapter": "chapter-01",
  "lesson": "c01-big-o",
  "skill": "成本成長",
  "difficulty": 1,
  "type": "number",
  "prompt": "同一個線性搜尋在最壞情況檢查全部 n 筆。n 從 2,000 增加到 8,000，比較次數變成原本幾倍？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "8,000 / 2,000 = 4。這裡量的是比較次數；若每筆還要讀長度 L 的字串，成本應另乘 L。",
  "hint": "把新規模除以原本的規模。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c01-recursion",
  "chapter": "chapter-01",
  "lesson": "c01-recursion",
  "skill": "遞迴與呼叫堆疊",
  "difficulty": 1,
  "type": "number",
  "prompt": "fact(n) 在 n=0 回傳 1，否則回傳 n*fact(n-1)。呼叫 fact(4) 時，同時存在的函式呼叫最多幾層？含最外層與基底呼叫。",
  "answer": 5,
  "tolerance": 0,
  "explanation": "堆疊依序是 fact(4)、fact(3)、fact(2)、fact(1)、fact(0)，共 5 層。乘法雖只有 4 次，基底呼叫也佔一層。",
  "hint": "把每一次參數變化列出來，直到 0。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c01-practice",
  "chapter": "chapter-01",
  "lesson": "c01-practice",
  "skill": "迴圈成本",
  "difficulty": 2,
  "type": "number",
  "prompt": "i 從 1 開始，每輪執行一次工作並令 i*=2，條件為 i<100。工作共執行幾次？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "工作時的 i 是 1、2、4、8、16、32、64；下一次 128 已不小於 100。以每輪翻倍得到對數成長。",
  "hint": "別把最後一次失敗的條件檢查算成工作。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c01-workflow",
  "chapter": "chapter-01",
  "lesson": "c01-workflow",
  "skill": "改善重複工作",
  "difficulty": 2,
  "type": "choice",
  "prompt": "同一個固定陣列要回答一萬次區間和，每次從頭加到尾。下列哪個改法最能沿用已完成的工作？",
  "choices": [
   {
    "text": "每次查詢都複製區間後排序",
    "feedback": "排序仍重複讀資料，且加總根本不需要排序。"
   },
   {
    "text": "先花 O(n) 建前綴和，每次查詢減兩格",
    "feedback": "預處理保留每個位置以前的和，每個區間以兩端相減得到。"
   },
   {
    "text": "改用兩層迴圈計算每筆查詢",
    "feedback": "增加迴圈沒有保存可以共用的資訊，工作量反而更多。"
   }
  ],
  "answer": 1,
  "explanation": "一次預處理 O(n)，q 次查詢 O(q)，總成本 O(n+q)。若資料持續修改，改看 Fenwick tree 或 segment tree。",
  "hint": "資料固定，哪些部分可以只算一次？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-model",
  "chapter": "chapter-02",
  "lesson": "c02-model",
  "skill": "半開區間",
  "difficulty": 1,
  "type": "number",
  "prompt": "長度為 8 的陣列中，半開區間 [2,7) 共有幾個元素？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "半開區間包含 2、3、4、5、6，共 7-2=5 格。右端索引 7 是下一個位置，不在區間內。",
  "hint": "區間長度是右界減左界。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-two-pointers",
  "chapter": "chapter-02",
  "lesson": "c02-two-pointers",
  "skill": "雙指標",
  "difficulty": 2,
  "type": "number",
  "prompt": "有序陣列 [1,3,4,6,9] 要找兩數和 10。左右指標目前在索引 1、4，總和 12。下一步右指標應移到哪個索引？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "左端 3 加右端 9 太大，往左移右指標到索引 3 的 6。固定 9 搭配更大的左值只會更大，因此可排除 9。",
  "hint": "總和太大，要縮小哪一端的值？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-read-write",
  "chapter": "chapter-02",
  "lesson": "c02-read-write",
  "skill": "穩定原地篩選",
  "difficulty": 2,
  "type": "number",
  "prompt": "用讀寫雙指標刪除 [3,2,3,4,3,5] 中所有 3，保留其餘元素先後。最後 write 指向有效區段尾端，write 是多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "有效前綴為 [2,4,5]，長度 3，因此 write=3。陣列尾部舊值不屬於有效結果，不必逐一清空。",
  "hint": "write 只在讀到保留元素時加一。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-fixed-window",
  "chapter": "chapter-02",
  "lesson": "c02-fixed-window",
  "skill": "固定長度視窗",
  "difficulty": 2,
  "type": "number",
  "prompt": "[4,-2,5,1] 的第一個長度 3 視窗和是 7。右移一格後，新視窗和是多少？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "移出 4，再加入 1：7-4+1=4。新視窗是 [-2,5,1]，不需重新走訪三個值。",
  "hint": "只處理離開與加入的元素。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-exercises",
  "chapter": "chapter-02",
  "lesson": "c02-exercises",
  "skill": "最短達標視窗",
  "difficulty": 2,
  "type": "number",
  "prompt": "正整數陣列 [2,3,1,2,4,3] 中，連續區段總和至少 7 的最短長度是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "[4,3] 長度 2 且和為 7；沒有任何單一元素達到 7。每次達標後持續縮左端，直到再次不達標。",
  "hint": "先找有沒有一格就達標，再檢查相鄰兩格。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c02-checklist",
  "chapter": "chapter-02",
  "lesson": "c02-checklist",
  "skill": "區間工具選擇",
  "difficulty": 2,
  "type": "choice",
  "prompt": "陣列固定、可含負數，查詢只要求任意 [l,r) 的和。哪個方法能讓每次查詢花 O(1)？",
  "choices": [
   {
    "text": "只適用正數條件的可變滑動視窗",
    "feedback": "任意區間查詢的邊界由問題指定，滑窗不會保存所有答案。"
   },
   {
    "text": "前綴和",
    "feedback": "和具有可相減性；負數不影響 prefix[r]-prefix[l]。"
   },
   {
    "text": "每次從 l 走到 r",
    "feedback": "這個方法每次成本與區間長度成正比。"
   }
  ],
  "answer": 1,
  "explanation": "先建立 n+1 格前綴和，prefix[0]=0，查詢一律用 prefix[r]-prefix[l]。空區間也自然得到 0。",
  "hint": "查詢的兩個端點已經指定，不需要搜尋邊界。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-hash-model",
  "chapter": "chapter-03",
  "lesson": "c03-hash-model",
  "skill": "雜湊與鍵相等",
  "difficulty": 2,
  "type": "choice",
  "prompt": "兩個不同字串落在雜湊表同一個槽位。查詢時，如何分辨它們？",
  "choices": [
   {
    "text": "槽位相同就回傳第一筆",
    "feedback": "這會把碰撞的不同鍵當成同一個鍵。"
   },
   {
    "text": "刪掉較晚插入的字串",
    "feedback": "刪掉有效資料會違反字典保存兩個不同鍵的需求。"
   },
   {
    "text": "沿碰撞處理結構查找，再比較實際鍵",
    "feedback": "槽位用來縮小候選；鍵的相等規則決定是不是同一筆。"
   }
  ],
  "answer": 2,
  "explanation": "鍵必須同時滿足雜湊與相等規則。可變物件若改變用於相等的內容，會破壞查詢依據。",
  "hint": "相同槽位是否足以辨認整個字串？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-existence",
  "chapter": "chapter-03",
  "lesson": "c03-existence",
  "skill": "重複事件順序",
  "difficulty": 1,
  "type": "number",
  "prompt": "從左到右掃描 [6,2,8,2,6]，遇到第一個已出現的值立即回傳。答案是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "第二次看到 2 時就停止，此時 6 還沒第二次出現。題目依第二次出現的時間選答案，不是依數值大小。",
  "hint": "依序把讀過的值放進 set。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-frequency",
  "chapter": "chapter-03",
  "lesson": "c03-frequency",
  "skill": "頻率與配對",
  "difficulty": 2,
  "type": "number",
  "prompt": "目前已看過 4 個值為 7 的元素，再讀到一個 7，會新增幾個相等元素配對？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "新元素能各自配上前面的 4 個 7，新增 4 對。更新後總共有 5 個 7，累計配對為 5*4/2=10。",
  "hint": "新增的一端固定為目前元素。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-complement",
  "chapter": "chapter-03",
  "lesson": "c03-complement",
  "skill": "兩數和與歷史",
  "difficulty": 1,
  "type": "number",
  "prompt": "[3,3] 要找和為 6 的兩個不同索引。掃描第二個 3 時，先查 target-x，再存目前索引，應找到哪個較早索引？",
  "answer": 0,
  "tolerance": 0,
  "explanation": "第一個 3 位於索引 0，因此第二個 3 可以配上它。若先存目前索引，可能回傳自己與自己。",
  "hint": "字典查詢時應只保存較早的位置。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-value-choice",
  "chapter": "chapter-03",
  "lesson": "c03-value-choice",
  "skill": "前綴歷史選擇",
  "difficulty": 2,
  "type": "choice",
  "prompt": "求最長和為 k 的子陣列，同一個前綴和出現在索引 2 與 8。為了讓未來區間最長，字典應保留哪個位置？",
  "choices": [
   {
    "text": "索引 2",
    "feedback": "未來右端固定時，越早的左前綴會產生越長區間。"
   },
   {
    "text": "索引 8",
    "feedback": "較晚的位置會縮短區間，適合另一種最短區間目標。"
   },
   {
    "text": "兩個索引的平均 5",
    "feedback": "平均位置不一定真的有這個前綴和，會製造不存在的區間。"
   }
  ],
  "answer": 0,
  "explanation": "區間長度等於右端位置減左前綴位置；固定右端，保存最早出現的位置即可。",
  "hint": "把右端固定為 12，比較 12-2 與 12-8。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-unique-window",
  "chapter": "chapter-03",
  "lesson": "c03-unique-window",
  "skill": "不重複字串",
  "difficulty": 2,
  "type": "number",
  "prompt": "掃描字串 \"abba\"，讀到最後一個 a 時，left 已為 2，前一個 a 的索引是 0。更新 left=max(left,last[a]+1) 後是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "max(2,1)=2。left 若退回 1，視窗會重新包含兩個 b，破壞不重複條件。",
  "hint": "左界只能前進，不能被很早的重複字元拉回。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c03-composite",
  "chapter": "chapter-03",
  "lesson": "c03-composite",
  "skill": "組合狀態鍵",
  "difficulty": 3,
  "type": "choice",
  "prompt": "網格搜尋中，同一格可帶不同數量的剩餘破牆次數。visited 只記 (row,col) 會漏解，應補哪個資訊？",
  "choices": [
   {
    "text": "走到目前格子的完整路徑文字",
    "feedback": "完整路徑遠超決定未來所需的資訊，狀態會快速膨脹。"
   },
   {
    "text": "目前節點的顏色名稱",
    "feedback": "無關於後續可行動作的欄位不能修補漏解。"
   },
   {
    "text": "剩餘破牆次數",
    "feedback": "位置相同而剩餘能力不同，未來能走的邊也不同。"
   }
  ],
  "answer": 2,
  "explanation": "狀態鍵要包含會改變後續可行選項的資訊。也可用支配關係，只保留同位置下更好的資源狀態。",
  "hint": "同一格，還能破牆一次與已用完，後續走法相同嗎？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c03-exercises",
  "chapter": "chapter-03",
  "lesson": "c03-exercises",
  "skill": "前綴與整除",
  "difficulty": 2,
  "type": "number",
  "prompt": "[2,3,1] 有幾個非空連續子陣列，總和能被 3 整除？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "各非空區間總和為 2、5、6、3、4、1，只有 [2,3,1] 與 [3] 符合，共 2 段。前綴餘數 [0,2,2,0] 中兩組相同餘數各貢獻一對。",
  "hint": "先列前綴和 [0,2,5,6] 的餘數。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c04-model",
  "chapter": "chapter-04",
  "lesson": "c04-model",
  "skill": "節點身分",
  "difficulty": 1,
  "type": "choice",
  "prompt": "a 與 b 是兩個各自建立的節點，value 都是 5。要刪除指定節點 a，定位時應依哪個條件？",
  "choices": [
   {
    "text": "找到第一個 value=5 的節點",
    "feedback": "它可能是 b，會刪錯節點。"
   },
   {
    "text": "指標是否指向 a 本身",
    "feedback": "不同節點可以有相同的值，指定節點的操作要依物件身分。"
   },
   {
    "text": "找到最後一個 value=5 的節點",
    "feedback": "值的最後位置同樣無法確定是不是 a。"
   }
  ],
  "answer": 1,
  "explanation": "節點的 value 描述資料；節點身分描述一個特定位置。若規格改成刪除所有 5，才改以 value 篩選。",
  "hint": "題目指定的是節點，還是所有相同數值？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c04-dummy-gap",
  "chapter": "chapter-04",
  "lesson": "c04-dummy-gap",
  "skill": "固定距離指標",
  "difficulty": 1,
  "type": "number",
  "prompt": "串列 10→20→30→40→50，要刪除倒數第 2 個節點。被刪除節點的值是多少？",
  "answer": 40,
  "tolerance": 0,
  "explanation": "倒數第 1 個是 50，第 2 個是 40。dummy 可讓刪頭與刪中間節點使用同一種改 next 的方式。",
  "hint": "從尾端依序數第 1、2 個。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c04-merge",
  "chapter": "chapter-04",
  "lesson": "c04-merge",
  "skill": "合併與穩定順序",
  "difficulty": 2,
  "type": "choice",
  "prompt": "合併兩條已排序串列 L、R，值相同時希望 L 的節點先出現。比較條件應如何寫？",
  "choices": [
   {
    "text": "若 L.value <= R.value 就取 L",
    "feedback": "等號交給 L，平手次序便符合規格。"
   },
   {
    "text": "若 L.value < R.value 就取 L，否則取 R",
    "feedback": "相等時會先取 R，打破指定順序。"
   },
   {
    "text": "相等時直接丟棄 R",
    "feedback": "合併應保留兩個元素，丟棄會改變輸出數量。"
   }
  ],
  "answer": 0,
  "explanation": "每次接上一個較小的節點，同時保留尚未處理兩條尾段的入口。相等時的分支決定穩定性。",
  "hint": "把兩個頭都設成 4，走一次條件分支。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c04-practice",
  "chapter": "chapter-04",
  "lesson": "c04-practice",
  "skill": "回文串列與還原",
  "difficulty": 2,
  "type": "choice",
  "prompt": "回文檢查先反轉串列後半段，完成比較後還要讓呼叫端繼續使用原串列。回傳前應做什麼？",
  "choices": [
   {
    "text": "只把布林答案回傳就好",
    "feedback": "後半段仍被反轉，呼叫端讀到的結構已變。"
   },
   {
    "text": "再反轉後半段，接回原來的中點",
    "feedback": "這會還原先前為比較而改動的 next 關係。"
   },
   {
    "text": "把整條串列排序",
    "feedback": "排序改變原本的順序，也改變回文問題的語意。"
   }
  ],
  "answer": 1,
  "explanation": "若函式契約要求保留輸入，就在成功與失敗路徑都完成還原。先保存比較結果，再統一還原後回傳。",
  "hint": "比較失敗提早回傳時，哪一步容易被跳過？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c04-summary",
  "chapter": "chapter-04",
  "lesson": "c04-summary",
  "skill": "指標不變量",
  "difficulty": 1,
  "type": "choice",
  "prompt": "反轉迴圈目前 previous 指向已反轉段，current 指向未處理段。當 current 為空時，新串列的頭在哪裡？",
  "choices": [
   {
    "text": "原本的 head",
    "feedback": "原本的 head 已變成新串列尾端。"
   },
   {
    "text": "current",
    "feedback": "current 為空，回傳它會把整條串列入口丟掉。"
   },
   {
    "text": "previous",
    "feedback": "所有節點都已移入已反轉段，其入口就是新頭。"
   }
  ],
  "answer": 2,
  "explanation": "迴圈的兩段入口各有角色：previous 保存成果，current 保存剩餘工作。完成時只剩成果入口。",
  "hint": "拿兩節點串列 1→2 手走一次。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c05-operations",
  "chapter": "chapter-05",
  "lesson": "c05-operations",
  "skill": "LIFO 與 FIFO",
  "difficulty": 1,
  "type": "number",
  "prompt": "空佇列依序加入 A、B，取出一次，再加入 C。若用 FIFO，最後再取出的是哪個加入序號？A=1、B=2、C=3。",
  "answer": 2,
  "tolerance": 0,
  "explanation": "第一次取出 A，剩 B；加入 C 後次序是 B、C，所以再取出的是 B，也就是 2。",
  "hint": "先進入、尚未離開的元素在前面。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c05-brackets",
  "chapter": "chapter-05",
  "lesson": "c05-brackets",
  "skill": "括號匹配",
  "difficulty": 2,
  "type": "number",
  "prompt": "字串 \"([)]\" 從索引 0 開始掃描，第一次能確定括號不合法的索引是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "索引 2 是右小括號 )，但堆疊頂端是 [，種類不匹配。只比較左右括號總數會漏掉順序錯誤。",
  "hint": "右括號必須匹配最近尚未閉合的左括號。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c05-parsing",
  "chapter": "chapter-05",
  "lesson": "c05-parsing",
  "skill": "後序運算",
  "difficulty": 2,
  "type": "number",
  "prompt": "計算後序表達式 8 3 - 2 *，結果是多少？",
  "answer": 10,
  "tolerance": 0,
  "explanation": "先取出右運算元 3、左運算元 8，得到 8-3=5，再算 5*2=10。若減法左右顛倒會得到 -10。",
  "hint": "堆疊先彈出的是右運算元。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c05-practice",
  "chapter": "chapter-05",
  "lesson": "c05-practice",
  "skill": "指出括號錯誤",
  "difficulty": 2,
  "type": "number",
  "prompt": "字串 \"(()\" 掃描到結尾仍有未配對左括號。若堆疊存左括號索引，最後留下的索引是多少？",
  "answer": 0,
  "tolerance": 0,
  "explanation": "索引 2 的 ) 配對最近的索引 1 的 (，最後剩索引 0。保留索引才能指出錯誤位置。",
  "hint": "右括號只會消去頂端那個左括號。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c05-summary",
  "chapter": "chapter-05",
  "lesson": "c05-summary",
  "skill": "單調結構的攤銷成本",
  "difficulty": 2,
  "type": "choice",
  "prompt": "單調堆疊處理 n 個數字，內層 while 會彈出多個元素。為何總彈出次數仍不超過 n？",
  "choices": [
   {
    "text": "因為 while 的每一次條件都固定為 False",
    "feedback": "有時會連續彈出多個元素，條件並非固定失敗。"
   },
   {
    "text": "每個索引只入堆疊一次，彈出後不再加入",
    "feedback": "把工作按元素計算，每個元素最多支付一次彈出。"
   },
   {
    "text": "因為所有雙層迴圈都是 O(n)",
    "feedback": "雙層迴圈的成本要依總工作量分析，不能只看語法。"
   }
  ],
  "answer": 1,
  "explanation": "每個元素的生命週期只有一次入堆疊與最多一次出堆疊，所以總結構操作 O(n)。",
  "hint": "同一個被淘汰的索引還會再入列嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-model",
  "chapter": "chapter-06",
  "lesson": "c06-model",
  "skill": "圖的表示法",
  "difficulty": 1,
  "type": "number",
  "prompt": "無向圖有 5 條邊，用鄰接串列各在兩端加入一筆鄰居。所有鄰接串列的總長度是多少？",
  "answer": 10,
  "tolerance": 0,
  "explanation": "每條無向邊貢獻兩筆鄰接項目，所以 2E=10。分析走訪時，每條邊被掃描兩次仍是 O(E)。",
  "hint": "每一條邊有幾個端點要保存鄰居？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-dfs",
  "chapter": "chapter-06",
  "lesson": "c06-dfs",
  "skill": "DFS 的返回時刻",
  "difficulty": 2,
  "type": "number",
  "prompt": "樹根 A 的孩子依序為 B、C，B 的孩子是 D。後序走訪為 D、B、C、A。C 是第幾個輸出的節點？以 1 開始。",
  "answer": 3,
  "tolerance": 0,
  "explanation": "後序在所有孩子完成後處理自己，因此順序 D、B、C、A，C 是第 3 個。子樹大小與高度常在返回時合併。",
  "hint": "先完成 B 的整棵子樹，再進入 C。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-tree-bfs",
  "chapter": "chapter-06",
  "lesson": "c06-tree-bfs",
  "skill": "逐層走訪",
  "difficulty": 1,
  "type": "number",
  "prompt": "完全二元樹共有 7 個節點，根為第 0 層。BFS 處理第 2 層時，該層有幾個節點？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "三層分別有 1、2、4 個節點。處理一層前先保存當下 queue 長度，新加入的孩子留到下一層。",
  "hint": "每一層的孩子要等下一輪才一起處理。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-bst",
  "chapter": "chapter-06",
  "lesson": "c06-bst",
  "skill": "BST 祖先界限",
  "difficulty": 2,
  "type": "choice",
  "prompt": "根為 10，右孩子為 15，15 的左孩子為 6。每個節點只與直接父親比較會漏掉什麼？",
  "choices": [
   {
    "text": "15 必須等於 10",
    "feedback": "BST 使用大小順序，右孩子不需要等於父節點。"
   },
   {
    "text": "左孩子永遠不能有比它大的祖先",
    "feedback": "左孩子要小於其父節點，但仍須滿足更早祖先的上下界。"
   },
   {
    "text": "6 位於 10 的右子樹，卻小於 10",
    "feedback": "右子樹所有節點都必須大於 10，祖先下界要一路傳遞。"
   }
  ],
  "answer": 2,
  "explanation": "走到 6 時合法範圍是 (10,15)，6 落在範圍外。傳遞 lo、hi 可一次檢查全部祖先限制。",
  "hint": "沿根到 6 的每一步寫下允許範圍。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-graph-dfs",
  "chapter": "chapter-06",
  "lesson": "c06-graph-dfs",
  "skill": "圖走訪去重",
  "difficulty": 2,
  "type": "choice",
  "prompt": "A 連到 B、C，B 與 C 又都連到 D。迭代 DFS 在推入 D 前標記 visited，主要避免哪件事？",
  "choices": [
   {
    "text": "同一節點尚未處理就被不同鄰居重複推入",
    "feedback": "發現時標記，讓其他分支知道 D 已排入工作。"
   },
   {
    "text": "避免所有圖出現環",
    "feedback": "visited 管理走訪狀態，不會修改輸入圖的邊。"
   },
   {
    "text": "讓 DFS 一定找到最短路徑",
    "feedback": "堆疊順序仍可能先走長路，最少邊數通常用 BFS。"
   }
  ],
  "answer": 0,
  "explanation": "圖可能有環與多條抵達路徑。標記的時機決定工作清單是否重複加入同一狀態。",
  "hint": "尚未出堆疊的 D，能否又被另一條邊發現？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-implicit",
  "chapter": "chapter-06",
  "lesson": "c06-implicit",
  "skill": "網格隱含圖",
  "difficulty": 1,
  "type": "number",
  "prompt": "3×3 網格只能上下左右移動，沒有障礙。從 (0,0) 到 (2,2) 最少需要幾步？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "必須向下兩步、向右兩步，共 4 步。BFS 現場產生合法鄰居即可，不必先建立完整鄰接表。",
  "hint": "每一步只能改變一個座標 1。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-exercises",
  "chapter": "chapter-06",
  "lesson": "c06-exercises",
  "skill": "BFS 路徑回溯",
  "difficulty": 2,
  "type": "number",
  "prompt": "BFS parent 表為 parent[B]=A、parent[D]=B、parent[E]=D。從 A 到 E 的路徑有幾條邊？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "沿 parent 倒走 E→D→B→A，反轉得 A→B→D→E，四個節點、三條邊。",
  "hint": "路徑邊數比節點數少一。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c06-checklist",
  "chapter": "chapter-06",
  "lesson": "c06-checklist",
  "skill": "走訪選擇",
  "difficulty": 3,
  "type": "choice",
  "prompt": "有向圖邊權可為負，但已知沒有有向環。要求單一起點最短路，哪種處理順序能讓每條邊只鬆弛一次？",
  "choices": [
   {
    "text": "先拓樸排序，再依序鬆弛所有出邊",
    "feedback": "每個節點的前驅都已處理，負權重也不會產生回頭依賴。"
   },
   {
    "text": "把圖當成無權圖直接 BFS",
    "feedback": "BFS 依邊數排序，無法處理不同權重。"
   },
   {
    "text": "只按節點名稱排序",
    "feedback": "名稱與相依方向沒有必然關係。"
   }
  ],
  "answer": 0,
  "explanation": "DAG 的拓樸順序給出最短路 DP 的相依順序，總時間 O(V+E)。先確認無環，才使用這個順序。",
  "hint": "節點更新前，所有可能前驅是否都完成了？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c07-shape",
  "chapter": "chapter-07",
  "lesson": "c07-shape",
  "skill": "堆積索引",
  "difficulty": 1,
  "type": "number",
  "prompt": "零起算陣列表示二元堆積，索引 4 的左孩子索引是多少？",
  "answer": 9,
  "tolerance": 0,
  "explanation": "左孩子是 2i+1=9，右孩子是 2i+2=10；使用前還要確認索引小於堆積長度。",
  "hint": "零起算公式與一開始為 1 的公式不同。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c07-repair",
  "chapter": "chapter-07",
  "lesson": "c07-repair",
  "skill": "堆積修復",
  "difficulty": 2,
  "type": "choice",
  "prompt": "最小堆積刪掉根後，把最後一個值移到根。下一步應如何修復？",
  "choices": [
   {
    "text": "固定與左孩子交換",
    "feedback": "右孩子可能更小，交換後仍可能破壞堆積條件。"
   },
   {
    "text": "只把根與最後一個值再交換一次",
    "feedback": "最後位置已刪除，也沒有修復向下的大小關係。"
   },
   {
    "text": "與兩個孩子中較小的比較，必要時向下交換",
    "feedback": "選較小孩子才能讓父節點同時不大於兩個孩子。"
   }
  ],
  "answer": 2,
  "explanation": "移來的值可能比孩子大，需要 sift-down。每次沿一層下降，最多走堆積高度 O(log n)。",
  "hint": "假設兩個孩子分別是 7、3，應先與誰換？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c07-topk",
  "chapter": "chapter-07",
  "lesson": "c07-topk",
  "skill": "Top K 的邊界",
  "difficulty": 2,
  "type": "number",
  "prompt": "維持最大 3 個值的最小堆積目前包含 [5,8,9]。讀到 7 後，三個候選中的最小值是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "5 被新值 7 淘汰，保留 7、8、9，根成為 7。根代表目前入選門檻。",
  "hint": "新候選大於根時，根不再屬於最大的三個。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c07-merge",
  "chapter": "chapter-07",
  "lesson": "c07-merge",
  "skill": "多路合併",
  "difficulty": 1,
  "type": "number",
  "prompt": "合併 4 條已排序串流，每條都有資料。堆積只保留各串流下一筆，初始堆積最多幾筆？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "每條串流只放一個頭，共 4 筆。取出後只補入同一條串流的新頭，因此工作堆積一直是 O(k)。",
  "hint": "堆積保存的是各隊伍前端，不是全部資料。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c07-practice",
  "chapter": "chapter-07",
  "lesson": "c07-practice",
  "skill": "不同值排名",
  "difficulty": 2,
  "type": "number",
  "prompt": "資料 [9,9,8,7,7,6] 中，第 3 個不同的最大值是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "不同值降序是 9、8、7、6，因此答案是 7。若把重複值各算一次，第 3 大元素才是 8。",
  "hint": "先按題目要求排除重複的值。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c07-summary",
  "chapter": "chapter-07",
  "lesson": "c07-summary",
  "skill": "排序與有限候選",
  "difficulty": 2,
  "type": "choice",
  "prompt": "一千萬筆數據只要前 10 大，資料逐筆抵達。哪種額外儲存與處理方式最合適？",
  "choices": [
   {
    "text": "大小 10 的最小堆積，掃一筆更新一次",
    "feedback": "候選只需 O(10) 空間，每次更新最多 O(log 10)。"
   },
   {
    "text": "每次收到一筆就排序全部歷史資料",
    "feedback": "每次重排大量不會入選的舊資料，重複工作很多。"
   },
   {
    "text": "大小 10 的最大堆積，每次刪掉最大值",
    "feedback": "會淘汰最應保留的值，方向與 Top K 目標相反。"
   }
  ],
  "answer": 0,
  "explanation": "最大的 k 個值，用最小堆積暴露最容易被淘汰的候選。總時間 O(n log k)，額外空間 O(k)。",
  "hint": "你最需要快速拿到的是最好候選，還是最弱候選？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-choice",
  "chapter": "chapter-08",
  "lesson": "c08-choice",
  "skill": "貪婪目標",
  "difficulty": 2,
  "type": "choice",
  "prompt": "安排互不重疊活動，要讓活動數量最多。哪個排序規則能直接搭配交換論證？",
  "choices": [
   {
    "text": "活動收益由高到低",
    "feedback": "收益與數量是不同目標，高收益活動可能佔用整天。"
   },
   {
    "text": "結束時間由早到晚",
    "feedback": "早結束留下的後續時間至少和其他第一場一樣多。"
   },
   {
    "text": "開始時間由早到晚",
    "feedback": "最早開始的活動可能最晚才結束，擋住許多短活動。"
   }
  ],
  "answer": 1,
  "explanation": "先把最佳化目標寫成活動數量，再證明選最早結束活動不會減少後續能選的數量。",
  "hint": "第一場留下多少可用時間，決定後續選項。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-intervals",
  "chapter": "chapter-08",
  "lesson": "c08-intervals",
  "skill": "活動選擇",
  "difficulty": 2,
  "type": "number",
  "prompt": "半開區間 [0,2)、[1,3)、[2,4)、[4,6) 最多可安排幾場？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "可選 [0,2)、[2,4)、[4,6)，共三場。前一場結束點與下一場開始點相同時不重疊。",
  "hint": "按結束時間選，下一場 start>=last_end。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-proof",
  "chapter": "chapter-08",
  "lesson": "c08-proof",
  "skill": "交換論證",
  "difficulty": 3,
  "type": "choice",
  "prompt": "某個最優活動方案第一場在時間 8 結束，貪婪選出的第一場在時間 5 結束。用貪婪第一場替換原第一場，為何後續仍能接上？",
  "choices": [
   {
    "text": "原本後續開始時間至少為 8，也一定不早於 5",
    "feedback": "較早結束的替換不會與任何原本後續活動衝突。"
   },
   {
    "text": "因為較短活動一定比較賺錢",
    "feedback": "題目目標是數量，收益沒有出現在假設裡。"
   },
   {
    "text": "因為所有活動的長度都相同",
    "feedback": "交換論證不需要相同長度，依賴的是結束時間。"
   }
  ],
  "answer": 0,
  "explanation": "把最優解的第一個選擇換成貪婪選擇，仍能保持可行與相同活動數。接著對剩餘活動重複同一論證。",
  "hint": "原本第一場後能開始的活動，現在會被更早結束阻擋嗎？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c08-waiting",
  "chapter": "chapter-08",
  "lesson": "c08-waiting",
  "skill": "最短工作優先",
  "difficulty": 2,
  "type": "number",
  "prompt": "三個工作執行時間為 2、5、1，全部在時間 0 抵達。單機且不可中斷，為最小化總等待時間應先做短工作；總等待時間是多少？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "順序 1、2、5，等待時間分別 0、1、3，合計 4。把最後完成時間也加進來會算成另一個指標。",
  "hint": "等待時間只計每個工作開始以前的時間。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-frontier",
  "chapter": "chapter-08",
  "lesson": "c08-frontier",
  "skill": "可達最遠邊界",
  "difficulty": 2,
  "type": "number",
  "prompt": "Jump Game 陣列 [2,3,1,1,4]，零起算。處理索引 1 時，原本 farthest=2，更新後 farthest 是多少？",
  "answer": 4,
  "tolerance": 0,
  "explanation": "索引 1 可往前跳最多 3 格，到 1+3=4；更新 max(2,4)=4。只需保存已可達位置能到的最遠界限。",
  "hint": "用索引加該位置可跳距離，與舊值取較大者。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-practice",
  "chapter": "chapter-08",
  "lesson": "c08-practice",
  "skill": "交換與總完成時間",
  "difficulty": 2,
  "type": "number",
  "prompt": "兩工作 A=5、B=2，皆在時間 0 抵達。A→B 的總完成時間為 12，B→A 為 9。短工作優先讓總完成時間減少多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "A→B 完成時刻 5、7，總和 12；B→A 是 2、7，總和 9，減少 3。最後完工時間相同，但前面工作的等待縮短。",
  "hint": "分別加總每個工作完成的時刻。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c08-checklist",
  "chapter": "chapter-08",
  "lesson": "c08-checklist",
  "skill": "改目標後重驗規則",
  "difficulty": 3,
  "type": "choice",
  "prompt": "活動有不同收益，現在要求總收益最大。原本最早結束優先的規則應如何處理？",
  "choices": [
   {
    "text": "原規則已對數量最優，所以收益也一定最優",
    "feedback": "不同目標會改變交換後的品質，原證明不再適用。"
   },
   {
    "text": "建立加權活動反例，改用按相容前驅的 DP 比較取捨",
    "feedback": "某個較晚結束的高收益活動可能勝過多場低收益活動。"
   },
   {
    "text": "只保留收益最高的單一活動",
    "feedback": "多個相容活動的總收益仍可能更大。"
   }
  ],
  "answer": 1,
  "explanation": "例如兩個收益 1 的短活動與一個收益 10 的跨越活動，數量目標選兩個，收益目標選跨越活動。",
  "hint": "交換第一場時，是否仍能保持總收益不下降？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c09-invariant",
  "chapter": "chapter-09",
  "lesson": "c09-invariant",
  "skill": "半開二分不變量",
  "difficulty": 2,
  "type": "number",
  "prompt": "lower_bound 的候選區間是 [lo,hi)=[2,7)，mid=(lo+hi)//2=4。已知 a[4]<target，新的 lo 是多少？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "索引 4 及左側都太小，因此 lo=mid+1=5。若寫 lo=mid，在只剩一格時可能不前進。",
  "hint": "mid 這格已確定不符合，是否還要留下？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c09-example-bounds",
  "chapter": "chapter-09",
  "lesson": "c09-example-bounds",
  "skill": "上下界",
  "difficulty": 2,
  "type": "number",
  "prompt": "有序陣列 [2,2,2,5,8]，upper_bound(2) 的零起算索引是多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "upper_bound 找第一個嚴格大於 2 的位置，是索引 3 的 5。lower_bound(2) 則是 0。",
  "hint": "相等的值在這題要被排除到左邊。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c09-python",
  "chapter": "chapter-09",
  "lesson": "c09-python",
  "skill": "二分搜尋與插入成本",
  "difficulty": 2,
  "type": "choice",
  "prompt": "Python 已排序 list 有 n 筆，用 bisect 找插入位置再呼叫 list.insert。一次完整操作最壞成本是多少？",
  "choices": [
   {
    "text": "O(log n)",
    "feedback": "這只計了找位置，漏掉 list.insert 的搬移。"
   },
   {
    "text": "O(n)",
    "feedback": "找位置 O(log n)，插入最壞需要搬移 n 個參照。"
   },
   {
    "text": "O(1)",
    "feedback": "任意位置插入不具備尾端 append 的成本。"
   }
  ],
  "answer": 1,
  "explanation": "總成本將搜尋與移動相加：O(log n+n)=O(n)。持續大量插入時，依需求選平衡樹或批次排序合併。",
  "hint": "插在最前面時，原本的元素要怎麼挪開？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c09-predicate",
  "chapter": "chapter-09",
  "lesson": "c09-predicate",
  "skill": "單調判定",
  "difficulty": 1,
  "type": "number",
  "prompt": "候選 0…7 的 feasible 為 [False,False,False,False,False,True,True,True]。first_true 應回傳多少？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "第一個 True 在索引 5。二分搜尋保留 False/True 分界，並允許整段為 False 時回傳尾後位置。",
  "hint": "找的是第一個成立的位置，不是任意一個 True。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c09-example-capacity",
  "chapter": "chapter-09",
  "lesson": "c09-example-capacity",
  "skill": "答案空間搜尋",
  "difficulty": 3,
  "type": "number",
  "prompt": "貨物 [3,2,2,4,1,4] 依序裝運、不可拆分，必須在 3 天內送完。最小每日容量是多少？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "容量 6 可分 [3,2]、[2,4]、[1,4]；容量 5 需 [3,2]、[2]、[4,1]、[4] 共4天。單調性使6成為第一個可行容量。",
  "hint": "同一天依序塞到下一件會超過容量時才換天。",
  "minutes": 4
 },
 {
  "id": "dsa-check-c09-pitfalls",
  "chapter": "chapter-09",
  "lesson": "c09-pitfalls",
  "skill": "不存在的邊界",
  "difficulty": 2,
  "type": "number",
  "prompt": "陣列 [1,4,7] 中 lower_bound(9) 應回傳多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "所有值都小於 9，插入位置為 n=3。這是合法答案，讀 a[3] 前要先判斷索引是否在陣列內。",
  "hint": "半開區間允許尾後位置成為插入點。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c09-practice",
  "chapter": "chapter-09",
  "lesson": "c09-practice",
  "skill": "二分完成時間",
  "difficulty": 3,
  "type": "number",
  "prompt": "兩台機器每 2、3 秒各完成一件工作，從時間 0 同時開始。最少幾秒能完成總共 5 件？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "t=5 時完成 floor(5/2)+floor(5/3)=3件；t=6 時完成3+2=5件。每台的完成件數相加構成單調判定。",
  "hint": "在時間 t，各台已做完 t//period 件。",
  "minutes": 4
 },
 {
  "id": "dsa-check-c09-checklist",
  "chapter": "chapter-09",
  "lesson": "c09-checklist",
  "skill": "查詢成本組合",
  "difficulty": 2,
  "type": "choice",
  "prompt": "對容量做二分，候選範圍大小為 R，每次可行性判定掃 n 件貨物。總時間是哪一個？",
  "choices": [
   {
    "text": "O(n log R)",
    "feedback": "做 O(log R) 次判定，每次 O(n)。"
   },
   {
    "text": "O(log n)",
    "feedback": "候選是容量範圍，不是貨物索引，而且每次判定會掃資料。"
   },
   {
    "text": "O(n+log R)",
    "feedback": "判定掃描與二分輪次是重複關係，需要相乘。"
   }
  ],
  "answer": 0,
  "explanation": "答案空間二分的成本由候選縮小輪數乘上判定成本。能快算 feasible 才能加快整體搜尋。",
  "hint": "二分每走一輪，是否都重做一次掃描？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c10-generation",
  "chapter": "chapter-10",
  "lesson": "c10-generation",
  "skill": "組合與排列",
  "difficulty": 2,
  "type": "number",
  "prompt": "從 4 個不同元素選 2 個，不考慮順序，共幾組？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "共有 C(4,2)=6 組；依序選且不限制索引會得到4*3=12個排列，把每組算兩次。",
  "hint": "強制下一個索引大於上一個索引。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c10-pruning",
  "chapter": "chapter-10",
  "lesson": "c10-pruning",
  "skill": "剪枝條件",
  "difficulty": 2,
  "type": "choice",
  "prompt": "正整數候選已排序。回溯目前總和加上下個候選就超過 target，且往後只會更大，此時怎麼做？",
  "choices": [
   {
    "text": "只跳過這個值，再逐一試所有更大值",
    "feedback": "這些分支已知不可能達標，會重做無效工作。"
   },
   {
    "text": "加入這個值再清空整條路徑",
    "feedback": "清空會破壞上一層的選擇，失去正確的回溯狀態。"
   },
   {
    "text": "停止本層後續候選",
    "feedback": "排序與正值保證後面的候選也會超過，整段可剪去。"
   }
  ],
  "answer": 2,
  "explanation": "剪枝必須依賴可證明的下界；若候選允許負值，超過 target 可能再被拉回，條件要重推。",
  "hint": "後面的選項能不能讓總和變小？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c10-constraints",
  "chapter": "chapter-10",
  "lesson": "c10-constraints",
  "skill": "N 皇后限制",
  "difficulty": 1,
  "type": "number",
  "prompt": "皇后位於 (row,col)=(2,5)，使用 row-col 標記一組對角線，該標記值是多少？",
  "answer": -3,
  "tolerance": 0,
  "explanation": "2-5=-3。共享 row-col 或 row+col 的位置會互相攻擊；放入與移除時三組限制要一起更新。",
  "hint": "這題使用差值對角線，不是 row+col。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c10-cache",
  "chapter": "chapter-10",
  "lesson": "c10-cache",
  "skill": "可記憶化狀態",
  "difficulty": 3,
  "type": "choice",
  "prompt": "湊金額只問還有多少種做法，每種幣值可重複使用但組合不計順序。使用 (coin_index,remaining) 當快取鍵，為何要有 coin_index？",
  "choices": [
   {
    "text": "只為讓字典的鍵更長",
    "feedback": "鍵長度不是目的，必須保存會改變後續答案的狀態。"
   },
   {
    "text": "它決定後續還允許使用哪些幣值",
    "feedback": "remaining 相同而可選幣值集合不同，答案可能不同。"
   },
   {
    "text": "它直接等於答案的枚數",
    "feedback": "coin_index 是可選範圍，和最後使用幾枚不同。"
   }
  ],
  "answer": 1,
  "explanation": "兩段歷史只有在後續選擇與計數規則完全相同時才能合併。固定起始幣值索引也能避免排列重複計數。",
  "hint": "剩 4 元，但只允許 [2] 與允許 [1,2]，做法一樣嗎？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c10-exercises",
  "chapter": "chapter-10",
  "lesson": "c10-exercises",
  "skill": "重複元素生成",
  "difficulty": 2,
  "type": "number",
  "prompt": "對排序陣列 [1,1,2] 列舉不同子集合，包含空集合，共有幾組？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "1 可取0、1、2個，2可取0、1個，共3*2=6組。相同深度跳過重複候選，仍允許下一層取第二個1。",
  "hint": "按每種數字可取幾個計數。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c10-checklist",
  "chapter": "chapter-10",
  "lesson": "c10-checklist",
  "skill": "回溯狀態還原",
  "difficulty": 2,
  "type": "choice",
  "prompt": "在遞迴前執行 used.add(x) 與 path.append(x)。遞迴返回後哪組操作正確？",
  "choices": [
   {
    "text": "path.pop() 並 used.remove(x)",
    "feedback": "本層新增的兩個狀態都恢復，下一個兄弟分支看到原來現場。"
   },
   {
    "text": "只執行 path.pop()",
    "feedback": "used 殘留會錯誤禁止後續分支使用 x。"
   },
   {
    "text": "清空整個 used 與 path",
    "feedback": "會把祖先選擇也一併刪掉，破壞搜尋路徑。"
   }
  ],
  "answer": 0,
  "explanation": "進入與離開同一層要成對更新。只撤銷本層的變動，不動祖先的狀態。",
  "hint": "這一層進入時到底改了哪兩處？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-framework",
  "chapter": "chapter-11",
  "lesson": "c11-framework",
  "skill": "DP 狀態定義",
  "difficulty": 2,
  "type": "choice",
  "prompt": "dp[i] 定義為「前 i 個元素的最佳值」，資料共有 n 筆。空前綴與完整答案分別應在哪兩格？",
  "choices": [
   {
    "text": "dp[1] 與 dp[n-1]",
    "feedback": "這會遺失空前綴，完整答案也少考慮最後一筆。"
   },
   {
    "text": "dp[0] 與 dp[n]",
    "feedback": "前0個代表空集合，前n個涵蓋全部元素，通常配置n+1格。"
   },
   {
    "text": "兩者都在 dp[0]",
    "feedback": "除非輸入為空，空前綴與全部資料通常是不同狀態。"
   }
  ],
  "answer": 1,
  "explanation": "每格的語意決定陣列長度、基底值與答案位置。用 i 表示數量時，最後一個元素的索引為 i-1。",
  "hint": "狀態中的 i 是數量，還是最後索引？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-memo",
  "chapter": "chapter-11",
  "lesson": "c11-memo",
  "skill": "記憶化重複子問題",
  "difficulty": 2,
  "type": "number",
  "prompt": "F(0)=0、F(1)=1，F(n)=F(n-1)+F(n-2)。計算 F(6) 時，若每個 n 的結果都快取，最多有幾種不同參數值需要計算？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "參數範圍只有0、1、2、3、4、5、6，共7種狀態。呼叫可能重複到達某些參數，但快取可直接回傳。",
  "hint": "數不同的狀態，不是遞迴樹上的呼叫次數。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-multidimensional",
  "chapter": "chapter-11",
  "lesson": "c11-multidimensional",
  "skill": "兩字串 DP",
  "difficulty": 2,
  "type": "number",
  "prompt": "字串 \"abc\" 與 \"ac\" 的最長共同子序列長度是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "共同子序列 \"ac\" 長度2，允許略過b但保留順序。若題目改成共同連續子字串，則答案只有1。",
  "hint": "子序列可以跳過字元，仍需維持先後。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-matrix",
  "chapter": "chapter-11",
  "lesson": "c11-matrix",
  "skill": "網格 DP",
  "difficulty": 2,
  "type": "number",
  "prompt": "沒有障礙的 3×3 網格，從左上到右下只能向右或向下，每次一格。共有幾條路？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "共走2次右、2次下，排列方式C(4,2)=6。DP 每格累加上方與左方的路數，起點設1。",
  "hint": "填出第一列與第一行均為1的表。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-state-machine",
  "chapter": "chapter-11",
  "lesson": "c11-state-machine",
  "skill": "狀態機 DP",
  "difficulty": 3,
  "type": "choice",
  "prompt": "股票交易 DP 每天由「昨天持有」與「昨天空手」更新。若規定賣出後隔天不能買，應新增什麼狀態？",
  "choices": [
   {
    "text": "只保留昨天的最高總利潤",
    "feedback": "最高利潤可能來自不同持有資格，無法直接決定今天動作。"
   },
   {
    "text": "把價格先排序",
    "feedback": "排序改變時間順序，破壞可交易的先後條件。"
   },
   {
    "text": "冷卻狀態或等價的前一天賣出資訊",
    "feedback": "今天是否能買依賴昨天是否賣出，狀態需保存這項資格。"
   }
  ],
  "answer": 2,
  "explanation": "狀態是對未來行動資格的摘要。持有、可買、冷卻三種資格可清楚表達合法轉移。",
  "hint": "同樣沒有股票，昨天剛賣與很久沒交易，今天可買嗎？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c11-state-audit",
  "chapter": "chapter-11",
  "lesson": "c11-state-audit",
  "skill": "狀態是否足夠",
  "difficulty": 3,
  "type": "choice",
  "prompt": "找最短路但最多只能使用 k 條邊。若 dp 只保存每個節點最便宜成本，會漏掉哪種候選？",
  "choices": [
   {
    "text": "成本稍高但剩餘邊數更多的路徑",
    "feedback": "它可能仍能到終點，較便宜卻用光邊數的路徑做不到。"
   },
   {
    "text": "所有成本為0的路徑",
    "feedback": "0成本本身沒有造成狀態不足，關鍵是剩餘資源。"
   },
   {
    "text": "只有節點名稱不同的路徑",
    "feedback": "節點已在狀態內，真正遺漏的是使用的邊數。"
   }
  ],
  "answer": 0,
  "explanation": "可把狀態設為(已用邊數,節點)，每輪只讀上一輪；如此成本與可用步數一起保留。",
  "hint": "兩條到同一節點的路，剩餘行動次數相同嗎？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c11-exercises",
  "chapter": "chapter-11",
  "lesson": "c11-exercises",
  "skill": "不相鄰選取",
  "difficulty": 2,
  "type": "number",
  "prompt": "從 [2,7,9,3,1] 選數字，不能選相鄰位置，要讓總和最大。答案是多少？",
  "answer": 12,
  "tolerance": 0,
  "explanation": "選索引0、2、4的2+9+1=12。DP 每步比較略過目前值，或選目前值加前兩格最佳值。",
  "hint": "拿與不拿目前元素，各自依賴哪個前綴？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c11-checklist",
  "chapter": "chapter-11",
  "lesson": "c11-checklist",
  "skill": "DP 不可達值",
  "difficulty": 2,
  "type": "choice",
  "prompt": "最少硬幣數 DP，dp[0]=0，其他未到達金額應初始化為何？",
  "choices": [
   {
    "text": "全部設為0",
    "feedback": "0會被錯當成免費湊出任意金額，使轉移答案過小。"
   },
   {
    "text": "全部設為目前面額數",
    "feedback": "面額種類與湊出金額的最少枚數沒有這種直接關係。"
   },
   {
    "text": "正無限大，更新時取較小值",
    "feedback": "不可達不能冒充0枚，只有合法轉移才能把無限大降低。"
   }
  ],
  "answer": 2,
  "explanation": "初始化必須符合狀態語意：最小化問題的未達狀態用∞，計數問題的未達狀態常用0。",
  "hint": "無解的7元若放0，下一次轉移會誤以為什麼？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-process",
  "chapter": "chapter-12",
  "lesson": "c12-process",
  "skill": "工程解題流程",
  "difficulty": 2,
  "type": "choice",
  "prompt": "題目說找最快的路，但未說邊權是否相同。選 BFS 前，哪個條件直接決定算法能否使用？",
  "choices": [
   {
    "text": "每條邊的代價是否相等",
    "feedback": "BFS 最小化邊數；邊代價不同時最少邊數可能更貴。"
   },
   {
    "text": "節點名稱是否依字母排序",
    "feedback": "名稱不決定路徑成本，也不支持BFS最優性。"
   },
   {
    "text": "輸出是否用逗號分隔",
    "feedback": "格式影響回傳呈現，不決定最短路演算法。"
   }
  ],
  "answer": 0,
  "explanation": "把路徑成本、邊方向、負權重與規模納入契約，再選BFS、Dijkstra或Bellman–Ford。",
  "hint": "一條100元的邊與兩條1元的邊，哪條更快？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-selection",
  "chapter": "chapter-12",
  "lesson": "c12-selection",
  "skill": "沿用查詢結果",
  "difficulty": 3,
  "type": "choice",
  "prompt": "同一個有向無權圖有許多起點，都問到固定終點 T 的最短距離。怎樣一次處理全部起點？",
  "choices": [
   {
    "text": "只從任意起點做一次 BFS",
    "feedback": "它得到該起點往外的距離，無法涵蓋所有到T的方向。"
   },
   {
    "text": "反轉所有邊，從 T 做一次 BFS",
    "feedback": "原圖 s→T 的路徑與反圖 T→s 的邊數相同。"
   },
   {
    "text": "把所有邊當無向邊",
    "feedback": "會新增原本不能走的方向，得到不存在的路徑。"
   }
  ],
  "answer": 1,
  "explanation": "反圖把多起點固定終點問題，變成單一起點全目的地問題。建圖與BFS總成本O(V+E)。",
  "hint": "把每條路的方向反過來，路徑兩端會怎麼換？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c12-mock-window",
  "chapter": "chapter-12",
  "lesson": "c12-mock-window",
  "skill": "最多 K 種標籤",
  "difficulty": 2,
  "type": "number",
  "prompt": "序列 A,B,A,C,C，連續區間最多允許2種不同標籤。最長長度是多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "A,B,A與A,C,C都長3。長4的兩段都含A、B、C三種；縮窗時頻率歸零才減少種類數。",
  "hint": "不同種類與視窗長度是兩個不同計數。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-mock-route",
  "chapter": "chapter-12",
  "lesson": "c12-mock-route",
  "skill": "無權路徑",
  "difficulty": 2,
  "type": "number",
  "prompt": "無向邊 A–B、A–C、B–D、C–E、E–D。從A到D最少搭幾段？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "A→B→D共2段，另一條A→C→E→D為3段。BFS在第二層即可找到D。",
  "hint": "按離A的層數逐層展開。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-templates",
  "chapter": "chapter-12",
  "lesson": "c12-templates",
  "skill": "模板不變量",
  "difficulty": 2,
  "type": "choice",
  "prompt": "二分模板是 [lo,hi)，若把 hi 改成 n-1，卻仍保留 while lo<hi 與 hi=mid，最主要風險是什麼？",
  "choices": [
   {
    "text": "變數名稱變短所以比較慢",
    "feedback": "名稱長短不會修補或破壞搜尋邏輯。"
   },
   {
    "text": "最後一格與尾後答案的語意改變，原不變量失效",
    "feedback": "邊界定義改變後必須一起重推初始值、更新與返回條件。"
   },
   {
    "text": "所有搜尋結果必定都變成0",
    "feedback": "部分案例仍會通過，尤其容易讓邊界缺陷被忽略。"
   }
  ],
  "answer": 1,
  "explanation": "模板的價值在於每一行延續同一個候選範圍定義。先用空陣列與答案為n的案例檢查。",
  "hint": "hi 表示最後候選，還是候選區間之外？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-practice",
  "chapter": "chapter-12",
  "lesson": "c12-practice",
  "skill": "條件改變後重設計",
  "difficulty": 2,
  "type": "choice",
  "prompt": "原題找最長不重複子字串，改成『每個字元最多出現兩次』。哪項狀態最直接支援新限制？",
  "choices": [
   {
    "text": "只用set表示出現過沒有",
    "feedback": "set無法分辨一次與兩次，資訊不足。"
   },
   {
    "text": "遇到任何重複就清空視窗",
    "feedback": "合法視窗允許兩次，直接清空會漏掉更長答案。"
   },
   {
    "text": "視窗內各字元頻率，超過2時縮左界",
    "feedback": "頻率直接反映新規格，縮窗直到所有字元都不超過2。"
   }
  ],
  "answer": 2,
  "explanation": "從新規格推回需要保存的資訊。字元頻率比單純存在性多保留一次數量，正好支援新的上限。",
  "hint": "『出現過』足以判斷第2次與第3次嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c12-review",
  "chapter": "chapter-12",
  "lesson": "c12-review",
  "skill": "獨立重建解法",
  "difficulty": 2,
  "type": "choice",
  "prompt": "你已看過雙指標答案，隔天重新寫時又卡在移動方向。哪個練習最能驗證理解？",
  "choices": [
   {
    "text": "關掉答案，選一個總和過大的小案例，說出為何可排除右端",
    "feedback": "能重建排除理由，才有依據決定移動方向。"
   },
   {
    "text": "把變數名稱背成固定順序",
    "feedback": "名稱記憶無法判斷新題的單調條件。"
   },
   {
    "text": "只重跑已通過的程式",
    "feedback": "執行舊答案不需要重新推導任何決策。"
   }
  ],
  "answer": 0,
  "explanation": "用小反例與不變量重建解法，再換一組輸入自己追蹤，能檢查記住的是原因還是表面步驟。",
  "hint": "每次移動指標，哪一批候選被證明不可能？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-trie",
  "chapter": "chapter-13",
  "lesson": "c13-trie",
  "skill": "字首與完整單字",
  "difficulty": 2,
  "type": "number",
  "prompt": "Trie 已插入 cat、car。查字首 ca 成功，但查完整單字 ca 應回傳 False。若再插入 ca，需要新增幾個字元節點？",
  "answer": 0,
  "tolerance": 0,
  "explanation": "c與a節點已存在，只需把a節點的終止標記設True。路徑存在與完整單字存在需分開判定。",
  "hint": "是否已經有走到ca的路徑？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-bits",
  "chapter": "chapter-13",
  "lesson": "c13-bits",
  "skill": "位元集合",
  "difficulty": 2,
  "type": "number",
  "prompt": "四個選項編號0到3，mask=5（二進位0101）。再加入編號1後，mask|1<<1 的十進位值是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "0101 OR 0010 = 0111，也就是7，表示0、1、2已選。新增用OR，切換才用XOR。",
  "hint": "編號1對應的是數值2那個位元。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-intervals",
  "chapter": "chapter-13",
  "lesson": "c13-intervals",
  "skill": "區間端點",
  "difficulty": 2,
  "type": "number",
  "prompt": "兩個閉區間 [1,3] 與 [3,5] 合併後，若計算包含的整數點數，共有幾個？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "合併為[1,5]，整數點1、2、3、4、5，共5個；共享端點3只算一次。",
  "hint": "閉區間的整數點數是right-left+1。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-mod",
  "chapter": "chapter-13",
  "lesson": "c13-mod",
  "skill": "快速冪",
  "difficulty": 2,
  "type": "number",
  "prompt": "計算 3^5 mod 7，答案是多少？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "3^2 mod7=2，3^4 mod7=4，再乘3得12 mod7=5。每次乘法後取餘數可維持較小中間值。",
  "hint": "把指數5拆成4+1。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-limited-stops",
  "chapter": "chapter-13",
  "lesson": "c13-limited-stops",
  "skill": "邊數受限最短路",
  "difficulty": 3,
  "type": "choice",
  "prompt": "要求最多2條邊的最短路，每輪鬆弛要新增最多一條邊。為何要讀舊距離陣列、寫新陣列？",
  "choices": [
   {
    "text": "因為負數不能放進同一個陣列",
    "feedback": "陣列能保存負數，問題是狀態所代表的邊數。"
   },
   {
    "text": "為了讓所有距離都相同",
    "feedback": "每個節點的最短成本通常不同，不應強制相同。"
   },
   {
    "text": "避免同一輪連續使用剛更新的距離，偷偷走多條邊",
    "feedback": "快照固定本輪起點只代表上一輪可達範圍。"
   }
  ],
  "answer": 2,
  "explanation": "同一輪的轉移必須使用同一時間版本，才能保持『最多增加一條邊』的狀態語意。",
  "hint": "一輪掃邊A→B、B→C、C→D時，能否連著傳到D？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c13-union-find",
  "chapter": "chapter-13",
  "lesson": "c13-union-find",
  "skill": "連通元件",
  "difficulty": 2,
  "type": "number",
  "prompt": "5個節點最初各自一組，依序union(0,1)、union(1,2)、union(0,2)、union(3,4)。最後共有幾組？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "前三次操作只有前兩次真正合併，第三次兩端已同組；最後合併3與4。組數5-3=2。",
  "hint": "只在兩個根不同時，連通組數才減一。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-exercises",
  "chapter": "chapter-13",
  "lesson": "c13-exercises",
  "skill": "工具整合",
  "difficulty": 2,
  "type": "choice",
  "prompt": "一串連線只會新增，你要在每次新增後回答兩個節點是否連通。哪種組合最直接？",
  "choices": [
   {
    "text": "每次把所有邊刪掉重新排序",
    "feedback": "排序並不直接回答連通，還重複丟棄了有用狀態。"
   },
   {
    "text": "Union-Find保存元件，新增邊時union，查詢時比較root",
    "feedback": "它沿用已完成的合併結果，適合只新增的連通查詢。"
   },
   {
    "text": "每個節點只記一個鄰居",
    "feedback": "圖可能有多條邊，單一鄰居會丟失連通資訊。"
   }
  ],
  "answer": 1,
  "explanation": "路徑壓縮與按大小合併讓一串操作的攤銷成本很低；若允許刪邊，需另選離線或動態連通方法。",
  "hint": "更新是新增、刪除，還是兩者都有？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c13-checklist",
  "chapter": "chapter-13",
  "lesson": "c13-checklist",
  "skill": "批次與即時更新",
  "difficulty": 2,
  "type": "choice",
  "prompt": "先收到大量區間加值，全部更新結束後才需要每格最終值。哪種結構最省每次更新的工作？",
  "choices": [
   {
    "text": "每次更新都逐格加值",
    "feedback": "重疊區間會讓相同元素被反覆走訪。"
   },
   {
    "text": "每次更新後排序全部元素",
    "feedback": "排序破壞位置語意，也不會完成區間加值。"
   },
   {
    "text": "差分陣列，每次只改兩個端點，最後一次前綴掃描",
    "feedback": "每筆更新O(1)，全部結束後O(n)還原。"
   }
  ],
  "answer": 2,
  "explanation": "是否需要即時查詢，會改變資料結構選擇。這題可延後讀結果，所以差分正好利用批次條件。",
  "hint": "所有更新之間，有沒有人需要立即讀單點或區間和？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c14-sorting",
  "chapter": "chapter-14",
  "lesson": "c14-sorting",
  "skill": "穩定排序",
  "difficulty": 2,
  "type": "choice",
  "prompt": "訂單依到達次序是 A:2、B:1、C:2，冒號後為優先級。按優先級升序且穩定排序，結果是哪個？",
  "choices": [
   {
    "text": "B、A、C",
    "feedback": "A與C同分，穩定排序保留它們原本的先後。"
   },
   {
    "text": "B、C、A",
    "feedback": "分數順序正確，但同分的A與C被顛倒。"
   },
   {
    "text": "A、C、B",
    "feedback": "這是按分數降序，不符合升序需求。"
   }
  ],
  "answer": 0,
  "explanation": "排序鍵決定大順序，穩定性決定平手時是否延續先前順序。Python sorted 的穩定性可用於多欄排序。",
  "hint": "同分的兩筆，在輸入中誰先到？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c14-merge-sort",
  "chapter": "chapter-14",
  "lesson": "c14-merge-sort",
  "skill": "合併排序",
  "difficulty": 2,
  "type": "number",
  "prompt": "合併已排序陣列 [1,4,8] 與 [2,3,9]，只計兩邊都還有元素時的頭對頭比較，一共比較幾次？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "依序比較1/2、4/2、4/3、4/9、8/9，共5次；左邊耗盡後直接接上9。",
  "hint": "尾端整段複製不需要再比較兩個頭。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c14-counting-sort",
  "chapter": "chapter-14",
  "lesson": "c14-counting-sort",
  "skill": "計數排序",
  "difficulty": 2,
  "type": "number",
  "prompt": "輸入鍵 [2,0,2,1,0]，穩定計數排序後，鍵2的第一個輸出位置是多少？索引從0開始。",
  "answer": 3,
  "tolerance": 0,
  "explanation": "鍵0有2個、鍵1有1個，所以鍵2前面共有3筆，從索引3開始。前綴次數決定每組的輸出範圍。",
  "hint": "比2小的鍵一共有幾筆？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c14-bucket-sort",
  "chapter": "chapter-14",
  "lesson": "c14-bucket-sort",
  "skill": "桶排序分布",
  "difficulty": 2,
  "type": "choice",
  "prompt": "把 n 個值分到 n 個桶，但全部值都落進同一桶，再用插入排序處理每桶。最壞時間會如何？",
  "choices": [
   {
    "text": "退化到 O(n²)",
    "feedback": "那一個桶仍有n個值，插入排序最壞需二次比較與搬移。"
   },
   {
    "text": "一定維持 O(n)",
    "feedback": "線性期望依賴分布與桶負載，這個輸入不符合平均分散。"
   },
   {
    "text": "變成 O(log n)",
    "feedback": "沒有任何分治讓資料量每輪減半。"
   }
  ],
  "answer": 0,
  "explanation": "桶排序的效率取決於桶內元素數量。觀察分布或選擇有最壞保證的桶內排序，才能對應資料特性。",
  "hint": "只看最擁擠的那一桶，裡面還有多少筆？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c14-quickselect",
  "chapter": "chapter-14",
  "lesson": "c14-quickselect",
  "skill": "排名與選擇",
  "difficulty": 2,
  "type": "number",
  "prompt": "陣列 [8,1,5,3,5] 中，第4小元素是多少？重複值各自計數。",
  "answer": 5,
  "tolerance": 0,
  "explanation": "排序後[1,3,5,5,8]，第4小為5。Quickselect 可只進入包含目標名次的分區；三向分區能集中處理重複值。",
  "hint": "第4小是索引3，不是第4個不同的值。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c15-prime-sieve",
  "chapter": "chapter-15",
  "lesson": "c15-prime-sieve",
  "skill": "質數篩",
  "difficulty": 2,
  "type": "number",
  "prompt": "篩法處理質數 p=5 時，先前質數已標記較小倍數。從 p*p 開始劃記，第一個數是多少？",
  "answer": 25,
  "tolerance": 0,
  "explanation": "5*5=25；10、15、20都已含更小質因數而被處理。從平方開始可省去重複劃記。",
  "hint": "小於p*p的p倍數，另一個因數小於p。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c15-combinatorics",
  "chapter": "chapter-15",
  "lesson": "c15-combinatorics",
  "skill": "組合數",
  "difficulty": 2,
  "type": "number",
  "prompt": "7人中選3人組隊，不分職位與順序，共有幾種選法？",
  "answer": 35,
  "tolerance": 0,
  "explanation": "C(7,3)=7*6*5/(3*2*1)=35。若分隊長、副隊長等職位，才會把順序當成不同結果。",
  "hint": "先算依序選3人的排列，再除以每組內部排列。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c16-hash-function",
  "chapter": "chapter-16",
  "lesson": "c16-hash-function",
  "skill": "逐字累積雜湊",
  "difficulty": 2,
  "type": "number",
  "prompt": "自訂教學雜湊 h=(h*5+code)%11，初始h=0，字元A的code=1、B=2。字串AB的h是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "先讀A得到1，再讀B得到(1*5+2)%11=7。改變字元順序通常改變累積結果，但有限值域仍可能碰撞。",
  "hint": "每讀一個字元就先乘基底，再加編碼。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c16-suffix-array",
  "chapter": "chapter-16",
  "lesson": "c16-suffix-array",
  "skill": "後綴陣列",
  "difficulty": 2,
  "type": "number",
  "prompt": "字串 \"aba\" 的後綴按字典順序為 \"a\"、\"aba\"、\"ba\"。其起始索引順序是2、0、1。相鄰後綴最長共同前綴的最大長度是多少？",
  "answer": 1,
  "tolerance": 0,
  "explanation": "a與aba共同前綴為a，長度1；aba與ba沒有共同前綴。最大LCP為1，可對應重複子字串a。",
  "hint": "只需比較相鄰兩組後綴的開頭。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c17-randomized",
  "chapter": "chapter-17",
  "lesson": "c17-randomized",
  "skill": "公平洗牌",
  "difficulty": 2,
  "type": "choice",
  "prompt": "Fisher–Yates 從 i=n-1 往前，在每輪應從哪個範圍均勻抽 j 並交換？",
  "choices": [
   {
    "text": "0到i，含兩端",
    "feedback": "尚未固定的i+1個位置各有相同機會放到位置i。"
   },
   {
    "text": "永遠從0到n-1",
    "feedback": "會重新干擾已固定部分，這個交換流程一般不均勻。"
   },
   {
    "text": "固定選i-1",
    "feedback": "這是確定性相鄰交換，不會產生所有排列。"
   }
  ],
  "answer": 0,
  "explanation": "每輪只從尚未固定的位置選擇，任一特定排列的機率是1/n!。用完整小規模列舉可檢查分布。",
  "hint": "位置i固定後，後續應不應再碰它？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c17-probability",
  "chapter": "chapter-17",
  "lesson": "c17-probability",
  "skill": "期望線性",
  "difficulty": 2,
  "type": "number",
  "prompt": "5個獨立請求，每個有0.2機率失敗。失敗請求數的期望值是多少？",
  "answer": 1,
  "tolerance": 0,
  "explanation": "每個失敗指標的期望是0.2，總期望5*0.2=1。期望為1不表示每一批都恰有1個失敗。",
  "hint": "把5個0/1失敗指標的期望相加。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c18-segment-tree",
  "chapter": "chapter-18",
  "lesson": "c18-segment-tree",
  "skill": "動態區間和",
  "difficulty": 2,
  "type": "number",
  "prompt": "數列 [2,1,5,3]，把索引2的值指定為9後，查半開區間[1,4)總和是多少？",
  "answer": 13,
  "tolerance": 0,
  "explanation": "新數列[2,1,9,3]，查1+9+3=13。指定成9的增量是4，更新總和時別誤當加9。",
  "hint": "這次是賦值，不是把原值再加9。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c18-ordered-set",
  "chapter": "chapter-18",
  "lesson": "c18-ordered-set",
  "skill": "有序集合鄰居",
  "difficulty": 2,
  "type": "number",
  "prompt": "有序集合 {10,20,30,40} 刪除30後，lower_bound(21)應回傳哪個值？",
  "answer": 40,
  "tolerance": 0,
  "explanation": "刪除後為10、20、40，第一個不小於21的是40。平衡樹可在O(log n)時間完成刪除與查詢。",
  "hint": "lower_bound可回傳不完全相等的下一個值。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c19-euler",
  "chapter": "chapter-19",
  "lesson": "c19-euler",
  "skill": "每邊一次",
  "difficulty": 2,
  "type": "number",
  "prompt": "連通無向多重圖有6條邊且所有頂點度數為偶數。完整Euler迴路以頂點序列輸出時，序列長度是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "每走一條邊新增一個到達頂點，最前面還有起點，所以E+1=7。起點在尾端再次出現。",
  "hint": "頂點可以重訪，邊才要求各走一次。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c19-scc",
  "chapter": "chapter-19",
  "lesson": "c19-scc",
  "skill": "強連通分量",
  "difficulty": 2,
  "type": "number",
  "prompt": "有向邊 A→B、B→A、B→C、C→D、D→C。共有幾個強連通分量？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "{A,B}彼此可達，{C,D}也彼此可達；後者無路返回前者，因此分成2個SCC。縮點後只有一條向前的邊。",
  "hint": "互相可達需要兩個方向都有路。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c19-biconnected",
  "chapter": "chapter-19",
  "lesson": "c19-biconnected",
  "skill": "橋與平行邊",
  "difficulty": 3,
  "type": "choice",
  "prompt": "無向圖只有兩個節點，中間有兩條平行邊。移除其中一條邊後仍連通。DFS找橋時應如何處理父邊？",
  "choices": [
   {
    "text": "只跳過進入目前節點的那個邊ID",
    "feedback": "另一條平行邊是回到父節點的替代路，會降低low值。"
   },
   {
    "text": "跳過所有指向父節點的邊",
    "feedback": "會錯過平行替代路，把其中一條邊誤判為橋。"
   },
   {
    "text": "把平行邊先刪到只剩一條",
    "feedback": "會改變原圖抗斷邊性，造成不同問題。"
   }
  ],
  "answer": 0,
  "explanation": "圖的邊ID與節點ID各有角色。橋演算法要追蹤進入邊，才能正確處理多重圖。",
  "hint": "第二條邊能否在第一條刪除後維持連線？",
  "minutes": 4
 },
 {
  "id": "dsa-check-c19-bellman-ford",
  "chapter": "chapter-19",
  "lesson": "c19-bellman-ford",
  "skill": "負權重最短路",
  "difficulty": 2,
  "type": "number",
  "prompt": "邊 S→A=4、S→B=5、B→A=-3，沒有其他邊。S到A的最短距離是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "直接走成本4，經B為5-3=2，因此最短為2。Bellman–Ford會反覆讓較低成本沿邊傳遞。",
  "hint": "把每條可行路徑總成本分別算完。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c20-convex-hull",
  "chapter": "chapter-20",
  "lesson": "c20-convex-hull",
  "skill": "凸包共線",
  "difficulty": 2,
  "type": "number",
  "prompt": "點 (0,0)、(1,1)、(2,2)、(1,1) 全共線。若凸包只保留極端端點並去除重複，最後有幾個點？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "只留下(0,0)與(2,2)。中間點落在兩者線段上，不增加凸包的極端角點。",
  "hint": "題目是否要求保留邊上的所有點？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c21-doubly-linked",
  "chapter": "chapter-21",
  "lesson": "c21-doubly-linked",
  "skill": "雙向串列刪除",
  "difficulty": 2,
  "type": "choice",
  "prompt": "雙向串列 a↔b↔c，要刪掉b並保留a與c互通，哪組更新必要？",
  "choices": [
   {
    "text": "a.next=c 且 c.prev=a",
    "feedback": "前向與後向連結都要繞過b，才能維持雙向不變量。"
   },
   {
    "text": "只做 a.next=c",
    "feedback": "從c往回走仍會進入b，結構不一致。"
   },
   {
    "text": "只把 b.value 清空",
    "feedback": "節點仍留在串列裡，鏈結關係沒有改變。"
   }
  ],
  "answer": 0,
  "explanation": "刪除節點改的是相鄰節點的兩條連結。若用頭尾哨兵，邊界位置也能走相同流程。",
  "hint": "前向與後向走訪應看到同一組節點。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c21-iterator",
  "chapter": "chapter-21",
  "lesson": "c21-iterator",
  "skill": "迭代器狀態",
  "difficulty": 2,
  "type": "choice",
  "prompt": "迭代器的 has_next 被呼叫兩次後才呼叫 next。正確行為應是哪個？",
  "choices": [
   {
    "text": "每次has_next都跳過一個元素",
    "feedback": "呼叫端只是查詢，卻會漏掉資料。"
   },
   {
    "text": "兩次has_next都不消耗元素，next仍回傳原本下一筆",
    "feedback": "檢查可用性與消費元素要符合接口契約。"
   },
   {
    "text": "next重設到第一筆",
    "feedback": "next應推進迭代狀態，重設會造成重複輸出。"
   }
  ],
  "answer": 1,
  "explanation": "可用一格lookahead保存下一筆，has_next只檢查快取；next才消耗並更新。",
  "hint": "查詢是否存在下一筆，應改變位置嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c22-brainteaser",
  "chapter": "chapter-22",
  "lesson": "c22-brainteaser",
  "skill": "奇偶不變量",
  "difficulty": 2,
  "type": "number",
  "prompt": "每次操作都讓整數加2或減2，從7開始。若目標是0，是否可達？可達填1，不可達填0。",
  "answer": 0,
  "tolerance": 0,
  "explanation": "每次改變2，奇偶性維持不變；7是奇數而0是偶數，因此不可達。這個不變量一次排除所有操作序列。",
  "hint": "每一步會不會改變奇偶性？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c23-shell",
  "chapter": "chapter-23",
  "lesson": "c23-shell",
  "skill": "串流文字處理",
  "difficulty": 2,
  "type": "choice",
  "prompt": "輸入一行一筆ID，想輸出每個不同ID的次數。只用 uniq -c 會漏算分散重複值，原因是什麼？",
  "choices": [
   {
    "text": "uniq只合併相鄰相同列，需要先排序或用計數字典",
    "feedback": "相同ID若隔著其他列，不會被視為同一連續群組。"
   },
   {
    "text": "uniq永遠只處理第一行",
    "feedback": "它會處理全部輸入，限制在相鄰群組。"
   },
   {
    "text": "數字ID必須先轉成浮點數",
    "feedback": "文字相等即可辨識相同ID，轉浮點反而可能失去精度。"
   }
  ],
  "answer": 0,
  "explanation": "sort | uniq -c可統計所有ID；資料量大時要把外部排序的磁碟與時間成本也算進流程。",
  "hint": "A、B、A三行直接跑uniq，兩個A會相鄰嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c23-interactive",
  "chapter": "chapter-23",
  "lesson": "c23-interactive",
  "skill": "互動評測協定",
  "difficulty": 2,
  "type": "choice",
  "prompt": "程式輸出查詢後立即等評測器回覆，但查詢仍停在輸出緩衝區。應怎麼做？",
  "choices": [
   {
    "text": "一直增加查詢次數",
    "feedback": "對方尚未收到查詢，增加等待中的請求無法修正協定。"
   },
   {
    "text": "依協定在查詢行結尾換行並flush",
    "feedback": "評測器收到完整查詢才會回覆，flush讓緩衝內容立即送出。"
   },
   {
    "text": "把預期答案直接印出",
    "feedback": "答案需要依真實回覆判定，猜測會破壞互動流程。"
   }
  ],
  "answer": 1,
  "explanation": "互動程式要同時管理查詢次數、格式與送出時機。遇到終止或錯誤回覆依協定停止。",
  "hint": "另一端要先收到什麼，才有機會產生回覆？",
  "minutes": 2
 },
 {
  "id": "dsa-check-c24-enumeration",
  "chapter": "chapter-24",
  "lesson": "c24-enumeration",
  "skill": "搜尋空間估計",
  "difficulty": 2,
  "type": "number",
  "prompt": "8個開關各有開或關兩種狀態，完整列舉共有幾種組合？",
  "answer": 256,
  "tolerance": 0,
  "explanation": "每個開關兩種選擇，相乘為2^8=256。小規模完整列舉很適合當複雜解法的對照答案。",
  "hint": "把每個開關對應一個位元。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c25-bpe",
  "chapter": "chapter-25",
  "lesson": "c25-bpe",
  "skill": "BPE 合併",
  "difficulty": 2,
  "type": "number",
  "prompt": "目前token序列是 a,b,a,b,a,b；本輪只合併相鄰(a,b)，從左到右且不重疊。合併後剩幾個token？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "三組(a,b)各合成一個ab，得到[ab,ab,ab]，共3個。每輪合併後要重新統計相鄰對，頻率會改變。",
  "hint": "每一個被合併的token不能同輪再被重複使用。",
  "minutes": 2
 },
 {
  "id": "dsa-check-c25-schedule",
  "chapter": "chapter-25",
  "lesson": "c25-schedule",
  "skill": "Token 預算排程",
  "difficulty": 2,
  "type": "number",
  "prompt": "一輪最多處理10個token，三個請求剩餘token為[4,4,6]，按先來順序且每個請求不可拆分本輪需求。前兩個進入後還剩多少預算？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "前兩個各用4，共8，剩2；第三個需求6本輪放不下。若支援chunked prefill，規格才允許把第三個拆成小段。",
  "hint": "先依題目確認是否允許拆分請求。",
  "minutes": 2
 }
]);
// END UNIT MASTERY
// MASTERY TRANSFER QUESTIONS
questions.push(...[
 {
  "id": "dsa-extension-probe-double",
  "chapter": "chapter-01",
  "lesson": "c01-profile-cache",
  "skill": "效能與工作量",
  "difficulty": 2,
  "type": "number",
  "prompt": "對陣列range(1024)搜尋尾後target=1024，二分需10次中點比較。改成range(2048)、target=2048後需幾次？",
  "answer": 11,
  "tolerance": 0,
  "explanation": "每次排除左半，區間長度依序折半；從2^10增加到2^11，只多一輪。線性搜尋則從1024次增加到2048次。",
  "hint": "多了一個二進位位元，要多折半幾次？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-property-counter",
  "chapter": "chapter-12",
  "lesson": "c12-property-tests",
  "skill": "性質與差異測試",
  "difficulty": 2,
  "type": "choice",
  "prompt": "排序函式不小心把重複值全部刪掉。哪個性質最直接抓到這個錯誤？",
  "choices": [
   {
    "text": "輸出是非遞減",
    "feedback": "去重後仍可以排好，這項檢查會放過缺陷。"
   },
   {
    "text": "輸入與輸出的元素多重集合相同",
    "feedback": "Counter會同時檢查每種值與出現次數，重複值遺失會失敗。"
   },
   {
    "text": "排序兩次結果相同",
    "feedback": "去重排序通常具冪等性，這項檢查也會通過。"
   }
  ],
  "answer": 1,
  "explanation": "性質要對應可能失敗的行為。排序要同時驗證順序與元素保存，才能抓到這個缺陷。",
  "hint": "[2,2,1]被錯誤排成[1,2]，哪項資訊消失了？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-reduction-direction",
  "chapter": "chapter-12",
  "lesson": "c12-hardness",
  "skill": "NP與歸約",
  "difficulty": 3,
  "type": "choice",
  "prompt": "已知問題A是NP-hard。要用多項式歸約證明新問題B至少一樣難，應選哪個方向？",
  "choices": [
   {
    "text": "只把B轉成A",
    "feedback": "這只說B可藉由A求解，未證明B至少和A一樣難。"
   },
   {
    "text": "只比較兩個問題名稱是否相似",
    "feedback": "相似名稱沒有建立輸入與答案之間的可計算轉換。"
   },
   {
    "text": "把A的每個實例轉成B，且保留答案",
    "feedback": "如果B能快速解，轉換後便能快速解A，因此困難性傳到B。"
   }
  ],
  "answer": 2,
  "explanation": "證明困難性時，讓已知困難問題成為歸約的來源。再分別證明轉換多項式且是/否答案一致。",
  "hint": "假設你手上已有B的快速解，能不能拿來解A？",
  "minutes": 4
 },
 {
  "id": "dsa-extension-digit-nine",
  "chapter": "chapter-11",
  "lesson": "c11-digit-dp",
  "skill": "Digit DP",
  "difficulty": 2,
  "type": "number",
  "prompt": "1到99之間，十進位數字和能被9整除的整數共有幾個？",
  "answer": 11,
  "tolerance": 0,
  "explanation": "這些整數正好是9的正倍數：9、18、…、99，共99/9=11個。DP若包含全零狀態，最後需扣掉0。",
  "hint": "先利用整除9的數字和規則做對照。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-cht-lines",
  "chapter": "chapter-11",
  "lesson": "c11-convex-hull-trick",
  "skill": "DP直線轉移",
  "difficulty": 3,
  "type": "number",
  "prompt": "舊狀態h[j]=3、dp[j]=6，轉移dp[j]+(x-h[j])²+2。改寫成x²+2+(m*x+b)，b是多少？",
  "answer": 15,
  "tolerance": 0,
  "explanation": "b=dp[j]+h[j]²=6+9=15，m=-2h[j]=-6。把只依賴舊狀態的部分當成直線參數。",
  "hint": "展開平方，把含x與不含x的項分開。",
  "minutes": 4
 },
 {
  "id": "dsa-extension-fft-padding",
  "chapter": "chapter-15",
  "lesson": "c15-fft",
  "skill": "FFT與卷積",
  "difficulty": 2,
  "type": "number",
  "prompt": "兩個係數陣列長度各為5。為求線性卷積，2的次方FFT長度至少是多少？",
  "answer": 16,
  "tolerance": 0,
  "explanation": "結果長度5+5-1=9；下一個不小於9的2次方為16。長度8會讓高次項繞回前面。",
  "hint": "先算結果係數數量，再往上補到2的次方。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-aho-overlap",
  "chapter": "chapter-16",
  "lesson": "c16-multi-pattern",
  "skill": "多模式匹配",
  "difficulty": 2,
  "type": "number",
  "prompt": "在文字aaaa搜尋模式aa與aaa，允許重疊，各模式每個起點都算一次，共幾次？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "aa可從0、1、2開始，共3次；aaa可從0、1開始，共2次，總數5。只回報最長模式會漏掉aa。",
  "hint": "兩個模式分別列出合法起點。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-sam-range",
  "chapter": "chapter-16",
  "lesson": "c16-suffix-automaton",
  "skill": "子字串自動機",
  "difficulty": 3,
  "type": "number",
  "prompt": "suffix automaton某狀態len=8，suffix link指向len=3的狀態。該狀態對不同子字串總數貢獻多少？",
  "answer": 5,
  "tolerance": 0,
  "explanation": "代表長度4、5、6、7、8，共8-3=5種。每個狀態的長度區間互不重複地貢獻子字串。",
  "hint": "最短長度是len[link]+1。",
  "minutes": 4
 },
 {
  "id": "dsa-extension-lca-distance",
  "chapter": "chapter-18",
  "lesson": "c18-tree-queries",
  "skill": "LCA與樹距離",
  "difficulty": 2,
  "type": "number",
  "prompt": "u深度為6、v深度為4，LCA深度為2。u到v路徑有幾條邊？",
  "answer": 6,
  "tolerance": 0,
  "explanation": "6+4-2*2=6。u與v各自走到LCA，成本分別4與2。",
  "hint": "共同祖先以上那一段要扣掉兩次。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-sparse-idempotent",
  "chapter": "chapter-18",
  "lesson": "c18-sparse-table",
  "skill": "Sparse table",
  "difficulty": 2,
  "type": "choice",
  "prompt": "用兩個重疊長度4區塊回答長度6區間查詢，哪個合併可直接使用？",
  "choices": [
   {
    "text": "min",
    "feedback": "min(x,x)=x，重複涵蓋中間兩格不影響答案。"
   },
   {
    "text": "sum",
    "feedback": "重疊部分會被加兩次，需改用前綴和或不重疊區塊。"
   },
   {
    "text": "字串串接",
    "feedback": "重疊字元會被重複接入，內容與順序都會出錯。"
   }
  ],
  "answer": 0,
  "explanation": "重疊查詢要求合併具冪等性。這是min/gcd/AND可用兩塊回答的原因。",
  "hint": "重複處理同一元素後，答案會不會改變？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-hld-weight",
  "chapter": "chapter-18",
  "lesson": "c18-heavy-light",
  "skill": "重鏈與路徑",
  "difficulty": 2,
  "type": "number",
  "prompt": "樹路徑是3→1→0→2→6，每個節點權重等於節點編號+1。路徑和是多少？",
  "answer": 17,
  "tolerance": 0,
  "explanation": "權重依序為4、2、1、3、7，合計17。LCA=0也是路徑節點，需計一次。",
  "hint": "這題是節點權重，不是邊權重。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-astar-consistency",
  "chapter": "chapter-19",
  "lesson": "c19-a-star",
  "skill": "A*啟發函式",
  "difficulty": 3,
  "type": "choice",
  "prompt": "邊u→v成本2，h(u)=7、h(v)=3。這條邊是否滿足啟發值一致性？",
  "choices": [
   {
    "text": "滿足，因為所有數字都非負",
    "feedback": "非負不保證h(u)≤w+h(v)。"
   },
   {
    "text": "滿足，只要h(u)大於h(v)",
    "feedback": "需要比較差值是否超過邊成本，僅比較大小不夠。"
   },
   {
    "text": "不滿足，因為7大於2+3",
    "feedback": "一致性要求h(u)不超過先走這條邊再用h(v)的成本。"
   }
  ],
  "answer": 2,
  "explanation": "一致性要求每條邊都滿足三角不等式，並令目標h=0。可用四方向網格的Manhattan距離建構合適下界。",
  "hint": "把h(u)與邊成本+h(v)並排相減。",
  "minutes": 4
 },
 {
  "id": "dsa-extension-floyd-relax",
  "chapter": "chapter-19",
  "lesson": "c19-all-pairs",
  "skill": "全點對最短路",
  "difficulty": 2,
  "type": "number",
  "prompt": "目前dist[A][C]=9、dist[A][B]=4、dist[B][C]=-2。Floyd開放B為中繼點後，dist[A][C]變為多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "取min(9,4+(-2))=2。k迴圈在最外層，維持每輪允許的中繼點集合。",
  "hint": "比較原路徑與經B的兩段相加。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-flow-cut-upper",
  "chapter": "chapter-19",
  "lesson": "c19-flow-cut",
  "skill": "最大流最小割",
  "difficulty": 2,
  "type": "number",
  "prompt": "已找到可行流量7，另有一個s-t割的容量也是7。最大流是多少？",
  "answer": 7,
  "tolerance": 0,
  "explanation": "任何s-t流都不超過任一s-t割容量，而7的可行流已達這個上界，所以最大流為7。",
  "hint": "可行解給下界，割容量給上界。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-lower-empty",
  "chapter": "chapter-09",
  "lesson": "c09-boundary",
  "skill": "二分與單調性",
  "difficulty": 2,
  "type": "number",
  "prompt": "對空陣列做lower_bound(5)，合法插入位置是多少？",
  "answer": 0,
  "tolerance": 0,
  "explanation": "空陣列n=0，初始lo=hi=0，迴圈不執行，回傳0。這同時是頭部與尾後位置。",
  "hint": "[0,0)裡有任何待檢查元素嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-lower-equal",
  "chapter": "chapter-09",
  "lesson": "c09-boundary",
  "skill": "二分與單調性",
  "difficulty": 2,
  "type": "number",
  "prompt": "[4,4,4,4]中的lower_bound(4)回傳多少？索引從0開始。",
  "answer": 0,
  "tolerance": 0,
  "explanation": "第一個不小於4的位置是0。相等時縮hi，繼續找左側的第一個符合位置。",
  "hint": "遇到相等值，目標是否可能還在左邊？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-union-redundant",
  "chapter": "chapter-13",
  "lesson": "c13-union-find",
  "skill": "進階資料結構",
  "difficulty": 2,
  "type": "number",
  "prompt": "4節點先union(0,1)、union(2,3)，之後重複union(0,1)十次。最後連通元件共有幾個？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "重複合併同一群組不會讓元件數再下降。只在兩個根不同時才連接並把元件數減一。",
  "hint": "union成功合併的判準是兩個root不同。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-union-bridge",
  "chapter": "chapter-13",
  "lesson": "c13-union-find",
  "skill": "進階資料結構",
  "difficulty": 2,
  "type": "number",
  "prompt": "6節點先合成{0,1,2}、{3,4}、{5}，再加入邊2–4與4–5。最後有幾個元件？",
  "answer": 1,
  "tolerance": 0,
  "explanation": "第一條邊把前兩組合併，第二條再把{5}併入，三組經兩次有效合併成一組。",
  "hint": "每條邊接的是兩個不同群組嗎？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-monotonic-amortized",
  "chapter": "chapter-05",
  "lesson": "c05-summary",
  "skill": "堆疊與佇列",
  "difficulty": 2,
  "type": "number",
  "prompt": "單調堆疊處理100個索引，每個索引只入一次、最多出一次。入堆疊加出堆疊的操作總數上界是多少？",
  "answer": 200,
  "tolerance": 0,
  "explanation": "每個索引最多貢獻1次入與1次出，共最多200次。內層while可能很長，但同一索引無法反覆支付彈出成本。",
  "hint": "把費用按每個元素的完整生命週期加總。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-dynamic-array-amortized",
  "chapter": "chapter-01",
  "lesson": "c01-big-o",
  "skill": "複雜度與成本",
  "difficulty": 2,
  "type": "number",
  "prompt": "動態陣列滿時容量翻倍，依序從容量1擴到2、4、8、16。這四次擴容共複製多少個既有元素？",
  "answer": 15,
  "tolerance": 0,
  "explanation": "複製次數為1+2+4+8=15。幾何級數讓多次append的總搬移保持線性，單次擴容仍可能搬很多元素。",
  "hint": "擴容時複製的是舊容量，不是新容量。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-bfs-cost-change",
  "chapter": "chapter-06",
  "lesson": "c06-graph-bfs",
  "skill": "圖走訪與相依",
  "difficulty": 2,
  "type": "choice",
  "prompt": "A到C有直接邊成本9，也可A→B→C兩邊成本各1。用BFS最少邊數當最低成本會得到什麼？",
  "choices": [
   {
    "text": "一定得到成本2，因為BFS會走完所有點",
    "feedback": "先找到C的路徑只按層數，權重沒有參與優先序。"
   },
   {
    "text": "兩條路成本相同",
    "feedback": "一條為9，另一條為1+1=2。"
   },
   {
    "text": "選成本9的直達路，漏掉成本2的加權最短路",
    "feedback": "BFS排序的是邊數，權重不同後不再等於總成本。"
   }
  ],
  "answer": 2,
  "explanation": "權重不全相同時，用符合邊權條件的最短路演算法；全非負可用Dijkstra。",
  "hint": "最少幾條邊與最少付多少成本，在這組輸入是否一致？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-zeroone-item",
  "chapter": "chapter-11",
  "lesson": "c11-knapsack",
  "skill": "動態規劃",
  "difficulty": 2,
  "type": "number",
  "prompt": "0/1背包只有一件重量2、價值3的物品，背包容量4。正確最大價值是多少？",
  "answer": 3,
  "tolerance": 0,
  "explanation": "物品只有一件，所以最多取一次，答案3。若一維dp正向更新，可能錯把同一件取兩次得到6。",
  "hint": "限制是每種不限次，還是每件只有一次？",
  "minutes": 2
 },
 {
  "id": "dsa-extension-dp-grid-obstacle",
  "chapter": "chapter-11",
  "lesson": "c11-matrix",
  "skill": "動態規劃",
  "difficulty": 2,
  "type": "number",
  "prompt": "3×3網格只能向右或向下，中心(1,1)封閉，從(0,0)到(2,2)有幾條路？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "只剩沿上邊再下行，或沿左邊再右行兩條。障礙格的路數設0，不讓路徑穿過。",
  "hint": "把中心那格設0，再從上方與左方累加。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-softmax-uniform",
  "chapter": "chapter-25",
  "lesson": "c25-softmax",
  "skill": "AI 數值與排程",
  "difficulty": 2,
  "type": "number",
  "prompt": "logits為[1000,1000]，減去最大值後再算softmax。第一項的機率是多少？",
  "answer": 0.5,
  "tolerance": 1e-09,
  "explanation": "共同平移後為[0,0]，指數都是1，分母2，所以第一項1/2。平手logits產生相同機率。",
  "hint": "先把兩項都減去1000。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-softmax-denominator",
  "chapter": "chapter-25",
  "lesson": "c25-softmax",
  "skill": "AI 數值與排程",
  "difficulty": 3,
  "type": "number",
  "prompt": "Online softmax目前最大值m=2、縮放分母l=3，下一批讓新最大值變為m'=2+ln(2)。加入新批貢獻前，舊分母要縮放成多少？",
  "answer": 1.5,
  "tolerance": 1e-09,
  "explanation": "舊分母乘exp(m-m')=exp(-ln2)=1/2，得到1.5。最大值改變時，所有舊指數項都要依同一基準重縮放。",
  "hint": "新基準比舊基準高ln2，每個舊指數項變成一半。",
  "minutes": 4
 },
 {
  "id": "dsa-extension-bfs-disconnected",
  "chapter": "chapter-06",
  "lesson": "c06-graph-bfs",
  "skill": "圖走訪與相依",
  "difficulty": 2,
  "type": "number",
  "prompt": "無向圖節點A、B、C、D，只有邊A–B與C–D。從A做BFS，可到達的節點數（含A）是多少？",
  "answer": 2,
  "tolerance": 0,
  "explanation": "只會發現A與B。另一個連通元件C、D沒有從A抵達的邊，距離維持未到達。",
  "hint": "BFS只展開從起點有路可達的部分。",
  "minutes": 2
 },
 {
  "id": "dsa-extension-memo-fib-shift",
  "chapter": "chapter-11",
  "lesson": "c11-memo",
  "skill": "動態規劃",
  "difficulty": 2,
  "type": "number",
  "prompt": "F(0)=0、F(1)=1、F(n)=F(n−1)+F(n−2)，F(7)的值是多少？",
  "answer": 13,
  "tolerance": 0,
  "explanation": "依序為0、1、1、2、3、5、8、13。記憶化保存每個參數的結果，同一狀態不重算。",
  "hint": "先填出F(5)與F(6)，再相加。",
  "minutes": 2
 }
]);
return {course:'dsa',title:'演算法訓練',questions};
});
