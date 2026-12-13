"""Train learner Tensor operations on runner-owned nonlinear data and held-out labels."""
import argparse,importlib,json
from pathlib import Path
from datetime import datetime,timezone
import numpy as np


def problem(seed):
    rng=np.random.default_rng(seed)
    x=rng.normal(size=(128,2));y=(x[:,0]*x[:,1]>0).astype(np.int64)
    valid=rng.normal(size=(256,2));valid_y=(valid[:,0]*valid[:,1]>0).astype(np.int64)
    weights=[rng.normal(size=(2,16))*.6,np.zeros(16),rng.normal(size=(16,2))*.25,np.zeros(2)]
    return x,y,valid,valid_y,weights


def measured_metrics(logits,labels):
    values=np.asarray(logits,dtype=np.float64)
    if values.shape!=(len(labels),2) or not np.isfinite(values).all():
        raise ValueError('Expected finite logits [held-out examples,2]')
    shifted=values-values.max(axis=1,keepdims=True)
    losses=np.log(np.exp(shifted).sum(axis=1))-shifted[np.arange(len(labels)),labels]
    return {'loss':float(losses.mean()),'accuracy':float((values.argmax(1)==labels).mean())}


def train_mlp(ops,seed=17,steps=180):
    x,y,valid,valid_y,weights=problem(seed)
    params=[ops.Tensor(value,True) for value in weights]
    history=[]
    for step in range(steps+1):
        logits=(ops.Tensor(x)@params[0]+params[1]).tanh()@params[2]+params[3]
        objective=ops.cross_entropy(logits,y)
        measured_train=measured_metrics(logits.data,y)
        np.testing.assert_allclose(float(objective.data),measured_train['loss'],rtol=1e-10,atol=1e-10,
                                   err_msg='Training objective must use the fixed nonlinear task labels')
        if step%20==0 or step==steps:
            predicted=(ops.Tensor(valid)@params[0]+params[1]).tanh()@params[2]+params[3]
            measured_valid=measured_metrics(predicted.data,valid_y)
            history.append({'step':step,'train_loss':measured_train['loss'],
                            'validation_loss':measured_valid['loss'],'validation_accuracy':measured_valid['accuracy']})
        if step==steps:break
        for parameter in params:parameter.zero_grad()
        objective.backward()
        for parameter in params:parameter.data-=.2*parameter.grad
    return history


def evaluate_training(module='starter',seed=17,steps=180):
    history=[]
    try:
        if steps<1:raise ValueError('steps must be positive')
        history=train_mlp(importlib.import_module(module),seed,steps)
        checks=[{'name':'runner-owned nonlinear task and independent loss oracle','passed':True},
                {'name':'held-out loss decreased','passed':history[-1]['validation_loss']<history[0]['validation_loss']},
                {'name':'held-out accuracy >= 0.80','passed':history[-1]['validation_accuracy']>=.80}]
    except Exception as exception:
        checks=[{'name':'runner-owned nonlinear task and independent loss oracle','passed':False,
                 'detail':type(exception).__name__+': '+str(exception)}]
    return {'format':'course-capstone-result','version':1,'course':'dsa','project':'autograd-engine','stage':'training',
            'implementation':module,'seed':seed,'generatedAt':datetime.now(timezone.utc).isoformat(),
            'checks':checks,'passed':all(check['passed'] for check in checks),
            'metrics':{'task':'x0*x1>0','history':history,'steps':steps,'train_examples':128,'heldout_examples':256}}


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--module',default='starter');p.add_argument('--seed',type=int,default=17);p.add_argument('--steps',type=int,default=180);p.add_argument('--report');a=p.parse_args()
    report=evaluate_training(a.module,a.seed,a.steps)
    s=json.dumps(report,ensure_ascii=False,indent=2);print(s)
    if a.report:Path(a.report).write_text(s+'\n',encoding='utf-8')
    raise SystemExit(0 if report['passed'] else 1)
