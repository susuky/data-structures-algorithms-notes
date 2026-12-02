# 資料結構與演算法

[工程實戰與再審驗收 · 2026-12-02](docs/engineering-upgrade-2026-12-02.md) · [完整升級與驗收 · 2026-12-02](docs/principal-upgrade-2026-12-02.md) · [先前升級紀錄 · 2026-12-02](docs/product-upgrade-2026-12-02.md)

[線上閱讀](https://susuky.github.io/data-structures-algorithms-notes/) · [學習路徑](index.html#learning-path) · [實作評測](index.html#engineering-workshop) · [73 類索引](index.html#topic-categories) · [工程實戰](index.html#engineering-path) · [單檔 HTML](index.html) · [原始碼 ZIP](data-structures-algorithms-source.zip)

**25 章、177 個閱讀單元、190 道應用評量、39 道 Python／JavaScript 實作題。** 每個閱讀單元都有對應的自動評量；圖解包含 74 種逐步模型、6 個探索工作台，以及 14 個進階互動實驗。從陣列、雜湊與搜尋，學到字串索引、圖論、效能分析，再把演算法用進 RAG、推論排程與重試去重。

下載 `index.html` 後直接開啟，就能離線閱讀、操作模型、寫程式並執行 Python 或 JavaScript。Python 使用隨教材封裝的正式 Pyodide 執行環境與標準函式庫。

## 工程實戰：把程式交到別人手上

從訓練導覽進入 [工程實戰](index.html#engineering-path)。每個專案都有「教學」「作品與評審」「推理練習」，可直接下載離線 ZIP。

| 專案 | 實際操作與交付 |
|---|---|
| [執行緒、程序與記憶體](practice/engineering/runtime/README.md) | 重現 lost update、修有界佇列、取消與 deadline；實跑 socket、Windows spawn、串流與記憶體量測。 |
| [接手查詢服務與大型程式庫](practice/engineering/codebase/README.md) | 沿 API 追到儲存與索引，修租戶隔離、版本與分頁；用獨立模型比對，閱讀本機 CPython executor 原始碼。 |
| [面試與工程交付](practice/engineering/career/README.md) | 六週完成需求、實作、故障、效能、採用與交接；練排程反例、code review、串流 Top-K、英文技術說明與投資決策。 |
| [四場混合題實戰](practice/capstones/mixed-systems/README.md) | 在成本受限路徑、加權排程、租戶配額與動態連通中結合多種資料結構，使用獨立 oracle 驗收。 |

工程實戰共 5 個專案、22 個作品交付階段、38 道開放推理題。完成作品與條件自查後，可下載含該版本作品的評審 HTML；評審離線填寫並下載 JSON，再由作者匯回。修改作品會要求重新自查，前一版評語留在歷史紀錄。計時面試保存草稿、提示使用與每一輪結果；七天後回顧已交付的作品。

工程進度接入「今天」「我的進展」、全站搜尋與 JSON／Markdown 匯出。課文另有靜態閱讀與列印入口。


## Principal：帶人做出更好的決定

[開始領導情境](../system-design-notes/index.html?project=capstone-principal-leadership&projectTab=build&projectStep=listen#engineering-path)：練習聆聽、主持分歧、向上溝通、授權與教練、事故溝通，以及組織採用。六個主題各有三組限制；先提出決定，再處理新事件，把首次提案、修訂與交接帶回作品。

評審頁提供逐項四級量表、具體證據、變更條件答辯與採用情境。收到回饋後優先修訂；修改作品會保留舊版評語，最新作品重新評閱。演練草稿、過去決定與正式作品隨進度一起保存。

選定 Junior 到 Principal 的工程方向後，今天的訓練會接到對應作品，依未完成練習、錯題新情境、到期複習與待修訂作品安排。新學員可以直接從首組題目開始。

[後訓練專題](../system-design-notes/index.html?project=capstone-post-training&projectTab=learn#engineering-path) 提供可在 CPU 執行的 DPO、群組切分、成對評估、reward hacking 反例與發布取捨；[選擇深入領域](docs/career-specializations.md) 對應研究、ML 基礎設施、推論、後訓練與即時系統的作品。

## Principal 與 Frontier AI：完成可評審的作品

在 [學習路徑](index.html#learning-path) 選擇工程方向與階段，依路線直接打開對應作品。Principal 包含 **6 份領導情境作品與 6 份技術策略作品**，Frontier AI 以跨兩課的 **27 份作品**計算；每一份都要完成實作與自查，匯出評審檔，並匯回對目前版本的評審結果。修改作品後，該項會回到修訂狀態。

| 進階專案 | 要完成的工作 | 深入講義 |
|---|---|---|
| [自動微分引擎](index.html?project=capstone-autograd-engine&projectTab=learn#engineering-path) | 實作計算圖、broadcast 與矩陣梯度，用自己的引擎訓練模型。 | [自動微分工作簿](docs/autograd-workbook.md) |
| [Principal 技術策略](../system-design-notes/index.html?project=capstone-principal-strategy&projectTab=learn#engineering-path) | 完成八季投資取捨、資料遷移、平台治理、事故決策與跨團隊採用。 | [Principal 工作簿](../system-design-notes/docs/principal-engineering-workbook.md) |
| [連續批次推論引擎](../system-design-notes/index.html?project=capstone-inference-engine&projectTab=learn#engineering-path) | 寫出分頁 KV、排程、EOS 與取消，量測實際延遲。 | [推論與平行訓練](../system-design-notes/docs/frontier-systems-workbook.md) |
| [平行訓練與故障恢復](../system-design-notes/index.html?project=capstone-parallel-training&projectTab=learn#engineering-path) | 拆解 TP、PP、EP，對照輸出與梯度，演練跨程序故障續訓。 | [推論與平行訓練](../system-design-notes/docs/frontier-systems-workbook.md) |
| [論文復現與原創延伸](../system-design-notes/index.html?project=capstone-research-reproduction&projectTab=learn#engineering-path) | 定義假說、執行配對多 seed 與消融，解讀結果並交付研究報告。 | [研究方法工作簿](../system-design-notes/docs/research-methods-workbook.md) |

從專案的「教學」下載 ZIP，依包內 README 建立自己的實作並執行。把結果 JSON 匯入「我的進展 → 兩課學習護照」，再將程式、命令、量測與決策放到對應作品供評審。兩套資料夾並排存放，即可沿路線跨課開啟；換裝置時用學習護照合併成果。

[完整路線、交付順序與驗收方式](docs/advanced-curriculum.md)

## 陌生題、閉卷推理與可執行專題

[陌生題挑戰](index.html#transfer-lab) 覆蓋全部 25 章。每個題目家族可換變式：構造反例、重建結構、交付最優方案、設計測試，或推導並行與數值運算的狀態。題目會實際驗證答案，合法的不同拓樸順序、背包方案與反例都能通過。推理區再要求不變量、邊界證據與條件變更的說明。

全部 177 個閱讀單元另有「閉卷說一遍」：先寫推理、條件改變後的做法與具體證據，再對照原題推導，自評後排入 1、3、7、14、30 天的回想練習。完成的回想與陌生題挑戰會出現在每日活動；草稿、提示紀錄、評量與合併時保留的版本都能匯出。

陌生題頁面可離線下載三份完整 Python 專題。每份有待修的 starter、行為測試與 reference：

| 專題 | 要交付的工程證據 |
|---|---|
| [查詢索引與效能](practice/projects/profile_index/README.md) | 半開區間查詢、操作量、重複量測及記憶體成本 |
| [並行帳務與 Outbox](practice/projects/concurrent_ledger/README.md) | SQLite 交易、重送、並行不變量與提交後事件 |
| [串流 Attention](practice/projects/attention_stream/README.md) | 穩定 softmax、因果遮罩、分塊合併及記憶體取捨 |

進入解壓後的專題資料夾，執行 `python test_project.py`，依失敗案例修正 `starter.py`；`python test_project.py --module reference` 可對照參考實作。索引專題另有 `python benchmark.py --module reference`。

完成實作與量測後，從「學習路徑」接到另一套教材的 [Principal Engineer](../system-design-notes/index.html#principal-lab)，把程式、容量與故障證據帶進跨團隊的技術決策。

## 從一節開始，學完就驗證

首頁的「開始訓練」會依 5、15、30 分鐘安排到期複習與新題，也可先做八題能力診斷。作答後會看到推導、錯因與對應教材連結。閱讀頁底部的「練習這一節」只選目前單元的題目。

[學習路徑](index.html#learning-path) 分成「寫對邊界」「選對結構與搜尋」「推導並驗證」「規模與進階模型」「把演算法接進服務」五段。每章列出前置知識、閱讀進度與獨立答對的題數；可以直接讀單元、練一章，或進入最後的跨課程專題。

「標記讀完」保存目前單元的閱讀進度。能力進度依獨立作答與到期重答累積。答錯或使用提示後，10 分鐘再練；提早答對會保留原定複習時間。獨立通過後，依 1、3、7、14、30、60 天安排複習；首次答對後再完成兩次到期的無提示作答，會計入「間隔複習通過」。

切換練習時，未完成的答案、選項順序、把握程度與草稿會保存在「尚未完成的練習」。同一瀏覽器的分頁會同步訓練進度，閱讀筆記也會自動保存。

每天會推薦一個對應的工程挑戰：接續未通過的解法、練剛學過的章節、完成延伸題，或隔一週重新實作。學習路徑的每章都有直接開啟實作的入口。

## 直接寫 Python 或 JavaScript

[實作評測](index.html#engineering-workshop) 有 39 題，涵蓋二分搜尋、BFS、DP、LRU、精確滑窗限流、Softmax、向量 Top-K、Token 排程與工程整合。兩語言使用同一組 **1,014 個基礎、差分、反例及規模案例**，各自保存草稿。25 章每章都有可執行的實作，包含 KMP、Lazy Segment Tree、Fenwick Tree、平行邊下的橋、最大流、FFT、後綴自動機、水塘取樣與穩定排序。

選擇語言後，按「執行評測」或 Ctrl／⌘ + Enter。每個失敗案例都有輸入、預期值、實際值或錯誤訊息。程式在獨立 Worker 執行，可以停止；修改程式或切題會取消前一次評測。Python 的 Tab 插入四個空白，JavaScript 插入兩個。手機可用固定的「題目／程式／結果」按鈕移動。

二分搜尋、前綴和與單調佇列另有 **12 個操作量探測案例**。可以調整規模 `n`，查看元素讀取量如何成長。線性掃描即使輸出正確，超過二分搜尋的讀取預算時，也會指出操作量尚未達標；通過功能與操作量檢查才會取得該題的通過紀錄。「自訂輸入與規模」也能用自己的 JSON 參數試跑。

Python 標準函式庫可直接使用，例如 `collections`、`math`、`bisect`。也可從「下載 Python 練習與結果」取得練習檔，在本機 Python 執行後匯入 JSON 評測結果；下載區會顯示該題的執行命令。

完整原始碼另附 [Python 離線練習包](practice/README.md)：39 題模板、1,014 個案例與 12 個操作量檢查。使用本機 Python 完成評測後，可將結果回匯教材保存。

提示逐步展開；「換個條件再練」能開啟另一題並保留目前草稿。提示與參考解法會留下協助紀錄，個人進展會區分獨立通過與有提示完成。JavaScript 與 Python 各自保留草稿，重新整理或切換語言後可以接著寫。

### 三個跨課程專題

學習路徑會依完整課程／AI 工程及閱讀進度更新推薦，專題會列出先備單元。完成演算法實作後，可以接到系統設計教材驗證容量、契約與故障行為。

| 實作評測 | 對應設計工作室 |
|---|---|
| [RAG ACL、版本與刪除](index.html?challenge=code-rag-consistency#engineering-workshop) | [具權限的企業檢索](../system-design-notes/index.html?scenario=rag#engineering-workshop) |
| [Token 批次、Admission 與 Deadline](index.html?challenge=code-admission-control#engineering-workshop) | [多租戶 LLM 推論](../system-design-notes/index.html?scenario=llm#engineering-workshop) |
| [Retry 去重與租戶 Quota](index.html?challenge=code-retry-ledger#engineering-workshop) | [訂單與扣款](../system-design-notes/index.html?scenario=orders#engineering-workshop) |

「我的進展」保留首次獨立通過、一週後再次通過與延伸題成果。嘗試另一種解法失敗時，前次成果會保留，最新未通過的案例也會列出。Markdown 學習成果包含實作程式與這些完成日期。

## 帶走進度，在另一台裝置接著學

「我的進展」可匯出 JSON 備份與 Markdown 學習成果。JSON 包含作答、閱讀、筆記、書籤、未完成練習，以及 JavaScript／Python 草稿與實作紀錄。匯入時可選「合併兩份進度」，保留兩台裝置的學習紀錄；選「匯入這份進度」則完整取代目前資料。

支援檔案選擇器的瀏覽器還會顯示「建立同步檔」「選擇同步檔」「同步進度」。可以把同步檔放進常用的雲端資料夾，另一台裝置選擇同一份檔案後再同步。讀寫期間的新修改會保留，畫面會提示本次已同步，或有新修改需要再按一次。

## 六個探索工作台

從側欄「課程地圖」或「互動實驗」進入[探索工作台](index.html#algorithm-labs)，直接改資料、預測下一步，再比較狀態與操作量。

| 工作台 | 可以操作什麼 |
|---|---|
| 排序與陣列 | 編輯正負數與重複值，用滑鼠或鍵盤重排，同步比較兩種排序 |
| 加權地圖 | 改地形成本、起點與終點，比較 BFS 與 Dijkstra，觀察斷路結果 |
| 二分搜尋 | 改排序資料與目標，觀察第一個重複值、找不到時的插入位置 |
| 堆積 | 逐次插入與取出，同時查看樹形和陣列，試到空堆積 |
| BST／AVL | 插入節點、比較樹高，逐步查看旋轉如何維持平衡 |
| 雜湊碰撞 | 切換 chaining 與 linear probing，觀察碰撞、刪除與 tombstone |

工作台支援播放、暫停、逐步與鍵盤操作。切換單元會暫停播放；390px 與 320px 手機可操作全部六種模式。

## 閱讀與查找

- **單元／全章**：預設一次讀一節；要對照整章表格與脈絡時切到「全章」。
- **搜尋與分類**：按 `/` 搜尋正文、程式和練習；[73 類索引](index.html#topic-categories) 可依中英文名稱或群組查找，直接開啟對應單元與模型。
- **閱讀紀錄**：逐單元完成、筆記、書籤、主題與上次位置保留在目前瀏覽器；不同分頁的閱讀與書籤修改會合併。
- **手機與列印**：手機從目錄切換單元；列印會展開全書與練習推導。停用 JavaScript 時仍可閱讀正文與靜態圖。

將 `data-structures-algorithms-notes` 與 `system-design-notes` 並排放在同一上層資料夾，即可切換教材與跨課程專題。

## 25 章

| 章 | 主題 | 主要內容 | 單元數 |
|---|---|---|---|
| [01](index.html#chapter-01) | 學習與分析 | Big O、遞迴與 Python 的真實成本 | 8 |
| [02](index.html#chapter-02) | 陣列與字串 | 雙指標、滑動視窗與前綴和 | 8 |
| [03](index.html#chapter-03) | 雜湊 | 存在性、計數與前綴狀態 | 10 |
| [04](index.html#chapter-04) | 鏈結串列 | 快慢指標、反轉與指標不變量 | 7 |
| [05](index.html#chapter-05) | 堆疊與佇列 | 解析、deque 與單調結構 | 7 |
| [06](index.html#chapter-06) | 樹與圖 | DFS、BFS、BST 與拓樸排序 | 10 |
| [07](index.html#chapter-07) | 堆積 | heapq、Top K 與串流合併 | 8 |
| [08](index.html#chapter-08) | 貪婪 | 交換論證、排序與反例 | 9 |
| [09](index.html#chapter-09) | 二分搜尋 | 邊界、答案空間與單調判定 | 10 |
| [10](index.html#chapter-10) | 回溯 | 生成、剪枝與狀態復原 | 8 |
| [11](index.html#chapter-11) | 動態規劃 | 狀態、轉移、記憶化與填表 | 12 |
| [12](index.html#chapter-12) | 面試工具箱 | 解題流程、模板與原創模擬題 | 11 |
| [13](index.html#chapter-13) | 進階補給 | 差分、Trie、Union-Find 與最短路徑 | 10 |
| [14](index.html#chapter-14) | 排序與選擇 | 穩定排序、分治、計數、桶與第 k 小 | 7 |
| [15](index.html#chapter-15) | 數學與組合 | 因數、質數、計數與組合數 | 5 |
| [16](index.html#chapter-16) | 字串比對與索引 | KMP、雜湊、滾動雜湊與後綴陣列 | 6 |
| [17](index.html#chapter-17) | 機率與取樣 | 洗牌、期望值、水塘與拒絕取樣 | 4 |
| [18](index.html#chapter-18) | 區間與有序集合 | 線段樹、Fenwick Tree 與平衡搜尋樹 | 7 |
| [19](index.html#chapter-19) | 圖的連通與路徑 | 生成樹、Euler、SCC、雙連通與最短路 | 9 |
| [20](index.html#chapter-20) | 幾何與掃描線 | 方向、凸包與事件順序 | 3 |
| [21](index.html#chapter-21) | 設計與串流 | LRU、雙向串列、迭代器與中位數 | 4 |
| [22](index.html#chapter-22) | 遊戲與不變量 | 取石子、Minimax 與奇偶推理 | 3 |
| [23](index.html#chapter-23) | 資料查詢與協作 | SQL、Shell、執行緒與互動評測 | 4 |
| [24](index.html#chapter-24) | 列舉、折半與模擬 | 縮小搜尋量，推進事件狀態 | 3 |
| [25](index.html#chapter-25) | AI 系統演算法 | BPE、向量近鄰、Online Softmax、Token 排程 | 4 |

Python 範例使用 3.10 以上版本。第 23 章另附 SQL 與 Shell 範例；各章的來源連結可直接追到文件、教材或論文。


## 73 類對照

下表保留分類圖片中的全部英文標籤，按網站群組整理。點章號會直接開啟該類的單元；最短路徑另列第 13 章的 Dijkstra，方便和第 19 章的 Bellman–Ford、0–1 BFS 對照。

### 陣列與字串（7 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Array | 陣列 | [02](index.html#c02-two-pointers) |
| String | 字串 | [03](index.html#c03-unique-window) |
| Hash Table | 雜湊表 | [03](index.html#c03-complement) |
| Matrix | 矩陣 | [11](index.html#c11-matrix) |
| Prefix Sum | 前綴和 | [02](index.html#c02-prefix) |
| Two Pointers | 雙指標 | [02](index.html#c02-two-pointers) |
| Sliding Window | 滑動視窗 | [02](index.html#c02-fixed-window) |

### 線性與優先結構（6 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Heap (Priority Queue) | 堆積／優先佇列 | [07](index.html#c07-topk) |
| Stack | 堆疊 | [05](index.html#c05-monotonic-stack) |
| Linked List | 鏈結串列 | [04](index.html#c04-reverse) |
| Monotonic Stack | 單調堆疊 | [05](index.html#c05-monotonic-stack) |
| Queue | 佇列 | [06](index.html#c06-graph-bfs) |
| Monotonic Queue | 單調佇列 | [05](index.html#c05-monotonic-deque) |

### 樹與圖（9 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Depth-First Search | 深度優先搜尋 | [06](index.html#c06-dfs) |
| Tree | 樹 | [06](index.html#c06-dfs) |
| Breadth-First Search | 廣度優先搜尋 | [06](index.html#c06-graph-bfs) |
| Graph Theory | 圖論 | [06](index.html#c06-graph-bfs) |
| Binary Tree | 二元樹 | [06](index.html#c06-dfs) |
| Union-Find | 聯集查找 | [13](index.html#c13-union-find) |
| Trie | 字首樹 | [13](index.html#c13-trie) |
| Binary Search Tree | 二元搜尋樹 | [06](index.html#c06-bst) |
| Topological Sort | 拓樸排序 | [06](index.html#c06-topological) |

### 搜尋與狀態（6 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Dynamic Programming | 動態規劃 | [11](index.html#c11-tabulation) |
| Greedy | 貪婪法 | [08](index.html#c08-intervals) |
| Binary Search | 二分搜尋 | [09](index.html#c09-invariant) |
| Backtracking | 回溯 | [10](index.html#c10-tree) |
| Recursion | 遞迴 | [01](index.html#c01-recursion) |
| Memoization | 記憶化 | [11](index.html#c11-memo) |

### 排序與分治（7 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Sorting | 排序 | [14](index.html#c14-sorting) |
| Divide and Conquer | 分治 | [14](index.html#c14-divide-conquer) |
| Merge Sort | 合併排序 | [14](index.html#c14-merge-sort) |
| Counting Sort | 計數排序 | [14](index.html#c14-counting-sort) |
| Quickselect | 快速選取 | [14](index.html#c14-quickselect) |
| Bucket Sort | 桶排序 | [14](index.html#c14-bucket-sort) |
| Radix Sort | 基數排序 | [14](index.html#c14-radix-sort) |

### 數學與計數（3 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Math | 數學 | [15](index.html#c15-math) |
| Number Theory | 數論 | [15](index.html#c15-number-theory) |
| Combinatorics | 組合數學 | [15](index.html#c15-combinatorics) |

### 數學與位元（3 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Bit Manipulation | 位元運算 | [13](index.html#c13-bits) |
| Counting | 計數 | [03](index.html#c03-frequency) |
| Bitmask | 位元遮罩 | [13](index.html#c13-bits) |

### 區間與有序結構（3 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Segment Tree | 線段樹 | [18](index.html#c18-segment-tree) |
| Ordered Set | 有序集合 | [18](index.html#c18-ordered-set) |
| Binary Indexed Tree | Fenwick 樹 | [18](index.html#c18-fenwick) |

### 字串索引（4 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Hash Function | 雜湊函數 | [16](index.html#c16-hash-function) |
| String Matching | 字串比對 | [16](index.html#c16-string-matching) |
| Rolling Hash | 滾動雜湊 | [16](index.html#c16-rolling-hash) |
| Suffix Array | 後綴陣列 | [16](index.html#c16-suffix-array) |

### 進階圖論（5 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Shortest Path | 最短路徑 | [19](index.html#c19-bellman-ford) · [13](index.html#c13-dijkstra) |
| Minimum Spanning Tree | 最小生成樹 | [19](index.html#c19-mst) |
| Eulerian Circuit | 歐拉迴路 | [19](index.html#c19-euler) |
| Strongly Connected Component | 強連通分量 | [19](index.html#c19-scc) |
| Biconnected Component | 雙連通分量 | [19](index.html#c19-biconnected) |

### 幾何與掃描（2 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Geometry | 幾何 | [20](index.html#c20-convex-hull) |
| Sweep Line | 掃描線 | [20](index.html#c20-sweep-line) |

### 隨機與取樣（4 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Randomized | 隨機化 | [17](index.html#c17-randomized) |
| Probability and Statistics | 機率與統計 | [17](index.html#c17-probability) |
| Reservoir Sampling | 水塘取樣 | [17](index.html#c17-reservoir) |
| Rejection Sampling | 拒絕取樣 | [17](index.html#c17-rejection) |

### 設計與串流（4 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Design | 資料結構設計 | [21](index.html#c21-design) |
| Data Stream | 資料串流 | [21](index.html#c21-data-stream) |
| Doubly-Linked List | 雙向鏈結串列 | [21](index.html#c21-doubly-linked) |
| Iterator | 迭代器 | [21](index.html#c21-iterator) |

### 博弈與推理（3 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Game Theory | 賽局理論 | [22](index.html#c22-game-theory) |
| Brainteaser | 推理與不變量 | [22](index.html#c22-brainteaser) |
| Minimax | 極大極小搜尋 | [22](index.html#c22-minimax) |

### 查詢與協作（4 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Database | 資料庫查詢 | [23](index.html#c23-database) |
| Interactive | 互動問答題 | [23](index.html#c23-interactive) |
| Concurrency | 並行與同步 | [23](index.html#c23-concurrency) |
| Shell | Shell 文字處理 | [23](index.html#c23-shell) |

### 列舉與模擬（3 類）

| 英文標籤 | 中文 | 章 |
|---|---|---|
| Simulation | 模擬 | [24](index.html#c24-simulation) |
| Enumeration | 列舉 | [24](index.html#c24-enumeration) |
| Meet in the Middle | 折半搜尋 | [24](index.html#c24-meet-in-middle) |

## 14 個進階互動實驗

每個實驗都能改輸入、先預測答案、逐步觀察狀態，再比對結果。對應單元附 Python 實作、邊界情況與原始來源。

| 範圍 | 實驗與單元 |
|---|---|
| 效能與測試 | [搜尋工作量與快取區域性](index.html#c01-profile-cache)、[用反例找邊界錯誤](index.html#c12-property-tests) |
| 複雜度與 DP | [精確頂點覆蓋與 NP-complete](index.html#c12-hardness)、[Digit DP](index.html#c11-digit-dp)、[Convex Hull Trick](index.html#c11-convex-hull-trick) |
| 多項式 | [FFT 卷積](index.html#c15-fft) |
| 字串索引 | [Aho–Corasick 多模式比對](index.html#c16-multi-pattern)、[Suffix Automaton](index.html#c16-suffix-automaton) |
| 樹與區間查詢 | [LCA／Binary Lifting](index.html#c18-tree-queries)、[Sparse Table](index.html#c18-sparse-table)、[Heavy-Light Decomposition](index.html#c18-heavy-light) |
| 圖的路徑與流量 | [A*](index.html#c19-a-star)、[Floyd–Warshall](index.html#c19-all-pairs)、[Max-flow／Min-cut](index.html#c19-flow-cut) |

## 74 種互動模型

74 種按模型識別碼計算。原有 14 種包含雙指標、BFS、二分搜尋、回溯與動態規劃；五組模型共 60 種，共用一套逐步播放器。

| 模型檔 | 數量 | 內容 |
|---|---|---|
| [source/labs.js](source/labs.js) | 14 | 核心陣列、線性結構、搜尋、貪婪、DP、Union-Find |
| [source/models-core.js](source/models-core.js) | 12 | 遞迴、前綴和、計數、樹走訪、BST、拓樸排序、Trie、位元 |
| [source/models-algorithms.js](source/models-algorithms.js) | 19 | 排序與選取、數學、KMP、雜湊、後綴陣列、機率與取樣 |
| [source/models-structures.js](source/models-structures.js) | 11 | 線段樹、Fenwick、AVL、生成樹、連通分量、最短路、幾何 |
| [source/models-applied.js](source/models-applied.js) | 14 | LRU、串流、迭代器、遊戲、SQL、Shell、並行、列舉與模擬 |
| [source/models-ai.js](source/models-ai.js) | 4 | BPE、向量近鄰、Online Softmax、Token 排程 |

互動圖顯示目前處理的元素、已完成的部分及尚未處理的部分，搭配文字與變數值逐步說明。可以先猜下一步，再點一次確認；輸入不合格式時，欄位旁會提示如何修改。

## 原始檔與建置

建置使用 **Python 3.10 以上**與標準函式庫；模型與介面測試使用 **Node.js 22 以上**。在完整原始碼資料夾執行：

```sh
python practice/projects/build_downloads.py
python build.py
```

建置會讀取 `tools/embed_python_runtime.py` 及 `vendor/pyodide/` 中固定版本的五個核心檔，把 Python runtime 壓縮後嵌入 `index.html`。這些檔案已包含在原始碼與 ZIP，建置不需要下載 runtime；產生的單檔 HTML 可直接離線執行兩種語言。Pyodide／Python 授權文字與來源說明一併保留在 vendor 目錄。

| 路徑 | 用途 |
|---|---|
| `chapters/01.html`–`25.html` | 177 個單元的正文、圖解、程式、練習與互動入口 |
| `source/shell.html`、`reader.js`、`reader.css` | 閱讀、逐單元進度與響應式版面 |
| `source/app.js`、`styles.css` | 搜尋、書籤、儲存、主題與列印 |
| `source/practice-data.js`、`training-core.js`、`training-ui.js` | 190 題、評分、間隔複習與練習流程 |
| `source/learning-path.js`、`progress-transfer.js`、`course-sync.js` | 前置知識、跨課程專題與進度合併／同步檔 |
| `source/code-arena.js`、`arena-evaluation.js`、`arena-projects.js` | 39 題實作、差分案例、操作量評量與整合專題 |
| `source/arena-python.js`、`tools/embed_python_runtime.py`、`vendor/pyodide/` | Python Worker、原生 Python 評測與離線封裝 |
| `source/categories-*.json`、`category-order.json`、`category-ui.js` | 73 類索引與對應單元、模型 |
| `source/labs.js`、`models-*.js`、`topic-labs.js` | 74 種逐步模型與播放器 |
| `source/exploration-studio.js`、`exploration-studio.css` | 六個探索工作台 |
| `source/curriculum-labs.js`、`curriculum-labs.css` | 14 個進階互動實驗 |
| `build.py` | 組合單檔教材、程式上色、檢查錨點與內部連結 |
| `tests/examples_01.py`–`examples_25.py` | 與正文同步的 Python 實作及驗證 |

修改 `chapters/`、`source/` 或 runtime 封裝程式後重新建置。新增題型或類別時，同時填入正確的單元與模型識別碼；內容與分類測試會核對入口。

## 驗證

### 建置、正文、評量與模型

```sh
python build.py
node practice/generate.js
python tests/test_build.py
python tests/test_category_coverage.py
python tests/test_curriculum_expansion.py
python tests/test_python_judge.py
node tests/test_labs.js
node tests/test_extended_labs.js
node tests/test_models_core.js
node tests/test_models_algorithms.js
node tests/test_models_structures.js
node tests/test_models_applied.js
node tests/test_models_ai.js
node tests/test_exploration_studio.js
node tests/test_curriculum_expansion.js
node tests/test_training.js
node tests/test_learning_coach.js
node tests/test_progress_transfer.js
node tests/test_engineering_path.js
node tests/test_growth_path.js
python tests/test_engineering_projects.py
python tests/test_capstone_projects.py
python tests/test_autograd_engine.py
node tests/test_code_arena.js
node tests/test_arena_polyglot.js
node tests/test_arena_depth.js
node tests/test_practice_package.js
node tests/test_dom.mjs
```

`test_practice_package.js` 會逐題執行離線 Python 參考解，核對完整案例與操作量檢查，再把報告交給教材目前的匯入器讀取。CI 會在測試與封裝前重新產生練習包。

`test_arena_depth.js` 會拒絕 20 種已知錯解，並枚舉小型水塘取樣的隨機路徑，核對各子集機率。`test_learning_coach.js` 與瀏覽器測試核對每日選題、各章實作入口、跨裝置還原及歷史能力成果。

`test_build.py` 核對章節、錨點、Python 語法與正文範例；兩支 curriculum 測試檢查每個單元的題目、來源與新增演算法，並用窮舉或獨立實作對照。`test_arena_polyglot.js` 會執行 JavaScript／原生 Python reference，檢查 1,014 個案例與 12 個操作量探測，並確認線性搜尋、平方視窗與平方區間列舉會被拒絕。

25 組正文範例可各自執行，例如 `python tests/examples_19.py`。PowerShell 一次執行全部：

```powershell
Get-ChildItem tests/examples_*.py | ForEach-Object { python $_.FullName }
```

新進階專案測試會解壓當次建置 HTML 內的真實下載檔，再執行學員流程。請先執行 python build.py；自動微分使用 NumPy，訓練、推論及研究實驗使用 PyTorch，套件需求與執行方式列在各專案 README。

### 真實瀏覽器

使用 [Playwright Library](https://playwright.dev/docs/library)。Windows 可沿用已安裝的 Chrome，將套件放到獨立的工具資料夾：

```powershell
$testTools = Join-Path $env:LOCALAPPDATA "learn-cs-test-tools"
npm.cmd install --prefix $testTools --no-package-lock --no-audit --no-fund playwright@1.65.1
$env:NODE_PATH = Join-Path $testTools "node_modules"
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node tests/test_browser.js
node tests/test_topic_browser.js
node tests/test_exploration_browser.js
node tests/test_curriculum_browser.js
node tests/test_training_browser.js
node tests/test_learning_coach_browser.js
node tests/test_training_storage_browser.js
node tests/test_code_arena_browser.js index.html
node tests/test_arena_polyglot_browser.js index.html
node tests/test_learning_experience.js
node tests/test_course_sync_browser.js
node tests/test_engineering_browser.js
node tests/test_interview_browser.js
node tests/test_growth_browser.js
node tests/test_advanced_curriculum_browser.js
node tests/test_ux_review_browser.js
node tests/test_engineering_storage_browser.js
```

| 測試 | 範圍 |
|---|---|
| `test_browser.js`、`test_topic_browser.js` | 177 個單元、73 類入口、逐步模型、搜尋、書籤、閱讀切換、列印與停用 JavaScript |
| `test_exploration_browser.js`、`test_curriculum_browser.js` | 六個探索工作台與 14 個進階實驗的自訂輸入、結果、預測、鍵盤與手機操作 |
| `test_training_browser.js`、`test_training_storage_browser.js` | 選題、複習、暫停續答、多分頁及儲存失敗 |
| `test_code_arena_browser.js`、`test_arena_polyglot_browser.js` | 39 題雙語執行、錯誤、逾時、取消、操作量、草稿、自訂輸入與 1280／390／320px 版面 |
| `test_learning_experience.js` | 初次學習動線、前置知識、逐單元完成、匯入合併與手機導覽 |
| `test_course_sync_browser.js` | 等待讀檔或寫檔時修改草稿，以及持續修改時的保留與同步提示 |

`test_arena_polyglot_browser.js` 不帶參數時，會另建 `file://` 離線測試頁；帶 `index.html` 時驗證建置後的完整教材。設定 `COURSE_SCREENSHOTS` 可保存支援該選項的測試截圖，學習動線測試會另外保存到 `docs/review/upgrade-20261202/`。

GitHub Actions 會依序建置、執行以上核心與瀏覽器回歸，再封裝原始碼。ZIP 包含 `tools/` 與 `vendor/`，可以重新建置含 Python runtime 的教材；原有流程會更新生成的 HTML 與原始碼 ZIP。

## 參考

逐步圖解與閱讀方式參考 [Designed to Scale](https://designed-to-scale.vercel.app/#/) 及同作者的 [Algo Lab](https://byte-sized-algorithms.vercel.app/)。各章的技術內容附原始文件、教材或論文連結。


## 工程成長路徑與兩課學習護照

在「學習路徑」選軟體工程、ML 系統或研究工程，以及 Junior 到 Principal 的練習階段。每個目標直接連到可執行專題與作品評審。

「今天」會依實際錯題安排不同條件的追問；「我的進展」可以匯出兩課學習護照，合併作答、筆記、草稿、作品和共同目標。

- [使用方式與驗收標準](docs/growth-path.md)
- [新實作專案課程](docs/capstone-curriculum.md)
