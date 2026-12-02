# 從 softmax 到串流 Attention

服務要處理越來越長的上下文，直接保存所有 query-key 分數會增加記憶體流量。這個專題從一個 query 開始，讓你在 CPU 上推導、實作並測試分塊狀態，接著帶著可驗證的數學模型讀 GPU kernel。

```shell
python test_project.py
python test_project.py --module reference
```

修改 `starter.attention(query, keys, values, visible=None, block_size=16, stats=None)`。每個 key 的分數為 `dot(query,key)/sqrt(d)`；softmax 後加權 values。`visible` 是可見 key 的前綴長度，0 表示完全遮罩，回傳與 value 同維度的全零向量。因果 self-attention 的第 i 個 query 使用 `visible=i+1`。

## 用同一個基準比較指數

對分數 s，直接算 exp(s) 在大數值輸入會溢位。減去最大值 m 後，`exp(s−m)` 的最大值為 1；分子分母同時乘上 exp(−m)，比值保持相同。

一批資料可以濃縮成三個狀態：`m=max(s)`、`l=sum(exp(s−m))`、`z=sum(exp(s−m)*v)`。其中 z 是與 value 同維度的向量。

合併 A、B 時使用新的 `m=max(mA,mB)`，讓 α=`exp(mA−m)`、β=`exp(mB−m)`：

```text
l = α*lA + β*lB
z = α*zA + β*zB
output = z/l
```

試著把這個式子代回每個元素的權重。你會發現每個舊分數都變成相對於同一個新 m 的指數。只縮放 l、忘了縮放 z，會在後面區塊出現較大分數時算錯。

## 看懂測試在保護什麼

極端分數測試包含 999、1000、1001，能重現直接 exp 的溢位。`test_shift_invariance` 把所有分數同加 1000，比對輸出是否保持不變。完整枚舉多個 prefix 與 block 大小，檢查不足一塊的尾端、遮罩邊界，以及換塊後的重縮放。

`peak_score_slots` 量測同時保存的分數槽位數。參考解最多保留 block_size 個分數，另有 O(value_dimension) 的累積狀態。keys 與 values 是呼叫端已提供的輸入；這個指標針對演算法新增的暫存分數。延伸時可把輸入改成 block iterator，讓整份 K/V 也能逐塊讀入。

## 往 GPU 前進

把一個 query 推廣成一塊 queries，便會得到一塊 score 矩陣與每列各自的 m、l、z。每塊 K/V 載入後，做矩陣乘法、遮罩、max/sum reduction，再更新輸出狀態。block 大小會改變暫存空間、平行度與資料重用。

讀 [Triton Fused Attention 官方教學](https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html)，把程式中的 m、l、accumulator 對回你的 CPU 推導。先閱讀 [Fused Softmax](https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html) 可補 reduction 與融合操作。原始 [FlashAttention 論文](https://arxiv.org/abs/2205.14135) 用 I/O 成本分析 HBM 與片上記憶體之間的搬動。

## 你的工程交付

交付修正後的 starter、通過的測試，以及合併公式的推導。新增一個會讓「只縮放分母」版本失敗的最小反例，說出 causal mask 在分數計算、max 與 sum 各步如何處理。

研究延伸：選一個 GPU kernel，固定形狀、資料型別、因果模式與裝置，比較至少兩種 block 設定。先確認每種設定與 dense oracle 的誤差，再量測延遲與峰值配置。提出一個可被數據推翻的假說，例如「此形狀的 block 加倍會因暫存壓力減少可同時執行的工作」。用結果決定下一個實驗，不沿用單一形狀的排名。
