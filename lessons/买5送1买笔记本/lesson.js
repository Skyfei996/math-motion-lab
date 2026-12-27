appliedLesson({
  fields:[['studentCount',34,'人数','Students'],['unitPrice',6,'单价（元）','Price (yuan)'],['buyCount',5,'买几本送一本','Buy how many for one free?']],
  solve(values,{models,t}) {
    const m = models.notebookPromotionState(...values);
    if (!m.valid || ![m.totalCost,m.receivedCount,m.groupSize].every(Number.isSafeInteger)) {
      return {error:t('人数和单价须为正整数，买满的本数至少是 2。请用能准确计算的整数。','Enter positive whole numbers. The offer starts at 2 or more paid notebooks. Use values within exact integer range.')};
    }
    return m;
  },
  build(m,{t,text,many,layer}) {
    const { studentCount:n, unitPrice:price, buyCount:b, groupSize:size, fullGroups:groups, remainder:r,
      completeGroupPaid:paidGroups, paidCount:paid, giftCount:gifts, receivedCount:received, extraCount:extra,
      previousPaidCount:prev, previousGiftCount:prevGifts, previousReceivedCount:short, totalCost:total } = m;
    const count = v => t(`${v} 本`,`${v} notebook${v===1?'':'s'}`);
    const deal = t(`买 ${b} 送 1`,`Buy ${b}, get 1 free`);
    const money = v => t(`${v} 元`,`${v} yuan`);
    const steps = [
      ['',t('每人都要拿到一本。','Each student needs a notebook.')],
      [t('付钱买几本，才会得到第一份赠品？','How many do we pay for to earn the first gift?'),
        t(`先给 ${count(b)}付钱。`,`Pay for ${count(b)} first.`),t('先试一组，再看班里需要多少组。','Try one offer first. Then work out how many we need.')],
      [t('加上赠本，这一组能分给几个人？','How many students can one offer cover?'),
        `<b>${b}</b> + <em>1</em> = ${count(size)}`,t('有丝带的一本也能分给同学。','The ribbon marks a free notebook. It goes to a student too.')],
      [t('按拿到的本数分组，可以分成几整组？','How many complete groups fit the class order?'),
        t(`${n} ÷ ${size} = ${groups}${r?'……'+r:''}`,`${n} ÷ ${size} = ${groups}${r?' remainder '+r:''}`),
        groups ? t(`${groups} 组能分给 ${groups*size} 人。`,`${groups} complete groups cover ${groups*size} students.`) :
          t('全班人数还不够一整组。','The class needs less than one full group.')],
      [t('还没有领到本子的同学怎么办？','What about students outside the complete groups?'),
        `${n} − ${groups*size} = ${t(r+' 人',r+' left')}`,
        extra ? t(`再买 ${count(r)}，又能多得一本赠品。`,`Pay for ${r} more and earn another free notebook.`) :
          r ? t(`还要买 ${count(r)}，这次没有赠品。`,`Buy ${r} more. That earns no further gift.`) :
            t('整组刚好分完，不用补买。','Everyone is covered. No extras needed.')],
      [t('只数付钱的本子，共几本？','How many notebooks have a price tag?'),
        `<b>${groups} × ${b}</b> + <b>${r}</b> = ${count(paid)}`,t(`整组付费 ${count(paidGroups)}，另买 ${count(r)}。`,`Pay for ${paidGroups} in full groups and ${r} more.`)],
      [t('少付一本的钱，还够分吗？','Could we pay for one fewer and still have enough?'),
        `<b>${prev}</b> + <em>${prevGifts}</em> = ${short} &lt; ${n}`,
        t(`只拿到 ${count(short)}，还缺 ${count(n-short)}。买得更少，赠品也不会增加。`,`We would be short by ${count(n-short)}. Paying for even fewer cannot earn more gifts.`)],
      [t('按原订单核对，够分又最省钱吗？','Does the smallest possible purchase cover everyone?'),
        `<b>${paid}</b> + <em>${gifts}</em> = ${count(received)}　·　<b>${paid}</b> × ${price} = ${money(total)}`,
        t(`最少付钱买 ${count(paid)}，共付 ${money(total)}。${extra?'分完多一本。':'刚好分完。'}`,
          `Pay for at least ${paid}, costing ${money(total)}. ${extra?'One notebook is left over.':'Everyone gets one, with none left over.'}`)]
    ];
    const book = gift => `<g stroke-linejoin="round">
      <path d="M4 5H65Q71 5 71 11V96Q71 100 65 100H4Z" fill="#fffdf3" stroke="#573e32" stroke-width="3"/>
      <rect x="1" y="0" width="70" height="93" rx="6" fill="${gift?'#f4af45':'#3eacb6'}" stroke="${gift?'#934008':'#16556b'}" stroke-width="3"/>
      <path d="M13 1V91" stroke="#163447" opacity=".42" stroke-width="4"/>
      <rect x="23" y="22" width="38" height="25" rx="3" fill="#fff9df"/>
      <path d="M29 30H55M29 38H49" stroke="#61564f" stroke-width="2"/>
      ${gift?'<path d="M1 63H71M43 0V94" stroke="#b53e2d" stroke-width="9"/><path d="M42 63Q17 33 20 62Q20 75 42 63Q74 76 63 50Q57 43 42 63Z" stroke="#812e24" stroke-width="2" fill="#e9644a"/>':''}
    </g>`;
    const art = `<defs><g id="paidBook">${book(false)}</g><g id="freeBook">${book(true)}</g></defs>
      <path d="M8 242h1204l-36 59H47Z" fill="#d5985c" stroke="#935a34" stroke-width="3"/>
      <path d="M46 300H1175V318H46Z" fill="#b87945"/>
      <g transform="translate(40 43)">
          <path d="M45 181L104 29 166 181M95 159H120" stroke="#7d4b28" fill="none" stroke-width="15"/>
        <rect width="210" height="151" fill="#174b4f" stroke="#985e32" stroke-width="9" rx="11"/>
        ${text(105,54,deal,21,'#ffe7aa')}${text(105,107,money(price),29,'#fff')}
      </g>
      <g id="try"/><g id="gift"/><g id="bundles"/><g id="loose"/><g id="bill"/>`;
    const books = (num,x,y,width,scale) => num>7 ?
      `<use href="#paidBook" transform="translate(${x} ${y}) scale(${scale})"/>${text(x+width*.62,y+59*scale,'× '+num,25,'#00566a')}` :
      many(num,k=>`<use href="#paidBook" transform="translate(${x+k*width/num} ${y}) scale(${scale})"/>`);
    const gift = (x,y,scale) => `<use href="#freeBook" transform="translate(${x} ${y}) scale(${scale})"/>`;
    const bundle = (x,y) => `<g transform="translate(${x} ${y})">
      ${books(b,0,0,222,.43)}${gift(227,0,.43)}
      <path d="M0 49v5h259v-5" fill="none" stroke="#98673f" stroke-width="3"/>
    </g>`;
    function draw(i) {
      layer('try',i===0 ? books(1,386,69,125,1.5)+text(817,128,t('班级采购单','Class order'),24)+
        text(817,183,t(`${n} 人，每人一本`,`${n} students · one each`),30,'#00566a') :
        i<3 ? books(b,329,94,590,1.14)+text(603,65,t(`付费 ${count(b)}`,`Pay for ${b}`),25,'#00566a') : '');
      layer('gift',i===2 ? gift(1005,94,1.14)+text(1047,65,t('赠 1 本','1 free'),25,'#873605')+
        '<path d="M327 221v10h763v-10" fill="none" stroke="#835331" stroke-width="4"/>' : '');
      const complete = groups>6 ? bundle(453,86)+text(580,190,t(`这样的组有 ${groups} 组`,`${groups} groups like this`),23) :
        many(groups,k=>bundle(285+(k%2)*280,44+Math.floor(k/2)*67));
      layer('bundles',i>=3 && i!==6 ?
        text(548,28,t(`整组 · ${groups} 组`,`Full groups · ${groups}`),22)+complete : '');
      layer('loose',i>=4 && i!==6 ? text(1017,28,t(`补买 ${count(r)}`,`Buy ${r} more`),23,'#00566a')+
        books(r,868,98,286,.55)+(extra?gift(1152,98,.55):'') : '');
      const receipt = (p,g) => text(565,281,t(`付费 ${count(p)}`,`Paid · ${p}`),24,'#16394b')+
        text(997,281,t(`赠送 ${count(g)}`,`Free · ${g}`),24,'#502509');
      layer('bill',i===6 ? books(prev,340,97,420,.8)+(prevGifts ? gift(954,97,.8)+text(1092,150,'× '+prevGifts,26,'#873605') : '')+
        text(580,58,t('试试少买一本','Pay for one fewer'),24)+receipt(prev,prevGifts) :
        i===5 || i===7 ? receipt(paid,gifts) : '');
    }
    return {title:t('文具店里的笔记本','Notebook Shopping'),topic:t('购物与分组','Grouping'),
      problem:t(`要给 ${n} 名同学每人准备一本笔记本。每本 ${money(price)}，商店${deal}。最少要付钱买多少本，一共付多少钱？`,
        `Each of ${n} students needs one notebook. A notebook costs ${money(price)}. ${deal}. What is the fewest we must pay for, and how much will that cost?`),
      art,steps,draw};
  }
});
