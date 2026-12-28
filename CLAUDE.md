# Frank's Cookbook

Frank's personal recipe site, frankscookbook.com. A static site built with
Eleventy and published by GitHub Pages on every push to `main`. Frank is not a
developer: explain changes in plain English and do the edits for him.

## Where things live

- `src/recipes/*.md` — one file per recipe. The file name is the web address
  (`smoked-beef-ribs.md` becomes `/smoked-beef-ribs/`).
- `src/pages/*.md` — standalone pages (sausage skills, the cure calculator).
- `src/images/` — every photo, always WebP (see Photos). Recipes refer to
  them by file name only.
- `src/_data/site.json` — site title, tagline, the menu, the round category
  links under the home page masthead (`categoryLinks`: add one here, with a
  photo, when a new category is created), and the three "Essential Tekkers"
  tiles.
- `src/_includes/` — page templates. `src/css/site.css` — all styling.
- `src/index.njk`, `all-recipes.njk`, `category.njk`, `tag.njk` — the home page
  and the listing pages. Category and tag pages are generated automatically
  from what the recipes say; never create them by hand.

## Adding a recipe

Create `src/recipes/<web-address>.md`. Everything above the second `---` is
the recipe's details; everything below is the intro text in Markdown.

```markdown
---
title: Smoked Beef Ribs
date: 2022-02-10            # controls the order (newest first)
image: smoked-beef-ribs.webp # a file in src/images, ideally 1200 x 675
categories: [BBQ]           # shown in the menu chips and footer
tags: [beef, low & slow]
featured: true              # optional: one of the 3 recipes in the home page masthead
description: Optional short teaser for lists. Defaults to the intro's opening.
summary: One line shown at the top of the recipe card.
serves: 4                   # or "makes: 1 kg"
course: Dinner              # optional
style: Weekender            # optional
times:                      # any labels, shown in this order
  Prep: 30 mins
  Cook: 6 hrs
  Resting: 30 mins
  Total: 7 hrs             # the time shown beside the recipe in lists
equipment:
  - 1 Smoker
ingredients:
  - heading: For the rub    # optional sub-heading
  - qty: 400 g
    item: Chicken livers
    note: Or whatever size a packet is   # optional, Markdown links allowed
  - item: Salt              # qty is optional
method:
  - First step. Markdown links and *emphasis* work.
  - Second step.
notes: |
  Optional notes in Markdown, shown under the method.
---

Intro text goes here.
```

A recipe with no `ingredients` and no `method` is shown as a plain article.
Only `title` and `date` are required.

Existing categories: BBQ, Curing, Rubs, Sausages, Sides, Vegetarian. Reuse one
where it fits; a new name creates a new category page by itself. Spell
categories and tags exactly as they already appear so they group together.

## Photos

Every photo on the site is WebP. When Frank supplies a photo in any other
format (JPEG, PNG, HEIC), convert it to WebP as part of adding it, without
being asked, and do not keep the original in the repo. A photo that arrives
as WebP is used as it is. The only exceptions are the logo (`fcb-logo.png`)
and `favicon.svg`.

Give the file a plain lower-case name in `src/images/`, about 1200 to 1600
pixels wide and under about 400 KB:

```bash
cwebp -q 80 -resize 1600 0 my-photo.jpg -o src/images/my-photo.webp
```

Leave out `-resize 1600 0` if the photo is already narrower than that.
`cwebp` comes from Homebrew (`brew install webp`).

Inside intro text, use `![Description](/images/my-photo.webp)`.

## The cure calculator

`src/pages/pancetta.md` lists each ingredient as a percentage of the meat
weight. Another calculator is just another page file with its own
`calculator:` block.

## Checking and publishing

```bash
npm install
```

```bash
npm start
```

`npm start` serves the site at http://localhost:8090 and refreshes as files
change. `npm run build` does a one-off build into `_site/` (never commit that
folder). Always build before committing to check nothing is broken.

Publishing is automatic: commit, push to `main`, and
`.github/workflows/deploy.yml` rebuilds and publishes within a minute or two.

## The look

Frank likes the masthead from his old WordPress site: near-black header so the
teal and orange logo sits on dark, then a full-width photo of a featured
recipe with a white panel for choosing between the featured three. Headings
are Playfair Display, text is Nunito Sans; he rejected a heavy slab heading
font as not fitting the logo. Recipes are listed as rows, and the recipe
itself sits on a peach "butcher paper" ticket. Colours and fonts are named at
the top of `src/css/site.css`; keep new pages inside that system.

## Rules

- Always write links and image paths from the site root (`/all-recipes/`,
  `/images/x.webp`). The build adjusts them for wherever the site is hosted.
- Keep existing web addresses: don't rename recipe files that are already
  published, as other sites and search engines link to them.
- Frank's writing voice is his own. Fix obvious typos only when asked.
