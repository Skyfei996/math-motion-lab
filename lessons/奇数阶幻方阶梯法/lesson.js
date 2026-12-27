(() => {
  "use strict";
  const {mount,t,formula,note,center,intro,target,along,lineName,verify} = NumberWorkshop;
  function build(n) {
    const square = MathLabModels.patterns.magicSquareState(n);
    const {cells,moves,magicSum} = square;
    const visible = count => cells.map(row=>row.map(v=>v<=count?v:0));
    const point = m=>center(n,[m.row,m.column]);
    const same = (m,r,c)=>m.row===r && m.column===c;
    function track(count) {
      const current = moves[count-1], next = moves[count];
      if (!current || !next) return "";
      const [x,y] = point(current), [a,b] = point(next);
      const d = 234/n;
      const path = current.nextRule === "down" ? `M${x} ${y+d*.55} V${b-d*.45}` :
        current.nextRule === "wrap" ? `M${x+d*.5} ${y-d*.5}l${d*.6} -${d*.6} M${a-d*1.1} ${b+d*1.1}l${d*.75} -${d*.75}` :
        `M${x+d*.5} ${y-d*.5}L${a-d*.35} ${b+d*.35}`;
      return `<path class="guide" style="stroke-width:${Math.min(5,d*.19)}" d="${path}" marker-end="url(#arrow)"/>`;
    }
    function placement(count) {
      const current = moves[count-1], next = moves[count];
      const rule = current?.nextRule;
      const hint = !current ? t("从顶行正中开始。","Begin in the middle of the top row.") :
        !next ? t("所有格子都有一个数了。","Every space now has a tile.") :
        rule==="down" ? t("右上格有人，回到原数，向下走一格。","The next square is taken. Move down from the current tile.") :
        rule==="wrap" ? t("跨出边界，从对面接上。","Cross the edge and continue on the opposite side.") :
        t("向右一格，再向上一格。","Move one place right and one up.");
      return {
        cells:visible(count), marks:track(count),
        shade:(r,c)=>current && same(current,r,c)?"known":next && same(next,r,c)?"focus":"",
        question:next?t(`${next.value} 应该落在哪一格？`,`Where should ${next.value} go?`):t("每个数都用上了吗？","Have we used every number?"),
        proof:note(hint) + formula(`<b>${count}</b> / ${n*n}`),
        action:t("放下下一个数","Place next tile"),limit:n*n,reset:true
      };
    }
    function inspect(lines,k,question) {
      const line = lines[k%lines.length];
      const groups = line.values.map(v=>Math.floor((v-1)/n));
      const pos = line.values.map(v=>(v-1)%n);
      const sum = (label,values,total)=>note(`${label}　${values.join(" + ")} = <b>${total}</b>`,"small");
      return {
        cells,labels:true,shade:(r,c)=>along(line,r,c)?"known":"",
        question, proof:note(lineName(line)) + sum(t("组号","Groups"),groups,line.layerSum) +
          sum(t("位置","Offsets"),pos,line.positionSum) +
          formula(`${n} × <b>${line.layerSum}</b> + <b>${line.positionSum}</b> + ${n} = ${magicSum}`) +
          note(line.type==="diagonal" ? t("标签可以重复。比较的是两组标签各自的和。","Labels may repeat. Compare their totals instead.") :
            t(`这一线有 ${n} 格，每格还要加回 1。`,`Add back 1 for each of the ${n} tiles.`),"small"),
        action:t("换一条同类线","Try another line")
      };
    }
    return [
      ()=>intro(n),
      ()=>target(square),
      ()=>({
        question:t("第一枚棋子放在哪里？","Where do we start?"),
        cells:visible(1),shade:(r,c,v)=>v?"known":"",
        proof:note(t("把 <b>1</b> 放在第一行正中。下一步想往右上走，可上面已经没有格子了。","Put <b>1</b> in the middle of the top row. A step up and right would take us off the board.")),
      }),
      ()=>({
        question:t("越过上边，怎样接着走？","Where do we land after crossing the top?"),
        cells:visible(2),marks:track(1),shade:(r,c,v)=>v===1?"known":v===2?"focus":"",
        proof:note(t("向右一格，从最下面接回来。越过右边时也一样，从最左边接回来。","Move one column right and wrap to the bottom. If you cross the right edge, wrap to the left.")) +
          formula(t(`2 → 第 ${n} 行，第 ${moves[1].column+1} 列`,`2 → row ${n}, column ${moves[1].column+1}`))
      }),
      ()=>({
        question:t(`${n+1} 能盖在 1 上面吗？`,`Can ${n+1} go on top of 1?`),
        cells:visible(n),shade:(r,c,v)=>v===1?"alert":v===n?"focus":v?"known":"",
        proof:note(t(`沿阶梯走满 ${n} 格。从 <strong>${n}</strong> 再往右上走，就回到 1 了。`,`We've taken ${n} places. From <strong>${n}</strong>, the next step up and right brings us back to 1.`)) +
          note(t("先指给大家看，哪一条规则会被破坏？","Point to the square where the rule would break."),"small")
      }),
      ()=>({
        question:t("遇到已有数字的格子怎么办？","What if that square is taken?"),
        cells:visible(n+1),marks:track(n),shade:(r,c,v)=>v===n?"known":v===n+1?"focus":"",
        proof:note(t(`从 ${n} 的原位往下走一格，放下 <strong>${n+1}</strong>，开始下一组。`,`Step down from ${n}. Put <strong>${n+1}</strong> there to start the next group.`)) +
          note(t(`每走 ${n} 格，下一步就会撞回这一组的起点。`,`After ${n} tiles, another diagonal step would return to the start of this group.`))
      }),
      k=>placement(k),
      ()=>({
        question:t(`怎样说清 ${n+2} 在哪一组？`,`Which group contains ${n+2}?`),
        cells,labels:true,shade:(r,c,v)=>v===n+2?"focus":v>n && v<=2*n?"known":"",
        proof:note(t(`每 ${n} 个数分一组。组号和组内位置都从 0 数起。`,`Make groups of ${n}. Number both groups and positions from 0.`)) +
          formula(`<strong>${n+2}</strong> = ${n} × <b>1</b> + <strong>1</strong> + 1`) +
          note(t("前面有 1 整组，组内又走了 1 步，起点是 1。","One full group, one more step and the starting number 1."))
      }),
      k=>inspect(square.rows,k,t("每一行的两种标签各加起来是多少？","How do the two labels add up in a row?")),
      k=>inspect(square.columns,k,t("改看一列，两个和会变吗？","Do the two totals change in a column?")),
      k=>inspect(square.diagonals,k,t("斜线上有重复标签，还能凑齐吗？","Can repeated labels on a diagonal still work?")),
      k=>verify(square,k)
    ];
  }
  mount({orders:[3,5,7,9,11,13,15,17], title:()=>t("奇数阶幻方 · 阶梯法","Odd magic squares · Staircase method"),build});
})();
