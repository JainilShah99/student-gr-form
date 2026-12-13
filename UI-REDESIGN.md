# UI Redesign — "The Living Register" (`ui-redesign` branch)

## 1. Design Tokens (`css/tokens.css`)
- **Surfaces & Ink**: `--paper: #FFFFFF`, `--well: #F5F6FA`, `--well-hover: #EFF1F8`, `--hairline: #E7E9F1`, `--ink-900: #0E1A33`, `--ink-700: #2B3A5C`, `--ink-500: #5B6785`, `--ink-300: #A7AFC3`
- **Marigold Accent**: `--accent: #FF9F1C`, `--accent-soft: #FFF3DD`, `--accent-ink: #B96A00`
- **Section Tints**: `1 #FFF3DD/#B96A00`, `2 #ECEEFF/#3D45D6`, `3 #FFEDF1/#D6336C`, `4 #E2F8F4/#0B8F82`, `5 #F1EAFF/#7B3FE4`, `6 #E6F4FF/#1C7ED6`
- **Typography**: `Noto Serif Gujarati` + `Fraunces` (titles & ghost numerals), `Noto Sans Gujarati` + `Manrope` (body, labels, digits)
- **Motion**: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-soft` with `linear()` spring where supported; durations `140 / 260 / 420 / 640ms`.

## 2. What Changed
- **`css/tokens.css`, `css/layout.css`, `css/components.css`, `css/animations.css`**: Replaced `styles.css` with a modular 4-file CSS architecture (~45KB unminified total) implementing:
  1. Ledger-Dot Canvas (`22px` radial-gradient dot grid with edge mask + 2 slow drifting ambient glows).
  2. Sticky Thread Rail Stepper (`>=1024px`) with Gujarati beads (`૧`–`૬`), pulsing active marigold halo, section-tinted completed beads, and `scaleY` thread fill.
  3. Story-Segment Progress (`<1024px`) with 6 tappable segments and cross-fading active section label.
  4. Ghost Numeral Section Headers (`૦૧`–`૦૬`) with parallax entrance, hidden on short landscape (`max-height: 500px`).
  5. Well Inputs (`52px` height, `#F5F6FA` fill, ink border + marigold glow ring on focus).
  6. Register-Ticket Success Card with dashed divider, semicircle perforation notches, and `#14B87A` → `#0FA3B1` gradient badge.
  7. Floating Dock Footer (fixed at bottom on `<640px` with `safe-area-inset-bottom`).
  8. Mobile bottom-sheet presentation (`<640px`) for the searchable Academic Year dropdown.
- **`js/ui-enhance.js`**: Purely presentational enhancement script (`defer` after `app.js`) that syncs header scroll hairline fallback, thread rail `scaleY` + story segments, Academic Year hero display + gentle shake on invalid, and `.is-filled` state.

## 3. Non-CSS Lines Touched
- `app.js` and `dob-data.js`: **0 lines touched** (`git diff main -- app.js dob-data.js` is empty).
- `index.html`: Only additive presentational elements (`viewport-fit=cover`, Google Fonts, `css/*` links, `.ledger-canvas`, `.ambient-glow`, open-register SVG icon, `.story-progress`, `.thread-track`, `.ghost-numeral`, `#ayHeroDisplay`, `.required-pill`, `.std-varg-connector`, updated `#successGrad` stops, and `<script src="js/ui-enhance.js" defer>`). All JS-referenced `id`, `name`, `data-*`, `aria-*`, and classes were preserved unchanged.

## 4. Not Done (Out of Scope / Environment Limitations)
- **Master Blaster Form features not present in `d:\School project`**: Saved-records slide-over drawer, Excel export button/headers, `#overlay-root` portal manager, `fields.config.js`, `storage.js`, and keyboard shortcuts (`Alt+Left/Right`, `Ctrl+S`) belong to `D:\school-claude` and were not invented here to preserve the "UI only, zero functional change" rule.
- **Automated Browser Screenshots (`qa/before/`, `qa/after/`)**: `chrome_devtools` MCP server is not connected in this environment, so live browser screenshots at 375/768/1440px could not be captured automatically.

## 5. Parity & Static Verification Results
- `node --check dob-data.js`, `node --check app.js`, `node --check js/ui-enhance.js`: all passed (exit code `0`).
- `git diff main -- app.js dob-data.js`: empty (zero logic changes).
- All JS-referenced IDs in `app.js` verified present in `index.html` (`Missing JS-referenced IDs: []`).
- Total unminified CSS size: `45,155` bytes (`< 60KB`).
