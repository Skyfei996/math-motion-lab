(() => {
  let explore = null;
  let previous;
  appliedLesson({
    fields:[
      ['bottleA',500,'瓶子 A（毫升）','Bottle A (mL)'],
      ['bottleB',800,'瓶子 B（毫升）','Bottle B (mL)'],
      ['target',1100,'目标（毫升）','Target (mL)']
    ],
    solve(values,{models,t}) {
      const m = models.waterMeasureState(...values);
      if (m.valid) return m;
      if (m.reason === 'unsupported-target') return {error:t(
        `本课用两瓶的差加一满瓶，目标应填 ${m.supportedTarget} 毫升。其他目标请用「倒水探索」。`,
        `Use ${m.supportedTarget} mL for this lesson (a full bottle plus the difference). For other amounts, try Explore.`)};
      return {error:m.reason === 'equal-capacities' ? t('请用两只容量不同的瓶子。','Use bottles of different sizes.') :
        t('容量和目标都要填大于 0 的整数。','Enter whole numbers greater than zero.')};
    },
    build(m, { $, t, models, text, layer, button, restart }) {
      if (previous !== m.targetAmount || explore && (explore.bottleACapacity !== m.bottleACapacity ||
          explore.bottleBCapacity !== m.bottleBCapacity)) explore = null;
      previous = m.targetAmount;
      const { smallCapacity:s, largeCapacity:l, residual:r, largeBottle:b, smallBottle:a } = m;
      const target = explore?.targetAmount || m.targetAmount;
      const ml = n => t(`${n} 毫升`,`${n} mL`);
      const names = {source:t('水盆','Supply'), [b]:t('大瓶','Large bottle'), [a]:t('小瓶','Small bottle'),target:t('接水盆','Collecting basin')};
      const xs = {source:150, [b]:465, [a]:750, target:1065};
      const caps = { [b]:l, [a]:s, target };
      const colors = { [b]:'#00566a', [a]:'#873605', target:'#174a75' };
      const steps = [
        ['',t('两只空瓶都没有刻度。','Neither bottle has measuring marks.')],
        [t('不用刻度，怎样取到准确的一大瓶水？','How can we get exactly one large bottleful?'),
          t(`大瓶装满，正好 ${ml(l)}。`,`A full large bottle holds ${ml(l)}.`)],
        [t('把小瓶倒满时，大瓶里会剩下多少？','When the small bottle fills up, how much is left in the large one?'),
          `<b>${l}</b> − <em>${s}</em> = ${ml(r)}`,t('小瓶一满就停，两瓶里的水合起来没有变。','Stop as soon as the small bottle is full. The two amounts still add up to the same total.')],
        [t('要保留这份余水，该把哪瓶的水倒进接水盆？','Which bottle holds the leftover water we want to save?'),
          t(`接水盆里先存下 ${ml(r)}。`,`Put the remaining ${ml(r)} in the collecting basin.`)],
        [t('接水盆还差多少水？','How much more do we need in the basin?'),
          `${target} − ${r} = <b>${ml(l)}</b>`,t('看看这个数和哪只瓶子的容量相同。','Match the missing amount to a bottle.')],
        [t('怎样一次取足还缺的水？','How can we get the missing amount in one fill?'),
          t(`再装满大瓶，取到 ${ml(l)}。`,`Refill the large bottle for another ${ml(l)}.`)],
        [t('把这满瓶水倒进接水盆，会到哪儿？','Where will the water level end up after this pour?'),
          t('看盆里的虚线，它标出了上一次的水面。','The dashed line shows the previous level in the basin.')],
        [t('能用两次倒入的水量核对目标吗？','Do the two pours add up to our target?'),
          `${r} + <b>${l}</b> = ${ml(target)}`,
          t(`先用大瓶倒满小瓶，把剩下的 ${ml(r)} 倒入接水盆，再倒入一满大瓶水。`,
            `Fill the small bottle from the large one. Save the remaining ${ml(r)}, then add a full large bottle.`)]
      ];
      const keys = ['initial','filledLarge','afterTransfer','savedResidual','savedResidual','refilledLarge','final','final'];
      const moves = [null,['source',b],[b,a],[b,'target'],null,['source',b],[b,'target']];
      const amounts = state => ({ [b]:state.largeBottle, [a]:state.smallBottle, target:state.targetBasin });
      const states = keys.map(k => amounts(m.states[k]));
      const ops = moves.map((move,i) => move && ({from:move[0], to:move[1], before:states[i-1], after:states[i]}));
      const differences = [];
      if (explore) {
        const {fundamentalUnit:u, minimumOperations:n, checkedThrough:c} = explore;
        const map = state => ({ a:state.bottleA, b:state.bottleB, target:state.targetBasin });
        steps.length = states.length = ops.length = 0;
        const blank = map(explore.initial);
        steps.push(['',t('一次可以装满一瓶、倒空一瓶，或倒到另一瓶满。','One move fills a bottle, empties it or pours until the other bottle is full.'),
          t('接水盆只收整瓶倒出的水，不能取回。','Empty a bottle completely into the collecting basin. Water put there stays there.')]);
        let large=l, small=s;
        while (large % small) {
          const rem = large % small;
          differences.push(rem);
          steps.push([t(`${ml(large)} 里去掉整份的 ${ml(small)}，还余多少？`,
            `Take out as many ${ml(small)} portions as possible from ${ml(large)}. What remains?`),
            `${large} − ${small}${large/small>1n?' × '+large/small:''} = <b>${ml(rem)}</b>`,
            t('能把原来两个量都分成整份的单位，也能把余量分成整份。','Any unit that fits both amounts exactly must also fit the remainder.')]);
          large=small;
          small=rem;
        }
        steps.push([t('用多大的一份，能把两瓶水都分成整份？','What unit fits exactly into both capacities?'),
          t(`每份 ${ml(u)}，大瓶装 ${l/u} 份，小瓶装 ${s/u} 份。`,`In units of ${ml(u)}, the large bottle holds ${l/u} and the small one ${s/u}.`),
          t('装满、倒空或倒到另一瓶满，每次移动的都是整份水。','Filling, emptying and pouring until one bottle is full or empty move whole units.')]);
        states.push(...Array(steps.length).fill(blank));
        ops.push(...Array(steps.length).fill(null));
        for (const op of explore.path) {
          const from = names[op.from], to = names[op.to];
          states.push(map(op.after));
          ops.push({...op,before:map(op.before),after:map(op.after)});
          steps.push([t(`第 ${op.number} 次，从${from}倒向${to}，水量怎样变？`,
            `Move ${op.number} · ${from} → ${to}. How do the amounts change?`),
            `${from} → ${to} · ${ml(op.amount)}`]);
        }
        steps.push([t('怎样知道不能再少一步？','How do we know there is no shorter route?'),
          t(`接水盆刚好有 ${ml(target)}，最少要 ${n} 次。`,`Exactly ${ml(target)} in the basin in ${n} moves.`),
          t(`逐层试过所有走法，最多用 ${c} 次都没达到目标，第 ${n} 次才第一次达到。`,
            `We checked every route up to ${c} moves. The first success came on move ${n}.`)]);
        states.push(map(explore.final));
      }
      const basin = 'M-117 144 H117 L102 221 Q100 235 85 235 H-85 Q-100 235 -102 221Z';
      const glass = top => `M-38 ${top} H38 V${top+24} Q77 ${top+35} 77 ${top+55} V219 Q77 235 61 235 H-61 Q-77 235 -77 219 V${top+55} Q-77 ${top+35} -38 ${top+24}Z`;
      const vessel = id => {
        const x = xs[id], top = id === b ? 34 : 69;
        const bottle = id === a || id === b;
        const d = bottle ? glass(top) : basin;
        const rim = bottle ? 46 : 124;
        const y = bottle ? top : 143;
        const ink = colors[id] || '#315170';
        return `<g transform="translate(${x} 0)">
          <ellipse cx="0" cy="235" rx="${rim+54}" ry="12" fill="#32666c" opacity=".16"/>
          <clipPath id="clip-${id}"><path d="${d}"/></clipPath>
          <path d="${d}" fill="#f3ffff"/>
          <g clip-path="url(#clip-${id})">
            <rect id="level-${id}" x="-125" width="250" y="160" height="210" fill="url(#blueWater)" stroke="#0888b5" stroke-width="4"/>
            <g id="mark-${id}"></g>
            <path d="M-98 144l16 90 M-59 35V220" stroke="#fff" opacity=".57" stroke-width="10" stroke-linecap="round"/>
          </g>
          <path d="${d}" stroke="${ink}" stroke-width="4" fill="none"/>
          <rect x="${-rim}" y="${y-4}" width="${rim*2}" height="12" fill="#c6eced" rx="5" stroke="${ink}" stroke-width="3"/>
          ${text(0,276, names[id] + (bottle ? ' · '+ml(caps[id]) : ''),21,ink)}
          <text id="qty-${id}" y="311" font-size="26" text-anchor="middle" fill="${ink}" font-weight="800"></text>
        </g>`;
      };
      const art = `<defs><linearGradient id="blueWater" x2="0" y2="1"><stop stop-color="#75e3f7"/><stop offset="1" stop-color="#259de0"/></linearGradient></defs>
        ${['source',b,a,'target'].map(vessel).join('')}<g id="route"></g><g id="measure"></g>`;
      const level = (id,v) => 235 - Number(v*100000n/caps[id])/100000 * (id===b ? 190 : id===a ? 155 : 82);
      let player, playing;
      function draw(i, forward) {
        const op = ops[i];
        const from = op && xs[op.from], to = op && xs[op.to];
        $('qty-source').textContent = t('水量充足','Plenty of water');
        layer('route', op ? `<path id="path" d="M${from} 20 H${to}" fill="none" stroke="#176492" stroke-width="4" stroke-dasharray="10 8"/>
          <path d="M${to-11} 20 l11 14 11 -14" fill="#176492"/><circle id="drop" r="6" cy="20" fill="#0860af"/>` : '');
        const saved = !explore && i >= 6;
        layer('mark-target',saved ? `<path d="M-120 ${level('target',r)}h240" stroke="#18344d" stroke-width="3" stroke-dasharray="9 6"/>` : '');
        const unit = explore && i===differences.length+1;
        layer('measure',unit ? text(xs[b],159,'× '+l/explore.fundamentalUnit,25)+text(xs[a],159,'× '+s/explore.fundamentalUnit,25) :
          explore && i>0 && i<=differences.length ? text(xs.target,108,t(`余 ${ml(differences[i-1])}`,`${ml(differences[i-1])} left`),23) :
          !explore && i===4 ? text(1065,120,t(`还差 ${ml(l)}`,`${ml(l)} short`),23) :
          !explore && i===7 ? text(1065,120,`${r} + ${ml(l)}`,23) : '');
        function render(p, active) {
          playing = active;
          const values = {...states[i]};
          if (op) {
            for (const id of [b,a,'target']) {
              values[id] = op.before[id] + (op.after[id] - op.before[id])*BigInt(Math.round(p*1000))/1000n;
            }
            $('drop').setAttribute('cx',from+(to-from)*p);
            $('seek').value = Math.round(p*1000);
            $('toggle').textContent = active ? t('暂停','Pause') : p===1 ? t('重播','Replay') : t('播放','Play');
            $('result').hidden = p<1;
          }
          for (const id of [b,a,'target']) {
            $('level-'+id).setAttribute('y',values[id] === 0n ? 239 : level(id,values[id]));
            $('qty-'+id).textContent = ml(values[id]);
          }
        }
        $('result').hidden = false;
        player = null;
        if (!op) return render(1,false);
        $('local').innerHTML = `<button id="toggle"></button><input id="seek" type="range" min="0" max="1000" aria-label="${t('倒水进度','Pouring progress')}">`;
        player = MathLab.createPlayback({duration:2200,onProgress:render});
        $('toggle').onclick = () => player.playPause();
        $('seek').oninput = () => player.setProgress($('seek').valueAsNumber/1000);
        if (forward) player.playPause();
        else player.setProgress(1);
      }
      const box = $('explorer') || document.body.appendChild(document.createElement('dialog'));
      box.id = 'explorer';
      box.innerHTML = `<form><label>${t('想量出多少毫升？','How many mL?')}<input name="goal" inputmode="numeric" value="${explore?.targetAmount || 100}"></label>
        <p role="alert"></p><footer><button type="button">${t('取消','Cancel')}</button><button class="primary">${t('计算最少次数','Find shortest route')}</button></footer></form>`;
      box.querySelector('button').onclick = () => box.close();
      box.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const value = box.querySelector('input').value.trim();
        const route = models.waterMeasureExploreState(m.bottleACapacity,m.bottleBCapacity,value);
        if (!route.valid) {
          box.querySelector('p').textContent = route.reason === 'not-measurable' ?
            t(`只能量出 ${ml(route.fundamentalUnit)} 的整倍数。`,`Only multiples of ${ml(route.fundamentalUnit)} are possible.`) :
            route.reason === 'search-too-large' ? t('搜索范围太大，请尝试较小的目标或容量。','Too many states. Try smaller amounts.') :
            t('请填大于 0 的整数。','Enter a positive whole number.');
          return;
        }
        explore = route;
        box.close();
        restart();
      };
      return {
        title: explore ? t('倒水探索','Explore pouring') : t('量出 '+ml(target)+'的水','Measure '+ml(target)+' of Water'),
        topic:t('容量','Volume'),steps,art,draw,
        tools: (explore ? button('lesson',t('返回原题','Original lesson')) : '') + button('explore',t('倒水探索','Explore')),
        problem:t(`一盆水、一个空盆，还有 ${ml(l)} 和 ${ml(s)} 两只无刻度的空瓶。${explore?'最少几次操作能':'怎样只用这两只瓶子，'}在空盆里量出 ${ml(target)}水？`,
          `We have a basin of water, an empty basin and two unmarked bottles holding ${ml(l)} and ${ml(s)}. ${explore?'How few moves will deliver':'How can we measure'} ${ml(target)} into the empty basin?`),
        pause() { if (playing) player.playPause(); },
        action(name) {
          if (name==='lesson') { explore = null; restart(); }
          if (name==='explore') {
            if (playing) player.playPause();
            box.querySelector('p').textContent = '';
            box.showModal();
          }
        }
      };
    }
  });
})();
