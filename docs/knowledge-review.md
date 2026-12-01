# AI 演算法教材知識審查

2026-12-02

## 修正的實際問題

### BPE 平手規則與 Python 不一致

JavaScript 原本將 pair 先 JSON 序列化，再比較 JSON 字串。遇到引號、換行或 Unicode 補充平面字元時，順序和 Python 的 token tuple 字典序不同。

已重現的例子：

| 輸入 | Python 第一輪 | 原 JavaScript 第一輪 |
|---|---|---|
| 換行字元接 AB | 換行+A、B | 換行、AB |
| 引號接 AB | 引號+A、B | 引號、AB |
| U+10000、U+E000、U+10000 | U+10000、U+E000+U+10000 | U+10000+U+E000、U+10000 |

現在 JavaScript 逐 token、逐 Unicode code point 比較，與 Python 相同。回歸會執行 105 組文字的 Python 和 JavaScript 實作，比對每一輪合併；涵蓋引號、換行、反斜線、空格、emoji、補充平面字元、同頻與重疊 pair。

### 向量維度被 zip 靜默截斷

原 nearest_k 對二維查詢 (0,0) 與三維點 (0,0,100) 算出距離 0。實作改為檢查相同非零維度、有限座標、k 的整數範圍。章節與 tests/examples_25.py 的函式 AST 已比對一致。測試包含不同維度、無限值、越界 k，以及 k=0 和空候選。

### 第 25 章 README 表格斷裂

第 25 章原來放在 Python 版本說明之後，無法成為章節表格的一列。現在接在第 24 章後。

## 新增的工程練習

四個單元各補一段從演算法走向系統的練習：

- BPE：重播 Unicode、特殊字元與同頻情境；tokenizer 與模型版本共同部署。
- 向量檢索：固定 metric、正規化與可見集合，量 exact ground truth 對 ANN 的 recall／延遲曲線。
- Online softmax：合併兩塊的最大值與分母狀態，同時處理 attention 的加權分子。
- Token 排程：比較 FIFO 與 round-robin，延伸到到達時間、取消、KV 與 admission control。

## 驗證結果

- 四個模型原有 preset、不變量與無效輸入測試通過。
- 105 組 BPE 跨語言逐輪比較通過。
- Python AI 範例與新增維度／數值／k 測試通過。
- 章節中四個 Python 函式與可執行檔案一致。
- 原 AI 章節相關連結納入 18 個不重複 URL 核對，皆回傳 HTTP 200。

## 來源

- [Hugging Face：Byte-Pair Encoding](https://huggingface.co/learn/llm-course/chapter6/5)
- [Faiss：向量搜尋](https://faiss.ai/)
- [Online normalizer calculation for softmax](https://arxiv.org/abs/1805.02867)
- [FlashAttention：IO-aware exact attention](https://arxiv.org/abs/2205.14135)
- [vLLM](https://docs.vllm.ai/)

## 學習產品的驗收重點

[Boot.dev 練習](https://www.boot.dev/practice)以寫程式、修 bug、即時回饋與間隔複習支援訓練。對本教材，付費價值應出現在具體反例、錯誤定位、獨立實作與延後複習。

測試一條完整使用路徑：做錯 → 看見具體失敗案例 → 回到程式或互動步驟 → 修好 → 使用新輸入再驗證 → 保存能力證據 → 到期複習。新增題目時，至少保留一組會讓直覺錯解失敗的案例，以及能表現工程取捨的輸入規模。

## 題庫獨立複核

兩套題庫共 98 題，覆蓋 49 章、每章至少 2 題。45 題數值題已用獨立算式驗算；53 題選擇題已檢查正解與回饋。所有 lesson 錨點都存在於所屬章節，題目 ID 不重複，每個選項都有解釋。

審查要求把只憑字面就能排除的選項換成實際工程錯法，並在介面洗牌選項。負數滑窗的反例改為 [1, -1, 3]、target=3，能直接重現正數滑窗漏掉長度 1 最佳解。

## 獨立探索與儲存回歸

使用獨立的 Chrome Playwright context，從首次使用的空進度開始操作。桌面寬度 1280，手機寬度 320 與 390；實際查看截圖，練習和工程工作區沒有頁面水平溢位，測試期間沒有 pageerror。

探索中重現兩個會影響學習紀錄的問題：

1. 瀏覽器拒絕保存時，整包匯出原本只讀 localStorage，漏掉頁內最新的工程草稿。匯出現改從工作室與讀者的即時狀態取資料；未寫入磁碟的草稿、筆記、書籤都能包含在進度檔。
2. 匯入若只有工作室寫入失敗，原本會留下「新訓練進度＋舊草稿」並重新載入，失敗訊息隨之消失。匯入現會還原本次已改寫的資料，保留原頁面、原進度及匯入預覽，讓使用者取消或重新嘗試。所有資料成功寫入才重新載入。

這兩個問題已納入 `tests/test_training_storage_browser.js`。兩套教材各跑 4 組瀏覽器回歸，全部通過：

- 全部寫入遭拒時，從頁內匯出最新工程草稿、筆記與書籤。
- 工作室寫入失敗時，保留所有舊資料；取消和恢復寫入後重試。
- 工作室刪除失敗時，保留所有舊資料；重試成功後移除舊草稿。
- 工作室讀取失敗時，保留所有舊資料；取消和恢復讀取後重試。

測試直接載入本次建置的 index.html，每個案例使用新的瀏覽器儲存空間。

演算法的完整操作還包括：首頁直接開始練習、暫停後進入實作評測、執行起始碼、閱讀失敗案例的輸入／預期／實際、手寫 lower_bound、重新載入確認草稿、執行全部通過。這次獨立實作成功記錄為一題獨立通過。

探索也重現「修改通過的程式後仍顯示舊的全部通過」；實作評測的修正與回歸由同輪工程修正處理。

畫面證據位於 docs/review/independent-code-failure-desktop.png、independent-code-mobile-390.png 與 independent-code-mobile-320.png。
