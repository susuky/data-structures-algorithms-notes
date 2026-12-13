"""Small, executable prerequisites for the first shared-DAG checkpoint.

Run each example after predicting its output. Change --x to check a new input.
The examples use NumPy and scalar arithmetic; no autodiff framework is involved.
"""

import argparse
from collections import defaultdict

import numpy as np


def shapes():
    a = np.array([[1, 2, 0], [0, 1, 3]], dtype=np.float64)
    bias = np.array([10, 20, 30], dtype=np.float64)
    print("a.shape =", a.shape, "bias.shape =", bias.shape)
    print("a + bias =\n", a + bias)
    print("a * a is elementwise; shape =", (a * a).shape)
    np.testing.assert_array_equal(a + bias, [[11, 22, 30], [10, 21, 33]])


def matrix():
    a = np.array([[1, 2, 0], [0, 1, 3]], dtype=np.float64)
    b = np.array([[2, 1], [1, 0], [0, 2]], dtype=np.float64)
    # Each output cell is one row-column dot product over the shared axis k.
    manual = np.array([
        [sum(a[i, k] * b[k, j] for k in range(a.shape[1]))
         for j in range(b.shape[1])]
        for i in range(a.shape[0])
    ])
    np.testing.assert_allclose(manual, a @ b)
    print("(2, 3) @ (3, 2) ->", manual.shape)
    print("row-column products =\n", manual)
    print("NumPy @ agrees with all four independently calculated cells.")


def central_difference(function, values, index, epsilon=1e-6):
    plus, minus = list(values), list(values)
    plus[index] += epsilon
    minus[index] -= epsilon
    return (function(*plus) - function(*minus)) / (2 * epsilon)


def chain(x):
    w, b = 2.0, 1.0
    y = w * x + b
    loss = y * y
    # dL/dy = 2y. Multiply by the local slope of y for each input.
    manual = [2 * y * w, 2 * y * x, 2 * y]
    function = lambda x, w, b: (w * x + b) ** 2
    measured = [central_difference(function, [x, w, b], i) for i in range(3)]
    np.testing.assert_allclose(manual, measured, rtol=1e-7, atol=1e-7)
    print("x, w, b =", x, w, b, "y =", y, "L =", loss)
    print("manual [dL/dx, dL/dw, dL/db] =", manual)
    print("central difference =", measured)


def graph(x):
    # A node appears once in the order. Its ordered input edges may repeat.
    parents = {"x": (), "q": ("x", "x"), "p": ("q", "x"), "z": ("q", "p")}
    stack, visited, order = [("z", False)], set(), []
    while stack:
        name, expanded = stack.pop()
        if name in visited:
            continue
        if expanded:
            visited.add(name)
            order.append(name)
        else:
            stack.append((name, True))
            stack.extend((parent, False) for parent in reversed(parents[name]))
    values = {"x": x, "q": x * x, "p": x * x * x, "z": x * x + x * x * x}
    local_slopes = {"z": (1, 1), "p": (x, values["q"]), "q": (x, x), "x": ()}
    gradients = defaultdict(float, z=1.0)
    for name in reversed(order):
        for parent, slope in zip(parents[name], local_slopes[name]):
            gradients[parent] += gradients[name] * slope
    measured = central_difference(lambda value: value ** 2 + value ** 3, [x], 0)
    np.testing.assert_allclose(gradients["x"], measured, rtol=1e-7, atol=1e-7)
    print("forward order =", " -> ".join(order))
    print("backward order =", " -> ".join(reversed(order)))
    print("q input edges =", parents["q"], "(both contribute)")
    print("z =", values["z"], "dq =", gradients["q"], "dx =", gradients["x"])
    print("central difference dx =", measured)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("section", nargs="?", choices=["all", "shapes", "matrix", "chain", "graph"], default="all")
    parser.add_argument("--x", type=float, default=3.0)
    args = parser.parse_args()
    examples = {"shapes": shapes, "matrix": matrix, "chain": lambda: chain(args.x), "graph": lambda: graph(args.x)}
    for name, example in examples.items():
        if args.section in ("all", name):
            print("\n[" + name + "]")
            example()


if __name__ == "__main__":
    main()
