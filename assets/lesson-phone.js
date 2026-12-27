// The lesson owns the step, playback and allowed jumps. Changing axes only reflows the view.
function lessonPhone(kind, graphic, jump) {
  const $ = selector => document.querySelector(selector);
  const mobile = matchMedia($("#phone-layout").media);
  const portrait = matchMedia("(orientation: portrait)");
  const body = document.body;
  const header = $("header");
  const next = $("#next, [data-action=next]");
  const nav = next.closest("footer, nav");
  const edit = $("#edit, [data-action=edit]");
  const frame = document.createElement("div");
  const viewBox = graphic.getAttribute("viewBox");
  frame.className = "phone-graphic";
  const rotate = document.createElement("button");
  rotate.id = "phone-rotate";
  const zoom = document.createElement("button");
  zoom.id = "phone-zoom";
  zoom.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/><path class="plus" d="M10 6v8"/></svg>';
  const picker = document.createElement("div");
  picker.className = "phone-picker";
  picker.innerHTML = '<span></span><select></select>';
  const select = picker.lastChild;
  select.onchange = () => jump(select.selectedIndex);
  select.onkeydown = event => event.stopPropagation();
  let current = 0, total = 0, limit = 0;
  const rotated = () => body.hasAttribute("data-rotated");
  function fitGraphic() {
    const tall = portrait.matches !== rotated();
    const box = tall && body.dataset.portraitBox || body.dataset.phoneBox || viewBox;
    graphic.setAttribute("viewBox", box);
  }
  function labels() {
    const language = MathLab.getLanguage();
    const en = language === "en-US";
    const wide = portrait.matches !== rotated();
    rotate.textContent = en ? "Rotate" : wide ? "横屏" : "竖屏";
    rotate.ariaLabel = en ? (wide ? "Rotate to landscape" : "Rotate to portrait") : rotate.textContent;
    zoom.ariaLabel = en ? "Enlarge diagram" : "放大图示";
    select.ariaLabel = en ? "Choose a step" : "选择步骤";
    if (select.length !== total || select.lang !== language) {
      select.lang = language;
      select.replaceChildren(...Array.from({ length: total }, (_, i) =>
        new Option(en ? "Step " + (i + 1) : "第 " + (i + 1) + " 步", i)));
    }
    for (let i = 0; i < total; i++) select.options[i].disabled = i > limit;
    select.selectedIndex = current;
    picker.firstChild.textContent = (current + 1) + " / " + total;
  }
  function magnify(on) {
    frame.classList.toggle("enlarged", on);
    zoom.setAttribute("aria-pressed", on);
    frame.scrollLeft = on ? (frame.scrollWidth - frame.clientWidth) / 2 : 0;
    frame.scrollTop = on ? (frame.scrollHeight - frame.clientHeight) / 2 : 0;
  }
  zoom.onclick = () => magnify(!frame.classList.contains("enlarged"));
  rotate.onclick = () => {
    body.toggleAttribute("data-rotated");
    fitGraphic();
    magnify(false);
    labels();
  };
  function layout() {
    body.removeAttribute("data-rotated");
    magnify(false);
    if (!mobile.matches) {
      graphic.setAttribute("viewBox", viewBox);
      delete body.dataset.phone;
      rotate.remove();
      zoom.remove();
      picker.remove();
      if (frame.isConnected) frame.replaceWith(graphic);
      return;
    }
    body.dataset.phone = kind;
    fitGraphic();
    if (!frame.isConnected) {
      graphic.replaceWith(frame);
      frame.append(graphic);
      header.append(zoom, rotate);
      nav.insertBefore(picker, next.closest(".actions") || next);
    }
    labels();
  }
  mobile.addEventListener("change", layout);
  portrait.addEventListener("change", layout);
  layout();

  // Native range controls still track the physical x axis when the screen is locked.
  function scrub(event) {
    const slider = event.target;
    if (!rotated() || !event.isPrimary || !slider.matches("input[type=range]")) return;
    if (event.type === "pointerdown") slider.setPointerCapture(event.pointerId);
    else if (!slider.hasPointerCapture(event.pointerId)) return;
    event.preventDefault();
    const rect = slider.getBoundingClientRect();
    const position = portrait.matches ? event.clientY - rect.top : rect.bottom - event.clientY;
    slider.valueAsNumber = Number(slider.min) + (slider.max - slider.min) * (position - 8) / (rect.height - 16);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }
  document.addEventListener("pointerdown", scrub);
  document.addEventListener("pointermove", scrub);
  return {
    get active() { return mobile.matches; },
    update(index, count, last = count - 1) {
      if (current !== index && mobile.matches) {
        magnify(false);
        body.scrollTop = 0;
        window.scrollTo(0, 0);
      }
      current = index;
      total = count;
      limit = last;
      zoom.hidden = kind === "farm" && index === 0;
      edit.ariaLabel = edit.textContent;
      if (mobile.matches) labels();
    }
  };
}
