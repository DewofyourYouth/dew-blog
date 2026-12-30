# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Local development server (hot-reload)
hugo server

# Production build (matches CI)
hugo --minify

# Create new post
hugo new posts/my-post-title/index.md

# Format templates
npx prettier --write "layouts/**/*.html"
```

The site deploys automatically via GitHub Actions on push to `master`. The workflow installs Hugo extended v0.167.0, Dart Sass, and npm deps before building.

## Architecture

This is a Hugo static site using the **DoIt** theme (git submodule at `themes/DoIt`). The live site is at `https://dewofyouryouth.com/` and deployed to GitHub Pages.

**Content** lives in:

- `content/posts/` — 58+ blog posts, each as a directory bundle (`post-name/index.md` + assets)
- `content/page/` — static pages (about, lineage, rabbi-aaron-schechter, tags)
- Permalinks resolve to `/post/:slug`

**Customization layers** (in order of specificity):

1. `layouts/` — overrides theme templates. Includes `baseof.html`, `index.html`, `page.html`, `summary.html`, `taxonomy.html`, `term.html`, plus `_default/`, `_partials/`, `blog/`, and `posts/` subdirectories.
2. `layouts/shortcodes/` — 16 custom shortcodes: `admonition`, `arabic-styles`, `arabic-title`, `audio`, `cloze-list`, `category-list`, `followit`, `img-gallery`, `join-channels`, `post-spotlight`, `reflection`, `tag-cloud`, `translate`, `youtube`, and others.
3. `assets/css/` and `assets/js/site.js` — custom styles and JavaScript layered on top of the theme's Tailwind CSS v4.
4. `assets/icons/` and `assets/img/` — custom icons and logos.

**Configuration** is in `hugo.yaml` (167 lines). Key settings: Google Analytics 4 (`G-V8B2ZNNM78`), Disqus comments (`dew-blog`), Fuse.js client-side search, image optimization (Lanczos, 85% quality), Goldmark with unsafe HTML enabled.

**Theme submodule**: When the DoIt theme needs updates, run `git submodule update --remote themes/DoIt`. The theme has its own `CLAUDE.md` at `themes/DoIt/CLAUDE.md`.

## Content Conventions

- Posts use front matter fields: `title`, `date`, `description`, `categories`, `tags`, `featuredImage`, `draft`
- The archetype at `archetypes/default.md` is the template for `hugo new`
- Arabic/Hebrew content uses the `arabic-styles` and `arabic-title` shortcodes
- Every post needs a `summary` (the one-line teaser on the homepage card and social previews) and a `description` (SEO) before it's published. Don't use `<!--more-->`: it overrides `summary` and the homepage card shows the opening paragraphs instead. Before publishing, check the post's card in the built `public/index.html`.
- For image imports use the `image` shortcode with `src`, `alt`, and optional `caption` parameters
- Grouped images can use the `img-gallery` shortcode with nested `image` shortcodes inside
- Admonitions use the `admonition` shortcode with `type` (note, warning, etc.) and `title` parameters - don't just put a bold **NOTE** or alike in the text. Custom local types: `reflection` (contemplative aside), `joke` (a told joke, set off from the argument; keep the author's reaction to it outside the box), `announcement` (news of an upcoming post or series), `digression` (ONLY in Tzidkat HaTzaddik and Pri Tzaddik posts, where the post is a live conversation with my father; signpost icon. Everywhere else a tangent gets a straightforward type: `note`, `info` for research, `tip` for an insight, etc.), `mashal` (a parable told to make a point; keep the nimshal and reactions outside the box), and `disclaimer` (quoting without endorsing; balance-scale icon, used by `rav-tzadok-note`).
- A collapsed admonition (`open="false"`) always gets a line in the body just before it, saying what's inside and inviting the reader in ("If you want to go down that rabbit hole, it's in here:"). Vary the wording.
- Each post in the Semitic-languages series ends its verdict section with an `intelligibility` shortcode: a mock-official rating in a post-specific unit (`score`, `of`, `unit`, `icon` from `assets/icons/rating/`, optional `extra`; the verdict goes inside). Denominators stay deliberately inconsistent.
- Each Semitic-series post with gallery artifacts gets one `{{< try-artifact >}}` near the start (after the intro, before the first text is read): it shows the artifact's first line in its script and links to the gallery so readers can try along before they see how Jacob did. With no args it picks up every artifact whose `post:` is the page; pass slugs to choose. Artifacts can set `inProse:` for how the name reads mid-sentence (default "the <title>").
- A line that recurs as a refrain through a long post can use `{{< refrain cite="…" icon="…" >}}line{{< /refrain >}}` (icon from `assets/icons/refrain/`, optional): a centred card between two short rules. Sparingly: only for a genuine refrain, a handful of times per post.
- To quote a person with a short card (portrait, name, dates, a line of background), use `{{< person-quote name="…" dates="…" img="…" bio="…" cite="…" credit="…" >}}quote{{< /person-quote >}}`; `img` is a page resource, cropped to a circle, and needs a license `credit`. For a quote in another language, put the original inside and pass `translation="…"` and `lang="…"`: the original shows on top, the translation in grey beneath.
- To recommend a book, use `{{< featured-book title="…" subtitle="…" author="…" img="…" url="…" cta="…" >}}why it's here{{< /featured-book >}}`; `img` is the cover as a page resource (shown whole). Works inside an admonition.
- Every Tzidkat HaTzaddik or Pri Tzaddik post that says anything about non-Jews (goyim, the nations, *arel*, gentiles, converts' origins), or whose subject matter is blunt (sexual sin, for example), gets one `{{< rav-tzadok-note >}}` right after the opening paragraph: a standing notice that the text isn't sanitized and isn't all endorsed. Readers may see only one post, so don't rely on an earlier one. The wording lives in the shortcode; never retype it in a post. When adding it to an already published post, pass `added="Month Year"`. In our own voice, *goy* is fine; *arel/orel* is a slur and appears only when quoting or explaining the source.
- Insert one `join-channels` shortcode at a natural place in each post to promote newsletter and social media channels.
- There are four categories: `Language Learning`, `Genealogy`, `Faith / Torah`, and `Tech`. Each has a distinct tone and style (see below). Posts should be tagged with relevant keywords for search and filtering.

## Voice and Style Guide

This blog has a consistent, distinctive voice. When editing titles, summaries, or post content, match the following:

### Titles

- 3–9 words, concrete and specific — promise exactly what the post delivers, no clickbait
- Questions or imperatives work well: "What Duolingo Doesn't Teach You About Turkish", "Hacking My Memory for Vocab"
- Scholarly subtitle after a colon for technical/series posts: "Rif Pesachim Review II: Speaking Euphemistically"
- Poetic or mythological framing is acceptable for technical topics: "The Kubernetic Edda: A Saga of YAML, Blood, and Eventual Consistency"
- Avoid vague or generic titles; specificity signals the author's values

### Summaries / Descriptions

- Lead with the concrete subject or inciting question — no throat-clearing
- Acknowledge uncertainty or complexity explicitly (this builds trust rather than undermining it)
- Match the tone of the category: scholarly for genealogy, conversational-assertive for language learning, reverent for faith, playfully irreverent for tech
- Non-English text (Hebrew, Arabic, Yiddish) can appear in summaries; it is never ornamental — always load-bearing

### Tone by category

| Category          | Register                                                                               |
| ----------------- | -------------------------------------------------------------------------------------- |
| Language learning | Assertive, slightly iconoclastic — challenges conventional approaches                  |
| Genealogy         | Scholarly, detective-like; data before interpretation; uncertainty acknowledged        |
| Faith / Torah     | Reverent and intellectually rigorous; Talmudic structure; intimate memoir moments      |
| Tech              | Playfully irreverent; self-aware nerdiness; humor makes technical content approachable |
| Personal / memoir | Intimate without being indulgent; vulnerability in service of a broader principle      |

### Signature moves to preserve

- Self-deprecation used to disarm, not deflect: "Maybe not as a professional soccer player!"
- Humility markers: "I don't know," "I'm not certain," "I can't claim" — these establish credibility
- Hebrew/Yiddish/Arabic phrases embedded mid-sentence without apology; transliteration follows
- "More fundamentally..." to escalate an argument to first principles
- "The point is..." to refocus after a tangential explanation
- Data-first interpretation: show the source (census table, quoted text, grammar rule), then interpret
- Anticipated objection + reframe: present the comfortable reading, then explain why it fails

### What to avoid

- Clickbait, vague teaser phrasing, or over-promising
- Smoothing away cultural/linguistic specificity for a general audience
- Adding closure or resolution where the author left deliberate ambiguity
- Condescension — the assumed reader is a thoughtful peer, not a layperson needing hand-holding
- Emoji except sparingly, only when they reinforce an emotional moment (😅, 😞)
