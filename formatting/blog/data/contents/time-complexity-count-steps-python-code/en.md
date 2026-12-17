---
title: Time Complexity: Count Steps in Python Code
lead: Learn to count execution steps in Python for sequential loops, nested loops, and early-exit searches, plus official CPython costs for list, dict, and set.
heroAlt: Cream podium with a coral rim showing a coral stopwatch, a single tile row with a straight glass tube (sequential loops), a tile grid with a winding glass tube (nested loops), and stairs to a dome with an upward arrow.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

1. Back-to-back loops add up (`O(n) + O(n) = O(n)`), while a loop nested inside another loop multiplies (`O(n) * O(n) = O(n^2)`).
2. When a function iterates over two separate inputs of sizes `n` and `m`, keep both variables distinct, such as `O(n + m)` or `O(n * m)`.
3. Early-exit searches using `break` or `return` have a best case of `O(1)` at index zero, yet their worst case remains `O(n)`.
4. Watch for hidden one-line `O(n)` calls inside loops: `x in my_list`, `my_list.pop(0)`, `my_list.insert(0, x)`, and large list slices.
5. Verify your step analysis by scaling input sizes up and timing with `time.perf_counter()` or `timeit`.
:::

## 0. Ground rules for counting steps before you look at loops {#s1}

In E1 you met Big O as the shape of a growth curve. Here we learn to compute it from real code. Start with what counts as **one constant step** (`O(1)`):

- assigning a variable, such as `total = 0`
- simple arithmetic, such as `a + b`
- index access `items[i]`
- `len(items)`

A constant step does not care how large the list is. That is why a function's Big O is almost always decided by **the line that runs most often inside a loop**. Aim your counting there, and do not fixate on lines outside loops that run only once.

## 1. Sequential loops (add) vs nested loops (multiply) {#s2}

**Sequential loops.** Two separate loops, each walking `n` elements, run one after the other. Their steps add: `n + n = 2n`, which becomes `O(n)` once the constant is dropped.

```python
def count_and_sum(items):
    count = 0
    for item in items:      # n steps
        count += 1
    total = 0
    for item in items:      # another n steps
        total += item
    return count, total     # total 2n -> O(n)
```

**Nested loops.** The inner loop runs in full for every iteration of the outer loop. Steps multiply: `n * n = n^2`, so `O(n^2)`.

```python
def count_pairs(items):
    pairs = 0
    for a in items:         # n times
        for b in items:     # n times for each a
            pairs += 1
    return pairs            # n * n -> O(n^2)
```

**The triangle is still quadratic.** What if the inner loop starts at `i + 1`, like `for j in range(i + 1, n)`? The iteration count is `(n - 1) + (n - 2) + ... + 1`, which equals `n(n - 1)/2`. After dropping the `1/2` constant and the smaller term, it is still `O(n^2)`.

**Two different inputs.** If a function reads a user list of size `n` and a rule list of size `m`, do not merge them into one letter. Two sequential loops give `O(n + m)`, and two nested loops give `O(n * m)`.

When the data grows 10 times, sequential loops do roughly 10 times more work, while nested loops do roughly 100 times more.

## 2. Early-exit search: best case, average case, worst case {#s3}

```python
def find_index(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i        # stop as soon as it is found
    return -1
```

NIST DADS defines three kinds of case analysis (worst case modified 12 August 2014, best case 17 December 2004, average case 12 August 2019; checked 17 Dec 2026). For the function above:

| Case | Input condition | Steps | Big O |
| :--- | :--- | :--- | :--- |
| Best case | target is the first element | 1 | `O(1)` |
| Average case | target sits at a random position | about half the list | `O(n)` |
| Worst case | target is last or absent | all `n` elements | `O(n)` |

So an early `return` improves the best case but **does not change the worst case**. When you pick an algorithm for a real service, the worst case usually decides whether the system stays responsive.

## 3. Hidden one-line traps inside Python loops {#s4}

One line of Python can hide another loop. The four patterns below look like `O(n)` but are quietly `O(n^2)`, because a single step inside the loop is itself `O(n)`.

**1. `x in list` inside a loop.**

```python
seen_list = []
for x in data:
    if x in seen_list:      # O(n) inside a loop that runs n times
        continue
    seen_list.append(x)
```

Fix: make `seen_list` a `set`, so the check averages `O(1)`.

**2. `pop(0)` on a queue.**

```python
while queue:
    item = queue.pop(0)     # shifts every remaining element
```

Fix: use `collections.deque` and `popleft()`.

**3. Slicing inside a loop.**

```python
while items:
    first = items[0]
    items = items[1:]       # each slice copies n - 1 elements
```

Fix: iterate by index, or use a `deque`.

**4. Repeatedly concatenating lists.**

```python
out = []
for item in data:
    out = out + [item]      # builds a new list, O(len(out) + 1)
```

Fix: `out.append(item)`.

A compact cost table for built-in operations, from the official Python 3.15.3 page "Time complexity of operations on built-in types" (updated 16 Dec 2026, checked 17 Dec 2026):

| Operation | Type | Cost |
| :--- | :--- | :--- |
| `l.append(x)` | list | `O(1)` |
| `l.pop(k)`, `l.insert(k, x)` | list | `O(n - k)` |
| `l[i:j]` | list | `O(j - i)` |
| `l1 + l2` | list | `O(len(l1) + len(l2))` |
| `x in l` | list | `O(n)` |
| `l.sort()` | list | `O(n log n)` |
| `x in s`, `key in d`, `d.get(key)`, `d[key] = v`, `del d[key]` | set, dict | average `O(1)`, worst `O(n)` |

For queues, the Python 3.15.3 Tutorial section 5.1.2 (updated 16 Dec 2026, checked 17 Dec 2026) explains that inserting or removing at the front of a `list` is slow because every other element must shift, and it recommends `collections.deque` for fast operations at both ends.

## 4. Test your step count with `time.perf_counter()` {#s5}

The Python 3.15.3 documentation (checked 17 Dec 2026) describes `time.perf_counter()` as the highest-resolution clock for measuring short durations. It is monotonic, and only the difference between two calls is meaningful.

:::command title="Local laptop, Python 3, a .py file or notebook"
```python
from collections import deque
import time

def drain_list(n):
    items = list(range(n))
    while items:
        items.pop(0)

def drain_deque(n):
    items = deque(range(n))
    while items:
        items.popleft()

for n in (5_000, 10_000, 20_000):
    t0 = time.perf_counter()
    drain_list(n)
    t_list = time.perf_counter() - t0

    t0 = time.perf_counter()
    drain_deque(n)
    t_deque = time.perf_counter() - t0

    print(f"n={n}: list.pop(0)={t_list:.5f}s | deque.popleft()={t_deque:.5f}s")
```
:::

How to read the result: do not compare the seconds with anyone else's machine, compare the **ratio between rows**. Each time `n` doubles, `deque.popleft()` (total `O(n)`) should grow roughly 2 times, while `list.pop(0)` (total `O(n^2)`) should grow close to 4 times. For a cleaner measurement, repeat a few times with `timeit.repeat` and keep the smallest value.

## 5. Step-counting checklist before moving on to E3 {#s6}

:::success
If you can tick all five items, you are ready for E3.
:::

:::checklist
- I know sequential loops add and nested loops multiply.
- I keep `n` and `m` separate for two different inputs.
- I can name the best case and worst case of a search with an early `return`.
- I recognize the four traps: `x in list`, `pop(0)`, slicing in a loop, and `out = out + [x]`.
- I compared the time ratios of `list.pop(0)` and `deque.popleft()` at three sizes of `n`.
:::

## FAQ {#faq}

:::faq
? What is the difference between sequential loops and nested loops in time complexity?
Sequential loops run one after the other, so their costs add together: `O(n) + O(n)` simplifies to `O(n)`. Nested loops run the entire inner loop for every single step of the outer loop, so their costs multiply to `O(n^2)`. Scaling the input tenfold makes nested loops do roughly one hundred times more work.
? Why should functions with two different inputs keep `n` and `m` separate?
When a function processes a user list of size `n` and a rule list of size `m`, those two inputs rarely grow at the same rate. Keeping `O(n + m)` or `O(n * m)` preserves which input actually drives runtime. Collapsing both variables into one `n` can hide the real bottleneck in production.
? Does adding `break` or early `return` improve worst-case time complexity?
No. Under the official NIST DADS definition, worst case describes the input that forces the most steps. An early-exit search achieves a best case of `O(1)` when the target sits at index zero, yet when the target is absent the loop still inspects every element, keeping the worst-case time complexity at `O(n)`.
? Why does calling `list.pop(0)` inside a loop make Python code unexpectedly slow?
Official Python 3 documentation lists `list.pop(k)` at `O(n - k)` because every subsequent element must shift left by one slot. Repeating `pop(0)` inside a `while` loop turns a simple queue drain into `O(n^2)` work. For FIFO queues, the official Python tutorial recommends `collections.deque` so `popleft()` stays fast at both ends.
:::

## Sources {#s7}

- Python 3.15.3, [Time complexity of operations on built-in types](https://docs.python.org/3/builtins/time-complexity.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [Tutorial, section 5.1.2 Using Lists as Queues](https://docs.python.org/3/tutorial/datastructures.html), updated 16 Dec 2026, checked 17 Dec 2026.
- NIST DADS, [worst case](https://xlinux.nist.gov/dads/HTML/worstcase.html), [best case](https://xlinux.nist.gov/dads/HTML/bestcase.html), [average case](https://xlinux.nist.gov/dads/HTML/averagecase.html), checked 17 Dec 2026.
- Python 3.15.3, [time.perf_counter()](https://docs.python.org/3/library/time.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [timeit](https://docs.python.org/3/library/timeit.html), updated 16 Dec 2026, checked 17 Dec 2026.

## Related articles {#s8}

- Previous: **E1, Big O: Understanding How Code Work Grows**.
- Next: **E3, Space Complexity: Trading Memory for Time**.
- [System Design Basics for AI Beginners and Builders](slug:system-design-basics-for-ai-builders)
