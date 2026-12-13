# 從計算圖寫出自己的自動微分引擎

你要讓一段 NumPy 程式自己算出梯度，最後用這個引擎訓練兩層分類器。這個專案把圖演算法、張量形狀、數值穩定性與最佳化串在同一條執行路徑上；寫完後，只要遇到梯度算錯，你就能直接追出問題出在拓撲順序、broadcast、局部微分，還是訓練迴圈。

完整驗收需要 Python、NumPy 與 PyTorch（CPU 版即可）；Python 與 NumPy 可先完成 Tensor 運算和有限差分練習，PyTorch 負責正式驗收中的獨立梯度對照。動手前先把 `starter.py` 複製成 `learner.py`，所有 Tensor 運算與梯度都要靠你自己的程式算出來。建議分成六次練習，每次抓 60 到 90 分鐘，先手算小例子，遇到失敗再回頭查輸入。

```powershell
Copy-Item starter.py learner.py
python evaluate.py --module learner --seed 17 --report gradients.json
python train.py --module learner --seed 17 --steps 180 --report training.json
python test_project.py
```

安裝：先執行 `python -m pip install numpy`，再依 [PyTorch 安裝選擇器](https://pytorch.org/get-started/locally/) 選擇作業系統、Pip、Python、CPU，執行對應安裝指令。

## 0．從 Mid-level 進入共享 DAG

先完成下面三個短練習，再交付第 1 項「共享 DAG 的反向走訪」。完整專題依序進入所有形狀的梯度對照、模型訓練與新運算評審，完整交付的階段是 Senior → Research Engineer。每次先預測輸出，再用 `foundations.py` 核對；此橋接只需 Python 與 NumPy。

### Python／NumPy：先說清楚每個軸

`np.array([[1,2,0],[0,1,3]], dtype=np.float64)` 的 shape 是 `(2,3)`：兩列，每列三格。加上 shape `(3,)` 的 bias `[10,20,30]`，每列會共用同一組三個數。先預測第二列，再執行：

```powershell
python foundations.py shapes
```

結果為 `[[11,22,30],[10,21,33]]`，shape 仍為 `(2,3)`。將 bias 改成長度 2，最右側的 3 與 2 既不相等，也沒有一方是 1，因此無法廣播。`a * a` 是逐格相乘；矩陣乘法使用 `@`。

### 矩陣乘法：一列乘一欄

A=`[[1,2,0],[0,1,3]]` 為 2×3，B=`[[2,1],[1,0],[0,2]]` 為 3×2。中間維度 3 相等，輸出 Y 為 2×2。每格 `Y[i,j] = Σ A[i,k]B[k,j]`，左上角是 `1×2 + 2×1 + 0×0 = 4`。手算另外三格，再執行：

```powershell
python foundations.py matrix
```

結果為 `[[4,1],[1,6]]`。程式以三層迴圈的內積定義計算，再和 NumPy 的 `@` 比較。`A @ A` 的中間維度 3、2 不相等；`A * A` 可以逐格相乘，仍為 2×3。先守住 shape 契約，第 4 節再推導矩陣的反向傳播。

### 鏈式法則：把局部斜率乘回去

令 `y=wx+b`、`L=y²`，x=3、w=2、b=1，則 y=7、L=49。`dL/dy=2y=14`；y 對 x、w、b 的局部斜率分別為 w、x、1。沿路相乘得到 dL/dx=28、dL/dw=42、dL/db=14。

中央差分 `(L(x+ε)−L(x−ε))/(2ε)` 不經過 backward，能獨立檢查手算值。先算 x 改成 4 的三個梯度，再執行：

```powershell
python foundations.py chain
python foundations.py chain --x 4
```

x=4 時，y=9，三個梯度依序為 36、72、18。若同一輸入經過兩條路影響輸出，兩路的貢獻要相加。

### 拓樸順序：先收齊上游貢獻

先畫出計算圖的相依關係： `x→q`、`x,q→p`、`q,p→z`。前向順序為 x、q、p、z；反向依 z、p、q、x 處理。先預測 x=4 時的梯度，再執行：

```powershell
python foundations.py graph
python foundations.py graph --x 4
```

x=3 時 dx=33，x=4 時 dx=56。`q=x*x` 的兩個輸入邊都指向 x，兩份局部導數都要累加；節點只進拓樸序列一次。接著在 `learner.py` 完成第一項共享 DAG，保留原本的深圖、重複 backward 與非純量 seed 驗收條件。

## 1．把鏈式法則變成圖走訪

令 q=x²、z=q+qx。當 x=3 時，q=9、z=36。從 z 往回推，q 收到 1+x=4；x 除了從乘積 qx 直接收到 q=9，還要加上經由 q→x 傳來的 4×2x=24，所以總梯度 dz/dx=33。

這個小例子藏著兩個陷阱：q 同時被加法和乘法用到，兩條路徑的梯度必須累加；而 x 同時有直接與間接路徑，得等 q 收齊所有上游梯度後才能往下處理。如果一看到節點就立刻 backward，還沒算完的中間值就會提前往下傳。

建立每個 Tensor 時，要一起存下 parents 與一個 vector-Jacobian product（VJP）函式。反向傳播時先用 DFS 排出拓撲順序，再從輸出一路往回算。每個節點只會進序列一次，但邊的貢獻要完整保留；就算 `x*x` 的兩個 parent 都指向同一個 x，梯度還是得加兩次。

圖走訪的成本是 O(V+E)，張量運算則看元素數量或矩陣乘法大小。要是遇到 1,500 層的連續加法，遞迴版 DFS 很容易撞上 Python 遞迴深度上限，因此這個專案要求用顯式 stack 來做。改用顯式 stack 避開遞迴限制，正是從資料結構課直接推導出來的工程選擇。

### 動手檢查

讓同一張計算圖連續跑兩次 backward，leaf 的 gradient 應該會從 33 變成 66；執行 zero_grad 後再算 2x，梯度則應為 2。每次呼叫 backward 時，中間節點的梯度都要從這次輸出的 seed vector 重新展開，只有 leaf 節點會把梯度一路累積跨過多個 batch。

PyTorch 官方的 [Autograd mechanics](https://docs.pytorch.org/docs/stable/notes/autograd.html) 把運算圖和反向傳播的行為講得很清楚。讀完之後，不妨畫出 q、qx、z 這三個節點，自己手動跑一遍 stack 和 gradient map。

## 2．VJP 讓你不必建立完整 Jacobian

假設 y=f(x) 有 m 個輸出、n 個輸入，完整的 Jacobian 矩陣會有 m×n 個元素。實際訓練只需要把上游向量 g 乘上局部 Jacobian。加法的 VJP 會把 g 原封不動傳給兩邊；乘法 y=a×b 則分別傳出 g×b 和 g×a。

碰到非純量輸出時，backward 要能接收和輸出相同形狀的 seed vector。比方說 y=x²、x=[2, 3]，傳入 g=[4, 5] 後，回傳的 x 梯度是 [16, 30]，這其實對應 4y₀+5y₁ 的梯度。如果測試只寫 `sum().backward()`，就會漏抓「程式根本忽略 seed vector」的錯誤。

常用的局部公式整理如下：

| 運算 | 局部 VJP |
|---|---|
| exp(x) | g×exp(x) |
| log(x) | g/x |
| tanh(x) | g×(1−tanh²(x)) |
| xᵖ | g×p×xᵖ⁻¹ |
| ReLU(x) | x>0 時傳 g；其餘傳 0 |
| reshape | 把 g reshape 回輸入 shape |
| transpose | 對 g 套用原 permutation 的反排列 |

遇到負軸要先正規化再求反排列。以三維輸入為例，axes=(-1, 0, 1) 等同於 (2, 0, 1)，反排列是 (1, 2, 0)；如果直接拿 (-1, 0, 1) 排序，會得到 (0, 1, 2)，回傳形狀就錯了。這題一定要餵非均勻的 upstream 梯度來驗，才能同時確認形狀和元素位置都沒跑掉。

在 ReLU 的轉折點 x=0 上，這份介面規定梯度為 0。用有限差分驗證 ReLU 時記得避開折點，再另外補寫契約測試檢查 x=0；否則左右導數的差異會把實作上的 bug 蓋過去。

## 3．Broadcast 的 backward 是加總

前向計算時，若 a 的形狀是 (2, 1, 3)、b 是 (1, 4, 1)，a+b 會變成 (2, 4, 3)。反向傳播時，a 的每個數值被四個位置共用，所以要沿著中間軸加總；b 的每個數值被 2×3 個位置共用，則要沿著第 0 軸與第 2 軸加總。

unbroadcast 的規則可以拆成兩步：先把輸出比輸入多出來的前導維度加總，直到兩邊的 rank 相同；接著把原輸入大小為 1、但輸出更大的軸加總並保留維度，最後再 reshape 回原本的形狀。

假設 upstream 梯度全為 1，a 的梯度每格會是 4，b 每格是 6；如果 b 是純量，梯度就是全部 24 格的總和。這個簡單的反例能直接抓出「把 broadcast 後的梯度直接塞回原參數」或「只拿第一片」的寫法錯誤。

想進一步確認形狀規則，可以搭配 [PyTorch broadcasting semantics](https://docs.pytorch.org/docs/stable/notes/broadcasting.html)，重點是從最右邊的維度開始對齊比較，再把這個規則反過來推導梯度歸約。

## 4．Matmul：從二維推到批次與向量

對於 Y=AB（A 為 M×K、B 為 K×N），當上游梯度 G 為 M×N 時，局部微分是 dA=GBᵀ 與 dB=AᵀG。手算一下 A=[1, 2]、B=[3, 4]ᵀ 的例子：Y=11，若 G=2，則 dA=[6, 8]、dB=[2, 4]ᵀ。

NumPy 的 matmul 會暫時把一維左向量看成 1×K、一維右向量看成 K×1，算出結果後再把這些人工維度拿掉。你的 backward 也要照這個順序，對 upstream 補上對應維度、套用二維公式，再經過 unbroadcast 並還原成原本的 shape。

測試裡還包含 (2, 1, 2, 3)@(1, 4, 3, 2)，輸出是 (2, 4, 2, 2)，兩邊都帶著 batch broadcasting。做轉置時只能交換最後兩維，千萬別用一般 `.T` 把全部維度倒過來。

要優化執行速度時，優先檢查矩陣乘法和記憶體搬移。雖然替每個純量建節點很好理解，但換成大矩陣後，大量 Python 物件與圖走訪的開銷會直接淹沒計算本身，所以這份專案讓每個張量運算對應一個節點。

## 5．Reduction、reshape 與數值穩定

sum 的 backward 要把被消掉的軸補回來，再 broadcast 到原本的輸入形狀；mean 還得除以被歸約掉的元素個數。比方說對 shape=(2, 3, 4) 沿 axes=(0, 2) 求 mean 後再加總，每個輸入元素的梯度會是 1/8。

直接算 `log(sum(exp(logits)))` 時，只要 logits 出現 1000 就會讓 exp 溢位。解法是先取出每列最大值 m，改算 `m + log(sum(exp(logits - m)))`。把 m 當作這次數值平移的常數，算出來的梯度依然是 softmax；對所有 logits 同加一個常數時，cross entropy 也應該保持不變。

分類 loss 是用 logsumexp(logits) 減去正確類別的 logit，再對整個 batch 取平均。如果先算 softmax 再取 log，極小的機率值很容易先下溢成零。測試會用兩列帶有 ±1000 的 logits，逐元素比對 `(softmax - one_hot) / batch_size`。

## 6．用兩個獨立方法驗梯度

第一個方法是中央差分：`(f(x+ε) - f(x-ε)) / (2ε)`。這裡統一用 float64 與 ε=10⁻⁶，對每個輸入元素單獨做微小擾動。因為它完全不經過你的 backward，最適合用來抓共享路徑、形狀錯誤或縮放倍數不對的問題。

第二個對照是把同一組權重送進 PyTorch，計算 `tanh(XW+b)V` 的 cross entropy，再逐一比對 X、W、b、V 的梯度。測試會固定初始資料與參數，先比 loss，再比每一個梯度，方便你直接定位第一個開始偏離的地方。

如果想排查 ε 選得適不適合，可以拿 10⁻³、10⁻⁴、10⁻⁵、10⁻⁶、10⁻⁷ 各跑一次。正常來說誤差會先往下降，接著因為浮點相消而回升；要是所有 ε 的結果都朝同方向差了一個 batch_size，優先檢查 mean 的分母有沒有除對。

## 7．讓引擎真的學會非線性規則

`train.py` 會用兩層神經網路預測 `x₀×x₁ > 0`，資料取自連續分布。模型結構為 2→16→2，隱藏層接 tanh，loss 則用你實作的 cross entropy。訓練集與驗證集各自獨立產生，而且所有梯度都必須來自你的 `Tensor.backward`。Runner 會固定資料、標籤與初始化權重，直接呼叫你的 Tensor 和 cross_entropy，最後再用 NumPy 根據預測 logits 重新計算 heldout loss 與 accuracy。

建議打開 `train.py` 的 `problem`、`measured_metrics` 和 `train_mlp`，逐行標出資料產生、參數更新與獨立量測的邊界。如果把目標換成線性的 `x₀+x₁ > 0`，線性分類器很快就能學起來；但把同一組預測放回 `x₀×x₁ > 0` 的 heldout 標籤上，準確率就會掉回接近隨機亂猜。這正是驗收腳本必須自己握有題目與量測公式的原因。

每個訓練步驟的順序是清空 leaf grad、前向計算、backward、SGD 更新；更新完畢後，下一步會建立新的計算圖。切記別在 backward 還沒跑完前就去改權重 data，因為局部 VJP 還會用到前向算出來的值。

跑完 180 步後，先確認驗證 loss 有往下降、準確率至少達到 0.80，再換一個新的 seed 重跑一次。如果 loss 有下降但梯度對照失敗，先回來修梯度；要是梯度驗證都過了卻學不起來，就去查資料產生、初始化尺度、學習步長，或是有沒有忘記清掉舊梯度。

## 8．進階交付：從能跑到能審查

挑一個新運算加進引擎，像是 LayerNorm、gather 或 log-softmax。動手前先把 forward 契約、shape 規則和 VJP 推導寫出來，再補上有限差分測試與框架對照。實作 gather 時，遇到重複索引必須做 scatter-add，這和前面處理共享圖節點其實是同一類問題。

接著把 1,000 次純量加法和一次向量化加法做比較，回報節點數、儲存張量的總元素數以及執行時間。針對長鏈計算圖，整理「保留所有中間值」與「設 checkpoint 後重算」的取捨，估算能省下多少記憶體、又會多出多少 FLOPs。

最後交付 `learner.py`、`gradients.json`、`training.json`、最小反例以及一份 code review 說明。當審查者改動 batch 形狀、加入共享參數，或換上非純量 seed vector 時，程式都應該能順利重跑。評分看的是數值是否正確、推導站不站得住腳，以及改動規格後的實作表現。
