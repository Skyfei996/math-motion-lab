// Shared classroom controls. Each lesson owns its scene, questions and model.
function appliedLesson({ fields, solve, build }) {
  const $ = id => document.getElementById(id);
  const t = (zh, en) => MathLab.getLanguage() === 'zh-CN' ? zh : en;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = (x, y, label, size = 23, color = '#18344d') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-weight="700">${label}</text>`;
  const many = (n, fn) => Array.from({ length:n }, (_, i) => fn(i)).join('');
  const layer = (id, html, animate = true) => {
    const node = $(id);
    if (node.previous === html) return;
    node.previous = html;
    node.innerHTML = html;
    if (animate && !reduced() && html) node.animate([{opacity:.25}, {opacity:1}], {duration:230});
  };
  const button = (action, label) => `<button data-action="${action}">${label}</button>`;
  $('app').innerHTML = `
    <header>
      <a href="../../index.html" id="back" data-action="back">←</a>
      <h1 id="title"></h1><span id="topic"></span>
      <div id="tools"></div>
      <button data-action="edit" id="edit"></button>
      <button data-language-toggle></button>
      <button data-action="fullscreen" id="full"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
    </header>
    <section data-stage id="stage" tabindex="0" aria-labelledby="question">
      <div id="sky"><p id="problem"></p><h2 id="question"></h2></div>
      <div id="scene"><svg viewBox="0 0 1220 330" id="art" role="img"></svg></div>
      <div id="proof">
        <div id="local"></div>
        <div id="result" aria-live="polite"><strong id="equation"></strong><p id="note"></p></div>
      </div>
    </section>
    <nav>
      <button data-action="prev" id="prev"></button>
      <input type="range" min="1" step="1" id="steps">
      <output id="count" for="steps"></output>
      <button data-action="next" id="next" class="primary"></button>
    </nav>
    <dialog id="settings" aria-labelledby="formTitle"><form id="form" novalidate>
      <h2 id="formTitle"></h2><div id="fields"></div><p id="error" role="alert"></p>
      <footer><button type="button" data-action="cancel-settings" id="cancel"></button>
      <button class="primary" data-action="apply-settings" id="apply"></button></footer>
    </form></dialog>`;
  let values = fields.map(field => String(field[1]));
  const phone = lessonPhone("applied", $('art'), i => go(i, true));
  let lesson, index = 0, proofTimer;
  const context = { $, t, text, many, layer, button, reduced, go, restart, models:MathLabModels.quantity };
  function restart(keep = false) {
    lesson?.pause?.();
    lesson = build(solve(values, context), context);
    $('title').textContent = lesson.title;
    document.title = lesson.title + ' · Math Motion Lab';
    $('topic').textContent = lesson.topic;
    $('back').ariaLabel = t('返回课程目录','Back to catalog');
    $('edit').textContent = $('formTitle').textContent = t('修改题目','Edit problem');
    $('full').ariaLabel = t('切换全屏','Toggle fullscreen');
    $('steps').ariaLabel = t('选择步骤','Choose a step');
    $('cancel').textContent = t('取消','Cancel');
    $('apply').textContent = t('应用并重讲','Apply and restart');
    $('prev').textContent = t('← 上一步','← Previous');
    $('tools').innerHTML = lesson.tools || '';
    $('art').innerHTML = lesson.art;
    go(keep ? index : 0, true);
  }
  function go(to, force = false) {
    const total = lesson.steps.length;
    if (to < 0 || to >= total || (!force && to === index)) return;
    lesson.pause?.();
    clearTimeout(proofTimer);
    const forward = !force && to === index + 1;
    index = to;
    const [question, equation, note] = lesson.steps[to];
    $('steps').max = total;
    $('steps').value = to + 1;
    $('count').textContent = `${to+1} / ${total}`;
    phone.update(to, total);
    $('prev').disabled = to === 0;
    $('next').textContent = to + 1 === total ? t('重新讲解','Restart') : t('下一步 →','Next →');
    $('problem').textContent = to ? '' : lesson.problem;
    $('question').textContent = question || t('说说你知道了什么，要找什么？','What do we know and what must we find?');
    $('art').ariaLabel = $('question').textContent;
    $('equation').innerHTML = equation || '';
    $('note').textContent = note || '';
    $('result').style.visibility = 'visible';
    $('local').replaceChildren();
    if (to && !force && !reduced()) {
      $('result').style.visibility = 'hidden';
      proofTimer = setTimeout(() => { $('result').style.visibility = 'visible'; }, 250);
    }
    lesson.draw(index, forward && !reduced());
  }
  function edit() {
    lesson.pause?.();
    $('error').textContent = '';
    $('fields').innerHTML = fields.map(([name, , zh, en], i) =>
      `<label>${t(zh,en)}<input name="${name}" data-setting="${name}" inputmode="numeric" autocomplete="off" value="${values[i]}"></label>`).join('');
    $('settings').showModal();
  }
  $('form').onsubmit = event => {
    event.preventDefault();
    const next = Array.from(new FormData($('form')).values(), value => value.trim());
    const bad = next.findIndex(v => !/^\d+$/.test(v));
    const error = bad >= 0 ? t('请在每一栏填写整数。','Enter a whole number in each field.') : solve(next, context).error;
    if (error) {
      $('error').textContent = error;
      if (bad >= 0) $('fields').querySelectorAll('input')[bad].focus();
      return;
    }
    values = next;
    $('settings').close();
    restart();
  };
  const advance = () => go((index + 1) % lesson.steps.length);
  $('steps').oninput = () => go($('steps').valueAsNumber - 1);
  $('app').addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'prev') go(index - 1);
    else if (action === 'next') advance();
    else if (action === 'edit') edit();
    else if (action === 'cancel-settings') $('settings').close();
    else if (action === 'fullscreen') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (action) lesson.action?.(action, index);
    else if (!phone.active && event.target.closest('#stage') && !event.target.closest('button,input,form,#local') && !getSelection().toString()) go(index + 1);
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.target.matches('input') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowLeft') go(index - 1);
    else if (event.key === 'ArrowRight' || (event.key === ' ' && !event.target.matches('button,a')) ||
             (event.key === 'Enter' && event.target === $('stage'))) {
      event.preventDefault();
      go(index + 1);
    }
  });
  MathLab.bindLanguageToggle(() => restart(true));
  restart();
}
