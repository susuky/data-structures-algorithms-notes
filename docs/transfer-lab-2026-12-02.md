# DSA 遷移學習與工程專題

## 學習者會得到什麼

25 章各有一個可換條件的陌生題家族。題目涵蓋反例構造、全部解集合、結構重建、任意合法拓樸順序、最優背包見證、測試設計、負邊最短路、多重圖橋、並行交錯與在線 softmax。評測接受所有符合契約的解；開放式推理附逐項證據與自評層級。

每日複習與閱讀核心仍使用原本的訓練流程；陌生題用來練習條件改變後重新推導。每個家族保留自己的變式、答案草稿、提示使用情況與推理。成果 Markdown 區分客觀作答與推理自評。重新載入、切換主題和匯入後可接續。

三個可下載專題包含 starter、同一組行為測試、參考解與完整教學。索引專題附 benchmark，SQLite 專題使用真正檔案與八個競爭連線，Attention 專題驗證因果前綴、極端分數與分塊記憶體。檔案嵌入 index，離線也能下載。

## 整合 API

- 樣式：`source/transfer-lab.css`。
- 腳本順序：`source/transfer-projects.js`、`source/transfer-lab.js`。
- Pane：`source/transfer-lab.html`，route `#transfer-lab`，容器 `#transfer-lab-content`。
- 掛載：`TransferLab.mount(container)`。
- 直達：`TransferLab.open('negative-window')` 或 `TransferLab.open(2)`。
- 取得狀態：`TransferLab.snapshot()`。
- 合併：`TransferLab.merge(left, right)`，不修改輸入。
- Markdown：`TransferLab.exportMarkdown()`。
- 儲存：`dsa-transfer-lab-v1`，由 `storageKeys` 公開。
- 狀態保存發出 `course:saved`，監聽 `course:import` 與相同 key 的 storage event。

狀態包含 `selected`、`updatedAt`、`variants`、`drafts`、`attempts`、`reviews`。草稿與推理依各自 updatedAt 顯示較新者；不同編輯來源的舊稿保存在 alternatives，可由畫面恢復；提示使用情況保留；變式進度取較大值；作答以事件 ID 合併。自評不寫入原本選擇題的精熟度。

改動 Python 專題後執行 `python practice/projects/build_downloads.py`，再執行既有 build.py。

## 驗證

```shell
node tests/test_transfer_lab.js
python tests/test_transfer_projects.py
node tests/test_transfer_lab_browser.js
```

模型測試包含合法替代答案、輸入契約、獨立成本 oracle、反例、三個 mutant、幾何退化、多重邊、快取到期、狀態合併與自評。Python 包裝測試要求參考解通過、故意有問題的 starter 被同一組測試抓到。瀏覽器使用離線 context，在 320、390、1440 px 驗證作答、提示、變式、重新載入、推理、匯入、專題下載、水平溢位與鍵盤焦點。

## 教材來源

主要內容與練習為專題原創，技術介面依下列一手資料核對：

- [Python 3.12 bisect](https://docs.python.org/3.12/library/bisect.html)
- [Python 3.12 tracemalloc](https://docs.python.org/3.12/library/tracemalloc.html)
- [SQLite isolation](https://www.sqlite.org/isolation.html)
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
- [Triton Fused Softmax](https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html)
- [Triton Fused Attention](https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html)
- [FlashAttention paper](https://arxiv.org/abs/2205.14135)
