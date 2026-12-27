# UI Swap Studio — Complete UAT Report & Hands-On Guide

**Application:** `http://localhost:5173`  
**Sample Open-Source Site Tested:** [open-source-uat-site.html](samples/open-source-uat-site.html) (**NovaCLI** — open-source CLI landing page with CSS variables, `@keyframes`, `backdrop-filter`, gradients, grid/flex, JS hooks, `data-track`, and deliberate accessibility issues)  
**Viewport:** `1440×900` (Desktop), Tablet, and Mobile (`390px`)  
**Overall Result:** **14 / 14 PASS · 0 JS Console Errors**

---

## Automated UAT Execution Summary

| ID | Test Case | Status | Verified Result |
| :--- | :--- | :---: | :--- |
| **UAT-01** | Real `.html` File Upload & Import | **PASS** | Uploaded `open-source-uat-site.html`; Page Name & Filename auto-populated; `16 hooks tracked` toast displayed; NovaCLI rendered cleanly. |
| **UAT-02** | Responsive Viewport Presets | **PASS** | Desktop (`756px`, 3-column grid), Tablet, and Mobile (`388px`, stacked 1-column cards) all resize cleanly. |
| **UAT-03** | Slot Selection & Hook Preservation | **PASS** | Clicking `#hero-get-started` populated Inspector with `id`, `name`, `onclick`, `type`, `data-track`, and label; Asset Hub auto-switched to `Buttons`. |
| **UAT-04** | Built-In Button Swap | **PASS** | Applied **Neon Aurora** (`Aceternity`); button updated to `.uis-btn-aceternity-neon` while keeping `"Install NovaCLI"` and all hooks. |
| **UAT-05** | Lucide 2,212 Icon Swap (`.card-icon`) | **PASS** | Clicked `#feat-audit .card-icon`, auto-switched to `Icons`, searched `trophy`, applied **Trophy**; live SVG updated to `lucide-trophy`. |
| **UAT-06** | Card Preset Swap | **PASS** | Selected `#feat-fast`, auto-switched to `Cards`, applied **Indigo Spotlight** (`.uis-card-gradient-glow`). |
| **UAT-07** | Google Fonts (85 Catalog) | **PASS** | Filtered `Display` (`24` fonts), applied **Space Grotesk + Inter**; headings updated live. |
| **UAT-08** | Theme Palette Swap | **PASS** | Applied **Cyber Dark**; page colors remapped to `#07090b`, `#84cc16`, cyan, and magenta immediately. |
| **UAT-09** | Inspector Inline Edit & Reset Slot | **PASS** | Edited `#hero-star-repo` text to `Fork on GitHub`, verified live update, then clicked **Reset Slot to Original** → reverted to `Star on GitHub`. |
| **UAT-10** | Dev Mode CodeMirror 6 (Split + Live Sync + Undo/Redo) | **PASS** | Edited `<h1>` in CodeMirror (`307 lines`), preview updated live to `NovaCLI — UAT Live Verified`; **Undo** reverted and **Redo** reapplied cleanly. |
| **UAT-11** | Agent Review & One-Click Auto-Fix | **PASS** | Detected all 4 deliberate issues (`44%` → `7 Pass / 7 Warn / 2 Fail`). Clicking **Auto-Fix** jumped score to **`80%`** (`9 Pass / 5 Warn / 0 Fail`). |
| **UAT-12** | Legacy / Flash HTML Transpilation | **PASS** | `420` inline declarations, `43` CSS vars resolved, `21` props stripped, `100%` Compat Score. CodeMirror read-only with **0** `var(--`, `backdrop-filter`, `@keyframes`, Google Fonts, or `display: flex/grid`. |
| **UAT-13** | Diff & Clean Export Modal | **PASS** | `role="dialog"` side-by-side **Original vs Export** with Modern/Legacy toggle and **0** `data-uis-` attributes in output. |
| **UAT-14** | Persistence Across Reload | **PASS** | After reloading `http://localhost:5173`, `open-source-uat-site.html` and all customizations persisted via `localStorage` with **0 JS console errors**. |

---

## Defects Found & Fixed After UAT
1. **Stale Asset Hub search query across slot switches (UAT-06):** Fixed — search input now clears automatically whenever you switch tabs manually or auto-switch by clicking a different slot type in the canvas.
2. **Auto-Fix `alt` text on inline `data:` URI images (UAT-11):** Fixed — `reviewAgent.ts` now assigns clean `alt="Inline image"` instead of parsing the tail of `data:image/svg+xml` URLs (real image paths still derive descriptive `alt` text from filenames).

---

## Run the Same UAT Yourself (5-Minute Walkthrough)

1. Open `http://localhost:5173`.
2. Click **`+ Import`** → **`Upload .html`** → select `ui-swap-studio/samples/open-source-uat-site.html` → **`Import & Parse Slots`**.
3. Click **`Install NovaCLI`** → try any button style in **Buttons** (e.g. **Neon Aurora** or **Neo-Brutalist Pop**) → check preserved `id`, `name`, `onclick`, and `data-track` in the **Inspector**.
4. Click any feature card's icon box → search any of the **2,212 Lucide icons** (or toggle **Iconify 200k+**) → click or drag to replace it live.
5. Click **`Split`** in the top toolbar to edit the real HTML/CSS in **CodeMirror 6** and watch the preview update live (try **`Jump to Slot`** and `Ctrl+F`).
6. Open **`Fonts`** (85 Google Fonts) and **`Themes`** (6 palettes) → click **Apply Page** or **All Pages**.
7. Open **`Review`** tab → inspect the 4 flagged issues → click **`Auto-Fix`** and watch the score jump from `44%` to `80%`.
8. Toggle **`Legacy`** in the top toolbar → inspect the inline-styled HTML in **Transpiler** and the read-only CodeMirror pane.
9. Click **`Diff`** / **`Export`** → copy or download clean `.html` or a multi-page `.zip` bundle.
10. Refresh the page (`F5`) → confirm every edit persisted cleanly!
