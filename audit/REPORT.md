# Day 1 and Day 2 cumulative audit

## Day 2 targeted verification — 8 December 2026

Checked the current Day 2 deck in headless Chrome. All 34 slides and 34 overview entries are present; the Flexbox concept slide immediately precedes the existing playground. The intro contains only its animation iframe, and Next, ArrowRight, and Space each advance to the cover. Selector modes match 2 paragraphs, 2 cards, 1 unique heading, and 0/1 buttons with hover off/on; computed styles confirm the intended colors and hover transform. No slide bounds violations or unintended card/code panel overflow were found at 1600 × 900, 1920 × 1080, 1366 × 768, and 1280 × 720. Curriculum sources contain no CSS custom property references or root declaration blocks; internal presentation theme styles are excluded.

Verified on 7 December 2026. **51/51 browser checks passed.** Day 1 has 28 slides; Day 2 has 34. All 62 slides fit the 1600 x 900 stage with no unintended slide or panel overflow at 1600 x 900, 1920 x 1080, 1366 x 768, and 1280 x 720 browser viewports.

## Removed workshop timing labels

Every slide, overview title, speaker note, title attribute, and accessibility label was checked. Both decks now omit workshop time allocations. Day 2's agenda is **Session Flow**, containing only ordered phases and their focus. Day 1 has no standalone schedule slide; its timed section banners are now phase/focus labels.

| Deck / slide | Original slide | Removed visible labels |
| --- | --- | --- |
| Day 1 / 5 | Part 1: How does the web work? | `00:00 – 00:35 • Opening & Environment Setup` |
| Day 1 / 8 | Set up your workspace (VS Code) | `15 minutes of hands-on practice` |
| Day 1 / 9 | Phase 1: Essential HTML tools | `00:35 – 02:00 (85 Mins) • Phase 1` |
| Day 1 / 22 | 20-minute break + technical support | `02:00 – 02:20 • 20 Minutes Break`; `Start a 20-minute timer`; overview title: `20-minute break + technical support` |
| Day 1 / 23 | Phase 2: Guided hands-on build | `02:20 – 03:50 (90 Mins) • Phase 2` |
| Day 1 / 24 | Portfolio build: four checkpoints | `80-minute HTML5 lab · personalize at each checkpoint`; `15 min`; `20 min` (x2); `25 min` |
| Day 1 / 26 | Mentor review and final polish | `03:50 – 04:40 (50 Mins) • Mentoring Checklist` |
| Day 1 / 27 | Interactive: quick recap quiz | `04:40 – 05:00 • Recap Quiz` |
| Day 2 / 5 | Our five-hour plan | `Today's agenda • 300 minutes`; `25m →`; `95m →`; `20m →`; `90m →`; `50m →`; `20m` (x3); `25m`; `00:00 → 00:25`; `95m`; `00:25 → 02:00`; `02:00 → 02:20`; `90m`; `02:20 → 03:50`; `50m`; `03:50 → 04:40`; `04:40 → 05:00`; overview title: `Our five-hour plan` |
| Day 2 / 25 | 20-minute break and technical support | `02:00 → 02:20 • Break & refresh`; `20min`; `Start a 20-minute timer`; overview title: `20-minute break and technical support` |
| Day 2 / 26 | 90-minute lab: four styling checkpoints | `02:20 → 03:50 • Guided hands-on lab`; `20 min` (x2); `25 min` (x2); overview title: `90-minute lab: four styling checkpoints` |
| Day 2 / 27 | Checkpoint 1: link, reset and colors | `Checkpoint 1 / 4 • 20 minutes` |
| Day 2 / 28 | Checkpoint 2: sticky navbar and centered hero | `Checkpoint 2 / 4 • 25 minutes` |
| Day 2 / 29 | Checkpoint 3: skill pills and project cards | `Checkpoint 3 / 4 • 25 minutes` |
| Day 2 / 30 | Checkpoint 4: form, footer and mobile | `Checkpoint 4 / 4 • 20 minutes` |
| Day 2 / 31 | 50 minutes: custom polish and mentor review | `03:50 → 04:40 • Custom polish & mentoring`; overview title: `50 minutes: custom polish and mentor review` |
| Day 2 / 32 | Quick check: can you explain the layout? | `04:40 → 05:00 • Quick check` |

Checkpoint number headers retain their step number; duration pills are deleted. Day 2 detail badges read `Checkpoint 1 / 4` through `Checkpoint 4 / 4`. The lab banners read `HTML5 Hands-on Lab • personalize at each checkpoint` and `Guided Hands-on CSS Lab`. Break buttons read `Start break timer`. Timing prompts were also removed from notes so they do not reappear in the notes drawer.

**Preserved:** the `Timer (T)` toolbar button, presenter timer presets/countdown, CSS transition values such as `0.2s`, the six-day roadmap, and the portfolio copyright year. These are presenter controls, taught CSS behavior, or content rather than workshop allocations.

The complete source replacement log is [source-replacements.json](source-replacements.json); the slide-level label inventory is [removed-time-labels.json](removed-time-labels.json).

## Reconstruction and markup integrity

- [x] Reconstructed all three Day 1 reference tabs in order: [day1-index.html](day1-index.html). The runtime tab strings match the original strings byte-for-byte.
- [x] Day 1 reference contains no stylesheet link and no script.
- [x] Day 2 Checkpoint 1 explicitly adds `<link rel="stylesheet" href="style.css">` inside the existing Day 1 `<head>`, with instructions to keep all tags, classes, IDs, content, and image paths.
- [x] Reconstructed all three Day 2 reference tabs in order: [portfolio/style.css](portfolio/style.css). This file exactly matches `assets/portfolio.css` and the CSS in the embedded previews.
- [x] [The cumulative fixture](portfolio/index.html) equals the reconstructed Day 1 HTML with exactly one inserted stylesheet link. No existing tag or attribute is modified.
- [x] Day 2's supplied preview structure matches Day 1 after accounting for the added stylesheet link and its documented local illustration path.
- [x] Day 1 checkpoint prose now explicitly names `.logo`, `.nav-links`, `.container`, `.profile-image`, `.skills-list`, `.project-link`, `.btn`, and `.social-links`; the full reference already contained them.
- [x] The test supplies a JPEG illustration at the unchanged `./images/profile.jpg` path. Students continue to use their own photo at that path.

## HTML ↔ CSS compatibility checklist

| Area | Verified tags, classes, IDs and state rules | Result |
| --- | --- | --- |
| Base and reset | `*`, `html`, `body`, `hr`, `.container`, `h2` | All match; reset, direct colors, spacing, and hidden separators render |
| Header and navigation | `header#top`, `.navbar`, `.logo`, `.nav-links`, `.nav-links a`, `.nav-links a:hover` | All match; sticky navbar, navigation links, and hover work |
| Hero | `#hero`, `.profile-image`, `#hero h1`, `.highlight`, `#hero p`, `.btn`, `.btn:hover` | All match; photo loads, heading/text center, button hover works |
| Skills | `#skills.container`, `.skills-list`, `.skills-list li` | The section uses `.container`; all four pills wrap and center |
| Projects | `#projects.container`, `.projects-grid`, `.project-card`, `.project-card:hover`, `.project-card h3`, `.project-card p`, `.project-link`, `.project-link:hover` | All match; equal flex cards, column content, lift and link hover work |
| Contact | `#contact.container`, `#contact-form`, `.form-group`, `.form-group label`, `.form-group input`, `.form-group textarea`, input/textarea `:focus` | All match; native required/email validation and focus styling work |
| Footer | `footer`, `.social-links`, `.social-links a`, `.social-links a:hover` | All match; footer layout and social hover work |
| Responsive | `@media (max-width: 768px)` targeting `.navbar` and `.projects-grid` | Rows at 1050px and 769px; columns at 768px and 360px |

- [x] All **41 selector entries (39 unique selectors)** match Day 1 elements. Hover/focus selectors have matching base elements and their live behavior was exercised.
- [x] All **13 Day 1 classes** have stylesheet rules.
- [x] All **9 IDs** remain meaningful: `top`, `hero`, `skills`, `projects`, and `contact` are anchor targets; `contact-form` is styled; `user-name`, `user-email`, and `user-message` bind labels to fields. Sections use `.container`, and form fields inherit `.form-group` rules. No extra ID-specific rules are required.
- [x] No duplicate IDs, missing anchor targets, unbound labels, unmatched selectors, or forgotten classes.
- [x] Portfolio CSS contains zero `:root`, zero `var(--...)`, zero `display: grid`, and zero `grid-template-columns`. All taught CSS uses direct values and Flexbox. Internal presentation styles are outside the portfolio curriculum.
- [x] Added `scroll-margin-top: 7rem` to the existing `.container` rule so section headings stay below the sticky navbar after navigation. The reference, standalone stylesheet, and cumulative fixture contain the same fix.

### Every stylesheet selector

| Selector | Matching Day 1 elements |
| --- | --- |
| `*` | 73 |
| `html` | 1 |
| `body` | 1 |
| `hr` | 4 |
| `.container` | 4 |
| `h2` | 3 |
| `header` | 1 |
| `.navbar` | 1 |
| `.logo` | 1 |
| `.nav-links` | 1 |
| `.nav-links a` | 4 |
| `.nav-links a:hover` | 4 base targets; state tested |
| `#hero` | 1 |
| `.profile-image` | 1 |
| `#hero h1` | 1 |
| `.highlight` | 1 |
| `#hero p` | 1 |
| `.btn` | 2 |
| `.btn:hover` | 2 base targets; state tested |
| `.skills-list` | 1 |
| `.skills-list li` | 4 |
| `.projects-grid` | 1 |
| `.project-card` | 3 |
| `.project-card:hover` | 3 base targets; state tested |
| `.project-card h3` | 3 |
| `.project-card p` | 3 |
| `.project-link` | 3 |
| `.project-link:hover` | 3 base targets; state tested |
| `#contact-form` | 1 |
| `.form-group` | 3 |
| `.form-group label` | 3 |
| `.form-group input` | 2 |
| `.form-group textarea` | 1 |
| `.form-group input:focus` | 2 base targets; state tested |
| `.form-group textarea:focus` | 1 base targets; state tested |
| `footer` | 1 |
| `.social-links` | 1 |
| `.social-links a` | 2 |
| `.social-links a:hover` | 2 base targets; state tested |

The media query repeats `.navbar` and `.projects-grid`, explaining 41 entries versus 39 unique selectors. Machine-readable coverage is in [selector-coverage.json](selector-coverage.json).

## Live browser results

| Portfolio viewport | Navbar | Projects | Horizontal overflow |
| --- | --- | --- | --- |
| 1050px | row | 3 equal cards | None |
| 769px | row | 3 equal cards | None |
| 768px | column | stacked cards | None |
| 360px | column | stacked cards | None |

Additional live checks passed for header/link/button/project hover, field focus, invalid and valid native forms, image loading, hidden separators, anchor heading visibility, code tabs and pagination, overview entries, and both presenter timer buttons. [verification.json](verification.json) contains all 51 assertions and per-slide layout measurements.

Screenshots: [Day 1 checkpoints](screenshots/day1-checkpoints.png), [Day 2 checkpoints](screenshots/day2-checkpoints.png), [Session Flow](screenshots/day2-session-flow.png), [stylesheet linking checkpoint](screenshots/day2-link-checkpoint.png), [desktop projects](screenshots/cumulative-projects-1050.png), [mobile projects](screenshots/cumulative-projects-360.png), and [mobile contact form](screenshots/cumulative-contact-360.png).

## Files changed

- `material/index.html`: workshop timing text, timeless titles and notes, checkpoint guidance and fit, initial slide counter. The portfolio reference tabs are unchanged.
- `day-2/index.html`: Session Flow, removed timing labels and notes, explicit cumulative link checkpoint, synchronized CSS reference.
- `day-2/assets/day2.css`: removed unused agenda timing styles and break numeral styling.
- `day-2/assets/portfolio.css`: CSS-only anchor scroll offset.
- `day-2/README.md`: timeless session description, preserved presenter timer behavior, and cumulative project instructions.
- `day-2/audit/`: complete reconstructed code, cumulative preview and image fixture, screenshots, selector coverage, label inventory, and this report.
