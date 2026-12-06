# Field Notes

A static technical notes and engineering blog for Linux, C, Python, and networking topics.

## Run locally

Open `index.html` directly in a browser, or serve the directory for clean hash routing:

```sh
python3 -m http.server 4173
```

Then visit `http://localhost:4173/notes/` when this directory is served from the workspace root.

## Add a note

Edit the `notes` array in `app.js`. Each entry needs:

- `id`: a unique URL fragment, such as `memory-mapping`
- `topic`: `Linux`, `C`, `Python`, or `Networking`
- `date` and `dateLabel`
- `minutes`
- `title`
- `summary`
- `content`: article HTML, including optional `<pre><code>...</code></pre>` blocks

The note is automatically added to filtering, search, cards, and hash-based reader routing.

## Markdown posts

The site loads article metadata from `posts/index.json`, then fetches and parses one Markdown file using `marked.js`.

Add a post:

1. Create `posts/my-post.md`.
2. Add an object to `posts/index.json` with `id`, `file`, `title`, `date`, `readingTime`, `tag`, and `summary`.
3. Serve the `notes/` directory over HTTP. Fetching Markdown and JSON does not work reliably from `file://`.

```sh
cd /home/mmitrovi/frontend
python3 -m http.server 4173
```

Visit `http://localhost:4173/notes/`.

## Netlify deployment

Publish the repository with the site in the `notes/` directory. Set the Netlify publish directory to `notes` if it should be the entire site, or to the workspace root and use `/notes/` as the subdirectory URL.

No build command or package installation is required.

## Links

- [GitHub](https://github.com/marmitrovic)
- [LinkedIn](https://www.linkedin.com/in/mmitrovi/)
