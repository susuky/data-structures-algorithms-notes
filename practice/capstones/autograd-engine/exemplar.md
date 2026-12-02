# 完成範例：從共享節點錯誤到可訓練引擎

## 實作判斷

Tensor 的 parents 保存有順序的輸入邊；拓撲遍歷的 visited 用於避免重複排程節點。兩者分工讓 x*x 的兩條導數都能到達 x。每次 backward 使用新的中間 gradient map，leaf 的 grad 接收此次增量。

unbroadcast 先歸約多出的前導軸，再處理原 shape 為1的軸。matmul 在計算 VJP 前補回向量的人工維度，對 batch 軸歸約後再移除。這兩個規則讓同一份 backward 同時處理向量內積、矩陣乘法和多維 batch broadcasting。

## 最小反例

q=x²、z=q+qx、x=3，正確梯度33。如果先處理q再處理qx，q只看到加法傳回的1，會漏掉乘法路徑。若把parents改成集合且沒有保留重複邊，x*x的梯度可能少一半。

另一個修正是x⁰在x=0的梯度。直接套p×x^(p−1)會產生0×∞；此運算的函數值恒為1，VJP直接回傳零。測試加入零張量的零次方，確認數值有限且梯度全0。

## 獨立驗收

八組驗收涵蓋共享DAG、broadcast有限差分、向量／矩陣／batch matmul、reshape與reduction、大logits loss、power/division/ReLU、PyTorch逐參數梯度對照，以及深圖、constant parent 與非純量 VJP 契約。參考解在seeds17、73、509通過；起始程式在所有learner邊界失敗。

第二輪 review 找到 axes=(-1,0,1) 的反排列錯誤。我先把負軸轉成 (2,0,1)，再求逆排列 (1,2,0)，加入帶不同元素權重的 upstream 回歸。深圖也移入 learner 驗收，使用遞迴 DFS 的版本會在 1,500 層案例失敗。訓練驗收改由 runner 控制固定的非線性資料、訓練迴圈與 heldout 量測；交付的指標可直接由 logits 重算。

## 真正訓練的結果

使用NumPy引擎，seed17、2→16→2網路、tanh、SGD步長0.2、180steps。128個train點與256個validation點獨立生成，目標為x₀×x₁>0。

| Step | Train loss | Validation loss | Validation accuracy |
|---:|---:|---:|---:|
| 0 | 0.825654 | 0.874369 | 0.531250 |
| 60 | 0.631692 | 0.655932 | 0.613281 |
| 120 | 0.480863 | 0.491189 | 0.839844 |
| 180 | 0.338591 | 0.337591 | 0.882812 |

原始結果在example-training.json。程式沒有呼叫框架的backward；PyTorch只出現在獨立的梯度對照測試。seed73另經同一套訓練回歸通過。

## 下一次審查

Reviewer把batch從5改成7、增加共享bias，並傳入非全1的VJP向量。我會先用小矩陣手算，再以finite difference驗證。加入gather時，重複索引需要scatter-add；這與共享DAG累積是同一個不變量。
