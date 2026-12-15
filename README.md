# The Wildwoods, New Jersey — destination website

Homepage and supporting pages for a Wildwoods tourism site, built with
Next.js 16 (App Router, TypeScript), Tailwind CSS 4, GSAP + ScrollTrigger,
Motion for React, Leaflet and Lucide.




```bash
npm install
cp .env.example .env.local   # optional — see "Configuration"
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```


## What's on the homepage

1. **Floating navigation**: capsule bar with wave-lip ends (`.nav-shape` in
   `globals.css`), active-section indicator, search overlay (`/` or ⌘K), hide on
   scroll down, animated mobile menu.


   
3. **Video hero**: one full-bleed day-to-night background video, headline and
   CTAs bottom-left, and a tear-off "events calendar" bottom-right
   (`components/hero/EventCalendar.tsx`, data in `data/events.ts`) that
   auto-advances, pauses on hover/focus or with the hero's pause button, and
   stacks under the copy on mobile.
4. **Itinerary builder** (`#itinerary`): a "Create My Itinerary" button opens
   a boarding-pass popup with style, length, interests, group and
   optional budget; a live "trip ticket"; a day-by-day plan generated locally
   from `data/itinerary.ts` (no AI service) with shuffle, copy and share.
5. **Explore by area** (`#explore`): Leaflet map with category filters, an
   illustrated 2D island with clickable areas, and a drag-to-look panorama viewer.
6. **More to explore** (`#things-to-do`): the ten
   official "So Much To Do" categories (Amusements, Beaches, Boardwalk, Dining,
   Festivals & Events, Outdoor Activities, Nightlife, Local Spirits, History &
   Culture, Golf) as cards with a title and description, linking to their
   wildwoodsnj.com pages (`data/moreToExplore.ts`, images in
   `public/images/explore/`).
7. **Places to stay** (`#stays`): search, type/area/price/rating/amenity/guest
   filters, sort, active chips, mobile filter drawer, empty state, details dialog.
8. **Photo strip & pocket guide** (`#pocket-guide`): a scroll-driven photo strip
   followed by the QR "Take Wildwoods with you" card
   (`components/gallery/PhotoStripGuide.tsx`).
9. **Destination CTA** (`#plan`).
10. **Footer**: link columns, newsletter (validated, with a `/api/newsletter`
   route), legal links and back to top.

**AI guide (every page):** a sticky button bottom-right opens a chat panel
(`components/chat/ChatWidget.tsx`) that streams answers from Claude Opus 5.5
via `app/api/chat/route.ts`. The assistant's knowledge is generated from the
same `data/` files the site renders (`lib/assistant/systemPrompt.ts`) and is




sent as a cached system prompt; it is told never to invent dates, hours or
prices and never to present the sample stays as real. Requests run at `low`
effort with Anthropic's automatic refusal fallback (`fallbacks: "default"`).
Set `ANTHROPIC_API_KEY` on the server to switch it on; until then the panel
says the guide isn't connected. The built-in rate limit is per server
instance; use a shared store before high-traffic launch.

**Wishlist (every page):** visitors can save items with a heart button on:

- stay cards and the stay details dialog
- map place cards
- "More to explore" cards
- the hero events calendar and `/events`

The heart in the nav shows a count and opens a drawer of saved items grouped
by type. Each item jumps to where it lives on the site, e.g. it opens the
stay's details or focuses the place on the map. `/wishlist` shows the full
list, with filters, "Clear all" with undo, and a share link
(`/wishlist?items=stay:…,place:…`). When someone opens a shared link, they
can save all the items to their own wishlist.

Saved items live in the visitor's `localStorage` (`lib/wishlist.ts`), synced
across tabs. No account is needed and nothing is sent to a server. Items are
looked up in the current content, so edits from the demo editor show up.
Items removed from the site are shown as "no longer listed".

**Accessibility menu (every page except `/admin`):** a button bottom-left, or
Alt/Option + A, opens a panel (`components/a11y/AccessibilityWidget.tsx`) with:

- **Profiles:** one-tap presets for seizure-safe, vision-impaired, ADHD,
  dyslexia, cognitive and keyboard use.
- **Content:** text size 80–150%, highlight titles or links, the OpenDyslexic
  font, letter spacing, line height, bold text and text alignment.
- **Colour:** high contrast, dark contrast, monochrome, and low or high
  saturation.
- **Orientation:** stop animations (CSS, GSAP reveals, Motion and video
  autoplay), hide images, a reading guide or mask, a big cursor, a strong focus
  outline, and click-to-hear text to speech (the browser's built-in speech).

Settings are classes on `<html>` (styles at the end of `globals.css`), saved
in `localStorage`, and restored by a tiny inline script before the first
paint (`lib/a11y-apply.ts`). These tools help visitors but don't replace an
accessible site; keep `/legal/accessibility` up to date.

**Business Info (`/business-info`):** combines wildwoodsnj.com's Business Info
and Convention Center pages on one page.

- **Business Info** comes first: marketing-partner perks and the Promote,
  Administration, Do Business With Us and Press Room cards.
- **Convention Center** follows:
  - the facility intro and key figures;
  - the Plan, Attend, Resources and Get to Know Us cards;
  - the Housing Bureau section on convention accommodations;
  - client names;
  - upcoming events, as listed on the official site with the date they were
    read;
  - a "Give us a ring" banner.

Content lives in `data/business.ts`, photos in `public/images/business/`, and
detail links open the official pages. "Business Info" in the main nav links to
this page, and a floating switcher on the page moves between the two parts.
Any nav link can also become a dropdown by giving it `children`
(`components/navigation/NavDropdown.tsx`, editable under Admin → Navigation &
footer). None of the default links uses one.

**Events calendar (`/events`):** the official Wildwoods calendar (58 events,
October 2026 – January 2027, read from wildwoodsnj.com/events-calendar):

- **Calendar:** a month view of the days that have events, four day cards to a
  row (three on small tablets), or a day-by-day list, which phones always get.
  It has month navigation, search and a "Free events" filter.
- **Event details:** each event opens in a popup with the official description
  and photo, links to the organiser's site and the official page, and can be
  saved to the wishlist. Links like `/events#ev-<id>` open an event directly.
- **"Book your stay now" card:** sits beside the calendar on wide screens and
  above it on smaller ones. It takes dates, guests and area; Search opens the
  homepage stays section filtered by area and guests. Dates are for planning
  only, because listings are samples. "Stay for this event" fills in an
  event's dates.
- **Signature events** follow below the calendar.

Data lives in `data/eventsCalendar.ts` and photos in `public/images/events/`,
with the date the calendar was read shown on the page.

**About, Visitor Information and Contact:** facts come from the matching
wildwoodsnj.com pages, rewritten in our own words.

- **`/about`:** the island, a history timeline, awards and future plans
  (`data/about.ts`).
- **`/visitor-information`:** directions, getting around, parking, beach rules,
  biking, boating and an FAQ (`data/visitorInfo.ts`). The AI guide reads the
  same file.
- **`/contact`:** the visitor line, a Convention Center map and a directory of
  local numbers (`data/contact.ts`). There is no message form yet, because it
  needs an inbox or service to send to.

Fares, hours and phone numbers show the date they were read. Re-check them each
season. All three pages are in the main nav.

Supporting routes: `/guide` (the QR destination), `/events`, `/wishlist`, `/credits`,
`/legal/privacy|terms|accessibility` (placeholders) and a branded 404.

## Admin analytics dashboard (`/admin`) — UI preview

An internal analytics area with nine pages: Overview, Visitors & Traffic,
Customer Retention, Inquiries & Leads, Service Analytics, Customer Journey,
Cohort Analysis, Reports and Settings. It has a collapsible sidebar, global
filters (date range incl. custom, previous-period comparison, service), CSV
export of each page's main table, a customer profile drawer, and charts built
with Recharts.

**It is UI only.** Everything runs on a deterministic demo dataset generated in
the browser (`lib/admin/demoData.ts`, ~15,000 visitors with steady growth, Sep 2025 – Oct 2026)
and is labeled "Demo data" on every page. Metrics come from pure aggregation
functions in `lib/admin/analytics.ts` (no hard-coded numbers), so swapping the
dataset for real queries later keeps the UI unchanged. Not included yet:
database/Prisma schema, API routes, the tracking script and authentication —
**add admin sign-in before deploying `/admin`** (it's `noindex` but otherwise
open). Settings lists the environment variables a live setup will need.

Definitions used throughout: *new visitor* = first recorded visit in the
period; *returning visitor* = active in the period, first visit before it;
*inquiry conversion* = unique visitors with an inquiry ÷ unique visitors. A
returning visitor (same browser ID) is distinguished from an identified
customer (someone who submitted their details).

The dashboard reuses the site's brand palette plus a neutral gray scale
(`--color-gray-*` in `globals.css`); the visitor-facing AI chat button is
hidden under `/admin`.

## Homepage editor (`/admin/content`) — demo

A content editor under **Website → Homepage editor** in the admin sidebar.
Everything on the homepage can be changed or deleted from it:

- **Homepage layout**: reorder sections, or hide them (hidden sections also
  drop out of the menu).
- **Hero & events**: headline, intro, buttons, calendar on/off, and the
  calendar's events.
- **Trip planner**, **Closing banner**: headings, text and buttons.
- **Map & places**: section copy and every map place (category, area,
  photo, coordinates).
- **Things to do**: the category cards (image, title, description, link,
  alt text).
- **Places to stay**: section copy and the sample listings (list order is
  the "Recommended" sort).
- **Photo strip & QR**: strip photos and the pocket-guide card text.
- **Navigation & footer**: menu links and buttons, footer text and link
  columns.

Lists support add, edit, delete (with undo), bulk delete, reorder and search.
Images can come from the site's photo library or be uploaded. Headings use
`*asterisks*` for the script-style highlighted words, with a live preview.
Every page has "Restore original", and the layout page has "Reset all demo
edits".

**How the demo works:** edits are saved to the browser's `localStorage`
(`lib/cms/store.ts`) and read back by the homepage. Changes appear right
away, including in other open tabs. Nothing is sent to a server. Other
visitors, site search, the AI guide and the `/events` and `/guide` pages
still use the original content in `data/`. Uploads are resized to 1280px,
but browsers allow only about 5 MB per site.

To make it real, replace `read`/`write` in `lib/cms/store.ts` with calls to a
CMS or database (and add sign-in). Components only use `useCms`,
`useContent`, `saveContent` and `resetContent`. Defaults live in
`lib/cms/content.ts`.

## Configuration

All team-supplied values live in `lib/site.ts`, fed by the environment variables
in `.env.example`. Anything left blank is hidden or clearly labeled, never
guessed:

| Item | Behavior when not configured |
| --- | --- |
| Logo (`NEXT_PUBLIC_LOGO_SRC`) | Official logo in `public/brand/` (see `public/brand/README.md`) |
| Site URL / QR target | QR uses the current browser origin + `/guide` and notes when it's a local address |
| Social profiles | Footer and `/contact` link to the official profiles (data/contact.ts); set the env vars to override |
| Contact details | Hidden in the footer; `/contact` shows the official visitor line from `data/contact.ts` |
| Legal URLs | Link to local placeholder pages |
| Map tiles | OpenStreetMap community tiles (switch to a keyed provider for production) |
| Newsletter webhook | Sign-ups validated but not stored; UI says "preview mode" |
| `ANTHROPIC_API_KEY` | AI guide panel opens but explains it isn't connected yet |

## Content and data

Content is separated from presentation in `data/`, so each file can be swapped
for an API later:

- `data/attractions.ts`: areas and points of interest. Coordinates were looked
  up from OpenStreetMap and are labeled approximate in the UI. Confirm
  descriptions with venues before launch.
- `data/accommodations.ts`: **sample listings only.** Names, prices and ratings
  are fictional and are labeled "Sample" everywhere they appear. Replace with a
  booking or partner feed that matches the `Stay` type.
- `data/itinerary.ts` + `lib/itinerary.ts`: activity library and the
  deterministic local generator.
- `data/events.ts`: signature events shown in the hero calendar and on
  `/events`, described by month/season only. Replace with the official events
  feed for real dates.
- `data/gallery.ts`, `data/media.ts`: gallery content and the image registry,
  including alt text and licence credit for every photo.
- `data/search.ts`: the site search index, built from the files above.

## Media

All photography is real Wildwoods imagery from Wikimedia Commons (public domain,
CC0, CC BY and CC BY-SA). Credits are listed on `/credits`, which nothing links to at the
moment; the CC BY and CC BY-SA photos need their credit shown somewhere visitors can find it.

- **Hero video** (`public/media/hero/wildwoods-hero-1080.mp4` ~5.9 MB and
  `wildwoods-hero-720.mp4` ~2.7 MB for phones) is the team-supplied
  `public/1920x1080.mp4`, trimmed before its fade to black, muted and
  re-encoded (H.264, fast start). To swap it, re-encode the new file the same
  way, regenerate `wildwoods-hero-poster.webp` from its first frame and update
  `heroVideo` in `data/media.ts`. Keep key subjects near the centre so the
  portrait crop on phones still works.
- **Panoramas** (`public/images/panoramas/`) are wide crops of standard photos,
  labeled in the viewer as "not a 360° capture". `PanoramaScene.kind` is
  reserved for real 360° media; true equirectangular rendering would need a
  WebGL viewer (e.g. three.js), loaded only when that tab opens.
- **Logo**: the official Wildwoods logo plus a light variant for dark
  backgrounds and a square mark/favicon. See `public/brand/README.md`.

## Animation system

- GSAP owns scroll storytelling (`lib/animation.ts`, `components/animation/*`):
  masked line reveals via SplitText (`data-split`), batched entrances
  (`data-reveal`), parallax, the hero intro and the gallery filmstrip. Everything
  runs inside `useGSAP` + `gsap.matchMedia()`, so it cleans up on unmount and is
  skipped under `prefers-reduced-motion`.
- Motion for React handles UI state: menus, dialogs, tabs, filters and the
  magnetic buttons (fine pointers only). The two never animate the same element.
- `ScrollRefresh` recalculates ScrollTrigger when the page height changes
  (itinerary results, filters, "show more").
- Content is never hidden without JavaScript: reveals only start once JS runs,
  and the hero intro has a CSS fallback.

## Project structure

```text
app/            routes, layout, global styles, /api/newsletter
components/     navigation, hero, itinerary, explore, stays, gallery, cta,
                footer, layout, animation, ui, brand
data/           content and sample data
lib/            site config, animation setup, hooks, itinerary generator, utils,
                cms/ (editable homepage content + demo store), admin/ (dashboard data)
public/         images, hero media, brand assets, og-image.jpg   




```
