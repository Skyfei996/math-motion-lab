(function () {
  const {start, tr, teal, gold, check, layer, rect, label, brace} = TransferClass;
  function card(name, value, w, h, color, size = 38) {
    const ink = `var(--${color})`;
    const fill = {teal: "#d8f6ea", gold: "#ffedc7", ink: "#fffdf2"}[color];
    return rect(0, 5, w, h, "#856947", 10) +
      rect(0, 0, w, h, fill, 10, ink, 2.5) +
      rect(8, 8, w - 16, h - 16, "none", 7, ink, 1) +
      label(w / 2, h * .31, name, 21, color) +
      label(w / 2, h * .65, value, size, color) +
      `<circle cx="${w / 2}" cy="11" r="6" fill="${ink}" stroke="#fff9ee" stroke-width="2"/>`;
  }

  function build(m) {
    const {quotient: q, remainder: r, totalSum: total, knownNumbersTotal: known, equalParts: count, equalPartsTotal: sum, divisor, dividend} = m;
    const dividendName = tr("被除数", "Dividend");
    const divisorName = tr("除数", "Divisor");
    const qName = tr("商", "Quotient");
    const rName = tr("余数", "Remainder");
    const packed = count > 20n || divisor > 999n;
    const steps = [
      [tr(`一道除法题的商是 ${q}，余数是 ${r}。被除数、除数、商和余数的和是 ${total}。被除数和除数各是多少？`,
        `The quotient is ${q} and the remainder is ${r}. The dividend, divisor, quotient and remainder add up to ${total}. Find the dividend and the divisor.`),
        tr("说说已知的条件和要找的两张卡。", "Which facts do we know and which two cards are missing?")],
      [tr("被除数里有几组和除数一样大的数？", "How many groups the size of the divisor fit inside the dividend?"),
        tr(`被除数 = ${teal("除数")} × ${q} + ${gold(r)}`, `Dividend = ${teal("divisor")} × ${q} + ${gold(r)}`),
        r === 0n ? tr("正好分完，剩下 0。", "The groups fit exactly, leaving 0.") :
          tr(`分成 ${q} 个整组后，还剩 ${gold(r)}。`, `After ${q} full groups, ${gold(r)} is left.`)],
      [tr("把被除数换成等值的小卡，四张卡的和变了吗？", "Does the sum change if we unpack the dividend into equal-value pieces?"),
        tr(`小卡合起来仍是原来的被除数，整桌共 ${total}。`, `The pieces still make the dividend. The whole table still adds up to ${total}.`)],
      [tr("余数在桌上出现了几次？", "How many times can you spot the remainder?"),
        tr(`被除数里有 ${gold(r)}，原题里还单列了 ${gold(r)}。`, `There is ${gold(r)} inside the dividend and ${gold(r)} on the original remainder card.`),
        r === 0n ? tr("两个 0 的位置不同，都不改变总和。", "The two zeros have different jobs. Neither changes the total.") :
          tr("请指着两张金色卡说出各自的来处。", "Point to each gold card and explain where it came from.")],
      [tr("把原来那张除数卡也移过来，现在共有几张除数卡？", "Bring over the original divisor card. How many divisor cards are there now?"),
        `${teal(q)} + ${teal(1)} = ${teal(count)}` + tr("（张）", " cards")],
      [tr("要只留下除数卡，得先拿走哪些数？", "Which numbers must we remove to leave only divisor cards?"),
        `${gold(r)} + ${q} + ${gold(r)} = ${known}`,
        tr("商也在原来的四数和里。", "The quotient itself was also in the original sum.")],
      [tr("拿走已知数，所有除数卡合起来是多少？", "What total is left on the divisor cards?"),
        `${total} − ${known} = ${teal(sum)}`,
        tr(`左边有 ${teal(count)} 张等值卡。`, `The ${teal(count)} cards on the left all have the same value.`)],
      [tr("每张除数卡是多少？", "What is one divisor card worth?"),
        `${teal(sum)} ÷ ${teal(count)} = ${teal(divisor)}`,
        tr(`余数 ${gold(r)} 小于除数 ${teal(divisor)}。`, `The remainder ${gold(r)} is less than the divisor ${teal(divisor)}.`)],
      [tr("拼回被除数，要取几张除数卡？", "How many divisor cards go back into the dividend?"),
        tr(`用 ${q} 张，再加回里面的 ${gold(r)}。`, `Use ${q} and put back the ${gold(r)} from inside.`),
        tr(`请先算出 ${teal(divisor)} × ${q} + ${gold(r)}。`, `Work out ${teal(divisor)} × ${q} + ${gold(r)}.`)],
      [tr("原来的除法和四数和都对吗？", "Do the division and the four-card sum both check out?"),
        check(`${dividend} ÷ ${teal(divisor)} = ${q} ${tr("余", "R")} ${gold(r)}　　 ${dividend} + ${divisor} + ${q} + ${r} = ${total}`),
        tr(`被除数是 ${dividend}，除数是 ${teal(divisor)}。`, `The dividend is ${dividend}. The divisor is ${teal(divisor)}.`)]
    ];
    function draw(s) {
      const open = s === 0 || s === 1 || s === 9;
      const join = s >= 4 && s <= 7;
      const solving = s >= 7;
      const chip = rect(0, 3, 54, 72, "#4c6a68", 6) + rect(0, 0, 54, 72, "#d4f5ea", 6, "var(--teal)") +
        label(27, 21, tr("除", "Div"), 18, "teal") + label(27, 47, solving ? divisor : "?", 23, "teal");
      const deck = packed ? card(tr("除数卡", "Divisor cards"), `${solving ? divisor : "?"} × ${q}`, 366, 145, "teal", 31) : chip;
      const slot = i => [46 + (i % 10) * 63, 85 + Math.floor(i / 10) * 86];
      const last = packed ? [451, 94] : slot(Number(q));
      layer("sum", brace(46, 1146, 48, "ink", true) + rect(441, 14, 312, 44, "#faf3d8", 5) +
        label(597, 35, tr(`四数和 ${total}`, `Total · ${total}`), 25), 0, 0, s < 6 || s >= 8);
      layer("dividend", card(dividendName, s === 9 ? dividend : "?", 212, 169, "ink"), 48, 96, open);
      for (let i = 0; i < (packed ? 1 : Number(q)); i++) {
        const [x, y] = slot(i);
        layer(`chip${i}`, deck, open ? 109 : x, open ? 139 : y, !open);
      }
      const divisorArt = join && !packed ? chip : card(divisorName, solving ? divisor : "?", open ? 212 : 208, open ? 169 : 105, "teal", open ? 38 : 28);
      layer("divisor", divisorArt, join ? last[0] : open ? 344 : 706, join ? last[1] : open ? 96 : 76);
      const knownY = s >= 6 && join ? 224 : 195;
      layer("q", card(qName, q, open ? 212 : 208, open ? 169 : 105, "ink", open ? 38 : 28), open ? 640 : 706, open ? 96 : knownY);
      layer("r", card(rName, r, open ? 212 : 208, open ? 169 : 105, s === 2 ? "ink" : "gold", open ? 38 : 28), open ? 936 : 939, open ? 96 : knownY);
      layer("inside", card(tr("拆出的余数", "Left over"), r, 208, 105, s === 2 ? "ink" : "gold", 28), open ? 48 : 939, open ? 118 : s >= 6 && join ? 100 : 76, !open);
      layer("outline", rect(34, 79, 240, 208, "none", 14, "var(--gold)", 4) + label(154, 312, tr("拆开这张", "Unpack this card"), 21, "gold"), 0, 0, s === 1);
      layer("groups", brace(45, 668, 261) + label(356, 298, join ? tr(`共 ${count} 张除数卡`, `${count} divisor cards`) : tr(`被除数里的 ${q} 张除数卡`, `${q} divisor ${q === 1n ? "card" : "cards"} from the dividend`), 23, "teal"), 0, 0, !open);
      layer("pair", rect(928, 67, 230, 251, "none", 13, "var(--gold)", 4), 0, 0, s === 3);
      layer("known", label(806, 129, tr(`合计 ${known}`, `Total · ${known}`), 24), 0, 0, s === 5);
      layer("rest", label(356, 38, tr(`还剩 ${sum}`, `Remaining · ${sum}`), 26, "teal"), 0, 0, s === 6 || s === 7);
      layer("return", label(810, 57, tr("留下原卡", "Original"), 20, "teal"), 0, 0, s === 8);
      layer("aside", `<path d="M682 53V341" stroke="#8d4006" stroke-dasharray="6 6" stroke-width="3"/>` +
        label(917, 45, tr(`已拿走 ${known}`, `Set aside · ${known}`), 23, "gold"), 0, 0, s === 6 || s === 7);
      layer("verified", label(598, 309, tr("✓ 两项都符合", "✓ Both checks pass"), 25, "success"), 0, 0, s === 9);
      layer("plus", [302, 598, 894].map(x => label(x, 184, "+", 34)).join(""), 0, 0, open);
    }
    return {title: tr("数字换卡破案", "The Number Card Mystery"), topic: tr("有余数的除法", "Division with remainders"), steps, draw};
  }

  start({
    model: MathLabModels.quantity.quotientRemainderSumState,
    fields: [["quotient", "17", "商", "Quotient"], ["remainder", "6", "余数", "Remainder"], ["totalSum", "479", "四数和", "Sum of all four"]],
    errors: {
      "invalid-quotient": ["请把商改为正整数。", "Use a positive whole number for the quotient."],
      "invalid-remainder": ["余数可以是 0 或正整数。", "The remainder must be zero or a positive whole number."],
      "invalid-total-sum": ["请把四数和改为正整数。", "Use a positive whole number for the total."],
      "total-too-small": ["和太小，请增大四数和，给除数卡留出位置。", "Increase the total to leave room for the divisor cards."],
      "non-whole-divisor": ["扣去商和两处余数后要能平均分成“商加 1”份，请调整四数和。", "Adjust the total so it splits evenly into the quotient plus 1 parts after removing the quotient and both remainders."],
      "remainder-not-less": ["余数必须小于除数，请减小余数或增大四数和。", "The remainder must be less than the divisor. Lower it or increase the total."]
    },
    build
  });
})();
