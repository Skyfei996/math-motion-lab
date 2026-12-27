(() => {
  "use strict";
  const {mount,t,formula,note,text} = NumberWorkshop;
  const teal = "#005941", amber = "#823500", cream = "#fff8dc";
  const wheel = (x,y,w,h,body,tone="")=>`
    <g transform="translate(${x} ${y})">
      <rect x="${-w/2}" y="${-h/2+3}" width="${w}" height="${h}" rx="7" fill="#213f39"/>
      <rect class="piece ${tone}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="7"/>
      ${body}
    </g>`;
  const star = (x,y)=>`<g transform="translate(${x} ${y})">
    <path d="M0 -34L10 -12L34 -10L16 7L21 30L0 19L-21 30L-16 7L-34 -10L-10 -12Z" fill="#ffd271" stroke="#984c12" stroke-width="2.5"/>
    ${text(0,12,32,"?",amber)}</g>`;
  const stars = a=>text(230,213,60,`${a} ×`,cream) + star(380,190);
  function trials(values,base) {
    return values.map((value,i)=>{
      const result = value*base;
      const success = result%10===0;
      const x = i<5?167:393, y = 93+i%5*60;
      return wheel(x,y,214,50,
        text(-13,8,base>=100?18:22,`${base} × ${value} = ${result}`) +
        text(86,8,24,success?"✓":"·",success?teal:amber),success?"known":"");
    }).join("");
  }
  function draw({display,locked=0,target},animate) {
    const wells = document.querySelector("#wells");
    const tiles = document.querySelector("#tiles");
    const marks = document.querySelector("#marks");
    if (!wells.childElementCount) {
      wells.innerHTML=`<rect x="45" y="42" width="470" height="470" rx="8" fill="#204b47"/>
        <path d="M61 378H499" stroke="#8eb8a1" stroke-width="2"/>
        <path d="M71 408h25v20H71Z M76 408v-7a8 8 0 0 1 16 0v7" stroke="#ffcc72" fill="none" stroke-width="3"/>`;
    }
    const change = tiles.dataset.view!==display;
    if(change) {
      tiles.dataset.view=display;
      tiles.innerHTML=display;
      if(animate) tiles.animate([{transform:"translateY(-8px)",opacity:.4},{}],250);
    }
    const count=Math.min(10,target);
    const label=t("已锁定的末尾 0","Trailing zeros kept");
    const status = text(224,422,21,label,cream)+text(429,423,25,`${locked} / ${target}`,"#ffdf95");
    const slots = Array.from({length:count},(_,i)=>{
      const omitted = target>10 && i===8;
      const full = !omitted && (i===9 ? locked===target : i<locked);
      return wheel(280+(i-(count-1)/2)*43,469,36,49,text(0,10,29,omitted?"…":full?"0":"·"),full?"done":"");
    }).join("");
    const next = status+slots;
    const changedCount=Number(marks.dataset.count)!==locked;
    if(marks.dataset.view!==next) {
      const was = Number(marks.dataset.count);
      marks.innerHTML = next;
      marks.dataset.view = next;
      marks.dataset.count = locked;
      if(animate && was!==locked) {
        const index=target>10 && locked>8 && locked<target ? 8 : Math.max(0,Math.min(count,locked)-1);
        const node=marks.querySelectorAll("g")[index];
        node.animate([{transform:"translateY(-10px)"},{}],{duration:240,composite:"add"});
      }
    }
    document.querySelector("#board").setAttribute("aria-label",tiles.textContent.trim()+` · ${label} ${locked}/${target}`);
    return change || changedCount;
  }
  function compact(big) {
    const s=String(big);
    if(s.length<=14) return s;
    const prefix=s.replace(/0+$/,""), count=s.length-prefix.length;
    return t(`${prefix} 后接 ${count} 个 0`,`${prefix} followed by ${count} zeros`);
  }
  function build(a,target) {
    const p=MathLabModels.quantity.trailingZerosState(a,target);
    const rounds = p.rounds;
    const repeated=rounds.slice(12);
    const summary=()=>{
      if(rounds.length<=8) return rounds.map(r=>r.roundMultiplier).join(" × ");
      const counts=new Map();
      for(const r of rounds) counts.set(r.roundMultiplier,(counts.get(r.roundMultiplier)||0)+1);
      return [...counts].map(([m,k])=>t(`乘 ${m} 共 ${k} 次`,`× ${m}, ${k} time${k===1?"":"s"}`)).join(" · ");
    };
    function round(r,k) {
      const before=Number(r.before), factor=Number(r.roundMultiplier);
      const rule = {
        1:t("已经有 0，任何正整数都行。","There is already a zero. Any positive whole number works."),
        2:t("可选的个位是 2、4、6、8、0，乘数必须是 2 的倍数。","The multiplier ends in 2, 4, 6, 8 or 0. It must be a multiple of 2."),
        5:t("可选的个位只有 5、0，乘数必须是 5 的倍数。","Only 5 and 0 work as final digits. The multiplier must be a multiple of 5."),
        10:t("只有个位是 0 才行，乘数必须是 10 的倍数。","Only a final digit of 0 works. The multiplier must be a multiple of 10.")
      };
      return {
        label:t(`第 ${r.number} 个 0`,`Zero ${r.number}`),
        display:trials([1,2,3,4,5,6,7,8,9,10],before),
        locked:r.number-1+k,
        question:t(`${before} 至少乘几才能留住一个 0？`,`What is the smallest multiplier that gives ${before} a final zero?`),
        proof:k?note(rule[factor])+formula(`${before} × <b>${factor}</b> = ${r.afterLock}<strong>0</strong>`) +
          note(r.number===target?t("目标个数已经够了。","That is enough zeros."):t(`保留这个 0，下一轮看 ${r.afterLock}。`,`Keep this zero. Next, look at ${r.afterLock}.`)):
          note(t("从 1 试到 10，刚好把乘数的个位都试遍了。找出所有打勾的乘数。","Trying 1 through 10 covers every possible ones digit. Find all the multipliers with a check mark."))+
          note(t("想一想，更大的乘数能跳出这个规律吗？","Could a larger multiplier escape the pattern?"),"small"),
        action:t("锁定一个 0","Keep one zero"),limit:1,lock:true
      };
    }
    const stops=[
      ()=>({
        display:stars(a)+text(280,311,23,t("星号代表正整数","The star is a positive whole number"),cream),
        question:t("星号最小可以填几？","What is the smallest value of the star?"),
        proof:note(t(`用 <b>${a}</b> 乘一个正整数，积的末尾至少要有 <strong>${target}</strong> 个 0。找出满足条件的最小正整数。`,`Multiply <b>${a}</b> by a positive whole number. The product must end in at least <strong>${target}</strong> zero${target===1?"":"s"}. Find the smallest possible multiplier.`))+
          note(t("请用自己的话说说，已知什么，要找什么？","In your own words, what do we know and what must we find?"),"check")
      }),
      ()=>({
        display:trials([1,2,3,4,5,6,7,8,9,10],5),
        question:t("5 乘哪些数，积的个位是 0？","When does multiplying by 5 give a final zero?"),
        proof:note(t("顺着两列读，先从 1 读到 5，再从 6 读到 10。比较有勾和没有勾的算式。","Read down the first column and then the second. Compare the checked and unchecked products."))+
          formula("5，<b>0</b>，5，<b>0</b>，…")
      }),
      ()=>({
        display:trials([12,22,32,10,20,11,21,31,30,40],5),
        question:t("换成两位数，这个规律还管用吗？","Does the pattern work with two-digit numbers?"),
        proof:note(t("12、22、32 都以 2 结尾，11、21、31 都以 1 结尾。再找找以 0 结尾的数。","Compare 12, 22 and 32 with 11, 21 and 31. Then look for the multiples of ten."))+
          note(t("乘 5 时，另一个数是偶数，积就以 0 结尾。","With 5, every even multiplier gives a final zero."),"check")
      }),
      ()=>({
        display:text(280,114,42,"5 × 32",cream)+
          '<path class="fork" d="M280 136L171 196M280 136L390 196"/>'+
          wheel(168,222,184,58,text(0,10,29,"5 × 30"))+wheel(392,222,184,58,text(0,10,29,"5 × 2"),"focus")+
          text(168,320,36,"150",cream)+text(392,320,36,"10","#ffda80"),
        question:t("为什么判断个位只看个位？","Why do just the ones digits matter?"),
        proof:formula("150 + <strong>10</strong> = 160")+note(t("整十数乘整数，积的个位总是 0。只要有一个数取整十的部分，这部分就不改变积的个位。","Tens times any whole number still end in zero. The tens in either factor cannot change the final digit."))+
        note(t("所以乘数每增加 10，积的个位就重复一次。","So the final digits repeat every ten multipliers."),"small")
      }),
      ...rounds.slice(0,12).map(r=>k=>round(r,k))
    ];
    if(repeated.length) stops.push(()=>({
      locked:target,display:text(280,168,39,"× 10",cream)+text(280,254,32,t(`再做 ${repeated.length} 次`,`Repeat ${repeated.length} more`),"#ffda80"),
      question:t("接下来的轮次怎样合起来？","Can we group the remaining rounds?"),
      proof:formula(`${repeated[0].before} × 10 = ${repeated[0].before}0`)+
        note(t(`每次留下 0，前面又是 ${repeated[0].before}，所以剩下 ${repeated.length} 轮每轮都乘 10。`,`After each zero is set aside, ${repeated[0].before} remains. Each of the remaining ${repeated.length} rounds needs a 10.`))
    }));
    stops.push(
      ()=>({
        locked:target,display:stars(a)+text(280,312,24,t("把每轮的乘数连乘","Multiply the choices together"),cream),
        question:t("怎样把每轮的选择合起来？","How do we combine the choices?"),
        proof:formula(`${summary()} = ?`)+note(t("每轮能用的乘数都是最小选择的倍数。取出这一份，剩下的整数还得让下一轮成功。","Every working multiplier is a multiple of the smallest choice. Take out that factor. The whole number left must still pass the next round."))+
          note(t("把每一份都乘上，先在心里算。","Multiply all those required factors in your head."),"small")
      }),
      ()=>({
        locked:target,
        display:text(280,145,29,t("最小正整数","Smallest multiplier"),cream)+
          wheel(280,236,423,94,text(0,12,String(p.minimumMultiplier).length>10?23:38,compact(p.minimumMultiplier),teal),"done"),
        question:t("乘回去，达到了原来的要求吗？","Does it work in the original problem?"),
        proof:formula(`${a} × <b>${compact(p.minimumMultiplier)}</b> = <strong>${compact(p.product)}</strong>`,"result")+
        note(t(`✓ 积的末尾有 ${p.actualTrailingZeros} 个 0，达到题目要求。每轮必需的乘数都用上了，无需再乘别的数。`,`✓ The product has ${p.actualTrailingZeros} trailing zero${p.actualTrailingZeros===1?"":"s"}, meeting the target of ${target}. We used every required factor and nothing extra.`),"check"),
        extra:t("修改题目","Edit problem")
      })
    );
    return stops.map(stop=>k=>({...stop(k),target}));
  }
  mount({title:()=>t("乘积末尾的 0","Trailing zeros in a product"),defaults:[45,2],build,draw,
    fields:()=>[t("被乘数（1～1000）","Number to multiply (1–1000)"),t("目标 0 的个数（1～1000）","Target zeros (1–1000)")]});
})();
