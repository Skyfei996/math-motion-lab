(function () {
  const {start, tr, teal, gold, check, layer, rect, label, brace} = TransferClass;
  function bookRun(width, shade, count) {
    const colors = {
      base: ["#398d84", "#216363", "#247682", "#60b5a4"],
      removed: ["#ce7240", "#ca5430", "#bb6736", "#eb9056"],
      added: ["#db922b", "#e7a54a", "#b56916", "#ce8130"]
    }[shade];
    const books = Math.min(Number(count), Math.max(1, Math.floor(width / 19)));
    const pitch = width / books;
    let art = rect(0, -6, width, 6, colors[0]);
    for (let i = 0; i < books; i++) {
      const height = [68, 77, 73, 82, 72, 81, 79][i % 7];
      const w = Math.min(24, pitch - 1);
      const x = (i + .5) * pitch - w / 2;
      art += `<g transform="translate(${x} ${-height})">
        ${rect(0, 0, w, height, colors[i % 4], 3, "#45463c", 1.2)}
        ${rect(2, 4, 2, height - 8, "#ffffff40")}
        <path d="M2 7H${w - 2}M2 10H${w - 2}M2 ${height - 10}H${w - 2}" stroke="#ffedba" stroke-width="1.5"/>
        ${i % 3 === 0 ? rect(4, 16, w - 8, 24, "#fff3ca", 2) : ""}
      </g>`;
    }
    return art;
  }

  function build(m) {
    const {removedFromFirst: a, addedToSecond: b, multiple: n, gap, differenceParts: d,
      firstAfter: first, secondAfter: second, originalEach: startCount} = m;
    const steps = [
      [tr(`两个书架原来的书一样多。第一架取出 ${a} 本，第二架放入 ${b} 本后，第二架的书是第一架的 ${n} 倍。原来每架有多少本书？`,
        `Two shelves held equal numbers of books. We remove ${a} from the first and add ${b} to the second. The second now has ${n} times as many as the first. How many were on each at the start?`),
        tr("把已知条件和要找的数说给同桌听。", "Tell a partner what you know and what you need to find.")],
      [tr("第一架取走一部分，两架相差多少本？", "What gap appears when we take books from the first shelf?"),
        tr(`第一架比原来少 ${gold(a)} 本。`, `The first shelf has ${gold(a)} fewer books.`),
        tr("虚线留下原来两排书的终点。", "The dashed line marks the original end of both rows.")],
      [tr("第二架再放入一些书，差距变大还是变小？", "Does adding books to the second shelf widen or narrow the gap?"),
        tr(`第一架少 ${gold(a)} 本，第二架多 ${gold(b)} 本。`, `The first loses ${gold(a)}. The second gains ${gold(b)}.`),
        tr("先用手从第一排的末端比到第二排的末端。", "Trace the gap from the end of one row to the end of the other.")],
      [tr("从一个末端到另一个末端，要经过哪两段？", "Which two stretches make up the whole gap?"),
        `${gold(a)} + ${gold(b)} = ${gold(gap)}` + tr("（本）", " books"),
        tr("一边缩短，另一边加长，两段都让差距变大。", "Both changes pull the ends farther apart.")],
      [tr("现在把哪一排的书看作 1 份？", "Which row should count as one part now?"),
        tr(`现在的第一架有 ${teal(1)} 份。`, `What is left on the first shelf is ${teal(1)} part.`)],
      [tr("按题目的倍数，第二架有几份？", "How many matching parts fit on the second shelf?"),
        tr(`第一架 ${teal(1)} 份，第二架 ${teal(n)} 份。`, `The first has ${teal(1)} part. The second has ${teal(n)} parts.`)],
      [tr("对齐两架相同的部分，第二架多几份？", "After matching the first part, how many extra parts remain?"),
        `${teal(n)} − ${teal(1)} = ${gold(d)}` + tr("（份）", d === 1n ? " part" : " parts"),
        tr(`这些多出的份合起来是 ${gold(gap)} 本。`, `The extra ${d === 1n ? "part contains" : "parts contain"} ${gold(gap)} books.`)],
      [tr("第一架现在这一份有多少本？", "How many books are in one part on the first shelf?"),
        `${gold(gap)} ÷ ${gold(d)} = ${teal(first)}` + tr("（本）", " books"),
        tr("相差的本数要按相差的份数来分。", "Divide the difference by the number of extra parts.")],
      [tr("要回到原来的位置，第一架该怎样做？", "How do we get the first shelf back to the dashed line?"),
        tr(`先补回 ${gold(a)} 本。`, `Put back the ${gold(a)} books.`),
        tr(`原来的本数是 ${teal(first)} + ${gold(a)}。`, `The starting count is ${teal(first)} + ${gold(a)}.`)],
      [tr("第二架怎样也回到原来的位置？", "How can the second shelf return to the same starting point?"),
        tr(`撤去后来添的 ${gold(b)} 本。`, `Take away the ${gold(b)} books we added.`),
        tr("两排的末端重新对齐。请先说出每架原有的本数。", "Both ends line up again. Say the starting count aloud.")],
      [tr("再照原题取书，第一架剩多少本？", "Repeat the removal. How many are left on the first shelf?"),
        tr(`取走 ${gold(a)} 本后还剩 ${teal(first)} 本。`, `After removing ${gold(a)}, ${teal(first)} remain.`)],
      [tr("再照原题添书，第二架变成多少本？", "Repeat the addition. How many are on the second shelf?"),
        `${teal(first)} + ${gold(gap)} = ${second}` + tr("（本）", " books"),
        tr("把第一架和多出来的部分合起来。", "Combine the first shelf’s share with the extra books.")],
      [tr("把两架的本数相除，倍数和题目一样吗？", "Does the second shelf have the right multiple of the first?"),
        check(`${second} ÷ ${teal(first)} = ${n}`),
        tr(`原来每架都有 ${teal(first)} + ${gold(a)} = ${startCount} 本书。`, `Each shelf started with ${teal(first)} + ${gold(a)} = ${startCount} books.`)]
    ];
    const x = 170;
    const end = 1110;
    const width = end - x;
    const unit = Math.max(120, width / Number(n));
    const gapWidth = width - unit;
    const removed = Math.max(44, Math.min(gapWidth - 44, gapWidth * Number(a * 100000n / gap) / 100000));
    const added = gapWidth - removed;
    const cut = x + unit;
    const old = cut + removed;
    const compressed = n > 7n || removed === 44 || added === 44;
    const shelf = rect(117, -98, 1045, 116, "#976440", 12, "#70482e") +
      rect(127, -89, 1025, 90, "#f7e7c7", 6) +
      rect(127, -89, 1025, 9, "#6f442723", 3) +
      rect(104, 0, 1070, 16, "#daa567", 6, "#75492f") +
      rect(110, 3, 1058, 4, "#f3ca96", 2);
    const baseBooks = bookRun(unit, "base", first);
    const removedBooks = bookRun(removed, "removed", a);
    const addedBooks = bookRun(added, "added", b);
    function draw(s) {
      const firstChanged = s >= 1 && s < 8 || s >= 10;
      const secondChanged = s >= 2 && s < 9 || s >= 11;
      const compare = s >= 4 && s <= 7 || s === 12;
      const partCount = s >= 5 && s <= 7 || s === 12;
      const measure = s >= 6 && s <= 7 || s === 12;
      layer("shelves", shelf + `<g transform="translate(0 177)">${shelf}</g>`, 0, 119);
      layer("first-label", label(55, 67, tr("第一架", "First"), 23) + label(55, 101, s >= 7 && firstChanged ? first : "?", 24, "teal"));
      layer("second-label", label(55, 244, tr("第二架", "Second"), 23) + label(55, 278, s >= 11 ? second : "?", 24, "teal"));
      for (const [i, y] of [119, 296].entries()) layer(`base${i}`, baseBooks, x, y);
      layer("first-tail", removedBooks, cut, firstChanged ? 94 : 119, !firstChanged);
      layer("second-tail", removedBooks, cut, 296);
      layer("added", addedBooks, old, secondChanged ? 296 : 271, secondChanged);
      layer("old", `<path d="M${old} 19V137M${old} 196V315" stroke="#fff9e2" stroke-width="6"/><path d="M${old} 19V137M${old} 196V315" stroke="#49382a" stroke-dasharray="7 5" stroke-width="3"/>`, 0, 0, !measure);
      layer("taken", brace(cut, old, 89, "gold") + label((cut + old) / 2, 67, `−${a}`, 24, "gold"), 0, 0, firstChanged && !measure);
      layer("extra", brace(old, end, 195, "gold", true) + label((old + end) / 2, 161, `+${b}`, 23, "gold"), 0, 0, s === 2 || s === 11);
      layer("gap", brace(cut, end, 195, "gold", true) + label((cut + end) / 2, 160, measure ? tr(`${d} 份 · ${gap} 本`, `${d} ${d === 1n ? "part" : "parts"} · ${gap} books`) : tr(`相差 ${gap} 本`, `Gap · ${gap} books`), 23, "gold"), 0, 0, s >= 3 && s <= 7 || s === 12);
      layer("one", brace(x, cut, 139) + label((x + cut) / 2, 170, tr("1 份", "1 part"), 22, "teal"), 0, 0, compare);
      const dividers = compressed ? [cut] : Array.from({length: Number(d)}, (_, k) => x + (k + 1) * unit);
      layer("parts", dividers.map(x => rect(x - 3, 207, 6, 90, "#f9fcff", 1, "#0b4a47")).join("") +
        label(635, 336, tr(`${n} 份`, `${n} parts`), 22, "teal"), 0, 0, partCount);
      layer("same", label(610, 169, tr("原来一样多", "Equal at the start"), 23), 0, 0, s === 0 || s === 9);
      layer("verify", label(940, 67, "✓", 46, "success"), 0, 0, s === 12);
      layer("note", label(294, 337, compressed ? tr("分组示意，不按比例", "Grouped sketch · not to scale") : tr("书脊成组示意，长度表示本数", "Grouped books · length shows count"), 19));
    }
    return {title: tr("两个书架原来各有多少本书", "Two Bookshelves"), topic: tr("差倍问题", "Differences and multiples"), steps, draw};
  }

  start({
    model: MathLabModels.quantity.bookshelfMultipleState,
    fields: [["removedFromFirst", "200", "第一架取出（本）", "Remove from the first"], ["addedToSecond", "40", "第二架放入（本）", "Add to the second"], ["multiple", "3", "变化后的倍数", "Target multiple"]],
    errors: {
      "non-whole-part": ["取出与放入的本数之和要能被“倍数减 1”整除，请调整本数。", "Change the counts so their sum divides evenly by the multiple minus 1."]
    },
    build
  });
})();
