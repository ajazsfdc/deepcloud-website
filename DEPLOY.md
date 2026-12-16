# Deepcloud website — deploy guide

This folder **is** the website: plain HTML/CSS/JS, no build step, no server code.
Just upload every file in this folder to any static host and point your domain at it.
`index.html` is the home page; links between pages are relative, so it works at any host or path.

Pages: index · services · agentforce · real-estate · demo · packages · about
Fonts load from Google Fonts over the internet (already linked — nothing to install).

---

## Option A — Cloudflare Pages (recommended: free, free SSL, custom domain, fast)

1. Go to https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
2. Name the project (e.g. `deepcloud`), then **drag this whole folder in** and click **Deploy**.
   You get a live URL like `deepcloud.pages.dev` immediately.
3. In the project → **Custom domains** → **Set up a domain** → enter your domain (e.g. `yourdomain.ae` and `www.yourdomain.ae`).
   - If your domain's DNS is already on Cloudflare, it adds the records for you.
   - If not, Cloudflare shows the exact CNAME to add at your registrar.

To publish an update later: same project → **Create deployment** → drag the folder again.

## Option B — Netlify (fastest drag-and-drop)

1. Go to https://app.netlify.com/drop and **drag this folder** onto the page → instant live URL.
2. **Site configuration → Domain management → Add a custom domain** → enter your domain and follow the DNS steps shown.

## Option C — GitHub Pages

1. Create a repo, upload all files in this folder to the repo root (keep `index.html` at the top).
2. **Settings → Pages →** Source: *Deploy from a branch* → `main` / root → Save.
3. Add your domain under **Custom domain**; GitHub writes a `CNAME` file and shows the DNS records to add.

---

## Pointing your domain (general)

- **www.yourdomain.ae** → add a **CNAME** to the host's target (e.g. `deepcloud.pages.dev` or your Netlify/GitHub target).
- **yourdomain.ae** (apex/root) → use the host's apex option (Cloudflare handles it automatically; Netlify gives an `ALIAS`/`A` record; GitHub gives 4 `A` records).
- SSL is issued automatically within minutes once DNS resolves.

---

## Before you go live — replace the placeholders

Everything shown in **amber** on the site is a placeholder. Search-and-replace across the files:

- Contact details — `hello@yourdomain.ae`, `+971 4 000 0000`, `Office 000, Tower Name, Dubai, UAE`, licence `0000000`, and `yourdomain.ae` (in `demo.html` / `services.html` and `sitemap.xml` / `robots.txt`).
- Bracketed tokens — `[FOUNDER NAME]`, `[PRICE]`, `[N]`, `[TERMS]`, `[VERIFY]`, `[PARTNER STATUS]`, `[CLIENT QUOTE…]`, `[NAME]`, `[TITLE]`, `[COMPANY]`, `[RESULTS AFTER X WEEKS]`.
- **Reference screenshots** — `ref-1.jpg`, `ref-2.jpg`, `ref-3.jpg` are mock samples; replace with real demo-org screenshots (same filenames, ~1600×1000).
- **Founder photo & certification / client logos** — these are striped “drop an image here” slots in the markup; replace with `<img>` tags pointing at your images.
- **Product/integration logos** — the integration grid on `services.html` shows named slots; drop in official logos (host them in this folder and reference them).
- **No partner claim** is made anywhere, and no Salesforce logos are used (text only) — keep it that way until status is held.
