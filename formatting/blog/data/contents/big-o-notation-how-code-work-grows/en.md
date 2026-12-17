---
title: Big O: Understanding How Code Work Grows
lead: Learn Big O notation to read how Python code work grows as input scales, with O(1) to O(n^2) examples, timeit checks, and verified official references.
heroAlt: Cream ceramic diorama on a round podium with a coral rim: data blocks growing taller, a coral step gauge, and a coral glass tube climbing stairs to a glass dome holding a growth curve.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

1. Big O measures how fast a program's operation count grows as input size `n` increases, not how many wall-clock seconds it takes on one laptop.
2. Under the NIST DADS definition, `f(n) = O(g(n))` is an asymptotic upper bound that drops constant multipliers and smaller terms as `n` grows large.
3. Six growth classes appear most often in Python projects: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, and `O(2^n)`.
4. `x in my_list` is `O(n)`, while `x in my_set` averages `O(1)` in CPython per the official Python 3 documentation.
5. Use Big O to spot scaling traps early, then confirm the trend across increasing input sizes with Python's built-in `timeit` module.
:::

## 0. Why code that is fast on your laptop can slow down as data grows {#s1}

Picture a prototype that runs smoothly on 50 test records. Then you feed 50,000 log lines or RAG documents into the same function, and everything stalls. The code did not change. The data size did, and some parts of the code work much harder as data grows.

Measuring in seconds alone is misleading, because the result depends on the CPU, memory, system load, and Python version. Two algorithms can look equally fast on small data while one of them grows far more steeply. Big O answers a steadier question: **if the data becomes 10 times bigger, how many times more work is it?**

Big O does not replace real measurement. Use it to filter out dangerous patterns before you write the code, then measure to confirm.

## 1. What Big O notation is, and why constants are ignored {#s2}

The plain version: Big O describes the **shape of the curve** of how the number of steps grows with input size `n`.

The formal version, from the NIST Dictionary of Algorithms and Data Structures (entry modified 6 September 2019, checked 17 Dec 2026): `f(n) = O(g(n))` means there are positive constants `c` and `k` such that `0 <= f(n) <= c * g(n)` for all `n >= k`. In other words, `g(n)` is an **asymptotic upper bound**: for large enough `n`, `f(n)` never exceeds a multiple of `g(n)`.

Two simplification rules follow from that definition:

1. **Drop constant multipliers.** `3n` and `100n` are both `O(n)`.
2. **Drop smaller terms.** The NIST example: `n^2 + 3n + 4` is `O(n^2)`, because the `n^2` term dominates when `n` is large.

Two clarifications that often confuse beginners:

- **Big O is not Big Theta.** Big O is an upper bound. Big Theta (NIST DADS, entry modified 24 February 2016) is a tight bound from both above and below.
- **Big O is not automatically the worst case.** It is an upper bound on a function. You can apply it to the best, average, or worst case. In practice people most often apply it to the worst case so systems stay safe.

## 2. The six growth classes you will meet most often {#s3}

This table shows rough step counts for three input sizes. The numbers come from arithmetic, not from measurements on any particular machine.

| Class | Python example | n = 10 | n = 1,000 | n = 100,000 |
| :--- | :--- | :--- | :--- | :--- |
| `O(1)` | `items[0]`, `len(items)`, `l.append(x)` | 1 | 1 | 1 |
| `O(log n)` | binary search on sorted data | about 3 | about 10 | about 17 |
| `O(n)` | `x in my_list`, a single `for` loop | 10 | 1,000 | 100,000 |
| `O(n log n)` | `l.sort()` | about 33 | about 10,000 | about 1.7 million |
| `O(n^2)` | two nested loops over the same data | 100 | 1,000,000 | 10 billion |
| `O(2^n)` | trying every subset | 1,024 | about 10^301 | unimaginable |

The costs of `l[k]`, `len(l)`, `l.append(x)`, `x in l`, and `l.sort()` come from the official Python 3.15.3 page "Time complexity of operations on built-in types" (last updated 16 Dec 2026, checked 17 Dec 2026). Binary search and subsets are common textbook examples, not claims from that page.

How to read it: `O(1)` through `O(n log n)` generally stay safe as data grows. `O(n^2)` starts to hurt at tens of thousands of items. `O(2^n)` only makes sense for very small `n`.

## 3. Everyday Python examples: `O(1)` vs `O(n)` vs `O(n^2)` {#s4}

**Example 1: direct access, `O(1)`.** No matter how long the list is, these two lines do a fixed number of steps.

```python
first = items[0]
count = len(items)
```

**Example 2: searching for an item, `O(n)` vs average `O(1)`.** A `list` checks elements one by one from the start. A `set` uses a hash table, so on average it jumps straight to the right slot.

```python
found_in_list = target in items_list   # O(n)
found_in_set = target in items_set     # average O(1)
```

The Python documentation notes that a `set` lookup is `O(n)` in the worst case when every key collides. On ordinary data, what you see is the average `O(1)`.

**Example 3: detecting duplicates, `O(n^2)` vs `O(n)`.**

```python
def find_duplicates_nested(items):
    duplicates = set()
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                duplicates.add(items[i])
    return list(duplicates)

def find_duplicates_set(items):
    seen = set()
    duplicates = set()
    for item in items:
        if item in seen:
            duplicates.add(item)
        else:
            seen.add(item)
    return list(duplicates)
```

The first version compares almost every pair of items, so its steps grow like `n^2`. The second walks the data once and only asks the `set`, so it grows like `n`. The price is extra memory for `seen`, which E3 covers.

## 4. Watch the growth trend yourself with `timeit` {#s5}

The `timeit` module (Python 3.15.3 documentation, checked 17 Dec 2026) offers `timeit.repeat(stmt, setup, repeat=5, number=1000000)`. We take the smallest of a few repeats so brief system noise does not distort the reading.

:::command title="Local laptop, Python 3, a .py file or notebook"
```python
import timeit

for n in (500, 1000, 2000):
    sample = list(range(n)) + [n - 1]
    t_nested = min(timeit.repeat(lambda: find_duplicates_nested(sample), repeat=3, number=1))
    t_set = min(timeit.repeat(lambda: find_duplicates_set(sample), repeat=3, number=1))
    print(f"n={n}: nested={t_nested:.5f}s | set={t_set:.5f}s")
```
:::

The seconds on your machine will differ from anyone else's, and that is fine. What you look for is the **ratio**: when `n` doubles, the `O(n)` `set` version should grow roughly 2 times, while the `O(n^2)` `nested` version should grow roughly 4 times. If the data grows 10 times, compare roughly 10 times against 100 times.

Three steps for reading Big O on your own code or AI-generated code:

1. **Pick `n`.** What is growing: rows, documents, or users?
2. **Count loops and hidden operations.** Nested loops multiply. A line like `x in my_list` inside a loop hides another loop.
3. **Drop constants and smaller terms.** Keep the term that grows fastest.

## 5. Checklist before moving on to E2 {#s6}

:::success
If you can tick all five items, you are ready for E2.
:::

:::checklist
- I can explain why Big O describes step growth, not seconds.
- I can simplify `n^2 + 3n + 4` to `O(n^2)` and say why.
- I recognize the six classes: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, `O(2^n)`.
- I know the difference between `x in list` and `x in set`.
- I have run the `timeit` trend test and read the ratios.
:::

## FAQ {#faq}

:::faq
? Does Big O measure how many seconds Python code takes to run?
No. Big O does not measure wall-clock seconds because real execution time shifts with CPU speed, memory bandwidth, background processes, and Python versions. Instead, Big O describes how the number of work steps grows as input size increases. That lets you compare two algorithms fairly on paper before benchmarking them on target hardware.
? Why do we drop constants and lower-order terms in Big O notation?
Constants and lower-order terms are dropped because they stop shaping the growth curve once input size becomes large. Following the official NIST DADS example, `n^2 + 3n + 4` simplifies to `O(n^2)` because the squared term dominates total operations. Big O focuses on how work scales rather than exact step counts on tiny inputs.
? Does Big O always mean the worst-case runtime of an algorithm?
Not strictly. Mathematically, Big O denotes an asymptotic upper bound on a growth function rather than a synonym for worst case. You can apply Big O to bound best-case, average-case, or worst-case behavior separately. In day-to-day engineering, developers often pair Big O with worst-case inputs so services stay responsive even under unfriendly data.
? Why is `x in list` much slower than `x in set` on large datasets?
According to the official Python 3 built-in time complexity documentation, `x in list` scans items sequentially in `O(n)` time. By contrast, a Python `set` uses a hash table, making `x in set` an average `O(1)` lookup unless extreme hash collisions occur. Once your collection reaches tens of thousands of items, that scaling gap becomes immediately visible.
:::

## Sources {#s7}

- NIST DADS, [big-O notation](https://xlinux.nist.gov/dads/HTML/bigOnotation.html), modified 6 September 2019, checked 17 Dec 2026.
- NIST DADS, [Theta](https://xlinux.nist.gov/dads/HTML/theta.html), modified 24 February 2016, and [complexity](https://xlinux.nist.gov/dads/HTML/complexity.html) (modified 17 December 2004), checked 17 Dec 2026.
- Python 3.15.3, [Time complexity of operations on built-in types](https://docs.python.org/3/builtins/time-complexity.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [timeit](https://docs.python.org/3/library/timeit.html), updated 16 Dec 2026, checked 17 Dec 2026.
- MIT OpenCourseWare, [6.006 Introduction to Algorithms, Spring 2020](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/), checked 17 Dec 2026.

## Related articles {#s8}

- Next in Series E: **E2, Time Complexity: Count Steps in Python Code**.
- [System Design Basics for AI Beginners and Builders](slug:system-design-basics-for-ai-builders)
- Safe and Controlled Vibe Coding: Spec-Driven Workflows, Git Checkpoints, Automated Tests, and Secret Protection
