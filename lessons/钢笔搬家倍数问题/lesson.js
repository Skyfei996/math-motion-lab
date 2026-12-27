(function () {
  const {start, tr, teal, gold, check, layer, rect, label, brace} = TransferClass;
  const pen = (cap, body) => `
    <path d="M-5 75L0 90L5 75Z" fill="#e1ae55" stroke="#674a29" stroke-width="1.5"/>
    <path d="M0 81V88" stroke="#644821" stroke-width="1.5"/>
    ${rect(-5, 11, 10, 68, body, 4, "#274359", 1.4)}
    ${rect(-6, 0, 12, 38, cap, 4, "#274359", 1.4)}
    <path d="M-3 6V30M-2 42V73" stroke="white" opacity=".58" stroke-width="2"/>
    <path d="M-5 32H5M-5 36H5M-4 74H4" stroke="#ffdf91" stroke-width="2"/>
    <path d="M0 5H3V22" fill="none" stroke="#ffe8b7" stroke-width="2" stroke-linecap="round"/>`;

  function tray() {
    return rect(0, 7, 1000, 120, "#91623e", 25) +
      rect(0, 0, 1000, 120, "#c98f5b", 25, "#865434") +
      rect(8, 8, 984, 105, "#fff3cf", 18, "#965e37") +
      `<path d="M28 12H972" stroke="#e9c396" stroke-width="4" stroke-linecap="round"/>`;
  }

  function build(m) {
    const {ningPens: a, qingPens: b, total, multiple: n, totalParts: parts, onePart: keep, transfer, finalNing} = m;
    const ning = tr("小宁", "Ning");
    const qing = tr("小青", "Qing");
    const packed = total > 52n;
    const steps = [
      [tr(`小宁有 ${a} 支钢笔，小青有 ${b} 支。小青送给小宁几支后，小宁的钢笔数正好是小青的 ${n} 倍。小青送了多少支？`,
        `Ning has ${a} pens and Qing has ${b}. Qing gives Ning some pens. Now Ning has ${n} times as many as Qing. How many did Qing give away?`),
        tr("说说已知的条件和要找的数。", "What do we know and what are we looking for?")],
      [tr("换了主人，两人的钢笔总数会变吗？", "Will moving the pens change the total?"),
        `${teal(a)} + ${gold(b)} = ${total}` + tr("（支）", " pens"),
        tr("一支也没拿走，只是换了位置。", "Every pen stays on the desk.")],
      [tr(`小青留 1 份，小宁有 ${n} 份，总共该分几份？`, `Qing keeps 1 part. Ning has ${n} parts. How many parts altogether?`),
        tr("先指一指小青的那一份应该放在哪里。", "Point to the place for Qing’s part.")],
      [tr("数一数，两个名字下面共有几份？", "How many equal parts are under the two names?"),
        `${teal(n)} + ${gold(1)} = ${parts}` + tr("（份）", " parts")],
      [tr("每份是多少支？", "How many pens are in one part?"),
        `${total} ÷ ${parts} = ${gold(keep)}` + tr("（支）", " pens"),
        tr("小青最后留下的，正好就是这一份。", "This is the part Qing keeps.")],
      [tr("回到原来的笔盒，小青要把哪部分送出去？", "Back in Qing’s original tray, which pens should move?"),
        tr(`原有 ${b} 支，留下 ${gold(keep)} 支。`, `Qing starts with ${b} and keeps ${gold(keep)}.`),
        tr("先指给大家看，再说减法算式。", "Point first, then say the subtraction.")],
      [tr("移好后，怎样用留下的笔检验倍数？", "How can the pens left in Qing’s tray check the target?"),
        `${teal(a)} + (${b} − ${gold(keep)}) = ${finalNing}` + tr("（支）", " pens"),
        tr("让小青的这一份和上面的每份比一比。", "Match Qing’s part to each part in Ning’s tray.")],
      [tr("总数和倍数都对吗？", "Do both the total and the multiple check out?"),
        check(`${finalNing} + ${gold(keep)} = ${total}　　 ${finalNing} ÷ ${gold(keep)} = ${n}`),
        tr(`小青送给小宁 ${b} − ${keep} = ${gold(transfer)} 支钢笔。`, `Qing gives Ning ${b} − ${keep} = ${gold(transfer)} ${transfer === 1n ? "pen" : "pens"}.`)]
    ];
    function draw(s) {
      const pooled = s >= 1 && s <= 4;
      const moved = s >= 6;
      const width = packed ? 736 : 940 * Number(n) / Number(parts);
      const pitch = 940 / Number(total);
      const x = 200;
      const top = 36;
      const bottom = 205;
      const middle = 120;
      const y = pooled ? middle : top;
      layer("tray1", tray(), x - 30, y);
      layer("tray2", tray(), x - 30, bottom, !pooled);
      layer("tags", label(88, 78, ning, 26, "teal") + label(88, 246, qing, 26, "gold") +
        label(88, 119, moved ? finalNing : a) + label(88, 288, moved ? keep : b), 0, 0, !pooled);
      layer("sum", label(87, 161, tr("合计", "Total")) + label(87, 195, total, 28), 0, 0, pooled);

      if (!packed) {
        for (let i = 0; i < Number(total); i++) {
          const first = i < Number(a);
          const stays = i >= Number(finalNing);
          const row = pooled ? middle : first || (moved && !stays) ? top : bottom;
          const slot = pooled || first || (moved && !stays) ? i :
            moved ? i - Number(finalNing) : i - Number(a);
          layer(`pen${i}`, first ? pen("#0a706f", "#3ba8a2") : pen("#d7832d", "#f7ba56"),
            x + pitch * (slot + .5), row + 14);
        }
      } else {
        const bundle = (w, text, base) => rect(0, 0, w, 80, base ? "#c1e7e2" : "#ffe1a4", 14, base ? "#32766d" : "#aa6b2d") +
          `<g transform="translate(30 7) scale(.74)">${pen(base ? "#0a706f" : "#d7832d", "#e7b958")}</g>` +
          label(w / 2 + 12, 40, text, 24, base ? "teal" : "gold");
        const grouped = s >= 2 && pooled;
        layer("bundle-a", bundle(grouped ? width : pooled ? 940 : 368, grouped ? tr(`${n} 份`, `${n} parts`) : pooled ? total : moved ? finalNing : a, true), x, y + 20);
        layer("bundle-one", bundle(190, s === 4 ? keep : "?", false), x + width + 14, y + 20, grouped);
        layer("bundle-b", bundle(368, s === 5 || moved ? keep : b, false), x + (s === 5 ? 420 : 0), bottom + 20, !pooled);
        layer("bundle-move", bundle(368, tr("送出 ？", "Give ?"), false), x, bottom + 20, s === 5);
      }
      const split = x + width;
      const end = x + 940;
      const center = Math.min(1105, Math.max(split + 25, (split + end) / 2));
      layer("parts", brace(x, split, 116, "teal", true) + label((x + split) / 2, 78, tr(`小宁 ${n} 份`, `Ning · ${n} parts`), 24, "teal") +
        brace(split + 2, end, 116, "gold", true) + label(center, 78, s === 2 ? "?" : tr("小青 1 份", "Qing · 1"), 21, "gold"), 0, 0, s >= 2 && pooled);
      let lines = "";
      if (!packed) {
        for (let k = 1; k < Number(parts); k++) {
          if (moved && k === Number(n)) break;
          lines += `<path d="M${x + k * 940 / Number(parts)} 0v100" stroke="#193545" stroke-width="2" stroke-dasharray="6 4"/>`;
        }
        if (keep > 1n) {
          for (let i = 0; i < Number(moved ? n : parts); i++) {
            const length = 940 / Number(parts);
            lines += rect(x + i * length + 4, 97, length - 8, 5, i === Number(n) ? "var(--gold)" : "var(--teal)", 2);
          }
        }
      }
      layer("divisions", lines, 0, y + 10, !packed && (s >= 3 && pooled || moved));
      layer("one", brace(split, end, 250, "gold") + label(center, 289, tr(`${keep} 支`, `${keep} kept`), 24, "gold"), 0, 0, s === 4);
      const start = packed ? x + 420 : x + Number(transfer) * pitch;
      const finish = packed ? x + 788 : x + Number(b) * pitch;
      layer("mark", brace(x, start, 204, "teal", true) + label(Math.max(200, (x + start) / 2), 176, tr("送出 ？", "Give ?"), 20, "teal") +
        brace(start + 2, finish, 204, "gold", true) + label(Math.max(344, (start + finish) / 2), 176, tr(`留下 ${keep}`, `Keep ${keep}`), 20, "gold"), 0, 0, s === 5);
      layer("checked", label(930, 256, tr(`${n} 份对 1 份`, `${n} parts to 1 part`), 25, "teal"), 0, 0, s === 7);
      layer("packed", label(650, 345, tr("整包示意，数量看标签", "Grouped pens · read the labels"), 19), 0, 0, packed);
    }
    return {title: tr("钢笔搬家倍数问题", "Pens on the Move"), topic: tr("和倍问题", "Totals and multiples"), steps, draw};
  }

  start({
    model: MathLabModels.quantity.penTransferState,
    fields: [["ningPens", "30", "小宁原有（支）", "Ning’s pens"], ["qingPens", "15", "小青原有（支）", "Qing’s pens"], ["multiple", "8", "送出后的倍数", "Target multiple"]],
    errors: {
      "non-whole-part": ["总数要能按“倍数加 1”平均分，请调整支数。", "Change the pen counts so the total divides by the multiple plus 1."],
      "no-transfer": ["现在已经符合倍数，请调整支数，让小青有笔可送。", "The target is already met. Change the counts so Qing has extra pens."],
      "wrong-direction": ["这时要由小宁送出，请增加小青原有的支数或提高倍数。", "Ning would have to give pens away. Increase Qing’s count or the multiple."]
    },
    build
  });
})();
