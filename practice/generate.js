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
 '這裡有 '+arena.challenges.length+' 道實作題，涵蓋 '+chapters.length+' 章，共 '+cases+' 個案例與 '+probes+' 個操作量檢查。題目、評測資料與網頁使用相同來源，可完全離線執行。','',
 '## 開始一題','',
 '將 templates/ 裡的單題檔案複製到自己的作業資料夾，修改 solve，再執行：','',
 '~~~powershell','python code-kmp-matches.py','~~~','',
 '程式會逐一顯示結果，並在旁邊產生 code-kmp-matches.result.json。在網頁實作區展開「下載 Python 練習與結果」，匯入這份檔案。未通過的案例會列出輸入、預期與實際輸出。','',
 '## 使用獨立程序評測','',
 '從講義專案目錄執行：','',
 '~~~powershell','python practice/judge.py code-kmp-matches C:\\my-practice\\code-kmp-matches.py --report python-result.json','~~~','',
 '每個案例與操作量檢查使用獨立 Python 程序，最多執行 2 秒。語法錯誤、執行例外與無限迴圈都會顯示對應結果。報告可直接匯入網頁，輸出正確及操作量達標都會重新判定。','',
 '二分搜尋、前綴和計數與單調佇列會額外量測多種規模的元素讀取次數。程式即使算出正確答案，操作量超過上限仍會顯示未達標。','',
 '## 依章節選題','',
 '| 章節 | 實作題 |','|---|---|',rows,'',
 '先用題目前兩個案例推導狀態與不變量，再執行完整評測。通過後回到網頁的「延伸實作」，挑選另一個條件不同的題目。','',
 '## 教材維護','',
 'source/code-arena.js 與 source/arena-projects.js 保存題目，source/arena-evaluation.js 提供延伸案例與操作量檢查。更新題庫後執行：','',
 '~~~powershell','node practice/generate.js','node tests/test_practice_package.js','python tests/test_python_judge.py','~~~','',
 'generate.js 會更新發行用的 templates/、fixtures.json 與這份題目目錄。自己的答案請保存在作業資料夾。',''
].join('\n');
fs.writeFileSync(path.join(__dirname,'README.md'),readme);
console.log('Generated '+arena.challenges.length+' Python templates, '+cases+' assessment cases and '+probes+' access probes across '+chapters.length+' chapters.');
