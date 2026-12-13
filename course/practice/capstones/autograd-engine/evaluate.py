import argparse,importlib,json
from datetime import datetime,timezone
from pathlib import Path
from checks import CHECKS


def evaluate(module='starter',seed=17):
    ops=importlib.import_module(module);results=[]
    for name,check in CHECKS:
        try:
            check(ops,seed)
            results.append({'name':name,'passed':True})
        except Exception as e:
            results.append({'name':name,'passed':False,'detail':type(e).__name__+': '+str(e)})
    return {'format':'course-capstone-result','version':1,'course':'dsa','project':'autograd-engine',
            'stage':'gradients','implementation':module,'seed':seed,'generatedAt':datetime.now(timezone.utc).isoformat(),
            'checks':results,'passed':all(r['passed'] for r in results)}


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--module',default='starter');p.add_argument('--seed',type=int,default=17);p.add_argument('--report');a=p.parse_args()
    report=evaluate(a.module,a.seed);s=json.dumps(report,ensure_ascii=False,indent=2);print(s)
    if a.report:Path(a.report).write_text(s+'\n',encoding='utf-8')
    raise SystemExit(0 if report['passed'] else 1)
