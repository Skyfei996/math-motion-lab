// Run from the repository root with Playwright and a desktop Chromium browser.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const ids = [
  "parallel", "squares", "divisionFractions", "rectangleSquare",
  "penTransfer", "bookshelfMultiple", "boxTransferDifference", "quotientRemainderSum",
  "waterMeasure", "cupBottleWeight", "notebookPromotion", "vehicleRental",
  "trailingZeros", "magicSquareStaircase", "magicSquareDoublyEven", "magicSquareSinglyEven"
];
const mime = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = http.createServer((request, response) => {
  const relative = decodeURIComponent(new URL(request.url, "http://localhost").pathname).slice(1);
  const file = path.resolve(root, relative);
  const type = mime[path.extname(file)];
  if (!file.startsWith(root + path.sep) || !type || !fs.existsSync(file)) {
    return response.writeHead(404).end();
  }
  response.setHeader("Content-Type", type + "; charset=utf-8");
  response.end(fs.readFileSync(file));
});

function scriptLength(folder, language) {
  const file = path.join(root, folder, `speaker-script.${language}.md`);
  const headings = language === "zh-CN" ? /^## 第(\d+)站[：:]/gm : /^## Stop (\d+):/gm;
  const stops = Array.from(fs.readFileSync(file, "utf8").matchAll(headings), match => +match[1]);
  assert.ok(stops.length > 1, file);
  assert.deepEqual(stops, stops.map((_, i) => i + 1), file);
  return stops.length;
}

async function checkStep(page, step, total, context) {
  const state = await page.evaluate(() => {
    const next = document.querySelector('#next, [data-action="next"]');
    const prev = document.querySelector('#prev, [data-action="prev"]');
    const html = document.documentElement;
    const inside = el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0 && r.right <= innerWidth+1 && r.bottom <= innerHeight+1;
    };
    return {
      count: document.querySelector("#count").innerText.match(/\d+/g).slice(0,2).map(Number),
      fits: html.scrollWidth <= innerWidth+1 && html.scrollHeight <= innerHeight+1 && inside(prev) && inside(next),
      missingValue: /undefined|NaN|Infinity|\[object Object\]/.test(document.body.innerText),
      question: document.querySelector("#ask, #question").innerText.trim()
    };
  });
  assert.deepEqual(state.count, [step, total], context);
  assert.ok(state.fits && !state.missingValue && state.question, context);
}

async function run(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  await page.goto(url);
  for (const [width, height] of [[1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const lang of ["zh-CN", "en-US"]) {
      assert.equal(await page.getAttribute("html", "lang"), lang);
      const cards = await page.locator(".experiment-card").evaluateAll(items => items.map(card => {
        const frame = card.querySelector(".experiment-preview");
        const art = frame.querySelector("svg, img");
        const bounds = art.getBoundingClientRect();
        return {
          href: card.getAttribute("href"),
          fits: bounds.height > 0 && bounds.height <= frame.clientHeight &&
            bounds.width <= frame.clientWidth + 1 && (!(art instanceof HTMLImageElement) || art.naturalWidth > 0)
        };
      }));
      assert.ok(cards.every(card => card.fits), JSON.stringify(cards.filter(card => !card.fits)));
      assert.equal(cards.length, new Set(cards.map(card => card.href)).size);
      assert.deepEqual(cards.filter(card => card.href.includes("鸡兔同笼")).map(card => card.href),
        ["lessons/鸡兔同笼-牧场版/index.html"]);
      assert.ok(!cards.some(card => card.href.includes("/长方形变成正方形/")));
      await page.click("[data-language-toggle]");
    }
  }
  let count = 0;
  for (const id of ids) {
    const link = page.locator(`a[aria-labelledby="lesson-${id}-title"]`);
    const target = new URL(await link.getAttribute("href"), url);
    const folder = path.dirname(decodeURIComponent(target.pathname.slice(1)));
    const total = scriptLength(folder, "zh-CN");
    assert.equal(scriptLength(folder, "en-US"), total, folder);
    count += total;
    for (const [width, height] of [[1366,768],[1440,900]]) {
      await page.setViewportSize({ width, height });
      for (const lang of ["zh-CN","en-US"]) {
        await link.click();
        await page.waitForURL(target.href);
        if (await page.getAttribute("html", "lang") !== lang) await page.click("[data-language-toggle]");
        assert.equal(await page.getAttribute("html", "lang"), lang, id);
        for (let step=1; step<=total; step++) {
          const label = `${id} ${width} ${lang} step ${step}`;
          await checkStep(page, step, total, label);
          // Some number puzzles require several individual moves at the same stop.
          await page.evaluate(last => {
            const next = document.querySelector('#next, [data-action="next"]');
            const action = document.querySelector("#act");
            if (action && (next.disabled || last)) {
              for (let i=0; i<100 && !action.hidden && !action.disabled; i++) action.click();
            }
            if (!last) next.click();
          }, step === total);
        }
        await page.keyboard.press("ArrowLeft");
        await checkStep(page, total-1, total, id + " back");
        await page.click('a[href="../../index.html"]');
        await page.waitForURL(url);
        assert.deepEqual(errors, [], id);
      }
    }
    console.log(id, total);
  }
  console.log(`Passed ${ids.length} lessons, ${count} stops, two languages and two desktop sizes.`);
}

(async () => {
  const executablePath = process.env.MATH_BROWSER_PATH || [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe"
  ].find(fs.existsSync);
  const browser = await chromium.launch({ executablePath });
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    if (process.argv.includes("--phone")) {
      await require("./phone-lessons.cjs")(browser, `http://127.0.0.1:${server.address().port}/index.html`);
    } else await run(browser);
  } finally {
    server.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
