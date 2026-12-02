# 執行緒、程序與記憶體：把慢服務修到可以解釋

事件匯入器在尖峰時吃掉記憶體，開更多 worker 後又少算資料。你要修正共享計數器、實作有界工作佇列，讓取消與 deadline 能真正結束工作，再用量測決定何時開程序。

## 開始

Python 3.9 以上，使用標準函式庫。在此資料夾執行：

```shell
python test_project.py
python test_project.py --module reference
python benchmark.py --module starter --rows 12000 --cpu-limit 10000
python benchmark.py --module reference --rows 12000 --cpu-limit 10000
```

第一個指令測你修改的 starter；原始 starter 會重現競爭、無界緩存、取消與 deadline 的錯誤。reference 應通過 17 項測試。benchmark 先預熱，每項取三次中位數，另量配置峰值。

## 今天先完成哪一段？

| 段落 | 操作 | 交付 |
|---|---|---|
| 25 分鐘 | 用兩個 Barrier 畫出 lost update，修 counter | 六人 × 25 輪 = 150，說明鎖範圍 |
| 60 分鐘 | 完成 bounded_map 的 queue、workers 與排序 | 正確輸出、peak_queued ≤ capacity |
| 45 分鐘 | 加入入口 deadline、Event、join 與例外傳遞 | 取消、逾時、producer/worker 例外測試 |
| 50 分鐘 | 串流 JSONL；比較 thread/process、row/column | 三組規模與一頁效能決策 |

## 契約與實作地圖

- `counter(participants, rounds)` 回傳所有已完成 increment 的數量。Barrier 同步競爭起點；鎖只包住 read-modify-write。
- `bounded_map(fn, items, workers, capacity, timeout, cancel, stats)` 呼叫 `fn(item, stop_event)`，依輸入順序回傳，最多 capacity 個排隊項目。輸出 list 仍與輸出筆數成正比。
- 工作函式在短運算區塊、Event.wait 或有限 I/O timeout 之間回到取消點。收到錯誤後停止提交，join 所有 worker，再把原始錯誤交給呼叫端。
- `stream_total(path)` 忽略空白行，逐行解析 JSON；回傳 `(count, sum(amount))`，保留負值。
- `count_primes(limit)` 在模組頂層供 spawn 程序載入。benchmark 的 main guard 防止子程序再次建立 pool。

## 思考共享狀態，而不是猜排程

starter 每輪先讓所有執行緒讀到同一個 value，再全部寫回 old + 1，所以 25 輪得到 25。測試控制交錯順序，失敗可穩定重現。

reference 在 Barrier 後取得 Lock，完成一次讀改寫才釋放。若先持鎖再等 Barrier，其他參與者會卡在鎖外。畫出等待關係，就能解釋死結。官方 [threading](https://docs.python.org/3.9/library/threading.html) 說明 Lock、Barrier 與 Event。

## 容量就是一項產品決策

每件輸入 64 KiB、4 個 worker、容量 32，排隊與執行中輸入約 2.25 MiB，再加 producer 當前項目與輸出。到達率每秒 120、服務率每秒 100，30 秒累積 600 件。擴大容量延後塞滿的時間；要持續運行，改到達率、服務率或拒絕政策。

這份實作阻塞 producer，把壓力傳回上游。改成「滿了丟棄最舊」會改變業務語意，請補上遺失計數與測試後再做。參考 [Queue](https://docs.python.org/3.9/library/queue.html)。

## Deadline 與取消

入口只建立一次 monotonic deadline。producer 等待佇列空位、主執行緒等待 worker 都比較它。單一工作也會逾時；不會因為提交已完成就失去期限。

Future.result 的 timeout 控制等待時間。要讓執行工作停下，工作函式讀取 Event，並在函式返回後 join worker。測試同時確認例外種類與 thread 清單。參考 [concurrent.futures](https://docs.python.org/3.9/library/concurrent.futures.html)。

### 輸入來源也要交還控制權

一般 iterable 的 next(items) 在呼叫 bounded_map 的執行緒上執行。當 next 裡面做一次阻塞 recv，迴圈要等 recv 返回才能檢查期限。輸入是已備妥的資料時直接傳 iterable；讀取網路或其他會等待的來源時，傳入 factory(stop_event, remaining)，讓來源取得同一個取消訊號與剩餘秒數。

執行下列真實 socket 對照：

```shell
python source_demo.py
```

發送端會等 150 ms 才傳數字 7。blocking 模式直接 recv，20 ms 的 pipeline 期限在約 150 ms 後才被發現；cooperative 模式每次 recv 的 timeout 取 min(10 ms, remaining())，回到取消點後即時結束。另有正常輸出 [49] 與中途取消的案例，結束前會 join 發送端與所有 worker。

```python
def source(stop, remaining):
    yield from socket_lines(connection, stop, remaining)

results = bounded_map(transform, source, timeout=0.02)
```

socket_lines 的完整實作在 source_demo.py。remaining() 回傳本次工作的剩餘秒數；無期限時回傳 None。每次 I/O 都重新取得 budget，超時後回到迴圈檢查 stop。資料庫查詢或 HTTP client 把剩餘時間傳給各自的 timeout API；檔案讀取採分塊，於短區塊之間檢查取消，並依平台選擇可取消的 I/O。回傳已備妥的輸入、合作式來源和 worker 都有自己的返回控制點；這些點共同決定取消的反應時間。

## 量測與作業系統

一次 Windows／CPython 3.9.15 實測，四件 limit=10000 的 prime 工作，中位時間是 sequential 29.5 ms、threads 29.5 ms、spawn 137.2 ms。pool 啟動包含在樣本裡。將 cpu-limit 放大十倍，另做重用 pool 的版本，找出啟動＋序列化＋運算＋合併的拐點。參考 [multiprocessing](https://docs.python.org/3.9/library/multiprocessing.html)。

同一次執行的 12,000 筆 JSONL 約 1.57 MB；串流解析的 Python 配置峰值約 34.9 KB。用 `--rows 120000` 比較成長。計時與 [tracemalloc](https://docs.python.org/3.9/library/tracemalloc.html) 分開跑，避免追蹤開銷混進時間。

```shell
python -m cProfile -s cumulative benchmark.py --rows 20000
```

用 [cProfile](https://docs.python.org/3.9/library/profile.html) 找熱點。row/column 量測同時改變物件數、需要欄位與存取順序；把推論寫成可驗證假設。Linux 進一步使用：

```shell
perf stat -e cycles,instructions,cache-misses,page-faults -- python benchmark.py --rows 200000
```

[perf stat](https://man7.org/linux/man-pages/man1/perf-stat.1.html) 取得計數器。page fault 與 cache miss 分別觀察頁面映射及 CPU 快取；用資料規模、預熱與隨機順序測出變化。Windows 上先比較工作集與 I/O，再用可用的 profiler 追熱點。

## 交付與審查

提交修正、測試、三組量測與一頁說明：共享不變量、排隊上限、取消點、最佳執行方式及一個會改變結論的負載。審查者換 worker 數、注入例外或縮短 deadline 後，契約仍成立。

進階實作：輸出改成有界串流；第一件工作故意很慢，後面 10,000 件很快。決定允許多少亂序結果，測出記憶體上限與吞吐量。把結果帶到系統設計教材的容量與故障演練。

## 排錯

- spawn 重複啟動程序：確認建立 pool 的程式位於 main guard。
- worker 卡住：看它是否在持鎖時等待 Barrier，或是否缺少取消點。
- timeout 已到仍等很久：讓 I/O 自己有期限，並查看每個工作何時檢查 Event。
- 時間數值忽快忽慢：保持規模相同，關閉同時進行的大型工作，對照多次中位數與工作量。
