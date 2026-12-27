// A shared drawing surface for the four table-top investigations.
const MathDesk = (() => {
  const tr = (zh, en) => MathLab.getLanguage() === "zh-CN" ? zh : en;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
  const label = (x, y, value, color = "ink", size = 25) =>
    `<text x="${x}" y="${y}" class="${color}" font-size="${size}">${value}</text>`;
  const line = (x, y, x2, y2, color = "ink", width = 3, dash = "") =>
    `<path d="M${x} ${y}L${x2} ${y2}" stroke="var(--${color})" stroke-width="${width}" stroke-dasharray="${dash || 'none'}" fill="none"/>`;
  function measure(x, y, length, value, color, vertical = false) {
    return `<g transform="translate(${x} ${y}) rotate(${vertical ? -90 : 0})">
      ${line(0,0,length,0,color,2)}${line(0,-8,0,8,color)}${line(length,-8,length,8,color)}
      ${label(length/2,-12,value,color)}</g>`;
  }

  const icons = {
    back: "M20 12H4 M11 5l-7 7 7 7",
    edit: "M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
    prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7"
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[key]}"/></svg>`;
  function mount(config) {
    const $ = selector => document.querySelector(selector);
    $("main").innerHTML = `
      <header><a href="../../index.html">${icon("back")}</a>
        <h1></h1><span id="topic"></span>
        <button id="edit">${icon("edit")}<span></span></button>
        <button data-language-toggle></button><button id="full">${icon("full")}</button>
      </header>
      <section id="desk" tabindex="0" aria-labelledby="ask">
        <h2 id="ask"></h2>
        <svg id="drawing" viewBox="0 0 1120 360" role="img"></svg>
        <div id="evidence" aria-live="polite"><strong></strong><p></p></div>
        <div id="tools">
          <div id="player"><button id="play"></button><input id="seek" type="range" min="0" max="1000"></div>
          <label id="switch"><input id="toggle" type="checkbox" checked><span></span></label>
        </div>
      </section>
      <footer><button id="prev">${icon("prev")}<span></span></button>
        <div id="progress"><div id="count"></div><div id="track"><i></i></div></div>
        <button id="next" class="primary"><span></span>${icon("next")}</button></footer>
      <dialog aria-labelledby="dialog-title">
        <form novalidate><h2 id="dialog-title"></h2><div id="fields"></div>
        <p id="error" role="alert"></p>
        <div class="actions"><button type="button" id="cancel"></button><button class="primary" id="apply"></button></div></form>
      </dialog>`;

    const svg = $("#drawing");
    const phone = lessonPhone("desk", svg, n => show(n));
    const dialog = $("dialog");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let values = { ...config.defaults };
    let lesson, index = 0, player, progress = 1, running = false;
    const current = () => lesson.steps[index];
    function paint(p, playing) {
      progress = p;
      running = playing;
      const step = current();
      const frame = lesson.draw(index, p, $("#toggle").checked);
      svg.innerHTML = frame;
      $("#seek").value = Math.floor(p * 1000);
      $("#play").textContent = playing ? tr("暂停", "Pause") :
        p === 1 ? tr("重播", "Replay") : tr("播放", "Play");
      const ready = p === 1;
      const proof = ready ? step[2] || "" : "";
      const note = index === 0 ? tr("请用自己的话说说，知道了什么，要找什么？",
        "In your own words, what do you know and what do you need to find?") :
        ready ? step[3] : step[4] ? lesson.reading(index, p) : "";
      $("#evidence strong").innerHTML = proof;
      $("#evidence p").textContent = note;
      svg.setAttribute("aria-label", [step[1], $("#evidence strong").textContent, note].join(" "));
    }
    function play() {
      if (reduced.matches) player.setProgress(1);
      else player.playPause();
    }
    function show(n, animate = false, start = 1) {
      if (n < 0 || n >= lesson.steps.length) return;
      if (running) player.setProgress(progress);
      index = n;
      const step = current();
      $("#ask").textContent = step[1];
      $("#count").textContent = `${n + 1} / ${lesson.steps.length}　${step[0]}`;
      phone.update(n, lesson.steps.length);
      $("#track i").style.width = `${100 * (n + 1) / lesson.steps.length}%`;
      $("#prev").disabled = n === 0;
      $("#next").disabled = n === lesson.steps.length - 1;
      $("#player").hidden = !step[4];
      $("#switch").hidden = !step[5];
      $("#switch span").textContent = step[5] || "";
      player = MathLab.createPlayback({ duration: step[4] || 280, onProgress: paint });
      if (animate && !reduced.matches) player.playPause();
      else player.setProgress(start);
    }
    function refresh() {
      lesson = config.build(values);
      document.documentElement.lang = MathLab.getLanguage();
      $("h1").textContent = MathLab.text(`lessons.${config.id}.title`);
      document.title = $("h1").textContent + " - Math Motion Lab";
      $("#topic").textContent = lesson.topic;
      $("header a").ariaLabel = tr("返回课程目录", "Back to lessons");
      $("#full").ariaLabel = tr("切换全屏", "Toggle full screen");
      $("#edit span").textContent = $("#dialog-title").textContent = tr("修改题目", "Edit problem");
      $("#seek").ariaLabel = tr("本步演示进度", "Current demonstration");
      $("#prev span").textContent = tr("上一步", "Previous");
      $("#next span").textContent = tr("下一步", "Next");
      $("#cancel").textContent = tr("取消", "Cancel");
      $("#apply").textContent = tr("应用并重新讲解", "Apply and restart");
      show(index, false, progress);
    }
    $("#edit").onclick = () => {
      if (running) player.setProgress(progress);
      $("#error").textContent = "";
      $("#fields").innerHTML = lesson.fields.map(([key, title, opts]) => {
        const input = typeof opts === "string" && opts.startsWith("range ")
          ? `<output>${values[key]}</output><input name="${key}" type="range" value="${values[key]}" ${opts.slice(6)}>`
          : Array.isArray(opts)
          ? `<select name="${key}">${opts.map(([id, name]) =>
            `<option value="${id}" ${id === values[key] ? "selected" : ""}>${name}</option>`).join("")}</select>`
          : `<input name="${key}" type="number" value="${values[key]}" required ${opts || 'min="1" step="1"'}>`;
        return `<label>${title}${input}</label>`;
      }).join("");
      dialog.showModal();
    };
    $("#fields").oninput = ({ target }) => {
      if (target.type === "range") target.previousElementSibling.value = target.value;
    };
    $("#cancel").onclick = () => dialog.close();
    $("form").onsubmit = event => {
      event.preventDefault();
      const next = {};
      for (const field of $("#fields").querySelectorAll("input,select")) {
        if (!field.validity.valid || (field.type === "number" && Math.abs(field.valueAsNumber) > Number.MAX_SAFE_INTEGER)) {
          $("#error").textContent = field.parentElement.firstChild.textContent +
            tr("，请输入符合范围和步长的数。", " — enter a value within the range using the given step.");
          field.focus();
          return;
        }
        next[field.name] = field.tagName === "SELECT" ? field.value : field.valueAsNumber;
      }
      const error = config.validate?.(next);
      if (error) {
        $("#error").textContent = error;
        return;
      }
      dialog.close();
      values = next;
      $("#toggle").checked = true;
      index = 0;
      progress = 1;
      refresh();
    };
    $("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    $("#play").onclick = play;
    $("#seek").oninput = e => player.setProgress(Number(e.target.value) / 1000);
    $("#toggle").onchange = () => paint(progress, running);
    $("#prev").onclick = () => show(index - 1);
    $("#next").onclick = () => show(index + 1, true);
    $("#desk").onclick = event => {
      if (!phone.active && !event.target.closest("#tools,[data-drag]") && !dragged && !getSelection().toString()) $("#next").click();
      dragged = false;
    };
    let drag, dragged = false;
    svg.addEventListener("pointerdown", event => {
      dragged = false;
      if (!event.target.closest("[data-drag]")) return;
      dragged = true;
      svg.setPointerCapture(event.pointerId);
      player.setProgress(progress);
      drag = { start: drawingX(event), p: progress };
    });
    function drawingX(event) {
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
    }
    svg.addEventListener("pointermove", event => {
      if (!drag) return;
      dragged = true;
      player.setProgress(drag.p - (drawingX(event) - drag.start) / lesson.travel);
    });
    svg.addEventListener("lostpointercapture", () => { drag = null; });
    document.addEventListener("keydown", event => {
      if (dialog.open || event.altKey || event.metaKey || event.ctrlKey || event.target.matches("input,select")) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        $(event.key === "ArrowRight" ? "#next" : "#prev").click();
      } else if (event.key === " " && !event.target.closest("button,a")) {
        event.preventDefault();
        if (current()[4]) play();
        else $("#next").click();
      }
    });
    reduced.onchange = () => { if (reduced.matches) player.setProgress(1); };
    MathLab.bindLanguageToggle(refresh);
    refresh();
  }
  return { mount, tr, label, measure, line, repeat };
})();
