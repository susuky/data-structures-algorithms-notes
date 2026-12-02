# 四場混合題實戰

在一份沒看過的需求裡選演算法、找到反例、說清楚成本。每題建議 45 分鐘：8 分鐘釐清規格與寫小案例、25 分鐘實作、12 分鐘測試與口頭說明。第二次練習把 seed 改成第一次沒用過的值，隔七天再做一次。

```powershell
python evaluate.py --module starter --task budget_route --seed 1000 --cases 80
python test_project.py
python evaluate.py --module reference --seed 7000 --cases 200 --output runs/reference.json
```

先用 `Copy-Item starter.py learner.py` 建立自己的解答，接著執行 `python evaluate.py --module learner --seed 1000 --report result.json`。你要改的是 learner.py。每個失敗都會提供可重現的 seed、輸入和實際結果；先縮小反例，再改演算法。test_project.py 另外檢查參考解與獨立 oracle，讓出題程式也受到檢驗。

## 1．在 SLA 內找到最便宜的路線

函式：`budget_route(n, edges, source, target, budget)`。

每條有向邊為 `(u, v, duration, cost)`；duration 是正整數，cost 是非負整數。回傳總時間不超過 budget 的最小費用，無路可走回傳 None。起點等於終點時，空路線費用為 0。平行邊和迴圈都合法。

例如 0→1 有兩個選擇：8 秒／1 元，或 1 秒／5 元。1→2 需要 2 秒／1 元。總預算 4 秒時，答案為 6 元。若只保留「到 1 最便宜」的路線，會丟掉唯一可行解。

需要把哪些量放進狀態？`(節點, 已花時間)` 決定未來可用的選擇；priority queue 依費用展開，因為邊費用非負，第一次取出終點即為最佳費用。時間預算 B 時，最多 n(B+1) 個狀態；邊展開量 O(BE)，heap 成本 O(BE log(nB))。B 很大時改維護每個節點的 Pareto frontier，刪掉「更慢也更貴」的狀態。

**加問**：加上一次免費加速券，哪些狀態可以合併？如何重建一條最佳路線？如果費用可為負，你要改掉哪一個推理？

## 2．預約機器，選一組總收益最高的工作

函式：`reservation_profit(jobs, slots, cooldown)`。

jobs 是 `(start, end, value)`，時間採半開區間 [start,end)，start < end。最多接 slots 份工作；相鄰工作需要 `前一份 end + cooldown <= 下一份 start`。回傳最大總收益，可以一份都不接，value 可為負。

按 end 排序，用二分搜尋找每份工作的最後相容前綴。令 dp[k][i] 表示前 i 份、最多 k 份工作的最佳收益，轉移為跳過第 i 份，或接它並加上 dp[k−1][p(i)]。時間 O(n log n + n·slots)，記憶體可壓成兩列。

測試不要只放互不重疊的工作。加入一份高價長工作與兩份較低價短工作、相同結束時間、cooldown 的相等邊界、負收益和 slots=0。

**加問**：工作可能被取消時，哪些預計收益應放進目標？如果只有排序後的收益數字，為何無法決定排程？

## 3．按租戶限制滑動額度，重送保持同一結果

函式：`admit_events(events, window, limits)`。

events 按時間非遞減，每筆 `(time, tenant, request_id, units)`。同租戶同 ID 為同一次請求，payload 不變。第一次請求會檢查時間窗 `(time−window,time]` 內已接受的總 units；加上本次未超過該租戶 limit 就接受。重送回傳第一次結果，原先拒絕的請求也一樣；重送不消耗第二次額度。回傳逐筆布林值。

租戶用 deque 存已接受事件，遇到新請求時移除過期項目；額度使用 running sum。事件只進出 deque 各一次，因此時間 O(n)，歷史結果保留量 O(唯一請求數)。這個業務契約要求永久記住本批資料內的決定。若實際服務只保存 24 小時冪等鍵，規格要明講有效期限。

**加問**：時間亂序時如何改？ID 相同但 units 改變要回哪個狀態？為何不同租戶的相同 request_id 必須分開？

## 4．網路斷線與接回之後，還連得上嗎？

函式：`dynamic_connections(n, operations)`。

操作有 add、remove、query，格式為 `(kind,u,v)`，圖無向，允許平行邊與 self-loop。remove 一定有對應活躍邊，且只移除一份。每次 query 回傳當下 u、v 是否連通；節點與自己永遠連通。

查詢時直接 BFS 是很好的正確性基準。當操作很多，把每條邊的活躍時間區間放進時間線段樹，在 DFS 走到一個區間時 union，離開時 rollback。使用 union by size，root 查找不做 path compression，回滾才只需還原本次 union 的父節點與 size。平行邊的計數由 0→1 開區間，1→0 才關閉。

每個活躍區間放 O(log q) 個節點；union/root 為 O(log n)，合計 O(q log q log n)，比每次 query 都重建整張圖有更好的大量資料表現。遞迴樹深 O(log q)，不是圖的路徑長度。

**加問**：收到 query 當下就必須回覆時，離線解法要換什麼？如果只會刪邊，為何倒序處理比較簡單？

## 驗收與作品

完成四題後，保留一份未用過 seed 的 report JSON、每題最小反例、狀態不變量與複雜度。請 reviewer 在不看 reference.py 的情況下改一項規格，觀察你如何重新選狀態與資料結構。兩次使用不同 seed 且沒有提示的成功，再加上一次延後練習，才勾選自己的「能獨立轉移」。

規模測試建議逐步增加 B、n、q，輸出時間與峰值記憶體。先以小案例證明正確，再量大案例；對於超出 oracle 規模的輸入，可以檢查增加 budget 不會讓路線更貴、增加 slots 不會讓收益下降、加入重送不改掉其他請求結果等性質。

延伸閱讀：[MIT 6.006 演算法課程](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)、[Princeton Algorithms](https://algs4.cs.princeton.edu/home/)。
