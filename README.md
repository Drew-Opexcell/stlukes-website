# St. Luke's Lutheran Church Website

Christocentric marketing site for St. Luke's Lutheran Church (Richardson, TX). A
reskin/replacement of [stlukeslutheranchurch.org](https://stlukeslutheranchurch.org/),
built as a static site with content pulled live from a Google Sheet (same pattern
as `projects/reapp-website`).

## Structure

```
stlukes-website/
  index.html            homepage (hero, scripture, beliefs, worship, sermons, listen, events strip, pastor, visit, newsletter)
  im-new.html           I'm New (welcome statement, what to expect, beliefs, practical info, plan a visit + map)
  ministries.html       Ministries (by age & stage, gather & grow, serving & outreach, partners)
  about.html            About (mission + values, pastor, staff, leadership, ELCA)
  connect.html          Connect (contact details, prayer-request + contact forms, ways to connect)
  media.html            Media (sermons grid, Podbean podcast, Facebook Live, blog)
  events.html           full Events page (all events from the sheet)
  styles/site.css       all styles (navy/blue design system: Fraunces + Plus Jakarta Sans)
  scripts/site.js       fetches the sheet (CSV), renders sermons/events, swaps hero + pastor media
  assets/               real photos pulled from the old site (pastor, staff headshots, worship, outreach)
  admin/
    create_sheet.py     one-time provisioning of the content sheet (already run, kept for reference)
    HOW-TO-EDIT-CONTENT.md   editor guide for the non-techy maintainer
```

Shared nav + footer are inlined in each page (no build step). Nav: I'm New ·
Ministries · About · Events · Media · Connect, plus Give and Plan Your Visit.

## Run locally

Static, no build step:

```
cd projects/stlukes-website
python -m http.server 8000
# visit http://localhost:8000
```

## Source of truth (content)

Sermons, events, and the hero/pastor images & video are pulled live from one
Google Sheet, three tabs. Edit a cell, refresh the site, it's live. No deploy.

- **Sheet:** [St. Luke's — Site Content](https://docs.google.com/spreadsheets/d/1eQdi_cnIBEg2jKa5_eMP4ndlofyYtHKYhBT_W-izMEo/edit) — tabs: `media`, `sermons`, `events`
- **Editor guide:** [admin/HOW-TO-EDIT-CONTENT.md](admin/HOW-TO-EDIT-CONTENT.md)
- The sheet ID + tab gids are hard-coded in [scripts/site.js](scripts/site.js) under `SPREADSHEET_ID` and `SHEETS`. If the sheet is ever recreated, update those (the provisioning script prints a ready-to-paste block).

### What's editable vs. hardcoded

| Editable from the sheet | Hardcoded in the page (rarely changes) |
|---|---|
| Sermons (date, title, excerpt, link, video) | Hero headline + lede |
| Events (homepage strip + full page) | Scripture band quote |
| Hero background image **or** video | Beliefs section, worship card |
| Pastor photo | Service time, address, phone |

To make a hardcoded item editable later, add it to the `media` tab (or a new tab)
and read it in `site.js`.

## Content model

- **media** tab — key/value. Keys: `hero_image_url`, `hero_video_url`, `pastor_photo_url`. All optional; blank keeps the prototype default (gradient hero, placeholder portrait).
- **sermons** tab — `date, title, excerpt, link, video_url, featured`. Homepage shows the featured ones (up to 6). `link` opens the full message; if only `video_url` is set, the card says "Watch the message."
- **events** tab — `title, date, time, location, description, image_url, link, featured`. Homepage strip shows the first 3 with `featured = yes`; the Events page shows everything. Keep rows soonest-first (sheet order = display order).

Google Drive "share" links in any image field are auto-rewritten to the Drive
thumbnail endpoint so they render. Hero video must be a direct `.mp4`/`.webm`
link (not a YouTube page).

## Status / not done yet

- **All pages built.** Homepage, I'm New, Ministries, About, Connect, Media, and Events are done with migrated content from the old site. Staff headshots and the pastor photo are the real ones (verified mapped to the right people). Hero + pastor photo default to bundled assets and can still be overridden from the sheet `media` tab.
- **Forms need a one-time activation.** The Connect prayer-request + contact forms post to `https://formsubmit.co/churchoffice@stlukeslutheranchurch.org`. FormSubmit emails that address an activation link on the first submission; until someone clicks it, submissions won't deliver. Swap the address (or move to an Apps Script like reapp) if a different inbox is wanted.
- **Open items:** carry over LutherBot (their AI chatbot at `/lutherbot/`)? Confirm the leadership/Council roster is current and the giving + bulletin links. Events tab still holds 3 placeholder rows pending the real list.
- **Not deployed.** No host chosen yet (the live domain is on WordPress; going live is a cutover decision). Likely Netlify, matching opexcell.com. Note: photos in `assets/` are pulled from the old site as placeholders; swap for originals before/after launch.
- **Events are placeholders.** The `events` tab is seeded with three clearly-labeled example rows ("Example event — edit or delete..."). Replace them with St. Luke's real events.
- **Hero/pastor media blank** until real photo/video URLs are added to the `media` tab.

## Design

Navy/blue brand palette carried over from the old St. Luke's site (deep navy ink,
brand blue accents, brass for liturgical warmth, cool off-white base), Fraunces
serif display, Plus Jakarta Sans body, film-grain overlay, reveal-on-scroll,
double-bezel cards. All color lives in CSS custom properties at the top of
`styles/site.css` (`--ink`, `--clay` = brand blue, `--gold` = brass, etc.), so the
whole theme is tunable from one block. When extending, reuse the tokens and
patterns rather than introducing new ones.

## Features migrated from the old WordPress site

Feature/link parity so nothing the church relies on is lost:

- **Give** (nav + footer) → Vanco `secure.myvanco.com/YJY7/home`
- **Weekly Word newsletter** → live Mailchimp signup form (posts to their audience) + past-issues archive link
- **Watch & Listen** → YouTube channel embed link, "Where Spirits Come Alive" Podbean player, Facebook Live link
- **Google Map** embedded in the Visit section
- **Plan a visit** → their existing `visit.stlukeslutheranchurch.org/plan` tool
- **Contact** → office email `churchoffice@stlukeslutheranchurch.org` + phone
- **Socials** → church Facebook / Instagram (`stlukeslutherantx`) / X / YouTube (was incorrectly Pastor Linda's personal IG)
- **Bulletins** → their Google Drive folder
- **About the ELCA** → elca.org

Full content for the interior pages (mission, beliefs, Radical Hospitality welcome,
staff, leadership, every ministry, outreach partners, Great Achievers Preschool)
was pulled from the old site and is ready to build. See "Status."
