# 接手查詢服務：程式碼閱讀、缺陷修復與效能重構

剛接手這個查詢服務，你就會遇到三個客訴：團隊 beta 偶爾會看見 alpha 的搜尋結果、第二頁不斷重複第一頁，以及文件更新後搜尋結果的標題卻沒跟著變。你要沿著 API、資料模型、服務層、repository 到搜尋核心一路追查一筆請求，先把真實缺陷修好，最後再把重複全表掃描重構成反向索引。

## 執行

環境只需要 Python 3.9 以上與標準函式庫。

```shell
python cli.py --demo
python test_project.py
python test_project.py --module reference
python cli.py --module reference --demo
python benchmark.py --module reference --documents 5000 --queries 300
python source_walk.py
```

一開始的 `starter` 會在租戶快取隔離、快取失效、分頁、物件別名以及工作量測試上失敗。修完 `starter.py` 後再跑同一套測試驗證；`reference` 會通過全部 19 項測試，其中一項還會拿 80 次穿插更新的 seeded 查詢去比對獨立的線性掃描模型。

CLI 也接受每行一筆 JSON 請求：可以先 POST 新增文件，再用 GET 搜尋，狀態碼與回應內容都會由 `catalog/api.py` 負責產生。

## 請求契約

- `Document` 的 `tenant` 與 `id` 必須是非空字串；`version` 是正整數；`title` 與 `body` 都是字串。
- 發布同一個 `tenant`／`id` 時，`version` 必須嚴格遞增。刪除文件後仍會保留已知最高版本，因此舊事件重播會被拒絕，要重建文件只能用更高的版本號。整批寫入裡只要有一筆失敗，整批就必須維持原本的資料與 `revision`。
- 搜尋會做 Unicode word tokenization 與 casefold 正規化；多詞查詢取交集（AND），空查詢則選取全部文件。
- 搜尋結果依 `id` 字典序排列；`after` 是排他游標；`limit` 必須是 1 到 100 的整數。
- 只有在確定還有下一筆符合資料時才回傳 `next_cursor`，而且每次回傳都要建立新的容器物件。
- 在 CLI 測試中，`tenant` 由請求直接指定；若真正接到登入服務，應由通過驗證的使用者身分提供 `tenant` 後再呼叫 `service`。

## 用 20 分鐘建立程式碼地圖

```shell
rg -n "def search|def snapshot|class Query|def dispatch" .
```

| 檔案 | 職責 | 要追的狀態 |
|---|---|---|
| `cli.py`、`catalog/api.py` | 請求與回應 | 路由、輸入解析與狀態碼 |
| `catalog/models.py` | `Document`、`Query`、`tokens` | 型別檢查、版本與斷詞 |
| `catalog/service.py` | 搜尋與發布用例 | 引擎與 repository 的呼叫邊界 |
| `catalog/repository.py` | 批次與快照 | `tenant` revision、原子發布 |
| `starter.py`、`reference.py` | 查詢引擎 | 索引、快取與 cursor |
| `test_project.py` | 獨立預期結果 | 錯誤案例與 seeded oracle |

從 `tenant isolation` 測試一路追進 `starter.cache`，就會發現它的 key 只有查詢文字，導致相同關鍵字會被跨租戶共用。補上 `tenant` 之後，接著追更新與刪除失敗的原因：快取裡還少了資料版本。如果選擇快取索引，查詢條件每次都要重新在索引上執行；如果選擇快取完整結果，key 就必須把 `tenant`、`revision`、查詢文字、`limit` 和 `after` 全部包進去。

## 快照與批次

`repository.apply` 會先建立 `candidate` 與版本候選表，確認整批版本檢查都過關後才一起發布。刪除 `version=3` 的文件後，系統依然保留版本下限 3；延遲送到的 `version=1` 或 `3` 沒辦法讓文件復活，只有 `version=4` 能明確重建。若批次寫入中途失敗，也不會提前把版本下限拉高。每次發布成功，每個受影響租戶的 `revision` 會遞增一次，並產生不可變的文件 `tuple`；`snapshot` 只直接回傳這份 `tuple`，讀取時完全不必掃描整座資料庫。

你可以試著把寫入 `candidate` 改成直接修改 `_rows`，再跑一次批次失敗測試，就能親眼看到第二筆失敗時第一筆資料已經外洩出去。`Document` 是 `frozen dataclass`，欄位只放不可變的字串與整數，設計細節可以參考 [dataclasses](https://docs.python.org/3.9/library/dataclasses.html)。

## 分頁與物件所有權

假設文件依 `c、a、e、b、d` 的順序寫入，設定 `limit=2`，分頁結果必須是 `[a, b]`、`[c, d]`、`[e]`，最後一頁的 `next_cursor` 為 `null`。實作順序必須是先篩選、排序、找到 `after`，最後再多拿一筆判斷有沒有下一頁；要是反過來先做 `limit` 再篩選，就會漏掉排在後面的符合文件。

就算呼叫端拿到第一頁後修改了回傳物件的 `title` 或直接清空 `items`，緊接著再查一次也應該拿到原本未受影響的資料。`reference` 每一頁都會建立新的 `list` 和 `dict` 容器，索引內部則只保留不可變的 `Document`。

如果系統允許在跨頁翻查期間繼續寫入，得先跟產品確定使用者該看到即時變動的內容，還是固定快照。如果要支援固定快照，就把 `revision` 一起編進 `cursor`，同時訂好快照保留期限以及過期時的錯誤回應——這正是延伸設計的驗收問題。

## 讓重構有可比較的成本

`reference` 會替每個 token 建立對應的文件 ID 集合，查詢時把多個詞的集合取交集，最後只排序這 K 筆候選文件。建立索引時會讀取 N 份原文；只要租戶的 `revision` 沒變，重複查詢就能直接沿用同一份索引。LRU 快取以租戶數量為容量上限，底層直接用 [OrderedDict](https://docs.python.org/3.9/library/collections.html#collections.OrderedDict) 實作。

```shell
python benchmark.py --module starter --documents 5000 --queries 300
python benchmark.py --module reference --documents 5000 --queries 300
python -m cProfile -s cumulative benchmark.py --module reference
```

跑效能測試時，先看 `sample_correct` 確認範例結果是不是對的，再來看耗時。`index_builds` 與 `documents_read` 反映出原文被重複讀取了多少次；`page_rows` 只計算組成頁面時處理的筆數，不含 posting 交集與排序。計時和記憶體追蹤也要分開跑。

在 Windows／CPython 3.9.15 實測 `reference`（5,000 份文件、300 次查詢），中位數大約是 0.016 ms、索引的 Python 配置峰值約 1.23 MB，而且全程只建了一次索引。試著把文件數與查詢數各自放大兩倍，觀察哪一項成本跟著明顯長大；如果換成寫多讀少的工作負載，再去評估增量更新索引、分片或背景重建值不值得做。

## 進入大型程式庫

`source_walk.py` 會找出這台機器上標準函式庫 `concurrent.futures.thread` 裡 `submit`、`shutdown` 與 `_worker` 的檔案路徑和起始行號，接著跑完一個可重現的生命週期：第一件工作正在執行、第二件還在排隊；取消排隊中的工作會成功，取消執行中的則會回傳 `false`；釋放第一件工作並執行 `shutdown` 之後，新的 `submit` 就會被拒絕。

順著原始碼位置把 `Future`、任務佇列與 worker 的結束條件看懂，再去讀 `Future` 的狀態轉移，寫出一個測試「關閉與提交同時交錯」的案例。這部分可以搭配 [CPython 原始碼](https://github.com/python/cpython/blob/main/Lib/concurrent/futures/thread.py)與 [Executor 文件](https://docs.python.org/3.9/library/concurrent.futures.html)一起對照。

## 三次可以獨立審查的改動

1. 修復租戶隔離以及更新、刪除後的快取失效問題，並附上最小重現與回歸測試。
2. 修正排序、游標邊界與可變容器別名問題，維持原本對外 API 形狀不變。
3. 引入反向索引，補上 seeded oracle、工作量統計與基準量測數據。

每次修改都要讓整個服務維持可運作狀態。切分 PR 的準則可以參考 Google 的 [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) 與[審查時看什麼](https://google.github.io/eng-practices/review/reviewer/looking-for.html)。

最後交付服務契約、程式碼地圖、各次改動的 diff、測試輸出、效能報告，還有一頁決策說明（涵蓋快照發布點、失效規則、複雜度、相容性與回滾方式）。請審查者試著換掉資料插入順序、穿插更新、改動回傳物件，並追問你一項效能假設。

進階挑戰：讓新 `revision` 在背景建置索引，建好後再一次切換；舊查詢繼續讀舊快照，已經過期的背景建置結果絕對不能覆蓋較新的索引，並把「取消與版本交錯」寫成可重現測試。

## 排錯

- `ImportError: catalog`：確認自己在專題根目錄底下執行，而且沒有搬動 `catalog` 子資料夾。
- 查詢漏資料：檢查 `tokens` 斷詞、篩選與排序的先後順序，以及 `after` 有沒有正確當作排他邊界。
- 文件更新後結果沒變：檢查快取鍵有沒有帶上 `tenant revision`，不要只清空單一查詢字串的快取。
- `source_walk` 的排隊取消測試失敗：確認 `max_workers=1`，且第一件工作已經透過 `Event` 通知開始執行、尚未被釋放。
