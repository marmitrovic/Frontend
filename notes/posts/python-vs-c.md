Python and C are most useful when selected by the work a program actually needs to perform. The choice is less about which language is “better” and more about the interface to the system.

## Python optimizes developer time

Python is excellent for parsing data, automating tools, testing ideas, and coordinating work done by mature native libraries. Rich standard libraries and fast feedback loops make it a strong default.

```python
from pathlib import Path

text = Path("/proc/meminfo").read_text()
mem = next(line for line in text.splitlines() if line.startswith("MemAvailable:"))
print(mem)
```

## C optimizes explicit control

C is useful when every byte, allocation, execution unit, or system call matters. Embedded software, kernels, parsers with strict latency needs, and small native libraries are natural fits.

```c
#include <stdlib.h>

int *values = malloc(1024 * sizeof *values);
if (values == NULL) {
    return 1;
}

/* Initialize and use the allocation explicitly. */
free(values);
```

## A useful rule of thumb

Prototype in Python. Measure the slow or fragile part. If profiling shows that one bounded workload is the bottleneck, replace that narrow piece in C or use an existing optimized native library.

## What I learned

- Python is often the fastest path to a correct, readable tool.
- C is valuable when deterministic memory and CPU behavior matter.
- Measure before rewriting; boundaries and interfaces create their own costs.

## Gotchas

- Python wrappers can hide native memory or thread behavior.
- C's speed also has a maintenance and correctness cost.
- A hybrid design can keep Python as the interface and C as the implementation.
