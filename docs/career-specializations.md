# 選一條技術主線，做出別人能接手的成果

先選一個你願意連續研究八週的問題。每週都要交出可以重跑的程式、實測數據或設計修訂，最後請同儕臨時改動一個條件，當場看你怎麼調整。技術主線的深度，來自你能說清楚為什麼會失敗、修正自己的假說，並且讓另一個人真的用得起來。

| 主線 | 從現有專題開始 | 這一輪的完整成果 |
|---|---|---|
| Research Engineer（研究工程師） | [研究重現](../../system-design-notes/index.html?project=capstone-research-reproduction&projectTab=learn#engineering-path) | 一個可被推翻的機制假說、凍結的實驗規則、配對結果、負面結果與可重跑報告 |
| ML Infrastructure（機器學習基礎設施） | [平行訓練](../../system-design-notes/index.html?project=capstone-parallel-training&projectTab=learn#engineering-path) | 正確的多程序訓練、效能 trace、故障恢復流程與接手操作說明 |
| Inference Systems（推論系統） | [推論引擎](../../system-design-notes/index.html?project=capstone-inference-engine&projectTab=learn#engineering-path) | KV 記憶體管理、取消與排程機制、品質相同時的延遲／吞吐量取捨 |
| Post-training（模型後訓練） | [後訓練專題](../../system-design-notes/index.html?project=capstone-post-training&projectTab=learn#engineering-path) | 偏好資料、DPO 損失、保留集評估、長度偏差分析與失敗切片 |
| Embedded / Real-time（嵌入式／即時系統） | [Runtime 實戰](../index.html?project=runtime-engineering&projectTab=learn#engineering-path)＋下方延伸作業 | 有時間界限的佇列、排程與共享資源設計，並用實測抓出 deadline miss |

## 研究工程：把一個主張追到可被推翻

從「研究重現」專題的 Layer Normalization 問題開始。寫出你預期這項改動會影響哪個機制，並用最少組實驗把兩種互相競爭的解釋區分開來。原論文討論的是 normalization 位置、初始化梯度與 warm-up 之間的關係；你要找出的，是在自己的工作負載底下，哪些預測真的成立。[閱讀論文](https://arxiv.org/abs/2002.04745)

這一輪要交出四樣東西：凍結的 protocol、每個 seed 的原始輸出、能重建圖表的程式，以及兩頁結論。結論裡的每個判斷都要直接連到數字，就算沒有改善的實驗設定也要留著。最後請評審挑新的 depth 或 seed 重跑，由你說明原本的主張該保留、縮小適用範圍，還是直接撤回。

技術答辯可以這樣練：假設評審只給你下週一半的算力，要你決定接下來該跑哪一組實驗。你只有五分鐘能講清楚目前最大的不確定性、各選項能換回多少資訊價值，以及何時該停手。能果斷砍掉最燒錢卻最難解釋的實驗，往往比硬湊出一排新分數更有價值。

## ML Infra：從數值等價走到故障與成本

第一步先對齊單程序與多程序的輸出、loss、梯度，以及單次 optimizer 更新的數值。接著實測不等長 microbatch、空分片、expert 偏斜，以及在 checkpoint 中途強制中止的狀況。讀 PyTorch 分散式教學時，請逐一核對資料怎麼切分、哪個 collective 通訊發生在哪個步驟，以及程序重啟後哪些狀態會跟著恢復。[Distributed overview](https://docs.pytorch.org/tutorials/beginner/dist_overview.html)・[Tensor parallelism](https://docs.pytorch.org/docs/stable/distributed.tensor.parallel)

挑一個效能瓶頸來追，在固定工作負載下保留完整的 trace、峰值記憶體、step time 分布與通訊量。別只寫「GPU 利用率低」，把它改寫成可以驗證的假說，例如小矩陣的啟動成本太高、資料載入等待過久，或是 collective 通訊阻塞，然後只做一個改動來測試它。[PyTorch profiler](https://docs.pytorch.org/tutorials/beginner/profiler.html)

交付成果時，找另一位工程師來操作，在沒有你即時指導的情況下中止工作並試著恢復。觀察他能不能判斷該從哪個 checkpoint 接續、辨識出重複處理的資料，並知道什麼時候該暫停擴張規模。他實作時卡在哪裡，就直接補進操作說明裡。

## 推論系統：把省下的資源換成使用者可感覺的改善

這條主線會沿著 KV cache → scheduler → latency 三項作品往下做。實測時要涵蓋共享 prefix、請求取消、記憶體不足、EOS 提早結束，以及多租戶同時進出的情境。PagedAttention 的出發點正是解決 KV cache 的動態成長、碎片化與共享問題；讀完論文後，試著畫出自己實作的頁面生命週期，再找出一個會引發重複釋放（double-free）的排程交錯情境。[PagedAttention 論文](https://arxiv.org/abs/2309.06180)

固定使用相同模型、相同品質門檻與相同輸入分布，來比較兩種不同的排程策略。報告裡要列出首 token 延遲、逐 token 延遲、端到端 P50／P95／P99、拒絕率與有效吞吐量。確認完固定 RPS 的表現後，把輸入 token 長度拉高八倍，看看原本的結論會不會翻盤。NVIDIA 的 batching 文件很適合用來對照批次等待時間與執行效率之間的參數設定。[Triton batchers](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/batcher.html)

最後請產品端同儕提出一個你不太樂見的要求，例如「短請求的 P99 必須減半，就算總吞吐量下降也沒關係」。拿實測數據跟對方談清楚代價，提出一個能先小規模試行的策略，讓對方有足夠的依據拍板決定。

## 後訓練：從偏好資料到能解釋的訓練結果

先在「後訓練專題」裡完成 DPO 損失、response mask、群組切分、配對區間與發布決策。這個專題會在 CPU 上實際更新有限候選答案的 policy，並透過長度反轉的情境，把品質退步的問題攤在陽光下。下載後執行 `python study.py --module reference --seed 173 --steps 100 --output runs/study-a` 跑過一次完整流程，再用自己的 learner 實作重跑一遍。

等訓練系統的 primitives、training、distribution 與 research-review 都完成後，就可以把這份數值契約接到一個能在本機反覆重跑的小型語言模型上：

1. 建立同一個 prompt 底下的 preferred／rejected 回答配對。依照資料來源或題型切分訓練集與保留集，標出意見分歧的標註，避免同一題的近似改寫同時混進兩邊。
2. 實作 sequence log-probability，並測過 prompt mask、padding、EOS 與各種不同長度的組合。寫一個只有兩個 token 的小例子，手算一遍後拿來跟程式輸出核對。
3. 實作 DPO 損失。令 `z = beta × [(policy_chosen - reference_chosen) - (policy_rejected - reference_rejected)]`，四個輸入都是回答序列的 log-probability，單筆損失則為 `softplus(-z)`。DPO 原論文就是把偏好最佳化寫成這種分類損失的形式。[DPO 論文](https://arxiv.org/abs/2305.18290)
4. 固定訓練資料、token 預算與初始模型，把 SFT baseline 跟你的 DPO 版本放在一起比較。報告要包含保留集的偏好表現、回答長度變化、各題型的退步狀況，以及調整 beta 後的結果。
5. 請同儕刻意塞進偏好翻轉、完全相同的回答配對，以及超長的 rejected 回答。沿路追蹤損失與梯度變化，分辨哪些案例暴露了資料本身的問題、哪些抓出了實作上的錯誤。

手算範例：假設 policy 的 chosen／rejected log-probability 分別為 `-6、-8`，reference 都是 `-7`，`beta=0.1`，算出來 `z=0.2`，損失約 `0.5981`；把 chosen 和 rejected 對調後，`z=-0.2`，損失約 `0.7981`。把這兩組數字直接寫進單元測試，再順便測極端值下的數值穩定性。

評審一定會追問「偏好分數提升到底是怎麼來的」：是因為答案變長、語氣變討喜，還是任務真的做得更好？這三種原因會導向截然不同的產品決策。挑一個可以直接執行驗證的任務（例如程式是否通過獨立測試），拿客觀通過率跟偏好指標放在一起比較。另外建議讀一下 InstructGPT 的資料收集與訓練流程，練習區分示範資料、偏好比較與最終使用者任務之間的差異。[InstructGPT](https://openai.com/index/instruction-following/)

## 嵌入式與即時系統延伸：正確答案也要準時到達

從固定容量的佇列與資源生命週期設計著手。實作兩個週期任務：控制任務每 10 ms 執行一次，deadline 同樣設為 10 ms；遙測任務則每 100 ms 執行一次。這些時間條件都是這次練習的設定，你可以直接在模擬器或手邊的開發板上重現。

接著完成三組對照實驗：讓遙測任務持有控制任務需要的 mutex；從中插入中等優先序的 CPU 工作；最後比較開啟與關閉 priority inheritance 時的等待時間差距。FreeRTOS 官方文件說明了 mutex 怎麼暫時拉高持有者的優先序，讓高優先序任務能儘快解除等待。[Intertask coordination](https://docs.aws.amazon.com/freertos/latest/userguide/inter-task-coordination.html)

實驗時量測每次任務釋放、開始、完成與 deadline miss 的時間點，並標出中斷、臨界區與最壞輸入條件。接著練習固定容量設計、無阻塞（non-blocking）的失敗回傳、溢位處理與資源回收；至於 ISR 裡面需要呼叫的操作，則要逐項核對 API 契約。向別人報告時，把實際觀測過的最長延遲和對應的工作負載講清楚，接著往上推導還有哪些尚未測到的時間上界。

最後交付一份可重播的時間線、一組一定會逾時的負載、一個改善後的版本，以及給接手者的操作說明。請評審現場改動事件頻率或持鎖時間，要你當場預測哪一個任務會最先錯過期限，然後實際跑一次驗證結果。[FreeRTOS scheduling](https://github.com/FreeRTOS/FreeRTOS-Website-Content/blob/main/content/en-us/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/04-Task-scheduling.md)

## 技術主線往 Principal 延伸

試著把這一輪做出來的技術成果交給另一個團隊接手使用。你得正面處理他們的期限、既有系統、維護成本與反對意見，判斷哪些部分值得共用、哪些則應該讓對方保留自主權。

每條主線最後都會接上 [Principal：協作與影響力](../../system-design-notes/index.html?project=capstone-principal-leadership&projectTab=learn#engineering-path)。你可以挑一場真實分歧或課內角色扮演，練習重述對方的核心考量、端出可選方案、釐清決策權歸屬，最後把工作交給接班人。最後的作品必須回答三個問題：其他人因為你的工作做出了什麼更好的決策？哪個實測結果推翻了你原本的假設？你離開現場之後，這套東西要怎麼繼續運作？

在「作品與評審」完成自我檢查後，記得下載評審頁。評審會逐項填入證據、臨時改動一個條件，再回傳答辯與採用情況的觀察。匯入回饋後，優先修訂出現提示的項目；修改作品後仍會保留較早版本的回饋，改好再將新版本重新送審。
