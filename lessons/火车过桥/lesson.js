(function () {
  const app = document.querySelector("[data-app]");
  if (!app) return;
  const elements = {
    stage: app.querySelector("[data-stage]"),
    progress: app.querySelector("[data-progress]"),
    nextLabel: app.querySelector("[data-next-label]"),
    prevButton: app.querySelector('[data-action="prev"]'),
    nextButton: app.querySelector('[data-action="next"]'),
    settingsDialog: app.querySelector("[data-settings-dialog]"),
    settingsError: app.querySelector("[data-settings-error]"),
    trainLengthInput: app.querySelector('[data-setting="train-length"]'),
    bridgeLengthInput: app.querySelector('[data-setting="bridge-length"]'),
    speedInput: app.querySelector('[data-setting="speed"]')
  };
  const copy = {
    "zh-CN": {
      title: "火车过桥",
      topic: "行程问题",
      think: "想一想",
      edit: "修改题目",
      fullscreen: "全屏讲解",
      prev: "上一页",
      next: "下一页",
      finish: "讲解完成",
      parameters: "题目参数",
      settingsTitle: "换一组数重新演示",
      settingsLead: "应用后会回到第 1 页，并重新生成每一步的路程和时间。",
      trainLengthLabel: "火车长度",
      bridgeLengthLabel: "大桥长度",
      speedLabel: "每秒行驶",
      metres: "米",
      metresPerSecond: "米/秒",
      methodTitle: "课堂演示提示",
      methodCopy: "拖动播放进度条，可以在任意位置停下观察。时间最多显示两位小数。",
      cancel: "取消",
      apply: "应用并重新讲解",
      backLabel: "返回课程目录",
      closeLabel: "关闭",
      playMotion: "播放动态",
      pauseMotion: "暂停",
      replayMotion: "重新播放",
      elapsedTime: "已用时间",
      travelledDistance: "已走路程",
      extraTime: "额外时间",
      extraDistance: "额外路程",
      invalidTrainLength: "火车长度请输入正整数。",
      invalidBridgeLength: "大桥长度请输入正整数。",
      invalidSpeed: "每秒行驶的米数请输入正整数。"
    },
    "en-US": {
      title: "A Train Crossing a Bridge",
      topic: "Speed & distance",
      think: "Think",
      edit: "Change values",
      fullscreen: "Full screen",
      prev: "Previous",
      next: "Next",
      finish: "Lesson complete",
      parameters: "Problem values",
      settingsTitle: "Try another set of values",
      settingsLead: "Applying the values returns to page 1 and rebuilds every distance and time.",
      trainLengthLabel: "Train length",
      bridgeLengthLabel: "Bridge length",
      speedLabel: "Distance travelled each second",
      metres: "metres",
      metresPerSecond: "metres/second",
      methodTitle: "Teaching tip",
      methodCopy: "Drag the slider to inspect any position. Times are shown to two decimal places at most.",
      cancel: "Cancel",
      apply: "Apply and restart",
      backLabel: "Back to lesson catalog",
      closeLabel: "Close",
      playMotion: "Play motion",
      pauseMotion: "Pause",
      replayMotion: "Replay",
      elapsedTime: "Elapsed time",
      travelledDistance: "Distance travelled",
      extraTime: "Extra time",
      extraDistance: "Extra distance",
      invalidTrainLength: "Enter a positive whole-number train length.",
      invalidBridgeLength: "Enter a positive whole-number bridge length.",
      invalidSpeed: "Enter a positive whole-number distance travelled each second."
    }
  };
  const state = {
    trainLength: 800,
    bridgeLength: 1600,
    speed: 40,
    slideIndex: 0,
    values: null,
    slides: []
  };

  const $ = id => document.getElementById(id);
  const number = MathLab.numberText;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia($("mobile-layout").media);
  const portrait = window.matchMedia("(orientation: portrait)");
  let scene;
  let playing = false;
  let playback;

  function language() {
    return MathLab.getLanguage();
  }

  function t(key) {
    return copy[language()][key];
  }

  function tr(zh, en) {
    return language() === "zh-CN" ? zh : en;
  }


  const metres = n => `${number(n)} ${tr("米", "m")}`;
  const seconds = n => `${number(n)} ${tr("秒", "s")}`;
  function timeText(part) {
    if (part.time === 0) return tr("不到 0.01 秒", "under 0.01 s");
    return (part.exactAtHundredth ? "" : tr("约 ", "about ")) + seconds(part.time);
  }

  function division(distance, part) {
    const sign = part.exactAtHundredth ? "=" : "≈";
    return `${distance} ÷ ${state.speed} ${part.time ? sign + " " + seconds(part.time) : "< " + seconds(.01)}`;
  }

  function partsText(part) {
    const {fullSeconds: count, remainderDistance: rest} = part;
    if (rest) return tr(`走了 ${count} 秒，还剩 ${rest} 米，剩下的路程用不到 1 秒。`,
      `After ${count} whole seconds, the last ${rest} m takes less than a second.`);
    return tr(`每 ${state.speed} 米用 1 秒，一共有 ${count} 个 1 秒。`,
      `Each ${state.speed} m takes one second. There are ${count} such intervals.`);
  }

  function buildSlides(v) {
    const {trainLength: a, bridgeLength: b, speed: s, fullCrossing: total} = v;
    const tail = a > b ? tr("车尾还没上桥", "The rear is still before the bridge")
      : a === b ? tr("车尾刚到桥头", "The rear is at the entrance")
      : tr("车尾还在桥上", "The rear is still on the bridge");
    const speed = tr(`每秒行驶 <b>${s} 米</b>`, `travels <b>${s} m</b> each second`);
    return [
      {
        label: tr("读题", "Read"),
        lead: tr(`一列火车长 <b class="gold">${a} 米</b>，${speed}，要通过一座长 <b class="teal">${b} 米</b> 的大桥。`,
          `A <b class="gold">${a} m</b> train ${speed} and crosses a <b class="teal">${b} m</b> bridge.`),
        ask: tr("从车头刚上桥到车尾完全离桥，一共需要多少时间？",
          "How long from the front entering the bridge to the rear leaving it?"),
        hint: tr("题目告诉了我们哪些条件？要我们求什么？", "What do we know, and what must we find?")
      },
      {
        label: tr("人在桥头", "At start"),
        lead: tr(`假想一个人站在桥头，和火车一样，每秒前进 <b>${s} 米</b>。`,
          `Imagine a walker moving at the train’s speed of <b>${s} m per second</b>.`),
        ask: tr("从桥头走到桥尾，需要多少秒？", "How long does it take to reach the far end?"),
        hint: tr("把人看成一个点，指一指他从哪里出发、在哪里停下。", "Treat the walker as a point. Where does it start and finish?")
      },
      {
        label: tr("人走过桥", "Walker moves"),
        lead: tr(`每过 <b>1 秒</b>，小人就向前走 <b>${s} 米</b>。`, `The walker covers <b>${s} m</b> in <b>1 second</b>.`),
        ask: tr("暂停看一看，走了几秒，走了多少米？", "Pause to compare time and distance. How far has the walker gone?"),
        motion: v.personCrossing
      },
      {
        label: tr("人到桥尾", "Walker arrives"),
        lead: tr(`走完全桥的时间 = 桥长 ÷ 每秒走的路程`, "Crossing time = bridge length ÷ distance per second"),
        ask: tr(`${b} 米里有多少个 ${s} 米？`, `How many ${s} m intervals fit in ${b} m?`),
        hint: `${partsText(v.personCrossing)} <b>${division(b, v.personCrossing)}</b>`
      },
      {
        label: tr("过桥前", "Before"),
        lead: tr(`换成火车，车头也从桥头出发，${speed}。`, `The front starts at the entrance. The train ${speed}.`),
        ask: tr("火车和刚才的人有什么不同？", "What makes the train different from the walker?"),
        hint: tr(`火车有 ${a} 米长。开始计时时，车头和车尾分别在哪里？`,
          `The train is ${a} m long. Where are its front and rear when timing starts?`)
      },
      {
        label: tr("过桥中", "Crossing"),
        lead: tr(`跟着车头，先走完 <b class="teal">${b} 米</b> 的桥长。`,
          `Follow the front across the <b class="teal">${b} m</b> bridge.`),
        ask: tr("车头到了桥尾，整列火车就过桥了吗？", "Has the whole train crossed when the front reaches the far end?"),
        motion: v.personCrossing
      },
      {
        label: tr("看车尾", "Check rear"),
        lead: tr(`车头已到桥尾，${tail}。`, `The front is at the far end. ${tail}.`),
        ask: tr("车尾还要走多远，才能完全离开大桥？", "How much farther must the rear travel to clear the bridge?"),
        hint: tr(`车头和车尾正好相隔一个车身长，还要再走 <b class="gold">${a} 米</b>。`,
          `The front and rear are one train length apart. That leaves <b class="gold">${a} m</b> to go.`)
      },
      {
        label: tr("完全离桥", "Rear leaves"),
        lead: tr(`现在盯住车尾，看它什么时候到达桥尾。`, "Watch the rear until it reaches the far end."),
        ask: tr(`再走 <span class="gold">${a} 米</span>，还需要多少秒？`, `How long does the extra <span class="gold">${a} m</span> take?`),
        motion: v.trainClearing
      },
      {
        label: tr("验证答案", "Verify"),
        lead: tr("车尾刚好离桥，车头走过的路程等于桥长加车长。", "The rear has cleared the bridge. The front travelled the bridge length plus the train length."),
        ask: tr(`火车完全过桥需要 <span class="answer">${timeText(total)}</span>。`,
          `The crossing takes <span class="answer">${timeText(total)}</span>.`)
      }
    ];
  }

  function drawEvidence(step) {
    const {start, end, length} = scene;
    const {trainLength: a, bridgeLength: b, speed: s} = state;
    const layer = $("evidence");
    layer.style.setProperty("--bank", start / 13.6 + "cqw");
    layer.classList.toggle("short-train", length < 270);
    const percent = x => x / 13.6 + "%";
    function mark(type, x, y, text, width) {
      const node = document.createElement("span");
      node.className = type;
      node.style.setProperty("--x", percent(x));
      node.style.setProperty("--y", y / 5.6 + "%");
      if (width) node.style.width = percent(width);
      node.innerHTML = text;
      layer.append(node);
      return node;
    }
    function measure(x, width, text, color, y = 439) {
      mark("measure " + color, x, y, `<strong>${text}</strong>`, width);
    }
    layer.querySelectorAll(":scope > :not(.post,.teal)").forEach(node => node.remove());
    if (!layer.children.length) {
      measure(start, end-start, tr(`桥长 ${b} 米`, `Bridge ${b} m`), "teal");
      mark("post", start, 389, tr("桥头", "Start"));
      mark("post", end, 389, tr("桥尾", "End"));
    }
    if (step === 0 || step === 4 || step === 8) {
      measure(step === 8 ? end : start-length, length, tr(`车长 ${a} 米`, `Train ${a} m`), "gold");
    }
    if (step <= 3) {
      mark("speed", step ? start : start-length/2, 185, tr(`${s} 米/秒`, `${s} m/s`) +
        '<svg viewBox="0 0 42 18"><path d="M1 9h38m-8-7 8 7-8 7"/></svg>');
      if (step === 1) mark("zero",start,439,metres(0));
    }
    if (step >= 4 && step <= 7) {
      mark("pin rear", start-length, 226, tr("车尾", "Rear")).id = "rear";
      mark("pin", start, 226, tr("车头", "Front")).id = "front";
    }
    if (step === 6 || step === 7) {
      measure(end-length, length, tr(`还差 ${a} 米`, `${a} m left`), "gold remaining", 164);
    }
    if (step === 3 && b/s <= 64) {
      const ticks = mark("ticks",start,361,"",end-start);
      ticks.style.backgroundSize = (100*s/b) + "% 100%";
    }
  }

  function updatePosition(p, running) {
    const step = state.slideIndex;
    const part = state.slides[step].motion;
    if (!part) return;
    playing = running;
    const x = scene.move(step, p);
    if ($("rear")) {
      $("rear").style.left = (x-scene.length)/13.6+"%";
      $("front").style.left = x/13.6+"%";
    }
    const distance = part.distance*p;
    $("time").textContent = p === 1 ? timeText(part) : seconds(distance/state.speed);
    $("distance").textContent = metres(distance);
    $("seek").value = Math.round(p*1000);
    $("seek").setAttribute("aria-valuetext", $("time").textContent + " · " + $("distance").textContent);
    $("seek").style.setProperty("--filled", p*100+"%");
    $("play-label").textContent = t(running ? "pauseMotion" : p === 1 ? "replayMotion" : "playMotion");
    $("play-icon").setAttribute("d", running ? "M6 4v16M18 4v16" : p === 1 ?
      "M4 10a8 8 0 1 1 1 7M4 4v6h6" : "M6 4v16l13-8Z");
    if (step === 7) {
      const label = document.querySelector(".remaining strong");
      label.textContent = p === 1 ? division(part.distance,part)
        : tr(`还差 ${number(part.distance-distance)} 米`, `${number(part.distance-distance)} m left`);
      const bar = label.parentElement;
      bar.style.left = (x-scene.length)/13.6+"%";
      bar.style.width = (scene.length*(1-p))/13.6+"%";
      if (!part.dividesEvenly) {
        $("lead").textContent = p === 1 ? partsText(part) : state.slides[step].lead;
      }
    }
  }

  function toggleMotion() {
    if (reduced.matches) playback.setProgress(1);
    else playback.playPause();
  }

  function renderProgress() {
    elements.progress.setAttribute("aria-label",tr("讲解进度","Lesson progress"));
    $("step-number").textContent = `${state.slideIndex + 1} / ${state.slides.length}`;
    $("step-select").selectedIndex = state.slideIndex;
    state.slides.forEach(({label},i) => {
      let button = elements.progress.children[i];
      if (!button) {
        button = document.createElement("button");
        button.dataset.slideIndex = i;
        elements.progress.append(button);
      }
      button.className = i < state.slideIndex ? "done" : "";
      if (i === state.slideIndex) button.setAttribute("aria-current","step");
      else button.removeAttribute("aria-current");
      button.innerHTML = `<span>${i+1}</span>${label}`;
      button.setAttribute("aria-label",tr(`第 ${i+1} 步，共 9 步，${label}`,`Step ${i+1} of 9, ${label}`));
    });
  }

  function renderSlide(progress = 0) {
    const i = state.slideIndex;
    const slide = state.slides[i];
    elements.stage.dataset.step = i+1;
    $("lead").innerHTML = slide.lead;
    $("question").innerHTML = slide.ask;
    $("valley").setAttribute("aria-label", slide.label + " " + $("lead").textContent);
    $("prompt").hidden = !slide.hint;
    $("hint").innerHTML = slide.hint || "";
    $("player").hidden = !slide.motion;
    $("proof").hidden = i !== 8;
    $("proof").replaceChildren();
    $("scale-note").hidden = !scene.schematic;
    $("scale-note").textContent = tr("示意图，长度不按比例","Diagram not to scale");
    elements.prevButton.disabled = i === 0;
    elements.nextButton.disabled = i === 8;
    elements.nextLabel.textContent = t(i === 8 ? "finish" : "next");
    renderProgress();
    scene.show(i);
    drawEvidence(i);
    if (slide.motion) {
      $("time-name").textContent = t(i === 7 ? "extraTime" : "elapsedTime");
      $("distance-name").textContent = t(i === 7 ? "extraDistance" : "travelledDistance");
      $("seek").setAttribute("aria-label",tr("拖动查看行进位置","Seek through crossing"));
      const duration = i === 7 ? Math.max(2400, Math.min(9000, 6400*scene.length/(scene.end-scene.start))) : 6400;
      playback = MathLab.createPlayback({ duration, onProgress: updatePosition });
      playback.setProgress(progress);
    } else {
      scene.move(i, i === 3 || i === 6 ? 1 : 0);
      if (i === 6) {
        $("rear").style.left = (scene.end-scene.length)/13.6+"%";
        $("front").style.left = scene.end/13.6+"%";
      }
      if (i === 8) {
        const {bridgeLength:b, trainLength:a, speed:s, totalDistance:d, fullCrossing:total} = state.values;
        const check = total.exactAtHundredth ? `${total.time} × ${s} = ${metres(d)}`
          : `${total.fullSeconds} × ${s} + ${total.remainderDistance} = ${metres(d)}`;
        $("proof").innerHTML = `<div><small>${tr("总路程","Distance")}</small><b><span class="teal">${b}</span> + <span class="gold">${a}</span> = ${metres(d)}</b></div>
          <div><small>${tr("过桥时间","Time")}</small><b>${division("("+b+" + "+a+")",total)}</b></div>
          <div><small>${tr("验算","Check")}</small><b>${check}</b></div>`;
      }
    }
  }

  function updateOrientation() {
    const toLandscape = portrait.matches !== document.body.hasAttribute("data-rotated");
    $("rotate-label").textContent = tr(toLandscape ? "横屏" : "竖屏", "Rotate");
    const button = app.querySelector('[data-action="rotate"]');
    button.setAttribute("aria-label", toLandscape ? tr("切换到横屏", "Rotate to landscape") : tr("切换到竖屏", "Rotate to portrait"));
  }

  function followScreen() {
    document.body.removeAttribute("data-rotated");
    updateOrientation();
  }
  portrait.addEventListener("change", followScreen);
  mobile.addEventListener("change", followScreen);

  function applyStaticCopy() {
    updateOrientation();
    app.querySelectorAll("[data-copy]").forEach((node) => {
      const value = t(node.dataset.copy);
      if (typeof value === "string") node.textContent = value;
    });
    app.querySelector("[data-action='back']").setAttribute("aria-label", t("backLabel"));
    app.querySelector("[data-action='edit']").setAttribute("aria-label", t("edit"));
    app.querySelector("[data-action='close-settings']").setAttribute("aria-label", t("closeLabel"));
    document.title = `${t("title")} - Math Motion Lab`;
  }


  function rebuildLesson({ preserveSlide = false } = {}) {
    const progress = preserveSlide && playback ? playback.getProgress() : 0;
    if (playing) playback.playPause();
    if (!preserveSlide) {
      state.slideIndex = 0;
      state.values = MathLabModels.quantity.trainBridgeState(state.trainLength,state.bridgeLength,state.speed);
      scene = createCrossingScene($("valley"),state.values);
    }
    state.slides = buildSlides(state.values);
    $("step-select").setAttribute("aria-label", tr("跳到指定步骤", "Jump to step"));
    $("step-select").replaceChildren(...state.slides.map(({label}, i) => new Option(`${i+1} · ${label}`, i)));
    $("evidence").replaceChildren();
    applyStaticCopy();
    const fullscreen = app.querySelector('[data-action="fullscreen"]');
    fullscreen.toggleAttribute("data-unsupported", !document.fullscreenEnabled);
    fullscreen.title = t("fullscreen");
    fullscreen.setAttribute("aria-label",t("fullscreen"));
    document.querySelector(".skip-link").textContent = tr("跳到讲题舞台","Skip to the lesson");
    renderSlide(progress);
  }

  function goToSlide(nextIndex) {
    if (nextIndex < 0 || nextIndex >= state.slides.length || nextIndex === state.slideIndex) return;
    if (playing) playback.playPause();
    const backwards = nextIndex === state.slideIndex-1;
    state.slideIndex = nextIndex;
    renderSlide(backwards ? 1 : 0);
  }

  function settingsMessage(result) {
    const messages = {
      "invalid-train-length": "invalidTrainLength",
      "invalid-bridge-length": "invalidBridgeLength",
      "invalid-speed": "invalidSpeed"
    };
    return t(messages[result.reason] || "invalidTrainLength");
  }

  function openSettings() {
    if (playing) playback.playPause();
    elements.trainLengthInput.value = String(state.trainLength);
    elements.bridgeLengthInput.value = String(state.bridgeLength);
    elements.speedInput.value = String(state.speed);
    elements.settingsError.hidden = true;
    elements.settingsDialog.showModal();
  }

  function closeSettings() {
    elements.settingsDialog.close();
  }

  function applySettings() {
    const result = MathLabModels.quantity.trainBridgeState(
      elements.trainLengthInput.value,
      elements.bridgeLengthInput.value,
      elements.speedInput.value
    );
    if (result.valid && !Number.isSafeInteger(result.totalDistance)) {
      elements.settingsError.textContent = tr("两段长度之和过大，请减小数值。","Enter smaller lengths to keep the sum precise.");
      elements.settingsError.hidden = false;
      return;
    }
    if (!result.valid) {
      elements.settingsError.textContent = settingsMessage(result);
      elements.settingsError.hidden = false;
      const field = result.reason.slice("invalid-".length);
      app.querySelector(`[data-setting="${field}"]`).focus();
      return;
    }
    state.trainLength = result.trainLength;
    state.bridgeLength = result.bridgeLength;
    state.speed = result.speed;
    elements.settingsError.hidden = true;
    closeSettings();
    rebuildLesson();
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen?.();
    } else {
      await document.documentElement.requestFullscreen?.();
    }
  }

  app.addEventListener("click", (event) => {
    const slideButton = event.target.closest("[data-slide-index]");
    if (slideButton) {
      goToSlide(Number(slideButton.dataset.slideIndex));
      return;
    }
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (action === "prev") goToSlide(state.slideIndex - 1);
    if (action === "next") goToSlide(state.slideIndex + 1);
    if (action === "edit") openSettings();
    if (action === "rotate") {
      document.body.toggleAttribute("data-rotated");
      updateOrientation();
    }
    if (action === "fullscreen") toggleFullscreen();
    if (action === "motion-toggle") toggleMotion();
    if (action === "close-settings" || action === "cancel-settings") closeSettings();
    if (action === "apply-settings") applySettings();
  });

  $("step-select").addEventListener("change", event => goToSlide(event.target.selectedIndex));
  const seek = $("seek");
  seek.addEventListener("input", () => playback.setProgress(seek.valueAsNumber / 1000));
  // A rotated horizontal range can still interpret touch as a horizontal swipe.
  function seekRotated(event) {
    if (!document.body.hasAttribute("data-rotated") || !event.isPrimary) return;
    if (event.type === "pointerdown") {
      seek.setPointerCapture(event.pointerId);
    } else if (!seek.hasPointerCapture(event.pointerId)) return;
    event.preventDefault();
    const bounds = seek.getBoundingClientRect();
    const distance = portrait.matches ? event.clientY - bounds.top : bounds.bottom - event.clientY;
    const thumb = parseFloat(getComputedStyle(seek).getPropertyValue("--thumb-size"));
    playback.setProgress((distance - thumb / 2) / (bounds.height - thumb));
  }
  seek.addEventListener("pointerdown", seekRotated);
  seek.addEventListener("pointermove", seekRotated);
  elements.stage.addEventListener("click", event => {
    if (mobile.matches) return;
    if (!event.target.closest("button,input,#player") && !window.getSelection().toString()) goToSlide(state.slideIndex+1);
  });
  document.addEventListener("keydown", event => {
    if (elements.settingsDialog.open || event.target.matches("input,select") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") goToSlide(state.slideIndex - 1);
    if (event.key === "ArrowRight" || (event.key === " " && !event.target.matches("button,a"))) {
      event.preventDefault();
      goToSlide(state.slideIndex + 1);
    }
    if (event.key === "Enter" && event.target === elements.stage) goToSlide(state.slideIndex+1);
  });
  MathLab.bindLanguageToggle(() => rebuildLesson({ preserveSlide: true }));
  rebuildLesson();
})();
