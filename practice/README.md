# Python 實作評測

這裡有 39 道實作題，涵蓋 25 章，共 1014 個案例與 12 個操作量檢查。題目、評測資料與網頁使用相同來源，可完全離線執行。

## 開始一題

將 templates/ 裡的單題檔案複製到自己的作業資料夾，修改 solve，再執行：

~~~powershell
python code-kmp-matches.py
~~~

程式會逐一顯示結果，並在旁邊產生 code-kmp-matches.result.json。在網頁實作區展開「下載 Python 練習與結果」，匯入這份檔案。未通過的案例會列出輸入、預期與實際輸出。

## 使用獨立程序評測

從講義專案目錄執行：

~~~powershell
python practice/judge.py code-kmp-matches C:\my-practice\code-kmp-matches.py --report python-result.json
~~~

每個案例與操作量檢查使用獨立 Python 程序，最多執行 2 秒。語法錯誤、執行例外與無限迴圈都會顯示對應結果。報告可直接匯入網頁，輸出正確及操作量達標都會重新判定。

二分搜尋、前綴和計數與單調佇列會額外量測多種規模的元素讀取次數。程式即使算出正確答案，操作量超過上限仍會顯示未達標。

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

先用題目前兩個案例推導狀態與不變量，再執行完整評測。通過後回到網頁的「延伸實作」，挑選另一個條件不同的題目。

## 教材維護

source/code-arena.js 與 source/arena-projects.js 保存題目，source/arena-evaluation.js 提供延伸案例與操作量檢查。更新題庫後執行：

~~~powershell
node practice/generate.js
node tests/test_practice_package.js
python tests/test_python_judge.py
~~~

generate.js 會更新發行用的 templates/、fixtures.json 與這份題目目錄。自己的答案請保存在作業資料夾。
