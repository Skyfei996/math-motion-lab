(() => {
  const { mount, tr, label, line, repeat } = MathDesk;
  const cookie = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r/25})">
    <circle cy="3" r="24" fill="#ad5f26"/>
    <circle r="24" fill="#ffca78" stroke="#a85622" stroke-width="2"/>
    <path d="M-19 -5Q-14 -22 5 -19" fill="none" stroke="#ffe8aa" stroke-linecap="round" stroke-width="3"/>
    <path d="M-15 4l6 -5 5 6 -6 6z M6 6l7 1 -2 6 -6 -1z M-5 -13l6 -2 1 7 -6 1z M10 -9l6 3 -2 4 -6 -2z" fill="#763c22"/>
    <circle cx="-1" cy="16" r="2" fill="#9e552d"/></g>`;
  const plural = (n,word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  mount({
    id: "divisionFractions", defaults: { total: 12, groups: 3, denominator: 4, numerator: 1 },
    validate({ numerator, denominator }) {
      if (numerator > denominator) return tr("取走的份数不能超过总份数。","Take no more pieces than there are in the whole bar.");
    },
    build({ total, groups, denominator: d, numerator: n }) {
      const { each, remainder: r } = MathLabModels.quantity.equalSharingState(total,groups);
      const { numerator, denominator } = MathLabModels.quantity.fractionState(n,d);
      const packed = total > 36 || groups > 6 || each > 12;
      const serving = tr(`每人 ${each} 块，剩 ${r} 块`,`${each} each, ${r} left`);
      const steps = [
        [tr("读题","Read"),
          tr(`把 ${total} 块饼干平均分给 ${groups} 人，不掰开，每人最多几块，还剩几块？另有一板巧克力，平均分成 ${d} 份，取走 ${n} 份，是整板的几分之几？`,
            `Share ${plural(total,"cookie")} equally among ${plural(groups,"child").replace("childs","children")} without breaking any. How many each and how many left? Take ${n} of ${d} equal parts of a chocolate bar. What fraction is that?`)],
        [tr("摆盘","Set out plates"),tr("怎样分，才能保证每个人拿到的一样多？","How can we make sure everyone gets the same number?"),
          tr(`一人一盘，共 ${groups} 盘。`,`One plate each, ${groups} in all.`),
          tr("每轮每盘放一块。先看看够不够分一轮。","Try one per plate in each round. Is there enough for a round?")],
        [tr("分饼干","Share"),tr("盘里一样多，剩下的还够再分一轮吗？","With equal shares on the plates, is there enough for another round?"),
          `<b class="gold">${r}</b> < ${groups}`,
          each === 0 ? tr("连一轮也不够，每个人只能分到 0 块。","There are too few even for one round, so everyone gets zero.")
            : r ? tr("剩下的块数比人数少，不够每人再拿一块。","Fewer cookies remain than people. Another full round is impossible.")
              : tr("刚好分完，一块也没剩。","All the cookies are on the plates. None are left."), 2600],
        [tr("写除法","Divide"),tr("除法里的商和余数分别在哪儿？","Where do you see the quotient and the remainder?"),
          `${total} ÷ ${groups} = <b class="teal">${each}</b>${r ? tr(" …… "," R ") + r : ""}`,
          serving + tr("。","." )],
        [tr("一个整体","One whole"),tr("换成巧克力，这次的一个整体是什么？","What counts as one whole when we look at the chocolate?"),
          tr("这一整板巧克力是一个整体。","The entire chocolate bar is one whole."),
          tr("饼干数的是块数。现在要看取走的部分占整板的多少。","We counted cookies. Now compare part of a bar with the whole bar.")],
        [tr("等分","Equal parts"),tr("每份要一样大，应该怎样分？","How can we make the parts equal?"),
          tr(`整板平均分成 <b class="teal">${d}</b> 份。`,`The whole bar has <b class="teal">${d}</b> equal parts.`),
          d === 1 ? tr("只有一份，就是整板。","There is just one part, the whole bar.") :
            tr(`每一份都是整板的 1/${d}。`,`Each part is 1/${d} of the bar.`)],
        [tr("取出","Take some"),tr("分数的下面应该写取出的份数，还是总份数？","Which goes on the bottom, the number taken or the total number of equal parts?"),
          tr(`共 <b class="teal">${d}</b> 份，取出 <b class="gold">${n}</b> 份。`,
            `<b class="gold">${n}</b> taken from <b class="teal">${d}</b> equal parts.`),
          n === 0 ? tr("没有取走，整板还在。","Nothing was taken.") : n === d ?
            tr("全取走了，正好是一整板。","All the pieces together make one whole bar.") :
            tr("下面写总份数，上面写取出的份数。","Put the total below and the number taken above.")],
        [tr("放回检验","Put it back"),tr("把两样点心分别放回去，和原来一样多吗？","Can we account for every cookie and every piece of chocolate?"),
          `<b class="teal">${each}</b> × ${groups} + ${r} = ${total}　　 <b class="gold">${n}</b> + ${d-n} = <b class="teal">${d}</b>`,
          tr(`饼干${serving}。取出的巧克力是整板的 ${n}/${d}。`,`Cookies: ${serving}. We took ${n}/${d} of the chocolate bar.`)]
      ];
      function draw(step,p) {
        const amount = step < 2 ? 0 : step === 2 ? p : 1;
        const given = Math.floor(amount * each);
        const end = step === 7;
        const plates = packed ? 1 : groups;
        const width = 660 / plates;
        let art = `<rect x="14" y="12" width="660" height="141" rx="38" fill="#819ea3" stroke="#405966" stroke-width="3"/>
          <rect x="27" y="24" width="634" height="115" rx="30" fill="#f3dfb9" stroke="#526971" stroke-width="4"/>`;
        if (step) art += `<g opacity="${step===1?p:1}">` + repeat(plates, i => {
          const cx = 14 + width*(i+.5);
          const radius = Math.min(73,width*.47);
          return `<circle cx="${cx}" cy="248" r="${radius}" fill="#9fb4a6"/>
            <circle cx="${cx}" cy="244" r="${radius}" fill="#fafef8" stroke="#34746f" stroke-width="3"/>
            <circle cx="${cx}" cy="244" r="${radius-10}" fill="#e1f3eb" stroke="#a3d8c6" stroke-width="2"/>`;
        }) + "</g>";
        if (packed) {
          const rest = total - given*groups;
          art += (rest ? cookie(105,82,39) : "") + label(390,93,tr(`共 ${rest} 块`,plural(rest,"cookie")),"ink",30);
          if (step) art += (given ? cookie(344,244,36) : "") + label(344,349,
            tr(`每盘 ${given} 块 × ${groups} 盘`,`${given} per plate × ${groups} plates`),"teal");
        } else {
          const cols = Math.min(12, Math.ceil(total / Math.ceil(total/12)));
          const rows = Math.ceil(total / cols);
          const colsOnPlate = Math.min(4,Math.ceil(Math.sqrt(each)));
          art += repeat(total, i => {
            const row = Math.floor(i/groups);
            const t = row < each ? Math.min(1,Math.max(0,amount * each - row)) : 0;
            const x = 344 + (i%cols - (cols-1)/2)*Math.min(62,595/cols);
            const y = 81 + (Math.floor(i/cols)-(rows-1)/2)* (104/rows);
            const pitch = Math.min(43,Math.min(width*.65,96)/Math.max(1,colsOnPlate));
            const dx = 14 + width*(i%groups+.5) + (row%colsOnPlate-(colsOnPlate-1)/2)*pitch;
            const dy = 244+(Math.floor(row/colsOnPlate)-(Math.ceil(each/colsOnPlate)-1)/2)*pitch;
            const radius = Math.min(24,49/rows);
            if (t === 0) return cookie(x,y,radius);
            return cookie(x+(dx-x)*t,y+(dy-y)*t,radius*(1-t)+pitch*.45*t);
          });
          if (step >= 3) art += repeat(groups,i => label(14+width*(i+.5),350,each,"teal",26));
        }
        if (!packed && step >= 2 && amount === 1 && !r) art += label(344,91,tr("剩 0 块","0 left"),"gold",26);
        const parts = step >= 5 ? d : 1;
        const barWidth = 390, w = barWidth/parts;
        const lift = step === 6 ? p : end ? 1-p : 0;
        art += `<g class="chocolate"><rect x="706" y="108" width="410" height="151" rx="9" stroke="#c39b68" stroke-width="2" fill="#ffedc9"/>`;
        art += repeat(parts,i => {
          const x = 716+i*w;
          const selected = i < n && step >= 6;
          return `<g transform="translate(${x} ${118 - (selected ? 65*lift : 0)})">
            <rect width="${w}" height="131" rx="5" fill="#693320" stroke="#482212" stroke-width="2"/>
            <rect x="5" y="5" width="${w-10}" height="116" rx="4" fill="${selected ? '#e69942' : '#9d5234'}"/>
            <path d="M6 121V6H${w-6}l-8 9H14v96Z" fill="#fff" opacity=".22"/>
            <path d="M7 120l7 -8H${w-14}l8 8" fill="#3a1c12" opacity=".35"/>
          </g>`;
        });
        if (step >= 4) art += line(716,275,1106,275,"teal") + line(716,266,716,284,"teal") + line(1106,266,1106,284,"teal") +
          label(911,312,step === 4 ? tr("一整板","One whole bar") :
            tr(`等分成 ${d} 份`,`${plural(d,"equal part")}`),"teal");
        if (step === 6) art += label(911,33,tr(`取出 ${n} 份`,`${n} taken`),"gold");
        if (end) art += label(911,67,`${numerator} / ${denominator}`,"gold",38);
        return art + "</g>";
      }
      return {
        topic: tr("点心时间","Snack time"), steps, draw,
        fields: [["total",tr("饼干块数（正整数）","Cookies (whole, positive)")],
          ["groups",tr("人数（正整数）","People (whole, positive)")],
          ["denominator",tr("整板分几份（1～12）","Equal parts (1–12)"),'min="1" max="12"'],
          ["numerator",tr("取走几份（可为 0）","Parts taken (can be 0)"),'min="0"']],
        reading: (step,p) => {
          const rounds = Math.floor(each*p);
          return tr(`每盘 ${rounds} 块，还没分完。`,`${rounds} per plate so far.`);
        }
      };
    }
  });
})();
