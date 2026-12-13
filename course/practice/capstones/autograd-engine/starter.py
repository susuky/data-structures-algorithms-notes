"""Copy to learner.py. Implement the Tensor API using NumPy only."""
import numpy as np


def unbroadcast(gradient, shape):
    raise NotImplementedError("Reduce added and singleton axes back to shape")


class Tensor:
    def __init__(self, data, requires_grad=False):
        self.data = np.array(data, dtype=np.float64)
        self.requires_grad = requires_grad
        self.grad = np.zeros_like(self.data)

    def backward(self, gradient=None):
        raise NotImplementedError("Reverse topological order and accumulate every incoming edge")

    def zero_grad(self):
        self.grad.fill(0)

    def __add__(self, other):
        raise NotImplementedError("Addition and unbroadcast")
    __radd__ = __add__

    def __mul__(self, other):
        raise NotImplementedError("Product VJP")
    __rmul__ = __mul__

    def __neg__(self):
        raise NotImplementedError("Negation")

    def __sub__(self, other):
        return self + -other

    def __pow__(self, exponent):
        raise NotImplementedError("Scalar exponent VJP")

    def __truediv__(self, other):
        raise NotImplementedError("Division")

    def __matmul__(self, other):
        raise NotImplementedError("Vector, matrix and batched matmul")

    def sum(self, axis=None, keepdims=False):
        raise NotImplementedError("Reduction VJP")

    def mean(self, axis=None, keepdims=False):
        raise NotImplementedError("Mean uses the number of reduced elements")

    def reshape(self, *shape):
        raise NotImplementedError("Shape-only VJP")

    def transpose(self, axes=None):
        raise NotImplementedError("Inverse permutation")

    @property
    def T(self):
        return self.transpose()

    def exp(self):
        raise NotImplementedError("Exponential VJP")

    def log(self):
        raise NotImplementedError("Logarithm VJP")

    def tanh(self):
        raise NotImplementedError("Tanh VJP")

    def relu(self):
        raise NotImplementedError("ReLU with zero derivative at zero")

    def logsumexp(self, axis=-1, keepdims=False):
        raise NotImplementedError("Stable reduction using a constant maximum")


def cross_entropy(logits, targets):
    raise NotImplementedError("Stable mean negative log probability")


# train.py owns the dataset, training loop, and independent held-out metrics.
# Implement Tensor and cross_entropy above; the runner calls them directly.
