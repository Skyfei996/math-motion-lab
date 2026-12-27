# Math Motion Lab

## Purpose

Math Motion Lab is a lightweight static math experiment lab for explaining primary school math with interactive visual models.

The project is meant to stay simple and easy to inspect. It can run directly from local HTML files, while shared data, layout behavior, language switching, model logic, and visual style live in the common assets.

## Current Direction

- All 20 catalog entries support desktop browsers and phones in portrait and landscape.
- In the 18 step-by-step lessons, tap Previous or Next, or tap the page number to choose an available step. Tap Rotate to change layouts even when the phone's orientation is locked. Touching the scene keeps the current step open. Where a magnifier is shown, tap it and drag to inspect the diagram.
- In [Geometry Lab](lessons/周长不变形状变/index.html), swipe either toolbar sideways for more tools. In the [pi exploration](lessons/pi-discovery/index.html), swipe the chapter list and tap 放大 to inspect the diagram. The pi interface is in Chinese.
- New or redesigned lessons use one readable lesson folder containing the page, print scripts, and lesson-only assets.
- Shared lab layout, language switching, math models, and visual style are reused across lessons.
- The [catalog](index.html) has 20 illustrated entries covering geometry, equal sharing and fractions, word problems, number patterns, a drawing canvas and a separate exploration of pi.
- The teacher advances one action at a time with the stage, navigation buttons or arrow keys. Use the on-stage controls for a single demonstration or move. Printable Chinese and English teaching notes are stored in the lesson folder.

## Preview Instructions

Open these files directly in a browser:

- `index.html`
- [Parallel and intersecting lines](lessons/平行线与相交线/index.html)
- [Two squares make a rectangle](lessons/两个正方形合成长方形/index.html)
- [Equal sharing and fractions](lessons/平均分与分数/index.html)
- [A rectangle becomes a square](lessons/长方形连续变成正方形/index.html)
- `lessons/鸡兔同笼-牧场版/index.html` (12 teacher-paced steps, editable head and leg counts, Chinese and English)
- `lessons/租车怎样最省钱/index.html`
- [Geometry Lab](lessons/周长不变形状变/index.html) lets you draw on a centimeter grid, compare perimeter and area, rotate shapes, add labels and cut pictures. The original URL and locally saved library still work.

The catalog and [course manager](courses.html) show one version per lesson. On GitHub Pages, earlier chicken-and-rabbit and rectangle links open the current lessons.

No build step is required for the current static version.

## Test Instructions

Run the model tests with Node:

```bash
node tests/model-tests.js
node tests/even-magic-model-tests.js
node tests/perimeter-ui-tests.js
node tests/canvas-model-tests.js
```

Expected output:

```text
model tests passed
Even magic-square model checks passed.
perimeter UI tests passed
canvas model tests passed
```

Run `node tests/scene-lessons-browser.cjs` with Playwright and a local Chromium browser. It starts a loopback server and compares the 16 scene lessons against both sets of printed notes, checking the default steps and navigation at 1366×768 and 1440×900. Run `node tests/canvas-browser-tests.cjs` for Geometry Lab. Set `MATH_BROWSER_PATH` to select a browser executable.

Run `node tests/scene-lessons-browser.cjs --phone` to check all 20 entries from the catalog at 390×844, 844×390, 320×568 and 568×320 with touch emulation and reduced motion.

## Current File Structure

```text
index.html
courses.html
assets/
  styles.css
  catalog-art.js
  catalog-preferences.js
  course-manager.css
  course-manager.js
  lab-data.js
  lab-core.js
  lab-models.js
  lesson-phone.js / .css
  math-desk.js / .css
  transfer-class.js / .css
  applied-scene.js / .css
  number-workshop.js / .css
lessons/
  README.md
  平行线与相交线/
  两个正方形合成长方形/
  平均分与分数/
  长方形连续变成正方形/
  租车怎样最省钱/
    index.html
    styles.css
    lesson.js
    speaker-script.zh-CN.md
    speaker-script.en-US.md
  周长不变形状变/
    index.html
    styles.css
    lesson.js
    speaker-script.zh-CN.md
    speaker-script.en-US.md
tests/
  model-tests.js
  even-magic-model-tests.js
  scene-lessons-browser.cjs
  phone-lessons.cjs
  perimeter-ui-tests.js
docs/
  superpowers/
    specs/
      2026-06-24-math-lab-redesign-design.md
    plans/
      2026-06-24-math-lab-redesign.md
DEVELOPMENT_TASK.md
README.md
```

## Extension Guidance

Start with the [bilingual lesson skill](.agents/skills/build-bilingual-math-lesson/SKILL.md) for the scene design, teaching sequence, printable scripts and acceptance checks. [A Train Crossing a Bridge](lessons/火车过桥/index.html) demonstrates continuous motion and measurement.

When adding a new lesson, choose an existing engine first:

- Use the geometry engine for lines, angles, shapes, area, and future triangle lessons.
- Use the quantity engine for division, fractions, decimals, and word-problem representations.
- Add a future probability engine when lessons need random events, sample spaces, or outcome comparisons.

Add a new engine or page template only when the existing geometry or quantity model cannot describe the lesson clearly. Keep lesson-specific code small, and move shared behavior into `assets/lab-core.js`, `assets/lab-data.js`, or `assets/lab-models.js` when it becomes useful across more than one lesson.
