# 混合題實戰驗收

課程入口是工程實作選單的「四場混合題實戰」，原始碼位於 practice/capstones/mixed-systems。

四個任務各有完整業務契約、學員空白實作、有效參考解、獨立小規模 oracle、seed 生成器及 CLI 結果。oracle 分別使用時間動態規劃、窮舉子集、全掃描和每次 BFS，與參考解採不同算法。內建回歸檢查每題 260 個 seed，共 1,040 次獨立比對，另覆蓋時間維度、冷卻邊界、拒絕重送與平行邊。

學員複製 starter.py 成 learner.py，使用 --module learner 執行後，report 的 implementation 為 learner。reference 結果保持 reference，頁面可以依實際來源顯示。隔七天換一份 seed，再由 reviewer 改一項需求，觀察解題遷移。

```powershell
python practice/capstones/mixed-systems/test_project.py
python tests/test_capstone_projects.py
```
