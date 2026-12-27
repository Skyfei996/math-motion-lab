(function () {
  const {start, tr, teal, gold, check, layer, rect, label, brace} = TransferClass;
  function pouch(fill, edge) {
    return `<path d="M3 0H43L41 6Q47 15 43 27L45 31H1L3 27Q-1 16 5 6Z" fill="${fill}" stroke="${edge}" stroke-linejoin="round" stroke-width="1.6"/>
      <path d="M5 5H41M4 27H42" stroke="${edge}" stroke-width="1.5"/>
      <path d="M4 22Q14 13 24 20T43 17V26H4Z" fill="${edge}" opacity=".36"/>
      <path d="M8 9L6 15M33 8H38" stroke="#fff9cd" stroke-width="2" stroke-linecap="round"/>
      <circle cx="23" cy="16" r="8" fill="#ffffec"/>
      <path d="M23 9Q13 21 23 22Q33 21 23 9" fill="${edge}"/>`;
  }
  const ordinary = pouch("#a7e4dc", "#14696a");
  const extra = pouch("#ffda8b", "#9d541b");
  const moving = pouch("#ffaf77", "#984021");

  function build(m) {
    const {totalBags: total, movedToSecond: sent, firstStillMore: difference, firstAfter: a, secondAfter: b,
      remainingAfterExcess: equal, firstOriginal: beforeA, secondOriginal: beforeB} = m;
    const packed = beforeA > 56n || difference > 18n;
    const steps = [
      [tr(`甲、乙两箱共有 ${total} 袋洗衣粉。从甲箱拿出 ${sent} 袋放入乙箱后，甲箱仍比乙箱多 ${difference} 袋。两箱原来各有多少袋？`,
        `Two crates hold ${total} bags of detergent in all. After ${sent} move from A to B, A still has ${difference} more than B. How many bags did each crate have at first?`),
        tr("说说已知的条件和要找的数。", "What do we know and what must we find?")],
      [tr("搬到另一箱以后，两箱合起来会少吗？", "Will moving bags between crates reduce the total?"),
        tr(`两箱一直共有 ${teal(total)} 袋。`, `The two crates always hold ${teal(total)} bags in all.`),
        tr("指出要换箱的那一批。", "Point to the batch that will move.")],
      [tr("现在比较两箱，谁还多一些？", "Which crate still has more after the move?"),
        tr(`甲箱少了 ${gold(sent)} 袋，乙箱多了 ${gold(sent)} 袋。`, `A loses ${gold(sent)}. B gains ${gold(sent)}.`)],
      [tr("现在能直接把总数平分吗？", "Can we split the total equally yet?"),
        tr(`甲箱还多 ${gold(difference)} 袋。`, `A still has ${gold(difference)} more.`),
        tr("先指出哪一批妨碍了平分。", "Point to the bags that prevent an equal split.")],
      [tr("暂时把多出的部分放在箱外，箱里还剩多少袋？", "With the extra bags set aside, how many are still in the crates?"),
        `${teal(total)} − ${gold(difference)} = ${equal}` + tr("（袋）", " bags"),
        tr("中间这批先不分，等会儿还要放回甲箱。", "Leave this batch in the middle. It will go back to A.")],
      [tr("两边一样多了，每箱现在有多少袋？", "Now the crates match. How many bags are in each?"),
        `${equal} ÷ 2 = ${teal(b)}` + tr("（袋）", " bags"),
        tr("乙箱没有拿走多余的袋子，这就是搬完后乙箱的袋数。", "We set nothing aside from B. This is B’s count after the move.")],
      [tr("把多出的袋子放回去，搬完后甲箱有多少袋？", "Put back the extra bags. How many did A have after the move?"),
        `${teal(b)} + ${gold(difference)} = ${a}` + tr("（袋）", " bags")],
      [tr("要找原来的袋数，刚才搬过的那批该往哪边送？", "To find the starting counts, which way must we send the batch back?"),
        tr(`搬完后甲箱 ${a} 袋，乙箱 ${b} 袋。`, `After the move, A has ${a} and B has ${b}.`),
        tr("注意看橙色的袋子现在在哪一箱。", "Locate the orange batch before you decide.")],
      [tr("送还后，甲加上了多少，乙就要减去多少？", "What amount must B lose when A gets its bags back?"),
        tr(`甲箱 ${a} + ${gold(sent)}，乙箱 ${b} − ${gold(sent)}。`, `A gets ${a} + ${gold(sent)}. B keeps ${b} − ${gold(sent)}.`),
        tr("先分别算出原数，再把它们加起来。", "Find both starting counts, then add them.")],
      [tr("按原题再搬一次，甲还比乙多几袋？", "Move the batch again. How many more bags does A have now?"),
        check(`${a} − ${b} = ${gold(difference)}`),
        tr("再核对原来的总数。", "Now check the starting total.")],
      [tr("回到原来的两箱，总数也对吗？", "Back at the start, does the total check out too?"),
        check(`${beforeA} + ${beforeB} = ${teal(total)}`),
        tr(`原来甲箱有 ${a} + ${sent} = ${beforeA} 袋，乙箱有 ${b} − ${sent} = ${beforeB} 袋。`,
          `At first A held ${a} + ${sent} = ${beforeA} bags and B held ${b} − ${sent} = ${beforeB}.`)]
    ];
    const box = rect(-24, -12, 439, 267, "#b7834e", 12, "#70492b") +
      rect(-14, -4, 419, 248, "#f7e6c6", 8, "#8c5c37") +
      rect(-32, 241, 455, 44, "#dcac72", 5, "#754627") +
      rect(-27, 247, 444, 5, "#fae0ab", 2) +
      [0, 384].map(x => rect(x - 9, 241, 26, 44, "#677884", 2, "#374451") +
        `<circle cx="${x + 4}" cy="263" r="4" fill="#d2d6d4"/>`).join("");
    const left = 87, right = 724, y = 55;
    const place = (i, start) => [start + (i % 8) * 49, y + 206 - Math.floor(i / 8) * 34];
    function draw(s) {
      const after = s >= 2 && s <= 7 || s === 9;
      const aside = s === 4 || s === 5;
      const firstText = s === 10 ? beforeA : s === 5 ? b : s >= 6 && after ? a : "?";
      const secondText = s === 10 ? beforeB : s >= 5 && after ? b : "?";
      layer("crate-a", box, left, y);
      layer("crate-b", box, right, y);
      layer("labels", label(left + 196, y + 264, tr(`甲箱　${firstText} 袋`, `A · ${firstText} bags`)) +
        label(right + 196, y + 264, tr(`乙箱　${secondText} 袋`, `B · ${secondText} bags`)));
      layer("total", brace(left, right + 392, 42, "teal", true) + rect(488, 12, 224, 31, "#e3f2ef", 10) +
        label(600, 26, tr(`共 ${total} 袋`, `${total} in all`), 22, "teal"), 0, 0, s === 1 || s === 10);
      const note = aside ? tr(`暂放 ${difference} 袋`, `Set aside · ${difference}`) : s === 3 || s === 6 || s === 9 ?
        tr(`甲多 ${difference} 袋`, `A has ${difference} more`) : tr(`搬 ${sent} 袋`, `Move ${sent}`);
      layer("note", label(600, aside ? 74 : 135, note, 21, "gold"), 0, 0, s !== 10);
      const backwards = s === 7 || s === 8;
      layer("arrow", `<path d="M-65 0H65L41 -19M65 0L41 19" fill="none" stroke="#a95725" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" transform="scale(${backwards ? -1 : 1} 1)"/>`, 600, 185, [0, 1, 2, 7, 8].includes(s));
      layer("equal", label(600, 324, "=", 42, "teal"), 0, 0, s === 5);
      if (packed) {
        const parcel = (name, count, color) => rect(0, 0, 340, 62, color, 9, "#69533e") +
          `<g transform="translate(14 15)">${ordinary}</g>` + label(196, 31, `${name} ${count}`, 22);
        layer("a", parcel(tr("相同部分", "Base"), s >= 5 ? b : "?", "#b8e4de"), left + 24, 211, s > 0);
        layer("b", parcel(tr("原有", "At first"), s === 10 ? beforeB : "?", "#b8e4de"), right + 24, 211, s > 0);
        layer("excess", parcel(tr("多出", "Extra"), s >= 3 ? difference : "?", "#ffde93"), left + 24, 68, !aside && s > 0);
        layer("group", parcel(tr("搬动", "Moved"), sent, "#ffb98e"), (after ? right : left) + 24, 140, s > 0);
        layer("packed", label(600, 276, tr("按批标数", "Grouped"), 19), 0, 0, s > 0);
        layer("aside", extra, 577, 107, aside);
      } else {
        for (let i = 0; i < Number(b); i++) layer(`a${i}`, ordinary, ...place(i, left));
        for (let i = 0; i < Number(beforeB); i++) layer(`b${i}`, ordinary, ...place(i, right));
        for (let i = 0; i < Number(difference); i++) {
          const slot = aside ? [528 + i % 3 * 49, 99 + Math.floor(i / 3) * 34] : place(i + Number(b), left);
          layer(`extra${i}`, s >= 3 ? extra : ordinary, ...slot);
        }
        for (let i = 0; i < Number(sent); i++) {
          layer(`move${i}`, s === 0 || s === 5 ? ordinary : moving, ...place(i + Number(after ? beforeB : a), after ? right : left));
        }
      }
      const cover = rect(-10, 0, 410, 237, "#e7d0ac", 5, "#896342") +
        `<path d="M-10 42H400M-10 185H400" stroke="#b48b60" stroke-width="4" stroke-dasharray="14 5"/>` +
        `<g transform="translate(143 64) scale(2.2)">${ordinary}</g>` +
        label(195, 164, tr("洗衣粉", "Detergent"), 23);
      layer("lid-a", cover, left, y, s === 0);
      layer("lid-b", cover, right, y, s === 0);
      layer("verify", label(600, 179, "✓", 64, "success"), 0, 0, s === 10);
    }
    return {title: tr("甲乙两箱原来各有多少袋洗衣粉", "Two Crates of Detergent"), topic: tr("和差问题", "Sum and difference"), steps, draw};
  }

  start({
    model: MathLabModels.quantity.boxTransferDifferenceState,
    fields: [["totalBags", "90", "两箱共有（袋）", "Bags in both crates"], ["movedToSecond", "4", "甲移给乙（袋）", "Bags moved from A to B"], ["firstStillMore", "6", "移后甲仍多（袋）", "Extra bags in A after moving"]],
    errors: {
      "difference-too-large": ["相差数必须小于总袋数，请减小相差数。", "Reduce the difference. It must be less than the total."],
      "non-whole-half": ["总数减去相差数后要能平分，请调整这两个数。", "Adjust the total or difference so the rest divides evenly by 2."],
      "transfer-too-large": ["乙箱原来至少要有 1 袋，请减小搬动的袋数。", "Move fewer bags so B starts with at least one."]
    },
    build
  });
})();
