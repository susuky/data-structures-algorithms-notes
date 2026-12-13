const assert=require('node:assert/strict');const models=require('../source/models-ai.js');
for(const [id,m] of Object.entries(models)){for(const p of m.presets){const f=m.run(p.values);assert(f.length);assert(f.every(x=>x.title&&x.explanation));assert(!JSON.stringify(f).includes('NaN'));}}
assert.deepEqual(models['ai-bpe'].run({text:'aaa',merges:1}).at(-1).rows[0].cells,['aa','a']);
assert.deepEqual(models['ai-nearest'].run({points:'1,0;-1,0;0,1',query:'0,0',k:2}).at(-1).rows[0].cells,[0,1]);
const soft=x=>models['ai-softmax'].run({scores:x}).at(-1).rows[0].cells;
assert.deepEqual(soft('0,1,2'),soft('1000,1001,1002'));
assert(Math.abs(soft('1000,1001,1002').map(Number).reduce((a,b)=>a+b,0)-1)<1e-5);
for(let b=1;b<=5;b++){let f=models['ai-schedule'].run({lengths:'5,2,4',budget:b}).slice(1);assert(f.every(x=>x.rows[0].cells.length<=b&&new Set(x.rows[0].cells).size===x.rows[0].cells.length));assert.equal(f.at(-1).vars['已生成'],11);}
assert.throws(()=>models['ai-nearest'].run({points:'1,0',query:'0,0',k:2}));
assert.throws(()=>models['ai-softmax'].run({scores:'x'}));
console.log('AI models: four algorithms, presets, invariants and invalid inputs passed');

const {execFileSync}=require('node:child_process');
const alphabet=['A','B','a',' ','"','\\','\n','\uE000','𐀀','😀'];
const cases=['\nAB','𐀀\uE000𐀀','"AB','aaa','banana'];
for(let i=0;i<alphabet.length;i++)for(let j=0;j<alphabet.length;j++)cases.push(alphabet[i]+alphabet[j]+alphabet[(i+j+3)%alphabet.length]+alphabet[i]);
const python="import sys,json,runpy\nf=runpy.run_path('tests/examples_25.py')['bpe_steps']\nprint(json.dumps([f(text,4) for text in json.loads(sys.argv[1])],ensure_ascii=False))";
const expected=JSON.parse(execFileSync('python',['-X','utf8','-c',python,JSON.stringify(cases)],{cwd:require('node:path').resolve(__dirname,'..'),encoding:'utf8'}));
cases.forEach((text,i)=>{
 const frames=models['ai-bpe'].run({text,merges:4});
 const steps=frames.filter(f=>f.title==='起始'||f.title.startsWith('合併第 ')).map(f=>f.rows[0].cells);
 assert.deepEqual(steps,expected[i],'BPE Python/JavaScript pair ordering: '+JSON.stringify(text));
 assert(steps.every(tokens=>tokens.join('')===text));
});
console.log('BPE cross-language regression: '+cases.length+' Unicode/escape/tie cases passed');
