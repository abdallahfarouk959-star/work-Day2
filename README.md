# IEEE Aswan SB — Day 2: CSS Styling & Responsive Design

Open **index.html** in Chrome or Edge. The folder is self-contained and works offline, including the original IEEE Aswan animated intro, local images, interactive lessons, and code reference. Keep `assets/` and `logo.jpg` beside `index.html` when moving the presentation.

The deck contains the animated intro and 33 teaching slides (34 slides total). Session Flow shows the phase order and focus without time allocations. The curriculum and portfolio use Flexbox for layout. The final slide holds the complete portfolio stylesheet in three tabs. Code pages show 20 lines at a time; **Copy code** copies the full selected tab. **Download style.css** saves the complete stylesheet.

The **6-Day Frontend Web Track** runs on **December 10–12 and December 17–19, 2026**:

| Day | Date | Focus |
| --- | --- | --- |
| 1 | December 10 | HTML5 Foundations |
| 2 | December 11 | CSS3 & Responsive Design |
| 3 | December 12 | JavaScript Core & DOM |
| 4 | December 17 | JavaScript Continued |
| 5 | December 18 | Git, GitHub & Hackathon Kickoff |
| 6 | December 19 | Hackathon Finale & Judging |

Both roadmap slides show six dated cards in one row. Day 1 stays visible; **Right Arrow**, **Space**, or **Next →** reveals the next day together with its arrow. **Left Arrow** or **Previous** hides the last revealed day before leaving the roadmap. **R** resets the reveals. Opening the roadmap from **Slides (O)** or `index.html#roadmap` starts the sequence; returning from the following slide shows the complete roadmap for backward navigation. The hackathon spans Days 5–6.

| Control | Action |
| --- | --- |
| Right Arrow / Space / Page Down | Reveal the next card or continue |
| Left Arrow / Page Up | Hide the last roadmap reveal or go to the previous slide |
| O | Open or close the slide overview |
| S | Show or hide speaker notes |
| T | Show or hide the timer |
| F | Enter or exit fullscreen |
| R | Replay the intro or reset card reveals |
| Escape | Close an open panel; exit fullscreen |

The intro canvas has no skip overlay; **Next →**, Right Arrow, or Space advances to Slide 2 immediately. The animation also advances automatically.

The Flexbox concept slide sits immediately before the playground. Slide counts, overview entries, and speaker notes include it (34 slides total).

Fullscreen hides the floating navigation bar, matching Day 1. Keyboard controls remain available. Keyboard input inside form fields, sliders, menus, code, and tabs keeps its native behavior. Slides also support horizontal swipes outside interactive controls. Direct links such as `index.html#flexbox` open a specific lesson.

The presenter timer keeps its presets, start/pause, and reset controls. **Timer (T)** remains in the floating toolbar. Slides, overview entries, and speaker notes omit workshop time allocations. The break slide's **Start break timer** button opens the presenter timer.

The live demos include a CSS Selectors Playground with live rules and match badges, direct color names/HEX/RGB values, line height, Box Model sizing, a parent/children and axes concept slide followed by the Flexbox playground, sticky stacking, overflow clipping, hover effects, and the inclusive 768px breakpoint. The responsive previews use separate CSS viewports so scaling the presentation does not affect the lesson.

The `.projects-grid` class keeps its existing HTML name and uses `display: flex` with a `1.5rem` gap. Each `.project-card` uses `flex: 1` for three equal desktop cards and Flexbox in a column for its contents. At 768px and below, `.projects-grid` switches to `flex-direction: column` to stack the cards.

In the Selectors Playground, choose Tag, Class, ID, or Hover to apply its rule to the mini-DOM. In Hover mode, point at the preview button or use **Toggle hover** with mouse, keyboard, or touch. Each mode replaces the previous rule.

`assets/portfolio.css` is the complete portfolio stylesheet and matches the three reference tabs joined in order. All curriculum examples, checkpoints, speaker notes, previews, copy actions, and downloads use direct color values; presentation theme tokens stay internal to the deck styles. `assets/portfolio.html` is the matching Day 1 portfolio structure with that stylesheet linked and an illustrated placeholder avatar. Replace the placeholder with a personal photo when building a real portfolio. The contact form is a static HTML example; sending messages requires functionality beyond this CSS workshop.

Day 2 Checkpoint 1 adds only `<link rel="stylesheet" href="style.css">` inside the existing Day 1 document's `<head>`. Keep every existing tag, class, ID, and personal image path. The included avatar and landscape are local SVG illustrations; no CDN or font download is required.

The [Day 1 ↔ Day 2 audit](audit/REPORT.md) lists all removed workshop timing labels and the complete compatibility checklist. Open [the cumulative portfolio](audit/portfolio/index.html) to see the exact Day 1 reference HTML styled with the complete Day 2 CSS. The audit includes reconstructed source files, screenshots, and browser verification results.
