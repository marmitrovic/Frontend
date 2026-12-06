A variadic function accepts a variable number of arguments. C gives us `va_list`, `va_start`, `va_arg`, and `va_end`—but those macros are not a type-discovery system. The caller and the callee must agree on every type.

## Start with a fixed argument

The fixed parameter immediately before the ellipsis tells `va_start` where the optional arguments begin.

```c
#include <stdarg.h>
#include <stdio.h>

void print_ints(int count, ...) {
    va_list args;
    va_start(args, count);

    for (int i = 0; i < count; i++) {
        int value = va_arg(args, int);
        printf("%d", value);
        if (i + 1 < count) putchar(' ');
    }

    va_end(args);
    putchar('\n');
}

int main(void) {
    print_ints(3, 10, 20, 30);
}
```

## The format string is the contract

`printf` uses a format string to determine what to read. An incorrect specifier or type mismatch is undefined behavior, which is why variadic APIs need strict caller discipline.

```c
// Integer promotions matter:
va_arg(args, int);       // for int, short, char
va_arg(args, double);    // for float or double
```

For example, `float` is promoted to `double` in a variadic call. Integer types narrower than `int` are promoted to `int` (or `unsigned int`).

## What I learned

- `va_list` is a cursor over arguments already placed by the caller.
- The called function must know each argument's type; C does not infer it.
- Default argument promotions happen before values reach the variadic function.

## Gotchas

- Never reuse a `va_list` after `va_end`.
- Always pass the expected type to `va_arg`.
- Use format strings and compiler warnings to catch mismatches.
