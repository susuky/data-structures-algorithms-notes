# 演算法工程訓練驗收

日期：2026-12-02（Asia/Taipei）

本次驗收產物為專案內的 `index.html`。教材包含 25 章、163 個閱讀單元、73 類索引、74 種逐步模型與 6 個互動工作台，現在另有 50 道應用題與 16 個可執行的程式挑戰。

## 實作評測

16 個挑戰各有 8 個測試案例，共 128 個。內容包含二分搜尋、字串視窗、前綴計數、括號、區間合併、BFS、零錢 DP、Top-K、單調佇列、Union-Find、LRU、滑窗限流、推薦配額、穩定 Softmax、向量 Top-K 與 Token 排程。

JavaScript 在瀏覽器 Worker 執行，回報輸入、預期、實際結果與錯誤；逾時可中止。語法錯誤、例外、切題取消、改碼撤回結果、草稿與快捷鍵均已回歸。Python 可下載自足練習檔，執行後匯回 JSON；匯入會重新比對各案例的實際輸出。需要逐案例兩秒執行限制時，使用 [Python 評測工具](../practice/README.md)。

AI 章補入 BPE、近鄰搜尋、Online Softmax、Token 排程的工程推導。另修正 JavaScript／Python BPE 的 Unicode 同分排序，以及 Python 向量維度不一致時的處理；章節 Python 程式與可執行範例一致。

## 通過的驗證

| 範圍 | 結果 |
|---|---|
| 共用訓練模型 | 20 組；50 題／25 章 |
| 整合教材訓練流程 | 20 組；頁面錯誤 0、外部請求 0 |
| 真實儲存失敗回歸 | 4 組；全寫入拒絕、單鍵寫入／刪除／讀取失敗、還原、取消與重試 |
| 實作題參考解法 | 128 個 JavaScript 與 128 個 Python 案例 |
| 整合教材實作介面 | 真實 Chrome 完成 16 題／128 案例；逾時、取消、改碼、同步參考標記、跨日、Python 匯入、三種寬度通過 |
| Python 評測工具 | 4 組；另驗證 Python 3.9／3.12 相容性 |
| 建置與分類 | 建置 8 組；分類覆蓋 4 組 |
| 原閱讀介面 | 16 組；逐一走過 163 個單元、搜尋、書籤、列印與停用 JavaScript |
| 原模型瀏覽器 | 11 組；60 個模型、179 個預設、1,980 幀 |
| 章節範例與模型 | 25 章 Python 範例通過；核心、進階與應用模型套件通過；BPE 跨語言 105 個案例 |

`tests/test_training_browser.js` 已直接檢查提示開啟當下的紀錄與側欄目前位置。工作區測試載入建置後的 `index.html`，不只載入獨立元件。

## 重跑新增回歸

在專案根目錄執行：

```powershell
python build.py
node tests/test_training.js
node tests/test_code_arena.js
python tests/test_python_judge.py

$env:NODE_PATH = "$env:LOCALAPPDATA\learn-cs-test-tools\node_modules"
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node tests/test_training_browser.js
node tests/test_training_storage_browser.js
node tests/test_code_arena_browser.js index.html
node tests/test_browser.js
node tests/test_topic_browser.js
```

上述瀏覽器命令使用本次 Windows 環境已安裝的 Playwright 與 Chrome；CI 使用 Playwright 1.65.1 安裝 Chromium。

## 畫面證據

- [桌面訓練](review/dsa-training-desktop.png)
- [320 px 今日訓練](review/dsa-learning-hub-320.png)
- [390 px 實作評測](review/dsa-engineering-workshop-390.png)
- [獨立探索的失敗測資畫面](review/independent-code-failure-desktop.png)
- [深色模式](review/dsa-training-dark.png)

## 八項審查

| 審查項目 | 本輪交付與驗證 |
|---|---|
| 探索式測試 | 從空進度進站，走完診斷、錯題、教材連結、筆記、書籤、工程挑戰、離開與重開；另由獨立審查流程操作。 |
| 功能完整性 | 每日訓練、八題診斷、5／15／30 分鐘、AI 路線、章節練習、錯題與到期複習、工程成果、JSON 備份及 Markdown 匯出。 |
| 知識完整性 | 兩套共 98 題覆蓋 49 章；45 題數值題獨立驗算、53 題選擇題複核，所有教材錨點存在。AI 內容新增 19 段工程推導與算例。 |
| 互動性 | 作答後看推導與反例，連回實驗和教材；工程工作區接受自己的解法或配置，依實際輸出與約束給回饋。 |
| 業務邏輯 | 草稿、提示、重載、日期、到期排程、參考輔助、改碼撤回舊結果、匯入失敗還原，都有對應回歸。 |
| UI／UX | 實際查看 1280 px 桌面、390／320 px 手機畫面；檢查淺深色、鍵盤、抽屜、長表格、錯誤回饋與側欄目前位置。 |
| 回歸測試 | 元件測試、獨立探索與整合教材三個層次；實際發現的問題加入自動化，新增測試接入 GitHub Actions。 |
| 免費／付費意願 | 免費使用的理由是完整離線教材、可操作模型與有方向的每日練習；付費價值集中在能驗收的實作／設計、具體失敗回饋、可帶走的成果與跨日複習。 |

## 複習與能力紀錄

答錯或看過提示後答對，10 分鐘後重新練習。首次獨立答對後，後續間隔為 1、3、7、14、30、60 天；只有到期且跨過本地日期的獨立作答才推進後續階段。同一天重複答題不會增加階段，也不會把原到期日一直往後推。

「間隔複習通過」表示首次獨立答對，再完成兩次到期的無提示作答。例如第 0 天首次答對、第 1 天和第 4 天再答對，即達成這項紀錄。看過工程參考後，當天重設仍保留參考標記；隔日從起始碼或初始配置重做，可再驗證獨立完成。跨日邏輯已在 Asia/Taipei 的 23:30 → 00:30 情境回歸。

選項在每組練習開始時洗牌；進行中的順序、答案草稿、把握程度、提示與中斷位置會保留。工程實作成績與知識題複習各自記錄，並在「我的進展」一起呈現。

## 本輪實際修正

- 建置時拼接 JavaScript 的換行字元錯誤，曾讓整合頁腳本無法解析；修正後以產出的 HTML 執行真實瀏覽器測試。
- 改寫程式後仍顯示上一版「全部通過」；現在修改即撤回舊結果，並取消尚在執行的舊任務。
- 參考解法與提示使用原生 details 的非同步 toggle 才保存，立即匯出或重設會漏記；現在開啟的 click 當下保存，測試直接同步讀取狀態。
- 系統設計的閱讀儲存鍵名錯誤，以及匯入後 pagehide 把舊書籤寫回；已改為正確鍵名與匯入生命週期。
- 匯出只讀已保存資料，漏掉瀏覽器拒絕儲存時的最新草稿；現在匯出工作區與閱讀器的即時狀態。
- 部分匯入失敗留下新舊資料混合並重新載入；現在還原已改寫資料，保留原頁與預覽，成功後才重載。
- 筆記保存失敗仍顯示已保存；現在顯示「暫存於本頁」，內容仍可匯出。
- 跨日工程練習覆蓋前一天活動；現在保留提交歷程。
- 工程工作區側欄錯標「今天的訓練」，以及 320 px 導覽換行；已修正並納入瀏覽器回歸。
- LLM 專題原先 KV 容量與費用限制沒有可行解；重新對齊題目假設，驗證參考設計、替代設計與邊界配置。

## 商用功能對照與產品取捨

[Educative 系統設計課程](https://www.educative.io/system-design-courses)把能力評量、個人路徑、模擬面試和回饋連在一起；[Boot.dev 練習](https://www.boot.dev/practice)包含寫程式、除錯、個人化練習與間隔複習。這次據此把訓練入口、可評測的工作與後續複習放在同一條使用路徑上。

教材的付費價值由三種可見成果支撐：程式真的通過測資；設計在正常、尖峰與故障約束下通過驗算；學習者能帶走配置、驗收結果、程式草稿與自己的取捨說明。介面的能力統計也區分獨立完成與參考後完成。

## 檔案與入口

- 首頁「開始訓練」：開始或接續當前練習。
- 「今天」：`index.html#learning-hub`。
- 「練習」：`index.html#practice-session`。
- 工程工作區：`index.html#engineering-workshop`。
- 「我的進展」：`index.html#learning-progress`。
- 頁尾「下載離線教材」取得單檔 HTML；「教材原始碼」取得含來源、測試與說明的 ZIP。
- [知識與獨立探索審查](knowledge-review.md)記錄章節推導、原始來源與獨立操作結果。

新增瀏覽器測試已納入 CI。此紀錄的執行結果來自 Windows Chrome／Playwright；GitHub Actions 會在提交後執行工作流程。
