import numpy as np


def close(actual, expected, atol=2e-6, rtol=2e-5):
    np.testing.assert_allclose(actual, expected, atol=atol, rtol=rtol)


def finite_difference(fn, values, epsilon=1e-6):
    result = []
    for a in values:
        gradient = np.zeros_like(a)
        for index in np.ndindex(a.shape):
            old = a[index]
            a[index] = old + epsilon
            plus = fn(*values)
            a[index] = old - epsilon
            minus = fn(*values)
            a[index] = old
            gradient[index] = (plus - minus) / (2 * epsilon)
        result.append(gradient)
    return result


def dag(ops, seed):
    x = ops.Tensor(3., True)
    q = x * x
    z = q + q * x
    z.backward()
    close(z.data, 36.)
    close(x.grad, 33.)
    z.backward()
    close(x.grad, 66.)
    x.zero_grad()
    (x * 2).backward()
    close(x.grad, 2.)
    # Repeated edges cannot be collapsed merely because they share a parent.
    x = ops.Tensor(2., True)
    (x * x + x).backward()
    close(x.grad, 5.)


def broadcasting(ops, seed):
    rng = np.random.default_rng(seed)
    values = [rng.normal(size=(2, 1, 3)), rng.normal(size=(1, 4, 1))]
    expected = finite_difference(lambda a,b: np.tanh(a*b+a).sum(), values)
    a,b = [ops.Tensor(x, True) for x in values]
    (a*b+a).tanh().sum().backward()
    close(a.grad, expected[0]); close(b.grad, expected[1])
    close(ops.unbroadcast(np.ones((2,4,3)), (1,4,1)), np.full((1,4,1),6.))
    close(ops.unbroadcast(np.ones((2,4,3)), ()), 24.)


def matmul(ops, seed):
    rng = np.random.default_rng(seed + 1)
    for ashape,bshape in [((3,),(3,)),((2,3),(3,)),((3,),(2,3,4)),
                           ((2,1,2,3),(1,4,3,2)),((2,3),(3,4))]:
        values = [rng.normal(size=ashape),rng.normal(size=bshape)]
        target = rng.normal(size=np.matmul(*values).shape)
        expected = finite_difference(lambda a,b: (np.matmul(a,b)*target).sum(), values)
        a,b=[ops.Tensor(v,True) for v in values]
        (a@b).backward(target)
        close(a.grad,expected[0]);close(b.grad,expected[1])


def reductions(ops, seed):
    rng=np.random.default_rng(seed+2)
    value=rng.uniform(.2,2,size=(2,3,4))
    fn=lambda x: np.log(np.exp(x.transpose(2,0,1).reshape(4,6)).mean(0)).sum()
    expected=finite_difference(fn,[value])[0]
    x=ops.Tensor(value,True)
    x.transpose((2,0,1)).reshape(4,6).exp().mean(0).log().sum().backward()
    close(x.grad,expected)
    x=ops.Tensor(value,True)
    x.transpose((-1,0,1)).reshape(4,6).exp().mean(0).log().sum().backward()
    close(x.grad,expected)
    x=ops.Tensor(value,True)
    x.mean(axis=(0,2)).sum().backward()
    close(x.grad,np.full_like(value,1/8))


def backward_contract(ops, seed):
    x=ops.Tensor(2.,True);result=x
    for _ in range(1500):result=result+1
    result.backward();close(x.grad,1.)
    constant=ops.Tensor(2.);leaf=ops.Tensor(3.,True)
    (constant*leaf).backward();close(constant.grad,0.);close(leaf.grad,2.)
    value=ops.Tensor(np.arange(6.).reshape(2,3),True);output=value*2
    for incoming in [None,np.ones((2,1)),np.ones((3,2))]:
        try:output.backward(incoming)
        except ValueError:pass
        else:raise AssertionError('Non-scalar backward must reject missing or mismatched VJP vectors')
    close(value.grad,np.zeros((2,3)))
    incoming=np.arange(6.).reshape(2,3)/3
    output.backward(incoming);close(value.grad,2*incoming)


def stable_loss(ops, seed):
    values=np.array([[1000.,1001.,999.],[-1000.,-999.,-1001.]])
    y=np.array([1,0])
    shifted=values-values.max(axis=1,keepdims=True)
    probabilities=np.exp(shifted); probabilities/=probabilities.sum(1,keepdims=True)
    expected=probabilities.copy();expected[np.arange(2),y]-=1;expected/=2
    x=ops.Tensor(values,True);loss=ops.cross_entropy(x,y);loss.backward()
    assert np.isfinite(loss.data),"Log-sum-exp overflowed"
    close(x.grad,expected)
    close(loss.data,-np.log(probabilities[np.arange(2),y]).mean())


def unary_and_division(ops, seed):
    rng=np.random.default_rng(seed+4)
    values=[rng.uniform(.2,2,size=(3,4))*rng.choice([-1,1],size=(3,4)),rng.uniform(1,2,size=(4,))]
    expected=finite_difference(lambda a,b: ((a**3)/(b+4)+np.maximum(a,0)).sum(),values)
    a,b=[ops.Tensor(v,True) for v in values]
    ((a**3)/(b+4)+a.relu()).sum(axis=-1,keepdims=True).sum().backward()
    close(a.grad,expected[0]);close(b.grad,expected[1])
    zero=ops.Tensor(np.zeros(3),True);(zero**0).sum().backward();close(zero.grad,np.zeros(3))


def torch_parity(ops, seed):
    import torch
    torch.set_num_threads(1)
    rng=np.random.default_rng(seed+3)
    vals=[rng.normal(size=(5,3)),rng.normal(size=(3,4)),rng.normal(size=(4,)),rng.normal(size=(4,2))]
    mine=[ops.Tensor(v,True) for v in vals]
    theirs=[torch.tensor(v,dtype=torch.float64,requires_grad=True) for v in vals]
    a,b,c,d=mine; loss=ops.cross_entropy((a@b+c).tanh()@d,np.array([0,1,1,0,1]));loss.backward()
    a,b,c,d=theirs; expected=torch.nn.functional.cross_entropy(torch.tanh(a@b+c)@d,torch.tensor([0,1,1,0,1]));expected.backward()
    close(loss.data,expected.item(),atol=1e-10)
    for own,framework in zip(mine,theirs):close(own.grad,framework.grad.numpy(),atol=1e-10)


CHECKS=[('shared-DAG and accumulation',dag),('broadcast finite differences',broadcasting),
        ('vector/matrix/batch matmul VJP',matmul),('reshape and reduction finite differences',reductions),
        ('large-logit stable loss',stable_loss),('power/division/ReLU finite differences',unary_and_division),
        ('PyTorch end-to-end gradient parity',torch_parity),('deep graph, constants and VJP contract',backward_contract)]
