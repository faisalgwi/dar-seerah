// استوديو الإهداء: ثلاث طرق لفتح الهدية، ومعاينتها بعين المستلم.
import { path, scenes, smooth } from "./ink/core.js";
import { moments, stories } from "./ink/stories.js";
import { el, freeze, inkCanvas, still, tinted } from "./ink.js";
import { clock, drop, take, verseAt, verseInk } from "./player.js";

export const WAYS = {
  envelope: { name: "ظرف يُفكّ ختمه", line: "ختم الدار ينكسر، وتطلع منه كلمتك", sings: 1500, gone: 3300 },
  door: { name: "باب دار ينفتح", line: "ينفتح الباب ويدخل على حكايته", sings: 1100, gone: 2900 },
  lines: { name: "خطّان يلتقيان", line: "خطّك وخطّه، يلتقيان في رسمة واحدة", sings: 1500, gone: 3200 },
};
const ORDER = ["envelope", "door", "lines"];
const INK = "#502C61";
let uid = 0;

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const label = (text, size) =>
  `<div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:grid;place-items:center;text-align:center;font:600 ${size}px/1.5 'IBM Plex Sans Arabic',sans-serif;color:${INK};overflow:hidden;padding:0 8px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%">${escape(text)}</span></div>`;

function envelope(text) {
  const id = ++uid;
  const seal = `<circle cx="150" cy="132" r="30" fill="${INK}"/><circle cx="150" cy="132" r="25.5" fill="none" stroke="#C4AFCE" stroke-width="1" opacity=".7"/><image href="identity/logo-white.svg" x="131.5" y="114.5" width="37" height="35"/>`;
  const edge = `M150 96 L146 110 L154 122 L145 134 L153 146 L148 170`;
  return `<svg viewBox="0 0 300 210" role="img" aria-label="ظرف مختوم بختم الدار">
  <defs>
    <clipPath id="ea${id}"><path d="${edge} L108 170 L108 96 Z"/></clipPath>
    <clipPath id="eb${id}"><path d="${edge} L192 170 L192 96 Z"/></clipPath>
  </defs>
  <rect x="6" y="34" width="288" height="170" rx="7" fill="#E4D9E8" stroke="${INK}" stroke-width="3"/>
  <path class="g-part g-flap-back" d="M8 36 L150 138 L292 36 Z" fill="#D9CCE0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g class="g-part g-card">
    <rect x="34" y="46" width="232" height="150" rx="5" fill="#FFFDF9" stroke="${INK}" stroke-width="2.4"/>
    <foreignObject x="38" y="52" width="224" height="72">${label(text, 23)}</foreignObject>
  </g>
  <path d="M6 199 L6 42 Q6 36 11 39 L150 138 L289 39 Q294 36 294 42 L294 199 Q294 204 289 204 L11 204 Q6 204 6 199 Z" fill="#EFE8F2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 201 L120 117 M290 201 L180 117" stroke="${INK}" stroke-width="2" opacity=".3" fill="none" stroke-linecap="round"/>
  <path class="g-part g-flap-top" d="M8 36 L150 138 L292 36 Z" fill="#D9CCE0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g class="g-part g-seal-a" clip-path="url(#ea${id})">${seal}</g>
  <g class="g-part g-seal-b" clip-path="url(#eb${id})">${seal}</g>
</svg>`;
}

function door(text) {
  const id = ++uid;
  const teeth = Array.from({ length: 11 }, (_, i) => `L${i * 30 - 15} 14 L${i * 30} 40`).join(" ");
  const leaf = (x, side) => {
    const studs = [118, 188, 258]
      .flatMap((y) => [x + 14, x + 39, x + 64].map((cx) => `<circle cx="${cx}" cy="${y}" r="2.6" fill="#C4AFCE"/>`))
      .join("");
    const ring = side === "r" ? x + 12 : x + 66;
    return `<g class="g-part g-leaf-${side}">
      <rect x="${x}" y="96" width="78" height="234" fill="${INK}"/>
      <rect x="${x}" y="96" width="78" height="234" fill="url(#dp${id})" opacity=".42"/>
      <path d="M${x} 153 h78 M${x} 223 h78 M${x} 293 h78" stroke="#C4AFCE" stroke-width="2" opacity=".8"/>
      ${studs}
      <circle cx="${ring}" cy="212" r="6.5" fill="none" stroke="#F3EFEA" stroke-width="2.4"/>
      <rect x="${x}" y="96" width="78" height="234" fill="none" stroke="${INK}" stroke-width="3"/>
    </g>`;
  };
  return `<svg viewBox="0 0 300 334" role="img" aria-label="باب دار نجدي">
  <defs>
    <pattern id="dp${id}" width="52" height="52" patternUnits="userSpaceOnUse"><image href="identity/tile-lav.svg" width="52" height="52"/></pattern>
    <radialGradient id="dg${id}" cx="50%" cy="58%" r="70%"><stop offset="0" stop-color="#FFFDF9"/><stop offset=".65" stop-color="#F3EAF4"/><stop offset="1" stop-color="#D9C8E2"/></radialGradient>
  </defs>
  <path d="M0 40 ${teeth} L300 40 L300 332 L0 332 Z" fill="#E4D9E8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M105 80 l9 -15 l9 15 Z M141 80 l9 -15 l9 15 Z M177 80 l9 -15 l9 15 Z" fill="${INK}"/>
  <rect x="72" y="96" width="156" height="236" fill="#3B1F49"/>
  <g class="g-part g-glow">
    <rect x="72" y="96" width="156" height="236" fill="url(#dg${id})"/>
    <foreignObject x="76" y="150" width="148" height="100">${label(text, 21)}</foreignObject>
  </g>
  ${leaf(150, "r")}
  ${leaf(72, "l")}
  <rect x="68" y="92" width="164" height="240" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-6 332 H306" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
</svg>`;
}

/** رسم الهدية المغلقة. يعيد العنصر ودالة تفتحه. */
export function giftArt(way, text, always = false) {
  if (way === "lines") {
    const canvas = el("canvas", { "aria-hidden": "true" });
    const box = el("div", { class: "gift-art g-lines", role: "img", "aria-label": "خطّان يقتربان" }, canvas, el("span", {}, text));
    let openedAt = -1;
    let clockNow = 0;
    const ink = inkCanvas(
      canvas,
      (p, f, time) => {
        clockNow = time;
        const { w, h } = p;
        const s = w / 300;
        const o = openedAt < 0 ? 0 : still ? 1 : smooth(0, 1.5, time - openedAt);
        const sway = still || o > 0 ? 0 : Math.sin(time * 1.3) * 3 * s;
        const meet = { x: w / 2, y: h * 0.6 };
        const pen = Math.max(0.55, s * 1.05);
        // الخطّان يبدآن بريشة رفيعة ثم يمتلئان، كأن القلم نزل للتو على الورق
        const left = path(
          [
            [w * 0.03, h * 0.74, 2.5 * pen],
            [w * 0.12, h * 0.7, 8.5 * pen],
            [w * 0.26, h * 0.52, 10 * pen],
            [w * 0.38, h * 0.63 + sway, 9 * pen],
            [meet.x - 4 * s, meet.y, 8 * pen],
          ],
          5,
        );
        const right = path(
          [
            [w * 0.97, h * 0.44, 2.5 * pen],
            [w * 0.88, h * 0.49, 8.5 * pen],
            [w * 0.74, h * 0.7, 10 * pen],
            [w * 0.62, h * 0.56 - sway, 9 * pen],
            [meet.x + 4 * s, meet.y, 8 * pen],
          ],
          5,
        );
        const reach = (0.74 + 0.26 * o) * smooth(0, 1, f);
        const a = p.stroke(left, reach);
        const b = p.stroke(right, reach);
        if (o < 1) {
          if (a) p.drip(a.x, a.y, 7.5 * pen);
          if (b) p.drip(b.x, b.y, 7.5 * pen);
        }
        if (o > 0.7) {
          const grow = smooth(0.7, 1, o);
          p.glow(meet.x, meet.y, 70 * s * grow, "80,44,97", 0.3 * grow);
          p.dot(meet.x, meet.y, 15 * pen * grow, 0.3, 1);
        }
      },
      { seconds: 1.2, live: () => openedAt < 0 || clockNow - openedAt < 2, margin: "0px", always },
    );
    return {
      node: box,
      open() {
        openedAt = clockNow;
        box.classList.add("opening");
        ink.kick();
      },
    };
  }
  const box = el("div", { class: "gift-art", html: way === "door" ? door(text) : envelope(text) });
  if (text) box.append(el("span", { class: "g-greet" }, text));
  return { node: box, open: () => box.classList.add("opening") };
}

export function initStudio({ beforeOpen, onWant }) {
  const $ = (id) => document.getElementById(id);
  const state = { way: "envelope", to: "", from: "", note: "", face: "laughter" };
  const stage = $("stage");
  const cap = $("stage-cap");
  const ways = $("ways");
  const line = $("way-line");
  const select = $("gift-face");

  for (const { text, faces } of moments) {
    const group = el("optgroup", { label: text });
    faces.forEach((face) => group.append(el("option", { value: face }, stories[face].title)));
    select.append(group);
  }
  select.value = state.face;

  const buttons = ORDER.map((way) => {
    const art = giftArt(way, "");
    const button = el(
      "button",
      { type: "button", class: "way", role: "radio", "aria-checked": "false", onclick: () => set({ way }) },
      el("i", {}, art.node),
      WAYS[way].name,
    );
    ways.append(button);
    return button;
  });

  const greeting = () => (state.to.trim() ? `إلى ${state.to.trim()}` : "هدية لك");
  let drawn = "";
  const render = () => {
    buttons.forEach((b, i) => b.setAttribute("aria-checked", String(ORDER[i] === state.way)));
    line.textContent = WAYS[state.way].line;
    cap.textContent = `نموذج من أعمال الدار: ${stories[state.face].title}`;
    const key = `${state.way}|${greeting()}`;
    if (key === drawn) return;
    drawn = key;
    const art = giftArt(state.way, greeting());
    stage.replaceChildren(art.node);
  };
  function set(patch) {
    Object.assign(state, patch);
    render();
  }

  $("gift-to").addEventListener("input", (e) => set({ to: e.target.value }));
  $("gift-from").addEventListener("input", (e) => set({ from: e.target.value }));
  $("gift-note").addEventListener("input", (e) => set({ note: e.target.value }));
  select.addEventListener("change", () => set({ face: select.value }));
  const see = () => {
    beforeOpen?.();
    openGift({ ...state, greeting: greeting() }, onWant);
  };
  $("gift-see").addEventListener("click", see);
  stage.parentElement.addEventListener("click", see);
  stage.parentElement.style.cursor = "pointer";
  $("gift-want").addEventListener("click", () => onWant?.(state.way));
  render();
}

const CLOSE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

function openGift(gift, onWant) {
  const opener = document.activeElement;
  const way = WAYS[gift.way];
  const story = stories[gift.face];
  const art = giftArt(gift.way, gift.greeting, true);
  const shut = el(
    "button",
    { type: "button", class: "gift-shut", "aria-label": "افتح الهدية" },
    el("span", { class: "sheet gift-mat" }, art.node),
    el("span", { class: "gift-touch" }, "المسها تنفتح"),
  );
  const x = el("button", { type: "button", class: "gift-x", html: `${CLOSE}<span>ارجع للاستوديو</span>` });
  const root = el(
    "div",
    { class: "gift", role: "dialog", "aria-modal": "true", "aria-label": "معاينة الهدية بعين المستلم", tabindex: "-1" },
    x,
    shut,
  );
  document.body.append(root);
  document.documentElement.classList.add("locked");
  freeze(true);
  shut.focus({ preventScroll: true });

  const timers = [];
  let raf = 0;
  let closed = false;
  let ink = null;
  let verse = -2;
  let done = false;

  const verseBox = el("p", { class: "verse" });
  const replay = el("button", { type: "button", class: "btn btn-ghost" }, "أعد الاستماع");
  const want = el("button", { type: "button", class: "btn btn-paper" }, "أبيها بهذي الطريقة");

  const sing = () => {
    if (closed) return;
    done = false;
    verse = -2;
    take("gift", close);
    clock.begin(story);
    ink?.kick();
    if (!raf) raf = requestAnimationFrame(loop);
  };
  let last = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    clock.tick(Math.min(0.5, last ? (now - last) / 1000 : 0));
    last = now;
    const current = clock.state.ended ? -1 : verseAt(story, clock.t);
    if (current !== verse) {
      verse = current;
      verseBox.replaceChildren(current >= 0 ? tinted(story.verses[current].text) : "");
    }
    const { inked, shown } = verseInk(story.verses[current], clock.t, smooth);
    verseBox.style.setProperty("--inked", still ? 1 : inked.toFixed(3));
    verseBox.style.setProperty("--shown", shown.toFixed(3));
    if (clock.state.ended && !done) {
      done = true;
      replay.hidden = false;
    }
  };

  const reveal = () => {
    if (closed) return;
    const canvas = el("canvas", { "aria-hidden": "true" });
    replay.hidden = true;
    const open = el(
      "div",
      { class: "gift-open" },
      el(
        "div",
        {},
        el("h2", { class: "gift-to" }, gift.greeting),
        gift.note.trim() && el("p", { class: "gift-note" }, gift.note.trim()),
        gift.from.trim() && el("p", { class: "gift-from" }, `من ${gift.from.trim()}`),
      ),
      el("div", { class: "sheet gift-plate" }, canvas),
      el(
        "div",
        { class: "gift-under" },
        verseBox,
        el("div", { class: "gift-bar" }, replay, want),
        el("p", { class: "note" }, "هذه معاينة بمقتطف من أعمالنا، وليست رابط تسليم. رابط هديتك الخاص نجهّزه لك بعد التنسيق."),
      ),
    );
    shut.replaceWith(open);
    ink = inkCanvas(
      canvas,
      (p, f, time) => {
        const { w, h } = p;
        const k = Math.min((w * 0.93) / 830, (h - 26) / 650);
        const playing = clock.track === story && clock.state.on;
        const t = playing ? clock.t : done ? story.end : -1;
        scenes[gift.face](p.hand({ x: w / 2, y: h - 14, k }, { alpha: smooth(0, 0.8, f), open: 1, time }), t);
      },
      { seconds: 1.4, live: true, margin: "0px", always: true },
    );
  };

  shut.addEventListener(
    "click",
    () => {
      if (navigator.userActivation?.isActive) navigator.vibrate?.(18);
      shut.classList.add("opening");
      art.open();
      timers.push(setTimeout(sing, still ? 0 : way.sings));
      timers.push(setTimeout(() => shut.classList.add("gone"), still ? 0 : way.gone - 500));
      timers.push(setTimeout(reveal, still ? 50 : way.gone));
    },
    { once: true },
  );
  replay.addEventListener("click", sing);
  want.addEventListener("click", () => {
    close();
    onWant?.(gift.way);
  });
  x.addEventListener("click", () => close());
  const onKey = (e) => e.key === "Escape" && close();
  window.addEventListener("keydown", onKey);

  function close() {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey);
    clock.leave();
    drop("gift");
    root.remove();
    document.documentElement.classList.remove("locked");
    freeze(false);
    if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
  }
}
