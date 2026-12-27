window.TransferClass = (() => {
  const select = selector => document.querySelector(selector);
  const action = name => select(`[data-action="${name}"]`);
  const scene = select("#lesson-stage svg");
  const dialog = select("dialog");
  const form = select("form");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tr = (zh, en) => MathLab.getLanguage() === "zh-CN" ? zh : en;
  const teal = value => `<span class="teal">${value}</span>`;
  const gold = value => `<span class="gold">${value}</span>`;
  const check = value => `<span class="check">✓ ${value}</span>`;
  const rect = (x, y, w, h, fill, r = 0, stroke = "none", weight = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${stroke}" stroke-width="${weight}"/>`;
  const label = (x, y, value, size = 23, color = "ink") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="var(--${color})">${value}</text>`;
  const brace = (left, right, y, color = "teal", up = false) =>
    `<path d="M${left} ${y}v${up ? -10 : 10}H${right}V${y}" fill="none" stroke="var(--${color})" stroke-width="3" stroke-linecap="round"/>`;

  // Keep the same objects between stops. Only changed positions travel.
  const groups = new Map();
  function layer(key, content, x = 0, y = 0, visible = true) {
    if (!groups.has(key)) {
      const node = document.createElementNS(scene.namespaceURI, "g");
      node.dataset.layer = key;
      scene.append(node);
      groups.set(key, {node});
    }
    const group = groups.get(key);
    if (content !== group.content) {
      group.node.innerHTML = content;
      group.content = content;
    }
    group.node.style.transform = `translate(${x}px, ${y}px)`;
    group.node.style.opacity = visible ? "1" : "0";
    group.node.setAttribute("aria-hidden", !visible);
  }

  function start({model, fields, build, errors}) {
    const phone = lessonPhone("transfer", scene, i => show(i, false));
    let values = fields.map(field => field[1]);
    let lesson;
    let stop = 0;
    let timer;

    function show(index, animate = true) {
      clearTimeout(timer);
      stop = index;
      const {steps, draw} = lesson;
      const [question, equation, hint = ""] = steps[index];
      const last = index === steps.length - 1;
      select("#lesson-stage").classList.toggle("opening", index === 0);
      select("#question").textContent = question;
      draw(index);
      scene.setAttribute("aria-label", [question, ...Array.from(scene.querySelectorAll('g[aria-hidden="false"] text'), t => t.textContent)].join(" · "));
      action("prev").disabled = index === 0;
      action("next").textContent = last ? tr("重新讲解", "Restart") : tr("下一步 →", "Next →");
      select("#count").textContent = `${index + 1} / ${steps.length}`;
      phone.update(index, steps.length);
      select("progress").max = steps.length;
      select("progress").value = index + 1;
      select("progress").setAttribute("aria-label", tr("讲解进度", "Lesson progress"));
      const proof = select("#proof");
      function reveal() {
        select("#equation").innerHTML = equation;
        select("#hint").innerHTML = hint;
        proof.setAttribute("aria-busy", "false");
      }
      if (animate && !reduced.matches) {
        proof.setAttribute("aria-busy", "true");
        timer = setTimeout(reveal, 330);
      } else reveal();
    }

    function refresh() {
      scene.replaceChildren();
      groups.clear();
      lesson = build(model(...values));
      document.title = `${lesson.title} - Math Motion Lab`;
      select("h1").textContent = lesson.title;
      select("#topic").textContent = lesson.topic;
      select(".skip").textContent = tr("跳到讲题舞台", "Skip to the lesson");
      action("back").setAttribute("aria-label", tr("返回课程目录", "Back to catalog"));
      action("prev").textContent = tr("← 上一步", "← Previous");
      action("edit").textContent = select("#edit-title").textContent = tr("编辑题目", "Edit problem");
      action("apply-settings").textContent = tr("应用并重新讲解", "Apply and restart");
      action("cancel-settings").textContent = tr("取消", "Cancel");
      select("#fields").innerHTML = fields.map(([name, , zh, en]) =>
        `<label>${tr(zh, en)}<input name="${name}" data-setting="${name}" type="text" inputmode="numeric" autocomplete="off" spellcheck="false"></label>`).join("");
      fullscreenLabel();
      show(stop, false);
    }

    function validate() {
      const result = model(...new FormData(form).values());
      const message = select("#message");
      message.classList.toggle("valid", result.valid);
      message.textContent = result.valid ? tr("可以用这组数重新讲解。", "These numbers work.") :
        tr(...(errors[result.reason] || ["请填写正整数，倍数至少为 2。", "Use positive whole numbers and a multiplier of at least 2."]));
      return result.valid;
    }

    function fullscreenLabel() {
      action("fullscreen").textContent = document.fullscreenElement ? tr("退出全屏", "Exit full screen") : tr("全屏", "Full screen");
    }

    const next = () => { if (stop < lesson.steps.length - 1) show(stop + 1); };
    const prev = () => { if (stop > 0) show(stop - 1); };
    action("prev").onclick = prev;
    action("next").onclick = () => stop === lesson.steps.length - 1 ? show(0) : next();
    select("#lesson-stage").onclick = () => { if (!phone.active) next(); };
    action("fullscreen").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    document.addEventListener("fullscreenchange", fullscreenLabel);
    action("edit").onclick = () => {
      fields.forEach(([key], i) => { form.elements[key].value = values[i]; });
      validate();
      dialog.showModal();
    };
    action("cancel-settings").onclick = () => dialog.close();
    form.oninput = validate;
    form.onsubmit = event => {
      event.preventDefault();
      if (!validate()) return;
      values = Array.from(new FormData(form).values());
      stop = 0;
      dialog.close();
      refresh();
      select("#lesson-stage").focus();
    };
    document.addEventListener("keydown", event => {
      if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      if ([" ", "Enter"].includes(event.key) && event.target.closest("a, button")) return;
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(event.key)) next();
      else if (["ArrowLeft", "PageUp"].includes(event.key)) prev();
      else return;
      event.preventDefault();
    });
    MathLab.bindLanguageToggle(refresh);
    refresh();
  }
  return {start, tr, teal, gold, check, layer, rect, label, brace};
})();
