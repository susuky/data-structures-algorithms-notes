# 查詢服務為何越用越慢？

你接手的服務要替一批事件回答數百個區間總額。`starter.py` 每個查詢都掃過完整事件，而且把右邊界也算進去。修正它，交付一份能說明時間與記憶體取捨的 code review。

## 契約

`range_totals(events, intervals, stats=None)` 接受 `(timestamp, amount)` 整數配對與半開區間 `[start, stop)`。事件可能未排序、時間重複、金額為負。空區間或反向區間結果為 0。保持原輸入不變；Python 整數結果保持精確。整批查詢共用同一份不可變事件快照。

解壓縮後在此目錄執行：

```shell
python test_project.py
python test_project.py --module reference
python benchmark.py --module starter
python benchmark.py --module reference
```

第一個指令測你的修改；參考解通過同一組行為測試。`test_against_independent_scan` 用獨立枚舉模型比對不同大小、負值、空集合與重複時間；`test_queries_do_not_rescan_events` 直接計算讀取事件數，不用機器速度決定通過與否。

## 從 bug 追到設計

畫出 `[2,3)`：時間 2 的兩筆都算，時間 3 的事件留給下一個區間。改成 `< stop` 後，再看查詢數 q 變大時的工作量。n 筆資料、q 個查詢的逐筆掃描是 O(nq)。排序一次後，把金額累加成 prefix；每個查詢用兩個 lower_bound 找邊界，再相減。完整批次的成本為 O(n log n + q log n)，索引使用 O(n) 額外空間。

`bisect_left(timestamps, stop)` 指向第一個不小於 stop 的位置，所以剛好排除 stop。重複時間會全部落在同一邊界規則內。Python 官方文件說明 [bisect 的插入位置與切分條件](https://docs.python.org/3.12/library/bisect.html)。

## 讓量測回答一個問題

先執行相同大小的兩個版本，再把 events 放大兩倍，接著只把 queries 放大兩倍。比較中位時間、event_reads 與 peak_extra_bytes。你應能指出哪個變動增加排序成本，哪個變動增加查詢成本。

計時迴圈與 tracemalloc 分開執行，避免記憶體追蹤成本混入時間數值。預熱一次後再取五次中位數，降低第一次載入造成的差異。結果由你執行的環境產生，報告附上 Python 版本、輸入規模與命令。

這裡的 `peak_extra_bytes` 是執行期間 Python 追蹤到的額外配置峰值。要評估整個程序的常駐記憶體，接著用作業系統程序工具觀察 RSS；要分析 CPU 指令、快取未命中與分支行為，則把熱路徑移到能使用 perf 或平台分析器的環境。Python 標準函式庫的 [tracemalloc](https://docs.python.org/3.12/library/tracemalloc.html) 與 [timeit](https://docs.python.org/3.12/library/timeit.html) 可延伸量測方式。

## CPU、配置與資料排列

事件配對是方便的介面，熱路徑則只需要 timestamps 與 prefix 兩個欄位。分開保存能讓搜尋不必每次走訪與時間無關的金額物件。進一步改成固定寬度陣列時，先確認 timestamp 與總額是否會超出欄位範圍；Python 的任意精度整數測試正好能抓到這個語意改變。

如果查詢按起點排序，可以嘗試批次掃描以降低隨機存取。若輸入持續更新，這份不可變 prefix 索引需要重建；可比較分段快照、Fenwick tree 或 segment tree 的更新成本。用讀寫比決定資料結構，提出每秒更新量、允許延遲與記憶體預算。

## 交付要求

提交修正後的 `starter.py`、測試結果，以及一頁 code review。說清楚原本右邊界錯誤的最小案例、重複工作的來源、複雜度與量測結果。加入你自己的測試，讓它在「只排序但每次仍掃描」的版本上失敗。

進階任務：支援每批新增 10,000 筆事件，同時保持讀者使用舊快照。寫出新舊快照切換的時機，並以兩個讀取執行緒驗證每次查詢都使用同一版本。再比較重建 prefix 與增量資料結構的總成本。
