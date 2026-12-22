import { get } from "./dom";

// A small, self-contained SVG habitat. No artwork from submissions runs here.
export function startRide() {
  const box = get("#habitat");
  const spokes = Array.from({length: 12}, (_,i) =>
    `<path d="M0 0V-68" transform="rotate(${i*30})" stroke="#32655c" stroke-width="2"/>`).join("");
  box.innerHTML = `<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="reserve"><path d="M0 445Q45 215 157 92Q210 37 316 -12H830V445Z"/></clipPath>
    <linearGradient id="air" x2="0" y2="1"><stop stop-color="#79ddd3"/><stop offset="1" stop-color="#e1f5b8"/></linearGradient>
    <pattern id="screen" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" stroke="#165c56" opacity=".14" stroke-width="1.3" fill="none"/></pattern>
    <pattern id="road" width="90" height="12" patternUnits="userSpaceOnUse"><path d="M0 6H48" stroke="#fff7c7" stroke-width="5"/></pattern>
    <g id="plant"><path d="M0 0Q-56-20-54-95Q-6-84 0 0Z"/><path d="M0 0Q-19-85 22-128Q56-77 0 0Z"/><path d="M0 0Q14-67 72-72Q68-22 0 0Z"/><path d="M0 0Q-70 4-85-37Q-36-46 0 0Z"/><path d="M0 0l-38-68M0 0l18-93M0 0l46-50" stroke="#0c453e" fill="none" stroke-width="3"/></g>
    <g id="wheel"><circle r="77" stroke-width="11" fill="#c9fbce" fill-opacity=".32"/><circle r="69" stroke="#fff4c4" stroke-width="6" fill="none"/>${spokes}<circle r="9" fill="#fff6cf" stroke-width="4"/><path d="M-69 19a71 71 0 0 0 38 45" stroke="#ff8953" stroke-width="4" fill="none"/></g>
    <path id="cloud" d="M0 0Q4-16 29-15C33-47 84-53 95-20Q125-27 136 0Z"/>
    <path id="bird" d="M0 0q12-2 19 8Q26-3 42-4" stroke="#135147" fill="none" stroke-width="4" stroke-linecap="round"/>
  </defs>
  <g clip-path="url(#reserve)">
    <path fill="url(#air)" d="M0 0h800v420H0z"/><path fill="url(#screen)" d="M0 0h800v420H0z"/>
    <g fill="#ffdf66"><circle cx="534" cy="133" r="108"/><circle cx="534" cy="133" r="120" fill="none" stroke="#fff9c4" stroke-dasharray="2 9" stroke-width="5"/></g>
    <g fill="#fffde5"><use href="#cloud" transform="translate(115 153) scale(1.26)"/><use href="#cloud" transform="translate(512 180) scale(1.2)"/><use href="#cloud" transform="translate(638 75) scale(.8)"/></g>
    <use href="#bird" transform="translate(264 68) scale(.68)"/><use href="#bird" transform="translate(220 92) scale(.46)"/><use href="#bird" transform="translate(594 63) scale(.68)"/>
    <path d="M0 244L119 186Q169 136 216 180L338 258L520 219Q599 199 650 146Q681 116 739 150L824 194V370H0" fill="#67bfa1"/>
    <path d="M0 236Q95 150 239 234T541 229T850 220V384H0Z" fill="#369581"/>
    <path d="M0 275Q123 209 224 281T475 278Q598 201 816 222V392H0Z" fill="#127263"/>
    <g stroke="#0a3c35" fill="none" stroke-width="3"><path d="M87 24Q251 171 414-17M577-8Q710 92 821 74"/></g>
    <g stroke="#0b473b" stroke-width="3" stroke-linejoin="round" transform="translate(196 80)">
      <path d="M0 0v15" stroke-width="5"/><rect x="-24" y="13" width="48" height="37" rx="9" fill="#ff7956"/><path d="M-24 20h48v17h-48z" fill="#fff8c8"/><path d="M-8 20v16m16-16v16"/></g>
    <g transform="translate(678 238) rotate(-8)" stroke="#103b35" stroke-width="4" stroke-linejoin="round">
      <path fill="#ffc454" d="M12 35L19-130H51L66 40Z"/>
      <path fill="#b85927" stroke="none" d="M20-95l22 7 1 19-25 6zm33 39-23 13 5 19 22 2zm-35 43L42 3 28 25 15 14Z"/>
      <path d="M24-147l-4-21m20 22 4-24" stroke-width="7"/><circle cx="19" cy="-169" r="6" fill="#87472b"/><circle cx="44" cy="-171" r="6" fill="#87472b"/>
      <path fill="#ffbd44" d="M43-140q14-19 34-10-7 21-28 22M16-141q-19-18-32-11 5 20 29 23"/>
      <path fill="#ffd062" d="M-22-113l29-28c26-24 59 4 44 29L33-88q-13 9-47 4Z"/>
      <rect x="-38" y="-116" width="56" height="34" rx="17" fill="#ffe4b1"/><circle cx="20" cy="-127" r="5" fill="#103b35"/>
      <path d="M-26-106l1 3m-3 13q9 2 12-4" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M0 295q63-37 135-17V364H0M558 330q62-63 116-37 31-72 95-51l43-22v175H591" fill="#71b858"/>
    <g fill="#21825b"><use href="#plant" transform="translate(685 321) scale(.94)"/><use href="#plant" transform="translate(150 328) scale(.9)"/></g>
    <g fill="#9bd862"><use href="#plant" transform="translate(782 332) scale(1.45)"/><use href="#plant" transform="translate(611 345) scale(.68)"/></g>
    <path d="M0 335h820v75H0" fill="#c6ec70"/><path d="M0 362h820v60H0" fill="#f3be70"/><path d="M0 358h800" stroke="#504d2e" stroke-width="4"/>
    <path d="M0 363h800" stroke="#ffe6a6" stroke-width="5"/><rect id="stripes" x="-10" y="397" width="935" height="12" fill="url(#road)"/>
    <ellipse cx="394" cy="388" rx="225" ry="9" fill="#a96841" opacity=".55"/>
  </g>
  <g stroke="#092f30" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="5">
    <g transform="translate(260 309)"><use class="spin" href="#wheel"/></g>
    <g transform="translate(527 309)"><use class="spin" href="#wheel"/></g>
    <path d="M260 309l140-25a26 26 0 1 1 0 50Z" stroke-width="4" fill="#113f3a"/>
    <path d="M397 309L350 199M260 309L358 220L496 204L397 309H260M527 309L483 163L464 159" stroke-width="16"/>
    <path d="M397 309L350 199M260 309L358 220L496 204L397 309H260M527 309L483 163L464 159" stroke="#ff6f3c" stroke-width="8"/>
    <path d="M371 197q-36 16-64 2v-13h64Z" fill="#96503c"/>
    <path d="M186 266a86 86 0 0 1 143-10m145-16a86 86 0 0 1 135 41" stroke-width="11"/>
    <path d="M186 266a86 86 0 0 1 143-10m145-16a86 86 0 0 1 135 41" stroke-width="5" stroke="#ffd459"/>
    <circle cx="397" cy="309" r="19" fill="#fffad9"/>
    <g transform="translate(397 309)"><path id="cranks" d="M-33 0H33" stroke-width="8"/></g><circle cx="397" cy="309" r="5" fill="#ffb133"/>
    <g id="backleg"><path stroke-width="22"/><path stroke-width="13" stroke="#ea8624"/><g><path d="M-14 6h33" stroke-width="9"/><path d="M-10-14q12-3 30 8l-3 6h-34l2-14Z" fill="#ffa534"/></g></g>
    <g id="cyclist">
      <path d="M314 150q-52 0-85-25l22 34-26 7q24 25 82 17" fill="#244d4c"/>
      <path d="M360 151q-11-48 3-68l45 10q-9 25 7 56c12 49-52 84-102 50q-32-21-48-50 41 6 95 2Z" fill="#fffdee"/>
      <path d="M302 176q44 42 106-4c-14 40-71 54-106 4Z" fill="#b5dcd0" stroke="none"/>
      <path d="M367 114l-12-39q15-44 59-23 24 11 20 48c-12 21-49 29-67 14Z" fill="#fffef0"/>
      <path d="M410 91q112-18 174 12c6 3 5 13-3 17-40 21-77 45-131 14q-30-14-40-43Z" fill="#ff9438"/>
      <path d="M410 91c41-20 148-8 175 13l-4 9-159-9Z" fill="#ffdc60"/>
      <path d="M449 93l69 3" stroke="#fff8be" stroke-width="4"/>
      <path d="M453 120q45 28 100-2" stroke="#fff0a6" stroke-width="4"/>
      <circle cx="400" cy="80" r="10" fill="#0c3832" stroke="none"/><circle cx="403" cy="76" r="3" fill="white" stroke="none"/>
      <ellipse cx="385" cy="101" rx="10" ry="5" stroke="none" fill="#ffad7d"/>
      <path d="M346 82c-8-45 22-69 61-55q22 5 29 26l21 3q7 2 5 8l-46 2q-38 0-70 16Z" fill="#ff6f3c"/>
      <path d="M359 66q2-23 22-29m9-12q20 13 21 39" stroke="#ffdb65" stroke-width="7"/>
      <path d="M356 116q-44 5-68-15l-51-4 18 16-14 11q41-3 56 5 31 14 66 6" fill="#ff6d3e"/>
      <path d="M354 112q25 12 55 4l7 18q-38 11-65-5Z" fill="#ff693a"/>
      <path d="M312 140c19-13 36-8 59 4q47 28 93 10l14 13q-85 38-133 15l-17-14" fill="#fffdf1"/>
      <path d="M383 162q33 17 71 3" stroke="#9bc9bb" stroke-width="4"/>
    </g>
    <g id="frontleg"><path stroke-width="22"/><path stroke-width="13" stroke="#ffb431"/><g><path d="M-16 6h37" stroke-width="9"/><path d="M-12-14q19-5 36 8l-3 6h-39l3-14Z" fill="#ffb431"/></g></g>
    <path d="M479 164l23-5" stroke-width="10"/><path fill="#ffd84c" d="M485 157q6-21 20-4Z"/>
    <g id="sound" stroke-width="4"><path d="M499 139l-1-10m13 15 8-8m-35 6-7-7"/></g>
    <g id="passenger" transform="translate(558 187)">
      <path d="M-20 17Q-29-28 5-28Q28-30 26-8q26 7 9 25Z" fill="#c88448"/>
      <circle cx="-11" cy="-23" r="7" fill="#d89456"/><circle cx="12" cy="-12" r="3" fill="#14352f"/>
      <path d="M20-5q6 11 15 4" stroke-width="4"/>
    </g>
    <path fill="#ffc950" d="M510 192H610l-14 40h-74Z"/>
    <path d="M526 209h71m-61-14 6 35m16-35 1 35m21-35-4 35" stroke-width="3"/>
    <path d="M507 188h107v10H507Z" fill="#fff0af"/>
    <g stroke="#fffde3" stroke-width="4"><path d="M140 194h60m-35 15h45m-56 86h16m435 33h40"/></g>
  </g>
  <use href="#plant" transform="translate(90 412) scale(1.4)" fill="#1c785a"/>
  <use href="#plant" transform="translate(11 436) scale(1.22)" fill="#63b556"/>
  <use href="#plant" transform="translate(165 453) scale(.95)" fill="#0e483d"/>
  <use href="#plant" transform="translate(787 436) scale(1.45)" fill="#0b5546"/>
  <use href="#plant" transform="translate(707 454) scale(.9)" fill="#62ad50"/>
  </svg>`;

  const motion = get("#motion", HTMLButtonElement);
  const wheels = box.querySelectorAll(".spin");
  const stripes = get("#stripes", SVGElement);
  const cranks = get("#cranks", SVGElement);
  const cyclist = get("#cyclist", SVGElement);
  const passenger = get("#passenger", SVGElement);
  const sound = get("#sound", SVGElement);
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = media.matches, time = 0.45, last = 0, boost = 0;
  let audio: AudioContext | undefined;

  function toggle(value: boolean) {
    paused = value;
    motion.textContent = paused ? "▶" : "Ⅱ";
    motion.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
  }
  toggle(paused);
  motion.onclick = () => toggle(!paused);
  media.onchange = e => toggle(e.matches);
  get("#bell", HTMLButtonElement).onclick = () => {
    boost = 1;
    if (!window.AudioContext) return;
    audio ||= new AudioContext();
    void audio.resume();
    for (const delay of [0, 0.14]) {
      const start = audio.currentTime + delay;
      const note = audio.createOscillator(), gain = audio.createGain();
      note.frequency.value = delay ? 1568 : 1318;
      gain.gain.setValueAtTime(0.065, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      note.connect(gain).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.72);
    }
  };
  function leg(id: "frontleg" | "backleg") {
    const outline = get("#" + id + " > path:first-child", SVGPathElement);
    const fill = get("#" + id + " > path:nth-child(2)", SVGPathElement);
    const shoe = get("#" + id + " > g", SVGGElement);
    return (angle: number, x: number, y: number) => {
      const footX = 397 + 33*Math.cos(angle), footY = 309 + 33*Math.sin(angle);
      const distance = Math.hypot(footX-x, footY-y);
      const offset = Math.sqrt(Math.max(0, 86**2-distance**2/4));
      const kneeX = (x+footX)/2 + offset*(footY-y)/distance;
      const kneeY = (y+footY)/2 - offset*(footX-x)/distance;
      for (const node of [outline, fill]) node.setAttribute("d", `M${x} ${y}L${kneeX} ${kneeY}L${footX} ${footY-8}`);
      shoe.setAttribute("transform", `translate(${footX} ${footY-5})`);
    };
  }

  const backLeg = leg("backleg");
  const frontLeg = leg("frontleg");

  function draw() {
    const bob = 2*Math.sin(2*time);
    const distance = time*135;
    stripes.setAttribute("transform", `translate(${-distance%90} 0)`);
    for (const wheel of wheels) wheel.setAttribute("transform", `rotate(${distance/82*180/Math.PI})`);
    cranks.setAttribute("transform", `rotate(${time*180/Math.PI})`);
    cyclist.setAttribute("transform", `translate(0 ${bob})`);
    passenger.setAttribute("transform", `translate(558 ${187+bob-boost*7})`);
    backLeg(time+Math.PI, 361, 195+bob);
    frontLeg(time, 353, 197+bob);
  }
  function tick(now: number) {
    const dt = Math.min((now-last)/1000, 0.06);
    last = now;
    if (!paused && !document.hidden && box.getBoundingClientRect().bottom > 0) {
      time += dt*(1.9+boost*5);
      draw();
    }
    sound.setAttribute("opacity", String(Math.min(1,boost*4)));
    boost = Math.max(0,boost-dt*.8);
    requestAnimationFrame(tick);
  }
  draw();
  requestAnimationFrame(tick);
}
