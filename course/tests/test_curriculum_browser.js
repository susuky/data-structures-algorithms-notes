'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const cases={
 probes:[{power:'4',target:'end'},4],property:[{values:'2,2',mutation:'bug'},1],
 cover:[{n:'4',edges:'0-1,1-2'},1],digit:[{bound:'20',divisor:'3'},6],
 cht:[{heights:'1,2,3',cost:'2'},6],fft:[{a:'1,1',b:'1,1'},2],
 aho:[{patterns:'aa,aaa',text:'aaaa'},5],sam:[{text:'ab'},3],
 lca:[{u:'3',v:'4'},1],sparse:[{values:'4,2,6',left:'0',right:'3'},2],
 hld:[{u:'0',v:'0'},1],astar:[{h:'0,0,0,0'},6],
 floyd:[{edges:'0>1:2,1>0:-3'},1],flow:[{edges:'0>1:7,1>3:4'},4]
};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 let checks=0;const errors=[];
 try{
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(8000);
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
   await page.waitForFunction(()=>document.querySelectorAll('.curriculum-lab[data-mounted=true]').length===14);
   for(const [id,[inputs,answer]] of Object.entries(cases)){
    const lab=page.locator('[data-curriculum-lab="'+id+'"]'),lesson=await lab.evaluate(el=>el.closest('[data-lesson]').dataset.lesson);
    await page.evaluate(id=>{location.hash=id;},lesson);await lab.waitFor({state:'visible'});
    for(const [name,value] of Object.entries(inputs)){const field=lab.locator('[name="'+name+'"]');if(await field.evaluate(el=>el.tagName)==='SELECT')await field.selectOption(value);else await field.fill(value);}
    await lab.getByRole('button',{name:'套用輸入',exact:true}).click();assert(await lab.locator('.curriculum-error').isHidden(),id+' validation '+width);
    await lab.locator('.curriculum-prediction input').fill(String(answer));await lab.getByRole('button',{name:'檢查預測',exact:true}).click();
    assert((await lab.locator('[role=status]').last().textContent()).includes('答對了'),id+' grade '+width);
    const slider=lab.locator('input[type=range]');await slider.focus();await slider.press('End');
    await lab.locator('.curriculum-summary').waitFor({state:'visible'});
    assert((await lab.locator('.curriculum-summary').textContent()).length>3,id);
    const max=Number(await slider.getAttribute('max'));if(max){await lab.getByRole('button',{name:'上一步',exact:true}).click();assert.equal(await slider.inputValue(),String(max-1));if(max>1)await lab.getByRole('button',{name:'回到開始',exact:true}).click();assert.equal(await slider.inputValue(),'0');}
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert(!overflow,id+' document overflow at '+width);
    checks++;
   }
   // Edited or invalid inputs must never accept an answer from a previous configuration.
   const flow=page.locator('[data-curriculum-lab=flow]');await flow.locator('[name=edges]').fill('0>1:-1');await flow.getByRole('button',{name:'套用輸入',exact:true}).click();assert(await flow.locator('.curriculum-error').isVisible());assert((await flow.locator('.curriculum-error').textContent()).includes('非負'));assert(await flow.locator('.curriculum-prediction').isHidden());assert(await flow.locator('.curriculum-stage').isHidden());checks++;
   const digit=page.locator('[data-curriculum-lab=digit]');await page.evaluate(()=>{location.hash='c11-digit-dp';});await digit.waitFor({state:'visible'});await digit.locator('[name=divisor]').fill('0');assert(await digit.locator('.curriculum-prediction').isHidden());assert(!(await digit.locator('[role=status]').last().textContent()).includes('答對了'));await digit.getByRole('button',{name:'套用輸入',exact:true}).click();assert(await digit.locator('.curriculum-error').isVisible());assert(await digit.locator('.curriculum-prediction').isHidden());await digit.locator('[name=divisor]').fill('3');await digit.getByRole('button',{name:'套用輸入',exact:true}).click();await digit.locator('.curriculum-prediction input').fill('6');await digit.getByRole('button',{name:'檢查預測',exact:true}).click();assert((await digit.locator('[role=status]').last().textContent()).includes('答對了'));checks++;await page.evaluate(()=>{location.hash='c19-flow-cut';});await flow.waitFor({state:'visible'});
   if(process.env.COURSE_SCREENSHOTS){fs.mkdirSync(process.env.COURSE_SCREENSHOTS,{recursive:true});await flow.locator('[name=edges]').fill('0>1:3,0>2:2,1>2:1,1>3:2,2>3:3');await flow.getByRole('button',{name:'套用輸入',exact:true}).click();await flow.locator('input[type=range]').focus();await flow.locator('input[type=range]').press('End');await flow.screenshot({path:path.join(process.env.COURSE_SCREENSHOTS,'dsa-flow-lab-'+width+'.png')});await flow.locator('.curriculum-stage').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(process.env.COURSE_SCREENSHOTS,'dsa-flow-viewport-'+width+'.png'),fullPage:false});}
   await context.close();console.log('PASS 14 curriculum labs: edits, predictions, keyboard timeline, back/reset, overflow at '+width);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({checks,viewports:3,labs:14,pageErrors:errors}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
