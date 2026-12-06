let notes = [];
/* Legacy inline article data retained only while migrating to Markdown:
const notes = [
    {
        id: "c-va-list",
        topic: "C",
        date: "2026-12-05",
        dateLabel: "Dec 5, 2026",
        minutes: 6,
        title: "Understanding va_list and Variadic Arguments Without Guessing Types",
        summary: "A practical look at how C passes variadic arguments and why the format string—not the compiler—defines each argument's type.",
        content: `
            <p>A variadic function accepts a variable number of arguments. C gives us <code>va_list</code>, <code>va_start</code>, <code>va_arg</code>, and <code>va_end</code>—but those macros are not a type-discovery system. The caller and the callee must agree on every type.</p>
            <h2>Start with a fixed argument</h2>
            <p>The first step is identifying the fixed parameter immediately before the ellipsis. It gives <code>va_start</code> a known position and tells it where the optional arguments begin.</p>
<pre><code>#include &lt;stdarg.h&gt;
#include &lt;stdio.h&gt;

void print_ints(int count, ...) {
    va_list args;
    va_start(args, count);

    for (int i = 0; i &lt; count; i++) {
        int value = va_arg(args, int);
        printf("%d", value);
        if (i + 1 &lt; count) putchar(' ');
    }

    va_end(args);
    putchar('\\n');
}

int main(void) {
    print_ints(3, 10, 20, 30);
}</code></pre>
            <h2>The format string is the contract</h2>
            <p><code>printf</code> uses a format string to determine what to read. An incorrect specifier or type mismatch is undefined behavior, which is why variadic APIs need strict caller discipline.</p>
<pre><code>// Integer promotions matter:
va_arg(args, int);       // for int, short, char
va_arg(args, double);    // for float or double</code></pre>
            <p>For example, <code>float</code> is promoted to <code>double</code> in a variadic call. Integer types narrower than <code>int</code> are promoted to <code>int</code> (or <code>unsigned int</code>).</p>
            <section class="takeaways">
                <h2>What I learned</h2>
                <ul>
                    <li><code>va_list</code> is a cursor over arguments already placed by the caller.</li>
                    <li>The called function must know each argument's type; C does not infer it.</li>
                    <li>Default argument promotions happen before values reach the variadic function.</li>
                </ul>
            </section>
        `,
        gotchas: ["Never reuse a va_list after va_end.", "Always pass the expected type to va_arg.", "Use format strings and compiler warnings to catch mismatches."]
    },
    {
        id: "ctrl-c-signal",
        topic: "Linux",
        date: "2026-12-02",
        dateLabel: "Dec 2, 2026",
        minutes: 7,
        title: "What Actually Happens on Ctrl+C (PTY, Line Discipline & SIGINT)",
        summary: "Follow the keystroke from terminal input through the PTY line discipline and foreground process group to the SIGINT signal.",
        content: `
            <p><kbd>Ctrl+C</kbd> feels like a direct command to stop a program, but the terminal emulation, kernel, and process model each contribute one part of the result.</p>
            <h2>1. The terminal reads a control character</h2>
            <p>When a pseudoterminal (PTY) slave is in canonical mode, the kernel's line discipline processes input. Many control characters have special behavior rather than becoming ordinary application data.</p>
<pre><code>$ stty -a
# Look for the INTR setting (usually ^C)
$ stty -a | grep -o 'intr = [^;]*'</code></pre>
            <h2>2. The line discipline converts it to a signal</h2>
            <p>The configured interrupt character—typically <code>^C</code>—causes the line discipline to signal the foreground process group associated with the controlling terminal. It does not target only the PID named by the shell.</p>
            <h2>3. SIGINT reaches the foreground group</h2>
            <p>Usually every process in that foreground process group receives <code>SIGINT</code>. A process can ignore or handle the signal; otherwise the default action terminates it.</p>
<pre><code>#!/bin/sh
trap 'echo "received SIGINT"' INT

while :; do
    sleep 1
done</code></pre>
            <p>Job control, shell wrappers, and signal inheritance can change the visible behavior. Inspect process groups when a long pipeline behaves unexpectedly.</p>
<pre><code>$ ps -o pid,pgid,stat,comm
$ kill -INT -1234   # signal process group 1234</code></pre>
            <section class="takeaways">
                <h2>What I learned</h2>
                <ul>
                    <li><kbd>Ctrl+C</kbd> is interpreted at the terminal/PTY, not by the application directly.</li>
                    <li>The foreground process group—not a single process—is the usual signal target.</li>
                    <li>Programs may catch, block, or ignore <code>SIGINT</code>, so Ctrl+C is not a guaranteed termination mechanism.</li>
                </ul>
            </section>
        `,
        gotchas: ["A child inherits signal settings from its parent by default.", "A PTY and a plain pipe have different terminal semantics.", "Shell job control can affect which process group receives the signal."]
    },
    {
        id: "python-vs-c",
        topic: "Python",
        date: "2026-11-28",
        dateLabel: "Nov 28, 2026",
        minutes: 5,
        title: "Quick Scripting vs. Low-Level C: Knowing When to Reach for Each",
        summary: "A simple decision framework for choosing Python for iteration and C for precise control over memory, CPU, and interfaces.",
        content: `
            <p>Python and C are most useful when selected by the work a program actually needs to perform. The choice is less about which language is “better” and more about the interface to the system.</p>
            <h2>Python optimizes developer time</h2>
            <p>Python is excellent for parsing data, automating tools, testing ideas, and coordinating work done by mature native libraries. Rich standard libraries and fast feedback loops make it a strong default.</p>
<pre><code>from pathlib import Path

text = Path("/proc/meminfo").read_text()
mem = next(line for line in text.splitlines() if line.startswith("MemAvailable:"))
print(mem)</code></pre>
            <h2>C optimizes explicit control</h2>
            <p>C is useful when every byte, allocation, execution unit, or system call matters. Embedded software, kernels, parsers with strict latency needs, and small native libraries are natural fits.</p>
<pre><code>#include &lt;stdlib.h&gt;

int *values = malloc(1024 * sizeof *values);
if (values == NULL) {
    return 1;
}

// Initialize and use the allocation explicitly.
free(values);</code></pre>
            <h2>A useful rule of thumb</h2>
            <p>Prototype in Python. Measure the slow or fragile part. If profiling shows that one bounded workload is the bottleneck, replace that narrow piece in C or use an existing optimized native library.</p>
            <section class="takeaways">
                <h2>What I learned</h2>
                <ul>
                    <li>Python is often the fastest path to a correct, readable tool.</li>
                    <li>C is valuable when deterministic memory and CPU behavior matter.</li>
                    <li>Measure before rewriting; boundaries and interfaces create their own costs.</li>
                </ul>
            </section>
        `,
        gotchas: ["Python wrappers can hide native memory or thread behavior.", "C's speed also has a maintenance and correctness cost.", "A hybrid design can keep Python as the interface and C as the implementation."]
    }
];*/

const notesList = document.querySelector("#notes-list");
const resultCount = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const filters = document.querySelector("#topic-filters");
const library = document.querySelector("#library");
const reader = document.querySelector("#reader");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");

let activeTopic = "All";

/** Format ISO dates once for cards and article headers. */
function formatDate(value) {
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" })
        .format(new Date(`${value}T12:00:00`));
}

/** Escape user-visible metadata before inserting it as HTML. */
function escapeText(value) {
    const node = document.createElement("div");
    node.textContent = value;
    return node.innerHTML;
}

/** Load the post metadata list; Markdown files are loaded only when selected. */
async function loadManifest() {
    try {
        const response = await fetch("posts/index.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`Manifest returned ${response.status}`);
        notes = await response.json();
        renderNotes();
        syncRoute();
    } catch (error) {
        notesList.innerHTML = `
            <div class="load-error">
                <strong>Could not load the notes index.</strong>
                <p>Serve <code>notes/</code> through a local HTTP server or Netlify. Fetch requests do not work reliably from a <code>file://</code> page.</p>
            </div>`;
        resultCount.textContent = "0 notes";
        console.error(error);
    }
}

function cardTemplate(note) {
    return `
        <article class="note-card" tabindex="0" role="link" aria-label="Read ${escapeText(note.title)}" data-note-id="${escapeText(note.id)}">
            <div class="note-meta">
                <span class="topic-tag">${escapeText(note.tag)}</span>
                <time datetime="${escapeText(note.date)}">${formatDate(note.date)}</time>
                <span>·</span>
                <span>${escapeText(String(note.readingTime))} min read</span>
            </div>
            <h2>${escapeText(note.title)}</h2>
            <p>${escapeText(note.summary)}</p>
            <span class="read-link">Read note →</span>
        </article>`;
}

function renderNotes() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = notes.filter(note => {
        const matchesTopic = activeTopic === "All" || note.tag === activeTopic;
        const haystack = `${note.title} ${note.summary} ${note.tag}`.toLowerCase();
        return matchesTopic && (!query || haystack.includes(query));
    });

    notesList.innerHTML = filtered.length
        ? filtered.map(cardTemplate).join("")
        : `<p class="empty-state">No notes found. Try another topic or search.</p>`;
    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "note" : "notes"}`;
}

async function openNote(id) {
    const note = notes.find(item => item.id === id);
    if (!note) return;

    document.querySelector("meta[property='og:title']").setAttribute("content", `${note.title} — Field Notes`);
    document.querySelector("meta[property='og:description']").setAttribute("content", note.summary);
    document.querySelector("meta[name='description']").setAttribute("content", note.summary);
    document.title = `${note.title} — Field Notes from the Terminal`;

    library.hidden = true;
    reader.hidden = false;
    reader.innerHTML = `
        <button class="reader-back" type="button" id="reader-back">← All notes</button>
        <div class="article-loading" role="status">Loading Markdown…</div>`;
    document.querySelector("#reader-back").addEventListener("click", closeReader);

    try {
        if (!window.marked) throw new Error("marked.js is unavailable");
        const response = await fetch(`posts/${encodeURIComponent(note.file)}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Post returned ${response.status}`);
        const markdown = await response.text();

        reader.innerHTML = `
            <button class="reader-back" type="button" id="reader-back">← All notes</button>
            <header class="article-header">
                <div class="article-meta">
                    <span class="topic-tag">${escapeText(note.tag)}</span>
                    <time datetime="${escapeText(note.date)}">${formatDate(note.date)}</time>
                    <span>·</span>
                    <span>${escapeText(String(note.readingTime))} min read</span>
                </div>
                <h1>${escapeText(note.title)}</h1>
                <p class="article-summary">${escapeText(note.summary)}</p>
            </header>
            <div class="article-body">${marked.parse(markdown)}</div>`;

        document.querySelector("#reader-back").addEventListener("click", closeReader);
        addCopyButtons(reader);
        window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
        reader.innerHTML = `
            <button class="reader-back" type="button" id="reader-back">← All notes</button>
            <div class="load-error">
                <strong>Could not load this note.</strong>
                <p>The Markdown file may be missing, or this page may be opened with <code>file://</code>. Serve <code>notes/</code> through a local HTTP server or Netlify, then try again.</p>
            </div>`;
        document.querySelector("#reader-back").addEventListener("click", closeReader);
        console.error(error);
    }
}

/** Add an accessible copy action to every rendered fenced code block. */
function addCopyButtons(container) {
    container.querySelectorAll("pre").forEach((block, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "code-copy";
        button.textContent = "Copy";
        button.setAttribute("aria-label", `Copy code block ${index + 1}`);
        button.addEventListener("click", async () => {
            const code = block.querySelector("code")?.innerText || "";
            try {
                await navigator.clipboard.writeText(code);
                button.textContent = "Copied";
                setTimeout(() => { button.textContent = "Copy"; }, 1400);
            } catch (_) {
                const range = document.createRange();
                range.selectNodeContents(block.querySelector("code") || block);
                window.getSelection()?.removeAllRanges();
                window.getSelection()?.addRange(range);
                button.textContent = "Selected";
            }
        });
        block.appendChild(button);
    });
}

function closeReader() {
    history.pushState(null, "", location.pathname + location.search);
    reader.hidden = true;
    reader.innerHTML = "";
    library.hidden = false;
    document.querySelector("meta[property='og:title']").setAttribute("content", "Field Notes from the Terminal");
    document.querySelector("meta[property='og:description']").setAttribute("content", "Short technical breakdowns on Linux, C, Python, and computer systems.");
    document.querySelector("meta[name='description']").setAttribute("content", "Short technical field notes on Linux, C, Python, and computer systems.");
    document.title = "Field Notes from the Terminal";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function syncRoute() {
    const id = location.hash.replace(/^#/, "");
    if (id && notes.some(note => note.id === id)) openNote(id);
    else {
        reader.hidden = true;
        reader.innerHTML = "";
        library.hidden = false;
    }
}

notesList.addEventListener("click", event => {
    const card = event.target.closest(".note-card");
    if (!card) return;
    location.hash = card.dataset.noteId;
});

notesList.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".note-card");
    if (!card) return;
    event.preventDefault();
    location.hash = card.dataset.noteId;
});

filters.addEventListener("click", event => {
    const pill = event.target.closest("[data-topic]");
    if (!pill) return;
    activeTopic = pill.dataset.topic;
    filters.querySelectorAll(".pill").forEach(item => {
        const active = item === pill;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
    });
    renderNotes();
});

searchInput.addEventListener("input", renderNotes);
window.addEventListener("hashchange", syncRoute);

function applyTheme(theme) {
    if (theme === "dark") document.documentElement.dataset.theme = "dark";
    else document.documentElement.dataset.theme = "light";
    themeIcon.textContent = theme === "dark" ? "☀" : "◐";
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    localStorage.setItem("field-notes-theme", theme);
}

const savedTheme = localStorage.getItem("field-notes-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    applyTheme(dark ? "light" : "dark");
});

loadManifest();
