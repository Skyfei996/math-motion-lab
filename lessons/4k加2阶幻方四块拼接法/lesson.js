(() => {
  "use strict";
  const {mount,t,formula,note,text,split,intro,target,verify} = NumberWorkshop;
  const orders = [6,10,14,18];
  function build(n) {
    const s = MathLabModels.patterns.magicSquareSinglyEvenState(n);
    const {half:h,band,rightBand,magicSum,initialCells:initial,ordinarySwapRows:rows,specialSwapRow:middle} = s;
    const {initialUpperSum:up,initialLowerSum:down,leftChange:left,rightChange:right} = s.rowBalance;
    const region = (r,c)=>2*Number(r>=h)+Number(c>=h);
    const base = h*h, offsets = [0,2*base,3*base,base];
    const blocks = split(n,h);
    const names = ["A","B","C","D"];
    const letters = from=>names.map((name,i)=>i<from?"":text(163+i%2*234,190+Math.floor(i/2)*234,78,name,"#245c53")).join("");
    const blank = ()=>initial.map(row=>row.map(()=>0));
    const sum = row=>row.reduce((a,b)=>a+b,0);
    const check = (cells,other)=>sum(cells.map((row,i)=>row[other?n-1-i:i]));
    const needed=magicSum-up;
    const selected = (list,r,c)=>list.some(({from:[a,b]})=>r%h===a && c===b);
    const after = count=>{
      const cells = initial.map(row=>row.slice());
      for(const row of rows.slice(0,count)) for(const {from:[r,c],to:[a]} of row.swaps) {
        [cells[r][c],cells[a][c]]=[cells[a][c],cells[r][c]];
      }
      return cells;
    };
    const beforeMiddle = after(rows.length);
    const countRule = ()=>formula(`<b>${left} × ${band}</b> − <strong>${right} × ${rightBand}</strong> = ${needed}`);
    const pair = (r,c)=>selected(rows[0].swaps,r,c)?(c<h?"known":"focus"):"";
    return [
      ()=>intro(n),
      ()=>target(s),
      ()=>({
        question:t("横竖各分一半，每块多大？","Halve both sides. How big is each block?"),
        marks:blocks+letters(0),shade:(r,c)=>region(r,c)===0?"known":"",
        proof:formula(`${n} ÷ 2 = <b>${h}</b>`)+note(t(`每块都是 ${h} × ${h}。边长是奇数，先在 A 里摆一个小幻方。`,`Each block is ${h} × ${h}. Its side is odd, so we can build a small magic square in A.`))
      }),
      k=>{
        const cells=blank();
        s.baseMoves.slice(0,k*h).forEach(({row,column,value})=>cells[row][column]=value);
        return {
          cells,marks:blocks+letters(1),shade:(r,c,v)=>v>(k-1)*h && v?"known":"",
          question:t("A 块的阶梯怎样接下去？","How does the staircase grow in A?"),
          proof:note(t("1 从顶行正中出发，往右上走，出界从对面接。遇到已有数字，就从原位往下走。","Start with 1 at the top centre. Step up and right, wrapping at edges. If blocked, step down from the last tile."))+
            formula(t(`已铺 <b>${k}</b> / ${h} 组`,`<b>${k}</b> / ${h} groups placed`)) +
            note(k===h?t(`小幻和是 ${sum(s.baseCells[0])}。`,`Small magic sum = ${sum(s.baseCells[0])}.`):
              t(`下一组从 ${k*h+1} 到 ${(k+1)*h}。`,`Next group: ${k*h+1} to ${(k+1)*h}.`)),
          action:t("铺下一组","Place next group"),lock:true,limit:h
        };
      },
      k=>({
        cells:initial.map((row,r)=>row.map((v,c)=>region(r,c)<=k?v:0)),
        marks:blocks+letters(k+1),shade:(r,c)=>region(r,c)===k?"known":"",
        question:t("怎样让另外三块的数各不相同？","How can the other blocks use different numbers?"),
        proof:note(t(`都照着 A 摆，每个位置加上相同的数，一块有 ${base} 个数。`,`Copy A, adding one fixed amount per block. Each block contains ${base} numbers.`))+
          note(offsets.map((v,i)=>`<span>${names[i]}　${v+1}–${v+base}　<b>+${v}</b></span>`).join(""),"ranges")+
          note(k<3?t(`接下来拼 ${names[k+1]}。`,`Next block: ${names[k+1]}.`):t("四块齐了，先别急着宣布成功。","All four blocks fit. Have we finished?")),
        action:t("拼入下一块","Add next block"),lock:true,limit:3
      }),
      ()=>({
        cells:initial,marks:blocks,shade:(r,c)=>c===0?"known":"",
        question:t("先抽查一列，达到目标了吗？","Does the first column already work?"),
        proof:formula(initial.map(row=>row[0]).join(" + ")+` = <b>${magicSum}</b>`,n>8?"small":"")+
          note(t("左边 A 和 C 合在一起，右边 B 和 D 合在一起。两边每一列加上的数一样多。","A and C stack on the left, B and D on the right. Every column gains the same total."))+
          formula(`0 + ${3*base} = ${2*base} + ${base}`)
      }),
      ()=>({
        cells:initial,marks:blocks,shade:r=>r===0?"known":r===h?"focus":"",
        question:t("列对了，行也对吗？","Do the rows work too?"),
        proof:formula(`<b>${up}</b> < ${magicSum} < <strong>${down}</strong>`)+
          note(t(`第 1 行少了 ${needed}，第 ${h+1} 行正好多了 ${needed}。`,`Row 1 needs ${needed} more. Row ${h+1} has exactly ${needed} too much.`)) +
          note(t("只能在同一列里上下交换，这样列和不会变。","Trade tiles within a column to keep its total unchanged."),"small")
      }),
      ()=>({
        cells:initial,marks:blocks,shade:(r,c)=>r%h===0?(c===0?"known":c===n-1?"focus":""):"",
        question:t("左右两边各换一格，上行怎样变？","How much would each swap change the upper row?"),
        proof:formula(`<b>${initial[h][0]} − ${initial[0][0]} = +${left}</b>`)+
          formula(`<strong>${initial[h][n-1]} − ${initial[0][n-1]} = −${right}</strong>`)+
          note(t("对应位置都从 A 的同一个数出发，所以左边每次加得一样多，右边每次减得也一样多。","Matching places start from the same number in A. Every left swap adds the same amount, and every right swap takes the same amount away."))
      }),
      ()=>({
        cells:initial,marks:blocks,shade:pair,
        question:t(`怎样刚好补上 ${needed}？`,`How can we add exactly ${needed}?`),
        proof:note(t("左边先换一格。以后左右各换一格，看看还要几次。","Start with one left swap. Then add a left and a right swap together as needed."))+
          formula(`${left} + (${left} − ${right}) × ${rightBand} = ${needed}`)+countRule()+
          note(t(`左边换 ${band} 格，右边换 ${rightBand} 格。`,`${band} on the left, ${rightBand} on the right.`))
      }),
      ()=>({
        cells:initial,marks:blocks,
        shade:(r,c)=>c<band?"known":c>=n-rightBand?"focus":"",
        question:t("换个大小，左右各换几格？","How do the swap counts grow?"),
        proof:note(orders.map((order,i)=>`<span class="${order===n?"chosen":""}">${order} × ${order}　${t("左","Left")} <b>${i+1}</b>　${t("右","Right")} <strong>${i}</strong></span>`).join(""),"orders")+
          note(t("小方阵的边长每多 2 格，左右各多换一格。中间那对行的位置稍后单独检查。","When the small side grows by 2, add one swap on each side. Save the middle pair of rows for later."),"small")
      }),
      k=>{
        const cells=after(k);
        const focus=rows[k];
        return {
          cells,marks:blocks,shade:(r,c)=>focus && selected(focus.swaps,r,c)?(c<h?"known":"focus"):cells[r][c]!==initial[r][c]?"done":"",
          question:t("普通行怎样补足差额？","How do we balance the ordinary rows?"),
          proof:focus?note(t(`轮到第 ${focus.row+1} 行和第 ${focus.row+1+h} 行，从两端向内数。`,`Rows ${focus.row+1} and ${focus.row+h+1} are next. Count in from the outer edges.`))+countRule()+formula(`<b>${k}</b> / ${rows.length}`):
            note(t(`✓ ${k} 对普通行都达到 ${magicSum}。还剩下中间一对。`,`✓ All ${k} ordinary pairs now total ${magicSum} per row. One middle pair remains.`),"check"),
          action:t("交换下一对行","Swap next row pair"),lock:true,limit:rows.length
        };
      },
      k=>{
        const cells=k?s.cells:beforeMiddle;
        return {
          cells,marks:blocks,
          shade:(r,c)=>selected(middle.swaps,r,c)?k?"done":"focus":r%h===band && c===0?"alert":r===c||r+c===n-1?"known":"",
          question:t("中间这对行，还从第一格开始吗？","Should the middle rows start at the outer edge too?"),
          proof:note(t(`左边第一格留下，改换第 ${band+1} 格。右边仍换 ${rightBand} 格。`,`Keep the first left tile. Include position ${band+1} instead. The right still uses ${rightBand}.`)) +
            note(t("交换个数没变，中心的一对能同时照顾两条大斜线。","The count stays the same. The centre pair touches both long diagonals.")) +
            formula(`${sum(cells[band])} ${k?"=":"≠"} ${magicSum}`),
          action:t("执行中间行换位","Swap middle rows"),lock:true,limit:1
        };
      },
      ()=>({
        cells:s.cells,marks:blocks,shade:(r,c)=>c===band && r%h===band?"focus":r===c || r+c===n-1?"known":"",
        question:t("中心这一换，斜线的和怎样变？","How did the centre swap fix the diagonals?"),
        proof:formula(`↘　${check(beforeMiddle,false)} + <strong>${left}</strong> = ${check(s.cells,false)}`)+
          formula(`↙　${check(beforeMiddle,true)} − <strong>${left}</strong> = ${check(s.cells,true)}`)+
          note(t("第一格不在斜线上。把小方阵的中心换进去，一条增加，另一条正好减少同样多。","The first tile misses both diagonals. At the centres, one diagonal gains exactly what the other loses."))
      }),
      k=>({...verify(s,k),marks:blocks})
    ];
  }
  mount({orders,gated:true,title:()=>t("6、10、14、18 阶幻方 · 四块拼接法","Magic squares · Four-block method"),build});
})();
