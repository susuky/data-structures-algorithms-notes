# 從 softmax 到串流 Attention

當模型要處理越來越長的上下文，直接把整張 query-key 分數矩陣存下來會讓記憶體流量大幅膨脹。這個專題先從單一 query 出發，讓你在 CPU 上親自推導、實作並測試分塊統計狀態，之後再帶著可驗證的數學模型去讀 GPU kernel。

```shell
python test_project.py
python test_project.py --module reference
```

你要修改的函式是 `starter.attention(query, keys, values, visible=None, block_size=16, stats=None)`。每個 key 的分數定義為 `dot(query, key) / sqrt(d)`，算完 softmax 後再去加權 `values`。`visible` 指定前幾個 key 可見；設為 0 代表完全遮罩，此時回傳與 `value` 同維度的全零向量。在因果 self-attention 中，第 i 個 query 對應的設定就是 `visible=i+1`。

## 用同一個基準比較指數

面對分數 `s`，一旦輸入數值很大，直接算 `exp(s)` 就會溢位。如果先減去區塊最大值 `m`，`exp(s−m)` 的最大值就被壓在 1 以內；因為分子和分母同時乘上 `exp(−m)`，最後的比值完全不變。

這樣一來，一整塊資料就能濃縮成三個狀態：`m = max(s)`、`l = sum(exp(s−m))` 與 `z = sum(exp(s−m)*v)`，其中 `z` 是和 `value` 同維度的向量。

合併區塊 A 與 B 時，先取出共同的新最大值 `m = max(mA, mB)`，再令縮放係數 `α = exp(mA−m)`、`β = exp(mB−m)`：

```text
l = α*lA + β*lB
z = α*zA + β*zB
output = z/l
```

試著把這三條式子代回每個元素的權重展開來看，你會發現原本各區塊的舊分數都已經換算成相對於同一個 `m` 的指數。如果合併時只記得縮放分母 `l`、卻忘了跟著縮放分子 `z`，只要後面的區塊出現更大的分數，結果就會整個算錯。

## 看懂測試在保護什麼

極端分數測試把 999、1000、1001 放進輸入裡，專門用來重現直接算 `exp` 時的溢位錯誤；`test_shift_invariance` 則把所有分數同加 1000，比對輸出是否依然一模一樣。測試還會枚舉多組 `prefix` 與 `block` 大小，檢查不滿一塊的尾端殘塊、遮罩邊界，以及換塊合併時的重新縮放。

指標 `peak_score_slots` 量測的是程式同時保存了幾個分數槽位。參考解最多只會留住 `block_size` 個分數，加上 `O(value_dimension)` 的累積狀態。因為 `keys` 與 `values` 是呼叫端傳進來的既有輸入，這個指標專門盯緊演算法自己額外暫存的分數空間；如果要再往外延伸，可以把輸入換成 block iterator，讓整份 K/V 也能一塊一塊讀進來。

## 往 GPU 前進

把單一 query 推廣成一整塊 queries 後，就會得到一塊 score 矩陣，以及每一列各自的 `m`、`l`、`z`。每載入一塊 K/V，就接著做矩陣乘法、套用遮罩、執行 `max` 與 `sum` reduction，最後更新輸出狀態。不同的 `block` 大小會同時影響暫存空間占用、平行度與資料重用率。

建議閱讀 [Triton Fused Attention 官方教學](https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html)，把程式裡的 `m`、`l` 和 `accumulator` 對照回你剛剛在 CPU 上推導的狀態；如果對 reduction 與算子融合還不熟，可以先看 [Fused Softmax](https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html)。原始的 [FlashAttention 論文](https://arxiv.org/abs/2205.14135) 則從 I/O 成本的角度，完整分析了資料在 HBM 與片上記憶體之間搬動的原因。

## 你的工程交付

最後請交付修正後的 `starter.py`、全部通過的測試結果，以及合併公式的數學推導。另外自己寫出一個能讓「只縮放分母」版本算錯的最小反例，並說清楚 causal mask 在分數計算、`max` 與 `sum` 這幾步各自該怎麼處理。

研究延伸：挑一個實際的 GPU kernel，固定輸入形狀、資料型別、因果模式與硬體裝置，至少比較兩種 `block` 設定。先確認每種設定跟 dense oracle 之間的數值誤差在容許範圍內，再量測延遲與記憶體配置峰值。提出一個可以被實驗數據推翻的假說——例如「在這個形狀下把 block 加倍，會因為暫存器壓力升高而減少可同時執行的工作」——並用實測結果決定下一步實驗怎麼走，不要直接沿用單一形狀下的效能排名。
