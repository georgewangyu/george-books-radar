---
version: "alpha"
name: "Books Radar"
description: "Public book recommendation catalog using a warm research/editorial mode."
mode: "tactile-reading-room"
source: "../george-design-language/modes/radar-family.DESIGN.md"
colors:
  primary: "#176E45"
  ink: "#141414"
  muted: "#64615A"
  page: "#E9E4DC"
  paper: "#FBFAF6"
  surface: "#FFFFFF"
  line: "#D7D0C1"
  clay: "#D94F30"
  blue: "#1457FF"
---

# Books Radar Design Contract

## Family Direction

Use the shared Radar family navigation, source/freshness grammar, responsive
rules, and interaction states. Books Radar takes the **tactile reading room**
mode: warm paper, clothbound book objects, a sparse library index, and evidence
kept adjacent to each recommendation.

Visual thesis: a sunlit personal reading table where books feel like physical
objects worth opening, while the catalog remains a fast, quiet research tool.

Books Radar should feel like a compact reading desk: personal, useful, and
source-aware without becoming Goodreads.

## First Screen

The first viewport should show:

- the Books Radar name and "read what compounds" promise
- today's pick or a clear recommendation path
- catalog search/filter access
- request/install affordance without turning the page into marketing copy

## Layout

- Keep the catalog searchable and scannable.
- Book detail pages should foreground why the book is worth attention, who it
  is for, and one reading action.
- Copyable markdown notes should be prominent but not visually louder than the
  recommendation itself.

## Typography And Color

- Use warm paper, dark ink, and restrained green as the foundation.
- Serif display type is allowed for editorial warmth.
- Avoid beige monotony by using one secondary accent sparingly.
- Use generated clothbound covers as navigation objects; they are identity and
  hierarchy, not decoration or imitations of publisher artwork.

## Do

- Keep reading actions concrete.
- Preserve the difference between public recommendations and private notes.
- Make request and reading-guide paths visible.

## Do Not

- Add ratings, social graph, reading streaks, or review-site mechanics.
- Make the page feel like a bookstore ad.
- Hide generated-data warnings.
- Let cards nest inside other cards.
- Copy the reference site's exact layout, typography, or cover artwork.
- Add fake ratings, streaks, or decorative shelf clutter.


## Collection experience

The homepage is now a personal collection space. Keep the recommendation
catalog at `/catalog`. A centered literary headline and five original book
objects establish the reading-room mood; the editor uses a quieter two-column
layout, stacked on mobile. Oat paper, olive ink accents, and restrained clay
annotations sit alongside Sage and Blush collection themes. Sample collections
must be labeled as samples, never presented as other users' activity.

Visitors can make, order, save, edit and share a small shelf without an account.
Keep local-save and snapshot-sharing boundaries explicit. Cover hover lift and
paper metadata captions are the motion budget; honor reduced motion. Preserve
native controls, visible focus, and touch-accessible actions. No social graph,
ratings, invented activity, paid artwork, or private note exports.
