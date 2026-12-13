# 混合題實戰驗收

課程入口在工程實作選單的「四場混合題實戰」，原始碼放在 practice/capstones/mixed-systems。

四道題目各自配有完整的業務契約、學員空白實作、可運作的參考解、獨立小規模 oracle、seed 生成器以及 CLI 輸出結果。四題的 oracle 分別使用時間動態規劃、窮舉子集、全掃描與每次重跑 BFS 實作，刻意跟參考解採用不同的演算法。內建的回歸測試每題會跑 260 個 seed，合計 1,040 次獨立比對，測試案例同時涵蓋時間維度、冷卻邊界、拒絕重送與平行邊等情境。

請將 starter.py 複製成 learner.py，並加上 --module learner 執行；完成後，report 中的 implementation 欄位就會標為 learner。reference 的結果則維持顯示 reference，讓頁面能依實際來源區分呈現。隔七天後換一組新的 seed，再由 reviewer 改動其中一項需求，觀察你的解法能否順利適應規格變化。

```powershell
python practice/capstones/mixed-systems/test_project.py
python tests/test_capstone_projects.py
```
