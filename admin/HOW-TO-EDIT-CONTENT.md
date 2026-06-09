# How to edit the website

The parts of the site that change &mdash; **sermons, events, and the main photos/video** &mdash; all live in one Google Sheet. Edit a cell, refresh the website, your change is live within seconds. No code, no deploying.

## Open the sheet

[St. Luke's &mdash; Site Content](https://docs.google.com/spreadsheets/d/1eQdi_cnIBEg2jKa5_eMP4ndlofyYtHKYhBT_W-izMEo/edit)

You need Editor access. Ask Drew to share it with your Google account.

The sheet has **three tabs** at the bottom: `media`, `sermons`, `events`. Click between them like any spreadsheet.

---

## Tab 1: events

Everything that shows on the **Events page** and the "What's coming up" strip on the homepage.

| Column | What goes here | Example |
|---|---|---|
| **title** | Name of the event. | `Christmas Eve Candlelight Service` |
| **start** | The date, and the time if it has one. `2026-12-24` for an all-day event, or `2026-12-24 17:00` (24-hour clock) for a timed one. The website builds the pretty "Saturday, June 13 &middot; 9:00 AM" label from this, so the date is always correct. | `2026-12-24 17:00` |
| **end** | Optional end time, same format. Blank means one hour after start (timed) or all day. | `2026-06-13 15:00` |
| **repeats** | Leave blank for a one-time event: it shows until its date passes, then drops off the site (re-add it next year when you plan it again). Use `yearly` only for events on the exact same calendar date every year, basically just Christmas Eve; those roll forward on their own and never disappear. | `yearly` |
| **location** | Where it is. Leave blank to hide the line. | `Sanctuary` |
| **description** | One or two sentences about it. | `A candlelit service of lessons and carols.` |
| **image_url** | Optional photo for the card. See "Photos" below. Blank shows a soft cross graphic instead. | `https://...` |
| **featured** | `yes` shows it on the homepage strip; `no` keeps it on the Events page only. | `yes` |
| **date** | Optional. Only used when **start is blank**, a plain-text label for an event with no firm date yet. | `This fall` |

**How it works.** Most events are one-time: put the real date in `start` and the site shows it until that day, then quietly removes it. Re-add or re-date it next year when you plan it again, which is what you already do for Easter, the Fall Festival, and anything whose date moves. Only mark something `yearly` if it lands on the exact same calendar date every single year. The displayed date is always built from `start`, so it can never be wrong, and events sort soonest-first automatically, so row order doesn't matter.

The homepage strip shows the **next 3** `featured = yes` events. The full Events page shows all upcoming events, soonest first.

> The sheet starts with a few example rows ("Example event &mdash; edit or delete..."). Replace them with your real events, or delete the ones you don't need.

---

## Tab 2: sermons

The "Recent messages" cards on the homepage.

| Column | What goes here | Example |
|---|---|---|
| **date** | Date of the message, written however you like. | `29 April 2026` |
| **title** | Sermon title. | `Love that Shows Up` |
| **excerpt** | A short teaser line, often the opening sentence. | `"I was at a conference last month..."` |
| **link** | Where the full message lives (Pastor Linda's site, a blog post, etc.). | `https://www.soulstorywriter.net/` |
| **video_url** | Optional. If there's a video and no written version, paste the link here instead of `link`. The card then says "Watch the message." | `https://youtu.be/...` |
| **featured** | `yes` to show on the homepage, `no` to hide. | `yes` |

Newest at the top. The homepage shows up to 6 featured sermons.

---

## Tab 3: media

The big photos and the optional hero video. This tab is **key / value**: don't add or rename rows, just paste links into the `value` column. Leave a row blank to keep the default look.

| key | Put in the `value` column | If blank |
|---|---|---|
| **hero_image_url** | A wide photo for the very top of the homepage (sanctuary, congregation, a cross). | Keeps the warm gradient background. |
| **hero_video_url** | A direct `.mp4` or `.webm` video link for a silent, looping hero background. Overrides the image if both are set. | No video. |
| **pastor_photo_url** | A portrait photo of Pastor Linda (taller than wide). | Keeps the placeholder card. |

> The hero **video** must be a direct video file link (ending in `.mp4` or `.webm`), not a YouTube page. A hero **image** can be any public photo link, including Google Drive (see below).

---

## Photos

Any photo field needs a public web link (something starting with `https://`).

Easiest options:

- **Already online** (Facebook, a photographer's gallery): right-click the photo &rarr; "Copy image address" &rarr; paste into the sheet.
- **Upload to Google Drive:** drag the photo into Drive, right-click &rarr; Share &rarr; "Anyone with the link," then copy the share link and paste it in. The site fixes Drive links automatically.
- **Upload to imgur.com:** free, no account. Drag the photo on, right-click the image &rarr; "Copy image address."

A good hero photo is **wide** (landscape), bright, at least 1600px across.
A good pastor photo is **portrait** (taller than wide), well-lit, head-and-shoulders.

---

## Common operations

### Add something
Click the empty row below the last entry and fill in the columns.

### Hide without deleting
On `sermons` or `events`, set `featured` to `no`. It stays in the sheet but drops off the homepage. (Events still show on the full Events page.)

### Delete permanently
Right-click the row number &rarr; **Delete row**.

### Re-order
Drag the row number up or down. Order in the sheet = order on the website.

---

## Notes

- The site caches nothing &mdash; every visitor sees the latest sheet.
- Each section loads on its own. If one tab has a problem, the rest of the site still works and that section shows a brief "temporarily unavailable" note instead of breaking.
- Don't rename the column headers in row 1 or the tab names &mdash; the site looks for them by name.
