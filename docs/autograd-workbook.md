# 從計算圖寫出自己的自動微分引擎

你要讓一段 NumPy 程式自己算出梯度，最後用這個引擎訓練兩層分類器。這個專案把圖演算法、張量形狀、數值穩定性與最佳化接在同一條執行路徑。完成後，你應能追出一個錯誤梯度是來自拓撲順序、broadcast、局部微分，還是訓練迴圈。

需要 Python、NumPy；PyTorch 用於獨立對照測試。把 starter.py 複製為 learner.py，所有 Tensor 運算與梯度由你自己的程式處理。建議六次練習，每次 60～90 分鐘，先手算小例子，再看失敗輸入。

```powershell
Copy-Item starter.py learner.py
python evaluate.py --module learner --seed 17 --report gradients.json
python train.py --module learner --seed 17 --steps 180 --report training.json
python test_project.py
```

## 1．把鏈式法則變成圖遍歷

令 q=x²，z=q+qx。x=3 時，q=9，z=36。從 z 往回走，q 收到 1+x=4，x 從乘積 qx 直接收到 q=9，還要加上 q→x 的 4×2x=24，因此 dz/dx=33。

這個例子有兩個陷阱。q 同時被加法與乘法使用，兩條路徑都要累加；而 x 同時有直接與間接路徑，必須等 q 的全部上游梯度到齊，才能處理 q。用「看到節點就立刻 backward」會把尚未完成的中間值往下傳。

建立每個 Tensor 時保存 parents 與一個 vector-Jacobian product（VJP）函式。以 depth-first search 取得拓撲序，從輸出反向處理。每個節點只排進序列一次，邊的貢獻則完整保留；x*x 的兩個 parent 可以指向同一個 x，梯度仍要相加兩次。

圖遍歷是 O(V+E)，張量運算另依元素數或矩陣乘法成本計算。若有 1,500 個連續加法，遞迴 DFS 可能先碰到 Python 遞迴限制；本專案要求用顯式 stack 完成。這裡的 stack 是可由資料結構課直接推導的工程選擇。

### 動手檢查

讓同一張圖連續 backward 兩次，leaf gradient 應從 33 變成 66。zero_grad 後再算 2x，梯度應為 2。每次 backward 的中間梯度從本次輸出的 seed vector 開始算；只讓 leaf 累積到跨 batch 的 grad。

PyTorch 官方 [Autograd mechanics](https://docs.pytorch.org/docs/stable/notes/autograd.html) 說明運算圖與反向傳播的核心行為。讀完後，畫出 q、qx、z 三個節點，手動跑一次自己的 stack 與 gradient map。

## 2．VJP 讓你不必建立完整 Jacobian

若 y=f(x) 有 m 個輸出、n 個輸入，完整 Jacobian 有 m×n 個元素。訓練需要的是上游向量 g 乘上局部 Jacobian。加法的 VJP 把 g 傳給兩邊；乘法 y=a×b 則傳 g×b 和 g×a。

對非純量輸出，backward 要接收與輸出同 shape 的 seed vector。例如 y=x²，x=[2,3]，傳入 g=[4,5]，回傳的 x 梯度是 [16,30]。這對應 4y₀+5y₁ 的梯度。測試若只用 sum().backward()，會漏掉 seed vector 被忽略的錯誤。

常用局部公式如下：

| 運算 | 局部 VJP |
|---|---|
| exp(x) | g×exp(x) |
| log(x) | g/x |
| tanh(x) | g×(1−tanh²(x)) |
| xᵖ | g×p×xᵖ⁻¹ |
| ReLU(x) | x>0 時傳 g；其餘傳 0 |
| reshape | 把 g reshape 回輸入 shape |
| transpose | 對 g 套用原 permutation 的反排列 |

負軸要先正規化再求反排列。對三維輸入，axes=(-1,0,1) 等同 (2,0,1)，反排列是 (1,2,0)。直接排序 (-1,0,1) 會得到 (0,1,2)，回傳 shape 就錯了。用非均勻 upstream 驗這一題，才能同時確認形狀和元素位置。

在 ReLU 的 x=0，這份介面採梯度 0。finite difference 驗 ReLU 時避開折點，另寫契約測試驗 x=0；否則左右導數的差異會掩蓋真正的實作錯誤。

## 3．Broadcast 的 backward 是加總

前向 a 的 shape 是 (2,1,3)，b 是 (1,4,1)，a+b 會得到 (2,4,3)。反向時，a 的每個值被四個位置共用，因此沿中間軸加總；b 的每個值被 2×3 個位置共用，因此沿第零與第二軸加總。

unbroadcast 的規則可分兩步。先把輸出比輸入多出來的前導維度加總，直到 rank 相同；接著把原輸入 size=1、輸出卻更大的軸加總，保留維度。最後 reshape 回原 shape。

假設 upstream 全是 1，a 的梯度每格是 4，b 每格是 6。若 b 是 scalar，梯度是全部 24 格的總和。這個反例能直接抓到「把 broadcast 後的梯度塞回原參數」或「只拿第一片」的錯誤。

延伸讀 [PyTorch broadcasting semantics](https://docs.pytorch.org/docs/stable/notes/broadcasting.html)，重點是從最右維度比較形狀，再把這個規則倒過來推導梯度歸約。

## 4．Matmul：從二維推到批次與向量

Y=AB，A 為 M×K，B 為 K×N。上游 G 為 M×N，則 dA=GBᵀ、dB=AᵀG。手算 A=[1,2]、B=[3,4]ᵀ，Y=11，當 G=2 時，dA=[6,8]、dB=[2,4]ᵀ。

NumPy 的 matmul 會把一維左向量暫時視為 1×K，把一維右向量暫時視為 K×1；輸出再移除這些人工維度。你的 backward 也要對 upstream 做對應升維，套二維公式，再 unbroadcast 並還原原 shape。

測試包含 (2,1,2,3)@(1,4,3,2)。輸出是 (2,4,2,2)，兩邊都有 batch broadcasting。轉置只交換最後兩維，不能用一般 .T 把全部維度倒過來。

要加速時，先找矩陣乘法與記憶體搬移。對每個 scalar 建節點容易理解，但在大矩陣上，Python 物件數與 graph traversal 會淹沒運算；此專案每個張量運算是一個節點。

## 5．Reduction、reshape 與數值穩定

sum 的 backward 把被消掉的軸補回，再 broadcast 到輸入 shape。mean 還要除以被歸約的元素數。對 shape=(2,3,4) 在 axes=(0,2) 求 mean，再把結果加總，每個輸入的梯度是 1/8。

計算 log(sum(exp(logits))) 時，logits=1000 會讓 exp 溢位。取每列最大值 m，改算 m+log(sum(exp(logits−m)))。把 m 當成此次數值位移的常數，梯度仍是 softmax。對所有 logits 加相同常數，cross entropy 應保持不變。

分類 loss 以 logsumexp(logits) 減去正確類別的 logit，再對 batch 平均。若先算 softmax、再取 log，極小機率可能先下溢成零。測試用兩列 ±1000 的 logits，逐元素比較 (softmax−one_hot)/batch_size。

## 6．用兩個獨立方法驗梯度

中央差分：f(x+ε)−f(x−ε) 除以 2ε。這裡用 float64 與 ε=10⁻⁶，對每個輸入元素單獨擾動。它不使用你的 backward，適合抓共享路徑、shape 和縮放錯誤。

第二個對照把同一組權重送進 PyTorch，計算 tanh(XW+b)V 的 cross entropy，逐個比較 X、W、b、V 的梯度。測試固定初始資料和參數，先比 loss，再比每一個梯度，方便定位第一個偏離的位置。

要排查 ε 的問題，用 10⁻³、10⁻⁴、10⁻⁵、10⁻⁶、10⁻⁷ 各跑一次。差分誤差通常會先下降，再因浮點相消而上升。若所有 ε 都同方向差一個 batch_size，優先檢查 mean 的分母。

## 7．讓引擎真的學會非線性規則

train.py 用兩層網路預測 x₀×x₁>0，資料來自連續分布。模型為 2→16→2，隱藏層 tanh，loss 是你寫的 cross entropy。訓練與 validation 是不同點，所有梯度都從你的 Tensor.backward 取得。Runner 固定資料、標籤與初始化，直接呼叫你的 Tensor 和 cross_entropy；heldout loss 與 accuracy 由 NumPy 對預測 logits 重新計算。

閱讀 train.py 的 problem、measured_metrics、train_mlp，逐行標出資料產生、參數更新與獨立量測。若把目標換成 x₀+x₁>0，線性分類器很快就會學會；把同一組預測放回 x₀×x₁>0 的 heldout 標籤，分數會掉回接近隨機。這是驗收必須持有題目與量測公式的原因。

每一步清空 leaf grad、前向、backward、SGD 更新；更新後下一步建立新的計算圖。不要在 backward 尚未完成時改權重 data，因為局部 VJP 還會讀取前向的值。

先確認 180 steps 後 validation loss 下降、accuracy 至少 0.80，再用新 seed 重跑。若 loss 下降但梯度對照失敗，先修梯度。若梯度通過卻沒學起來，檢查資料、初始化尺度、步長與是否忘了清梯度。

## 8．進階交付：從能跑到能審查

選一個新運算加入引擎，例如 LayerNorm、gather 或 log-softmax。寫出 forward 契約、shape 規則與 VJP 推導，再增加有限差分和框架對照。gather 遇到重複索引時要 scatter-add，這正是共享圖節點的同類問題。

再把 1,000 次 scalar add 與一個向量化 add 比較，報節點數、儲存張量的元素數及 elapsed time。對長鏈提出「保留中間值」和「checkpoint 後重算」的取捨，估算省下的 memory 與增加的 FLOPs。

最後交付 learner.py、gradients.json、training.json、最小反例及一份 code review 說明。Reviewer 改 batch shape、增加共享參數、換非純量 seed vector，應仍能重跑。評分看數值、推導與變更後的行為。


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
