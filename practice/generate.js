'use strict';
const fs=require('node:fs'),path=require('node:path'),arena=require('../source/code-arena.js');
const target=path.join(__dirname,'templates');
fs.mkdirSync(target,{recursive:true});
const fixtures=arena.challenges.map(c=>({
 id:c.id,title:c.title,chapter:c.chapter,lesson:c.lesson,skill:c.skill,
 tests:arena.evaluationCases(c),performance:arena.performanceCases(c)
}));
for(const c of arena.challenges)fs.writeFileSync(path.join(target,c.id+'.py'),arena.pythonExercise(c));
fs.writeFileSync(path.join(__dirname,'fixtures.json'),JSON.stringify(fixtures,null,2)+'\n');
const cases=fixtures.reduce((n,c)=>n+c.tests.length,0),probes=fixtures.reduce((n,c)=>n+c.performance.length,0);
const chapters=[...new Set(arena.challenges.map(c=>c.chapter))].sort();
const rows=chapters.map(chapter=>'| '+Number(chapter.slice(-2))+' | '+arena.challenges.filter(c=>c.chapter===chapter).map(c=>'['+c.title+'](templates/'+c.id+'.py)').join('、')+' |').join('\n');
const readme=[
 '# Python 實作評測','',
 '這裡收錄了 '+arena.challenges.length+' 道實作題，涵蓋 '+chapters.length+' 個章節，包含 '+cases+' 個案例與 '+probes+' 個操作量檢查。所有題目、評測資料和網頁都共用同一份來源，下載後就能完全離線執行。','',
 '## 開始一題','',
 '從 templates/ 挑一題複製到自己的作業資料夾，打開檔案把 solve 寫完，再執行：','',
 '~~~powershell','python code-kmp-matches.py','~~~','',
 '程式會逐筆印出測試結果，並在同一個資料夾產生 code-kmp-matches.result.json。回到網頁實作區展開「下載 Python 練習與結果」就能匯入這份檔案；沒通過的案例會把輸入、預期輸出與實際輸出列出來。','',
 '## 使用獨立程序評測','',
 '從講義專案目錄執行：','',
 '~~~powershell','python practice/judge.py code-kmp-matches C:\\my-practice\\code-kmp-matches.py --report python-result.json','~~~','',
 '每個案例與操作量檢查都會開一個獨立 Python 程序來跑，時間上限為 2 秒；不管是語法錯誤、執行期例外還是無窮迴圈，都會回報對應的失敗訊息。產出的報告可以直接匯入網頁，系統會重新判定輸出正確性與操作量是否達標。','',
 '針對二分搜尋、前綴和計數與單調佇列這幾類題目，評測還會額外統計不同資料規模下的元素讀取次數。就算答案算對了，只要操作量超過上限，一樣會判定為未達標。','',
 '## 依章節選題','',
 '| 章節 | 實作題 |','|---|---|',rows,'',
 '動手寫之前，先拿題目前兩個案例推導出狀態與不變量，再跑完整評測。通過後回到網頁的「延伸實作」，挑一題限制條件不一樣的題目繼續練習。','',
 '## 教材維護','',
 '題庫內容放在 source/code-arena.js 與 source/arena-projects.js，延伸案例和操作量檢查則定義在 source/arena-evaluation.js。每次更新題庫後，記得執行：','',
 '~~~powershell','node practice/generate.js','node tests/test_practice_package.js','python tests/test_python_judge.py','~~~','',
 '執行 generate.js 會同步更新發行用的 templates/、fixtures.json 與這份題目目錄；你自己的練習答案記得另外存在作業資料夾裡。',''
].join('\n');
fs.writeFileSync(path.join(__dirname,'README.md'),readme);
console.log('Generated '+arena.challenges.length+' Python templates, '+cases+' assessment cases and '+probes+' access probes across '+chapters.length+' chapters.');
