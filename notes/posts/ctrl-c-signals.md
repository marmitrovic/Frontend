Ctrl+C feels like a direct command to stop a program, but the terminal emulation, kernel, and process model each contribute one part of the result.

## 1. The terminal reads a control character

When a pseudoterminal (PTY) slave is in canonical mode, the kernel's line discipline processes input. Many control characters have special behavior rather than becoming ordinary application data.

```sh
stty -a
# Look for the INTR setting (usually ^C)
stty -a | grep -o 'intr = [^;]*'
```

## 2. The line discipline converts it to a signal

The configured interrupt character—typically `^C`—causes the line discipline to signal the foreground process group associated with the controlling terminal. It does not target only the PID named by the shell.

## 3. SIGINT reaches the foreground group

Usually every process in that foreground process group receives `SIGINT`. A process can ignore or handle the signal; otherwise the default action terminates it.

```sh
#!/bin/sh
trap 'echo "received SIGINT"' INT

while :; do
    sleep 1
done
```

Job control, shell wrappers, and signal inheritance can change visible behavior. Inspect process groups when a long pipeline behaves unexpectedly.

```sh
ps -o pid,pgid,stat,comm
kill -INT -1234   # signal process group 1234
```

## What I learned

- Ctrl+C is interpreted at the terminal/PTY, not by the application directly.
- The foreground process group—not a single process—is the usual signal target.
- Programs may catch, block, or ignore `SIGINT`, so Ctrl+C is not a guaranteed termination mechanism.

## Gotchas

- A child inherits signal settings from its parent by default.
- A PTY and a plain pipe have different terminal semantics.
- Shell job control can affect which process group receives the signal.
