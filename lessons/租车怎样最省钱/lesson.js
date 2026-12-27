appliedLesson({
  fields:[
    ['teachers',15,'老师人数','Teachers'], ['students',355,'学生人数','Students'],
    ['bigCapacity',40,'大车座位','Large · seats'], ['bigPrice',720,'大车租金（元）','Large · rent (yuan)'],
    ['smallCapacity',25,'小车座位','Small · seats'], ['smallPrice',500,'小车租金（元）','Small · rent (yuan)']
  ],
  solve(values,{models,t}) {
    const v = values.map(Number);
    const max = [800,800,100,9999,100,9999];
    if (v.some((n,i)=>n < (i<2 ? 0 : 1) || n>max[i]) || v[0]+v[1]===0) {
      return {error:t('两类人数各填 0 到 800，合计至少 1 人。座位填 1 到 100，租金填 1 到 9999 元。',
        'Use 0–800 in each group with at least one passenger, 1–100 seats and 1–9999 yuan per bus.')};
    }
    return models.vehicleRentalState(...v);
  },
  build(m,{t,text,many,layer,$,button,reduced}) {
    const {teachers, students, totalPeople:n, bigCapacity:b, bigPrice:bp, smallCapacity:s, smallPrice:sp,
      bigTeachingPlans:plans, allBigCount:all, allBigPlan:first } = m;
    const cost = Math.min(...plans.map(p=>p.cost));
    const winners = plans.filter(p=>p.cost===cost);
    const money = num => t(`${num} 元`,`${num} yuan`);
    const count = num => t(`${num} 人`,`${num} people`);
    const seats = num => t(`${num} 座`,`${num} seats`);
    const big = t('大车','Large'), small = t('小车','Small');
    const fleet = p => t(`大车 ${p.big} 辆，小车 ${p.small} 辆`,`${p.big} large and ${p.small} small buses`);
    const fare = p => `<b>${p.big} × ${bp}</b> + <em>${p.small} × ${sp}</em> = ${money(p.cost)}`;
    const steps = [
      ['',t('每人都要一个座位，按整辆车付钱。','Everyone needs a seat. We pay for whole buses.')],
      [t('需要给多少人安排座位？','How many seats do we need?'),`${teachers} + ${students} = ${count(n)}`],
      [t('如果只租大车，最少需要几辆？','How many large buses would cover everyone?'),
        `<b>${all} × ${b}</b> = ${seats(first.seats)}　·　<b>${all} × ${bp}</b> = ${money(first.cost)}`,
        t(`少一辆只有 ${(all-1)*b} 座，坐不下。再多租只会多花钱。`,`One fewer gives just ${(all-1)*b} seats. Any more buses would add cost.`)],
      [t('少租一辆大车，还差多少座位？','Take away one large bus. How many seats are missing?'),
        `${n} − <b>${all-1} × ${b}</b> = ${seats(plans[1].remainingPeople)}`,
        t('先想一想，至少要补几辆小车。','Predict the fewest small buses that will fill the gap.')],
      ...plans.slice(1).map(p=>[
        t(`留 ${p.big} 辆大车，还差 ${p.remainingPeople} 座，至少补几辆小车？`,
          `With ${p.big} large, we need ${p.remainingPeople} more seats. How many small buses are enough?`),
        fare(p),
        t(`${p.small-1} 辆小车只有 ${(p.small-1)*s} 座，${p.small} 辆有 ${p.smallSeats} 座。再多租只会多花钱。`,
          `With ${p.small-1} small, we get only ${(p.small-1)*s} seats. With ${p.small}, we get ${p.smallSeats}. Extra buses cost more.`)
      ]),
      [t('从全大车到零辆大车，哪几行总价最低？','From all large buses down to none, which rows cost least?'),
        '',t('点选一行查看车队。每种大车数量只需保留刚够坐的最少小车。','Select a row to inspect it. Each row uses the fewest small buses possible for that large-bus count.')],
      [t('最低价的车队能坐下所有人吗？','Does each lowest-cost fleet seat everyone?')]
    ];
    const final = steps.length-1, compare = final-1;
    const bus = isBig => {
      const width = isBig?172:133, paint = isBig?'#31afba':'#f6b346';
      const tire = x=>`<circle cx="${x}" cy="81" r="15" fill="#1e3348"/><circle cx="${x}" cy="81" r="7" fill="#cbdbdf"/>`;
      return `<g stroke="#223c55" stroke-width="3">
        <ellipse cx="${width/2}" cy="94" rx="${width/2}" ry="5" fill="#182633" opacity=".18" stroke="none"/>
        <path d="M5 80V22Q5 7 19 7H${width-30}Q${width-12} 7 ${width-8} 22L${width} 52V76Q${width} 83 ${width-10} 83H14Q5 83 5 80Z" fill="${paint}"/>
        <path d="M7 56H${width-2}" stroke="#fff9dc" stroke-width="8"/>
        ${many(isBig?4:3,i=>`<rect x="${13+i*29}" y="17" width="24" height="30" fill="#d5f3ff" rx="4"/>`)}
        <path d="M${width-34} 17h12l9 29h-21Z" fill="#d5f3ff"/>
        <path d="M${width-15} 68h13" stroke="#fff4a8" stroke-width="9"/>
        ${tire(31)}${tire(width-32)}
      </g>`;
    };
    const art = `<defs><g id="coach">${bus(true)}</g><g id="shuttle">${bus(false)}</g></defs>
      <path d="M0 162H948" stroke="#8ba0a9" stroke-width="3" stroke-dasharray="34 23"/>
      ${[true,false].map((large,i)=>{
        const y = 81+i*161;
        const capacity = seats(large ? b : s), price = large ? bp : sp;
        return `<g class="lane" transform="translate(0 ${y})">
          <path d="M105 0V55" stroke="#afbfcc" stroke-width="10"/>
          <rect x="2" y="-62" width="214" height="105" rx="12" stroke="#fff" stroke-width="4" fill="${large?'#075665':'#80370b'}"/>
          ${text(109,-18,large?big:small,26,'#fff')}
          ${text(109,16,capacity+' · '+money(price),18,'#fff')}
          <g class="rates" display="none">
            ${text(109,7,capacity,32,'#fff')}
            ${text(109,49,'¥'+price,38,'#fff')}
          </g>
          <g id="row${i}"></g>
        </g>`;
      }).join('')}
      <g id="meter"></g>`;
    const table = document.createElement('div');
    table.id = 'ledger';
    $('scene').querySelector('#ledger')?.remove();
    $('scene').append(table);
    const current = [null,null];
    function park(row,number,preview) {
      if (current[row]===number) return;
      const prev = current[row];
      current[row] = number;
      const lane = $('row'+row);
      const size = row===0 ? 172 : 133;
      const cols = row===0 ? 5 : 6;
      const grouped = preview || number>cols*2;
      const shown = grouped ? 1 : number;
      const scale = grouped ? 1.07 : .42;
      const gap = size*scale+7;
      const label = grouped ? '× '+number : t(number+' 辆',number+(number===1?' bus':' buses'));
      lane.innerHTML = many(shown,k=>`<use href="#${row===0?'coach':'shuttle'}" transform="translate(${236+k%cols*gap} ${grouped?-54:-50+Math.floor(k/cols)*53}) scale(${scale})"/>`)+
        (preview ? '' : text(grouped ? 521 : 688,8,label,23,'#fff'));
      if (!reduced() && prev!==null && number>prev) {
        for (const bus of Array.from(lane.querySelectorAll('use')).slice(grouped ? 0 : prev)) {
          bus.animate([{translate:'-48px 0',opacity:0},{translate:'0px 0',opacity:1}],{duration:245});
        }
      }
    }
    function inspect(i,which) {
      const done = i===final;
      const rows = done ? winners : plans;
      const p = rows[which];
      park(0,p.big); park(1,p.small);
      layer('meter','');
      if (done) {
        $('equation').innerHTML = `<b>${p.big} × ${b}</b> + <em>${p.small} × ${s}</em> = ${seats(p.seats)}　·　${count(n)}`;
        $('note').textContent = t(`${fleet(p)}，最低共 ${money(cost)}。${winners.length>1?'共有 '+winners.length+' 种同价方案。':''}`,
          `${fleet(p)}. Minimum cost: ${money(cost)}.${winners.length>1?' '+winners.length+' plans tie.':''}`);
      } else $('equation').innerHTML = fare(p);
      const per = 6, start = Math.floor(which/per)*per;
      table.innerHTML = `<div class="entry">${[big,small,t('座位','Seats'),t('元','Yuan')].map(s=>'<span>'+s+'</span>').join('')}</div>
        ${rows.slice(start,start+per).map((entry,k)=>
          `<button class="entry" data-action="pick-${start+k}" aria-pressed="${which===start+k}"><span>${entry.big}</span><span>${entry.small}</span><span>${entry.seats}</span><span>${entry.cost}</span></button>`).join('')}
        ${rows.length>per?`<div class="flip"><button data-action="pick-${start-1}" ${start?'':'disabled'}>← ${t('上组','Back')}</button>
        ${start+1}–${Math.min(start+per,rows.length)} / ${rows.length}
        <button data-action="pick-${start+per}" ${start+per<rows.length?'':'disabled'}>${t('下组','More')} →</button></div>`:''}`;
    }
    function draw(i) {
      table.hidden = i<compare;
      if (i>=compare) return inspect(i,0);
      if (i<2) {
        park(0,-1,true); park(1,-1,true);
        const person = (x,y) => `<g transform="translate(${x} ${y})">
          <path d="M-25 34q1-34 25-34T25 34" fill="#c6eff2"/>
          <circle cy="-11" r="20" fill="#ffd7a3"/><path d="M-21 -10Q-21 -40 8 -32Q26 -29 21 -10L6 -19Q-2 -10 -21 -10" fill="#243246"/>
        </g>`;
        layer('meter',person(811,79)+person(811,240)+
          text(1004,86,t(`${teachers} 位老师`,`${teachers} teachers`),27,'white')+
          text(1004,247,t(`${students} 名学生`,`${students} students`),27,'white')+
          (i?text(1004,169,'= '+count(n),26,'#fff7b2'):''));
        return;
      }
      const p = i===2 ? first : plans[i===3?1:i-3];
      const need = i===3;
      park(0,p.big); park(1,need?0:p.small);
      layer('meter',text(1066,90,seats(p.bigSeats),26,'#bdf6ff')+
        text(1066,246,need?t(`缺 ${p.remainingPeople} 座`,`${p.remainingPeople} short`):seats(p.smallSeats),26,'#ffe19f')+
        (need?'':text(1066,170,t(`空 ${p.emptySeats} 座`,`${p.emptySeats} empty`),21,'white')));
      if (i===2) $('local').innerHTML = button('hint',t('看每座价格','Price per seat'));
    }
    return { title:t('租车怎样最省钱？','Renting Buses'), topic:t('比较方案','Comparing costs'),steps,art,draw,
      problem:t(`学校组织 ${teachers} 位老师、${students} 名学生去参观。大车每辆 ${b} 座，租金 ${money(bp)}。小车每辆 ${s} 座，租金 ${money(sp)}。怎样租车能让人人有座，花钱最少？`,
        `A school trip has ${teachers} teachers and ${students} students. A large bus seats ${b} for ${money(bp)}. A small bus seats ${s} for ${money(sp)}. How can we seat everyone at the lowest cost?`),
      action(name,i) {
        if (name.startsWith('pick-')) {
          const index = Number(name.slice(5));
          inspect(i,index);
          table.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        }
        if (name==='hint') $('note').textContent = t(
          `每座约为大车 ${money(m.bigSeatCost)}、小车 ${money(m.smallSeatCost)}。空位也要付钱，最后要比总价。`,
          `About ${money(m.bigSeatCost)} per large-bus seat and ${money(m.smallSeatCost)} per small-bus seat. Empty seats cost money too.`);
      }
    };
  }
});
