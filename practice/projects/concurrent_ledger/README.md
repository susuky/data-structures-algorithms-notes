# 兩個請求同時轉帳，資料會剩下什麼？

你接到三張 bug ticket：逾時重送偶爾重複轉帳；轉帳中途失敗後兩個帳戶總額變小；不同請求同時花錢時出現不一致。這個專題使用真正的 SQLite 檔案、獨立連線與執行緒，請修正 `starter.transfer`。

```shell
python test_project.py
python test_project.py --module reference
```

`initialize` 建立 A=100、B=0。`transfer(path, request_id, amount)` 從 A 轉到 B，回傳當次完成後的 `(A_balance, B_balance)`。同一 ID、同金額的重送回傳原本的結果；同 ID 改金額會失敗。金額是正整數，A 不得透支。帳戶變動、請求結果與 outbox 事件一起成功或一起回滾。

## 重現與閱讀順序

從 `test_failure_rolls_back_every_write` 開始。它在扣款後注入例外，再直接查詢資料庫。把 `UPDATE` 包成 Python 函式沒有改變資料庫的交易邊界；必須讓扣款、入帳、請求結果與事件使用同一筆交易。

資料庫連線也要明確關閉。Python 的 connection context manager 管理交易的提交與回滾，`contextlib.closing` 則確保離開區塊後關閉連線；Windows 下未關閉的連線會讓資料庫檔案仍被占用。

接著看相同 ID 的八個同時請求。唯一鍵只會拒絕最後重複插入的資料；如果扣款已先提交，拒絕重複請求時副作用就已發生。把請求判定與變動放在同一交易，並讓原始結果可重播，才能符合 API 契約。

`test_concurrent_spend_does_not_overdraft` 把八個 17 元請求同時送入。100 元只夠五次，最後 A=15、B=85。測試比對帳戶與 outbox 數量，能抓出遺失更新與部分寫入。

## 為什麼選 BEGIN IMMEDIATE？

這份操作一開始就知道自己需要寫入。參考解先取得寫交易，再查重送結果與修改帳戶。SQLite 將寫入序列化，同時只有一個 writer；其他連線在目前交易提交後才能取得寫入機會。實作使用五秒 busy timeout，讓本地短交易等候鎖。

扣款使用 `UPDATE ... WHERE balance >= amount`，把「餘額夠不夠」和「扣款」放進同一條寫入條件。失敗就回滾。交易提交後才回傳；若回覆遺失，客戶重送時可讀出已保存結果。SQLite 的 [隔離模型](https://www.sqlite.org/isolation.html) 與 [交易種類](https://www.sqlite.org/lang_transaction.html) 說明鎖定與快照行為。

## 從單機走向服務

Outbox 事件跟交易一同提交後，獨立 worker 可以持續讀取並送往訊息系統。設想 worker 在送出事件後、寫入已發送狀態前崩潰：恢復後會再送一次。寫出消費者的去重鍵與處理交易，並用兩次交付同一事件的測試驗證結果。

把 SQLite 換成其他資料庫時，從業務不變量重新驗證隔離層級與鎖定行為。讀取 A 餘額再寫入固定值，與直接條件更新的競爭窗口不同。你要能畫出兩個交易的讀、寫、commit 順序，說清楚允許哪個請求成功。

## Code review 必答

解釋線性化點在哪裡、什麼資料必須同一交易提交，以及重送回應為什麼保存原始餘額。指出 amount 改變但 ID 相同時的行為，並提出金額超出儲存範圍的介面契約。

交付修正、測試結果與一張事件順序圖。加做「worker 重複交付」練習時，讓測試先對沒有去重的消費者失敗，再實作修正。這就是把資料結構課的 set/map 身分問題帶進有崩潰與競爭的持久化程式。
