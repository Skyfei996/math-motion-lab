(() => {
  const { mount, tr, label, measure, line } = MathDesk;
  mount({
    id: "parallel",
    defaults: { first: "parallel", distance: 150, angle: 24 },
    build({ first, distance, angle }) {
      const pairs = ["parallel", "intersect"].map(mode =>
        MathLabModels.geometry.lineRelationState(mode, angle, distance));
      if (first === "intersect") pairs.reverse();
      const names = [tr("甲图", "Pair A"), tr("乙图", "Pair B")];
      const check = tr("显示延长线", "Show extensions");
      const steps = [[tr("读题", "Read"),
        tr("在同一张纸上画了两组直线，每条只画出一截。把它们向两头延长，哪组会相交，哪组永远不会相交？",
          "Each sketch shows part of two straight lines on the same flat sheet. Which pair will meet if extended, and which pair will never meet?")]];
      pairs.forEach(({ intersects }, i) => {
        const name = names[i];
        steps.push([tr("看方向", "Direction"),
          tr(`${name}中，两条线之间的空隙往右有什么变化？`, `${name}: what happens to the gap as you look to the right?`),
          intersects ? tr("往右看，空隙越来越窄。", "The gap gets narrower to the right.")
            : tr(`三处都相隔 ${distance} 个绘图单位。`, `All three gaps measure ${distance} drawing units.`),
          tr("只看画出来的这一截，能下结论吗？先预测，再延长。", "Make a prediction before we extend the lines.")]);
        steps.push([tr("延长直线", "Extend"),
          tr(`${name}的两条直线沿原方向延长，会在哪里碰面？`, `${name}: where, if anywhere, will these lines meet?`),
          intersects ? tr(`两条直线相交，交点处的锐角是 ${angle}°。`, `The lines intersect. The smaller angle is ${angle}°.`)
            : tr("两条直线平行。", "The lines are parallel."),
          intersects ? tr("沿虚线看，两支笔画出的线经过同一个点。", "Follow the dashed paths to the point both lines pass through.")
            : tr("两条直线方向相同，始终相隔同样远，向哪边延长都不会相交。", "The lines run in the same direction, a fixed distance apart, forever."),
          2400, check]);
      });
      const meet = names[pairs[0].intersects ? 0 : 1], apart = names[pairs[0].intersects ? 1 : 0];
      steps.push([tr("原图检验", "Check both"),
        tr("怎样用图中的证据说明两组直线的关系？", "What evidence shows how each pair of lines is related?"),
        tr(`${apart}平行，${meet}相交。`, `${apart} is parallel. ${meet} intersects.`),
        tr("同一平面内，两条不同的直线如果永远不相交，就互相平行。", "Two distinct lines in the same plane are parallel if they never meet.")]);

      function diagram(i, step, p, show) {
        const { intersects } = pairs[i];
        const phase = step - i * 2;
        const focus = phase === 1 || phase === 2;
        const slope = intersects ? Math.tan(angle * Math.PI / 360) : 0;
        const reach = intersects ? Math.min(370, 112 / slope) : 370;
        const x0 = 410 - reach, x1 = x0 + reach * .48;
        const offset = x => intersects ? (410 - x) * slope : distance / 2;
        const center = 190;
        const extent = phase > 2 ? 1 : phase === 2 ? p : 0;
        const end = x1 + (506 - x1) * extent;
        const y = (x, sign) => center + sign * offset(x);
        const stroke = (sign, color) => {
          const start = x0 - Math.min(24, x0 - 12) * extent;
          return line(x0,y(x0,sign),x1,y(x1,sign),color,6) +
            (extent && (show || !focus) ? line(x1,y(x1,sign),end,y(end,sign),color,4,"10 5") +
            line(x0,y(x0,sign),start,y(start,sign),color,4,"10 5") : "") +
            `<circle cx="${x0}" cy="${y(x0,sign)}" r="5" fill="var(--${color})"/>`;
        };
        let marks = "";
        if (phase >= 1 && (!intersects || phase === 1)) {
          const amount = phase === 1 ? p : 1;
          marks = [0,.5,1].map((t,j) => {
            const x = x0 + (x1 - x0) * t;
            const size = Math.min(1, Math.max(0, 3 * amount - j));
            const h = 2 * offset(x) * size;
            return line(x,y(x,-1),x,y(x,-1)+h,"muted",2,"4 3") +
              (!intersects && size === 1 ? `<path d="M${x} ${y(x,1)-11}h11v11" fill="none" stroke="#465e73" stroke-width="2"/>` : "");
          }).join("");
          if (!intersects && amount === 1) marks += measure(182, y(182,1), distance, distance, "teal", true);
        }
        if (intersects && end >= 410 && (show || !focus)) {
          marks += `<circle cx="410" cy="190" r="11" fill="#ab2d3f" stroke="#fff" stroke-width="3"/>`;
          if (extent === 1) marks += line(410,110,410,171,"red",2) + label(410,97,angle+"°","red",27);
        }
        return `<g transform="translate(${i*560+10} 0)">
          ${label(270,32,names[i],"ink",26)}
          ${focus ? line(214,43,326,43,"blue",4) : ""}
          ${stroke(-1,"teal")}${stroke(1,"gold")}${marks}
          ${step === 5 ? label(270,352,intersects ? tr("一个交点","One crossing") : tr("间距不变","Constant gap"),"green") : ""}
        </g>`;
      }
      return {
        topic: tr("直线与角", "Lines and angles"), steps,
        fields: [
          ["first",tr("先看哪一组", "Start with"), [["parallel",tr("平行线","Parallel")],["intersect",tr("相交线","Intersecting")]]],
          ["distance",tr("间距（60～220，每次 5）","Gap (60–220 in steps of 5)"), 'range min="60" max="220" step="5"'],
          ["angle",tr("夹角（5°～75°）","Angle (5°–75°)"), 'range min="5" max="75" step="1"']
        ],
        draw: (step,p,show) => line(560,30,560,335,"muted",1,"5 8") + diagram(0,step,p,show) + diagram(1,step,p,show),
        reading: (step,p) => tr(`沿原方向延长中 · ${Math.floor(p*100)}%`, `Extending in the same directions · ${Math.floor(p*100)}%`)
      };
    }
  });
})();
