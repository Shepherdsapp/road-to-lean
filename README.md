# Ascend

Pavi's levelling fitness tracker (it used to be called Winter Arc; the 85-day season inside it is still the Winter Arc).
Search what you ate in the built-in UK menus and foods or the online databases, or type quick commands like
“drank 750ml”, “weighed 88.6” or “lat pulldown 60kg 3x10”. Food logging no longer uses Claude. Your habits become
quests, XP, ranks, bosses and secret heroes, and every day of the arc a different character from Pavi's own anime art
stands on Home and in the Body tab, wrapped in a blazing aura of their own colour.

**Version VF (Ascend, the final version) · data version 10.** The arc runs **Thu 8 Oct 2026 to Thu 31 Dec 2026** (85 days), from **90.5kg** to a
goal of **79kg**.

**The app is `index.html` plus its pictures in `art/`.** The rest of this folder is its source and its tests.

| File | What it is |
|---|---|
| `index.html` | The app (about 700 KB). Built from `src/` by `node build.mjs`. **Upload this.** |
| `art/` | The 274 pictures (with Pavi's LUCK piece), written by the build: the AI-upscaled, twice-as-sharp versions from `art_hd/` where they exist, otherwise `art400/`. Since v17 they are separate files: the page opens about twice as fast and uses far less memory, and the phone keeps every picture after the first open. `art/t/` holds a grid-sized copy of each boss, weapon, hero and power (from `art_thumb/`), so the Bosses and Armoury tabs open without decoding 160 full-size pictures. **Upload this folder** whenever the build changes it. |
| `foods.json` | About 7,200 generic foods per 100g (USDA FoodData Central, via the tempo-food-db package) plus about 620 foods copied from MyFitnessPal's database (`data/mfp/`: Sri Lankan and South Indian dishes, UK supermarket products, takeaways, protein products), written by the build. The app fetches it once and keeps it offline. **Upload this too.** |
| `data/chains/` | The UK chains' own published figures, one file per chain with its source and date (Greggs, KFC, Five Guys, Domino's). The build puts them inside `index.html`. To add a chain, add a file in the same format and rebuild. |
| `sw.js` | Lets the app open with no signal, and keeps every picture and the food list on the phone. **Upload this too**, every time `index.html` changes. |
| `manifest.json`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `zxing.min.js` | Home Screen icon (V19: the orange Rank-up chevrons, drawn from `src/brand/icon.svg` by `node tools/icons.mjs`), install details and the barcode reader. **Upload the three icons again in V19.** |
| `worker/worker.js` | The System: a Cloudflare Worker for food search (FatSecret, CoFID, Open Food Facts), InBody photo reading, the Apple Health inbox, the cloud copy and (V19) the iPhone reminders. **Changed in V19:** paste it into Cloudflare, add the FatSecret secrets and a Cron Trigger (below). |
| `hosted/winter-arc.html` | The same app built to live inside Claude (no GitHub, no Cloudflare). |
| `src/` | Source: `core.js` (every rule), `app.js` (screens), `intro.js` (the opening: Sae Itoshi's and Natsu's cards), `aura.js` (today's character and their aura), `hosted.js`, `styles.css`, `tests.js`, `index.src.html`, `brand/icon.svg`. |
| `art400/` | The source of the 273 pictures (83 bosses, 83 weapons, 11 heroes, 11 powers, and in `art400/a/` the 85 daily characters, numbered as in Pavi's list). `art400/unused/` holds the 14 that belonged to the seven bosses removed in v14. |
| `test/` | The tests (see the end of this page). |

No key, passcode or Worker address is written anywhere in this folder or in the page. They live only in your
Cloudflare account and in the storage of the device you type them into.

### V21

- **The opening is a video.** The live opening is recorded frame by frame at the iPhone's full resolution, 60 frames a
  second (`tools/record-intro.mjs`, `tools/encode-intro.sh`, files in `media/`), and the app plays it with the phone's
  video chip, so it is smooth every time. HEVC for iPhones, H.264 as a spare; the phone keeps the one it plays. If it
  cannot play (Low Power Mode, or the first open after an update before it has downloaded) the live opening runs instead.
  The page inside Claude keeps the live opening.
- **Heroes, hero powers and weapons are your original pictures again**, with no AI. Their Armoury tiles stay filled:
  the whole picture on a blurred copy of itself, made from the original by plain resizing.
- The version label reads V21.

### VF, update 2

- **Weapon, power and hero pictures:** every Armoury tile is now filled. Pictures that are not square sit whole and sharp
  on a blurred, darkened copy of themselves instead of floating in black bars (made at build time by `tools/frame.py`,
  so it costs the phone nothing). The weapon, power and hero sheets do the same. Heroes and hero powers are AI-upscaled
  four times (capped at 1,440px) and weapons three times, the same way as the aura characters (`art_uhd/`). V21 went back to the original pictures.
- **Opening:** the Bible verse is gone from the end (it could not be read in time); the Rank-up icon is bigger and sits
  exactly in the middle of the screen, where the rays and rings burst from. The first card now waits for its picture
  and for the app to finish starting behind it, so it flies in without a stutter.
- **Gym-only challenges:** a boss challenge that needs a pull-up bar (Dead hang, Lat activation) is only set on a gym day.
  On a rest or football day the same boss asks for the home version instead (Farmer carry, Doorway rows).
- **Armoury:** the tiles come in blocks of eight and a block off screen is not drawn until you scroll to it, so the tab
  opens and scrolls more lightly. Nothing about the look changed.

### New in VF (the final version)

- **The full opening every time** (it no longer shortens after a few opens), and the character's aura waits for it to
  finish, so it starts at full sharpness.
- **Sharper characters:** the 85 daily characters are AI-upscaled to three times their original size (`art_uhd/`), drawn
  at the iPhone's full 3× resolution on Home, and the aura no longer stays soft after a busy moment: it climbs back to
  full sharpness as soon as the phone keeps up. A touch more brightness and colour on the characters.
- **More vibrant:** every dark theme's cards carry their own colour with a lit edge and a soft glow; buttons, tiles and
  quest icons are richer; Inferno is warmer ember instead of brown. Text colours are unchanged and still pass the
  4.5:1 readability check.
- **Bedtime 10–11pm:** the Lights out quest reads "In bed 10–11pm" (an old 9:45pm setting moves to it).
- **FatSecret check:** ⚙️ → Test connection now says whether FatSecret really answers and, if not, shows the Worker's
  internet address to approve in FatSecret → IP Restrictions. Needs the new `worker.js` (version 7).
- **Smoother opening and tabs (same quality):** the light rays, nebula, flashes and shock rings are drawn once and then
  only faded, turned or scaled, so the phone never repaints the whole screen mid-scene; sparks are stamped from
  ready-made glows; both cards are decoded before they turn over; each scene is timed to the screen's own frames; and
  syncing, picture caching and the food list wait until the opening is over. Switching tabs builds the new page first
  and brings the aura in one frame later, with a slightly quicker slide.

### New in V19

- **The opening:** two 3D playing cards. Sae Itoshi (the ten, pink aura) flips in and bursts pink, is thrown aside in a
  flash, then Natsu (the ace, fire) flips in, ignites and explodes into the Rank-up icon and ASCEND. The full version on
  the first three opens on a device, a short one (both cards together) after that. Tap anywhere to skip.
- **About 20% brighter** dark themes, and the new orange Rank-up icon on the Home Screen and in the header.
- **Quick add** (just the calories, and protein/carbs/fat if you know them), **My recipes** (add a whole pot once, say
  how many portions, log a plate in one tap) and **＋ Add on every meal** of the Log tab, like MyFitnessPal.
- **iPhone reminders:** water every 2 hours from 9am to 9pm when you're behind on 3L, protein checks at 4pm and 8pm, and
  a nudge at 1pm if nothing is logged. ⚙️ → Reminders.
- **More food:** about 620 MyFitnessPal foods (Sri Lankan and South Indian dishes, UK supermarket and takeaway items,
  protein products) and Domino's official per-slice figures.

### iPhone reminders (V19)

They come from your Worker, so it needs three things: the **new worker.js**, the **`SYNC` KV binding** you already use for
the cloud copy, and a **Cron Trigger**: Worker → **Settings → Triggers → Cron Triggers → Add** → *Every 30 minutes*
(`*/30 * * * *`) → **Add**. The Worker makes its own signing keys the first time, so there are no new secrets.
On the iPhone (iOS 16.4 or later) open Ascend **from its Home Screen icon** → ⚙️ → Reminders → **Turn on
notifications** → Allow → **Send a test**. The Worker reads your cloud copy every 30 minutes and sends a reminder only
when you're behind, at most once per slot.

### Food data (V18)

Search looks in this order, all at once: **your own foods** → **UK menus & foods built into the app** (the chains' own
published figures, then generic foods per 100g; instant and offline) → **online databases through the System**: the
UK government's CoFID database (when a `COFID_KEY` is set), **FatSecret** (2.3 million foods incl. UK restaurants) and
**Open Food Facts** (packaged products and barcodes). Nothing is sent to Claude. Claude is used only to read InBody
screenshots.

**Cloudflare secrets for food search** (Worker → Settings → Variables and Secrets → Add → type *Secret*):

| Name | Value |
|---|---|
| `FATSECRET_ID` | your FatSecret Platform API Client ID |
| `FATSECRET_SECRET` | your FatSecret Platform API Client Secret |
| `COFID_KEY` | optional: a CoFID API key from the Quadram Institute (email fn-nbri@quadram.ac.uk) |

FatSecret only answers from internet addresses approved in your FatSecret account (*IP Restrictions*). If it refuses,
the app shows the exact address under “Online databases” in the food search: add it there. On the free Basic plan the
UK-only results are not available, so FatSecret searches its whole database.

---

## The plan, as the app applies it

| | |
|---|---|
| Dates | Thu 8 Oct to Thu 31 Dec 2026, 85 days, shown as weeks 1 to 12 |
| Weight | 90.5kg start, 79kg goal. Checkpoints: 87.4kg on 1 Nov, 83.4kg on 1 Dec, 79.5kg on 31 Dec |
| Calories | 1,600 Monday to Saturday, 1,900 Sunday. Never below 1,450: there is no setting that lowers it |
| Steps | 10,000 on gym and football days, 15,000 on rest days. A logged shortfall is carried to the next day, never past 17,000 |
| Week | Mon Push, Tue Legs, Wed rest, Thu rest, Fri football, Sat Pull, Sun rest |
| Deloads | 26 Oct to 1 Nov and 7 to 13 Dec, at 60% of your usual weight |
| Reviews | Every 14 days: 22 Oct, 5 Nov, 19 Nov, 3 Dec, 17 Dec. 0.6 to 0.9kg a week: change nothing. Over 1.1kg: +150 kcal. 0.3 to 0.5kg: −100 kcal or +1,500 steps. Under 0.3kg: −150 kcal and +1,500 steps |
| Daily bosses | 83, one a day from 8 Oct. Each can be beaten on the day it arrives or the day after. The last arrives on 29 Dec and can still be beaten on 30 Dec. 31 Dec has no boss |
| Today's character | 85 characters, one a day from 8 Oct to 31 Dec, each exactly once, in an order drawn at random for your save (see below) |
| Secret heroes | One for every whole kg down on the scale: the first weigh-in at 89.5kg or less frees the first, 79.5kg the eleventh. It counts the moment you weigh in, a freed hero stays freed, and correcting a mistyped weigh-in re-works them. Heroes won under the old weekly rule (before v16) are kept |
| Penalty Quests | Gone from v16. A missed Daily Clear just ends the streak. Penalty Quests already done keep their XP |
| Look | ⚙️ → Look: your own profile picture (from Photos, cropped to a circle), 13 themes (nine dark including Blue Lock, four light: Daylight, Blossom, Matcha, Lilac), Glass cards (extra see-through), and Puzzle pieces (glowing Blue Lock pieces drifting up; this was the snowfall switch) |
| Effects (v18) | The v16 look (frosted cards, glows, cards sliding in, the aura drawn round the character) with: glowing puzzle pieces bursting from every tap and streaming out of every finished quest; a gold puzzle piece with your level on it for a level-up; Pavi's own gold LUCK piece for a Daily Clear. Everything animated is drawn as fast as the screen refreshes, the aura at up to twice screen sharpness. The pictures are AI-upscaled to twice their resolution |
| Aura tab | Today's character large, and a collection of every character met so far (none still to come). Awards are now in Stats |

Nothing logged before 8 Oct or after 31 Dec earns XP, streaks, awards, bosses or heroes. It is still saved.

---

## 1. Put the app on GitHub Pages

1. github.com → your **road-to-lean** repository (or **New repository**, Public, if you are starting again).
2. **Add file → Upload files**. Drag in `index.html`, `sw.js`, `foods.json` and the `art` folder (first time, and in V19:
   also `manifest.json`, the three icons and `zxing.min.js`). **Commit changes**.
3. First time only: **Settings → Pages → Deploy from a branch → main / (root) → Save**.
4. A minute or two later it is live at `https://<your-github-name>.github.io/road-to-lean/`.

## 2. The Cloudflare Worker (the System)

VF changes `worker.js` (the FatSecret check): paste the new one into Cloudflare (Edit code → select all → paste → Deploy), add the FatSecret secrets above if you haven't, and add the Cron Trigger for reminders. To check: open the app →
⚙️ → **Test connection**. If no line mentions "an older version", it is current.

Setting it up from nothing:

1. dash.cloudflare.com → **Workers & Pages → Create → Create Worker** → give it a name → **Deploy**.
2. **Edit code** → delete everything → paste all of `worker/worker.js` → **Deploy**.
3. Worker **Settings → Variables and Secrets**:

   | Name | Type | Value |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | Secret | your key from console.anthropic.com |
   | `APP_KEY` | Secret | a long passcode you make up (20+ characters), used for nothing else |
   | `ALLOWED_ORIGINS` | Text | `https://<your-github-name>.github.io` |

   Optional: `MODEL` (default `claude-haiku-4-5-20251001`), `WEB_MODEL`, and the daily ceilings `LIMIT_PARSE` (120),
   `LIMIT_SCAN` (12), `LIMIT_LABEL` (30), `LIMIT_WEB` (8).
4. **Storage for the cloud copy and Apple Health:** Workers & Pages → **KV** → **Create namespace** (any name). Then
   the Worker's **Settings → Bindings → Add → KV namespace** → variable name **`SYNC`** → pick the namespace → Deploy.
5. Open `https://<your-worker-address>/health`. You should see `"auth":true,"kv":true,"push":true,"version":7`.

Set a monthly spend limit at console.anthropic.com. Each food log is one short Claude Haiku call.

## 3. On your iPhone

1. Open the app's address in **Safari** → Share → **Add to Home Screen**. Open it from that icon from then on.
2. ⚙️ → paste the **System URL** (your Worker address) and **App key** → **Save** → **Test connection**. Every line
   should be blue with no ⚠.
3. ⚙️ → **Diagnostics**: every line should say PASS (two of them check today's character and all 85 pictures).

**Updating an iPhone that already has the app:** open it with signal, wait ten seconds, close it fully (swipe it
away), open it again. ⚙️ should now end with "Ascend VF · data v10". For the new icon and name, delete the old Home Screen icon and add it again from Safari. Your logs are never removed by an update. v16 only adds to your save: a place for
your profile picture, your theme, and the date Penalty Quests stopped.

## 4. On a laptop

Open the same address in Chrome, Edge or Safari. ⚙️ → enter the same System URL and App key → Save. The laptop loads
your cloud copy by itself. Everything works with a mouse and keyboard: Enter confirms, Escape closes a sheet. In
Chrome or Edge the address bar offers **Install** if you want it as its own window.

## 5. Or: inside Claude, with nothing to set up

`hosted/winter-arc.html` is published as a Claude artifact. Opened inside Claude it keeps your data in your Claude
account and uses Claude on your own plan for food logging and photo reading. No GitHub, Cloudflare or key. It cannot
reach the food database, scan barcodes, look figures up online or receive Apple Health data; everything else is the
same app. The two versions keep **separate** data, so pick one for the arc.

---

## Today's character

Pavi's 85 characters (his own art, from `AA.xlsx` and `AA_Pic.pdf`) each have the aura colour listed next to their
name. Every day of the arc one of them stands in the player card on Home and, larger, at the top of the Body tab, with
an aura pouring off them like the Super Saiyan picture: flames streaming upward, white-hot next to the body, a burst of
light behind, speed lines, dark shards, lightning at the edges and rising sparks. Very dark colours (navy, black, blood
red) keep their own dark flame with a bright edge of the same colour so they still show. Tap the character in the Body
tab for a surge of power.

- **One a day, each once.** The order is drawn at random for your save, so it is a surprise, but it is the same on your
  phone, your laptop and inside Claude, all day, after a reload or a backup. Nothing new is stored or synced for it.
- **Before 8 Oct** day 1's character is shown; **after 31 Dec** the order goes round again.
- **Battery:** it only draws while it is on screen and the app is open. With reduced motion on (⚙️ → Feel, or the
  iPhone's own setting) it holds one still frame. A phone or browser without WebGL shows the picture with a glowing CSS
  aura instead.
- The Body tab keeps all your numbers (weight, body fat, lean mass, V-taper, lost, goal date) and the muscles you
  trained this week; tap a muscle for its exercises. The 3D hologram, its body-shape sliders and the 3D engine are gone.

## InBody and Apple Health

Your 7 Sept 2026 scan is built in. Add one a week (orb → InBody scan): from screenshots, typed in, or automatically
from Apple Health with an iPhone Shortcut (⚙️ → **Set up iPhone auto-sync** shows the exact steps and your inbox
address). A scan dated inside the arc earns XP, one a week.

## Your data

- Saved on the device at once, and (when connected) in your cloud copy a second or two later.
- ⚙️ → **Export backup** saves everything as a file. **Import backup** brings one back.
- ⚙️ → **Restore an earlier version** lists the last 3 copies replaced on this device and the versions the cloud keeps
  (the last copy of each day for 30 days, the 5 most recent, and any copy deliberately replaced).
- If two devices have changed apart, the app asks which to keep. The other copy is kept, not thrown away.
- A save from the earlier 1 Oct or 7 Oct start is moved to the 8 Oct start the first time v14 or later opens it: every logged
  day is kept, and XP, bosses, heroes and awards begin again from day one.

## Changing the app

Edit files in `src/`, run `node build.mjs`, then run the tests. If saved data changes shape, raise `STATE_VERSION` in
`src/core.js` and add a step to `migrate`. When `index.html` changes, raise `VERSION` in `sw.js` so devices fetch it.

## Tests

| Command | What it checks |
|---|---|
| `node test/run-core.js` | 116 logic checks (the same ones run in the app under ⚙️ → Diagnostics) |
| `node test/run-worker.mjs` | 24 checks of the Worker and the offline worker, with stand-ins for storage and Claude |
| `node test/e2e.mjs` | 118 browser tests (speed budgets included) of the built `index.html` in Chromium at iPhone, iPad and laptop sizes, talking to the real Worker code, including the whole 85-day arc played day by day for three people and every one of the 85 auras checked for its colour |
| `node test/hosted.mjs` | 14 browser tests of the Claude-hosted build |
| `./test/webkit/run.sh` | The built app opened in WebKit (the engine Safari is built on) at phone and laptop sizes: 64 views checked for errors, anything wider than the screen, and today's character showing. Needs `gir1.2-webkit2-4.1`, `python3-gi` and `xvfb` |
| `node test/shots.mjs` | Screenshots of every tab at eight sizes, for looking at |
| `./test/all.sh` | All of the above, one after another |

The browser tests need Playwright with Chromium. They use ports 8123 and 8124: never run two at once. The full browser run takes about 80 minutes, most of it the three day-by-day seasons.

## V22 · OPERATION 79.9 (13 Nov – 31 Dec 2026)

A season layered on top of the existing data (nothing is reset; days before 13 Nov keep their old targets).
86.5 kg → 79.9 kg by the 31 Dec weigh-in. Max 1,450 kcal on diet days (under 1,300 is too little), protein 150–160 g,
Iceland 9–13 Dec at maintenance, 21 Dec max 1,700, 25 Dec max 2,100. Home shows the 79.9 tracker (judged on the weight
logged, with the 7-day average beside it), the deficit bank, a seven-tick checklist, an 8pm "still open" nudge, a Sunday
review and a verse reference for each day. Gym burn is by level (175 / 275 / 325), football by minutes and effort,
incline walk 7 kcal a minute. Unbeaten bosses were redrawn onto the remaining days; the remaining heroes all unlock by 80.0 kg.

Build: `node build.mjs` (from `src/`). Tests: `node test/run-core.js` and `node test/op-tests.js`.
The worker (version 8) adds the 8pm phone nudge; paste `worker.js` into Cloudflare to get it.

## V23 · fewer screens (14 Nov 2026)

The Quests and Armoury tabs are gone, so the dock holds six tabs instead of eight and the app has two fewer
screens to build. Nothing was lost:

- **Today's session** and the **calisthenics trials** moved — the session to Home, under the checklist, and the
  trials to the Bosses screen, with the heroes and the roster.
- **Weapons and hero powers** are now a dropdown inside the boss or hero itself: tap a boss you have beaten and
  open *Weapon taken* to see the picture whole and full size, the way the Armoury showed it. The hero sheet's
  *Show power* button became the same dropdown.
- The Armoury used to draw 83 weapon tiles and 11 hero tiles every time it was opened, which is the main reason
  the app feels lighter.

## V24 · one-tap updates (14 Nov 2026)

Settings → **Update the app** fetches the newest page from GitHub Pages, stores it and reloads — no closing and
reopening, no second launch. It says *You already have the newest version* when there is nothing to get, and it
can't be fooled by the device's copy: every build now carries a stamp (`<meta name="build">`, a hash of the page
written by `build.mjs`), and the app compares the stamp it is running with the one on the server.

The service worker answers a `refresh` message from the app to do the fetching, so this works offline-safely: a
page that arrives part-way is never stored. A quiet check also runs a few seconds after the app opens, and offers
*Update ready · Reload* when the server has a newer build.

**Also in V24 — the screen no longer zooms.** The boss roster used `repeat(3,1fr)`, and a single tile with a wide
minimum could stretch one column to the full screen width, pushing the page about 36px wider than the phone; Safari
then let you pinch and the Bosses tab sat zoomed. The grids use `minmax(0,1fr)` now, every tab measures exactly the
viewport width, and the page is pinned: `maximum-scale=1,user-scalable=no` plus `touch-action:pan-y` on the body, so
it only scrolls up and down. Rows that genuinely scroll sideways (`.scroll-x`, `.nodes`) keep their own gestures.

## V25 · OPERATION 80.0 (2 Dec 2026)

OPERATION 79.9 is replaced in place by **OPERATION 80.0**: 85.4kg on Sat 28 Nov to **80.0kg on Thu 31 Dec**.
Everything logged, every boss beaten and every hero freed is kept; `ensureOp` now upgrades a running season
(`s.op.v` 1 → 2) instead of only starting one.

- **Bank restarted** at 41,580 kcal (5.4kg of fat). Iceland is credited at about 500 kcal a day, so the diet days
  are not asked to carry the holiday.
- **Targets:** 1,450 kcal (floor 1,300), 170g protein, fat under 50g, fibre 25g+, 3L water. One treat of 150 kcal
  or less, **football days only**.
- **Burn:** base 1,900, 35 kcal per 1,000 steps, football 700/hour, gym 240 for the weights plus 7/min incline —
  about 450 for a session with a 30-minute walk.
- **Week:** Sun/Mon/Sat gym (13k steps), Tue and Fri football (10k), Wed/Thu rest (18k).
- **Special days:** Iceland 8–13 Dec at ~2,300 with no weigh-in until home; 21 Dec is a normal diet day; Christmas
  Day is the only cheat day, at 2,200.
- **Checkpoints:** 5 Dec 83.8 · 8 Dec 83.3 · 14 Dec 83.0 · 21 Dec 81.7 · 24 Dec 81.2 · 26 Dec 81.5 · 31 Dec 80.0.
- **Bosses:** every one still standing goes back in the draw, spread over the days to 31 Dec with none during
  Iceland, and **every challenge drops to its easiest level** (`duels.op.easy`). Nothing returns harder any more.
- **Heroes:** those already freed stay freed; the rest are spread from 85.4kg so the last frees at 80.1kg.
- **A line of motivation a day** on Home (`OP_MOTIVE`, lined up with the calendar).
- **The verse card** now carries the reference and opens the full passage in the NIV. The NIV is copyrighted, so
  the app does not reproduce its text, and the summary written in our own words has been removed.

## KAIZEN · Agent: Ice (2 Dec 2026) — the final release

The app is renamed **KAIZEN** ("small improvement, every day") with a new logo, *The Climb*: a white peak against a
red rising sun on a red horizon. Home-screen icons (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`), the
manifest, the page title, the header mark and the splash all carry it. Storage keys are unchanged (`rtl_*`), so the
rename touches no saved data.

**Season (`s.op.v` 3).** `ensureOp` now upgrades any older season it finds — before this, `opStart` returned as soon as
*any* season existed, so the V25 change from OPERATION 79.9 to 80.0 never reached a phone that already had 79.9. On
upgrade every day before today is frozen with the targets it was judged by, so no past tick, streak, XP or level moves;
the new targets apply from today. Days from 13 Nov stay judged by the operation's checklist (`OP.judgeFrom`).

- **Deficit bank from 0.** It restarts on the day of the upgrade, sized from the latest weigh-in to 80.0kg at 7,700 kcal
  a kg (`s.op.bank`). Iceland is still credited at 500 a day.
- **Bosses.** Every boss not yet beaten — escaped or still to come — goes back in the draw from today to 31 Dec, none
  during Iceland. Each challenge drops to its *Ice* level (`DUEL_ICE`, about half the old easiest), and **no boss
  escapes any more**: once its day comes it waits until 31 Dec. Home shows three at most, then "N more waiting". The
  Bosses screen shows how many a day it takes to finish them all.

**Screens.** Home now reads: tracker → focus line → the few alerts that matter (penalty quest, eating too little today,
losing too fast) → today's numbers → checklist → bank → bosses → session → verse. Gone: the weekly boss, home abs &
supplements, and the stack of nags (hero proximity, weigh-in, steps not logged, yesterday under the floor, lean mass,
InBody due, photos due, fibre, strength drops, deload, fortnightly review). The **Stats tab is removed**; the title
picker moved to the bottom of Bosses. The dock is Home · Bosses · Log · ✚ · Body · Aura · Settings.

**Look and speed.** Cards no longer blur what scrolls behind them (that was the main scroll stutter on iPhone); they are
painted glass with stacked shadows instead. Every hero, boss and weapon picture carries a holographic foil (`.art>.ho`),
which sweeps once in an open sheet. The always-on shimmers, breaths and pulses on Home and Bosses are stopped. The
roster draws only what is on screen. The old 8-second card opening (and its 15 MB of video) is replaced by a 3.6-second
one built from transforms only: your latest freed hero between six of the bosses waiting for you, a frost line, then
the logo builds itself. The Bosses screen's roster grid was also closed in the wrong place since V23, which put the
trials inside the grid; fixed.

**Storage.** When the phone's storage is full, the three local backups now give way (oldest first) so today's data is
always saved.

Tests: `node test/run-core.js` (126) and `node test/op-tests.js` (48), including upgrades from 79.9 and from 80.0 with
XP, level, past ticks and every logged day checked unchanged.

## KAIZEN · Final Push (5 Dec 2026) — season version 4

The updated plan of Sat 5 Dec, built into the app. Opening the app (or Settings → Update the app) applies it once.

- **Bank** restarts at 0 from 82.8kg on 5 Dec: 2.8kg = 21,560 kcal, counted to 30 Dec. Still planned: Iceland 6 × 400, football 18 Dec 1,600, Christmas +300. The 18 normal days carry the rest: **~990 a day for 80.0, ~1,035 for 79.9**. A planned week banks ~7,780.
- **Targets**: 1,450 floor, protein 150g, fat <50g, fibre 25g+, 3L water, one treat ≤150 on football days only.
- **Week**: Sun legs + abs (after church), Mon chest/back/biceps, Tue shoulders/triceps/legs, Wed + Thu rest, Fri football, Sat upper. Gym days ~4k steps + 25 min incline (or no incline and ~11k); rest days ~16k (or 12k + 15 min incline); football 1.5h + ~10k. Sat 5 Dec is a rest day.
- **Burn**: weights ~200 (150/200/250), incline 10 kcal/min, football 700/hr. Days before 5 Dec keep the burn they were judged by (old rates stamped on their activities), so no past tick, XP or level changes.
- **Iceland** 8–13 Dec up to 1,900. **Christmas Day** up to 2,200, the only cheat day.
- **Checkpoints**: 5 Dec 82.8 · 8 Dec 82.4 ⚖️ · 14 Dec 82.1 (82.3–82.6 holiday salt is held, not red) · 20 Dec 81.3 ⚖️ · 21 Dec 81.1 · 25 Dec 80.6 · 26 Dec 81.0 (Christmas water) · 31 Dec 80.0 ⚖️ (27 Dec is also a weigh-in).
- **Status**: GREEN at/under the line. AMBER (≤0.3 over): +2k steps a day until back on the line. RED (>0.3 over): +2k steps and +20 min incline a day until back on the line. A missed diet day (logged, banked under 300): +5k steps next day.
- **Breakfast quest** is now "Protein breakfast" (30g+ before 10am, no yogurt) from 5 Dec; earlier days keep the yogurt-bowl rule.
- **Alerts**: debloat list the 3 days before each weigh-in, plain low-salt dinner before 7pm the night before, legs-hold-water note after football, limit-list warnings (takeaway, milk chocolate, biryani/fried rice >300g, parotta ×2) that never fail a tick.
- **Verses**: the five NIV verses Pavi chose (Hebrews 12:11, Galatians 6:9, Philippians 3:14, Philippians 4:13, Proverbs 25:28), one a day in full.
- **Look**: static glows on the season cards, big numbers, bars and dock; one opacity-only breathing halo on the tracker. Bosses and heroes left exactly as Agent: Ice drew them.
