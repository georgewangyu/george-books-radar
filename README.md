# Books Radar

A little library. All you.

Books Radar is a personal book collection space with a recommendation catalog:
daily and weekly picks from George, a searchable shelf, copyable reading notes,
and a small request queue. It is intentionally not Goodreads. No ratings, social
graph, reading challenges, or heavy profile machinery.

Live site: https://booksradar.snackoverflowgeorge.com

Design contract: [DESIGN.md](DESIGN.md)

## What You Get

- Searchable public shelf of books George recommends.
- Today's pick, rotated from ready public recommendations.
- Daily and weekly feed generation from the same seed shelf.
- Copyable markdown notes for each book.
- Agent skill for one-book daily or weekly recommendations.
- Reading guide skill for spoiler-aware book maps and read-depth decisions.
- Request form for suggestions, requests, and note improvements.


## Personal collections

The homepage and `/collections` let visitors create a named shelf from the
public catalog, choose Oat, Sage, or Blush paper, reorder up to 12 books, edit,
and save up to 30 collections in this browser. Sample shelves are explicitly
labeled. The original catalog, recommendation requests, and skill installation
remain at `/catalog`; public book detail and Explore routes are unchanged.

No account or backend is required. Browser storage is local to this origin and
is not a backup or cross-device sync. Storage errors are surfaced without
replacing unreadable saved data. Share links carry a validated snapshot in the
URL fragment: title, optional byline and description, ordered public book IDs,
and theme. Anyone with a link can read it. Later edits require a new link;
recipients use **Make it yours** to save a separate copy. Link previews are
generic because fragments are not sent to the server. Local preview links work
only on the machine serving the preview; deployment is a separate step.

Covers are original typographic compositions, not publisher artwork. No private
reading notes are imported into collections.

Run the collection boundary checks with Node 22.18+:

```sh
npm run test:collections
npm run typecheck
npm run build
```

For browser proof where Playwright is prohibited, use the existing browser to
create a shelf, reorder/remove books, save, reload, edit, copy a share link and
open it in another tab. Check narrow-screen layouts and keyboard navigation.
The existing catalog test source targets `/catalog`; it must only be run in
an environment where its browser runner is authorized.

## Quick Start

Pick your agent and run the install command, then ask the agent to set it up.

### Codex

```bash
mkdir -p ~/.codex/skills && git clone https://github.com/georgewangyu/books-radar.git ~/.codex/skills/books-radar
```

Or use the skill installer for recommendations:

```bash
npx skills add georgewangyu/books-radar --skill books-radar -g
```

Install the reading guide skill when you want spoiler-aware background,
chapter or section maps, and skip/skim/full-read decisions:

```bash
npx skills add georgewangyu/books-radar --skill books-radar-reading-guide -g
```

```text
set up Books Radar
```

### Claude Code / Cursor / Other Agents

```bash
git clone https://github.com/georgewangyu/books-radar.git ~/skills/books-radar
```

```text
Use ~/skills/books-radar/skills/books-radar/SKILL.md and set up Books Radar.
```

For the reading guide workflow, use:

```text
Use ~/skills/books-radar/skills/books-radar-reading-guide/SKILL.md to map my next book.
```

The recommendation skill walks users through:

- daily, weekly, or on-demand recommendations
- delivery time and timezone
- language: English, Chinese, or bilingual
- tone: concise, operator, or editorial
- delivery: current chat, Telegram, email, or an OpenClaw channel

Settings are saved locally in `~/.books-radar/config.json`. Delivery
keys, if used, are saved locally in `~/.books-radar/.env`.

The reading guide skill saves spoiler preference and note location in
`~/.books-radar/reading-guide-config.json`, then writes local reading notes to
`~/.books-radar/reading-notes/` unless the user only wants an in-chat answer.

## Website Lead Capture

The homepage install card asks for name and email before revealing the copyable
install command. Submissions are saved server-side into a shared Supabase table
called `radar_leads`; no Supabase key is exposed to the browser.

Create the table in the Supabase SQL editor, or with `psql`:

```sh
psql "$SUPABASE_DB_URL" -f docs/radar-leads-supabase.sql
```

Then configure the deployment with:

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<server-side-service-role-key>
```

`radar_leads` upserts by `(product, email)`, so repeated unlocks update the
same contact instead of creating noisy duplicates.

## Local Development

```sh
npm install
npm run dev -- --port 4193
```

Open `http://localhost:4193`.

## Shelf Data

Public-ready source notes live in the configured private source directory:

```text
<configured-books-source>/<book-id>.md
```

Sync them into the public app data with:

```sh
npm run sync:books
```

Check source quality without rewriting generated data:

```sh
npm run validate:books
```

The sync intentionally fails if a source note looks like scaffold text, raw
Apple Books export material, private local data, or a thin recommendation. Each
public source needs a real summary, a George-style recommendation, best-for
items, notes, a next reading action, and a fenced `Books Radar Markdown` block.

The generated shelf lives in:

```text
data/books.json
```

Each book has:

- title, author, shelf, cadence, and status
- short recommendation summary
- George-style note
- best-for tags
- one next reading action
- copyable markdown note

Do not edit generated book content by hand in `data/books.json`. Edit
`<configured-books-source>/*.md`, then run:

```sh
npm run validate:books
npm run sync:books
npm run feed:weekly
npm run --silent feed:latest
```

The public Explore page is generated separately from the public-safe export
block in:

```text
<configured-explore-queue>
```

Sync it with:

```sh
npm run sync:explore
```

That writes:

```text
data/explore-queue.json
```

Do not put private session notes, screened-out judgments, Apple Books metadata,
or rough strategy into the public export block.

Feeds are written to:

```text
feeds/YYYY/MM/YYYY-MM-DD.md
```

## Try The Main Flow

1. Search for a book by title, author, shelf, or theme.
2. Filter by shelf, cadence, or status.
3. Open today's pick.
4. Copy a book note.
5. Open a full book detail page.
6. Request a recommendation.
7. Install the recommendation skill and ask for today's pick.
8. Install the reading guide skill and ask for a spoiler-aware map of the next book.

## Verification

```sh
npm run feed:weekly
npm run --silent feed:latest
npm run check   # typecheck, lint and unit tests
npm run build
npm run test:ui
```

CI (`.github/workflows/ci.yml`) runs `npm run check` and `npm run build` on
every push to `main` and on pull requests. `validate:books` and
`validate:explore` are not in CI because they read the private books source
outside this repo.

`npm run test:ui` runs the Playwright suite against a production `next start`
server. It covers search/filtering, selected detail previews, copy-to-clipboard,
detail pages, mocked request submission, and mobile overflow.

## Request Intake

Server-side GitHub issue creation uses:

```env
GITHUB_TOKEN=
GITHUB_OWNER=georgewangyu
GITHUB_REPO=audience-request-form
GITHUB_PRIVATE_REPO=audience-private-intake
BOOKS_REQUEST_ALLOWED_ORIGIN=
```

Public submissions create issues in `georgewangyu/audience-request-form`.
Private submissions create issues in `georgewangyu/audience-private-intake`.
Books Radar adds `books-radar` and `source-repo:books-radar` labels so the
shared queue remains triageable.

Keep tokens server-side. Do not prefix them with `NEXT_PUBLIC_`.

## Source configuration

Set the appropriate source environment variable explicitly, or store local
paths in `~/.config/books-radar/source.json` outside the public checkout. The importer fails before
writing output if no source is configured; it never guesses a sibling repo.
Keep source paths and private notes out of public commits.
Use `BOOKS_SOURCE_DIR` and `BOOKS_EXPLORE_QUEUE`, or config fields `booksDir`
and `exploreQueuePath`. Legacy environment aliases remain supported.
