"""Integer arithmetic, number theory and combinations."""
import itertools
import math


# Curriculum expansion examples: identical to the displayed lesson code.
from cmath import exp, pi

def fft(values, inverse=False):
    n = len(values)
    if n == 1:
        return values[:]
    even, odd = fft(values[::2], inverse), fft(values[1::2], inverse)
    sign = 1 if inverse else -1
    root, factor = exp(sign * 2j * pi / n), 1
    result = [0j] * n
    for k in range(n // 2):
        part = factor * odd[k]
        result[k] = even[k] + part
        result[k+n//2] = even[k] - part
        factor *= root
    return result

def convolution(a, b):
    if not a or not b:
        return []
    size = 1
    while size < len(a)+len(b)-1:
        size *= 2
    fa = fft(list(a)+[0]*(size-len(a)))
    fb = fft(list(b)+[0]*(size-len(b)))
    values = fft([x*y for x,y in zip(fa,fb)], True)
    return [round(v.real/size) for v in values[:len(a)+len(b)-1]]


def run_curriculum_examples():
    assert convolution([1,2], [3,4]) == [3,10,8]


def factorial_zeroes(n):
    if n < 0:
        raise ValueError('n must be nonnegative')
    total = 0
    while n:
        n //= 5
        total += n
    return total


def gcd(a, b):
    a, b = abs(a), abs(b)
    while b:
        a, b = b, a % b
    return a


def primes_up_to(n):
    if n < 2:
        return []
    prime = [True] * (n + 1)
    prime[0] = prime[1] = False
    p = 2
    while p * p <= n:
        if prime[p]:
            for multiple in range(p * p, n + 1, p):
                prime[multiple] = False
        p += 1
    return [value for value in range(2, n + 1) if prime[value]]


def choose(n, k):
    if n < 0 or k < 0 or k > n:
        return 0
    k = min(k, n - k)
    if k == 0:
        return 1
    row = [1] + [0] * k
    for i in range(1, n + 1):
        for j in range(min(i, k), 0, -1):
            row[j] += row[j - 1]
    return row[k]


if __name__ == '__main__':
    for n in range(301):
        value = str(math.factorial(n))
        assert factorial_zeroes(n) == len(value) - len(value.rstrip('0'))
        expected = [p for p in range(2, n + 1) if all(p % d for d in range(2, math.isqrt(p) + 1))]
        assert primes_up_to(n) == expected
    for a, b in itertools.product(range(-50, 51), repeat=2):
        assert gcd(a, b) == math.gcd(a, b)
    for n in range(40):
        for k in range(n + 1):
            assert choose(n, k) == math.comb(n, k)
    assert choose(3, 4) == choose(3, -1) == 0
    print('chapter 15: factorial, gcd, sieve and Pascal cases passed')


if __name__ == '__main__':
    run_curriculum_examples()
