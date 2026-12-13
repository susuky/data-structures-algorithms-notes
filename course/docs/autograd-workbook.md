# 從計算圖寫出自己的自動微分引擎

你要讓一段 NumPy 程式自己算出梯度，最後用這個引擎訓練一個兩層分類器。這個專案會把圖演算法、張量形狀、數值穩定性與最佳化串在同一條執行路徑上；做完之後，只要遇到錯誤梯度，你就能追出問題是出在拓撲順序、broadcast、局部微分，還是訓練迴圈本身。

完整驗收需要 Python、NumPy 與 PyTorch（CPU 版即可）；Python 與 NumPy 可先完成 Tensor 運算和有限差分練習，PyTorch 負責正式驗收中的獨立梯度對照。開始前先把 starter.py 複製成 learner.py，之後所有的 Tensor 運算與梯度都要由你自己的程式處理。建議分成六次練習，每次 60～90 分鐘；動手寫程式之前拿小例子手算一遍，看到失敗的測資時比較容易知道哪裡算錯。

```powershell
Copy-Item starter.py learner.py
python evaluate.py --module learner --seed 17 --report gradients.json
python train.py --module learner --seed 17 --steps 180 --report training.json
python test_project.py
```

安裝：先執行 `python -m pip install numpy`，再依 [PyTorch 安裝選擇器](https://pytorch.org/get-started/locally/) 選擇作業系統、Pip、Python、CPU，執行對應安裝指令。

## 1．把鏈式法則變成圖走訪

令 q=x²、z=q+qx。當 x=3 時，q=9、z=36。從 z 往回推，q 會收到 1+x=4；x 則從乘積 qx 直接收到 q=9，還要加上 q→x 這條路徑的 4×2x=24，所以最後 dz/dx=33。

這個例子藏了兩個容易踩坑的地方：q 同時被加法和乘法共用，兩條路徑的梯度必須累加；而 x 同時有直接和間接路徑，必須等 q 的所有上游梯度都收齊，才能往下處理 q。要是「一看到節點就立刻 backward」，就會把還沒算完的中間值往下傳。

建立每個 Tensor 時，順手記下它的 parents 以及對應的 vector-Jacobian product（VJP）函式。反向傳播時，用 depth-first search（DFS）找出拓撲序，從輸出端倒著往回處理。每個節點只會排進序列一次，但每條邊的貢獻都要完整保留；就算 x*x 的兩個 parent 都指向同一個 x，梯度還是要相加兩次。

圖走訪的時間複雜度是 O(V+E)，張量運算的成本則另依元素數量或矩陣乘法大小計算。如果遇到 1,500 個連續加法，遞迴版 DFS 很可能先撞到 Python 的遞迴深度限制，因此這個專案要求用顯式 stack 來做。這個 stack 正是把資料結構課學到的觀念直接拿來解決工程限制的例子。

### 動手檢查

讓同一張圖連續呼叫 backward 兩次，leaf gradient 應該會從 33 變成 66；呼叫 zero_grad 清空後再算 2x，梯度應該要是 2。要注意的是，每次 backward 的中間梯度都要從當下這輪輸出的 seed vector 重新起算，只有 leaf 節點才需要跨 batch 累積 grad。

PyTorch 官方文件 [Autograd mechanics](https://docs.pytorch.org/docs/stable/notes/autograd.html) 詳細解釋了運算圖與反向傳播的核心行為。讀完之後，建議把 q、qx、z 三個節點畫出來，自己手動追蹤一次 stack 變化和 gradient map 的數值。

## 2．VJP 讓你不必建立完整 Jacobian

假設 y=f(x) 有 m 個輸出、n 個輸入，完整的 Jacobian 矩陣會有 m×n 個元素，但訓練時真正需要的其實只有「上游向量 g 乘上局部 Jacobian」。加法的 VJP 很單純，直接把 g 原封不動傳給兩邊；乘法 y=a×b 則分別傳給兩邊 g×b 和 g×a。

面對非純量輸出時，backward 必須接收一個與輸出同 shape 的 seed vector。舉例來說，若 y=x²、x=[2,3]，傳入 g=[4,5]，那回傳的 x 梯度就是 [16,30]，這正好對應純量 4y₀+5y₁ 的梯度。如果測試只寫 sum().backward()，就抓不出程式忽略 seed vector 的錯誤。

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

碰到負軸時，一定要先把軸編號正規化，再去求反排列。以三維輸入來說，axes=(-1,0,1) 等同於 (2,0,1)，反排列應該是 (1,2,0)；要是直接對 (-1,0,1) 排序變成 (0,1,2)，回傳的 shape 就完全錯了。驗這一題時，記得拿元素值不均勻的 upstream 來測，才能同時確認形狀和元素位置都沒跑掉。

在 x=0 的折點上，這份介面定義 ReLU 的梯度為 0。用 finite difference 驗證 ReLU 時請避開 x=0，並另外寫契約測試專門檢查 x=0 的行為，不然左右導數不一致會蓋掉你真正寫錯的地方。

## 3．Broadcast 的 backward 是加總

假設前向計算時 a 的 shape 是 (2,1,3)、b 是 (1,4,1)，相加後 a+b 的 shape 會擴展成 (2,4,3)。到了反向傳播，a 的每個元素在前向時被四個位置共用，所以梯度得沿著中間那一軸加總；b 的每個元素則被 2×3 個位置共用，因此得沿第零軸與第二軸加總。

unbroadcast 的處理規則可以拆成兩步：第一步把輸出比輸入多出來的前導維度全部加總，直到兩邊的 rank 相等；第二步找出原輸入中 size=1、但在輸出時被拉大的那些軸，沿著它們加總並保留維度，最後再 reshape 回原本的 shape。

假設 upstream 全都是 1，那這時 a 的梯度每格會是 4，b 每格會是 6；要是 b 本來就是一個 scalar，它的梯度就是全部 24 格的總和。這種反例特別適合抓出「把 broadcast 後的梯度直接塞回原參數」或「只切第一片來用」的實作錯誤。

想進一步核對細節可以讀 [PyTorch broadcasting semantics](https://docs.pytorch.org/docs/stable/notes/broadcasting.html)，重點在於從最右邊的維度開始比對形狀，再把這套規則倒過來推導梯度的歸約方向。

## 4．Matmul：從二維推到批次與向量

設 Y=AB，其中 A 為 M×K、B 為 K×N，上游梯度 G 為 M×N，那麼局部梯度就是 dA=GBᵀ、dB=AᵀG。我們可以拿小向量手算一遍：A=[1,2]、B=[3,4]ᵀ，算得 Y=11；當 G=2 時，dA=[6,8]、dB=[2,4]ᵀ。

NumPy 的 matmul 遇到一維向量時，會把一維左向量暫時視為 1×K，把一維右向量暫時視為 K×1，算完輸出後再把這些人工補上的維度拿掉。因此你的 backward 也得做對稱處理：先把 upstream 升維、套用二維矩陣的梯度公式，接著做 unbroadcast，最後還原回原本的 shape。

測試案例裡包含 (2,1,2,3)@(1,4,3,2)，輸出 shape 是 (2,4,2,2)，左右兩邊都有 batch broadcasting。寫轉置時切記只交換最後兩個維度，絕對不能偷懶直接用 .T 把所有維度一次倒過來。

後續要拉高執行效能時，重點要放在矩陣乘法與記憶體搬移上。替每個 scalar 各建一個節點雖然好懂，但換成大矩陣之後，海量 Python 物件與圖走訪的開銷會徹底淹沒真正的數值計算；所以這個專案選擇讓每個張量運算對應一個節點。

## 5．Reduction、reshape 與數值穩定

做 sum 的 backward 時，要先把被消掉的軸補回來，再 broadcast 到輸入的 shape；若是 mean，還要多除以被歸約掉的元素總數。舉個例子，對 shape=(2,3,4) 沿 axes=(0,2) 求 mean 後再把結果全部加總，每個輸入元素分到的梯度會是 1/8。

計算 log(sum(exp(logits))) 時，只要 logits 出現 1000 這種大數，exp 就會直接溢位。標準解法是取出每列最大值 m，改算 m+log(sum(exp(logits−m)))。把 m 當成這次數值平移的常數，微分後的梯度依然是 softmax；而且所有 logits 同時加上同一個常數時，算出的 cross entropy 也必須保持不變。

分類任務的 loss 是用 logsumexp(logits) 減去正確類別的 logit，最後對整個 batch 取平均。千萬別先算 softmax 再取 log，因為極小的機率在取 log 前就可能已經下溢變成零了。這部分的測試會直接拿兩列 ±1000 的 logits，逐元素比對梯度是否等於 (softmax−one_hot)/batch_size。

## 6．用兩個獨立方法驗梯度

第一個方法是中央差分：計算 f(x+ε)−f(x−ε) 再除以 2ε。測試環境會用 float64 與 ε=10⁻⁶，逐一對每個輸入元素做單獨擾動。這種驗法完全不經過你的 backward，最適合抓出共享路徑漏算、shape 錯位或縮放比例不對的問題。

第二個方法則是直接把同一組權重送進 PyTorch，算出 tanh(XW+b)V 的 cross entropy，再逐一比對 X、W、b、V 的梯度。測試會固定初始資料與參數，依序核對 loss 和各個張量的梯度，這樣只要有錯就能馬上定位是哪一層開始偏掉。

如果懷疑 ε 的設定影響了差分結果，可以用 10⁻³、10⁻⁴、10⁻⁵、10⁻⁶、10⁻⁷ 分別跑一遍。正常情況下，差分誤差會隨 ε 變小而下降，直到太小時又因為浮點數相消而回升。要是所有 ε 算出來的結果都同方向差了一個 batch_size 倍，建議優先檢查 mean 的分母有沒有寫錯。

## 7．讓引擎真的學會非線性規則

train.py 會用一個兩層網路來預測 x₀×x₁>0，輸入資料取自連續分布。網路結構是 2→16→2，隱藏層用 tanh，loss 則接你寫的 cross entropy。訓練集和 validation set 是獨立產生的不同資料點，訓練過程中的所有梯度都來自你的 Tensor.backward。Runner 會固定好資料、標籤與初始權重，直接呼叫你的 Tensor 與 cross_entropy；而 heldout loss 和 accuracy 則由 NumPy 根據模型預測的 logits 獨立重算。

讀 train.py 裡的 problem、measured_metrics 和 train_mlp 時，可以逐行標出哪些地方在產生資料、更新參數，以及做獨立量測。試想一個對照狀況：若把目標換成線性可分的 x₀+x₁>0，線性分類器很快就能學會，但把同一批預測拿去對照 x₀×x₁>0 的 heldout 標籤，分數立刻會掉回接近隨機猜測。這正是為什麼驗收端必須自己握有題目定義與量測公式。

每個訓練步的順序是清空 leaf grad、前向計算、backward、執行 SGD 更新，然後在下一步建立全新的計算圖。切記不要在 backward 還沒跑完之前就去改動權重的 data，因為許多局部 VJP 在算梯度時還需要讀取前向階段的值。

基本門檻是跑完 180 steps 後 validation loss 有明確下降、accuracy 至少達到 0.80，接著再用新的 seed 重跑一次確認。如果 loss 往下掉但梯度對照卻失敗，回頭修梯度；反過來，如果梯度測試全過卻怎麼樣都學不起來，就得依序檢查資料分布、權重初始化尺度、學習率步長，還有是不是忘了清梯度。

## 8．進階交付：從能跑到能審查

從 LayerNorm、gather 或 log-softmax 中挑一個新運算加進引擎。寫清楚它的 forward 契約、shape 變化規則與 VJP 推導，並補齊有限差分和 PyTorch 對照測試。以 gather 來說，碰到重複索引時反向必須用 scatter-add 累加，這其實跟前面共享圖節點要累加梯度是同一個問題。

另外做個效能實驗：把 1,000 次 scalar add 跟一次向量化 add 擺在一起比較，比較兩者的節點數、暫存張量的元素總數與 elapsed time。針對長計算鏈，也請試著評估「保留所有中間值」跟「做 checkpoint 之後重算」之間的取捨，估算這樣能省下多少記憶體、又會多花多少 FLOPs。

最後需要交付 learner.py、gradients.json、training.json、一個最小反例，以及一份 code review 說明。這份實作應該要經得起 reviewer 隨時改動 batch shape、多加共享參數，或是換成非純量的 seed vector 後依然能重跑；評審看的會是數值正確性、推導清楚度，以及改動條件後的行為表現。


# 完成範例：從共享節點錯誤到可訓練引擎

## 實作判斷

Tensor 的 parents 會依序記下所有輸入邊，而拓撲走訪時用的 visited 集合則負責避免同一個節點被重複排程；兩者各司其職，才能保證 x*x 的兩條導數路徑都能順利匯回 x。另外，每次呼叫 backward 都會開一張全新的中間 gradient map，只有 leaf 的 grad 會累積這一輪算出來的增量。

unbroadcast 的做法是把多出來的前導軸歸約掉之後，再處理原本 shape 為 1 的軸；matmul 則在算 VJP 前先補回向量的人工維度，對 batch 軸歸約完再把多餘維度拿掉。靠這兩條規則，同一套 backward 就能同時吃下向量內積、二維矩陣乘法，以及多維度的 batch broadcasting。

## 最小反例

拿 q=x²、z=q+qx、x=3 來算，正確梯度應該是 33。如果拓撲順序不小心先處理了 q 再處理 qx，q 就只會看到加法傳回來的 1，整條乘法路徑的梯度直接漏掉。同理，要是把 parents 改成 set 而沒有保留重複邊，x*x 算出來的梯度就會少一半。

另一個很容易踩到的邊界是 x⁰ 在 x=0 處的梯度。如果直接套用 p×x^(p−1)，程式會算出 0×∞ 的無效值；但既然這個運算的函數值恆為 1，VJP 直接回傳零才是對的。測試裡特別補進了「零張量的零次方」，用來確認輸出數值有限且梯度全為 0。

## 獨立驗收

八組驗收測試涵蓋了共享 DAG、broadcast 有限差分、向量／矩陣／batch matmul、reshape 與 reduction、大 logits 的 loss、power/division/ReLU、PyTorch 逐參數梯度對照，以及深層計算圖、constant parent 與非純量 VJP 契約。目前參考解在 seed 17、73、509 上全數通過，而起始程式（starter）則在所有 learner 邊界測試上都會失敗。

第二輪 review 抓出了一個 axes=(-1,0,1) 的反排列 bug。修法是把負軸正規化成 (2,0,1) 後再求逆排列 (1,2,0)，並補進一組帶不同元素權重的 upstream 回歸測試。深層計算圖也已經納入 learner 驗收——用遞迴 DFS 寫的版本在 1,500 層測資就會直接爆掉。至於訓練驗收，是由 runner 掌控固定的非線性資料、訓練迴圈與 heldout 量測，交付出來的各項指標都能直接由 logits 重算核對。

## 真正訓練的結果

以下是直接跑 NumPy 引擎的實測數據：採用 seed 17、2→16→2 網路、隱藏層 tanh、SGD 步長 0.2 訓練 180 steps。訓練資料與驗證資料分別獨立生成 128 個 train 點與 256 個 validation 點，目標規則為 x₀×x₁>0。

| Step | Train loss | Validation loss | Validation accuracy |
|---:|---:|---:|---:|
| 0 | 0.825654 | 0.874369 | 0.531250 |
| 60 | 0.631692 | 0.655932 | 0.613281 |
| 120 | 0.480863 | 0.491189 | 0.839844 |
| 180 | 0.338591 | 0.337591 | 0.882812 |

原始數據存在 example-training.json。整個訓練過程完全沒有呼叫框架的 backward，PyTorch 只用在獨立的梯度對照測試裡；這套訓練回歸在 seed 73 上同樣通過驗證。

## 下一次審查

Reviewer 預計會把 batch size 從 5 改成 7、多加一個共享 bias，並傳入非全 1 的 VJP 向量來測邊界。改動之前，我會拿小矩陣手算一遍，再用 finite difference 交叉驗證；之後實作 gather 時碰到重複索引也需要做 scatter-add，這和共享 DAG 的梯度累加其實是同一個不變量。
