// دار سيرة — منطق الصفحة: البطل، ومعرض الحكايات، والقصيدة، ومسودة الطلب.
import { fullVerses, path, scenes, smooth, sunFor } from "./ink/core.js";
import { moments, services, stories } from "./ink/stories.js";
import { PLAY, el, inkCanvas, still, threads, tintAll, tinted } from "./ink.js";
import { clock, drop, ownedBy, take, verseAt, verseInk } from "./player.js";
import { initExperience } from "./experience.js";
import { go, initShell } from "./shell.js";
import { openMayla } from "./mayla.js";
import { initStudio, WAYS } from "./studio.js";

const WHATSAPP = "https://wa.me/966532356547";
const lerp = (a, b, t) => a + (b - a) * t;
const $ = (selector, root = document) => root.querySelector(selector);
const toOrder = () => go("order");
const arabic = (n) => n.toLocaleString("ar-EG", { minimumIntegerDigits: 2, useGrouping: false });

tintAll();

// ═════════ البطل: صفحة ورق يُرسَم عليها من يميل ليظلّل الجالس جنبه ═════════
inkCanvas(
  $("#hero-ink"),
  (p, f, time) => {
    const { w, h } = p;
    const ground = h - Math.max(78, h * 0.2);
    const k = Math.min((w * 0.96) / 860, (ground - 34) / 590);
    const at = { x: w / 2 - 70 * k, y: ground, k };
    const pen = Math.max(0.55, Math.min(1.1, k * 1.5));
    const moving = time > 0;
    const lean = moving
      ? lerp(-0.13, 0.92, smooth(1.3, 5.6, time)) - 0.3 * smooth(8, 11, time) * (0.5 - 0.5 * Math.cos((time - 8) * 0.42))
      : 0.92;
    p.stroke(
      path(
        [
          [w + 6, ground + 3, 7 * pen],
          [w * 0.8, ground, 9 * pen],
          [w / 2, ground + 1, 10 * pen],
          [w * 0.2, ground + 2, 9 * pen],
          [-6, ground + 3, 7 * pen],
        ],
        7,
      ),
      smooth(0, 1, f),
    );
    const hand = p.hand(at, { time: moving ? time : 0 });
    hand.person({ x: 604, sit: 1, look: 0.2 }, moving ? smooth(0.5, 1.7, time) : 1);
    const man = hand.person({ x: 430, lean, mirror: true, look: -0.35 }, moving ? smooth(0.9, 2.3, time) : 1);
    const sun = sunFor(lean);
    const crown = { x: man.head.x, y: man.head.y - man.head.r * 0.9 };
    const foot = crown.x + ((crown.x - sun.x) * (764 - crown.y)) / Math.max(30, crown.y - sun.y);
    const lit = moving ? smooth(1.7, 3.4, time) : 1;
    hand.shade(
      [{ x: man.spine[2].x, y: 764 }, ...man.spine.slice(2, 8), { x: man.head.x, y: man.head.y }, crown, { x: foot, y: 764 }],
      foot,
      0.94 * lit,
    );
    // الشمس تبقى داخل الصفحة مهما قصرت
    const reach = Math.min(1, (crown.y - (760 - (ground - 58) / k)) / Math.max(1, crown.y - sun.y));
    hand.sun(crown.x + (sun.x - crown.x) * reach, crown.y + (sun.y - crown.y) * reach, 56, lit * smooth(0.2, 0.36, reach));
  },
  { seconds: 1.9, live: true, margin: "0px" },
);

// ═════════ شريط المواقف ═════════
{
  const run = $("#ticker");
  for (let copy = 0; copy < 2; copy++)
    moments.forEach(({ text }) => run.append(el("span", {}, text, el("i", { class: "dot" }))));
}

// ═════════ المعرض: كل موقف صفحة، وكل حكاية تُسمع ورسمها يكبر معها ═════════
const SIZE = [1.05, 0.95, 1.05, 1.05, 1.05, 1];
const heard = new Set();
const cards = [];
let playing = null; // { face, card }

// المشغّل الصغير: يظهر ما دامت حكاية تُسمع، ويبقى مع الزائر في كل الشاشات
const mini = {
  box: $("#mini"),
  title: $("#mini-title"),
  verse: $("#mini-verse"),
  bar: $("#mini-bar"),
  show(story) {
    this.title.textContent = story.title;
    this.verse.textContent = story.line;
    this.bar.style.setProperty("--at", "0");
    this.box.hidden = false;
  },
  hide() {
    this.box.hidden = true;
  },
};
$("#mini-stop").addEventListener("click", () => stop());
$("#mini-body").addEventListener("click", (event) => {
  if (!playing) return;
  event.preventDefault();
  go("stories", { target: playing.card.card });
});

function leaf(index) {
  const { text, faces } = moments[index];
  const shown = () =>
    playing && faces.includes(playing.face) ? playing.face : ([...faces].reverse().find((f) => heard.has(f)) ?? faces[0]);
  const canvas = el("canvas", { "aria-hidden": "true" });
  const sheet = el(
    "figure",
    { class: "sheet leaf-sheet", style: `--tilt: ${index % 2 ? 1.1 : -1.1}deg` },
    canvas,
    el("button", { type: "button", class: "leaf-art", tabindex: "-1", "aria-hidden": "true", onclick: () => toggle(shown()) }),
  );
  const say = el("div", { class: "leaf-say", "aria-live": "polite" });
  const buttons = faces.map((face) =>
    el(
      "button",
      { type: "button", class: "take", "aria-pressed": "false", "data-face": face, onclick: () => toggle(face) },
      el("i", { class: "play", html: PLAY }),
      el("span", {}, el("b", {}, stories[face].title), el("small", {}, stories[face].line)),
    ),
  );
  const card = el(
    "li",
    { class: "leaf", "data-r": "" },
    sheet,
    el("div", { class: "leaf-words" }, el("b", { class: "num" }, arabic(index + 1)), el("h3", {}, text), ...buttons, say),
  );

  const ink = inkCanvas(
    canvas,
    (p, f, time) => {
      const { w, h } = p;
      const ground = h * 0.82;
      const k = Math.min((w * 0.94) / 830, (ground - 22) / 640) * SIZE[index];
      const face = shown();
      const live = playing?.face === face;
      const t = live ? clock.t : heard.has(face) ? stories[face].end : -1;
      scenes[face](p.hand({ x: w / 2, y: ground, k }, { alpha: smooth(0.1, 0.8, f), open: 1, time: live ? time : 0 }), t);
    },
    { seconds: 1.6, live: () => !!playing && faces.includes(playing.face) },
  );
  return { index, faces, card, sheet, say, buttons, ink };
}

function setSay(card, face, verse) {
  const story = stories[face];
  if (verse >= 0) {
    const p = el("p", { class: "verse" });
    p.append(tinted(story.verses[verse].text));
    card.say.replaceChildren(p);
  } else if (heard.has(face) && !playing) {
    card.say.replaceChildren(
      el("a", { class: "moment-tell", href: "#order", onclick: () => order.set({ moment: card.index }) }, `${story.cta} ←`),
    );
  } else card.say.replaceChildren();
}

function stop(finished = false) {
  if (!playing) return;
  const { face, card } = playing;
  if (finished) heard.add(face);
  playing = null;
  card.buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
  card.sheet.classList.remove("playing");
  card.card.classList.remove("is-on");
  card.card.parentElement.classList.remove("has-playing");
  mini.hide();
  card.verse = -1;
  setSay(card, face, -1);
  card.ink.kick();
  if (ownedBy("gallery")) {
    clock.leave();
    drop("gallery");
  }
}

function toggle(face) {
  if (playing?.face === face) return stop();
  stop();
  const card = cards.find((c) => c.faces.includes(face));
  take("gallery", () => stop());
  playing = { face, card };
  card.verse = -2;
  card.buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.face === face)));
  card.sheet.classList.add("playing");
  card.card.classList.add("is-on");
  card.card.parentElement.classList.add("has-playing");
  mini.show(stories[face]);
  clock.begin(stories[face]);
  card.ink.kick();
  if (!ticking) requestAnimationFrame(tick);
}

let ticking = false;
let lastTick = 0;
function tick(now) {
  if (!playing) return void ((ticking = false), (lastTick = 0));
  ticking = true;
  requestAnimationFrame(tick);
  clock.tick(Math.min(0.5, lastTick ? (now - lastTick) / 1000 : 0));
  lastTick = now;
  const { face, card } = playing;
  const story = stories[face];
  const verse = clock.state.ended ? -1 : verseAt(story, clock.t);
  if (verse !== card.verse) {
    card.verse = verse;
    setSay(card, face, verse);
    mini.verse.textContent = verse >= 0 ? story.verses[verse].text : story.line;
  }
  mini.bar.style.setProperty("--at", Math.min(1, clock.t / story.end).toFixed(3));
  const { inked, shown } = verseInk(story.verses[verse], clock.t, smooth);
  card.say.style.setProperty("--inked", still ? 1 : inked.toFixed(3));
  card.say.style.setProperty("--shown", shown.toFixed(3));
  if (clock.state.ended || clock.state.failed) stop(clock.state.ended);
}

{
  const list = $("#moments");
  moments.forEach((_, index) => {
    const card = leaf(index);
    cards.push(card);
    list.append(card.card);
  });
}

// ═════════ القصيدة: أبيات «المَيلة» صدرًا وعجزًا ═════════
{
  const list = $("#couplets");
  for (let i = 0; i < fullVerses.length; i += 2) {
    const item = el("li", { "data-r": "", style: `--d: ${(i / 2) * 0.06}s` });
    for (const verse of [fullVerses[i], fullVerses[i + 1]]) {
      if (!verse) continue;
      const half = el("span");
      half.append(tinted(verse.text));
      item.append(half);
    }
    list.append(item);
  }
}

// خط السيرة بالحبر على أقسام الورق
threads();

// ═════════ المسارات: شرائح المناسبات تأخذك إلى مسودة الطلب ═════════
document.querySelectorAll("[data-chips]").forEach((box) => {
  moments.forEach((moment, index) => {
    if (moment.service !== box.dataset.chips) return;
    box.append(el("a", { class: "chip", href: "#order", onclick: () => order.set({ moment: index }) }, moment.text));
  });
});

// ═════════ مسودة الطلب: ثلاثة أسئلة تتحول إلى رسالة واتساب ═════════
const order = (() => {
  const state = { who: "", moment: null, story: "", kind: null, way: null };
  const draft = $("#draft");
  const send = $("#draft-send");
  const redo = $("#draft-redo");
  let edited = false;

  const compose = () => {
    const lines = ["السلام عليكم، أرغب بطلب قصيدة مُنشدة من دار سيرة."];
    if (state.who.trim()) lines.push(`لمن: ${state.who.trim()}`);
    if (state.moment === "other") lines.push("المناسبة: مناسبة أخرى");
    else if (state.moment !== null)
      lines.push(`المناسبة: ${moments[state.moment].text} (${services[moments[state.moment].service].name})`);
    if (state.kind) lines.push(`أفضّلها: ${state.kind}`);
    if (state.way) lines.push(`طريقة فتح الهدية: ${WAYS[state.way].name}`);
    lines.push(`الموقف: ${state.story.trim()}`);
    return lines.join("\n");
  };
  const link = () => (send.href = `${WHATSAPP}?text=${encodeURIComponent(draft.value)}`);
  const render = () => {
    if (!edited) draft.value = compose();
    link();
  };

  const group = (box, options, key) => {
    options.forEach(([value, label]) => {
      box.append(
        el(
          "button",
          {
            type: "button",
            class: "chip",
            role: "radio",
            "aria-checked": "false",
            "data-value": String(value),
            onclick: () => set({ [key]: state[key] === value ? null : value }),
          },
          label,
        ),
      );
    });
  };
  group($("#ask-moment"), [...moments.map((m, i) => [i, m.text]), ["other", "غيرها"]], "moment");
  group(
    $("#ask-kind"),
    [
      ["نبطية", "نبطية"],
      ["فصيحة", "فصيحة"],
      ["اختاروا لي", "اختاروا لي"],
    ],
    "kind",
  );

  const paint = () => {
    for (const [id, key] of [
      ["#ask-moment", "moment"],
      ["#ask-kind", "kind"],
    ])
      document.querySelectorAll(`${id} [role=radio]`).forEach((chip) => {
        chip.setAttribute("aria-checked", String(String(state[key]) === chip.dataset.value && state[key] !== null));
      });
  };

  function set(patch) {
    Object.assign(state, patch);
    paint();
    render();
  }

  $("#ask-who").addEventListener("input", (e) => set({ who: e.target.value }));
  $("#ask-story").addEventListener("input", (e) => set({ story: e.target.value }));
  draft.addEventListener("input", () => {
    edited = true;
    redo.hidden = false;
    link();
  });
  redo.addEventListener("click", () => {
    edited = false;
    redo.hidden = true;
    render();
  });
  render();
  return { set, state };
})();

// القلم واقف على ورقة الرسالة، ينتظر كلامك
inkCanvas(
  $("#letter-ink"),
  (p, f, time) => {
    const { w, h } = p;
    const y = h - 14;
    const tip = p.stroke(
      path(
        [
          [w - 13, -8, 6],
          [w - 11, y - 62, 8],
          [w - 19, y - 20, 8.5],
          [w - 52, y - 3, 8],
          [w * 0.58, y + 2, 7.5],
          [w * 0.34, y, 8],
          [w * 0.2, y - 1, 8.5],
        ],
        6,
      ),
      smooth(0, 1, f) * (0.985 + 0.015 * Math.sin(time)),
    );
    if (tip && f > 0.9) p.drip(tip.x, tip.y, 8.5 + (still ? 0 : Math.sin(time * 2.1) * 0.6));
  },
  { seconds: 1.7, live: true },
);

// ═════════ القصيدة الكاملة ═════════
document.querySelectorAll("[data-mayla]").forEach((button) =>
  button.addEventListener("click", () => {
    stop();
    openMayla({ onTell: toOrder });
  }),
);

// ═════════ استوديو الإهداء ═════════
initStudio({
  beforeOpen: () => stop(),
  onWant: (way) => {
    order.set({ way });
    toOrder();
  },
});

// ═════════ هيكل التطبيق ثم التجربة: الشاشات والتبويب، فالعتبة والظهور مع التمرير ═════════
initShell();
initExperience();
