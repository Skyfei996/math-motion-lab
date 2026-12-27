(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const solve = MathLabModels.quantity.chickenRabbitState;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = $("dialog");
  const phone = lessonPhone("farm", $("#board"), go);
  let problem = solve(10, 26);
  let english = MathLab.getLanguage() === "en-US";
  let index = 0;
  let steps;
  let slots, pairs;
  const t = (zh, en) => english ? en : zh;
  const count = (n, name) => n + " " + name + (n === 1n ? "" : "s");
  const checkHeads = () => `✓ ${problem.rabbits} + ${problem.chickens} = ${t(problem.checkedHeads + " 个头", count(problem.checkedHeads, "head"))}`;
  function buildSteps() {
    const { heads: h, legs: l, rabbits: r, chickens: c, allChickenLegs: base, extraLegs: d, checkedLegs } = problem;
    const animals = t(h + " 只动物", count(h, "animal"));
    const legs = n => t(n + " 条腿", count(n, "leg"));
    const rabbits = t(r + " 只兔", count(r, "rabbit"));
    const chickens = t(c + " 只鸡", count(c, "chicken"));
    const groups = t(r + " 对", count(r, "pair"));
    const sum = `${r} × 4 + ${c} × 2 = ${legs(checkedLegs)}`;
    const short = [t("读题", "Read"), t("数一数", "Count"), t("做假设", "Assume"), t("算腿数", "Count legs"),
      t("找差额", "Compare"), t("比一比", "One swap"), t("两两配对", "Pair up"), t("试着补腿", "Try a pair"),
      t("算兔子", "Rabbits"), t("算小鸡", "Chickens"), t("验头数", "Check heads"), t("验腿数", "Check legs")];
    const items = [
      [t("鸡兔同笼", "Chickens and Rabbits"), ""],
      [t("一个头代表一只动物，一共有多少只？", "Each animal has one head. How many animals are there?"),
        t(`${h} 个头，正好是 <b>${animals}</b>`, `${count(h, "head")} means <b>${animals}</b>`)],
      [t("先假设它们全是鸡，头数会变吗？", "If we pretend they’re all chickens, does the head count change?"),
        t(`每个位置放一只鸡，还是 <b>${h} 个头</b>`, `One chicken per spot. Still <b>${count(h, "head")}.</b>`)],
      [t("每只鸡有 2 条腿，一共算了多少条？", "Each chicken has 2 legs. How many legs have we counted?"),
        `${h} × 2 = <b>${legs(base)}</b>`],
      [t("和题目里的腿数相比，少算了多少条？", "How many legs are missing from our count?"),
        `${l} − ${base} = <em>${legs(d)}</em>`],
      [t("把一只鸡换成一只兔，要补几条腿？", "How many legs do we add to turn one chicken into a rabbit?"),
        `4 − 2 = <em>${legs(2n)}</em>`],
      [d ? t(`把少算的 ${d} 条腿两两配对，能配成几对？`, `How many pairs can we make with ${legs(d)}?`)
          : t("没有少算的腿，能配成几对？", "No legs are missing. How many pairs is that?"),
        `${d} ÷ 2 = <em>${groups}</em>`],
      [r ? t("先补上第一对，哪只动物变了？", "Add the first pair. Which animal changes?")
          : t("没有可补的腿，需要换掉鸡吗？", "With no legs to add, do we need to swap any chickens?"),
        r ? t("多了 <em>2 条腿</em>，头数没变。", "Add <em>2 legs</em> and the head count stays the same.")
          : t("腿数已经够了，不用换。", "We have enough legs. No swaps needed.")],
      [t("一对腿对应一只兔，一共有几只兔？", "One pair for each rabbit. How many rabbits are there?"),
        `${d} ÷ 2 = <em>${rabbits}</em>`],
      [t("从总数里去掉兔子，还剩几只鸡？", "Take away the rabbits. How many chickens are left?"),
        `${h} − ${r} = <b>${chickens}</b>`],
      [t("把兔和鸡合起来，头数对得上吗？", "Do the rabbits and chickens add up to the right number of heads?"),
        `<b>${checkHeads()}</b>`],
      [t("再数一遍腿，两个条件都满足吗？", "Count the legs again. Do both totals match?"),
        `<small><b>✓ ${sum}</b></small>${t(`答：鸡有 ${c} 只，兔有 ${r} 只。`, `Answer: ${chickens} and ${rabbits}.`)}`]
    ];
    return items.map(([question, formula], i) => ({ question, formula, label: short[i] }));
  }

  function nameControl(node, text) {
    node.title = text;
    node.setAttribute("aria-label", text);
  }
  function fullscreenText() {
    nameControl($("#fullscreen"), document.fullscreenElement ? t("退出全屏", "Exit full screen") : t("全屏", "Full screen"));
  }
  function localize() {
    steps = buildSteps();
    const { heads: h, legs: l } = problem;
    const split = l >= 1000n ? "<br>" : " ";
    document.title = steps[0].question + " · Math Motion Lab";
    $("#back span").textContent = t("课程目录", "Lessons");
    $("#back").ariaLabel = $("#back span").textContent;
    $("#edit span").textContent = $("#editTitle").textContent = t("修改题目", "Edit problem");
    $("#lang span").textContent = t("EN", "中文");
    $("#headsLabel").textContent = t("头数（个）", "Heads");
    $("#legsLabel").textContent = t("腿数（条）", "Legs");
    $("#cancel").textContent = t("取消", "Cancel");
    $("#apply").textContent = t("应用并重讲", "Apply & restart");
    $("#prev span").textContent = t("上一步", "Previous");
    nameControl($("#restart"), t("从头开始", "Restart"));
    fullscreenText();
    $(".subject span").textContent = t("四年级 · 应用题", "Grade 4 · Word problem");
    $("h1").innerHTML = t("鸡兔同笼", "Chickens<br>and Rabbits");
    $("#story").innerHTML = t(
      `笼子里${problem.rabbits && problem.chickens ? "有一些鸡和兔，" : "的动物是鸡或兔。"}<br>一共有 <b>${h}</b> 个头，${split.trim()}<b>${l}</b> 条腿。<strong>鸡和兔各有多少只？</strong>`,
      `A pen holds only chickens or rabbits.<br>We count <b>${h}</b> ${h === 1n ? "head" : "heads"}${split}and <b>${l}</b> legs.<strong>How many of each are there?</strong>`
    );
    $("#prompt span").textContent = t("说一说，已知什么？要求什么？", "What do we know? What must we find?");
    $("#given").innerHTML = t(`鸡兔同笼　 ·　<b>${h} 个头</b>　 ·　<b>${l} 条腿</b>`,
      `Chickens and Rabbits　 ·　<b>${count(h, "head")}</b>　 ·　<b>${l} legs</b>`);
    $("#total").textContent = "/ " + steps.length;
    nameControl($("#track"), t("讲解进度", "Lesson progress"));
    $("#track").replaceChildren(...steps.map(({ label }, i) => {
      const button = document.createElement("button");
      nameControl(button, (i + 1) + " · " + label);
      button.onclick = () => go(i);
      return button;
    }));
    render(null);
  }

  function group(parent, markup) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = markup;
    parent.append(g);
    return g;
  }
  const spread = (i, n, width) => 600 + (i - (n - 1) / 2) * Math.min(width, 1090 / Math.max(1, n - 1));
  const bundled = () => problem.heads > 12n;
  function destination(i) {
    if (!bundled()) return spread(i, slots.length, 125);
    if (index < 7 || !problem.rabbits || (index >= 8 && !problem.chickens)) return 600;
    return 425 + i * 350;
  }
  function setup() {
    // Large problems use labelled stacks so DOM size stays independent of the totals.
    $("#animals").replaceChildren();
    $("#extras").replaceChildren();
    slots = Array.from({ length: bundled() ? 2 : Number(problem.heads) }, () =>
      group($("#animals"), `
        <ellipse cy="66" rx="45" ry="7" fill="#487b8240"/>
        <use class="base" href="#pair" stroke="#147775"/>
        <use class="before" opacity="0"/>
        <g class="head"><use/></g>
        <text class="amount" y="106" fill="#203849" font-size="26"></text>`));
    const n = bundled() ? Number(problem.rabbits > 0n) : Number(problem.rabbits);
    pairs = Array.from({ length: n }, () => group($("#extras"), `
        <rect x="-32" y="-13" width="64" height="62" rx="18" stroke="#dc663a" stroke-dasharray="6 5" stroke-width="2.5" fill="#fff3d9"/>
        <path d="M0 0v31h-2" stroke="#df5638" stroke-linecap="round" stroke-width="9"/>
        <path d="M0 0v31h2" stroke="#df5638" stroke-linecap="round" stroke-width="9"/>
        <text y="85" fill="#9d371e" font-size="26"></text>`));
    index = 0;
    localize();
  }

  const pop = [
    { opacity: 0, transform: "translateY(12px) scale(.8)" },
    { opacity: 1, transform: "translateY(-3px) scale(1.05)", offset: .75 },
    { opacity: 1, transform: "none" }
  ];
  function motion(node, frames = pop, delay = 0, duration = 280) {
    if (!reduced.matches) node.animate(frames, { duration, delay, easing: "ease-out", fill: "backwards" });
  }
  function show(node, visible) {
    node.setAttribute("visibility", visible ? "visible" : "hidden");
  }
  function position(node, x, y, animate, delay = 0) {
    const last = node.getAttribute("transform");
    const next = `translate(${x}px, ${y}px)`;
    node.setAttribute("transform", `translate(${x} ${y})`);
    if (animate && last) {
      const [oldX, oldY] = last.slice(10, -1).split(" ").map(Number);
      if (x !== oldX || y !== oldY) {
        const path = [{ transform: `translate(${oldX}px, ${oldY}px)` }];
        if (oldY !== y) {
          // Travel below the row first, then rise straight into the matching animal.
          const lowX = y < oldY ? oldX : x;
          const highX = y < oldY ? x : oldX;
          path.push({ transform: `translate(${highX * .84 + lowX * .16}px, 238px)`, offset: .56 });
        }
        path.push({ transform: next });
        motion(node, path, delay, oldY === y ? 300 : 560);
      }
    }
  }
  function draw(previous) {
    const { heads: h, rabbits: r, chickens: c } = problem;
    const moving = previous !== null;
    const swaps = index >= 8 ? r : index === 7 && r ? 1n : 0n;
    const large = bundled();
    const first = large ? (swaps ? 1 : 0) : Number(swaps);
    const stagger = i => Math.max(0, i - 1) * Math.min(290, 1050 / pairs.length);
    let wait = 280;
    slots.forEach((slot, i) => {
      const rabbit = i < first;
      const amount = i === 0 ? swaps : h - swaps;
      const visible = !large || amount > 0n;
      const head = slot.querySelector(".head");
      const face = head.firstElementChild;
      const base = slot.querySelector(".base");
      const species = index === 1 ? "#unknown" : rabbit ? "#bunny" : "#chick";
      const before = slot.querySelector(".before");
      const old = face.getAttribute("href");
      const changed = old !== species;
      show(slot, visible);
      position(slot, destination(i), 90, moving && large && i === 1);
      show(base, index >= 3);
      if (changed) face.setAttribute("href", species);
      const quantity = slot.querySelector(".amount");
      const amountLabel = index === 8 && i === 1 && r ? "?" : amount;
      const newLabel = large && visible ? "× " + amountLabel : "";
      if (quantity.textContent !== newLabel) {
        quantity.textContent = newLabel;
        if (moving && newLabel) motion(quantity, pop, index === 7 ? 450 : 0);
      }
      if (!moving || !visible) return;
      if (previous === 0) {
        motion(head, pop, i * 32);
        wait = 280 + i * 32;
      } else if (changed) {
        const delay = rabbit && previous >= 6 ? 440 + stagger(i) : i * 32;
        if (old && !large) {
          before.setAttribute("href", old);
          motion(before, [{ opacity: 1 }, { opacity: 0, transform: "scale(.78)" }], delay, 150);
        }
        motion(head, pop, delay);
        wait = Math.max(wait, delay + 280);
      } else if (index === 3 && previous === 2) {
        motion(base, [{ transform: "translateY(-18px) scaleY(.1)" }, { transform: "none" }], i * 38);
        wait = 280 + i * 38;
      }
    });
    show($("#comparison"), index === 5);
    if (moving && index === 5) {
      Array.from($("#comparison").children).forEach((part, i) => motion(part, pop, i * 125));
      wait = 660;
    }
    pairs.forEach((pair, i) => {
      const used = i < first;
      const paired = index >= 6;
      const visible = index === 4 || paired;
      const wasVisible = previous === 4 || previous >= 6;
      const x = used ? destination(i) : paired ? spread(i, pairs.length, 110) : spread(i, pairs.length, 96);
      const y = used ? 119 : 263;
      const gap = used ? 8 : paired ? 12 : 24;
      const delay = used ? stagger(i) : 0;
      const [box, a, b, label] = pair.children;
      show(pair, visible);
      show(box, paired && !used);
      label.textContent = large && !used ? (paired ? "× " + r : t("共 " + problem.extraLegs + " 条", problem.extraLegs + " legs total")) : "";
      const travel = moving && wasVisible && visible;
      if (travel && pair.getAttribute("transform") !== `translate(${x} ${y})`) wait = Math.max(wait, delay + 560);
      const regroup = previous === 5 && index === 6;
      if (regroup) {
        position(pair, spread(i, pairs.length, 96), y, false);
        position(a, -24, 0, false);
        position(b, 24, 0, false);
      }
      position(pair, x, y, travel || regroup, delay);
      position(a, -gap, 0, travel || regroup, delay);
      position(b, gap, 0, travel || regroup, delay);
      if (moving && visible && !wasVisible) {
        if (!regroup) {
          motion(a, [{ opacity: 0 }, { opacity: 1 }], i * 40);
          motion(b, [{ opacity: 0 }, { opacity: 1 }], i * 40);
        }
        if (paired) motion(box, pop, 180 + i * 40);
        wait = Math.max(wait, (paired ? 460 : 280) + i * 40);
      }
    });

    const marks = $("#marks");
    const mark = (text, y = 287, color = "#28465d") =>
      `<text x="600" y="${y}" font-size="34" fill="${color}">${text}</text>`;
    function brace(start, end, text, color) {
      const left = destination(start) - 43;
      const right = destination(end) + 43;
      const mid = (left + right) / 2;
      return `<path d="M${left} 216q0 15 14 15H${mid-14}q10 0 14 12q4-12 14-12H${right-14}q14 0 14-15" stroke="${color}" fill="none" stroke-width="4" stroke-linecap="round"/>
        <text x="${Math.max(70, Math.min(1130, mid))}" y="286" font-size="26" fill="${color}">${text}</text>`;
    }
    const last = slots.length - 1;
    let notes = "";
    if (index === 1 || index === 2) notes = brace(large ? 1 : 0, last, t(h + " 个头", count(h, "head")), "#345674");
    if (index === 3) notes = mark(t("每只先算 2 条腿", "Count 2 legs for each animal"), 277, "#096f67");
    if (!r && [4, 6, 7, 8].includes(index)) notes = mark(t("没有多出来的腿", "No extra legs"), 284, "#096f67");
    if (index === 7 && r === 1n) notes = mark(t("这一对刚好用完", "That was the only pair"), 284, "#096f67");
    if (index === 7 && large && r > 1n) {
      // The first pair is attached. The remaining pairs stay visible as a counted bundle.
      notes = mark(t(`还剩 ${r - 1n} 对`, `${count(r - 1n, "pair")} left`));
    }
    if (index === 8 && r) notes = brace(0, first - 1, t(r + " 只兔", count(r, "rabbit")), "#ab3e20");
    if (index === 9) notes = c ? brace(first, last, t(c + " 只鸡", count(c, "chicken")), "#096f67") : mark(t("没有剩下的鸡", "No chickens left"));
    if (index === 10) notes = brace(large && !r ? 1 : 0, large && !c ? 0 : last, t("✓ 头数相符", "✓ Heads match"), "#096f67");
    if (index === 11) {
      if (r) notes += brace(0, first - 1, r + " × 4", "#ab3e20");
      if (c) notes += brace(first, last, c + " × 2", "#096f67");
      notes += mark(checkHeads(), 347, "#096f67");
    }
    if (marks.innerHTML !== notes) {
      marks.innerHTML = notes;
      if (moving && notes) {
        motion(marks, pop, wait - 100);
        wait += 180;
      }
    }
    return moving ? wait : 0;
  }

  function render(previous) {
    const { question, formula, label } = steps[index];
    const final = index === steps.length - 1;
    $("#intro").hidden = index !== 0;
    $("#lesson").hidden = index === 0;
    $("#stage").setAttribute("aria-labelledby", index ? "question" : "story");
    $("#question").textContent = question;
    $("#step").textContent = String(index + 1).padStart(2, "0");
    phone.update(index, steps.length);
    $("#label").textContent = label;
    $("#prev").disabled = index === 0;
    $("#next span").textContent = final ? t("再讲一次", "Restart") : t("下一步", "Next");
    $("#next use").setAttribute("href", final ? "#reset" : "#arrow");
    [...$("#track").children].forEach((button, i) => {
      button.classList.toggle("done", i < index);
      if (i === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    $("#stage").getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const wait = index ? draw(previous) : 0;
    $("#formula").innerHTML = formula;
    if (wait) motion($("#formula"), [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], wait, 210);
    const description = index ? question + " " + $("#formula").textContent : $("#story").innerText + " " + $("#prompt").innerText;
    $("#board").setAttribute("aria-label", description);
    $("#live").textContent = description;
  }

  function go(to) {
    if (to < 0 || to >= steps.length || index === to) return;
    const previous = index;
    index = to;
    render(previous);
  }
  $("#prev").onclick = () => go(index - 1);
  $("#next").onclick = () => go((index + 1) % steps.length);
  $("#restart").onclick = () => go(0);
  $("#stage").onclick = () => { if (!phone.active) go(index + 1); };
  document.addEventListener("keydown", event => {
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const activate = [" ", "Enter"].includes(event.key) && !event.target.closest("button,a");
    if (activate || ["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Home") go(0);
      else if (event.key === "End") go(steps.length - 1);
      else go(index + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  $("#lang").onclick = () => {
    english = !english;
    MathLab.setLanguage(english ? "en-US" : "zh-CN");
    localize();
  };
  $("#fullscreen").hidden = !document.fullscreenEnabled;
  $("#fullscreen").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  document.addEventListener("fullscreenchange", fullscreenText);
  $("#edit").onclick = () => {
    $("#heads").value = problem.heads;
    $("#legs").value = problem.legs;
    $("#error").textContent = "";
    dialog.showModal();
  };
  $("#cancel").onclick = () => dialog.close();
  $("form").onsubmit = event => {
    event.preventDefault();
    const next = solve($("#heads").value, $("#legs").value);
    if (!next.valid) {
      $("#error").textContent = ({
        "invalid-heads": t("头数请输入正整数。", "Enter a positive whole number of heads."),
        "invalid-legs": t("腿数请输入正整数。", "Enter a positive whole number of legs."),
        "odd-legs": t("鸡和兔的腿都是成对的，请输入偶数。", "Legs come in pairs. Enter an even number."),
        "too-few-legs": t(`每只至少 2 条腿，总数至少是 ${next.minimumLegs}。`, `Enter at least ${next.minimumLegs} legs.`),
        "too-many-legs": t(`每只最多 4 条腿，总数最多是 ${next.maximumLegs}。`, `Enter at most ${next.maximumLegs} legs.`)
      })[next.reason];
      $(next.reason === "invalid-heads" ? "#heads" : "#legs").focus();
      return;
    }
    problem = next;
    dialog.close();
    setup();
  };
  setup();
})();
