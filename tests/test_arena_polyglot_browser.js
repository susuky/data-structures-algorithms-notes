'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),arena=require('../source/code-arena.js');
(async()=>{
 const root=path.join(__dirname,'..'),temporary=fs.mkdtempSync(path.join(os.tmpdir(),'arena-polyglot-browser-'));
 const runtime={version:'314.0.8',files:{}};
 for(const name of ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])runtime.files[name]=zlib.gzipSync(fs.readFileSync(path.join(root,'vendor/pyodide',name))).toString('base64');
 const js=['arena-evaluation.js','arena-projects.js','arena-python.js','code-arena.js'].map(name=>fs.readFileSync(path.join(root,'source',name),'utf8')).join('\n');
 const styles=fs.readFileSync(path.join(root,'source/styles.css'),'utf8')+fs.readFileSync(path.join(root,'source/code-arena.css'),'utf8');
 const file=path.join(temporary,'practice.html');
 fs.writeFileSync(file,'<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\' \'wasm-unsafe-eval\' blob:;style-src \'unsafe-inline\';worker-src blob: data:;connect-src \'none\'"><style>'+styles+'body{padding:20px}main{max-width:1240px;margin:auto}</style><main id="engineering-workshop"></main><script type="application/json" id="arena-python-runtime">'+JSON.stringify(runtime)+'</script><script>'+js+'</script><script>CodeArena.mount(document.querySelector("main"));</script></html>');
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(process.platform==='win32'?'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe':undefined)});
 const errors=[],requests=[],page=await browser.newPage({viewport:{width:1280,height:900}});
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 try{
  await page.addInitScript(()=>{window.attempts=[];window.addEventListener('course:attempt',e=>attempts.push(e.detail));});
  let target=pathToFileURL(file).href;
  if(process.argv[2]){
   const built=fs.readFileSync(path.resolve(process.argv[2]),'utf8');
   await page.route('http://course-polyglot.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:built}));
   target='http://course-polyglot.test/#engineering-workshop';
  }
  await page.goto(target);await page.waitForSelector('.arena-editor');await page.locator('.arena-language').selectOption('py');
  const run=async source=>{
   const before=await page.evaluate(()=>attempts.length);await page.locator('.arena-editor').fill(source);await page.locator('.arena-run').click();
   await page.waitForFunction(n=>attempts.length>n,before,{timeout:40000});return page.evaluate(()=>attempts.at(-1));
  };
  for(const challenge of arena.challenges){
   await page.locator('.arena-select').selectOption(challenge.id);const outcome=await run(challenge.python);
   assert.equal(outcome.passed,true,challenge.id+' browser Python');assert.equal(outcome.language,'py');assert.equal(outcome.score,1);
   console.log('PASS browser Python',challenge.id);
  }
  const binary=arena.challenges.find(c=>c.id==='code-lower-bound');
  await page.locator('.arena-select').selectOption(binary.id);
  const linear=await run('def solve(nums, target):\n    i=0\n    while i<len(nums) and nums[i]<target:\n        i+=1\n    return i');
  assert.equal(linear.passed,false);assert.match(await page.locator('.arena-results').innerText(),/操作量尚未達標/);
  assert.equal(await page.locator('.arena-performance tbody tr').count(),6);
  const builtin=await run('from bisect import bisect_left\n\ndef solve(nums,target):\n    return bisect_left(nums,target)');
  assert.equal(builtin.passed,true,'real standard-library bisect works with access probes');
  await page.locator('.arena-options summary').click();
  const beforeInvalidScale=await page.evaluate(()=>attempts.length);await page.locator('.arena-scale').fill('2');await page.locator('.arena-run').click();
  assert.match(await page.locator('.arena-results').innerText(),/64 至 100000/);assert.equal(await page.evaluate(()=>attempts.length),beforeInvalidScale);
  await page.locator('.arena-scale').fill('4096');assert.equal((await run(binary.python)).passed,true);assert.ok((await page.locator('.arena-performance').innerText()).includes('4096'));
  await page.locator('.arena-scale').fill('65536');
  await page.locator('.arena-editor').fill('def solve():\\n');await page.locator('.arena-editor').focus();await page.keyboard.press('Tab');assert.ok((await page.locator('.arena-editor').inputValue()).endsWith('    '),'Python Tab inserts four spaces');
  await page.locator('.arena-editor').fill(binary.python);await page.locator('.arena-custom-input').fill('[[1,2,2,4],2]');
  const beforeCustom=await page.evaluate(()=>attempts.length);await page.locator('.arena-try').click();await page.waitForFunction(()=>document.querySelector('.arena-results h4')?.textContent==='我的輸入結果',null,{timeout:35000});
  assert.equal((await page.locator('.arena-results pre').innerText()).trim(),'1');assert.equal(await page.evaluate(()=>attempts.length),beforeCustom,'custom inputs do not award mastery');
  await page.locator('.arena-custom-input').fill('{invalid');await page.locator('.arena-try').click();assert.match(await page.locator('.arena-results').innerText(),/輸入格式/);
  const syntax=await run('def solve(');assert.equal(syntax.passed,false);assert.match(await page.locator('.arena-results').innerText(),/Python 程式無法執行/);
  const exception=await run('def solve(nums,target):\n    raise ValueError("try another bound")');assert.equal(exception.passed,false);assert.match(await page.locator('.arena-results').innerText(),/try another bound/);
  const timed=await run('def solve(*args):\n    while True:\n        pass');assert.equal(timed.passed,false);assert.match(await page.locator('.arena-results').innerText(),/超過 5 秒/);
  let before=await page.evaluate(()=>attempts.length);
  await page.locator('.arena-editor').fill('def solve(*args):\n    while True: pass');await page.locator('.arena-run').click();await page.locator('.arena-stop').click();assert.match(await page.locator('.arena-results').innerText(),/已停止/);
  await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>attempts.length),before);
  await page.locator('.arena-run').click();await page.locator('.arena-editor').fill('def solve(nums,target):\n    return 17');await page.waitForTimeout(5200);
  assert.equal(await page.evaluate(()=>attempts.length),before,'editing cancels Python and ignores late results');
  assert.match(await page.locator('.arena-results').innerText(),/程式已修改/);
  const pyDraft=await page.locator('.arena-editor').inputValue();await page.locator('.arena-language').selectOption('js');await page.locator('.arena-editor').fill('function solve(nums,target){return 23;}');
  const jsDraft=await page.locator('.arena-editor').inputValue();await page.locator('.arena-language').selectOption('py');assert.equal(await page.locator('.arena-editor').inputValue(),pyDraft);
  await page.reload();await page.waitForSelector('.arena-editor');assert.equal(await page.locator('.arena-language').inputValue(),'py');assert.equal(await page.locator('.arena-editor').inputValue(),pyDraft);
  await page.locator('.arena-language').selectOption('js');assert.equal(await page.locator('.arena-editor').inputValue(),jsDraft);
  const state=await page.evaluate(()=>CodeArena.snapshot());assert.ok(state.draftUpdatedAt[binary.id]>0&&state.pythonDraftUpdatedAt[binary.id]>0);
  assert.equal(state.drafts[binary.id],jsDraft);assert.equal(state.pythonDrafts[binary.id],pyDraft);
  assert.equal((await run(binary.solution)).passed,true,'JavaScript still works after Python execution');
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('course:open-challenge',{detail:{id:'code-admission-control'}})));
  assert.equal(await page.locator('.arena-select').inputValue(),'code-admission-control');
  await page.evaluate(()=>CodeArena.open('unknown'));assert.equal(await page.locator('.arena-select').inputValue(),'code-admission-control');
  await page.evaluate(()=>CodeArena.open('code-rag-consistency'));assert.equal(await page.locator('.arena-select').inputValue(),'code-rag-consistency');
  await page.locator('.arena-language').selectOption('py');await page.locator('.arena-solution summary').click();
  assert.equal((await run(arena.challenges.find(c=>c.id==='code-rag-consistency').python)).assisted,true);
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:900});await page.locator('.arena-select').selectOption('code-lower-bound');await page.locator('.arena-language').selectOption('py');assert.equal((await run(binary.python)).passed,true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no overflow '+width);
   if(width<1000){await page.locator('[data-jump="results"]').click();await page.waitForTimeout(350);assert.ok(await page.locator('.arena-results').evaluate(el=>el.getBoundingClientRect().top>=0),'result navigation visible');}
   if(process.env.COURSE_SCREENSHOTS){fs.mkdirSync(process.env.COURSE_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.COURSE_SCREENSHOTS,'python-practice-'+width+'.png'),fullPage:false});}
  }
  if(!process.argv[2]){
   const query=new URL(target);query.searchParams.set('challenge','code-retry-ledger');await page.goto(query.href);await page.waitForSelector('.arena-editor');assert.equal(await page.locator('.arena-select').inputValue(),'code-retry-ledger');
  }
  assert.deepEqual(errors,[],'no uncaught page errors');
  assert.ok(requests.every(u=>u.startsWith('http://course-polyglot.test/')),'runtime performs no network requests: '+requests.join(','));
  console.log('PASS Python module Worker: 39 browser solutions, standard library, logarithmic/linear probes, custom input, syntax/error/timeout/cancel/stale editing, separate persisted drafts and timestamps, JavaScript interoperability, assistance, deep links, 1280/390/320, no external runtime requests');
 }finally{await browser.close();fs.rmSync(temporary,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
