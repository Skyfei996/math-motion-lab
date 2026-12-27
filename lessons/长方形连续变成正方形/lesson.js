(() => {
  const { mount, tr, label, measure, line, repeat } = MathDesk;
  const model = ({ area, factor }) => MathLabModels.geometry.rectangleToSquareState(area, factor);
  mount({
    id: "rectangleSquare", defaults: { area: 225, factor: 5 },
    validate(params) {
      const result = model(params);
      if (!result.valid) return result.reason === "non-whole-width"
        ? tr("正方形边长要能被变化倍数整除。试试面积 144、倍数 3。","The side must divide evenly by the factor. Try 144 and 3.")
        : tr("面积要等于一个整数乘自己。试试 225。","The area must be a whole number times itself. Try 225.");
    },
    build(params) {
      const { area, factor: f, squareSide: s, originalLength: length, originalWidth: width,
        rangeStart: lo, rangeEnd: hi, rangeCandidates, resultOnes, possibleOnes, sideDigits } = model(params);
      const metres = n => tr(`${n} 米`, `${n} m`);
      const square = n => tr(`${n} 平方米`, `${n} m²`);
      const times = n => `${n} × ${n}`;
      const product = n => `${times(n)} = ${BigInt(n)**2n}`;
      const low = 10 ** (sideDigits - 1), high = low*10;
      const split = s%10 && s>10 ? s-s%10 : Math.floor(s/2);
      const steps = [
        [tr("读题","Read"),
          tr(`一个长方形的面积是 ${square(area)}。把长除以 ${f}，宽乘以 ${f}，正好变成正方形。正方形的面积和边长各是多少？`,
            `A rectangle covers ${square(area)}. Dividing its length by ${f} and multiplying its width by ${f} makes a square. What are the square’s area and side length?`)],
        [tr("沿长切开","Cut"),tr(`长除以 ${f}，要把长平均分成几份？`,`To divide the length by ${f}, how many equal strips do we need?`),
          tr(`原长 ÷ ${f} = 一条纸条的长`,`Original length ÷ ${f} = length of one strip`),
          tr("每条都一样长，一样宽。","Every strip has the same length and the same width.")],
        [tr("看一条","One strip"),tr("只看金色的一条，它的宽变了吗？","Look at the gold strip. Has its width changed?"),
          tr(`长只取原来的 1/${f}，宽没有变。`,`The length is now 1/${f} of the original. The width is unchanged.`),
          tr(`如果把另外 ${f-1} 条移到它上方，面积会变大吗？`,`Will the area increase if the other ${f-1} go above it?`)],
        [tr("移动纸条","Stack"),tr("现在竖着数，一共有几个原来的宽？","How many original widths are stacked now?"),
          tr(`原宽 × ${f} = 正方形的边长`,`Original width × ${f} = side of the square`),
          tr("金色纸条留在原处。数一数，原来的纸条少了吗？","The gold strip stayed put. Count the strips again."),Math.max(2400,(f-1)*690)],
        [tr("查面积","Area"),tr("怎样证明面积没有变？","How can we tell that the area stayed the same?"),
          `${area} ÷ ${f} × ${f} = <b class="teal">${square(area)}</b>`,
          tr("纸条只换了位置，既没有重叠，也没有空隙。","We moved the same strips without gaps or overlaps.")],
        [tr("找边长","Side length"),tr(`哪个数乘自己等于 ${area}？`,`What number times itself makes ${area}?`),
          `□ × □ = ${area}`,tr("两个方框里要填同一个数。","The two boxes stand for the same length.")],
        [tr("试 1～10","Try 1–10"),tr("从 1 试到 10，哪些结果比目标小？","Try 1 through 10. Which products fall short?"),
          `10 × 10 = 100 ${area > 100 ? "<" : area < 100 ? ">" : "="} ${area}`,
          tr("边长越大，正方形的面积就越大。","A longer side always gives a larger square.")],
        [tr("试 11～20","Try 11–20"),tr("再看第二行，目标落在表内还是表外？","Does the table reach our target once we add the second row?"),
          `20 × 20 = 400 ${area > 400 ? "<" : area < 400 ? ">" : "="} ${area}`,
          area > 400 ? tr("还要往后找，先用整十、整百的数划范围。","Keep going. Use round numbers to narrow the search.")
            : tr("先别填问号，试着用乘法检查。","Leave the question mark for now. We will check by multiplication.")],
        [tr("看位数","Digits"),tr("边长是几位数？","How many digits does the side length have?"),
          tr(`至少是 ${low}，还不到 ${high}。`,`At least ${low}, but less than ${high}.`),
          tr(`边长是 ${sideDigits} 位数。`,`The side has ${sideDigits} digit${sideDigits===1?"":"s"}.`)],
        [tr("缩小范围","Narrow down"),tr("用相邻的整十数试乘，能把范围缩到哪里？","Which consecutive tens bracket the side?"),
          tr(`比 ${lo} 大，最多是 ${hi}。`,`More than ${lo}, at most ${hi}.`),tr("比较两端的积，等于上端时也要算进去。","Compare the two products. Include the upper end if it matches.")],
        [tr("看个位","Last digit"),tr(`一个数乘自己，积的个位是 ${resultOnes}，这个数的个位可能是什么？`,`Which last digits give a product ending in ${resultOnes} when multiplied by themselves?`),
          tr(`这个范围内可以试 ${rangeCandidates.filter(n=>n>lo).join("、")}。`,`Try ${rangeCandidates.filter(n=>n>lo).join(" and ")} in this range.`),
          tr("个位只提供线索，必须用整个数乘回去。","The last digit is a clue. Check the full product.")],
        [tr("拆开算","Split and multiply"),tr(`把 ${s} 拆成 ${split} 和 ${s-split}，两部分面积怎样相加？`,
          `Split ${s} into ${split} and ${s-split}. How do the two areas add up?`),
          `<b class="teal">${s*split}</b> + <b class="gold">${s*(s-split)}</b> = ${area}`,
          tr("两部分合起来正好铺满同一个正方形。","Together the two regions cover the square exactly.")],
        [tr("比相邻数","Compare"),tr("换成前一个数或后一个数行吗？","Would either neighboring number work?"),
          `${s-1} × ${s-1} < ${area} < ${s+1} × ${s+1}`,
          tr("前一个太小，后一个太大，离得更远也不行。","One is too small, the other too large. Moving farther away cannot help.")],
        [tr("还原长","Original length"),tr("怎样从正方形的一条边还原原来的长？","How can we recover the original length from one side?"),
          `${s} × ${f} = ${metres(length)}`,tr(`横着排 ${f} 段，每段 ${metres(s)}。`,`Put ${f} lengths of ${metres(s)} end to end.`)],
        [tr("还原宽","Original width"),tr("一条纸条的宽是多少？","How wide is a single strip?"),
          `${s} ÷ ${f} = ${metres(width)}`,tr("把正方形的竖边平均分，每一份就是原宽。","Split the vertical side equally. One part is the original width.")],
        [tr("原图验算","Verify"),tr("原面积和变形后的两条边都符合题意吗？","Do the original area and both new sides match the problem?"),
          `${length} × ${width} = ${area}　　 ${length} ÷ ${f} = ${width} × ${f} = ${s}`,
          tr(`正方形的面积是 ${square(area)}，边长是 ${metres(s)}。`,`The square has area ${square(area)} and side length ${metres(s)}.`)]
      ];

      function notes(step,p) {
        const heading = text => label(745,40,text,"teal",26);
        if (step < 3) return heading(square(area)) + label(745,98,tr(`长 ÷ ${f}　　宽 × ${f}`,`Length ÷ ${f}　　Width × ${f}`),"ink",28);
        if (step === 3 || step === 4) return repeat(f,i => {
            const moved = 1 + Math.floor((f-1)*(step===3?p:1));
            const x = 745 + (i-(f-1)/2)*Math.min(89,560/f);
            return `<circle cx="${x}" cy="32" r="22" fill="${i===0?'#ffd684':i<moved?'#a6e2d3':'#f1efe6'}" stroke="#667b79" stroke-width="2"/>` + label(x,40,i+1,"ink",23);
          });
        if (step===5) return heading(square(area)) + label(745,113,"□ × □","blue",44);
        if (step===6 || step===7 || step===10) {
          const digits = step===10;
          return repeat(step===7?20:10,i => {
            const n = digits ? i : i+1, x = 461+i%10*63, y = 36 + Math.floor(i/10)*82;
            const candidate = digits && possibleOnes.includes(n);
            return `<g opacity="${step===7 && i<10 ? 1 : p}">
              <rect x="${x-29}" y="${y-30}" width="58" height="77" rx="5" fill="${candidate?'#ffe2a5':'#e0f2ec'}"/>
              ${label(x,y,n,"teal",22)}${line(x-24,y+9,x+24,y+9,"teal",1)}
              ${label(x,y+37,!digits && n===s ? "?" : n*n,candidate?"gold":"ink",23)}</g>`;
          });
        }
        if (step===8 || step===9) {
          const [a,b] = step===8 ? [low,high] : [lo,hi];
          return label(745,54,product(a),"teal",27) + label(745,122,product(b),"gold",27);
        }
        if (step===11) return label(745,54,`${s} × ${split} = ${s*split}`,"teal",27) +
          label(745,122,`${s} × ${s-split} = ${s*(s-split)}`,"gold",27);
        if (step===12) return repeat(3,i => label(745,34+i*58,product(s+i-1),i===1?"green":"muted",26));
        return heading(`${times(s)} = ${area}`) + label(745,110,tr(`每条长 ${metres(s)}`,`Each strip is ${metres(s)} long`),"teal",26);
      }
      function draw(step,p) {
        const w = Math.min(228,950/f), h = w/f, x = 88, y = 292;
        const moved = step < 3 ? 0 : step===3 ? p : 1;
        let art = `<rect class="outline" x="${x}" y="${y-h}" width="${w*f}" height="${h}"/>`;
        if (step===0) art += `<rect class="paper" x="${x}" y="${y-h}" width="${w*f}" height="${h}"/>`;
        else art += repeat(f,i => {
          const t = Math.max(0,Math.min(1,moved*(f-1)-i+1));
          // Lift clear of the stacked strips before sliding left.
          const dx = x+i*w*(1-Math.max(0,(t-.25)/.75));
          const dy = y-h-i*h*Math.min(1,t*4);
          return `<rect class="paper ${i===0&&step>=2?"chosen":""}" x="${dx}" y="${dy}" width="${w}" height="${h}"/>`;
        });
        if (step === 4) {
          art += repeat(f, i => {
            const color = i ? "teal" : "gold";
            return line(x+w+7,y-h*(i+.5),x+w+7+p*20,y-h*(i+.5),color,4);
          });
          art += measure(x-21,y,w,tr(`共 ${f} 份`,`${f} strips`),"teal",true);
        }
        if (step===11) {
          const cut = w*split/s;
          art += `<rect class="paper" x="${x}" y="${y-w}" width="${w}" height="${cut}"/>
            <rect class="paper chosen" x="${x}" y="${y-w+cut}" width="${w}" height="${w-cut}"/>`;
        }
        if (step >= 5) {
          const side = step < 11 ? tr("？米","? m") : metres(s);
          art += measure(x,y-w-14,w,side,"teal") + measure(x-21,y,w,side,"gold",true);
        }
        if (step < 3) {
          art += measure(x,350,w*f,tr("原长","Original length"),"teal") +
            label(x-43,y-h/2+8,tr("原宽","Width"),"gold",22);
          if (step===2) art += measure(x,y-h-15,w,tr("一份","1 part"),"gold");
        }
        if (step>=13) art += measure(x,350,w*f,metres(length),"teal");
        if (step>=14) art += label(x+w*f-75,y-h-15,metres(width),"gold",23) +
          line(x+w*f-12,y-h-20,x+w*f,y-h/2,"gold",2);
        if (step>=13) art += repeat(f-1,i => line(x+w*(i+1),y-h,x+w*(i+1),y,"muted",2,"4 4"));
        if (step===15) {
          art += `<g opacity="${p}">${line(x,y-w,x+w,y-w,"green",6)}
            ${line(x,y-w,x,y,"green",6)}
            ${label(x+w+35,y-w+10,"✓","green",34)}</g>`;
        }
        return art + notes(step,p);
      }
      return {
        topic: tr("面积","Area"), steps, draw,
        fields: [["area",tr("原面积（整平方米）","Original area (whole m²)")],
          ["factor",tr("变化倍数（2～10）","Factor (2–10)"),'min="2" max="10"']],
        reading: (step,p) => tr(`底部 1 条，已移好 ${Math.floor(p*(f-1))} 条。`,
          `1 at the base, ${Math.floor(p*(f-1))} more in place.`)
      };
    }
  });
})();
