---
title: Space Complexity: Trading Memory for Time
lead: Understand space complexity in Python: separate input from auxiliary memory, measure peak RAM with tracemalloc, and cap lru_cache memory usage safely.
heroAlt: Cream ceramic balance scale on a coral-rimmed podium: an hourglass (time) on one side, stacked RAM memory modules on the other, with a coral glass tube carrying one bead and a dome holding a memory chip.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

1. Space complexity tracks how memory usage grows with input size. Separate input memory from the auxiliary space your code allocates.
2. Storing lookup tables in a `dict` or `set` often cuts runtime from `O(n^2)` to `O(n)` at the cost of `O(n)` extra memory.
3. Streaming values with a generator expression keeps auxiliary space at `O(1)`, avoiding the `O(n)` RAM spike of building a full intermediate `list`.
4. Measure peak allocations with `tracemalloc.get_traced_memory()`. `sys.getsizeof()` alone reports only the shallow size of a container.
5. Cap memoized functions with `@functools.lru_cache(maxsize=...)`. Unbounded `@functools.cache` never evicts old entries and can exhaust server RAM.
:::

## 0. Why memory decides the fate of apps on a small VPS {#s1}

A common scenario for AI builders: your script processes documents and feels fast on small data. On a VPS with 2 to 4 GB of RAM, you run it on the full data. The script builds a copy of a huge list, or a cache that never gets cleaned, and the system kills the process for running out of memory (OOM). Runtime was never the problem. Memory ran out.

Space complexity asks the same kind of question as time complexity, but for RAM: **if the data becomes 10 times bigger, how many times bigger is the memory?**

One distinction helps:

- **Input memory**: the space for the original data handed to the function.
- **Auxiliary space**: the extra space your code allocates while running, such as a `set`, a list copy, or the function call stack.

Code that works directly on its input with small auxiliary memory is called **in-place** (NIST DADS, in-place sort entry, modified 15 March 2004, checked 17 Dec 2026). NIST also notes that complexity covers memory resources, not only time (NIST DADS, complexity entry, modified 17 December 2004, checked 17 Dec 2026).

## 1. Sources of memory use that are easy to miss when reading code {#s2}

The three sources people overlook most:

1. **New data structures**: a `list`, `dict`, or `set` you fill inside the function.
2. **Hidden copies**: `items[:]`, `list(range(n))`, or a slice that builds a new list.
3. **Call stack depth**: a recursive function that calls itself `n` levels deep uses space proportional to `n`.

| Auxiliary memory | Python example |
| :--- | :--- |
| `O(1)` | a few counter variables, `sum(x for x in items)` |
| `O(n)` | `copy = items[:]`, `seen = set(items)`, `[x * x for x in items]` |
| `O(n^2)` | `grid = [[0] * n for _ in range(n)]` |

The clearest comparison is two ways to sum squares: `sum([x * x for x in range(n)])` builds a full `list` first (`O(n)`), while `sum(x * x for x in range(n))` yields one value per turn (`O(1)` auxiliary memory). The official Python 3.15.3 glossary (updated 16 Dec 2026, checked 17 Dec 2026) explains that a generator suspends its state at each `yield` and produces items one at a time, without loading the whole collection at once.

## 2. The time-space tradeoff: when it is worth trading RAM for speed {#s3}

Case study: checking whether a list contains duplicates.

```python
def has_duplicate_nested(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def has_duplicate_set(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False
```

| Approach | Time | Auxiliary memory |
| :--- | :--- | :--- |
| Two nested loops | `O(n^2)` | `O(1)` |
| `set` | average `O(n)` | `O(n)` |

The `set` version trades memory for speed. The trade is **reasonable** when data is searched repeatedly and RAM is still comfortable. It is **dangerous** when very large data streams through a small VPS, because `seen` can grow as large as the data itself. In that case, consider processing in chunks, or accept the longer runtime.

## 3. Measure real peak RAM with `tracemalloc`, not only `sys.getsizeof()` {#s4}

The official Python 3.15.3 documentation for `sys.getsizeof` (checked 17 Dec 2026) states that it counts only the memory directly attributed to the object, not the objects it refers to. A `list` holding thousands of long strings will look small. To see the real spike during execution, use `tracemalloc` (updated 16 Dec 2026, checked 17 Dec 2026): `get_traced_memory()` returns `(current, peak)` in bytes, and `reset_peak()` resets the peak before the next measurement.

:::command title="Local laptop, Python 3, a .py file or notebook"
```python
import tracemalloc

tracemalloc.start()

total_list = sum([x * x for x in range(100_000)])
cur_list, peak_list = tracemalloc.get_traced_memory()
tracemalloc.reset_peak()

total_gen = sum(x * x for x in range(100_000))
cur_gen, peak_gen = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(f"List comprehension: total={total_list}, peak={peak_list} bytes")
print(f"Generator expr    : total={total_gen}, peak={peak_gen} bytes")
```
:::

How to check: both `total` values must match, since the result is identical. What differs is `peak`. The `list` version's peak should be far larger than the generator's, and the gap should grow if you replace `100_000` with a bigger number. The exact byte counts depend on your Python version and machine, so do not copy numbers from someone else.

## 4. Using caches safely in Python: `lru_cache(maxsize=...)` vs `cache` {#s5}

Caching is the most common time-space tradeoff: store a function's results so later calls with the same arguments skip the recomputation. The `functools` documentation (Python 3.15.3, updated 16 Dec 2026, checked 17 Dec 2026) distinguishes two decorators:

| Decorator | Limit | Behavior |
| :--- | :--- | :--- |
| `@functools.lru_cache(maxsize=128)` | keeps up to `maxsize` most recent calls | evicts the least recently used entry |
| `@functools.cache` | unbounded, equivalent to `lru_cache(maxsize=None)` | never evicts old entries |

Function arguments must be *hashable*. `@functools.cache` only fits when the input space is small and bounded. If your function is called with ever-changing user IDs or prompt texts, the cache dictionary grows without limit until RAM is full.

:::command title="Local laptop, Python 3, a .py file or notebook"
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def normalize_tag(raw_tag):
    return raw_tag.strip().lower()

print(normalize_tag("  Python "))
print(normalize_tag.cache_info())
```
:::

On the first call with an empty cache, the output is `python` followed by `CacheInfo(hits=0, misses=1, maxsize=128, currsize=1)`. Use `cache_info()` to monitor the cache and `cache_clear()` to empty it. For caching practice in AI apps, see the Series B article on caching and rate limiting.

A quick rule of thumb:

1. Data is read once from start to end: **generator**, `O(1)` auxiliary memory.
2. Data is looked up repeatedly: **`set` or `dict`**, `O(n)` auxiliary memory.
3. An expensive result is recomputed with the same arguments: **`lru_cache(maxsize=...)`** with a clear limit.

## 5. Memory management checklist before moving on to E4 {#s6}

:::success
If you can tick all five items, you are ready for E4.
:::

:::checklist
- I can tell input memory apart from auxiliary space.
- I know `set` or `dict` trades `O(n)` memory for faster time.
- I use a generator when the data only needs one pass.
- I measure peak RAM with `tracemalloc`, not only `sys.getsizeof()`.
- I set `maxsize` on cached functions whose inputs keep changing.
:::

## FAQ {#faq}

:::faq
? What is the difference between space complexity and auxiliary space?
Space complexity counts all memory an algorithm uses, including both the original input and any temporary storage created during execution. Auxiliary space counts only the extra working memory allocated by your code, such as hash tables, list copies, or call stacks. Separating them reveals whether a routine truly stays lightweight or copies data silently.
? Why does `sys.getsizeof()` often underreport the real memory of a Python `list` or `dict`?
Official Python 3 documentation states that `sys.getsizeof()` accounts only for memory directly attributed to the container object itself, excluding the objects it references. A list holding thousands of long strings therefore looks misleadingly small under `getsizeof()`. To measure actual memory spikes across all allocations during execution, use Python's built-in `tracemalloc` module instead.
? When should you choose a Python generator instead of building a `list`?
Choose a generator whenever you only need a single forward pass over data, such as summing values, filtering log lines, or streaming text chunks. Per the official Python 3 glossary, generators yield items lazily one at a time, keeping auxiliary memory at `O(1)`. Build a `list` only when you need random indexing or repeated passes.
? What is the risk of using unbounded `@functools.cache` on a small VPS?
Official Python 3 documentation notes that `@functools.cache` is equivalent to `lru_cache(maxsize=None)` and never evicts older entries. If your app calls the function with ever-changing inputs like user IDs or unique prompt texts, the internal cache dictionary grows without limit until RAM runs out. Prefer `@functools.lru_cache(maxsize=...)` with an explicit upper bound.
:::

## Sources {#s7}

- Python 3.15.3, [tracemalloc](https://docs.python.org/3/library/tracemalloc.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [functools.lru_cache and functools.cache](https://docs.python.org/3/library/functools.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [sys.getsizeof](https://docs.python.org/3/library/sys.html), updated 16 Dec 2026, checked 17 Dec 2026.
- Python 3.15.3, [Glossary: generator iterator, generator expression](https://docs.python.org/3/glossary.html), updated 16 Dec 2026, checked 17 Dec 2026.
- NIST DADS, [complexity](https://xlinux.nist.gov/dads/HTML/complexity.html) (modified 17 December 2004) and [in-place sort](https://xlinux.nist.gov/dads/HTML/inplacesort.html) (modified 15 March 2004), checked 17 Dec 2026.

## Related articles {#s8}

- Previous: **E2, Time Complexity: Count Steps in Python Code**.
- Next: **E4, List, Dict, Set, Stack, Queue: Choose Wisely**.
- [Caching and Rate Limiting for AI Apps and Agents](slug:caching-and-rate-limiting-for-ai-apps)
