(() => {
  const { mount, tr, label, measure, line, repeat } = MathDesk;
  mount({
    id: "squares", defaults: { side: 5, unit: "cm" },
    validate({ side }) {
      if (!Number.isSafeInteger(Math.round(side * 10)) || !Number.isSafeInteger(Math.round(side * 80))) {
        return tr("边长太大，无法精确计算到十分位。", "Choose a smaller side for exact tenths.");
      }
    },
    build({ side, unit }) {
      const { before, after, reduced, length } = MathLabModels.geometry.squarePerimeterState(side);
      const u = tr(unit === "cm" ? "厘米" : "米", unit);
      const num = n => Number(n.toFixed(1));
      const size = n => `${num(n)} ${u}`;
      const seam = tr("标出接缝", "Mark seam");
      const steps = [
        [tr("读题","Read"), tr(`两块正方形木板的边长都是 ${size(side)}。把它们沿整条边拼成长方形。长方形的周长是多少？比两块木板原来的周长之和少多少？`,
          `Two square tiles each have sides of ${size(side)}. Join them along a full side. What is the new perimeter, and how much shorter is it than the two perimeters together?`)],
        [tr("绕两圈","Two outlines"),tr("分别绕两块木板一圈，一共走了几条边？","How many sides do we walk around the two separate tiles?"),
          `<b class="teal">4</b> + <b class="gold">4</b> = 8　　 8 × ${side} = ${size(before)}`,
          tr("请指一指，哪两条边正面对面？","Point to the two edges that face each other.")],
        [tr("拼在一起","Join"),tr("右边的木板刚好贴上时，中间的一条缝代表几条原来的边？","When the tiles touch, how many original edges make up that one seam?"),
          tr("先别算，用手指沿外圈走一遍。","Trace the outside with a finger before calculating."),
          tr("拖开右边的木板，再合上，盯住相对的两条边。","Drag the right tile away and back. Watch the two facing edges."),2200,seam],
        [tr("找内边","Inside edges"),tr("左板的右边和右板的左边，现在还在外圈上吗？","Are the two facing edges still on the outside?"),
          `<b class="teal">1</b> + <b class="gold">1</b> = 2　　 2 × ${side} = ${size(reduced)}`,
          tr("两条边都藏进了里面，计算外圈时都要减掉。","Both edges are inside. Leave both out of the perimeter.")],
        [tr("数外圈","Trace"),tr("只沿外圈走，现在能走到几个原来的边长？","How many original side lengths make up the outside now?"),
          `8 − 2 = <b class="green">6</b>`,
          tr("上、下各两段，左、右各一段。","Two at the top, two at the bottom, one on each end.")],
        [tr("量长宽","Measure"),tr("如果把它当作一整个长方形，长和宽各是多少？","What are the length and width of the whole rectangle?"),
          tr(`长 ${side} × 2 = ${size(length)}　　宽 ${size(side)}`,`Length ${side} × 2 = ${size(length)}　　Width ${size(side)}`),
          tr("沿着量线，找出两条长和两条宽。","Find both long sides and both short sides.")],
        [tr("验算","Check"),tr("按长方形算一圈，和刚才数的六段一样长吗？","Does the rectangle give the same distance as six tile edges?"),
          `(${num(length)} + ${side}) × 2 = 6 × ${side} = <b class="green">${size(after)}</b>`,
          tr(`周长是 ${size(after)}，比原来少 ${num(before)} − ${num(after)} = ${size(reduced)}。`,
            `The perimeter is ${size(after)}. It is shorter by ${num(before)} − ${num(after)} = ${size(reduced)}.`)]
      ];
      const a = 265, top = 72, w = 230, travel = 130;
      function board(x, left, draggable) {
        const color = left ? "teal" : "gold";
        return `<g transform="translate(${x} ${top})" ${draggable ? "data-drag" : ""}>
          <rect y="8" width="230" height="230" rx="4" fill="var(--${color})"/>
          <rect width="230" height="230" rx="3" fill="${left ? '#92decd' : '#ffce80'}" stroke="var(--${color})" stroke-width="2"/>
          <path d="M4 225V4H226" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>
          <path d="M10 58Q50 46 123 55T221 52 M10 65Q50 53 130 62T221 60 M10 178Q80 170 183 182T224 179
             M10 189Q100 175 220 195 M10 22Q100 30 180 21T220 23" stroke="var(--${color})" opacity=".15" stroke-width="3" fill="none"/>
          <circle cx="48" cy="142" r="13" fill="none" stroke="var(--${color})" opacity=".15" stroke-width="4"/>
          ${label(w/2,125,left ? tr("左板","Left") : tr("右板","Right"),"ink",29)}
        </g>`;
      }
      function draw(step,p,show) {
        const gap = step < 2 ? travel : step === 2 ? travel * (1-p) : 0;
        const b = a + w + gap;
        let art = board(a,true,false) + board(b,false,step === 2);
        if (step < 3) {
          art += measure(a,54,w,size(side),"teal") + measure(b,54,w,size(side),"gold");
        }
        if (step === 1) {
          [a,b].forEach((x,i) => {
            art += `<rect x="${x}" y="${top}" width="230" height="230" rx="3" pathLength="1" stroke-dasharray="${p} 1" stroke-width="8" fill="none" stroke="var(--${i ? 'gold' : 'teal'})"/>`;
            art += label(x+w/2,350,tr("4 条边","4 sides"),i ? "gold" : "teal");
          });
        }
        if ((step === 2 && show) || step === 3) {
          const left = a+w-4, right = b+4;
          art += line(left,top,left,top+w,"teal",7) + line(right,top,right,top+w,"gold",7);
          if (step === 3) {
            art += `<g opacity="${p}">${label(left-144,45,tr("左板的右边","Left tile’s right edge"),"teal")}
              ${label(right+144,45,tr("右板的左边","Right tile’s left edge"),"gold")}
              ${line(left-35,55,left,72,"teal") + line(right+35,55,right,72,"gold")}</g>`;
          }
        }
        if (step >= 4) {
          const edges = [[0,0],[1,0],[2,0],[2,1],[1,1],[0,1]];
          art += `<rect x="${a}" y="${top}" width="460" height="230" pathLength="1" stroke-dasharray="${step===4?p:1} 1" stroke-width="8" fill="none" stroke="var(--green)"/>`;
          if (step === 4) art += repeat(6, i => {
            const [x,y] = edges[i], [xx,yy] = edges[(i+1)%6];
            return (i+1)/6 <= p ? label(a+(x+xx)*w/2+(y-yy)*-30,top+(y+yy)*w/2+(x-xx)*28+9,i+1,"green",30) : "";
          });
        }
        if (step >= 5) art += measure(a,51,2*w,size(length),"teal") + measure(a-27,top+w,w,size(side),"gold",true);
        if (step === 6) art += `<g opacity="${p}">${measure(a,353,w,size(side),"teal")}${measure(b,353,w,size(side),"gold")}</g>`;
        return art;
      }
      return {
        topic: tr("周长","Perimeter"), steps, draw, travel,
        fields: [["side",tr("边长（0.1 起，步长 0.1）","Side (from 0.1 in tenths)"),'min="0.1" step="0.1"'],
          ["unit",tr("单位","Unit"),[["cm",tr("厘米","cm")],["m",tr("米","m")]]]],
        reading: () => tr(`还没有贴合，两圈仍共 ${size(before)}。`, `Still apart. Total perimeter: ${size(before)}.`)
      };
    }
  });
})();
