// Small, language-neutral illustrations of the objects on each lesson stage.
function previewSvg(type) {
  const ink = "#12364a", pine = "#07695e", mint = "#95e0ce", honey = "#ffd17c";
  const wood = "#90502a", rust = "#a23f16", blue = "#60d6ef", paper = "#fffdf1";
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
  const group = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
  const box = (x, y, w, h, color, stroke = "none", r = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${stroke}"/>`;
  const dot = (x, y, r, color, stroke = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${stroke}"/>`;
  const line = (d, stroke = ink, width = 2, fill = "none") =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
  const label = (x, y, value, size = 16, color = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${value}</text>`;
  const scene = (background, art) => `<svg viewBox="0 0 320 154" aria-hidden="true" font-family="Arial, sans-serif"
    font-weight="bold" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    ${box(-350, -50, 1020, 254, background)}${art}</svg>`;
  const graphPaper = art => scene("#fffdf4",
    repeat(45, i => line(`M${i*16-192} -10v185`, "#eae8d9", 1)) +
    repeat(11, i => line(`M-200 ${i*16}h720`, "#eae8d9", 1)) + art);
  const arrow = (x, y) => group(x, y, line("M-12 0H12M4-7L12 0 4 7", rust, 3));
  const board = art => scene("#fff7db", box(37, 8, 246, 139, "#d99455", wood, 9) +
    box(43, 14, 234, 127, "#174b43", wood, 6) + art);

  function tiles(n, values, highlight) {
    const side = 120 / n;
    return scene("#fff8df", box(91, 8, 138, 138, "#e5aa66", wood, 8) +
      box(97, 14, 126, 126, "#215149", pine) + repeat(n*n, i => {
        const col = i % n, row = Math.floor(i / n);
        return group(100 + col*side, 17 + row*side,
          box(1, 1, side-2, side-2, highlight(row, col), "none", 2) +
          label(side/2, side*0.69, values[i], side*0.56));
      }));
  }

  switch (type) {
    case "perimeter-canvas":
      return graphPaper(line("M36 112L69 39 135 50 169 112", pine, 4) +
        line("M36 112H169", "#c68321", 4) +
        [[36,112],[69,39],[135,50],[169,112]].map(([x,y]) => dot(x,y,5,"white",ink)).join("") +
        dot(242, 78, 40, "#deefff", "#235dc5") + dot(242, 78, 4, ink) + line("M242 78h40", ink));
    case "pi-discovery":
      return scene("#e4f6fb", dot(89, 77, 52, "#fffdf2", ink) +
        line("M37 77H141", rust, 3) + dot(89, 77, 4, ink) +
        line("M49 44A52 52 0 0 1 133 49M119 47L133 49 135 35", pine, 5) +
        label(226, 79, "π", 66, pine) + label(226, 110, "3.14159…", 20));
    case "parallel-lines":
      return graphPaper(line("M24 45H135M185 45L296 93", pine, 4) +
        line("M24 108H135M185 108L296 60", rust, 4) +
        line("M78 45V108M78 56h11V45M78 97h11v11") + dot(258, 76.5, 5, "#d92e51", "white"));
    case "squares":
      return graphPaper(repeat(2, i => group(59+i*101, 27,
        box(0, 4, 101, 101, i ? "#bd7a33" : pine) +
        box(0, 0, 101, 101, i ? honey : mint, i ? wood : pine) +
        line("M5 9Q41 5 96 10M5 15Q70 12 96 16M5 82Q40 77 96 85M5 89Q60 85 96 91", "#00000020") +
        dot(29, 68, 6, "none", "#00000020"))) +
        line("M160 27V130", ink, 4) + line("M151 19l9 8 9-8", ink));
    case "rectangle-square":
      return graphPaper(box(53, 27, 105, 70, mint, pine, 0) +
        box(53, 97, 105, 35, honey, rust, 0) + box(158, 97, 105, 35, "#e2efee", pine, 0) +
        line("M53 16H158M53 12v8M158 12v8M40 27V97M36 27h8M36 97h8") +
        label(106, 70, "15 × 10", 17) + label(106, 121, "15 × 5") +
        line("M216 85Q211 49 172 49l10-8m-10 8 10 8", rust, 3));
    case "equal-sharing":
      return scene("#fff3db", box(87, 18, 146, 55, "#eec990", wood, 6) +
        repeat(4, i => group(93+i*34, 24, box(0,0,32,42,"#703621") +
          box(3,3,26,34,i ? "#a65435" : "#f2ae4e") + line("M5 29V5H26","#ffd49b",2))) +
        repeat(4, i => group(61+i*66, 111, dot(0,0,28,paper,pine) + dot(0,0,22,"#dcf6ef") +
          repeat(4, j => dot(j%2*17-8, j<2 ? -8 : 8, 7, honey, wood)))));
    case "vehicles": {
      const bus = (x, y, n, color) => group(x, y,
        box(0,0,22*n+12,39,color,"white",6) + repeat(n, i => box(6+i*22,6,18,16,"#daf8ff",ink)) +
        box(3,26,22*n+6,4,honey) + repeat(2, i => dot(17+i*(22*n-22),39,8,ink,"white")));
      return scene("#263f58", line("M-200 78H520","#6b8394",2) +
        bus(39,16,6,pine) + label(239,47,"¥720",23,"white") +
        bus(39,91,3,rust) + label(239,121,"¥500",23,"white"));
    }
    case "notebook-promotion":
      return scene("#fff5db", repeat(20, i => box(i*42-200,-4,21,21,"#ffbf90")) +
        box(-200,116,720,22,"#e2a565",wood) + label(160,49,"5 + 1",26,pine) +
        repeat(6, i => group(35+i*41+(i===5?9:0), 62, box(0,0,34,51,i===5 ? honey : "#30abae",i===5 ? rust : pine) +
          line("M5 2V49",i===5 ? rust : pine) + box(10,9,19,12,paper) + line("M14 15h11",ink,1))));
    case "farm":
      return '<img src="lessons/鸡兔同笼-牧场版/farm.svg" alt="" width="184" height="153" />';
    case "pen-transfer":
    case "bookshelf-multiple": {
      const pens = type === "pen-transfer";
      return scene(pens ? "#faeace" : "#e4f3eb", repeat(2, row => group(37, 19+row*62,
        box(0,0,246,53,"#d69c5c",wood,6) + box(4,4,238,43,"#fff4d5",wood) +
        repeat(pens ? (row ? 5 : 10) : (row ? 12 : 4), i => {
          const color = (pens ? row : i>=4) ? "#c95c21" : pine;
          const h = 29 + (i*7%11);
          return pens ? group(17+i*21,8,box(0,0,11,30,color,ink) + line("M3 4v13M2 20h7",honey) +
            line("M0 30l5.5 9L11 30Z",wood,1,honey)) :
            group(10+i*19,46-h,box(0,0,16,h,color,ink,1) + line(`M2 6h12M2 ${h-6}h12`,honey));
        }))));
    }
    case "detergent-transfer":
      return scene("#e8f4ee", box(-200,118,720,60,"#efdfb9") +
        repeat(2, i => group(30+i*151,37, box(0,0,109,91,"#fae3c2",wood) +
          repeat(i ? 12 : 16, k => group(8+k%4*24,58-Math.floor(k/4)*18,
            box(0,0,21,18,"#49b5b3",pine) + box(2,2,17,4,paper) + dot(10,12,4,paper))) +
          box(-3,75,115,17,"#d9974d",wood))) + arrow(160,57) +
        box(152,18,17,23,"#eb864a",rust) + dot(160,30,4,paper));
    case "number-card-case":
      return graphPaper(repeat(5, i => group(35+i*51, 42,
        box(0,4,44,66,ink) + box(0,0,44,66,i===4 ? honey : "#bcf4e3",i===4 ? rust : pine) +
        label(22,44,i===4 ? "6" : "?",32))) + line("M35 119v6h197v-6",pine));
    case "water-measure":
      return scene("#e4f9fc",box(-200,106,720,70,"#bfe5dc") +
        repeat(2, i => group(61+i*125, 22,
          line("M18 8H55V17Q73 21 73 35V91Q73 98 66 98H7Q0 98 0 91V35Q0 21 18 17Z",ink,2,"#f7ffff") +
          box(15,0,43,9,mint,ink) + box(2,i?23:53,69,i?73:43,blue) +
          line("M9 35V89","white",3) + label(36,87,i ? "500" : "300",19))) + arrow(160,73));
    case "water-weight":
      return scene("#d9f2ee",repeat(2, row => group(20,16+row*65,
        box(0,0,280,57,"white","#679c9a",8) +
        line("M17 11h14v9l6 6v20H11V26l6-6Z",pine,2,"#effffc") + label(50,35,"+") +
        repeat(row ? 5 : 3, k => group(74+k*26,11,
          line("M0 0C-2 8-11 14-10 22A10 10 0 0 0 10 22C11 14 2 8 0 0Z",ink,1.5,k>=3 ? honey : blue))) +
        box(200,7,73,43,ink) + label(236,35,row ? "600 g" : "440 g",19,"white"))));
    case "train-bridge":
      return scene("#b7e7ff",dot(264,33,19,"#fff6bb") +
        line("M-200 94L30 53 99 90 227 57 294 83 520 45V160H-200Z","none",0,"#7abfa3") +
        box(-200,126,720,55,"#78d5ed") +
        repeat(10,i => group(i*74-213,95,line("M0 46V0H74V46H64V40A27 27 0 0 0 10 40V46Z",wood,1,"#eec18f"))) +
        box(-200,88,720,9,wood,ink) + repeat(2,i => group(38+i*63,47,
          box(0,0,61,34,"#168078",ink) + repeat(3,k => box(5+k*18,5,14,16,"#fff8cd",ink)))) +
        box(165,32,42,49,"#ea492b",ink) + box(160,28,52,7,ink) + box(174,41,23,20,"#ffefbb",ink) +
        box(233,32,15,29,ink) + box(228,28,25,7,ink) + box(204,52,57,29,"#e54725",ink,8) +
        repeat(7,i => dot(54+i*31,80,9,ink) + dot(54+i*31,80,5,honey)) +
        repeat(4,i => dot(238-i*19,18-i*3,6+i*2,"#ffffffde")));
    case "trailing-zeros":
      return board(label(160,61,"45 × ?",32,paper) + repeat(2,i =>
        box(117+i*45,78,40,47,i ? mint : honey) + label(137+i*45,113,"0",31)));
    case "magic-square":
      return tiles(3, [8,1,6,3,5,7,4,9,2], row => row===0 ? mint : paper);
    case "magic-square-4x":
      return tiles(4, Array.from({length:16}, (_, i) => i+1),
        (r,c) => r===c || r+c===3 ? mint : paper);
    case "magic-square-6x":
      return tiles(6, [8,1,6,26,19,24,3,5,7,21,23,25,4,9,2,22,27,20,
        35,28,33,17,10,15,30,32,34,12,14,16,31,36,29,13,18,11],
        (r,c) => (r<3) === (c<3) ? mint : "#ffe2a9");
    default:
      throw new Error(`Unknown catalog preview: ${type}`);
  }
}
