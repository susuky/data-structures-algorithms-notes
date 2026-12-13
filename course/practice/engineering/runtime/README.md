# 執行緒、程序與記憶體：把慢服務修到可以解釋

這個事件匯入器一到尖峰就吃光記憶體，多開幾個 worker 反而還會少算資料。你要修好共享計數器、實作有界工作佇列，讓取消訊號與 deadline 能確實停下工作，最後再根據實際量測決定什麼時候該開多程序。

## 開始

環境需要 Python 3.9 以上與標準函式庫。進入這個資料夾後依序執行：

```shell
python test_project.py
python test_project.py --module reference
python benchmark.py --module starter --rows 12000 --cpu-limit 10000
python benchmark.py --module reference --rows 12000 --cpu-limit 10000
```

第一道指令會跑你修改後的 `starter`；一開始的 `starter` 故意重現了競爭條件、無界緩衝、無法取消與 deadline 失效這幾種錯誤。`reference` 應該會通過全部 17 項測試。執行 `benchmark` 時會先預熱一次，每項取三次中位數，並另外量測記憶體配置峰值。

## 今天先完成哪一段？

| 段落 | 操作 | 交付 |
|---|---|---|
| 25 分鐘 | 用兩個 `Barrier` 排出 lost update，修好 `counter` | 六人 × 25 輪 ＝ 150，並說明鎖的保護範圍 |
| 60 分鐘 | 完成 `bounded_map` 的佇列、workers 與順序還原 | 輸出正確且 `peak_queued <= capacity` |
| 45 分鐘 | 補齊入口 deadline、`Event`、join 與例外傳遞 | 取消、逾時與 producer／worker 例外測試 |
| 50 分鐘 | 串流解析 JSONL；比較 thread／process、row／column | 三組規模數據與一頁效能決策 |

## 契約與實作地圖

- `counter(participants, rounds)` 要回傳所有已完成的 increment 總數。`Barrier` 只用來對齊競爭起點；鎖只要包住 read-modify-write 區段就好。
- `bounded_map(fn, items, workers, capacity, timeout, cancel, stats)` 會呼叫 `fn(item, stop_event)`，照輸入順序回傳結果，排隊中的項目最多不超過 `capacity` 個。注意回傳的輸出 list 依然會跟總筆數成正比。
- 工作函式必須在短運算區塊、`Event.wait` 或有限 I/O timeout 之間回到取消點。一旦收到錯誤，主執行緒就要停止繼續提交、join 所有 worker，再把原始例外拋回呼叫端。
- `stream_total(path)` 要忽略空白行並逐行解析 JSON，最後回傳 `(count, sum(amount))`，負數金額也必須保留。
- `count_primes(limit)` 必須放在模組頂層，好讓 `spawn` 啟動的子程序能正常載入；`benchmark` 的 main guard 則用來防止子程序又遞迴建出新的 pool。

## 思考共享狀態，而不是猜排程

`starter` 在每一輪都會先讓所有執行緒讀到同一個 `value`，再一起寫回 `old + 1`，所以跑完 25 輪結果永遠是 25。因為測試直接控制了交錯順序，這個失敗每次都能穩定重現。

`reference` 的做法是等大家通過 `Barrier` 後才去搶 `Lock`，完成一整次「讀取、加一、寫回」才放開鎖。如果寫反了——先拿著鎖再去等 `Barrier`——其他執行緒全都會卡在鎖外面進不來。只要把等待關係畫成圖，就能一眼看出死結是怎麼發生的。詳細原語可以對照官方 [threading](https://docs.python.org/3.9/library/threading.html) 文件裡的 `Lock`、`Barrier` 與 `Event`。

## 容量就是一項產品決策

假設每件輸入占 64 KiB、配置 4 個 worker、佇列容量為 32，那麼排隊加上執行中的輸入大約需要 2.25 MiB，另外還要加上 producer 手上目前那一筆與輸出空間。如果到達率是每秒 120 件、服務率只有每秒 100 件，30 秒下來就會積壓 600 件。把佇列容量調大只是把「塞滿的時間」往後延；想讓服務長期穩住，只能降低到達率、拉高服務率，或訂出明確的拒絕與丟棄策略。

這份實作選擇直接阻塞 producer，把背壓傳回上游。如果你想改成「滿了就丟掉最舊資料」，這會直接改變業務語意，務必先補上遺失計數器與對應測試再動手。規格細節可參考 [Queue](https://docs.python.org/3.9/library/queue.html)。

## Deadline 與取消

系統只會在入口處建立一次單調遞增（monotonic）的 deadline。不管是 producer 等佇列空位，還是主執行緒等 worker 收尾，全都拿這個同一個時間點來比對。就算總共只有一件工作，只要執行太久照樣會逾時，絕不會因為「工作已經送進佇列」就讓期限失效。

`Future.result` 的 `timeout` 只管呼叫端願意等結果等多久。要讓正在跑的工作真的停下來，工作函式必須讀取 `Event`，主執行緒則要在函式回傳後確實 join 所有 worker。測試會同時檢查拋出的例外型別以及有沒有殘留執行緒，細節可參考 [concurrent.futures](https://docs.python.org/3.9/library/concurrent.futures.html)。

### 輸入來源也要交還控制權

對於一般的 iterable，`next(items)` 會在呼叫 `bounded_map` 的那個執行緒上執行。一旦 `next` 裡面做了阻塞的 `recv`，外層迴圈就得等到 `recv` 回傳才能檢查有沒有超過期限。因此當輸入是現成資料時直接傳 iterable 即可；如果是網路這類會阻塞等待的來源，就要改傳 `factory(stop_event, remaining)`，讓來源也能拿到同一份取消訊號與剩餘秒數。

可以跑下面這個真實 socket 對照程式觀察差異：

```shell
python source_demo.py
```

在 `source_demo.py` 裡，發送端會故意等 150 ms 才送出數字 7。blocking 模式直接呼叫 `recv`，結果 20 ms 的 pipeline 期限直到約 150 ms 後才被發現；cooperative 模式則把每次 `recv` 的 timeout 設成 `min(10 ms, remaining())`，因此能在回到取消點後立刻結束。程式裡也附帶了正常輸出 `[49]` 與中途取消的案例，結束前會確實 join 發送端與所有 worker。

```python
def source(stop, remaining):
    yield from socket_lines(connection, stop, remaining)

results = bounded_map(transform, source, timeout=0.02)
```

`socket_lines` 的完整實作就在 `source_demo.py`。`remaining()` 會回傳這次工作還剩多少秒，沒有設期限時回傳 `None`；每次 I/O 前都重新取得剩餘時間預算，逾時後就回到迴圈檢查 `stop`。遇到資料庫查詢或 HTTP client 時，同樣把剩餘時間傳進各自的 timeout API；讀檔則改成逐塊讀取並在短區塊之間檢查取消，視作業系統挑選可中斷的 I/O。已備妥的輸入、合作式來源與 worker 都有各自的回傳控制點，這些點共同決定了系統對取消訊號的反應速度。

## 量測與作業系統

在 Windows／CPython 3.9.15 的一次實測裡，四件 `limit=10000` 的質數計算工作中位時間分別是：sequential 29.5 ms、threads 29.5 ms、spawn 137.2 ms（樣本包含建立與關閉 pool）。試著把 `cpu-limit` 放大十倍，並另外寫一個重複使用 pool 的版本，找出「啟動＋序列化＋運算＋合併」成本出現拐點的位置，原理可對照 [multiprocessing](https://docs.python.org/3.9/library/multiprocessing.html)。

同一輪測試裡的 12,000 筆 JSONL 資料約 1.57 MB，改用串流解析後 Python 記憶體配置峰值只有約 34.9 KB。試著加上 `--rows 120000` 觀察成長曲線；注意計時和 [tracemalloc](https://docs.python.org/3.9/library/tracemalloc.html) 一定要分開跑，免得追蹤本身的開銷混進時間數據裡。

```shell
python -m cProfile -s cumulative benchmark.py --rows 20000
```

先用 [cProfile](https://docs.python.org/3.9/library/profile.html) 找出耗時熱點。做 row／column 量測時，同時改變了物件數量、讀取欄位數與存取順序，記得把推理寫成可以單獨驗證的假設。如果環境在 Linux 上，可以進一步用 `perf` 觀察硬體層級：

```shell
perf stat -e cycles,instructions,cache-misses,page-faults -- python benchmark.py --rows 200000
```

透過 [perf stat](https://man7.org/linux/man-pages/man1/perf-stat.1.html) 取得計數器後，就能從 `page-faults` 與 `cache-misses` 分別觀察頁面映射與 CPU 快取行為；調整資料規模、是否預熱以及隨機存取順序，就能看出哪項計數跟著變化。如果在 Windows 上，則先用程序效能工具比較工作集大小與 I/O，再拿可用的 profiler 追蹤熱點。

## 交付與審查

交付修正後的程式碼、測試輸出、三組規模下的量測數據以及一頁決策說明，寫清楚共享不變量、排隊上限、取消點位置、最適合的執行方式，以及哪一種工作負載會反轉你的結論。當審查者改動 worker 數量、主動注入例外或縮短 deadline 時，程式契約依然要完全成立。

進階實作：把輸出改成有界串流，並讓第一件工作故意卡得很慢、後面 10,000 件卻很快完成；決定系統允許多少亂序結果，實測記憶體上限與吞吐量，再把這組數據帶進系統設計教材的容量與故障演練。

## 排錯

- `spawn` 重複啟動程序：檢查建立 `pool` 的程式碼有沒有好好包在 `if __name__ == "__main__":` 裡面。
- worker 卡死不動：檢查是不是拿著鎖去等 `Barrier`，或是工作迴圈裡少了取消點。
- timeout 明明到了卻還等很久：確認底層 I/O 本身有設 timeout，並檢查工作函式每隔多久看一次 `Event`。
- 量出來的時間忽快忽慢：確認測試規模一致、關掉背景正在跑的大型程式，並改看多次執行的中位數與工作量統計。
