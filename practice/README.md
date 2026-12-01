# Python 實作評測

這裡有 16 道實作題、128 個案例。網頁中的「用 Python 完成這題」也能直接下載單題練習檔。

## 開始一題

把 templates/code-lower-bound.py 複製到你要寫作業的資料夾，修改 solve：

~~~powershell
python code-lower-bound.py
~~~

程式會逐一顯示案例結果，並在旁邊產生 code-lower-bound.result.json。回到網頁的實作評測，展開「用 Python 完成這題」，匯入這份檔案，即可把結果加入學習進度。未通過的案例會列出輸入、預期與實際輸出。

## 加入執行時間限制

從講義專案目錄執行：

~~~powershell
python practice/judge.py code-lower-bound C:\my-practice\code-lower-bound.py --report python-result.json
~~~

每個案例使用獨立 Python 程序，最多執行 2 秒。語法錯誤、例外與無限迴圈都有各自的失敗結果。產生的 python-result.json 同樣可以匯入網頁。

## 題目路線

| 階段 | 題目 |
|---|---|
| 基礎 | 第一個合格位置、不重複片段、前綴和計數、括號配對、區間合併 |
| 進階 | BFS 最短路、最少硬幣、Top-K 次數、視窗最大值、Union-Find |
| 工程專題 | LRU 快取、精確滑動窗限流、有類別配額的推薦排序 |
| AI 實作 | 穩定 Softmax、向量 Top-K、Token 排程 |

先用題目提供的兩個案例推導不變量，再寫程式。全部通過後，換一個條件重新設計，例如把 LRU 改成有 TTL、將限流改成每個使用者各自計算，或在 Token 排程加入到達時間。

## 教材維護

source/code-arena.js 保存題目與案例。更新後執行：

~~~powershell
node practice/generate.js
node tests/test_code_arena.js
python tests/test_python_judge.py
~~~

generate.js 會更新 templates/ 與 fixtures.json。把自己的答案放在別的資料夾，便能保留練習成果。
