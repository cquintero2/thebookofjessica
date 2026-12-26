# The Book of Jessica ✦

Jessica M. Cavazos's book-review website — originally a surprise gift from Carlos (revealed Christmas 2026), now hers to grow. A website gathering Jessica M. Cavazos's book reviews into one
searchable archive — built to position her as the reviewer (and
author-in-the-making) she already is, and to attract ARC / review requests
from authors and publishers.

Plain static HTML/CSS/JS. No build step. Perfect for GitHub Pages.

## What's inside

- `index.html` — home: hero, live stats from the data, latest reviews,
  five-star shelf, reviews-by-year chart, ARC call-to-action
- `reviews.html` — full archive with search, year/rating filters, sorting
  (deep-linkable, e.g. `reviews.html?rating=5`)
- `about.html` — About Me (Jessica-approved wording; journal look)
- `contact.html` — review requests + review policy for authors/publishers
- `data/reviews.js` / `data/reviews.json` — the extracted review archive
  (title, author, rating, date, book-of-the-year number, short excerpt of
  her take, cover image, links to original posts)
- `assets/style.css`, `assets/journal.css`, `assets/library.css`,
  `assets/app.js`, `assets/journal.js`, `assets/library.js` — design +
  rendering/filter logic (ChatGPT preview code, adopted 2026-12-26;
  the reading-nook painting is embedded in `journal.css` as a compressed
  WebP data URI because the publishing route is text-only)

## Preview locally

```sh
cd thebookofjessica
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a GitHub repo (e.g. `thebookofjessica`) and push the contents of
   this folder to the `main` branch.
2. Repo → Settings → Pages → Source: **Deploy from a branch**, branch
   `main`, folder `/ (root)`. Save.
3. The site appears at `https://<username>.github.io/thebookofjessica/`.

> Note: GitHub Pages sites are public even from private repos (private-repo
> Pages needs a paid plan, and the published site is still public). Keep the
> repo private/unpushed until the surprise is revealed, or accept that the
> URL is public-but-unlisted.

## Connect a custom domain

1. Buy the domain (e.g. `thebookofjessica.com`).
2. Add a file named `CNAME` in this folder containing just the domain:
   `thebookofjessica.com`
3. At your registrar, add DNS records pointing to GitHub Pages:
   - `A` records for the apex domain → `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` → `<username>.github.io`
4. Repo → Settings → Pages → Custom domain: enter the domain, save, and
   enable **Enforce HTTPS** once the certificate is issued.

## Status (2026-12-26)

- Live at https://thebookofjessica.com (GitHub Pages, custom domain, HTTPS).
- Jessica approved design ideas 01–17 and 19–24 and chose to publish and
  make the site searchable, so `noindex` was removed from the main pages
  (`add-review.html` stays noindex).
  Idea 18 (seasonal touches / season picker) was declined — moonlight only.
- Currently reading: *Fruit Fly* by Josh Silver (no page number shown).
- Browse-by-mood labels (22), more-books-to-try pairings (23), and
  save-for-later (21) are not in the ChatGPT code base yet; mood labels
  and pairings are Jessica's own choices and nothing is invented.
- No Instagram links anywhere (Jessica wants to wait); Goodreads is linked.
  Review cards never link to her Instagram posts.
- Contact email on the site: TheBookofJessica@gmail.com. Genre preferences
  and accepted formats on `contact.html` still carry TODO comments for
  Jessica to personalize.

## Data coverage notes

Gathered 2026-12-25 via Carlos's linked accounts:

- **Instagram** (@thebookofjessica): all **1,810 posts** scanned
  (2012-04-19 → 2026-12-23). **125 reviews** extracted, spanning
  2017–2026 (2026: 78, 2025: 35, earlier years: 12). Her formatted
  "Book N of the year" reviews are mostly a 2025–2026 habit; older
  finished-reading posts were recovered individually where the title was
  identifiable. 47 reviews state no star rating (mostly 2025) — left blank
  rather than guessed.
- **Facebook** (facebook.com/thebookofjessica): **392 posts** scanned, but
  the connector's timeline only reaches back to 2024-12-29 and contains
  **no formatted reviews** — her reviews live on Instagram. (One gem found:
  a 2025 year-end wrap post noting 49 books read that year.)
- Excerpts are short summaries of Jessica's own take; publisher "Book
  overview" blurbs were excluded. Personal/family posts were excluded
  entirely. Each card links back to the original post.
- Covers come from Open Library / Internet Archive (116 of 125 found); the rest use elegant
  typographic placeholders. No expiring social-media CDN images are used.
- **23 uncertain posts** (possible reviews with unparseable/missing titles,
  currently-reading posts, etc.) were flagged for Carlos to review rather
  than guessed at.
- Known gaps: 2026 books #1 and 2025 books #1–6 weren't found in the
  accessible posts; they may exist only in photos/Stories or offline.

## Updating the site (for Jessica)

Easiest: open `add-review.html` on the live site, fill in the form
(title, author, rating, date, a sentence or three — cover art is found
automatically), and it downloads updated `reviews.js` + `reviews.json`.
Upload both into the repo's `data/` folder (Add file → Upload files →
Commit changes) and the site updates itself. Stats, the five-star shelf,
and the archive all recalculate from the data.

Even easier: tell Carlos/Muse the title, rating, and a line about the
book and it gets added for you.

Manual route: append an entry to `data/reviews.json` and regenerate
`data/reviews.js` as `window.REVIEWS = [ ... ];`.
