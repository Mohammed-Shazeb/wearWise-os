// Original flat-lay patterns. Regenerate the static, self-contained SVGs with
// npx tsx lib/catalog-art.ts. This file is not imported into the application.
import { mkdirSync, writeFileSync } from "node:fs";

const colors = {
  "cream-new": ["89785f", "c9b898", "ebdfc6", "fff9e8"],
  "cream-thrift": ["826854", "bb9f7e", "e1c9a4", "fff0d6"],
  "black-new": ["08090b", "1b1c1e", "2e2f32", "444442"],
  "striped-thrift": ["080f1a", "142335", "26384c", "47576a"],
  "shirt-new": ["537498", "90b1ce", "b7d2eb", "d0e6fb"],
  "denim-thrift": ["1a334b", "3c5871", "6187a4", "a0bcd0"],
  "blazer-new": ["76533d", "ac8059", "c99d70", "e2bd94"],
  "coat-new": ["36241f", "694232", "8e6045", "c0926d"],
  "trousers-new": ["060709", "17181a", "252729", "414244"],
  "trousers-thrift": ["28291f", "4c4d38", "696e50", "989a79"],
  "jeans-thrift": ["142638", "25415b", "416788", "789bb3"],
  "skirt-new": ["381b19", "703b31", "995744", "d68d6e"],
};
type Style = keyof typeof colors;
const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const both = (art: string, width = 480) => `${art}<g transform="translate(${width} 0) scale(-1 1)">${art}</g>`;
const path = (d: string, fill: string, opacity = 1) => `<path fill="${fill}" opacity="${opacity}" d="${d}"/>`;
const line = (d: string, stroke = "#150f0c", width = 1, opacity = .45, dash = "") =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" ${dash && `stroke-dasharray="${dash}"`} d="${d}"/>`;
const seam = (d: string) => line(d, "#100a06", 2, .32) + line(d, "#fff2db", .9, .72, "2 2");
const grad = (id: string, stops: string[], direction = "") =>
  `<linearGradient id="${id}" ${direction}>${stops.map((c, i) =>
    `<stop offset="${(i / (stops.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const shadow = (d: string, opacity = .36) =>
  `<g filter="url(#shadow)" transform="translate(1 5)">${path(d, "#1d130d", opacity)}</g>`;
const fold = (d: string, light = false, blur = 3, opacity = .32) =>
  `<g filter="url(#blur${blur})">${path(d, light ? "#fff8e8" : "#0c0704", +(opacity * (light ? .53 : .69)).toFixed(3))}</g>`;
const panel = (d: string, fill = "body", texture = "weave") =>
  path(d, `url(#${fill})`) + path(d, `url(#${texture})`) + line(d, "#27180e", .8, .24);

function button(x: number, y: number, r = 5, pearl = false) {
  return `<g transform="translate(${x} ${y})">
    <circle cy="1.7" r="${r + .5}" fill="#151110" opacity=".55"/>
    <circle r="${r}" fill="url(#${pearl ? "pearl" : "horn"})" stroke="#282018" stroke-opacity=".5" stroke-width=".6"/>
    <circle r="${r * .68}" fill="none" stroke="#492a17" stroke-width=".8" opacity=".5"/>
    ${line(`M-${r * .25} 0h${r * .5}`, "#080704", r * .35, .9, "1 1")}</g>`;
}

function drawing(id: Style, width: number, height: number, art: string) {
  const [dark, mid, base, bright] = colors[id].map(c => `#${c}`);
  const diagonal = 'x2="1" y2="1"';
  const vertical = 'x2="0" y2="1"';
  const rib = id === "cream-thrift" ? 7 : 4.5;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs>
  ${grad("body", [dark, mid, base, bright, base, base, base, bright, base, mid, dark])}
  ${grad("arm", [dark, base, bright, base, mid, dark], 'x1="0" x2=".92" y2=".24"')}
  ${grad("bias", [mid, bright, base, mid, dark], diagonal)}
  ${grad("edge", [mid, base, bright, base, mid, dark], vertical)}
  ${grad("inside", [dark, mid, base], vertical)}
  ${grad("crease", [dark, base, bright, base, mid, base, bright, mid, dark])}
  ${grad("horn", ["#d7b58f", "#5e3923", "#251913", "#865233", "#110e0c"], diagonal)}
  ${grad("pearl", ["#aaa89d", "#fffff7", "#cfc9b9", "#918a79"], diagonal)}
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="165%"><feGaussianBlur stdDeviation="4.5"/></filter>
  ${[1,3,6].map(n => `<filter id="blur${n}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join("")}
  <pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse">
    ${line("M-1 1L1 -1M0 4L4 0M3 5L5 3", "#fff", .64, .14)}
    ${line("M-1 3L3 -1M1 5L5 1", "#1e130d", .68, .13)}
  </pattern>
  <pattern id="rib" width="${rib}" height="3" patternUnits="userSpaceOnUse">
    ${line("M.9 0V3", "#3d2817", rib * .36, .24)}
    ${line("M2 0V3", "#100e09", .65, .18)}
    ${line(`M2.6 -.5l.8 2 .4 .3L${rib - .2} -.5`, "#fffdf0", .83, id === "black-new" ? .15 : .39)}
    ${line("M3 1l1 2", "#5f442d", .6, .2)}
  </pattern>
  <pattern id="sleeve" href="#rib" patternTransform="rotate(14)"/>
  <pattern id="trim" href="#rib" patternTransform="scale(.64 .75)"/>
  <pattern id="stripe" patternUnits="userSpaceOnUse" width="8" height="30">
    <rect width="8" height="12" fill="#eee6d2" opacity=".94"/>
    ${line("M0 2H8M0 10H8", "#a08c6d", .7, .55)}
  </pattern>
</defs>
${art}
</svg>\n`;
  const unique = svg.replace(/(id="|url\(#|href="#)([a-z0-9]+)/g, `$1${id}-$2`);
  writeFileSync(`public/catalog/${id}.svg`, unique);
}

const tag = (y: number) => `<g transform="translate(227 ${y}) rotate(-2)">
  <rect width="26" height="12" rx="1" fill="#31291f" opacity=".34" y="1.5"/>
  <rect width="26" height="12" rx="1" fill="#f5efe1"/>
  ${line("M5 4h16M9 7h8", "#625950", 1.2, .68, "1.3 .6")}</g>`;

function sweater(id: Style) {
  const thrift = id === "cream-thrift";
  const stripes = id === "striped-thrift";
  const torso = "M187 36Q240 25 293 36L355 59C352 88 349 124 369 158Q364 191 366 228C365 258 369 264 367 280C365 292 373 298 368 310Q373 324 360 344Q360 351 353 359C308 366 180 367 126 359Q114 350 116 339C110 329 107 321 112 310C108 299 114 296 112 281C109 262 116 244 112 221L111 158C132 124 128 88 125 59Z";
  const arm = "M126 59C108 62 96 70 88 92Q73 118 60 174L49 221C42 228 39 248 40 255C33 266 36 280 32 286C29 297 25 316 31 331L76 345Q88 339 91 324L99 296Q103 278 103 269L110 232L128 163Q139 102 126 59Z";
  const cuff = "M29 327Q48 334 78 341L67 383Q45 381 19 369Z";
  const hem = "M121 348Q232 362 358 348L357 381C290 390 192 390 122 382Z";
  const collar = "M178 39L186 25Q199 22 207 25C228 29 252 29 273 25Q281 22 294 25L302 39Q293 89 240 90Q187 89 178 39Z";
  const back = "M192 33Q240 43 288 33Q281 72 240 73Q199 72 192 33Z";
  const stripe = (d: string) => stripes ? path(d, "url(#stripe)") : "";
  const armArt = shadow(arm + cuff) + panel(arm, "arm", "sleeve") + stripe(arm)
    + fold("M110 91Q97 152 89 170L60 250Q84 152 110 91", true, 6, .4)
    + fold("M100 270Q67 250 50 253Q83 252 95 247M88 311Q70 293 44 299Q67 291 92 304M34 321Q51 315 66 319L85 333Q53 316 34 321", false, 3, .43)
    + fold("M40 261Q78 255 91 273Q57 262 40 261M40 310Q63 298 77 317Z", true, 3, .44)
    + panel(cuff, "bias", "sleeve") + seam("M31 331Q46 337 77 344M22 366Q48 377 67 379");
  const bodyArt = shadow(torso + hem) + panel(torso, "body", "rib") + stripe(torso)
    + both(line("M129 59Q137 122 115 163", "#1d120b", 2.7, .2)
      + seam(thrift ? "M190 48Q154 89 116 162" : "M128 60C130 96 134 123 114 162")
      + fold("M115 166Q149 142 168 130Q150 140 115 188M114 210Q133 182 139 164Q126 214 116 228", false, 3, .26)
      + fold("M131 162Q158 161 165 151L131 178M118 311Q172 286 199 306Q155 298 118 323", true, 3, .36))
    + fold("M117 296Q142 280 190 297Q152 288 118 310M361 278Q316 310 268 300Q328 300 365 266M116 327Q146 303 247 331Q198 319 143 340L123 342M367 314Q340 310 297 331Q341 318 351 340", false, 3, .27)
    + fold("M134 337Q204 317 257 341Q172 331 134 349M292 313Q345 285 363 293L363 303Q332 301 292 313", true, 3, .54)
    + panel(hem, "body", "trim") + seam("M123 351Q240 365 357 351M124 379Q240 389 355 379")
    + fold("M173 45Q188 100 240 98Q295 100 307 45Q275 80 240 79Q191 80 173 45", false, 3, .34)
    + panel(collar, "edge", "weave") + panel(back, "inside", "rib") + tag(40)
    + line("M195 35Q240 45 285 35", "#211711", 2, .44)
    + repeat(49, i => {
      const a = (i / 48) * Math.PI;
      const x = Math.cos(a), y = Math.sin(a);
      const d = `M${(240 + 48*x).toFixed(1)} ${(34 + 39*y).toFixed(1)}l${(13*x).toFixed(1)} ${(5 + 11*y).toFixed(1)}`;
      return line(d, "#271a0e", 1.35, .31);
    })
    + line("M179 39Q188 87 240 88Q292 87 301 39", "#fff8d8", 2, .46)
    + seam("M180 42Q192 91 240 91Q288 91 300 42");
  const tilt = thrift ? "translate(0 13) rotate(-3 240 210) scale(1 .94)" : stripes ? "translate(0 19) scale(1 .88)" : "";
  drawing(id, 480, 420, `<g transform="${tilt}">${both(armArt)}${bodyArt}</g>`);
}

function waistband(jeans = false) {
  const belt = "M82 24Q180 34 278 24L282 52Q180 62 78 52Z";
  const loop = "M111 25L120 26L118 58L109 58Z";
  return panel(belt, "edge")
    + seam("M84 27Q180 37 276 27M80 49Q180 59 280 49")
    + both(panel(loop, "bias") + seam("M112 28L118 28M110 55L117 56"), 360)
    + line("M193 30V54M153 40H180", "#1c1411", 1.6, .71)
    + button(179, 42, 7, jeans);
}

function pants(id: "trousers-new" | "trousers-thrift" | "jeans-thrift") {
  const jeans = id === "jeans-thrift", cargo = id === "trousers-thrift";
  const outer = jeans
    ? "Q62 118 61 170L50 304Q55 320 49 332L42 514Q37 531 42 544L39 568"
    : cargo
      ? "Q51 134 57 222L58 299Q54 319 61 334Q57 347 64 359L72 543Q68 555 76 570"
      : "Q55 105 50 198Q42 297 39 385L29 506Q29 524 24 566";
  const leg = jeans
    ? "Q90 577 149 572L153 532Q153 523 150 514L163 343Q160 332 164 316Q171 229 180 169"
    : cargo
      ? "Q116 577 155 571L162 562Q157 548 158 532L167 382Q179 346 170 335C175 327 175 263 180 178"
      : "Q87 578 162 574Q158 545 166 514C165 456 170 398 170 350Q174 229 180 173";
  const half = `M82 27L78 52${outer}${leg}L181 30Z`;
  const pocket = jeans
    ? seam("M77 98Q135 105 143 57M77 102Q140 109 147 58M82 76L109 77L108 95")
      + button(80, 99, 3) + button(142, 60, 3)
    : line("M107 54Q96 111 65 145", "#0b0807", 4, .65)
      + line("M109 55Q97 112 67 146", "#ede2c3", 1.1, .48);
  const pressed = fold("M121 56Q105 122 116 192L98 484L127 162L125 56M143 56Q123 134 149 229L141 127L153 57", false, 3, .56)
    + line("M124 56Q107 139 115 180L95 568M152 58Q134 116 144 147", "#050405", 1.9, .58)
    + line("M126 56Q109 139 117 180L97 568M154 59Q137 116 146 147", "#ebe5df", 1.1, .29)
    + seam("M29 559Q76 568 158 566");
  const worn = fold("M89 120Q151 202 112 311L74 336Q112 247 89 120M105 360L127 421L96 530Z", true, 6, .15)
    + fold("M68 294Q87 307 154 320Q115 321 68 294M123 345L162 326L164 317M76 355Q123 335 149 344L114 340", false, 3, .47)
    + fold("M76 326Q99 314 145 333L109 329M77 346Q116 327 145 334L114 336", true, 3, .26)
    + (jeans ? seam("M42 556Q81 563 149 561M142 566L155 340Q171 192 176 178M75 109L64 212L53 333L44 510") : "");
  const patch = "M54 182L128 187L124 283L56 278Z";
  const flap = "M52 181L131 186L130 211L93 218L51 209Z";
  const cargoPocket = shadow(patch) + panel(patch, "arm") + seam("M61 207V275L120 280L123 213M93 214V279")
    + panel(flap, "edge") + seam("M55 206L93 215L126 209") + button(94, 205, 5)
    + panel("M70 547Q114 556 159 548L155 572Q114 578 74 571Z", "body", "trim");
  const body = shadow(half) + panel(half, "crease") + pocket
    + fold("M79 112Q106 134 173 155L130 146Q99 132 79 112M92 164L151 154L177 165", false, 3, .25)
    + fold("M89 129L150 158L106 147M78 184Q132 165 163 170L136 176", true, 3, .1)
    + fold("M86 511Q114 526 154 516L149 531M78 547Q127 519 151 541L113 539", false, 3, .33)
    + (cargo || jeans ? worn : pressed) + (cargo ? cargoPocket : "");
  const fly = path("M162 54Q149 138 180 160Q208 143 197 55Z", "url(#body)", .36)
    + line("M180 46L179 166", "#130d09", 2, .8)
    + (jeans ? seam("M201 56L199 128Q198 147 180 151") : line("M201 56L199 128Q198 147 180 151", "#13110a", 1.3));
  drawing(id, 360, 600, both(body, 360) + fly + waistband(jeans));
}

function skirt() {
  const body = "M80 47L280 47C308 143 302 320 345 541Q298 581 180 573Q69 583 15 541C51 328 57 171 80 47Z";
  const pleats = repeat(17, i => {
    const t = (i - 8) / 8;
    const x = 180 + 19.4*t*8, y = 565 - 30*t*t + 4*Math.sin(i*4);
    const start = 180 + 11.5*8*t;
    return `<g transform="translate(${start} 48) skewX(${Math.atan((x-start)/(y-48))*180/Math.PI})">
      ${panel(`M-6 0H6Q6 123 9 ${y-48}Q-2 ${y-35} -10 ${y-48}Q-5 214 -6 0`, "bias")}
      ${line(`M-5 5Q-6 278 -10 ${y-49}`, "#2d0a0b", 1.5, .63)}
      ${line(`M-4 6Q-3 204 -8 ${y-49}`, "#ffdec4", .9, .42)}</g>`;
  });
  drawing("skirt-new", 360, 600, shadow(body) + panel(body) + pleats
    + panel("M83 25Q180 38 277 25L282 53Q180 69 78 53Z", "edge")
    + seam("M83 50Q180 66 277 50") + button(94, 42));
}

function tailoredSleeves(long: boolean, denim = false) {
  const sleeve = "M130 61Q101 63 88 99Q64 153 57 206C48 224 51 231 47 241Q36 266 30 336L83 350Q95 308 99 285Q108 265 109 234L132 158L156 139Z";
  const cuff = "M29 330L86 345L77 388Q54 386 20 372Z";
  const fabric = shadow(sleeve + cuff) + panel(sleeve, "arm")
    + seam("M92 102Q71 164 65 205M57 243L36 330")
    + fold("M102 104L84 223Q75 257 56 319L73 202Z", true, 6, .26)
    + fold("M56 218Q85 222 105 239L91 239Q79 222 56 218M52 242Q72 248 100 241L72 255M86 325Q53 296 48 299L78 313", false, 3, .29)
    + fold("M59 230Q87 221 96 246L84 235M48 263L91 251L78 261M58 321Q62 299 80 332", true, 3, .38)
    + panel(cuff, "bias") + seam("M30 334L83 348M23 370Q56 382 76 385")
    + (long ? repeat(3, i => button(37 + 2*i, 363 - 9*i, 4)) : button(33, 360, 5, !denim));
  return `<g transform="scale(1 ${long ? 1.17 : 1})">${both(fabric)}</g>`;
}

function shirt(denim: boolean) {
  const hem = denim ? "L362 366Q240 376 118 366" : "L363 348Q342 373 305 384C254 397 143 390 117 348";
  const body = `M188 36L292 36L356 58Q349 128 374 171L367 250L369 292${hem}L111 292L113 250L106 171Q131 128 124 58Z`;
  const back = "M190 26Q240 9 290 26L298 63L240 104L182 63Z";
  const collar = "M191 25L169 50L183 123L229 76Q191 57 191 25Z";
  const pocket = "M139 143L209 146L207 221L174 236L138 218Z";
  const flap = "M137 141L211 144L211 165L176 185L137 161Z";
  const patch = panel(pocket, "bias")
    + seam("M141 155L207 158M142 146L141 216L174 232L204 218L206 148")
    + (denim ? shadow(flap) + panel(flap, "edge") + seam("M139 158L176 181L209 162") + button(175, 166, 6) : "");
  const drape = both(seam("M127 59Q133 132 109 172")
    + fold("M111 165Q145 123 171 111L129 154L115 197M123 261Q124 246 147 243L118 283", false, 3, .34)
    + fold("M129 121Q156 94 167 97L125 153M123 296L186 256L138 302", true, 6, .32));
  const stitching = both(seam("M121 113L231 118M120 117L232 122M150 227L148 349M194 229L202 351")
    + seam("M117 250L130 234L132 342L117 345"))
    + panel("M115 344Q240 350 365 344L362 375Q240 386 118 375Z", "edge")
    + seam("M117 348Q240 355 363 348M120 372Q240 383 360 372");
  const placket = `M228 77L252 77L252 ${denim ? 380 : 390}H228Z`;
  const bottom = denim ? stitching : seam("M120 344Q148 385 240 385Q330 385 360 345");
  const item = tailoredSleeves(false, denim) + shadow(body) + panel(body)
    + drape + bottom + (denim ? both(patch) : patch)
    + panel(placket, "body") + seam(`M231 84V${denim ? 378 : 388}M249 84V${denim ? 378 : 388}`)
    + panel(back, "inside") + tag(34)
    + both(shadow(collar) + panel(collar, "bias") + seam("M172 51L185 117L224 76L204 58"))
    + repeat(6, i => button(240, 103 + i*52, denim ? 6 : 4.6, !denim));
  drawing(denim ? "denim-thrift" : "shirt-new", 480, 420, item);
}

function jacket(coat: boolean) {
  const front = coat
    ? "M199 35L122 65Q147 134 115 200L122 248L84 505Q143 519 254 513L255 262L216 80Z"
    : "M199 35L121 65Q148 139 114 198L126 248L109 433Q161 447 221 429Q248 395 249 342L249 255L210 68Z";
  const back = "M181 45Q240 11 299 45L311 205L240 301L169 205Z";
  const lapel = "M187 42L201 28L213 90L249 263Q200 190 144 114L183 101L149 92Z";
  const flap = "M133 301L209 309L206 334L130 325Z";
  const belt = "M119 237Q240 251 361 237L363 273Q240 288 117 273Z";
  const tail = "M242 258Q269 294 321 361L298 384L226 277Z";
  const sides = both(shadow(front) + panel(front)
    + seam(coat ? "M89 501Q144 514 238 510" : "M112 430Q170 444 218 426Q238 403 240 376")
    + fold("M125 211L160 233L127 227M139 261L207 244L135 270M145 403L161 335L160 398", false, 3, .34)
    + fold("M127 196L165 228L135 217M144 280L213 245L149 288", true, 3, .34)
    + line("M161 157Q190 222 177 299L164 421", "#28160e", 1, .43)
    + (coat ? seam("M123 205L218 168M147 379L196 294")
      + panel("M135 371L180 289L197 298L151 382Z", "bias")
      : shadow(flap) + panel(flap, "edge") + seam("M133 322L204 331")));
  const details = coat
    ? both(repeat(4, i => button(198, 184 + i*80, 8)))
      + shadow(belt) + panel(belt, "edge") + seam("M121 241Q240 255 359 241M121 270Q240 284 359 270")
      + shadow(tail) + panel(tail, "bias")
      + `<rect x="209" y="240" width="58" height="42" rx="5" fill="none" stroke="url(#horn)" stroke-width="7"/>`
      + line("M241 261H271", "#c7ad78", 4, .94)
    : panel("M277 168L341 156L343 170L280 182Z", "edge")
      + button(240, 261, 8) + button(240, 338, 8);
  const collar = both(shadow(lapel, .5) + panel(lapel, "bias")
    + seam("M200 34L156 90L195 100L150 116L240 246")
    + line("M154 92L196 103", "#210f0a", 2.5, .72));
  drawing(coat ? "coat-new" : "blazer-new", 480, 540, tailoredSleeves(true)
    + panel(back, "inside") + tag(48) + sides + collar + details);
}

mkdirSync("public/catalog", { recursive: true });
for (const id of ["cream-new", "cream-thrift", "black-new", "striped-thrift"] as const) sweater(id);
for (const id of ["trousers-new", "trousers-thrift", "jeans-thrift"] as const) pants(id);
skirt();
shirt(true);
shirt(false);
jacket(true);
jacket(false);
