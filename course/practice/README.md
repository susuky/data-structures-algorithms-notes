# Python 實作評測

這裡收錄了 39 道實作題，涵蓋 25 個章節，包含 1014 個案例與 12 個操作量檢查。所有題目、評測資料和網頁都共用同一份來源，下載後就能完全離線執行。

## 開始一題

從 templates/ 挑一題複製到自己的作業資料夾，打開檔案把 solve 寫完，再執行：

~~~powershell
python code-kmp-matches.py
~~~

程式會逐筆印出測試結果，並在同一個資料夾產生 code-kmp-matches.result.json。回到網頁實作區展開「下載 Python 練習與結果」就能匯入這份檔案；沒通過的案例會把輸入、預期輸出與實際輸出列出來。

## 使用獨立程序評測

從講義專案目錄執行：

~~~powershell
python practice/judge.py code-kmp-matches C:\my-practice\code-kmp-matches.py --report python-result.json
~~~

每個案例與操作量檢查都會開一個獨立 Python 程序來跑，時間上限為 2 秒；不管是語法錯誤、執行期例外還是無窮迴圈，都會回報對應的失敗訊息。產出的報告可以直接匯入網頁，系統會重新判定輸出正確性與操作量是否達標。

針對二分搜尋、前綴和計數與單調佇列這幾類題目，評測還會額外統計不同資料規模下的元素讀取次數。就算答案算對了，只要操作量超過上限，一樣會判定為未達標。

## 依章節選題

| 章節 | 實作題 |
|---|---|
| 1 | [不用跑完也能算出工作量](templates/code-work-count.py) |
| 2 | [保留每個值最多 k 次](templates/code-deduplicate.py) |
| 3 | [不重複的最長片段](templates/code-unique-window.py)、[把所有達標區間算進來](templates/code-prefix-count.py) |
| 4 | [真的把 next 反轉](templates/code-reverse-links.py) |
| 5 | [找出不合法的括號](templates/code-brackets.py)、[即時視窗最大值](templates/code-window-max.py) |
| 6 | [配送路線最少幾站](templates/code-bfs-distance.py) |
| 7 | [熱門項目的固定平手規則](templates/code-top-frequency.py) |
| 8 | [專題：有類別配額的推薦排序](templates/code-diverse-ranking.py) |
| 9 | [找出第一個合格位置](templates/code-lower-bound.py) |
| 10 | [重複候選，只取一次](templates/code-combination-once.py)、[用三組衝突狀態放皇后](templates/code-nqueens.py) |
| 11 | [最少硬幣與不可達狀態](templates/code-coin-change.py) |
| 12 | [路線多了一次破牆機會](templates/code-wall-route.py) |
| 13 | [合併維護時段](templates/code-merge-intervals.py)、[連線後能否互通](templates/code-union-find.py) |
| 14 | [排序時順手算出逆序對](templates/code-inversion-count.py)、[分數相同，保留進站順序](templates/code-stable-sort.py) |
| 15 | [大指數也能精確取模](templates/code-mod-power.py)、[把兩個係數序列相乘](templates/code-fft-convolution.py) |
| 16 | [找出所有重疊的文字片段](templates/code-kmp-matches.py)、[不同片段有幾種](templates/code-distinct-substrings.py) |
| 17 | [讓串流抽樣可以重現](templates/code-reservoir.py) |
| 18 | [區間加值，再查區間總和](templates/code-range-add-sum.py)、[每筆新價格的嚴格名次](templates/code-fenwick-orders.py) |
| 19 | [拔掉哪條線會切斷連通](templates/code-bridges.py)、[把容量限制轉成最大流](templates/code-max-flow.py) |
| 20 | [端點與重疊都算相交](templates/code-segment-intersection.py) |
| 21 | [專題：實作 LRU 快取](templates/code-lru-cache.py)、[整合專題：撤權後的 RAG 檢索](templates/code-rag-consistency.py)、[整合專題：重送、扣款與租戶配額](templates/code-retry-ledger.py) |
| 22 | [每一步都得替對手想](templates/code-subtraction-game.py) |
| 23 | [相依工作何時全部完成](templates/code-build-schedule.py) |
| 24 | [專題：精確滑動窗限流](templates/code-rate-limiter.py) |
| 25 | [AI：數值穩定的 Softmax](templates/code-stable-softmax.py)、[AI：向量檢索的精確基準](templates/code-nearest-k.py)、[AI：公平的 Token 排程](templates/code-token-scheduler.py)、[整合專題：有期限的推論批次](templates/code-admission-control.py) |

動手寫之前，先拿題目前兩個案例推導出狀態與不變量，再跑完整評測。通過後回到網頁的「延伸實作」，挑一題限制條件不一樣的題目繼續練習。

## 教材維護

題庫內容放在 source/code-arena.js 與 source/arena-projects.js，延伸案例和操作量檢查則定義在 source/arena-evaluation.js。每次更新題庫後，記得執行：

~~~powershell
node practice/generate.js
node tests/test_practice_package.js
python tests/test_python_judge.py
~~~

執行 generate.js 會同步更新發行用的 templates/、fixtures.json 與這份題目目錄；你自己的練習答案記得另外存在作業資料夾裡。
