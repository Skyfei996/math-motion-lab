/* A single sheet of graph paper for number tiles and written arithmetic. */
window.NumberWorkshop = (() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const t = (zh, en) => MathLab.getLanguage() === "zh-CN" ? zh : en;
  const formula = (s, style = "") => `<p class="formula ${style}">${s}</p>`;
  const note = (s, style = "") => `<p class="${style}">${s}</p>`;
  const motion = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);
  const text = (x, y, size, content, fill = "#18343e") =>
    `<text x="${x}" y="${y}" font-size="${size}" style="fill:${fill}">${content}</text>`;
  const board = `
    <defs>
      <linearGradient id="wood" x2=".28" y2="1">
        <stop stop-color="#f8c783"/><stop offset=".45" stop-color="#df9950"/><stop offset="1" stop-color="#cd8240"/>
      </linearGradient>
      <linearGradient id="ivory" x2=".08" y2="1">
        <stop stop-color="#fffef5"/><stop offset="1" stop-color="#ffedc8"/>
      </linearGradient>
      <pattern id="grain" width="160" height="26" patternUnits="userSpaceOnUse">
        <path d="M0 5Q38 11 80 5T160 5M0 18Q44 13 80 18T160 18" fill="none" stroke="#873d16" opacity=".14" stroke-width="2"/>
      </pattern>
      <g id="bolt"><circle r="7" fill="#864820"/><circle r="5.3" fill="#ffe1a3"/><path d="M-3 -3L3 3" stroke="#9e6124" stroke-width="2"/></g>
      <marker id="arrow" markerWidth="4" markerHeight="4" refX="3.3" refY="2" orient="auto-start-reverse"><path d="M0 0L4 2L0 4Z" fill="#963b08"/></marker>
    </defs>
    <rect x="14" y="25" width="532" height="526" rx="33" fill="#62371923"/>
    <rect x="14" y="19" width="532" height="526" rx="28" fill="#ac6031" stroke="#773d20" stroke-width="3"/>
    <rect x="14" y="13" width="532" height="526" rx="28" fill="url(#wood)" stroke="#874921" stroke-width="3"/>
    <rect x="15" y="14" width="530" height="524" rx="27" fill="url(#grain)" stroke="#fdd696" stroke-width="2"/>
    <rect x="35" y="32" width="490" height="490" rx="12" fill="#345e58" stroke="#784420" stroke-width="3"/>
    <path d="M43 40H518V515H43Z" fill="#648a7f"/>
    <use href="#bolt" x="31" y="30"/><use href="#bolt" x="529" y="30"/>
    <use href="#bolt" x="31" y="523"/><use href="#bolt" x="529" y="523"/>
    <g id="wells"></g><g id="tiles"></g><g id="marks"></g>`;

  const center = (n, [r,c]) => [46 + (c + .5) * 468 / n, 43 + (r + .5) * 468 / n];
  const edge = (n, i) => 46 + i * 468 / n;
  function split(n, width) {
    let path = "";
    for (let i = width; i < n; i += width) {
      path += `M${edge(n,i)} 42v470 M45 ${edge(n,i)-3}h470`;
    }
    return `<path d="${path}" fill="none" stroke="#154d48" stroke-width="${n>=12?2:4}"/>`;
  }

  // Every number owns one SVG group. Swap its position without replacing its neighbours.
  function grid(n) {
    const size = 468/n;
    const inset = n > 10 ? .75 : 2;
    const radius = Math.min(12,size*.1);
    const wells = $("#wells");
    const tiles = $("#tiles");
    const marks = $("#marks");
    wells.replaceChildren();
    tiles.replaceChildren();
    marks.replaceChildren();
    const mask = svg("mask");
    mask.id = "gaps";
    mask.innerHTML = '<rect width="560" height="560" fill="white"/>';
    wells.append(mask);
    const rect = `x="${-size/2+inset}" y="${-size/2+inset}" width="${size-2*inset}" height="${size-2*inset}" rx="${radius}"`;
    const nodes = [];
    const slots = [];
    for (let i = 0; i < n*n; i++) {
      const [x,y] = center(n,[Math.floor(i/n),i%n]);
      const gap = svg("rect");
      gap.setAttribute("fill","black");
      gap.setAttribute("x",x-size*.46);
      gap.setAttribute("y",y-size*.31);
      gap.setAttribute("width",size*.92);
      gap.setAttribute("height",size*.62);
      mask.append(gap);
      const well = svg("g");
      well.setAttribute("transform",`translate(${x} ${y})`);
      well.innerHTML = `<rect ${rect} class="slot"/>`;
      slots.push(well.firstChild);
      wells.append(well);
      const tile = svg("g");
      const fontSize = Math.min(68,Math.max(16, size * (n>=10 ? .49 : .44)));
      tile.innerHTML = `<rect ${rect} class="piece"/>${text(0,fontSize*.35,fontSize,i+1)}`;
      if (i>=99 && n>=14) {
        tile.lastChild.setAttribute("textLength",size-5);
        tile.lastChild.setAttribute("lengthAdjust","spacingAndGlyphs");
      }
      tile.style.display = "none";
      nodes.push(tile);
      tiles.append(tile);
    }
    return function draw({cells=[], shade=()=>"", marks: ink="", aria, turn, labels}, animate) {
      const seen = new Set();
      let changed = false;
      for (let r=0; r<n; r++) for (let c=0; c<n; c++) {
        const value = cells[r]?.[c];
        const tone = shade(r,c,value);
        const slot = slots[r*n+c];
        slot.setAttribute("class","slot " + (value ? "" : tone));
        if (!value) continue;
        seen.add(value);
        const tile = nodes[value-1];
        const [x,y] = center(n,[r,c]);
        const start = tile.style.transform;
        const end = `translate(${x}px, ${y}px)`;
        const hidden = tile.style.display === "none";
        const old = tile.firstChild.getAttribute("class");
        tile.style.display = "";
        const label = tile.querySelector(".label");
        if (labels && n<=7 && !label) {
          tile.children[1].setAttribute("dy",-size*.09);
          tile.insertAdjacentHTML("beforeend",`<text class="label" y="${size*.37}" font-size="${Math.max(16,size*.18)}">${Math.floor((value-1)/n)} · ${(value-1)%n}</text>`);
        } else if (!labels && label) {
          label.remove();
          tile.children[1].removeAttribute("dy");
        }
        tile.style.transform = end;
        tile.firstChild.setAttribute("class","piece " + tone);
        if (!animate) continue;
        if (hidden) {
          tile.animate([{ transform: end+" translateY(-10px)", opacity: .2 },{ transform: end, opacity: 1 }],260);
        } else if (start !== tile.style.transform) {
          if (turn) {
            const frames = Array.from({length:13},(_,i)=>{
              const angle = (i-12)*Math.PI/12;
              const dx = (x-280)*Math.cos(angle)-(y-277)*Math.sin(angle);
              const dy = (y-277)*Math.cos(angle)+(x-280)*Math.sin(angle);
              const scale = 1-.34*Math.abs(Math.sin(angle*2));
              return { transform:`translate(${280+dx*scale}px, ${277+dy*scale}px) scale(${scale})` };
            });
            tile.animate(frames,{duration:650,easing:"ease-in-out"});
          } else {
            tiles.append(tile);
            tile.animate([{transform:start},{transform:end}],{duration:320,easing:"ease-in-out"});
          }
        } else if (old !== "piece " + tone && tone) {
          tile.firstChild.animate([{ fill: "#fff5d8" },{}],230);
        } else continue;
        changed = true;
      }
      nodes.forEach((node,i)=>{ if (!seen.has(i+1)) node.style.display="none"; });
      if (marks.dataset.ink !== ink) {
        marks.dataset.ink = ink;
        marks.innerHTML = ink;
        if (animate && ink) {
          marks.animate([{opacity:.1},{opacity:1}],210);
          changed = true;
        }
      }
      $("#board").setAttribute("aria-label",aria || cells.map(row=>row.map(v=>v||"·").join(" ")).join(" / ") || `${n} × ${n}`);
      return changed;
    };
  }

  function intro(n) {
    return {
      question:t("怎样把这些数填进方格？","How can we fill this square?"),
      proof:note(t(`把 <b>1 到 ${n*n}</b> 填进 <b>${n} × ${n}</b> 的方格，每格一个数，每个数只用一次。`,`Place <b>1 through ${n*n}</b> in a <b>${n} × ${n}</b> square. Use each number exactly once.`)) +
        note(t("每行、每列和两条对角线上的数相加，和都要相等。","Every row, every column and both diagonals must have the same sum.")) +
        note(t("请用自己的话说说，已知什么，要找什么？","In your own words, what do we know and what must we find?"),"check")
    };
  }
  function target({order:n,magicSum,totalSum}) {
    return {
      question:t("每一行要凑成多少？","What total does each row need?"),
      shade:(r)=>r===0?"focus":"known",
      proof:formula(`1 + 2 + … + ${n*n} = <b>${totalSum}</b>`) +
        note(t(`所有数恰好填满 ${n} 行。把总和平均分给这些行。`,`All the numbers fill ${n} rows. Share the total equally among them.`)) +
        formula(`<b>${totalSum}</b> ÷ ${n} = <strong>${magicSum}</strong>`) +
        note(t("这个共同的和叫作幻和。","We call this the magic sum."))
    };
  }
  function lineName({type,index}) {
    if(type==="row") return t(`第 ${index+1} 行`,`Row ${index+1}`);
    if(type==="column") return t(`第 ${index+1} 列`,`Column ${index+1}`);
    return index ? t("右上至左下","Top right to bottom left") : t("左上至右下","Top left to bottom right");
  }
  const along = (line,r,c) => line.coordinates.some(([a,b])=>a===r && b===c);
  function verify(model,k) {
    const {cells,lines,magicSum,order:n} = model;
    const line = lines[k%lines.length];
    const valid = model.verified && new Set(cells.flat()).size === n*n;
    return {
      cells, shade:(r,c)=>along(line,r,c)?"done":"",
      question:t("换一条线，和还相等吗？","Do the totals still match on another line?"),
      proof:note(`${lineName(line)} · ${k%lines.length+1} / ${lines.length}`) +
        formula(line.values.join(" + ") + ` = <b>${line.sum}</b>`,n>8?"small":"") +
        (valid ? note(t(`✓ 1 到 ${n*n} 各用一次。${n} 行、${n} 列和两条对角线的和都是 ${magicSum}，幻方完成！`,`✓ Each number from 1 to ${n*n} appears once. All ${n} rows, ${n} columns and both diagonals total ${magicSum}. Our magic square works!`),"check") : ""),
      action:t("检查下一条线","Check next line")
    };
  }
  function mount(config) {
    document.body.insertAdjacentHTML("afterbegin",`
      <a class="skip" href="#stage"></a>
      <main>
        <header>
          <a class="back" href="../../index.html">←</a>
          <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="currentColor"/><path d="M11 5v22M21 5v22M5 11h22M5 21h22" stroke="white" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#ffcc72"/></svg>
          <h1></h1>
          <button id="edit"></button>
          <button data-language-toggle></button>
          <button id="full"></button>
        </header>
        <section id="stage" tabindex="0" aria-labelledby="question">
          <svg id="board" viewBox="0 0 560 560" role="img">${board}</svg>
          <div id="notes">
            <div id="step"></div>
            <h2 id="question"></h2>
            <div id="proof" aria-live="polite"></div>
            <div id="tools">
              <button id="act" class="local"></button>
              <button id="reset"></button>
              <button id="extra"></button>
            </div>
          </div>
          <svg id="pencil" viewBox="0 0 220 50" aria-hidden="true">
            <g transform="translate(5 29) rotate(-5)">
              <path d="M0 0L32-10H194Q202-10 202 0T194 10H32Z" fill="#c5986530" transform="translate(-2 5)"/>
              <path d="M0 0L32-10H194Q202-10 202 0T194 10H32Z" fill="#ffdcaa" stroke="#98532f" stroke-width="1.5"/>
              <path d="M0 0L12 -4V4Z" fill="#233e4b"/><path d="M32-10H164V10H32L37 4L32 0L37-5Z" fill="#f3b039"/>
              <path d="M37-5H164V-9H33Z" fill="#ffdb6f"/><path d="M37 4H164V10H32Z" fill="#c57a24"/>
              <path d="M178-9H194Q201-9 201 0T194 9H178Z" fill="#e4795b"/>
              <path d="M164-10H180V10H164Z" fill="#7aa59a" stroke="#365e5c"/><path d="M167-9V9M177-9V9" stroke="#d4e8d8" stroke-width="2"/>
            </g>
          </svg>
        </section>
        <footer><button id="prev"></button><div id="progress"></div><span id="count"></span><button class="primary" id="next"></button></footer>
      </main>
      <dialog aria-labelledby="editTitle"><form novalidate>
        <h2 id="editTitle"></h2><div id="fields"></div><p role="alert" id="error"></p>
        <div class="actions"><button type="button" id="cancel"></button><button id="apply" class="primary"></button></div>
      </form></dialog>`);
    const dialog = $("dialog");
    const phone = lessonPhone("numbers", $("#board"), go);
    let lesson, draw, index, counters, unlocked, settings, current;
    function start(values) {
      settings = values;
      lesson = config.build(...values);
      draw = config.draw || grid(values[0]);
      counters = Array(lesson.length).fill(0);
      unlocked = index = 0;
      $("#progress").replaceChildren();
      if (lesson.length <= 16) lesson.forEach((_,i)=>{
        const button = document.createElement("button");
        button.textContent = i+1;
        button.onclick = ()=>go(i);
        $("#progress").append(button);
      });
      render(false);
    }
    function button(id, label, disabled=false) {
      const node = $(id);
      node.hidden = !label;
      node.textContent = label || "";
      node.disabled = disabled;
    }
    function render(animate=true) {
      const stage = $("#stage");
      stage.getAnimations({subtree:true}).forEach(a=>a.cancel());
      const k = counters[index];
      const frame = lesson[index](k);
      current = frame;
      const active = animate && motion();
      const changed = draw(frame,active);
      const title = config.title();
      document.title = title + " · Math Motion Lab";
      $("h1").textContent = title;
      $(".back").ariaLabel = t("返回目录","Back to catalog");
      $(".skip").textContent = t("跳到演示","Skip to demonstration");
      button("#edit",config.orders?t("选择阶数","Choose order"):t("修改题目","Edit problem"));
      button("#full",document.fullscreenElement?t("退出全屏","Exit fullscreen"):t("全屏","Fullscreen"));
      $("#step").textContent = frame.label || (index===0?t("读题","The task"):index===lesson.length-1?t("验算","Check"):t(`第 ${index+1} 站`,`Stop ${index+1}`));
      $("#question").textContent = frame.question;
      const proof = $("#proof");
      if (proof.innerHTML !== frame.proof) {
        proof.innerHTML = frame.proof;
        if (active) proof.animate([{opacity:0},{opacity:1}],{delay:changed?(frame.turn?650:320):0,duration:160,fill:"backwards"});
      }
      button("#act",frame.action,k>=frame.limit);
      button("#reset",frame.reset?t("重来这一站","Reset this step"):"",k===0);
      button("#extra",frame.extra);
      $("#tools").hidden = !frame.action && !frame.extra;
      button("#prev",t("← 上一步","← Previous"),index===0);
      button("#next",index+1===lesson.length?t("重新开始","Start over"):t("下一步 →","Next →"),frame.lock && k<frame.limit);
      $("#count").textContent = `${index+1} / ${lesson.length}`;
      phone.update(index, lesson.length, config.gated ? unlocked : lesson.length - 1);
      Array.from($("#progress").children).forEach((el,i)=>{
        if (i===index) el.setAttribute("aria-current","step");
        else el.removeAttribute("aria-current");
        el.disabled = !!config.gated && i>unlocked;
        el.ariaLabel = t(`第 ${i+1} 站`,`Stop ${i+1}`);
      });
    }
    function go(i) {
      if(i<0 || i===index) return;
      if(i===lesson.length) { start(settings); return; }
      index=i;
      unlocked=Math.max(index,unlocked);
      render();
    }
    function advance() {
      if($("#next").disabled) $("#act").click();
      else go(index+1);
    }
    $("#act").onclick = ()=>{ counters[index]++; render(); };
    $("#reset").onclick = ()=>{ counters[index]=0; render(); };
    $("#extra").onclick = ()=>{
      if (current.onExtra) { current.onExtra(); render(); }
      else $("#edit").click();
    };
    $("#next").onclick = advance;
    $("#prev").onclick = ()=>go(index-1);
    $("#full").onclick = ()=>document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    document.addEventListener("fullscreenchange",()=>render(false));
    $("#stage").onclick = (event)=>{ if(!phone.active && !event.target.closest("button") && !getSelection().toString()) advance(); };
    $("#edit").onclick = ()=>{
      $("#editTitle").textContent = $("#edit").textContent;
      $("#fields").innerHTML = config.orders ?
        `<label>${t("方阵大小","Square size")}<select name="order">${config.orders.map(n=>`<option value="${n}">${n} × ${n}</option>`).join("")}</select></label>` :
        config.fields().map((name,i)=>`<label>${name}<input name="number${i}" inputmode="numeric" autocomplete="off"></label>`).join("");
      $("#fields").querySelectorAll("input,select").forEach((node,i)=>node.value=settings[i]);
      $("#error").textContent = "";
      button("#cancel",t("取消","Cancel"));
      button("#apply",t("应用","Apply"));
      dialog.showModal();
    };
    $("#cancel").onclick = ()=>dialog.close();
    $("form").onsubmit = (event)=>{
      event.preventDefault();
      const fields = [...$("#fields").querySelectorAll("input,select")];
      const values = fields.map(node=>node.value.trim());
      const bad = values.findIndex(v=>!/^\d+$/.test(v) || +v<1 || +v>1000 || (config.orders && !config.orders.includes(+v)));
      if (bad>=0) {
        $("#error").textContent = t("请输入 1 到 1000 之间的整数。","Enter a whole number from 1 to 1000.");
        fields[bad].focus();
        return;
      }
      dialog.close();
      start(values.map(Number));
    };
    document.addEventListener("keydown",(e)=>{
      if(dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if(e.key==="ArrowLeft") go(index-1);
      else if(e.key==="ArrowRight" || (e.key===" " && !e.target.closest("button,a"))) advance();
      else return;
      e.preventDefault();
    });
    MathLab.bindLanguageToggle(()=>render(false));
    start(config.orders ? [config.orders[0]] : config.defaults);
  }
  return { mount,t,formula,note,text,center,edge,split,intro,target,lineName,along,verify };
})();
