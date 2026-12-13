# 四場混合題實戰

這組題目練習從一份沒看過的需求出發，挑出對的演算法、抓出反例，並把時間與空間成本交代清楚。每題建議抓 45 分鐘：8 分鐘釐清規格並寫小案例、25 分鐘實作、12 分鐘跑測試與口頭說明。第二次練習記得把 seed 換成沒用過的值，隔七天再重寫一遍。

```powershell
python evaluate.py --module starter --task budget_route --seed 1000 --cases 80
python test_project.py
python evaluate.py --module reference --seed 7000 --cases 200 --output runs/reference.json
```

動手前先執行 `Copy-Item starter.py learner.py` 建立自己的解答，接著跑 `python evaluate.py --module learner --seed 1000 --report result.json`，你要修改的檔案是 `learner.py`。每次失敗都會附上可重現的 seed、輸入資料與實際輸出，請先縮小反例再去改演算法。`test_project.py` 還會順便驗證參考解與獨立 oracle，確保出題與評測程式本身沒問題。

## 1．在 SLA 內找到最便宜的路線

函式：`budget_route(n, edges, source, target, budget)`。

每條有向邊為 `(u, v, duration, cost)`，其中 `duration` 是正整數，`cost` 是非負整數。程式要回傳總時間不超過 `budget` 的最小費用；如果無路可走就回傳 `None`。當起點等於終點時，空路線費用為 0。圖中允許平行邊和自環。

舉例來說，0→1 有兩條路：8 秒／1 元，或 1 秒／5 元；1→2 則需要 2 秒／1 元。在總預算 4 秒下，答案會是 6 元。如果只保留「到節點 1 最便宜」的路線，就會把唯一能走進終點的可行解丟掉。

該把哪些資訊放進狀態？`(節點, 已花時間)` 決定了往後還能走哪些路。用 priority queue 依費用由小到大展開，因為邊的費用非負，第一次從佇列取出終點時拿到的就是最佳費用。若時間預算為 B，最多會有 n(B+1) 個狀態，邊的展開量為 O(BE)，heap 總成本則是 O(BE log(nB))。當 B 很大時，改為維護每個節點的 Pareto frontier，把「同時更慢也更貴」的狀態直接淘汰掉。

**加問**：如果多給一張一次性的免費加速券，哪些狀態可以合併？要怎麼重建一條最佳路線？如果邊費用允許為負數，你原本的哪一個推理會失效？

## 2．預約機器，選一組總收益最高的工作

函式：`reservation_profit(jobs, slots, cooldown)`。

`jobs` 是一組 `(start, end, value)`，時間採半開區間 `[start, end)`，且 `start < end`。最多可以接 `slots` 份工作，相鄰兩份工作必須滿足 `前一份 end + cooldown <= 下一份 start`。請回傳最大總收益；可以一份都不接，且 `value` 可為負數。

做法是先按 `end` 由小到大排序，再用二分搜尋找出每份工作最後一個相容的前置工作 `p(i)`。令 `dp[k][i]` 代表前 `i` 份工作、最多選 `k` 份的最佳收益，轉移時就在「跳過第 i 份」與「接下第 i 份並加上 `dp[k−1][p(i)]`」之間取最大值。整體時間複雜度為 O(n log n + n·slots)，記憶體可以用滾動陣列壓成兩列。

測試不能只放互不重疊的簡單工作，記得補進「一份高價長工作配兩份較低價短工作」、相同結束時間、`cooldown` 剛好踩在相等邊界、負收益以及 `slots=0` 等案例。

**加問**：如果已排定的工作可能臨時被取消，目標函式裡應該放入哪些預期收益？如果手上只有排序後的收益數字，為什麼沒辦法決定排程？

## 3．按租戶限制滑動額度，重送保持同一結果

函式：`admit_events(events, window, limits)`。

`events` 依時間非遞減排列，每筆為 `(time, tenant, request_id, units)`。同租戶加上同 ID 視為同一次請求，payload 不會改變。第一次收到請求時，檢查時間窗 `(time−window, time]` 內已接受的總 `units`；加上本次若未超過該租戶的 `limit` 就接受。遇到重送時直接回傳第一次的結果，原先被拒絕的請求也照舊回傳拒絕，且重送不能消耗第二次額度。最後回傳逐筆對應的布林值。

每個租戶各自用一個 `deque` 存已接受的事件，收到新請求時先把過期項目移出佇列，再靠 running sum 檢查額度。每筆事件最多進出 `deque` 各一次，所以時間複雜度是 O(n)，歷史結果則需要 O(唯一請求數) 的空間保存。這份規格要求永久記住這批資料內的判斷結果；如果實際線上服務只保留 24 小時的冪等鍵，規格書上就得把有效期限寫清楚。

**加問**：如果事件時間可能亂序到達，程式該怎麼改？若 `request_id` 相同但 `units` 卻變了，應該回傳哪個狀態？為什麼不同租戶的相同 `request_id` 必須分開紀錄？

## 4．網路斷線與接回之後，還連得上嗎？

函式：`dynamic_connections(n, operations)`。

操作分為 `add`、`remove`、`query` 三種，格式為 `(kind, u, v)`。圖為無向圖，允許平行邊與 self-loop。題目保證 `remove` 一定找得到對應的活躍邊，且每次只移除一份。每次 `query` 要回傳當下 `u` 與 `v` 是否連通，節點與自己永遠連通。

查詢當下直接跑 BFS 是很好的正確性基準。當操作數量龐大時，可以把每條邊的活躍時間區間掛進時間線段樹：DFS 走進區間時執行 `union`，離開時執行 `rollback`。這裡要用 union by size，尋找根節點時不能做 path compression，回滾時才只需要復原該次 `union` 改到的父節點與大小。平行邊的計數則在從 0 變成 1 時開啟活躍區間，從 1 降回 0 時才關閉。

每個活躍區間會被拆進 O(log q) 個線段樹節點，單次 `union` 與找根節點是 O(log n)，合計 O(q log q log n)，在大量操作下的效能遠勝過每次查詢都重建整張圖。注意這裡的遞迴樹深是 O(log q)，而不是圖本身的路徑長度。

**加問**：如果系統規定收到 `query` 當下就必須立刻回覆，離線解法得換成什麼？如果題目保證只會刪邊，為什麼倒序處理反而更簡單？

## 驗收與作品

四題都完成後，請保留一份沒用過 seed 的 `report` JSON、每題的最小反例、狀態不變量與複雜度分析。你可以請評審在不看 `reference.py` 的前提下修改一項規格，看看自己能不能順著新條件重新挑選狀態與資料結構。用兩組不同 seed 在沒有提示的情況下跑過測試，隔週再補做一次延後練習都成功後，才勾選自己的「能獨立轉移」。

做規模測試時，建議逐步放大 B、n、q，同時量測執行時間與峰值記憶體。先拿小案例確認正確性，再跑大資料；對於超出 oracle 負荷的大輸入，可以檢查性質不變量，像是增加 `budget` 不會讓路線變貴、增加 `slots` 不會讓收益下降、補進重送事件不會改變其他請求的結果等。

延伸閱讀：[MIT 6.006 演算法課程](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)、[Princeton Algorithms](https://algs4.cs.princeton.edu/home/)。
