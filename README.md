# 資料結構與演算法

[閱讀與後半課程改版 · 2026-12-03](docs/review-upgrade-2026-12-03.md) · [工程實戰與再審驗收 · 2026-12-02](docs/engineering-upgrade-2026-12-02.md) · [完整升級與驗收 · 2026-12-02](docs/principal-upgrade-2026-12-02.md) · [先前升級紀錄 · 2026-12-02](docs/product-upgrade-2026-12-02.md)

[線上閱讀](https://susuky.github.io/data-structures-algorithms-notes/) · [學習路徑](index.html#learning-path) · [實作評測](index.html#engineering-workshop) · [73 類索引](index.html#topic-categories) · [工程實戰](index.html#engineering-path) · [單檔離線版](offline.html) · [原始碼 ZIP](data-structures-algorithms-source.zip)

這份教材包含 **25 章、177 個閱讀單元、190 道應用評量與 39 道 Python／JavaScript 實作題**。每個閱讀單元都配有自動評量，圖解系統則提供 74 種逐步模型、6 個探索工作台與 14 個進階互動實驗。內容從基礎的陣列、雜湊與搜尋出發，一路延伸到字串索引、圖論與效能分析，最後帶你把演算法實際用在 RAG 檢索、推論排程與重試去重等系統場景。

平時可以直接開啟 `index.html` 閱讀；需要帶走離線使用時，下載 `offline.html` 就好，這一個檔案就包含教材閱讀、互動圖解、Python／JavaScript 評測與專題 ZIP。其中的 Python 執行環境採用隨教材封裝的 Pyodide 與標準函式庫，目錄版會等到第一次執行 Python 程式時才載入。

## 每日能力訓練與專業作品

Windows 下載 [兩課離線包](downloads/learning-bundle.zip)，完整解壓縮後雙擊最外層 `study-launcher.exe`，按「啟動學習」。視窗可設定 AI 導師、模型與同網路裝置同步；[啟動器說明](docs/windows-launcher.md) 列出完整操作。

從「今天的練習」設定 5、15、30 分鐘。能力診斷保存草稿、提示與新情境表現，隔週複驗追蹤保留；每天依尚未完成的練習、實際錯因與到期複習接續。

「專業實戰與作品」提供軟體與後端、ML 系統、研究工程、Staff / Principal 四條主線與 25 個演進階段。免費自主複驗會保存規準證據、需求變更、重跑結果與英文答辯；AI 導師依本版程式與原始輸出逐項評審，再追問改題。主線分別顯示送出、AI 規準、自主複驗與執行檢查，隔週安排新條件重驗。真人評審在「作品工具」中選用。

同列「長期作品」把同一 repository 延伸為 6／12 個月的契約、交易、成本、遷移、事故與交接紀錄，提供四種職務與 Junior 至 Principal 的五級規準。Release Ledger、原生 deadline／優先權繼承與 compiler IR pass 都附可執行 starter、reference 和獨立 oracle。作品 JSON／Markdown 會帶走當前與歷史版本、AI 評審與答辯；詳見 [長期作品](docs/career-training.md)、[原生系統實作](docs/native-systems.md)。

閱讀頁「推理追問」會帶入目前單元；自問練習可離線使用。[學習服務](docs/study-service.md) 說明 AI 設定與自動同步；[專業實戰](docs/professional-practice.md) 提供主線與評審流程，[原生語言橋接](docs/native-language-bridges.md) 帶你進入 C++、Rust、Go、CUDA 實作。

建置者先在 Windows 執行 `python tools/package_windows_launcher.py` 產生啟動器。兩個 repository 並排且都建置後，執行 `python tools/package_learning_bundle.py` 產生雙課 ZIP。`python tools/package_source.py` 包含已追蹤與新增、未被 gitignore 排除的來源。

## 工程實戰：把程式交到別人手上

從訓練導覽就能進入 [工程實戰](index.html#engineering-path)。每個專案都拆成「教學」、「作品與評審」與「推理練習」三個部分，也支援直接下載離線 ZIP。

| 專案 | 實際操作與交付 |
|---|---|
| [執行緒、程序與記憶體](practice/engineering/runtime/README.md) | 重現 lost update 問題，實作有界佇列、任務取消與 deadline 控制；實際執行 socket、Windows spawn、串流處理與記憶體用量量測。 |
| [接手查詢服務與大型程式庫](practice/engineering/codebase/README.md) | 順著 API 追查到底層儲存與索引實作，修復租戶隔離、版本控制與分頁邏輯；透過獨立模型比對結果，並閱讀本機 CPython executor 原始碼。 |
| [面試與工程交付](practice/engineering/career/README.md) | 模擬六週開發週期，完整走過需求釐清、實作、故障排除、效能調校、組織採用與交接；練習排程反例、code review、串流 Top-K、英文技術說明與投資決策。 |
| [四場混合題實戰](practice/capstones/mixed-systems/README.md) | 在成本受限路徑、加權排程、租戶配額與動態連通等情境中組合多種資料結構，並透過獨立 oracle 進行驗收。 |

工程實戰共有 5 個專案、22 個作品交付階段與 38 道開放推理題。完成作品與條件自我檢查後，就能匯出包含該版本作品的評審用 HTML 檔；評審人員可離線填寫評語並下載 JSON，交由作者匯回系統。只要作品經過修改，就必須重新進行自我檢查，前一版的評語則會留在歷史紀錄中。計時面試模式會自動保存草稿、提示使用紀錄與每一輪結果，並提醒你在七天後回顧已交付的作品。

工程實戰的進度會同步整合進「今天」、「我的進展」、全站搜尋以及 JSON／Markdown 匯出功能，課文頁面也另外提供靜態閱讀與列印入口。


## Principal：帶人做出更好的決定

[開始領導情境](../system-design-notes/index.html?project=capstone-principal-leadership&projectTab=build&projectStep=listen#engineering-path)：練習聆聽、主持分歧、向上溝通、授權與教練、事故溝通，以及組織採用。六個主題各有三組限制條件，每輪依序完成自己的決定、利害關係人的追問、兩份提案審閱、條件變更後的修訂，以及新情境遷移。判斷回饋會指出案例依據，首次作答與後續修訂都會留下來，方便回看自己改變了什麼。

每輪都能獨自完成；重新開啟會接回原本的步驟，「我的進展」會記錄獨練完成數，「今天」也會在七天後安排回顧。正式作品另有逐項評審與修訂紀錄。

評審頁提供逐項四級評量表、具體證據檢核、變更條件答辯與組織採用情境。收到回饋後應優先修訂；修改作品時舊版評語仍會保留，最新版本的作品則會重新接受審閱。所有的演練草稿、歷史決定與正式作品都會跟著學習進度一併保存。

選定從 Junior 到 Principal 的工程方向後，「今天的訓練」就會自動串接對應的作品，依照未完成的練習、錯題衍生的新情境、到期複習與待修訂作品來排程。剛開始的新學員也可以直接從第一組題目著手。

[後訓練專題](../system-design-notes/index.html?project=capstone-post-training&projectTab=learn#engineering-path) 提供可在 CPU 上直接執行的 DPO 訓練、群組切分、成對評估、reward hacking 反例與發布取捨練習；另外也可以在 [選擇深入領域](docs/career-specializations.md) 找到對應研究、ML 基礎設施、推論、後訓練與即時系統的專屬作品。

## Principal 與 Frontier AI：完成可評審的作品

在 [學習路徑](index.html#learning-path) 選定工程方向與職涯階段後，就能順著路線直接打開對應的作品。Principal 路線包含 **6 份領導情境作品與 6 份技術策略作品**，Frontier AI 則以跨兩門課合計 **27 份作品**計算；每一份作品都必須完成實作與自我檢查、匯出評審檔案，並將目前版本的審閱結果匯回系統。一旦修改了作品內容，該項目就會回到修訂狀態。

| 進階專案 | 要完成的工作 | 深入講義 |
|---|---|---|
| [自動微分引擎](index.html?project=capstone-autograd-engine&projectTab=learn#engineering-path) | 實作自動微分計算圖、broadcast 機制與矩陣梯度，並用自己寫的引擎訓練模型。 | [自動微分工作簿](docs/autograd-workbook.md) |
| [Principal 技術策略](../system-design-notes/index.html?project=capstone-principal-strategy&projectTab=learn#engineering-path) | 完成涵蓋八個季度的投資取捨、資料遷移、平台治理、事故決策與跨團隊採用規劃。 | [Principal 工作簿](../system-design-notes/docs/principal-engineering-workbook.md) |
| [連續批次推論引擎](../system-design-notes/index.html?project=capstone-inference-engine&projectTab=learn#engineering-path) | 實作分頁 KV cache、請求排程、EOS 判斷與取消機制，並實際量測推論延遲。 | [推論與平行訓練](../system-design-notes/docs/frontier-systems-workbook.md) |
| [平行訓練與故障恢復](../system-design-notes/index.html?project=capstone-parallel-training&projectTab=learn#engineering-path) | 拆解 TP、PP、EP 平行策略，比對輸出數值與梯度，並演練跨程序的故障續訓。 | [推論與平行訓練](../system-design-notes/docs/frontier-systems-workbook.md) |
| [論文重現與原創延伸](../system-design-notes/index.html?project=capstone-research-reproduction&projectTab=learn#engineering-path) | 定義實驗假說、執行配對多 seed 與消融實驗，完整解讀結果並交付研究報告。 | [研究方法工作簿](../system-design-notes/docs/research-methods-workbook.md) |

從專案的「教學」分頁下載 ZIP 後，照著裡面的 README 建立實作並跑完測試。接著把產生的結果 JSON 匯入「我的進展 → 兩課學習護照」，同時將程式碼、執行命令、量測數據與決策紀錄整理進對應作品中送交評審。只要將兩套教材的資料夾並排存放，就能沿著路線跨課開啟；更換裝置時，也能透過學習護照合併所有成果。

[完整路線、交付順序與驗收方式](docs/advanced-curriculum.md)

## 陌生題、閉卷推理與可執行專題

[陌生題挑戰](index.html#transfer-lab) 涵蓋全部 25 章的內容。每個題組都支援切換多種變式，包含構造反例、重建資料結構、交付最優方案、設計測試案例，或是推導並行與數值運算的狀態變化。系統會實際驗證你的輸出，只要邏輯正確，不同的合法拓樸順序、背包組合與反例都能通過驗證；推理區則會進一步要求寫出不變量、邊界證據與條件改變後的應對說明。

全部 177 個閱讀單元都附有「閉卷說一遍」功能：你必須在未看解答的情況下寫出推導過程、條件改變後的做法與具體證據，寫完後才能對照原題推導進行自評，系統接著會排入 1、3、7、14、30 天的回想練習。完成後的回想練習與陌生題挑戰都會紀錄在每日活動中，包含草稿、提示紀錄、評量結果與合併時保留的版本全都能一併匯出。

在陌生題頁面中，你還可以離線下載三份完整的 Python 專題，每份都包含待修復的 starter 程式碼、行為測試與 reference 參考實作：

| 專題 | 要交付的工程證據 |
|---|---|
| [查詢索引與效能](practice/projects/profile_index/README.md) | 實作半開區間查詢，並量測操作次數、重複執行效能與記憶體成本 |
| [並行帳務與 Outbox](practice/projects/concurrent_ledger/README.md) | 實作 SQLite 交易、重送機制、並行不變量檢查與提交後事件發送 |
| [串流 Attention](practice/projects/attention_stream/README.md) | 實作數值穩定的 softmax、因果遮罩、分塊合併與記憶體空間取捨 |

解壓縮後進入專題資料夾，執行 `python test_project.py`，就能根據失敗的測試案例去修改 `starter.py`；想對照參考實作時，可執行 `python test_project.py --module reference`。查詢索引專題另外附有 `python benchmark.py --module reference` 供效能基準測試。

完成實作與效能量測後，從「學習路徑」就能銜接到另一套教材的 [Principal Engineer](../system-design-notes/index.html#principal-lab)，把程式碼實證、容量估算與故障分析帶進跨團隊的技術決策討論裡。

## 從一節開始，學完就驗證

首頁的「開始訓練」能依照 5、15、30 分鐘的時間預算安排到期複習與新題目，不確定從哪開始的話，也可以先做一組八題的能力診斷。作答完畢後會立刻顯示完整推導、錯因分析與對應的教材連結；如果只想針對單一主題加強，閱讀頁底部的「練習這一節」會專門挑選目前單元的題目。

[學習路徑](index.html#learning-path) 將全書切分為「寫對邊界」「選對結構與搜尋」「推導並驗證」「規模與進階模型」「把演算法接進服務」五個階段。每一章都會清楚列出前置知識、目前閱讀進度與獨立答對的題數，讓你自由決定要直接讀單元、刷完整章題目，還是挑戰最後的跨課程專題。

按下「標記讀完」會儲存目前單元的閱讀進度，系統則會根據獨立作答與到期重答的表現來累積你的能力進度。如果答錯或看過提示，題目會在 10 分鐘後重新出現；若是提前回來答對，則會保留原本排定的複習時間。獨立通過的題目會依 1、3、7、14、30、60 天的間隔排入複習，只要在首次答對後再完成兩次到期的無提示作答，就會正式計入「間隔複習通過」。

練習到一半切換頁面時，未作答完的答案、選項順序、把握程度與草稿都會自動存進「尚未完成的練習」裡。同一個瀏覽器的不同分頁之間也會即時同步訓練進度，閱讀筆記同樣會自動存檔。

系統每天都會推薦一個當下最適合的工程挑戰，可能是接續先前卡關的解法、練習剛讀完的章節、補齊延伸題，或是隔一週回來重新實作。在學習路徑的每一章裡，也都附有直接開啟實作題的入口。

## 直接寫 Python 或 JavaScript

[實作評測](index.html#engineering-workshop) 收錄了 39 道實作題，涵蓋二分搜尋、BFS、動態規劃（DP）、LRU 快取、精確滑窗限流、Softmax、向量 Top-K、Token 排程與工程整合情境。Python 與 JavaScript 共用同一套 **1,014 個基礎、差分、反例及規模測試案例**，並各自獨立保存程式碼草稿。全書 25 章每一章都配有可執行的實作題，內容囊括 KMP、Lazy Segment Tree、Fenwick Tree、平行邊圖中的橋、最大流、FFT、後綴自動機、水塘取樣與穩定排序。

選好語言後，點擊「執行評測」或按下 Ctrl／⌘ + Enter 就能開始跑測試。任何失敗的案例都會詳細列出輸入、預期值、實際輸出或錯誤訊息。程式碼會在獨立的 Worker 中執行，隨時都能手動中斷，修改程式或切換題目時也會自動取消前一次尚未跑完的評測。編輯器針對 Python 會將 Tab 轉成四個空白、JavaScript 則轉為兩個空白；在手機版畫面上，可以透過底部的「題目／程式／結果」固定按鈕快速切換檢視。

二分搜尋、前綴和與單調佇列這類題目還額外配有 **12 個操作量探測案例**，讓你透過調整資料規模 `n` 來觀察元素讀取次數的成長趨勢。舉例來說，即使線性掃描的輸出結果完全正確，只要超過二分搜尋允許的讀取預算，系統就會直接判定操作量未達標；必須同時通過功能驗證與操作量檢查，才會取得該題的通過紀錄。你也可以利用「自訂輸入與規模」填入自己的 JSON 參數來試跑。

線上執行環境可直接匯入 `collections`、`math`、`bisect` 等 Python 標準函式庫。如果想在自己的環境開發，也能透過「下載 Python 練習與結果」取得練習檔案（下載區會提示該題對應的執行指令），在本機用原生 Python 跑完評測後將結果 JSON 匯回教材保存。

完整原始碼中還附有 [Python 離線練習包](practice/README.md)，裡面收錄了全部 39 題的程式模板、1,014 個測試案例與 12 個操作量檢查；在本機執行完畢後，同樣能將結果匯回教材裡記錄。

提示會循序展開；點擊「換個條件再練」可以切換到另一道題目，同時保留原本的草稿。只要查看過提示或參考解法，系統就會留下一筆協助紀錄，並在個人進展中明確區分「獨立通過」與「有提示完成」。JavaScript 與 Python 的草稿分開儲存，無論重新整理頁面或切換語言都能無縫接著寫。

### 三個跨課程專題

學習路徑會依照你選擇的路線（完整課程或 AI 工程）以及閱讀進度即時更新推薦項目，每個專題也都會標明先備單元。在這裡完成演算法實作後，就能順勢銜接到系統設計教材，進一步驗證系統容量、介面契約與故障時的行為表現。

| 實作評測 | 對應設計工作室 |
|---|---|
| [RAG ACL、版本與刪除](index.html?challenge=code-rag-consistency#engineering-workshop) | [具權限的企業檢索](../system-design-notes/index.html?scenario=rag#engineering-workshop) |
| [Token 批次、Admission 與 Deadline](index.html?challenge=code-admission-control#engineering-workshop) | [多租戶 LLM 推論](../system-design-notes/index.html?scenario=llm#engineering-workshop) |
| [Retry 去重與租戶 Quota](index.html?challenge=code-retry-ledger#engineering-workshop) | [訂單與扣款](../system-design-notes/index.html?scenario=orders#engineering-workshop) |

「我的進展」會完整記錄首次獨立通過、一週後再次通過以及延伸題的成果。就算之後嘗試新解法時不小心改壞而失敗，先前的通過成果依然會妥善保留，畫面上也會把最新未通過的測試案例列出來方便除錯。匯出的 Markdown 學習成果報告裡，還會一併附上你的實作程式碼與各項完成日期。

## 帶走進度，在另一台裝置接著學

在「我的進展」分頁可以匯出完整的 JSON 備份與 Markdown 學習成果。JSON 檔涵蓋了作答歷史、閱讀進度、個人筆記、書籤、尚未完成的練習，以及 JavaScript／Python 的草稿與實作紀錄。匯入檔案時，選擇「合併兩份進度」能把兩台裝置的紀錄整合起來；如果想完全覆蓋目前的狀態，則選擇「匯入這份進度」。

在支援檔案選擇器 API 的瀏覽器中，介面還會顯示「建立同步檔」「選擇同步檔」「同步進度」三個按鈕。你可以把同步檔存在常用的雲端硬碟資料夾裡，換到另一台裝置時只要選取同一份檔案即可同步。如果讀寫檔案期間你在畫面上做了新的修改，系統會保留這些異動，並提示本次已完成同步，或提醒有新變動需要再按一次同步。

## 六個探索工作台

從「練習與專題」可以進入 [探索工作台](index.html#algorithm-labs)。你可以直接修改輸入資料、在心裡預測演算法的下一步變化，並立即對照實際狀態與操作次數。

| 工作台 | 可以操作什麼 |
|---|---|
| 排序與陣列 | 自由編輯正負數與重複值，透過滑鼠或鍵盤調整順序，並同步比較兩種排序演算法的過程 |
| 加權地圖 | 修改地形移動成本、起點與終點，比較 BFS 與 Dijkstra 的搜尋差異，觀察遇到斷路時的結果 |
| 二分搜尋 | 修改已排序資料與目標值，觀察演算法如何找到第一個重複值，以及找不到時該插在哪個位置 |
| 堆積 | 逐次執行插入與取出操作，同時對照樹狀圖與底層陣列變化，一直試到空堆積為止 |
| BST／AVL | 依序插入節點並比較樹高差異，逐步觀察 AVL 旋轉如何維持樹的平衡 |
| 雜湊碰撞 | 切換 chaining 與 linear probing 兩種策略，觀察發生碰撞、刪除元素與留下 tombstone 標記的過程 |

所有工作台都支援自動播放、暫停、單步執行與鍵盤操作，切換單元時會自動暫停播放；就算在 390px 與 320px 的窄螢幕手機上，也能順暢操作全部六種模式。

## 閱讀與搜尋

閱讀頁面預設一次顯示單一節的內容，方便專注吸收；需要對照整章的表格或前後脈絡時，可以隨時切換成「全章」模式。想找特定主題時，按 `/` 就能搜尋全書正文、程式碼與練習題，也能直接到 [73 類索引](index.html#topic-categories) 依中英文名稱或群組查詢，點下去就能打開對應的單元與互動模型。

你的逐單元完成狀態、筆記、書籤、主題設定與上次閱讀位置都會保存在目前的瀏覽器裡，不同分頁之間的閱讀進度與書籤修改還會自動合併。在手機上可從目錄切換單元，開啟列印模式則會展開全書內容與練習題推導；就算停用 JavaScript，依然能正常閱讀正文與靜態圖表。只要將 `data-structures-algorithms-notes` 與 `system-design-notes` 並排放在同一層上層資料夾中，就能自由切換教材與跨課程專題。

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
| Union-Find | 聯集查詢 | [13](index.html#c13-union-find) |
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

這 14 個實驗都支援自由修改輸入並預測答案，接著一步步觀察內部狀態變化並比對結果。每個對應單元也都附有 Python 實作、邊界情況說明與原始參考來源。

| 範圍 | 實驗與單元 |
|---|---|
| 效能與測試 | [搜尋工作量與快取區域性](index.html#c01-profile-cache)、[用反例找邊界錯誤](index.html#c12-property-tests) |
| 複雜度與 DP | [精確頂點覆蓋與 NP-complete](index.html#c12-hardness)、[Digit DP](index.html#c11-digit-dp)、[Convex Hull Trick](index.html#c11-convex-hull-trick) |
| 多項式 | [FFT 卷積](index.html#c15-fft) |
| 字串索引 | [Aho–Corasick 多模式比對](index.html#c16-multi-pattern)、[Suffix Automaton](index.html#c16-suffix-automaton) |
| 樹與區間查詢 | [LCA／Binary Lifting](index.html#c18-tree-queries)、[Sparse Table](index.html#c18-sparse-table)、[Heavy-Light Decomposition](index.html#c18-heavy-light) |
| 圖的路徑與流量 | [A*](index.html#c19-a-star)、[Floyd–Warshall](index.html#c19-all-pairs)、[Max-flow／Min-cut](index.html#c19-flow-cut) |

## 74 種互動模型

這裡的 74 種模型是依照模型識別碼計算。除了最初包含雙指標、BFS、二分搜尋、回溯與動態規劃的 14 種核心模型之外，另外五組共 60 種擴充模型也都共用同一套逐步播放器。

| 模型檔 | 數量 | 內容 |
|---|---|---|
| [source/labs.js](source/labs.js) | 14 | 核心陣列、線性結構、搜尋、貪婪、DP、Union-Find |
| [source/models-core.js](source/models-core.js) | 12 | 遞迴、前綴和、計數、樹走訪、BST、拓樸排序、Trie、位元 |
| [source/models-algorithms.js](source/models-algorithms.js) | 19 | 排序與選取、數學、KMP、雜湊、後綴陣列、機率與取樣 |
| [source/models-structures.js](source/models-structures.js) | 11 | 線段樹、Fenwick、AVL、生成樹、連通分量、最短路、幾何 |
| [source/models-applied.js](source/models-applied.js) | 14 | LRU、串流、迭代器、遊戲、SQL、Shell、並行、列舉與模擬 |
| [source/models-ai.js](source/models-ai.js) | 4 | BPE、向量近鄰、Online Softmax、Token 排程 |

互動圖會標示目前正在處理的元素、已完成區段與尚未處理的部分，並搭配文字解說與即時變數值逐步推進。操作時不妨先猜測下一步會怎麼走，再點擊按鈕驗證答案；如果輸入格式不符，欄位旁邊也會立刻提示該如何修正。

## 原始檔與建置

建置教材需要 **Python 3.10 以上版本**（只用到標準函式庫），執行模型與介面測試則需要 **Node.js 22 以上版本**。在完整原始碼資料夾中執行以下指令即可建置：

```sh
python practice/projects/build_downloads.py
python build.py
```

執行建置會一次產出日常用的 `index.html`（搭配 `assets/` 與 `downloads/`），以及獨立完整的 `offline.html`。Python 執行環境來自 `vendor/pyodide/` 的固定版本檔案：目錄版會在使用時延遲載入，單檔版則直接內嵌在檔案裡，因此無論建置或離線執行都不需要額外下載；相關授權與來源說明也保留在 `vendor/` 目錄中。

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
| `build.py` | 組合目錄版與單檔版、程式上色、檢查錨點與內部連結 |
| `tests/examples_01.py`–`examples_25.py` | 與正文同步的 Python 實作及驗證 |

只要修改過 `chapters/`、`source/` 或 runtime 封裝程式，都需要重新執行建置。若要新增題型或分類，請務必同時填妥正確的單元與模型識別碼，後續的內容與分類測試都會自動核對這些入口。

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

`test_practice_package.js` 會逐題執行離線 Python 參考實作，核對全部案例與操作量檢查，並將報告直接送進教材目前的匯入器做驗證；本機驗收會在測試與封裝前重新產生這份練習包。

`test_arena_depth.js` 會驗證系統能否拒絕 20 種已知的錯誤解法，並透過列舉小型水塘取樣的所有隨機路徑來核對各子集的出現機率；`test_learning_coach.js` 與相關瀏覽器測試則負責確認每日選題邏輯、各章實作入口、跨裝置還原以及歷史能力成果顯示無誤。

`test_build.py` 會檢查章節結構、錨點連結、Python 語法與正文範例；兩支 curriculum 測試則負責核對每個單元的題目、參考來源與新增演算法，並透過窮舉法或獨立實作來交叉驗證。`test_arena_polyglot.js` 會執行 JavaScript 與原生 Python reference，跑過全部 1,014 個案例與 12 個操作量探測，同時確認線性搜尋、平方時間視窗與平方區間列舉等不合規做法都會被系統退回。

25 組正文範例各自都能獨立執行，例如 `python tests/examples_19.py`。在 PowerShell 中可以用這行指令一次跑完：

```powershell
Get-ChildItem tests/examples_*.py | ForEach-Object { python $_.FullName }
```

進階專案測試會直接解壓縮當次建置教材的真實下載檔來跑一遍學員流程，因此測試前請務必跑過 `python build.py`。其中自動微分專題需用到 NumPy，訓練、推論與研究實驗則使用 PyTorch，詳細的套件需求與執行方式都列在各專案自己的 README 中。

### 真實瀏覽器

瀏覽器整合測試使用 [Playwright Library](https://playwright.dev/docs/library)。在 Windows 環境下可以直接沿用本機已安裝的 Chrome，並將 Playwright 套件裝到獨立的工具資料夾中：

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

不帶參數執行 `test_arena_polyglot_browser.js` 時，測試腳本會另外建立 `file://` 離線測試頁；若傳入 `index.html` 參數，則會直接驗證建置完成的整份教材。執行時設定 `COURSE_SCREENSHOTS` 環境變數可保留支援該選項的測試截圖，而學習動線測試的截圖則會另外存放在 `docs/review/upgrade-20261202/`。

提交前在本機完成建置與驗收：設定上方瀏覽器測試所需的 NODE_PATH、CHROMIUM_PATH，並安裝 Python Playwright、NumPy 與 PyTorch，執行 `python tools/check_local.py`。這會建置兩種閱讀入口、執行原有回歸與瀏覽器測試、CPU 訓練及原始碼 ZIP 解壓重建。提交產出的 HTML、assets、downloads 與原始碼 ZIP；每個 repo 驗收後集中一次 push。GitHub Actions 只在 main 的網站建置輸入變更時建置網頁，原有 GitHub Pages 自動發布設定維持不變；測試、訓練及打包驗收只在本機進行。

## 參考

逐步圖解與整體閱讀體驗的設計參考了 [Designed to Scale](https://designed-to-scale.vercel.app/#/) 與同作者的 [Algo Lab](https://byte-sized-algorithms.vercel.app/)，各章的技術內容也都有附上對應的原始文件、教材或論文連結。


## 工程成長路徑與兩課學習護照

你可以在「學習路徑」選擇軟體工程、ML 系統或研究工程方向，並挑選從 Junior 到 Principal 的練習階段，每個目標都會直接連往對應的可執行專題與作品評審流程。

「今天」分頁會依據你實際做錯的題目，安排不同條件的進階追問；「我的進展」則支援匯出兩課學習護照，方便你合併作答紀錄、筆記、程式草稿、作品與共同目標。

- [使用方式與驗收標準](docs/growth-path.md)
- [新實作專案課程](docs/capstone-curriculum.md)


## 共用程式與發布

兩門課的共用來源統一在系統設計 repo 編輯，改完後執行 `python tools/sync_shared.py` 同步過來。關於兩種入口、原始碼打包與提交流程，請見 [維護兩課教材](docs/maintaining-courses.md)。
