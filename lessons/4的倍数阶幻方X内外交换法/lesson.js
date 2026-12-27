(() => {
  "use strict";
  const {mount,t,formula,note,center,edge,split,intro,target,verify} = NumberWorkshop;
  function build(n) {
    const make = variant=>MathLabModels.patterns.magicSquareDoublyEvenState(n,variant);
    const inside = make("inside"), outside = make("outside");
    const {initialCells:original,magicSum} = inside;
    const onX = (r,c)=>r%4===c%4 || r%4+c%4===3;
    const pairSum = n*n+1;
    const selected = (r,c)=>onX(r,c)?"known":"";
    const blocks = split(n,4);
    let crosses = "";
    for(let i=0;i<n;i+=4) for(let j=0;j<n;j+=4) {
      const x=edge(n,j), y=edge(n,i)-3, d=468*4/n;
      crosses += `M${x} ${y}l${d} ${d}M${x+d} ${y}l-${d} ${d}`;
    }
    const marks = blocks + `<path class="cross" d="${crosses}"/>`;
    function swap(model,k) {
      const {pairs,variant} = model;
      const cells = original.map(row=>row.slice());
      const done = new Set();
      for(const {from:[r,c],to:[a,b],values} of pairs.slice(0,k)) {
        [cells[r][c],cells[a][b]] = [cells[a][b],cells[r][c]];
        values.forEach(v=>done.add(v));
      }
      const next = pairs[k];
      const active = variant==="inside";
      const connector = next ? `<path class="link" d="M${center(n,next.from)} L${center(n,next.to)}"/>`:"";
      return {
        cells,marks:blocks+connector,
        shade:(r,c,v)=>next?.values.includes(v)?"focus":done.has(v)?"done":onX(r,c)===active?"known":"",
        question:active?t("只换 X 上的数，谁和谁互换？","Which partners on the X should swap?"):
          t("保留 X，换外面的哪一对？","Which pair outside the X should swap?"),
        proof:note(t(`已经交换 <b>${k}</b> 对，共 ${pairs.length} 对。`,`Swapped <b>${k}</b> of ${pairs.length} pairs.`)) +
          (next ? formula(`<strong>${next.values[0]} ↔ ${next.values[1]}</strong>`) +
            note(t(`两个数相加恰好是 ${pairSum}。交换后看它们原来的位置。`,`They add to ${pairSum}. Watch the two places as the tiles trade positions.`)):
            note(t("✓ 每对只交换一次，原来的数都在。","✓ Each pair traded places once. All the numbers are still here."),"check")),
        action:t("交换下一对","Swap next pair"),limit:pairs.length,reset:true
      };
    }
    const rowSum = row=>row.reduce((a,b)=>a+b,0);
    const line = row=>formula(row.join(" + ") + ` = <b>${rowSum(row)}</b>`,n>8?"small":"");
    let other = false;
    return [
      ()=>intro(n),
      ()=>target(inside),
      ()=>({
        question:t("按顺序摆好，第一行够了吗？","Does the first row work in counting order?"),
        cells:original,shade:r=>r===0?"focus":"",
        proof:line(original[0]) + note(t(`离 ${magicSum} 还差 <strong>${magicSum-rowSum(original[0])}</strong>。下面的大数能来帮忙吗？`,`It needs <strong>${magicSum-rowSum(original[0])}</strong> more to reach ${magicSum}. Could the large numbers below help?`))
      }),
      ()=>({
        question:t("每个小方块里怎样画 X？","Where do we draw each X?"),
        cells:original,marks,shade:selected,
        proof:note(t("每 4 行、4 列围成一块，沿两条斜线找出 X 上的格子。","Take four rows and four columns at a time. Mark both diagonals in each block.")) +
          formula(`${n/4} × ${n/4} = <b>${(n/4)**2}</b>`) +
          note(t("数数第一行，每块的 X 都占几格？","Count the marked places in the top row of each block."))
      }),
      ()=>({
        question:t("1 的搭档在哪个角？","Which corner holds the partner of 1?"),
        cells:original,marks:blocks+'<path class="link" d="M46 43L514 511"/>',
        shade:(r,c,v)=>v===1 || v===n*n?"focus":selected(r,c),
        proof:note(t("看整个大方阵。绕着大方阵中心转半圈，两个角正好互换。","Use the centre of the whole board. A half-turn exchanges these two corners.")) +
          formula(`<strong>1</strong> + <strong>${n*n}</strong> = ${pairSum}`) +
          note(t("从头数第几个，就和从尾数第几个配对。","Pair the first with the last, the second with the next-to-last, and so on."))
      }),
      k=>swap(inside,k),
      ()=>({
        question:t("换过以后，第一行补够了吗？","Has the first row gained enough?"),
        cells:inside.cells,marks:blocks,shade:(r,c)=>r===0?(onX(r,c)?"focus":"known"):"",
        proof:line(original[0])+line(inside.cells[0])+
          note(t("每块里换了两个，留下两个。换走的两个和留下的两个，原来的和相等。","In every block, two tiles moved and two stayed. The two pairs had equal sums before the swap."),"small")
      }),
      ()=>({
        question:t("回到起点，还有哪种换法？","Back at the start, what else could we swap?"),
        cells:original,marks,shade:(r,c)=>onX(r,c)?"":"known",
        proof:note(t("从原来的顺排重新试一次。保留 X 上的数，只选其余的格子。","Start again in counting order. Leave the X alone and choose all the other squares."))+
          formula(`<b>2</b> + <b>${n*n-1}</b> = ${pairSum}`)
      }),
      k=>swap(outside,k),
      ()=>({
        question:t("这次的第一行也够吗？","How does the new top row add up?"),
        cells:outside.cells,marks:blocks,shade:(r,c)=>r===0?(onX(r,c)?"known":"focus"):"",
        proof:line(outside.cells[0])+note(t("同样是两格换、两格留。想一想，把整盘转半圈会怎样？","Again two move and two stay in each block. Predict what a half-turn would do."))
      }),
      k=>{
        const back=k%2===0;
        return {
          question:t("转半圈，两种排法能重合吗？","Does a half-turn match the other layout?"),
          cells:back?inside.cells:outside.cells,turn:true,marks:blocks,shade:(r,c,v)=>v===1?"focus":v===n*n?"known":"",
          proof:formula(back?t("现在是换 X 内的排法","Now swapped on X"):t("现在是换 X 外的排法","Now swapped off X"))+
            note(t("半圈会把每对搭档都交换一次，原来换过的复原，没换的正好换上。","A half-turn trades every pair. It undoes the swaps we made and completes the ones we skipped.")),
          action:t("再转半圈","Turn again")
        };
      },
      ()=>({
        question:t("每列和对角线为什么也对？","Why do columns and diagonals work too?"),
        cells:inside.cells,marks,shade:(r,c)=>c===0?"focus":r===c||r+c===n-1?"known":"",
        proof:note(t("一列里每连续一块的 4 个数，最外两个与中间两个原来一样多。换掉其中一对，就凑出两份搭档和。","In each column block, the two ends originally total as much as the inner two. Swapping either pair gives two partner sums."))+
          formula(`${n/2} × ${pairSum} = <b>${magicSum}</b>`) +
          note(t("两条大斜线都在 X 上，搭档仍在原来的斜线上。","Each long diagonal lies on the X marks. Its partners stay on that diagonal."),"small")
      }),
      k=>({
        ...verify(other?outside:inside,k),
        label:other?t("验算 · 换 X 外","Check · Off X"):t("验算 · 换 X 内","Check · On X"),
        extra:other?t("看 X 内换法","Show on X"):t("看 X 外换法","Show off X"),
        onExtra:()=>{ other=!other; }
      })
    ];
  }
  mount({orders:[4,8,12,16],title:()=>t("4 的倍数阶幻方 · X 内外交换法","Magic squares · Swaps on and off the X"),build});
})();
