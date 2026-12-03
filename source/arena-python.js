/* CPython runs in a disposable Pyodide module Worker. Runtime files are embedded at build time. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ArenaPython=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function judgeScript(){return 'import json, math, copy\n'+
'namespace = {}\n'+
'exec(compile(__arena_source, "learner.py", "exec"), namespace)\n'+
'candidate = namespace.get("solve")\n'+
'if not callable(candidate):\n    raise ValueError("請保留 solve 函式名稱。")\n'+
'def same(a, b, tolerance=0):\n'+
'    if isinstance(b, bool): return type(a) is bool and a == b\n'+
'    if isinstance(b, (int,float)): return type(a) in (int,float) and math.isfinite(a) and abs(a-b) <= tolerance\n'+
'    if isinstance(b, list): return isinstance(a, (list,tuple)) and len(a)==len(b) and all(same(x,y,tolerance) for x,y in zip(a,b))\n'+
'    if isinstance(b, dict): return isinstance(a,dict) and a.keys()==b.keys() and all(same(a[k],b[k],tolerance) for k in b)\n'+
'    return a == b\n'+
'results=[]\n'+
'for case in json.loads(__arena_tests):\n'+
'    try:\n'+
'        actual=candidate(*copy.deepcopy(case["args"]))\n'+
'        json.dumps(actual,allow_nan=False)\n'+
'        results.append({"passed":case.get("preview",False) or same(actual,case["expected"],case.get("tolerance",0)),"actual":actual})\n'+
'    except Exception as error:\n'+
'        results.append({"passed":False,"error":type(error).__name__+": "+str(error)})\n'+
'class MeasuredList(list):\n'+
'    def __init__(self, values, meter):\n'+
'        super().__init__(values)\n        self.meter=meter\n'+
'    def __getitem__(self,key):\n'+
'        if isinstance(key,slice):\n'+
'            value=super().__getitem__(key)\n            self.meter[0]+=len(value)\n            return MeasuredList(value,self.meter)\n'+
'        self.meter[0]+=1\n        value=super().__getitem__(key)\n        return MeasuredList(value,self.meter) if isinstance(value,list) else value\n'+
'    def __iter__(self):\n'+
'        for i in range(len(self)): yield self[i]\n'+
'    def copy(self):\n        return self[:]\n'+
'    def index(self,value,*args):\n'+
'        start=args[0] if args else 0\n        stop=args[1] if len(args)>1 else len(self)\n'+
'        for i in range(start,min(stop,len(self))):\n            if self[i]==value:return i\n'+
'        raise ValueError(str(value)+" is not in list")\n'+
'performance=[]\n'+
'for case in json.loads(__arena_probes):\n'+
'    meter=[0]\n'+
'    args=[MeasuredList(x,meter) if isinstance(x,list) else x for x in copy.deepcopy(case["args"])]\n'+
'    try:\n'+
'        actual=candidate(*args)\n        reads=meter[0]\n'+
'        ok=same(actual,case["expected"],case.get("tolerance",0))\n'+
'        performance.append({"n":case["n"],"reads":reads,"limit":case["limit"],"passed":ok and reads<=case["limit"],"correct":ok,"label":case["label"],"actual":actual})\n'+
'    except Exception as error:\n'+
'        performance.append({"n":case["n"],"reads":meter[0],"limit":case["limit"],"passed":False,"correct":False,"label":case["label"],"error":str(error)})\n'+
'json.dumps({"results":results,"performance":performance},allow_nan=False)\n';}
function workerMain(){
  self.onmessage=async(event)=>{
    const {source,tests,performance:probes,runtime}=event.data;
    const urls=[];
    try{
      const files={};
      for(const [name,encoded] of Object.entries(runtime.files)){
        const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
        files[name]=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      }
      const moduleURL=name=>{const u=URL.createObjectURL(new Blob([files[name]],{type:'text/javascript'}));urls.push(u);return u;};
      const loader=await import(moduleURL('pyodide.mjs')), module=await import(moduleURL('pyodide.asm.mjs'));
      const virtual='https://embedded-python.invalid/';
      self.fetch=async(input)=>{
        const name=String(input instanceof Request?input.url:input).slice(virtual.length);
        if(!Object.prototype.hasOwnProperty.call(files,name))throw new Error('此練習使用隨教材附帶的 Python 標準函式庫。');
        return new Response(files[name].slice(0),{headers:{'content-type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
      };
      const py=await loader.loadPyodide({indexURL:virtual,createPyodideModule:module.default,lockFileContents:JSON.parse(new TextDecoder().decode(files['pyodide-lock.json'])),stdout:()=>{},stderr:()=>{}});
      self.postMessage({ready:true});
      py.globals.set('__arena_source',source);
      py.globals.set('__arena_tests',JSON.stringify(tests));
      py.globals.set('__arena_probes',JSON.stringify(probes||[]));
      const payload=await py.runPythonAsync(judgeScript());
      self.postMessage(JSON.parse(payload));
    }catch(error){self.postMessage({fatal:'Python 程式無法執行',guidance:String(error&&error.message||error)});}
    finally{for(const url of urls)URL.revokeObjectURL(url);}
  };
}
function workerSource(){return 'const judgeScript='+judgeScript.toString()+';('+workerMain.toString()+')();';}
function runtimeData(){const node=document.getElementById('arena-python-runtime');if(!node)throw new Error('請重新建置教材以載入 Python 執行環境。');return window.CoursePythonRuntime||JSON.parse(node.textContent);}
let runtimeLoading=null;
function loadRuntime(){
 const data=runtimeData();if(data.files)return Promise.resolve(data);
 if(runtimeLoading)return runtimeLoading;
 runtimeLoading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=data.src;
  script.onload=()=>resolve(runtimeData());
  script.onerror=()=>{runtimeLoading=null;script.remove();reject(new Error('請把 assets 資料夾與 index.html 放在一起，或開啟單檔離線教材。'));};
  document.head.append(script);
 });
 return runtimeLoading;
}
return {workerSource,runtimeData,loadRuntime,judgeScript,version:'314.0.8'};
});
