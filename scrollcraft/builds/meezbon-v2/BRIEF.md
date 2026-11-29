# Meezbon.uz, landing variant 2 (`/v2`)

**Self-authored under explicit creative delegation.** The user was asked the eight
Step 0 questions (in Uzbek) on 2026-11-29 and answered "O'zing hal qil". Everything
below marked *Authored* is my decision; *Evidence* is taken from the project, the
product spec and the user's standing feedback.

## The eight topics

1. **Vibe.** *Authored:* "a neighbour's travel notebook, opened". Calm, warm, printed,
   exact. References: a Phaidon city monograph (type and plates on paper), the carved
   wooden doors of Samarkand mahalla courtyards, Kiarostami's long walks (patience,
   ordinary streets).
2. **Journey.** *Evidence (spec + v1 content):* pick a city → understand there are two
   ways in (meet hosts / post a request) → see the real people → browse cities →
   read guests (hidden while `GUEST_NOTES` is empty) → hosts are invited to join → footer.
3. **Energy curve.** *Authored:* quiet open, quiet middle, one held hush before the gate,
   the only loud moment is the gate opening, then settles to a warm, small close.
4. **Feeling + one moment.** See feeling curve and peak below.
5. **What no other site does.** *Authored:* the page has a real gate. You scroll and the
   door of Shohi Zinda opens in two leaves; the greeting "Marhamat, ichkariga." on it
   breaks in half with the door, and behind it are the hosts. The copy already talks
   about gates ("Darvoza ortidagi odamlar", "Darvozangizni oching"); v2 makes it literal.
6. **Distance from premium-minimal.** *Authored:* editorial. Paper ground, serif italic
   display, hairline rules, photo plates with crisp edges. No glass, no blur veils.
7. **One world or distinct scenes?** *Authored:* distinct chapters with hard cuts between
   grounds (paper → deep teal → paper → ink → teal). Not one continuous world.
8. **Assets.** *Evidence:* 25 photos in `public/images/loca/`, 6 host portraits, Feruza
   palette, Inter Tight + Source Serif 4. No generation (no approved spend). No alpha
   cutouts exist, so hero depth comes from physical photo plates (rectangular objects
   are honest cutouts), occlusion and type passing between them.

## Grammar

**Chaptered editorial, travel-journal variant ("daftar").** Unit = chapter on its own
ground, opened by a small roman-numeral intertitle; hard cuts, no crossfades.
- Nav: the shared `LokafyNavbar` stays (hard constraint) plus a margin **folio**
  (roman numeral + chapter name) that updates as chapters pass. Desktop only.
- Hero: a **title spread** on paper, not full-bleed media. Huge serif italic word,
  two photo plates, the city finder set as a line of text.
- Close: a colophon-like host invitation on teal with the CTA as running text.
- Bans: full-bleed photo with scrim copy, frosted veils, glass cards, horizontal
  pinned lanes, scrub video, magnetic CTA, centred hero copy, section counters.

Why not the others: filmic one-shot = what v1 already is (pinned hero + pinned lane);
live surface = no product UI to show on a landing; continuous world = needs generated
footage and a single route, not a city catalogue; typographic poster = would waste the
photographs and hosts' faces; gallery = the page is an argument (trust a neighbour), not
only a range; split stage = no two-sided comparison; rhythmic cutlist = wrong energy for
a slow walking product.

## Feeling curve (one line per chapter)

| # | Chapter | Feeling | What causes it |
|---|---|---|---|
| 0 | Title spread | Curiosity, warmth | Paper, a huge handwritten-feel italic "Sayr" that turns white where it crosses the Registan print, prints drifting at different depths |
| I | Qo'shni | Trust | One sentence at large size, the manifesto in serif, real counts in running text |
| II | Ikki qadam | Clarity | Two ruled steps, nothing moving, plain links |
| – | Closed gate (authored silence, ~0.15 of the gate span) | Hush, anticipation | Full-screen carved door, the greeting on it, nothing moves for a beat |
| III | **Darvoza (peak)** | Being let in, warmth | Leaves swing open in depth, the greeting splits, the hosts' faces rise behind |
| IV | Shaharlar | Wanderlust, choosing | Dark index of city names; the plate beside it changes to the city you are on |
| V | Daftar (guests) | Reassurance | Quiet serif quotes. Hidden while `GUEST_NOTES` is empty (no invented quotes) |
| VI | Mezbonlik | Belonging, invitation | Teal colophon, valley print, "Shahringizni o'zingiz ko'rsating." |

## The peak

"You scroll and the door actually opens, and behind it are the people who'll walk you."
Lives in chapter III. Largest span on the page (≈2.6 viewport heights desktop, 2.2 mobile).
The chapter before it (two steps) is the quietest on the page.

## Tell-someone sentence

"It's the site where a door in Samarkand opens and the locals are standing behind it."

## Score

| Beat | Device | Why |
|---|---|---|
| Title spread | parallax plates + type knockout | Depth from paper objects at different rates; type passes between planes |
| Trust | flow + in | A sentence should be read, not performed |
| Two steps | flow, still | Quietest act, the silence before the peak |
| Gate (peak) | pin + bespoke 3D door (signature) | Only pinned act on the page |
| Cities | sticky plate index (reveal) | Vertical index reads as "atlas"; v1 used a sideways lane |
| Guests | flow | Calm after choosing |
| Close | static colophon | Resolves and holds, no fade |

Device families: parallax, flow, pin/bespoke, reveal/index. No family twice in a row.
Zero scrub acts.

## Feel check (after build, 2026-11-29)

| Chapter | Intended | Felt on the screenshots | Change made |
|---|---|---|---|
| Title spread | curiosity, warmth | curiosity; the white "yr" over Registan reads as one object | title/plate moved down 1.5vw to clear the nav |
| I | trust | calm, readable | none |
| II | clarity, quiet | quietest screen on the page | none |
| Gate, closed | hush | holds well, greeting reads | none |
| Gate, opening | let in | first pass felt messy: courtyard text collided with the split greeting | greeting fades as leaves turn; courtyard words appear only after o > 0.5 |
| Courtyard | warmth | faces rise, then hold ~550px | none |
| Cities | choosing | dark index, plate follows the reading line | none |
| Close | invitation | resolves on teal, then footer | none |

Verified: desktop 1440x900 (all chapters, gate at p 0 / .32 / .44 / .5 / .66 / .95),
mobile 375x812 (hero, gate at 0 / .3 / .5 / .9, cities, close, no horizontal overflow),
reduced motion simulated by applying the reduce rules + final vars (no pin, door hidden,
courtyard static). Finder submits to /request/new?city=samarkand. Not verified: a real
phone, real OS reduced-motion toggle, keyboard tab order end to end.
