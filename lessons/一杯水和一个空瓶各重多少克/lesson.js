appliedLesson({
  fields:[
    ['firstCups',3,'第一次（杯）','First · cups'],['firstTotal',440,'第一次总重（克）','First total (g)'],
    ['secondCups',5,'第二次（杯）','Second · cups'],['secondTotal',600,'第二次总重（克）','Second total (g)']
  ],
  solve(values,{models,t}) {
    const m = models.cupBottleWeightState(...values);
    if (m.valid) return m;
    const issues = {
      'same-cup-count':t('请让两次杯数不同。','Use different numbers of cups.'),
      'weight-direction-mismatch':t('杯数更多时，连瓶总重要更大。','More cups must weigh more.'),
      'non-whole-cup-weight':t('请让重量差能按多出的杯数平均分成整克。','The extra grams must divide evenly among the extra cups.'),
      'non-positive-bottle-weight':t('空瓶要重于 0 克，请增加两次总重或调整杯数。','The empty bottle must weigh more than zero. Adjust the totals or cups.')
    };
    return {error:issues[m.reason] || t('各项都要填大于 0 的整数。','Enter positive whole numbers.')};
  },
  build(m,{t,text,many,layer}) {
    const { firstCups:a, secondCups:b, firstTotalWeight:first, secondTotalWeight:second,
      fewerCups:f, moreCups:n, fewerTotalWeight:lo, moreTotalWeight:hi,
      cupDifference:d, weightDifference:diff, cupWaterWeight:w, fewerWaterWeight:water, bottleWeight:empty } = m;
    const g = v => t(`${v} 克`,`${v} g`);
    const cups = v => t(`${v} 杯`,`${v} cup${v===1n?'':'s'}`);
    const steps = [
      ['',n > 8n ? t('水滴旁的数表示杯数。','The multiplier by each drop counts cupfuls.') :
        t('每滴水代表一杯水的重量。','Each drop stands for one cupful of water.'),t('两次都用同一个瓶子。','The same bottle is used both times.')],
      [t('除了水，两次都称了什么？','What else was on the scale each time?'),
        t('两次都有一个同样重的空瓶。','Both readings include the same empty bottle.'),t('比较时先把两边相同的瓶重划掉。','Cross out that equal weight in both records.')],
      [t('两次都有几杯一样多的水？','How many cupfuls can we pair up?'),
        t(`两次都有 ${cups(f)}水，重量相同。`,`Match ${cups(f)} in each row. They weigh the same.`)],
      [t('划去相同的水，多出几杯？','How many extra cupfuls remain?'),`${n} − ${f} = <em>${cups(d)}</em>`],
      [t('两次相差的重量来自哪里？','What accounts for the difference in weight?'),
        `${hi} − ${lo} = <em>${g(diff)}</em>`,t(`这正是多出的 ${cups(d)}水的重量。`,`That is the weight of the extra water (${cups(d)}).`)],
      [t('怎样求一杯水的重量？','How much does one cupful weigh?'),
        `<em>${diff} ÷ ${d}</em> = <b>${g(w)}</b>`,t('每杯水一样重，平均分。','All cupfuls weigh the same, so divide equally.')],
      [t('杯数少的那次，水一共重多少？','How much did the water alone weigh in the smaller load?'),
        `${f} × <b>${w}</b> = ${g(water)}`,t('重新看整次称重，把水和瓶分开看。','Look at the full reading again. Separate the water from the bottle.')],
      [t('从连瓶总重里拿走水，还剩什么？','What remains if we subtract the water?'),
        `${lo} − ${water} = ${g(empty)}`,t('剩下的是空瓶的重量。','Only the empty bottle remains.')],
      [t('把水和瓶合起来，两次都对得上吗？','Can we reproduce both readings?'),
        `${a} × <b>${w}</b> + ${empty} = ${g(first)}　·　${b} × <b>${w}</b> + ${empty} = ${g(second)}`,
        t(`一杯水重 ${g(w)}，空瓶重 ${g(empty)}。`,`A cupful weighs ${g(w)}. The empty bottle weighs ${g(empty)}.`)]
    ];
    const grouped = n > 8n;
    const gap = grouped ? 270 : Math.min(120,610/Number(n));
    const common = grouped ? 1 : Number(f);
    const extra = grouped ? 1 : Number(d);
    const start = 338;
    const split = start+gap*common;
    const mid = split+gap*extra/2;
    const droplet = (x,y,color) => `<g transform="translate(${x} ${y})">
      <path d="M0 -46 C-5 -29 -31 -7 -31 10 A31 31 0 0 0 31 10 C31 -7 5 -29 0 -46Z" fill="${color}" stroke="#225376" stroke-width="3"/>
      <path d="M-19 12Q-21 0 -11 -9" fill="none" stroke="white" opacity=".8" stroke-linecap="round" stroke-width="6"/>
    </g>`;
    function row(more) {
      const y = more ? 230 : 84;
      const isFirst = more ? a>b : a<b;
      const units = (count,x,amount) => many(count,i => droplet(x+gap*(i+.5),y,'#71d9f5')) +
        (grouped ? text(x+gap/2,y+65,'× '+amount,20) : '');
      return `<g>
        <rect x="22" y="${y-65}" width="1176" height="135" rx="18" fill="#e1edef" stroke="#90b1b8" stroke-width="2"/>
        <path d="M166 ${y-44}v90M963 ${y-44}v90" stroke="#89a8b1" stroke-width="2" stroke-dasharray="6 6"/>
        ${text(95,y-9,isFirst?t('第一次','First'):t('第二次','Second'),23)}
        ${text(95,y+25,cups(more?n:f),22)}
        <g transform="translate(238 ${y})">
          <path d="M-16 -42 V-25 Q-33 -19 -33 -7 V33 Q-33 42 -24 42 H24 Q33 42 33 33 V-7 Q33 -19 16 -25 V-42Z"
            fill="#fafff9" stroke="#316770" stroke-width="4"/>
          <rect x="-22" y="-50" width="44" height="14" rx="4" fill="#408689"/>
          <path d="M-21 -4V24" stroke="#a9d8d6" stroke-width="6" stroke-linecap="round"/>
        </g>${text(304,y+11,'+',33)}
        ${units(common,start,f)}${more ? units(extra,split,d) : ''}
        <rect x="980" y="${y-48}" width="198" height="96" rx="18" fill="#284855" stroke="#63838f" stroke-width="4"/>
        ${text(1079,y-12,t('连瓶总重','Total'),19,'#b4e1ec')}
        ${text(1079,y+26,g(more?hi:lo),32,'#fff')}
      </g>`;
    }
    const art = row(false)+row(true)+'<g id="bottles"/><g id="common"/><g id="extra"/><g id="scales"/><g id="weigh"/>';
    const strike = (x,y,width) => `<path d="M${x} ${y+44}l${width} -88" stroke="#8c3244" stroke-width="5" stroke-linecap="round"/>`;
    const box = (x,y,width,color) => `<rect x="${x+2}" y="${y-59}" width="${width-4}" height="120" ry="14" stroke="${color}" stroke-width="4" fill="none"/>`;
    function draw(i) {
      layer('bottles', i>0 && i<6 ? strike(193,84,89)+strike(193,230,89) : i===7 ? box(181,84,110,'#00705e') : '');
      layer('common', i===2 ? box(start,84,gap*common,'#006782')+box(start,230,gap*common,'#006782') :
        i>=3 && i<=5 ? strike(start,84,gap*common)+strike(start,230,gap*common) :
        i===6 ? box(start,84,gap*common,'#006782') : i===7 ? strike(start,84,gap*common) : '');
      layer('extra',i>=3 && i<=5 ? many(extra,k=>droplet(split+gap*(k+.5),230,'#f8bc52'))+box(split,230,gap*extra,'#95400b') : '');
      layer('scales',i===4 || i===5 ? box(971,84,216,'#95400b')+box(971,230,216,'#95400b') :
        i===8 ? box(971,84,216,'#00705e')+box(971,230,216,'#00705e') : '');
      layer('weigh',i===4 ? text(mid,92,g(diff),26,'#873605') :
        i===5 ? text(mid,92,t(`每杯 ${g(w)}`,`${g(w)} each`),23,'#00566a') :
        i===7 || i===8 ? text(238,94,g(empty),18,'#00564b') + (i===8 ? text(238,240,g(empty),18,'#00564b') : '') : '');
    }
    return {
      title:t('一杯水和一个空瓶各重多少克？','Water and the Empty Bottle'),topic:t('比较重量','Comparing weights'),
      problem:t(`往同一个空瓶里倒入 ${cups(a)}水，连瓶重 ${g(first)}。倒空后再倒入 ${cups(b)}水，连瓶重 ${g(second)}。每杯水一样多，一杯水和空瓶各重多少克？`,
        `A bottle with ${cups(a)} of water weighs ${g(first)}. Emptied and filled with ${cups(b)} of water, it weighs ${g(second)}. All cupfuls are equal. What do one cupful and the empty bottle each weigh?`),
      art,steps,draw
    };
  }
});
