# 接手查詢服務：程式碼閱讀、缺陷修復與效能重構

beta 看見 alpha 的搜尋結果、分頁重複、更新後標題沒變。你要沿著 API、模型、服務、repository 與搜尋核心追一筆請求，修復實際缺陷，再把重複掃描改成倒排索引。

## 執行

Python 3.9 以上，只有標準函式庫。

```shell
python cli.py --demo
python test_project.py
python test_project.py --module reference
python cli.py --module reference --demo
python benchmark.py --module reference --documents 5000 --queries 300
python source_walk.py
```

原始 starter 在租戶快取、失效、分頁、物件別名與工作量測試失敗。修正 starter 後跑同一套測試；reference 通過 19 項，其中一項用 80 次 seeded 查詢與更新比對獨立掃描模型。

CLI 也接受每行一個 JSON 請求。先 POST 文件，再 GET 搜尋；狀態碼與 body 由 catalog/api.py 產生。

## 請求契約

- Document 的 tenant、id 是非空字串；version 是正整數；title、body 是字串。
- 發佈同一 tenant/id 時 version 必須增加；刪除後保留最高版本，舊事件重播會被拒絕，重建文件須使用更高版本。一批有一筆失敗，整批維持原資料與 revision。
- 搜尋以 Unicode word tokens、casefold 正規化；多詞取 AND，空查詢選全部。
- 結果按 id 字典序排列；after 是排他游標；limit 是 1 到 100 的整數。
- 只有還有更多符合資料時才回傳 next_cursor。每次回傳新的容器。
- CLI 的 tenant 由測試請求指定。接到登入服務時，由通過驗證的身分提供 tenant，再呼叫 service。

## 用 20 分鐘建立程式碼地圖

```shell
rg -n "def search|def snapshot|class Query|def dispatch" .
```

| 檔案 | 職責 | 要追的狀態 |
|---|---|---|
| cli.py、catalog/api.py | 請求與回應 | 路由、輸入、狀態碼 |
| catalog/models.py | Document、Query、tokens | 型別、版本、斷詞 |
| catalog/service.py | 搜尋與發佈用例 | engine 與 repository 呼叫 |
| catalog/repository.py | 批次與快照 | tenant revision、原子發佈 |
| starter.py、reference.py | 查詢引擎 | 索引、快取、cursor |
| test_project.py | 獨立預期結果 | 錯誤案例與 seeded oracle |

從 tenant isolation 測試追到 starter.cache。key 只有文字，相同 query 被跨租戶共用。補 tenant 後，再追 update/delete 失敗：快取還少了資料版本。選擇快取索引時，查詢條件每次重新執行；選擇快取結果時，tenant、revision、文字、limit、after 都要符合。

## 快照與批次

repository.apply 先建立 candidate 與版本候選表，檢查完所有版本才一起發佈。刪除 version=3 後仍保留版本下限 3；延遲抵達的 version=1 或 3 不會讓文件復活，version=4 可以明確重建。批次失敗也不會提前提高版本下限。每個受影響租戶的 revision 增加一次，並建立不可變文件 tuple；snapshot 只回傳這份 tuple，讀取不掃描全庫。

試著把 candidate 改為直接寫 _rows，執行 batch failure 測試，就能看到第二筆失敗時第一筆外洩。Document 是 frozen dataclass，內容是不可變字串與整數。參考 [dataclasses](https://docs.python.org/3.9/library/dataclasses.html)。

## 分頁與物件所有權

將插入順序設成 c、a、e、b、d，limit=2，必須得到 a,b / c,d / e，最後 cursor 為 null。先篩選、排序、找 after，再多取一筆判斷下一頁；先 limit 再篩選會漏資料。

修改第一次回傳的 title 或清空 items，再查一次應保持原資料。reference 每頁建立新的容器，索引保留不可變 Document。

如果跨頁期間有寫入，先定義產品要看即時內容還是固定快照。固定快照可把 revision 帶進 cursor，並訂出保存期限及過期回應；這是延伸設計的驗收問題。

## 讓重構有可比較的成本

reference 建立每個 token 的文件 ID 集合，查詢取交集後排序 K 個候選。建索引讀 N 份原文；重複查詢沿用 tenant revision 相同的索引。LRU 以租戶數為容量，使用 [OrderedDict](https://docs.python.org/3.9/library/collections.html#collections.OrderedDict)。

```shell
python benchmark.py --module starter --documents 5000 --queries 300
python benchmark.py --module reference --documents 5000 --queries 300
python -m cProfile -s cumulative benchmark.py --module reference
```

sample_correct 先回答範例結果是否正確，再看時間。index_builds、documents_read 顯示原文重讀成本；page_rows 只計算頁面組裝，不包含 posting 交集與排序。計時與記憶體追蹤分開。

Windows／CPython 3.9.15 一次實跑 reference：5,000 份文件、300 次查詢，中位數約 0.016 ms、索引 Python 配置峰值約 1.23 MB、只建一次索引。把文件與查詢各放大兩倍，指出哪個成本增長。寫多讀少時，分析增量索引、分片或背景重建是否值得。

## 進入大型程式庫

source_walk.py 讀出本機 concurrent.futures.thread 中 submit、shutdown、_worker 的檔案及起始行號，再執行一個可重現的生命週期：一個執行中工作、一個排隊工作；排隊工作取消成功，執行中的取消回傳 false；釋放工作並 shutdown 後，submit 被拒絕。

沿著原始碼找到 Future、queue 與 worker 結束條件。再讀 Future 的狀態轉移，提出關閉與提交交錯的測試。可對照 [CPython 原始碼](https://github.com/python/cpython/blob/main/Lib/concurrent/futures/thread.py) 與 [Executor 文件](https://docs.python.org/3.9/library/concurrent.futures.html)。

## 三次可以獨立審查的改動

1. 修租戶隔離與更新／刪除失效，附最小重現與回歸。
2. 修排序、cursor 與可變容器別名，保留 API 形狀。
3. 加倒排索引，附 seeded oracle、工作量及量測。

每次修正都維持完整服務可用。參考 Google [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) 與 [審查時看什麼](https://google.github.io/eng-practices/review/reviewer/looking-for.html)。

交付契約、程式碼地圖、差異、測試、效能報告，以及一頁決策：發佈點、失效規則、成本、相容性、回滾。請審查者換資料順序、插入更新、修改回傳物件，並追問一項效能假設。

進階挑戰：背景建置新 revision，完成後一次切換。舊查詢用舊快照；過期的建置結果不覆蓋較新索引。將取消與版本交錯寫成可重現測試。

## 排錯

- ImportError catalog：在專題根目錄執行，保留 catalog 子資料夾。
- 查詢漏資料：查看 tokens、篩選順序與 after 是否為排他邊界。
- 結果更新不了：檢查 tenant revision，而不是只清掉某一個 query。
- source_walk 的 queued cancel 失敗：確認 max_workers=1，第一件工作已由 Event 通知開始且尚未釋放。
