// Posts are loaded from posts/index.json. Markdown is fetched and rendered with marked.js.
let notes = [];
let activeTopic = "All";
let sortOrder = "newest";

const notesList = document.querySelector("#notes-list");
const resultCount = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const sortOrderSelect = document.querySelector("#sort-order");
const filters = document.querySelector("#topic-filters");
const library = document.querySelector("#library");
const reader = document.querySelector("#reader");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");

function formatDate(value) {
    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric"
    }).format(new Date(`${value}T12:00:00`));
}

function escapeText(value) {
    const node = document.createElement("div");
    node.textContent = value;
    return node.innerHTML;
}

async function loadManifest() {
    try {
        const response = await fetch("posts/index.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`Manifest returned ${response.status}`);

        const manifest = await response.json();
        if (!Array.isArray(manifest)) throw new Error("Manifest must be a JSON array");
        const invalidDate = manifest.find(note => !/^\d{4}-\d{2}-\d{2}$/.test(note.date));
        if (invalidDate) throw new Error(`Invalid ISO date for ${invalidDate.id}`);
        notes = manifest;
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
        <article class="note-card" tabindex="0" role="link"
            aria-label="Read ${escapeText(note.title)}" data-note-id="${escapeText(note.id)}">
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
    }).sort((a, b) => {
        const difference = a.date.localeCompare(b.date);
        return sortOrder === "newest" ? -difference : difference;
    });

    notesList.innerHTML = filtered.length
        ? filtered.map(cardTemplate).join("")
        : `<p class="empty-state">No notes found. Try another topic or search.</p>`;
    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "note" : "notes"}`;
}

async function openNote(id) {
    const note = notes.find(item => item.id === id);
    if (!note) return;

    updateArticleMeta(note);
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

function updateArticleMeta(note) {
    document.querySelector("meta[property='og:title']").setAttribute("content", `${note.title} — Field Notes from the Terminal`);
    document.querySelector("meta[property='og:description']").setAttribute("content", note.summary);
    document.querySelector("meta[name='description']").setAttribute("content", note.summary);
    document.title = `~/ ${note.title} — Field Notes from the Terminal`;
}

function resetArticleMeta() {
    document.querySelector("meta[property='og:title']").setAttribute("content", "Field Notes from the Terminal");
    document.querySelector("meta[property='og:description']").setAttribute("content", "Short technical breakdowns on Linux, C, Python, and computer systems.");
    document.querySelector("meta[name='description']").setAttribute("content", "Short technical field notes on Linux, C, Python, and computer systems.");
    document.title = "~/ Field Notes from the Terminal";
}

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
                const selection = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(block.querySelector("code") || block);
                selection?.removeAllRanges();
                selection?.addRange(range);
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
    resetArticleMeta();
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
    if (card) location.hash = card.dataset.noteId;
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
sortOrderSelect.addEventListener("change", () => {
    sortOrder = sortOrderSelect.value;
    renderNotes();
});
window.addEventListener("hashchange", syncRoute);

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeIcon.textContent = theme === "dark" ? "☀" : "◐";
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    localStorage.setItem("field-notes-theme", theme);
}

const savedTheme = localStorage.getItem("field-notes-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

loadManifest();
