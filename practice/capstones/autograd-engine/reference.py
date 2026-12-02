"""A NumPy reverse-mode tensor engine. No framework autograd is used here."""
import numpy as np


def unbroadcast(gradient, shape):
    gradient = np.asarray(gradient, dtype=np.float64)
    while gradient.ndim > len(shape):
        gradient = gradient.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and gradient.shape[axis] != 1:
            gradient = gradient.sum(axis=axis, keepdims=True)
    return gradient.reshape(shape)


class Tensor:
    __array_priority__ = 100

    def __init__(self, data, requires_grad=False, _parents=(), _vjp=None):
        self.data = np.array(data, dtype=np.float64, copy=True)
        self.requires_grad = bool(requires_grad)
        self.grad = np.zeros_like(self.data)
        self.parents = tuple(_parents)
        self._vjp = _vjp

    @staticmethod
    def ensure(value):
        return value if isinstance(value, Tensor) else Tensor(value)

    @classmethod
    def operation(cls, data, parents, vjp):
        return cls(data, any(p.requires_grad for p in parents), parents, vjp)

    def backward(self, gradient=None):
        if gradient is None:
            if self.data.size != 1:
                raise ValueError("A non-scalar output needs an explicit VJP vector")
            gradient = np.ones_like(self.data)
        gradient = np.asarray(gradient, dtype=np.float64)
        if gradient.shape != self.data.shape:
            raise ValueError("VJP vector shape must match the output")
        order, visited, stack = [], set(), [(self, False)]
        while stack:
            node, expanded = stack.pop()
            if expanded:
                order.append(node)
            elif node not in visited:
                visited.add(node)
                stack.append((node, True))
                stack.extend((p, False) for p in node.parents if p.requires_grad)
        gradients = {self: gradient}
        for node in reversed(order):
            if node not in gradients or not node.requires_grad:
                continue
            incoming = gradients[node]
            if not node.parents:
                node.grad += incoming
            else:
                node.grad = incoming.copy()
                for parent, contribution in zip(node.parents, node._vjp(incoming)):
                    if parent.requires_grad:
                        gradients[parent] = gradients.get(parent, 0) + contribution

    def zero_grad(self):
        self.grad.fill(0)

    def __add__(self, other):
        other = self.ensure(other)
        return self.operation(self.data + other.data, (self, other),
                              lambda g: (unbroadcast(g, self.data.shape), unbroadcast(g, other.data.shape)))

    __radd__ = __add__

    def __neg__(self):
        return self.operation(-self.data, (self,), lambda g: (-g,))

    def __sub__(self, other):
        return self + -self.ensure(other)

    def __rsub__(self, other):
        return self.ensure(other) + -self

    def __mul__(self, other):
        other = self.ensure(other)
        return self.operation(self.data * other.data, (self, other),
                              lambda g: (unbroadcast(g * other.data, self.data.shape),
                                         unbroadcast(g * self.data, other.data.shape)))

    __rmul__ = __mul__

    def __pow__(self, exponent):
        if exponent == 0:
            return self.operation(np.ones_like(self.data), (self,), lambda g: (np.zeros_like(self.data),))
        return self.operation(self.data ** exponent, (self,),
                              lambda g: (g * exponent * self.data ** (exponent - 1),))

    def __truediv__(self, other):
        return self * self.ensure(other) ** -1

    def __rtruediv__(self, other):
        return self.ensure(other) * self ** -1

    def __matmul__(self, other):
        other = self.ensure(other)
        a, b = self.data, other.data
        av, bv = a.ndim == 1, b.ndim == 1
        aa, bb = a[None, :] if av else a, b[:, None] if bv else b

        def vjp(g):
            if av and bv:
                g = np.asarray(g).reshape(1, 1)
            elif av:
                g = np.expand_dims(g, -2)
            elif bv:
                g = np.expand_dims(g, -1)
            ga = unbroadcast(g @ np.swapaxes(bb, -1, -2), aa.shape).reshape(a.shape)
            gb = unbroadcast(np.swapaxes(aa, -1, -2) @ g, bb.shape).reshape(b.shape)
            return ga, gb
        return self.operation(a @ b, (self, other), vjp)

    def sum(self, axis=None, keepdims=False):
        axes = tuple(range(self.data.ndim)) if axis is None else ((axis,) if isinstance(axis, int) else tuple(axis))
        axes = tuple(a % self.data.ndim for a in axes) if self.data.ndim else ()

        def vjp(g):
            if not keepdims:
                for a in sorted(axes):
                    g = np.expand_dims(g, a)
            return (np.broadcast_to(g, self.data.shape).copy(),)
        return self.operation(self.data.sum(axis=axis, keepdims=keepdims), (self,), vjp)

    def mean(self, axis=None, keepdims=False):
        if axis is None:
            count = self.data.size
        else:
            axes = (axis,) if isinstance(axis, int) else axis
            count = int(np.prod([self.data.shape[a] for a in axes]))
        return self.sum(axis, keepdims) / count

    def reshape(self, *shape):
        if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
            shape = shape[0]
        return self.operation(self.data.reshape(shape), (self,), lambda g: (g.reshape(self.data.shape),))

    def transpose(self, axes=None):
        axes = tuple(reversed(range(self.data.ndim))) if axes is None else tuple(axes)
        # NumPy validates the permutation; normalize negative axes before inverting it.
        output = self.data.transpose(axes)
        axes = tuple(axis % self.data.ndim for axis in axes)
        inverse = tuple(np.argsort(axes))
        return self.operation(output, (self,), lambda g: (g.transpose(inverse),))

    @property
    def T(self):
        return self.transpose()

    def exp(self):
        out = np.exp(self.data)
        return self.operation(out, (self,), lambda g: (g * out,))

    def log(self):
        return self.operation(np.log(self.data), (self,), lambda g: (g / self.data,))

    def tanh(self):
        out = np.tanh(self.data)
        return self.operation(out, (self,), lambda g: (g * (1 - out * out),))

    def relu(self):
        return self.operation(np.maximum(self.data, 0), (self,), lambda g: (g * (self.data > 0),))

    def logsumexp(self, axis=-1, keepdims=False):
        maximum = self.data.max(axis=axis, keepdims=True)
        total = (self - maximum).exp().sum(axis=axis, keepdims=True).log() + maximum
        if keepdims:
            return total
        return total.reshape(np.squeeze(total.data, axis=axis).shape)


def cross_entropy(logits, targets):
    targets = np.asarray(targets, dtype=np.int64)
    if logits.data.ndim != 2 or targets.shape != (logits.data.shape[0],):
        raise ValueError("Expected logits [batch,classes] and targets [batch]")
    one_hot = np.eye(logits.data.shape[1])[targets]
    return (logits.logsumexp(axis=1) - (logits * one_hot).sum(axis=1)).mean()


def train_mlp(seed=17, steps=180):
    """Convenience demo; train.py owns and measures the graded learning task."""
    import sys
    from train import train_mlp as run
    return run(sys.modules[__name__], seed, steps)
