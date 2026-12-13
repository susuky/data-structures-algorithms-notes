'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const target=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const sourceCss=process.env.TRANSFER_TEST_SOURCE_CSS==='1';
async function contrastReport(page) {
 return page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  function paint(color){ctx.fillStyle=color;ctx.fillRect(0,0,1,1);}
  function luminance(rgb){const linear=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];}
  const selectors=['.transfer-task','.transfer-task h3','.transfer-task>p','.transfer-form label','#transfer-format','#transfer-answer','#transfer-topic','.transfer-input','.transfer-reasoning summary','#transfer-reasoning','#transfer-evidence-0','#transfer-level'];
  return selectors.map(selector=>{const el=document.querySelector(selector),style=getComputedStyle(el),chain=[];for(let node=el;node;node=node.parentElement)chain.unshift(node);ctx.clearRect(0,0,1,1);paint('#fff');for(const node of chain)paint(getComputedStyle(node).backgroundColor);const background=[...ctx.getImageData(0,0,1,1).data].slice(0,3);paint(style.color);const foreground=[...ctx.getImageData(0,0,1,1).data].slice(0,3),light=luminance(foreground),dark=luminance(background);return {selector,foreground,background,ratio:(Math.max(light,dark)+.05)/(Math.min(light,dark)+.05)};});
 });
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
 const errors=[];
 try{
  for(const width of [320,390,1440]){
   const context=await browser.newContext({viewport:{width,height:width===320?640:900},offline:true,acceptDownloads:true});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(target).href+'?transfer=cost-model#transfer-lab');
   await page.waitForFunction(()=>window.TransferLab&&document.querySelector('#transfer-topic'));
   assert.equal(await page.locator('#transfer-topic').inputValue(),'cost-model');
   if(sourceCss)await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../source/transfer-lab.css'),'utf8')});
   await page.locator('.transfer-reasoning summary').click();
   await page.locator('#transfer-answer').fill('文字對比 012');
   await page.locator('#transfer-reasoning').fill('推導與證據在深色也要清楚。');
   for(const theme of ['light','dark']){
    await page.locator('.theme-control select').selectOption(theme);
    await page.waitForFunction(value=>document.documentElement.dataset.theme===value,theme);
    const report=await contrastReport(page);
    for(const item of report)assert.ok(item.ratio>=4.5,theme+' '+width+' '+item.selector+' contrast '+item.ratio.toFixed(2)+' foreground '+item.foreground+' background '+item.background);
    console.log(JSON.stringify({viewport:width,theme,minimumTextContrast:Math.min(...report.map(x=>x.ratio)),css:sourceCss?'source override':'built index'}));
   }
   await page.locator('.theme-control select').selectOption('light');
   await page.locator('.transfer-reasoning summary').click();

   await page.evaluate(()=>TransferLab.open('stable-priority'));await page.reload();await page.waitForSelector('#transfer-topic');if(sourceCss)await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../source/transfer-lab.css'),'utf8')});assert.equal(await page.locator('#transfer-topic').inputValue(),'stable-priority','open updates deep-link selection');
   await page.locator('#transfer-topic').selectOption('negative-window');await page.reload();await page.waitForSelector('#transfer-topic');if(sourceCss)await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../source/transfer-lab.css'),'utf8')});assert.equal(await page.locator('#transfer-topic').inputValue(),'negative-window','dropdown survives old deep link and reload');
   for(const action of ['下載成果','下一個變式']){const box=await page.getByRole('button',{name:action,exact:true}).boundingBox();assert.ok(box.height>=44,action+' touch target');}
   await page.locator('#transfer-topic').selectOption('negative-window');
   await page.locator('#transfer-answer').fill('[1,1,1]');
   await page.getByRole('button',{name:'驗證答案',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#transfer-feedback').textContent.includes('兩個答案相同'));
   await page.locator('#transfer-answer').fill('[-2,3]');
   await page.getByRole('button',{name:'驗證答案',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#transfer-feedback').textContent.includes('反例'));
   assert.match(await page.locator('#transfer-current-progress').textContent(),/1 個變式獨立通過/);let state=await page.evaluate(()=>TransferLab.snapshot());assert.equal(state.attempts.at(-1).passed,true);assert.equal(state.attempts.at(-1).assisted,false);
   await page.getByRole('button',{name:'下一個變式',exact:true}).click();
   await page.locator('#transfer-answer').fill('[-1,4]');
   await page.reload();await page.waitForFunction(()=>document.querySelector('#transfer-answer')?.value==='[-1,4]');if(sourceCss)await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../source/transfer-lab.css'),'utf8')});
   await page.getByRole('button',{name:'給我一個提示',exact:true}).click();
   await page.getByRole('button',{name:'驗證答案',exact:true}).click();
   state=await page.evaluate(()=>TransferLab.snapshot());assert.equal(state.attempts.at(-1).assisted,true);
   await page.locator('.transfer-reasoning summary').click();
   await page.locator('#transfer-reasoning').fill('移除負數會讓總和增加，原本總和不足時仍可能有短解。');
   for(let i=0;i<3;i++)await page.locator('#transfer-evidence-'+i).fill('證據 '+i);
   await page.locator('#transfer-level').selectOption('2');
   await page.getByRole('button',{name:'保存推理',exact:true}).click();
   state=await page.evaluate(()=>TransferLab.snapshot());assert.equal(state.reviews['negative-window-1'].level,2);
   await page.evaluate(()=>TransferLab.open('mutation-tests'));
   await page.locator('#transfer-answer').fill('[{"a":[],"x":0,"expected":0},{"a":[2,2],"x":2,"expected":0}]');
   await page.getByRole('button',{name:'驗證答案',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#transfer-feedback').textContent.includes('3/3'));
   const transfer=await page.evaluate(()=>{const state=TransferLab.snapshot();state.selected='race-schedule';state.updatedAt=Date.now()+1;localStorage.setItem(TransferLab.storageKey,JSON.stringify(state));dispatchEvent(new Event('course:import'));return TransferLab.storageKey;});
   assert.equal(transfer,'dsa-transfer-lab-v1');assert.equal(await page.locator('#transfer-topic').inputValue(),'race-schedule');
   await page.evaluate(()=>{const base=TransferLab.snapshot(),incoming={updatedAt:Date.now()+2,selected:'race-schedule',drafts:{'race-schedule-0':{answer:'["Ar","Aw","Br","Bw"]',editor:'device-two',updatedAt:20}}};base.drafts['race-schedule-0']={answer:'["Ar","Br","Aw","Bw"]',editor:'device-one',updatedAt:10};localStorage.setItem(TransferLab.storageKey,JSON.stringify(TransferLab.merge(base,incoming)));dispatchEvent(new Event('course:import'));});
   await page.locator('.transfer-recovery summary').click();await page.getByRole('button',{name:'恢復這份草稿',exact:true}).click();assert.equal(await page.locator('#transfer-answer').inputValue(),'["Ar","Br","Aw","Bw"]');
   await page.locator('.transfer-projects summary').first().click();
   const downloads=page.getByRole('button',{name:'下載完整專題',exact:true});assert.equal(await downloads.count(),3);
   const downloadPromise=page.waitForEvent('download');await downloads.first().click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'profile_index.zip');
   const save=path.join(process.env.TEMP||require('node:os').tmpdir(),'transfer-project-'+width+'.zip');await download.saveAs(save);assert.ok(fs.statSync(save).size>1000);fs.unlinkSync(save);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,'no horizontal overflow '+width);
   await page.locator('#transfer-answer').focus();assert.equal(await page.locator('#transfer-answer').evaluate(el=>document.activeElement===el),true);
   await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError');};});
   await page.locator('#transfer-answer').fill('["unsaved-after-quota"]');
   const unsaved=await page.evaluate(()=>({draft:TransferLab.snapshot().drafts['race-schedule-0'].answer,portfolio:TransferLab.exportMarkdown()}));assert.equal(unsaved.draft,'["unsaved-after-quota"]');assert.match(unsaved.portfolio,/unsaved-after-quota/);
   console.log(JSON.stringify({viewport:width,tests:'deep-link open/dropdown/reload, counterexample, next variant, reload draft, assisted provenance, reasoning, mutation tests, import, offline project download, overflow, keyboard'}));
   await context.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
