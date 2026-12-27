// All distances share the same horizontal axis. The train's local origin is its front.
function createCrossingScene(svg, values) {
  const ratio = values.trainLength / values.bridgeLength;
  const length = Math.min(484, Math.max(168, 1232 * ratio / (1 + 2 * ratio)));
  const start = 64 + length;
  const end = 1360 - start;
  const span = end - start;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
  const use = (id, x, y, size = 1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${size})"/>`;
  const arches = Math.round(span / 125);
  const bay = span / arches;
  const wheel = (x, radius) => `<g transform="translate(${x} ${-radius})">
    <circle r="${radius}" fill="#243041"/><g class="wheel" data-radius="${radius}">
      <circle r="${radius - 2}" fill="#b73326" stroke="#ffe0a2" stroke-width="1.5"/>
      <path d="M-${radius - 3} 0H${radius - 3} M0 -${radius - 3}V${radius - 3}" stroke="#721e22" stroke-width="2.8"/>
      <circle r="2.5" fill="#ffdb8d"/>
    </g></g>`;

  const cars = Math.max(1, Math.round((length - 101) / 106));
  const carWidth = (length - 101) / cars;
  const train = `
    <path d="M-${length} -13H-7" stroke="#172f44" stroke-width="7"/>
    ${repeat(cars, i => `<g transform="translate(${-length + carWidth * i} 0) scale(${(carWidth - 4) / 100} 1)">
      ${wheel(13, 8)}${wheel(28, 8)}${wheel(72, 8)}${wheel(87, 8)}
      <rect x="1" y="-52" width="98" height="38" rx="4" fill="url(#red)" stroke="#842625" stroke-width="1.6"/>
      <path d="M2-47h96v21H2z" fill="#fff0c1"/>
      <path d="M2-22h96" stroke="#ffbf52" stroke-width="2"/>
      ${repeat(6, j => `<rect x="${6+j*15}" y="-44" width="12" height="15" rx="2" fill="url(#glass)" stroke="#9e5533" stroke-width="1.1"/>`)}
      <path d="M0-48q0-9 10-9h80q10 0 10 9Z" fill="url(#metal)" stroke="#182d40" stroke-width="1.5"/>
      <path d="M2-49h96" stroke="#ffce71" stroke-width="2"/>
    </g>`)}
    <path d="M-98-18v-42h36v42" fill="url(#red)" stroke="#822523" stroke-width="2"/>
    <path d="M-101-58v-5q17-7 42 0v5Z" fill="url(#metal)" stroke="#192e42" stroke-width="2"/>
    <path d="M-99-57h38" stroke="#ffcb64" stroke-width="3"/>
    <rect x="-91" y="-51" width="21" height="20" rx="3" fill="url(#glass)" stroke="#ffe69d" stroke-width="3"/>
    <path d="M-81-50v18" stroke="#ffe69d" stroke-width="2"/>
    <path d="M-33-46l-3-19h16l-3 19" fill="#273649"/>
    <path d="M-38-64v-6h20v6Z" fill="url(#metal)" stroke="#192b3f" stroke-width="2"/>
    <path d="M-36-62h16" stroke="#fabc59" stroke-width="3"/>
    <rect x="-56" y="-56" width="13" height="17" rx="6" fill="#f3a12b" stroke="#99491d" stroke-width="2"/>
    <rect x="-65" y="-47" width="57" height="30" rx="8" fill="url(#red)" stroke="#882322" stroke-width="2"/>
    <path d="M-54-47v26m17-26v26m17-26v26" stroke="#ffd573" stroke-width="3"/>
    <rect x="-17" y="-46" width="12" height="28" rx="6" fill="url(#metal)" stroke="#132d40" stroke-width="1.5"/>
    <circle cx="-8" cy="-49" r="6" stroke="#95501f" stroke-width="2" fill="#ffce51"/>
    <circle cx="-7" cy="-50" r="3" fill="#fffce1"/>
    <path d="M-98-20H-5v7h-93Z" fill="#2b3441" stroke="#1b2a3d" stroke-width="2"/>
    <path d="M-98-21h96" stroke="#ffbb4c" stroke-width="3"/>
    <path d="M-13-16h5l7 13h-14Z" fill="#e64428" stroke="#962523" stroke-width="1.8"/>
    ${wheel(-85, 13)}${wheel(-57, 13)}${wheel(-29, 10)}
    <path id="rod" d="M-85-13h28" stroke="#e5e9db" stroke-width="4" stroke-linecap="round"/>`;

  const masonry = repeat(arches, i => `<g transform="translate(${start+i*bay} 0) scale(${bay/130} 1)">
    <path d="M0 362H130V478H112V439a47 47 0 0 0-94 0v39H0Z" fill="#84796f"/>
    <path d="M0 362H130V474H115V429a50 50 0 0 0-100 0v45H0Z" fill="url(#stone)"/>
    <path d="M0 362H130V474H115V429a50 50 0 0 0-100 0v45H0Z" fill="url(#bricks)"/>
    <path d="M9 445v-16a56 56 0 0 1 112 0v16" fill="none" stroke="#fff1cd" stroke-width="9"/>
    <path d="M9 445v-16a56 56 0 0 1 112 0v16" fill="none" stroke="#be9976" stroke-width="9" stroke-dasharray="1.2 13.95"/>
    <path d="M56 371h18l-3 16H59Z" fill="#f8d7a4" stroke="#bf9870"/>
    <path d="M-16 444h32v31h-32z" fill="#baa68a"/><path d="M-18 444h36" stroke="#ffe1a9" stroke-width="6"/>
    <path d="M-17 468h34l5 8h-44Z" fill="#837e72"/>
    <path d="M-16 477H16L9 540H-9Z" fill="#258e98" opacity=".32"/>
    <path d="M-27 477h49m-38 6h55" stroke="#defbdf" stroke-width="2.6" stroke-linecap="round"/>
  </g>`);

  // Deterministic silhouettes keep the scenery fixed when values or language change.
  const pineRow = (x, y, count, gap, scale) => repeat(count, i =>
    use(i % 3 ? "fir" : "lightFir", x + i*gap, y + Math.sin(i*9)*7, scale*(.65+.35*Math.cos(i*13.8))));
  const bank = `
    <path d="M-600 348H-4v70l-12 30-42 14-50 30-58 5-78 48-40 8-40 60h-276Z" fill="#719277"/>
    <path d="M-600 367H-10l-23 45-60 21-40 33-80 32-76 21-51 49h-260Z" fill="#99c252"/>
    <path d="M-600 383L-18 368l-14 17-70 11-126 56-153 40-219 10Z" fill="#d0df60"/>
    <path d="M-114 461l52-12 31-37 12 32-38 14-55 33-66 7-68 44-68 3 65-37 91-25Z" fill="#507f66"/>
    ${pineRow(-450,449,15,24,1.3)}
    ${pineRow(-493,503,11,24,1.6)}
    <path d="M-598 506L-188 484l85-21 49-6-4 9-81 34-86 30-28 30h-345Z" fill="#547d63"/>
    <path d="M-263 551l57-40 45-3 40-20 27-4-48 21-62 26-35 29h-46Z" fill="#a5b789"/>
    ${repeat(23, i => use("bush", -495+i*17, 555-i*4+Math.sin(i*8)*10, 1.4-i*.025))}
    ${repeat(18, i => use("bush", -332+i*18, 395+Math.sin(i*5)*12, .5+Math.cos(i)*.15))}`;

  svg.innerHTML = `<defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#c5eaff"/><stop offset=".46" stop-color="#90d5fd"/><stop offset=".76" stop-color="#fffae0"/>
    </linearGradient>
    <linearGradient id="lake" gradientUnits="userSpaceOnUse" x2="0" y1="394" y2="560">
      <stop stop-color="#acebdc"/><stop offset=".52" stop-color="#50c5d1"/><stop offset="1" stop-color="#2398ba"/>
    </linearGradient>
    <linearGradient id="deep-water" gradientUnits="userSpaceOnUse" x2="0" y1="486" y2="644">
      <stop stop-color="#05496a" stop-opacity="0"/>
      <stop offset=".48" stop-color="#053d5c" stop-opacity=".85"/>
      <stop offset="1" stop-color="#062c4b" stop-opacity=".93"/>
    </linearGradient>
    <linearGradient id="stone" x2="0" y2="1">
      <stop stop-color="#d8ad7b"/><stop offset=".18" stop-color="#f8ddae"/><stop offset="1" stop-color="#d1ba98"/>
    </linearGradient>
    <pattern id="bricks" width="36" height="20" patternUnits="userSpaceOnUse">
      <path d="M0 0H36M0 10H36M10 0v10m18 0v10" stroke="#ad805e" stroke-width="1.4" opacity=".34"/>
    </pattern>
    <linearGradient id="red" x2="0" y2="1">
      <stop stop-color="#ff8b45"/><stop offset=".3" stop-color="#fa472b"/><stop offset=".8" stop-color="#df3020"/><stop offset="1" stop-color="#ad2421"/>
    </linearGradient>
    <linearGradient id="metal" x2="0" y2="1">
      <stop stop-color="#607f8e"/><stop offset=".46" stop-color="#354958"/><stop offset="1" stop-color="#1b2b40"/>
    </linearGradient>
    <linearGradient id="glass" x2=".7" y2="1">
      <stop stop-color="#1a3e57"/><stop offset=".6" stop-color="#417b95"/><stop offset=".62" stop-color="#82bbca"/><stop offset="1" stop-color="#629baa"/>
    </linearGradient>
    <g id="fir">
      <path d="M-3 0v-48h6V0Z" fill="#795439"/>
      <path d="M0-85L-14-52l7-1-12 23 9-2-15 24Q0-3 25-8L10-32l9 2L7-53l7 1Z" fill="currentColor"/>
      <path d="M0-85L-14-52l7-1-12 23 9-2-15 24L-1-17l-3-4 6-14-7 2 6-20-5 2Z" fill="#d1eb75" opacity=".26"/>
    </g>
    <use href="#fir" id="lightFir" color="#69a650"/>
    <g id="bush">
      <path d="M-34 2a14 14 0 0 1 13-21c3-23 37-30 43-2 17-2 20 17 13 23L2 16Z" fill="#377d51"/>
      <path d="M-35-9q0-15 14-13c4-26 39-25 43 2q-9-7-15 0-5-7-15 4-9-6-12 5Z" fill="#76b948"/>
    </g>
    <g id="cloud" fill="white">
      <path d="M0 0q1-14 31-15 5-26 34-22c13-55 89-58 100 0q33-11 45 18Q248-20 256 0Q121 11 0 0Z"/>
      <path d="M15-2q14-10 42-7 3-17 28-14 21-39 60 0 20-5 36 11l62 10Q123 9 15-2Z" fill="#edfbff"/>
    </g>
    <g id="cottage">
      <path d="M0 0v-24l14-11 13 11h20V0Z" fill="#fff5c8"/><path d="M27-22h20V0H27Z" fill="#e1bd87"/>
      <path d="M-5-21l18-18h25l14 18H26L13-33 1-21Z" fill="#e46338"/>
      <path d="M10 0v-14h8V0m14-9v-6h7v6" fill="#735449"/>
    </g>
    <pattern id="ties" width="18" height="12" patternUnits="userSpaceOnUse"><path d="M2 0h12v12H2Z" fill="#9c6746"/></pattern>
    <g id="locomotive">${train}</g>
  </defs>
  <rect width="1360" height="560" fill="url(#sky)"/>
  <g opacity=".95">
    ${use("cloud",-94,154,1.3)}${use("cloud",130,168,.51)}${use("cloud",1120,187,1.32)}${use("cloud",1051,195,.56)}
    ${use("cloud",331,254,.8)}${use("cloud",694,258,.52)}${use("cloud",886,221,.67)}
  </g>
  <g stroke="#447c99" stroke-width="2.5" stroke-linecap="round" fill="none">
    <path d="M922 164q9-2 14 5 1-7 12-10m4 24q6-1 9 4 2-5 9-6M892 180q4-1 9 3 2-4 8-5"/>
  </g>
  <path d="M0 235l119-40 130 73 113-44 84 54 74-23 42 13 121-47 69 34 88-38 94 32 70-6 69-26 144 47 143-25v170H0Z" fill="#a2d8e6"/>
  <path d="M320 358L544 215l44 16 22-16 45 38 60-16 84 49 37-27 56-6 162-98 45 27 18-9 135 111 108 19v110H320Z" fill="#75b9d1"/>
  <path d="M544 215l-24 47 20-7-12 25 68-34 46 28-32-59-22 16ZM1054 155l-25 55 18-6-42 63 77-41 13 21 21-74-17 9Z" fill="#579fbd"/>
  <path d="M490 250l54-35 44 16 22-16 36 31-31-12-5 10-17-2-4 13-27-20-19 10-7-7-15 13-1-8ZM958 213l96-58 45 27 18-9 60 49-41-16-2 9-21-19-13 13-11-6 7 20-37-35-16 12-8-4-25 21 3-13-34 13Z" fill="#f3fcfa"/>
  <path d="M0 228Q101 136 255 245T548 295Q630 272 733 306T1002 281Q1190 180 1360 197V418H0Z" fill="#66b6b5"/>
  <path d="M0 238q152-45 365 71t443 13q110-58 239-34t313-82v205H0Z" fill="#72bf93"/>
  <path d="M0 243Q115 207 270 299L570 403H0ZM1360 223Q1228 214 1102 277L846 395H1360Z" fill="#a2d568"/>
  <path d="M1360 243q-148 6-274 77l203-57-79 43 150-10Z" fill="#cfe36a"/>
  ${use("cottage",1139,288,.75)}${use("cottage",1184,281,1.12)}${use("cottage",1242,267,.7)}
  <g color="#408f72">
    ${pineRow(-10,300,16,14,1.1)}${pineRow(167,329,15,13,.83)}
    ${pineRow(1037,333,14,13,.69)}${pineRow(1240,299,14,12,1.2)}
  </g>
  <g color="#317b60">
    ${pineRow(-6,356,23,14,1.48)}${pineRow(1088,355,25,14,1.12)}
  </g>
  <rect y="394" width="1360" height="360" fill="url(#lake)"/>
  ${repeat(230,i => `<path d="M${(i*337)%1360} ${400+i*47%273}h${7+i*19%68}" stroke="${i%4?'#ddfff7':'#067695'}" stroke-linecap="round" stroke-width="${1+i%3}" opacity="${.22+i%5*.08}"/>`)}
  ${masonry}
  <g color="#226956" transform="translate(${start} 0)">${bank}</g>
  <g color="#226956" transform="translate(${end} 0) scale(-1 1)">${bank}</g>
  <rect x="${start-7}" y="352" width="${span+14}" height="14" fill="#b58964"/>
  <rect x="${start-9}" y="352" width="${span+18}" height="9" fill="#ffebbc"/>
  <path d="M0 350H1360" stroke="#573f36" stroke-width="9"/>
  <rect y="345" width="1360" height="7" fill="url(#ties)"/>
  <path d="M0 344H1360" stroke="#2e4352" stroke-width="5"/>
  <path d="M0 342H1360" stroke="#fefcf0" stroke-width="1.5"/>
  ${[start,end].map(x => `<path d="M${x} 351v38" stroke="#174949" stroke-width="6"/><path d="M${x} 351v38" stroke="#fafff6" stroke-dasharray="6" stroke-width="4"/>`).join("")}
  <g color="#16594d">${pineRow(0,511,4,27,1.85)}${pineRow(1287,506,5,21,1.77)}</g>
  <g fill="#205e47">
    <path id="shore" d="M0 488q21-29 46-5 24-4 26 19 41-13 48 22 33-5 38 16 24-1 35 20L114 587 62 619 0 640Z"/>
    <use href="#shore" transform="translate(1360 0) scale(-1 1)"/>
  </g>
  ${repeat(18,i => use("bush", i < 9 ? i*19 : 1360-(i-9)*20, 522+i%9*7+Math.sin(i)*9, .92-i%9*.03))}
  <rect y="486" width="1360" height="268" fill="url(#deep-water)"/>
  <use id="ghost" href="#locomotive" opacity=".28"/>
  <g id="train">
    <g fill="#fff" id="steam">
      ${repeat(5,i=>`<circle cx="${-28-i*11}" cy="${-80-i*10}" r="${5+i*2.35}" opacity="${.96-i*.14}"/>`)}
    </g>
    <use href="#locomotive"/>
  </g>
  <g id="walker" stroke-width="7" stroke-linecap="round">
    <path id="back-leg" stroke="#223452" d="M-1-29v25"/>
    <path id="back-arm" stroke="#984126" d="M2-49v17"/>
    <rect x="-18" y="-52" width="14" height="26" rx="6" fill="#e84d28" stroke="#9e3824" stroke-width="2"/>
    <path d="M-8-26v-21q0-12 13-8l5 29Z" fill="#ffba23" stroke="#b65d19" stroke-width="2"/>
    <path id="leg" stroke="#34567a" d="M0-27v23"/>
    <path id="arm" stroke="#e4751a" d="M-2-47v17"/>
    <circle cx="2" cy="-66" r="11" fill="#ffda97" stroke="#663921" stroke-width="2"/>
    <path d="M-9-66q-5-14 10-14 12 0 11 9H1l-5 10Z" fill="#553029"/>
    <circle cx="8" cy="-66" r="1.6"/>
    <path d="M-11-72q1-12 11-12 12 0 12 12Z" fill="#ef4721"/><path d="M0-72h18" stroke="#b82b1d" stroke-width="4"/>
  </g>
  <path id="trail" stroke="white" stroke-width="10" stroke-linecap="round"/>
  <path id="path" stroke-width="6" stroke-linecap="round"/>
  <circle id="tip" r="7" stroke="white" stroke-width="3"/>`;

  const get = id => svg.querySelector("#" + id);
  const wheels = svg.querySelectorAll(".wheel");
  const steam = get("steam").children;
  function place(id, x) {
    get(id).setAttribute("transform", `translate(${x} 341)`);
  }
  function move(step, progress) {
    const person = step >= 1 && step <= 3;
    const extra = step === 7;
    const distance = (extra ? length : span) * progress;
    const origin = extra ? end : start;
    const position = step === 8 ? end + length : origin + distance;
    place(person ? "walker" : "train", position);
    if (person) {
      const stride = 13 * Math.sin(distance / 6) * (progress === 1 ? 0 : 1);
      get("leg").setAttribute("d", `M0-27l${stride} 23h5`);
      get("back-leg").setAttribute("d", `M0-27l${-stride} 23h5`);
      get("arm").setAttribute("d", `M-2-47l${-stride} 13 6 3`);
      get("back-arm").setAttribute("d", `M2-47l${stride} 13 6 3`);
    } else {
      const travelled = position - start;
      wheels.forEach(wheel => wheel.setAttribute("transform", `rotate(${travelled / wheel.dataset.radius * 180 / Math.PI})`));
      get("rod").setAttribute("transform", `translate(${5*Math.cos(travelled/13)} ${5*Math.sin(travelled/13)})`);
      Array.from(steam).forEach((bubble,i) => {
        const age = (i + travelled / 17) % 5;
        bubble.setAttribute("cx",-28-age*12);
        bubble.setAttribute("cy",-77-age*10);
        bubble.setAttribute("r",4+age*2.5);
        bubble.setAttribute("opacity",1-age/5);
      });
    }
    const from = extra ? end-length : start;
    const to = from+distance;
    for (const id of ["trail","path"]) get(id).setAttribute("d",`M${from} 361H${to}`);
    get("tip").setAttribute("cx",to);
    get("tip").setAttribute("cy",361);
    return position;
  }

  function show(step) {
    const person = step >= 1 && step <= 3;
    const extra = step === 7;
    const color = extra ? "#ed9118" : "#038880";
    const trail = [2,3,5,7].includes(step);
    get("walker").style.display = person ? "" : "none";
    get("train").style.display = person ? "none" : "";
    get("ghost").style.display = step === 5 || extra ? "" : "none";
    place("ghost", extra ? end : start);
    ["trail","path","tip"].forEach(id => get(id).style.display = trail ? "" : "none");
    get("path").setAttribute("stroke",color);
    get("tip").setAttribute("fill",color);
  }
  return { start, end, length, move, show, schematic: Math.abs(length/span-ratio) > .0001 };
}
