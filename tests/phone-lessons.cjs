// Run via node tests/scene-lessons-browser.cjs --phone
const assert = require("node:assert/strict");

async function geometry(page) {
  const shapes = page.locator("[data-shape]");
  assert.equal(await shapes.count(), 7);
  assert.ok(await shapes.evaluateAll(items => items.every(item => {
    const r = item.getBoundingClientRect();
    return r.x >= 0 && r.right <= innerWidth && r.height >= 44 &&
      document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button") === item;
  })), "Shape shortcuts");
  await shapes.first().tap();
  await page.tap("#create-shape");
  assert.match(await page.innerText("#perimeter-value"), /16/);
  assert.match(await page.innerText("#area-value"), /16/);
  await page.tap("#zoom-fit");
  await page.tap("#style-button");
  assert.ok(await page.isVisible("#style-panel"));
  await page.tap("#style-button");
  await page.tap("#undo-button");
}

function walk() {
  const $ = selector => document.querySelector(selector);
  const rotate = $("#phone-rotate, [data-action=rotate]");
  const picker = $(".phone-picker select, #step-select");
  const next = $("#next, [data-action=next]");
  const prev = $("#prev, #previous, [data-action=prev]");
  const total = picker ? picker.length : Number($("#progress").textContent.split("/")[1]);
  const check = (condition, label) => {
    if (!condition) throw Error(document.title + " " + innerWidth + " step " + (i + 1) + " " + label);
  };
  function position() {
    return picker ? picker.selectedIndex : parseInt($("#progress").textContent) - 1;
  }
  function inspect() {
    check(position() === i, "unexpected step");
    check(document.documentElement.scrollWidth <= innerWidth + 1, "horizontal overflow");
    for (const el of [prev, next, picker, rotate].filter(Boolean)) {
      const r = el.getBoundingClientRect();
      check(r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 &&
        r.width >= 43 && r.height >= 43, "unreachable " + el.outerHTML.slice(0, 60));
    }
    const frame = $(".phone-graphic, .figure");
    if (frame && !$("#intro:not([hidden])")) {
      check(frame.clientWidth > 100 && frame.clientHeight > 90 &&
        frame.scrollWidth <= frame.clientWidth + 1 && frame.scrollHeight <= frame.clientHeight + 1,
        "diagram " + [frame.clientWidth, frame.clientHeight, frame.scrollWidth, frame.scrollHeight]);
    }
    check(!/NaN|undefined|Infinity/.test(document.body.innerText), "invalid reading");
  }
  let i = 0;
  check(total > 1, "missing steps");
  for (; i < total; i++) {
    inspect();
    if (rotate) {
      rotate.click();
      inspect();
      rotate.click();
    }
    const action = $("#act");
    if (action && (next.disabled || i === total - 1)) {
      for (let k = 0; k < 100 && !action.hidden && !action.disabled; k++) action.click();
      inspect();
    }
    if (i < total - 1) next.click();
  }
  prev.click();
  check(position() === total - 2, "previous");
  if (picker) {
    picker.selectedIndex = 0;
    picker.dispatchEvent(new Event("change", { bubbles: true }));
    check(position() === 0, "jump to start");
  } else $("[data-chapter]").click();
  return total;
}

module.exports = async function runPhone(browser, url) {
  const page = await browser.newPage({ isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  let stops = 0;
  for (const [width, height] of [[390,844], [844,390], [320,568], [568,320]]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const cards = page.locator(".experiment-card");
    assert.equal(await cards.count(), 20);
    for (let n = 0; n < 20; n++) {
      const link = cards.nth(n);
      const target = new URL(await link.getAttribute("href"), url);
      await link.tap();
      await page.waitForURL(target.href);
      const toggle = page.locator("#lang, #language-button, [data-language-toggle]");
      const languages = await toggle.count() ? ["zh-CN", "en-US"] : ["zh-CN"];
      for (const lang of languages) {
        if (await page.getAttribute("html", "lang") !== lang) await toggle.tap();
        assert.equal(await page.getAttribute("html", "lang"), lang);
        if (await page.locator(".lab").count()) {
          await geometry(page);
          continue;
        }
        const diagram = page.locator(".phone-graphic, #valley, .figure");
        if (await page.locator("#phone-rotate").count()) {
          assert.equal(await page.innerText("#phone-rotate"), lang === "en-US" ? "Rotate" : width > height ? "竖屏" : "横屏");
        }
        if (await diagram.isVisible()) await diagram.tap();
        const zoom = page.locator("#phone-zoom, #enlarge");
        if (await zoom.isVisible()) {
          await zoom.tap();
          assert.ok(await diagram.evaluate(el => el.scrollWidth > el.clientWidth));
          await zoom.tap();
        }
        stops += await page.evaluate(walk);
      }
      await page.tap('a[href="../../index.html"]');
      await page.waitForURL(url);
      assert.deepEqual(errors, [], target.href);
    }
    console.log("Passed", width, height);
  }
  console.log("Checked all catalog entries,", stops, "phone stops.");
};
