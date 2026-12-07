'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),arena=require('../source/code-arena.js');
(async()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'dsa-arena-browser-'));
 const file=path.join(temporary,'arena.html');
 const styles=fs.readFileSync(path.join(__dirname,'../source/styles.css'),'utf8')+fs.readFileSync(path.join(__dirname,'../source/code-arena.css'),'utf8');
 const js=['arena-evaluation.js','arena-projects.js','arena-python.js','code-arena.js'].map(name=>fs.readFileSync(path.join(__dirname,'../source',name),'utf8')).join('\n');
 fs.writeFileSync(file,'<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\';worker-src blob:;connect-src \'none\'"><style>'+styles+'body{padding:24px}main{max-width:1250px;margin:auto}</style><main id="engineering-workshop"></main><script>'+js+'</script><script>CodeArena.mount(document.querySelector("main"));</script></html>');
 const executablePath=process.env.CHROMIUM_PATH||(process.platform==='win32'?'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe':undefined);
 const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
 const errors=[];const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(()=>{window.attempts=[];window.addEventListener('course:attempt',e=>attempts.push(e.detail));});
  const requested=process.argv[2];
  const target=requested?(/^https?:/.test(requested)?requested:pathToFileURL(path.resolve(requested)).href)+'#engineering-workshop':pathToFileURL(file).href;
  await page.goto(target);if(process.argv[2])await page.locator('#workshop-content .gallery-catalog [data-gallery-choice="code-lower-bound"]').click();await page.waitForSelector('.arena-editor');assert.equal(await page.locator('.arena-select option').count(),arena.challenges.length);
  const run=async source=>{const before=await page.evaluate(()=>attempts.length);await page.locator('.arena-editor').fill(source);await page.locator('.arena-run').click();await page.waitForFunction(n=>attempts.length>n,before);assert.equal(await page.evaluate(()=>attempts.length),before+1,'one record per submission');return page.evaluate(()=>attempts.at(-1));};
  const failed=await run(arena.challenges[0].starter);assert.equal(failed.passed,false);assert.ok(await page.locator('.arena-fail pre').count()>0);
  for(const c of arena.challenges){await page.locator('.arena-select').selectOption(c.id);const result=await run(c.solution);assert.equal(result.passed,true,c.id);assert.equal(result.score,1,c.id);}
  assert.equal(await page.locator('.arena-progress').innerText(),arena.challenges.length+' / '+arena.challenges.length+' 題獨立通過');
  assert.equal(await page.locator('.arena-select optgroup').count(),25,'one discoverable group per chapter');
  assert.equal(await page.evaluate(()=>attempts.find(x=>x.id==='code-wall-route').transferOf),'code-bfs-distance','transfer attempt keeps its origin');

  await page.locator('.arena-editor').fill('function solve(){return -999;}');
  assert.match(await page.locator('.arena-results').innerText(),/程式已修改/);
  assert.equal(await page.locator('.arena-next').isVisible(),false,'edited draft has no next challenge pass action');
  const beforeEdit=await page.evaluate(()=>attempts.length);
  await page.locator('.arena-editor').fill('function solve(){while(true){}}');await page.locator('.arena-run').click();
  await page.locator('.arena-editor').fill('function solve(){return 123;}');await page.waitForTimeout(2200);
  assert.equal(await page.evaluate(()=>attempts.length),beforeEdit,'editing cancels the previous worker');
  assert.match(await page.locator('.arena-results').innerText(),/程式已修改/);
  await page.locator('.arena-select').selectOption('code-lower-bound');await page.locator('.arena-editor').fill('function solve(){ return -123; }');await page.reload();assert.equal(await page.locator('.arena-editor').inputValue(),'function solve(){ return -123; }');
  const syntax=await run('function solve(');assert.equal(syntax.passed,false);assert.match(await page.locator('.arena-results').innerText(),/程式無法執行/);
  const timed=await run('function solve(){while(true){}}');assert.equal(timed.passed,false);assert.match(await page.locator('.arena-results').innerText(),/超過 2 秒/);
  let before=await page.evaluate(()=>attempts.length);await page.locator('.arena-editor').fill('function solve(){while(true){}}');await page.locator('.arena-run').click();await page.locator('.arena-select').selectOption('code-brackets');await page.waitForTimeout(2200);assert.equal(await page.evaluate(()=>attempts.length),before);assert.equal(await page.locator('.arena-results').innerText(),'');
  await page.locator('.arena-editor').fill('function solve(){while(true){}}');await page.locator('.arena-run').click();await page.locator('.arena-stop').click();assert.match(await page.locator('.arena-results').innerText(),/已停止/);assert.equal(await page.evaluate(()=>attempts.length),before);
  const immediateAssistance=await page.evaluate(()=>{
   document.querySelector('.arena-solution summary').click();
   const afterClick=Boolean(CodeArena.snapshot().assisted?.['code-brackets']);
   document.querySelector('.arena-reset').click();
   return {afterClick,afterReset:Boolean(CodeArena.snapshot().assisted?.['code-brackets'])};
  });
  assert.deepEqual(immediateAssistance,{afterClick:true,afterReset:true},'revealing and resetting synchronously preserves assisted credit');
  const assisted=await run(arena.challenges.find(c=>c.id==='code-brackets').solution);assert.equal(assisted.assisted,true);
  const pythonChallenge=arena.challenges.find(c=>c.id==='code-nearest-k');
  const report={format:'course-python-result-v2',course:'dsa',id:pythonChallenge.id,total:arena.evaluationCases(pythonChallenge).length,results:arena.evaluationCases(pythonChallenge).map(t=>({passed:true,actual:t.expected}))};
  await page.locator('.arena-python summary').click();await page.locator('.arena-import').setInputFiles({name:'python-result.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(report))});await page.waitForFunction(()=>attempts.at(-1)?.id==='code-nearest-k');assert.equal(await page.evaluate(()=>attempts.at(-1).passed),true);assert.equal(await page.locator('.arena-select').inputValue(),'code-nearest-k');
  await page.locator('.arena-python summary').click();await page.locator('.arena-import').setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{"format":"wrong"}')});await page.waitForFunction(()=>document.querySelector('.arena-results').textContent.includes('匯入失敗'));
  await page.locator('.arena-language').selectOption('js');
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:900});await page.locator('.arena-select').selectOption('code-lru-cache');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
   await run(arena.challenges.find(c=>c.id==='code-lru-cache').solution);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'results overflow at '+width);
   await page.locator('.arena-select').selectOption('code-kmp-matches');
   const variantDraft='function solve(text, pattern) { return [42]; }';
   await page.locator('.arena-editor').fill(variantDraft);
   await page.locator('.arena-hints summary').click();
   assert.equal(await page.locator('.arena-hints li:visible').count(),1,'progressive first hint at '+width);
   assert.equal(await page.evaluate(()=>Boolean(CodeArena.snapshot().assisted?.['code-kmp-matches'])),true,'opening a hint counts as assistance');
   await page.locator('.arena-hint-next').click();
   assert.equal(await page.locator('.arena-hints li:visible').count(),2,'second hint at '+width);
   assert.equal(await page.locator('.arena-hint-next').isVisible(),false);
   await page.locator('.arena-further summary').click();
   await page.locator('.arena-variants button').filter({hasText:'不同片段有幾種'}).click();
   assert.equal(await page.locator('.arena-select').inputValue(),'code-distinct-substrings');
   assert.equal(await page.locator('.arena-language').inputValue(),'js');
   await page.locator('.arena-select').selectOption('code-kmp-matches');
   assert.equal(await page.locator('.arena-editor').inputValue(),variantDraft,'variant navigation preserves source draft');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'new challenge overflow at '+width);
   if(process.env.COURSE_SCREENSHOTS){fs.mkdirSync(process.env.COURSE_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.COURSE_SCREENSHOTS,'code-arena-'+width+'.png'),fullPage:false});}
  }
  await page.locator('.arena-editor').fill('function solve() {}');await page.locator('.arena-editor').focus();await page.keyboard.press('Control+Enter');await page.waitForFunction(()=>!document.querySelector('.arena-run').disabled);
  const blockedDraft='function solve(){ return 42; }';
  await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('blocked','QuotaExceededError');};});
  await page.locator('.arena-editor').fill(blockedDraft);
  const live=await page.evaluate(()=>{
   const copy=CodeArena.snapshot(), selected=copy.selected, original=copy.drafts[selected];
   copy.drafts[selected]='external mutation';copy.passed={};
   return {selected,original,after:CodeArena.snapshot().drafts[selected]};
  });
  assert.equal(live.original,blockedDraft,'blocked storage keeps live editor draft');
  assert.equal(live.after,blockedDraft,'snapshot is a deep copy');
  assert.match(await page.locator('.arena-saved').innerText(),/無法保存/);
  const midnight=await browser.newPage({viewport:{width:1280,height:900},timezoneId:'Asia/Taipei'});
  try{
   await midnight.addInitScript(()=>{
    const OriginalDate=Date;
    window.arenaNow='2026-12-01T15:30:00Z';
    window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[window.arenaNow]));}static now(){return new OriginalDate(window.arenaNow).getTime();}};
   });
   await midnight.goto(target);if(process.argv[2])await midnight.locator('#workshop-content .gallery-catalog [data-gallery-choice="code-lower-bound"]').click();await midnight.waitForSelector('.arena-editor');
   const viewedOn=await midnight.evaluate(()=>{document.querySelector('.arena-solution summary').click();return CodeArena.snapshot().assisted?.['code-lower-bound'];});
   assert.equal(viewedOn,'2026-12-01','assisted day is saved in the opening click');
   await midnight.evaluate(()=>{window.arenaNow='2026-12-01T16:30:00Z';});
   await midnight.locator('.arena-reset').click();
   assert.equal(await midnight.evaluate(()=>CodeArena.dayKey()),'2026-12-02');
   assert.equal(await midnight.evaluate(()=>Boolean(CodeArena.snapshot().assisted?.['code-lower-bound'])),false,'local midnight allows a fresh independent attempt');
   await midnight.locator('.arena-select').selectOption('code-kmp-matches');
   await midnight.locator('.arena-hints summary').click();
   await midnight.locator('.arena-hint-next').click();
   assert.equal(await midnight.evaluate(()=>CodeArena.snapshot().assisted['code-kmp-matches']),'2026-12-02');
   await midnight.evaluate(()=>{window.arenaNow='2026-12-02T16:30:00Z';});
   await midnight.locator('.arena-reset').click();
   assert.equal(await midnight.locator('.arena-hints').getAttribute('open'),null,'cross-day reset closes visible hints');
   assert.equal(await midnight.locator('.arena-hints li:not([hidden])').count(),1,'cross-day reset returns to the first hint');
   assert.equal(await midnight.locator('.arena-solution').getAttribute('open'),null);
   assert.equal(await midnight.evaluate(()=>Boolean(CodeArena.snapshot().assisted?.['code-kmp-matches'])),false);
   await midnight.locator('.arena-hints summary').click();
   assert.equal(await midnight.evaluate(()=>CodeArena.snapshot().assisted['code-kmp-matches']),'2026-12-03','reopening a hint marks the new day');
   await midnight.evaluate(()=>{window.hintAttempt=null;window.addEventListener('course:attempt',e=>{window.hintAttempt=e.detail;});});
   await midnight.locator('.arena-editor').fill(arena.challenges.find(c=>c.id==='code-kmp-matches').solution);
   await midnight.locator('.arena-run').click();
   await midnight.waitForFunction(()=>window.hintAttempt!==null);
   assert.equal(await midnight.evaluate(()=>hintAttempt.assisted),true,'submission while the reopened hint is visible stays assisted');
   await midnight.evaluate(()=>{window.arenaNow='2026-12-03T16:30:00Z';window.hintAttempt=null;});
   await midnight.locator('.arena-reset').click();
   await midnight.locator('.arena-editor').fill(arena.challenges.find(c=>c.id==='code-kmp-matches').solution);
   await midnight.locator('.arena-run').click();
   await midnight.waitForFunction(()=>window.hintAttempt!==null);
   assert.equal(await midnight.evaluate(()=>hintAttempt.assisted),false,'clean next-day retry earns independent credit');

  }finally{await midnight.close();}
  assert.deepEqual(errors,[]);
  console.log('PASS real Chromium: 39 solutions / expanded differential cases, chapter grouping, progressive hints, variant navigation and draft persistence, failed feedback, syntax, timeout, cancellation, stale result, edit invalidation, saved draft, blocked-storage snapshot/deep copy, Taipei midnight, cross-day visible-hint reset and independent retry, synchronous assisted credit, Python import, keyboard, 1280/390/320 overflow, zero page errors');
 }finally{await browser.close();fs.rmSync(temporary,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
