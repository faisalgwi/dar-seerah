// «المَيلة»: قصيدة كاملة بالصوت والحبر. الخط ينزل من ذيل الشعار، ثم يرسم الحكاية بيتًا بيتًا.
import { fullTrack, fullVerses } from "./ink/core.js";
import { Mayla } from "./ink/engine.js";
import { el, freeze, still, tinted } from "./ink.js";
import { clock, drop, onState, take } from "./player.js";

const BACK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

let open = null;

export function openMayla({ onTell } = {}) {
  if (open) return;
  const opener = document.activeElement;
  const canvas = el("canvas", { "aria-hidden": "true" });
  const words = el("div", { class: "mayla-words", "aria-live": "polite" });
  const start = el("button", { type: "button", class: "mayla-drop" }, "ابدأ القصيدة");
  const pause = el("button", { type: "button", class: "mayla-tool" }, "وقفة");
  const sound = el("button", { type: "button", class: "mayla-tool" }, "اكتم الصوت");
  const bar = el("div", { class: "mayla-bar", hidden: true }, pause, sound);
  const again = el("button", { type: "button", class: "btn btn-soft" }, "اسمعها من جديد");
  const tell = el("button", { type: "button", class: "btn btn-fill" }, "احكِ لنا موقفك");
  const end = el(
    "div",
    { class: "mayla-end", hidden: true },
    el("p", {}, "وأنت، وش الموقف اللي ما تنساه؟"),
    el("div", {}, tell, again),
  );
  const home = el("button", { type: "button", class: "mayla-home", html: `${BACK}<span>رجوع للدار</span>` });
  const root = el(
    "div",
    { class: "mayla", role: "dialog", "aria-modal": "true", "aria-label": "قصيدة المَيلة كاملة", tabindex: "-1" },
    canvas,
    words,
    start,
    bar,
    end,
    home,
  );
  document.body.append(root);
  document.documentElement.classList.add("locked");
  freeze(true);
  root.focus({ preventScroll: true });

  let engine = null;
  let scene = { verse: -1, hint: false, done: false };
  let fallback = 0;

  const say = () => {
    const verse = fullVerses[scene.verse];
    if (verse) {
      const p = el("p", { class: "mayla-verse" });
      p.append(tinted(verse.text));
      words.replaceChildren(p);
    } else if (scene.hint) words.replaceChildren(el("p", { class: "mayla-hint" }, "ميّل الخطّ بإصبعك"));
    else words.replaceChildren();
  };
  const changed = (next) => {
    scene = next;
    say();
    const playing = clock.state.on && !scene.done;
    start.hidden = clock.state.on || scene.done;
    bar.hidden = !playing;
    end.hidden = !scene.done;
  };
  const offState = onState((state) => {
    pause.textContent = state.paused ? "كمّل" : "وقفة";
    sound.textContent = state.waiting ? "يجهّز الصوت…" : state.muted ? "شغّل الصوت" : "اكتم الصوت";
    changed(scene);
  });

  const begin = () => {
    take("mayla", close);
    engine?.restart(true);
    scene = { verse: -1, hint: false, done: false };
    clock.begin(fullTrack);
    changed(scene);
  };

  try {
    engine = new Mayla(canvas, root, clock, still, changed, true);
    engine.wake();
    engine.restart(true);
  } catch (error) {
    console.error("dar_ink_unavailable", error);
    canvas.remove();
    root.append(el("p", { class: "mayla-alert" }, "الرسم بالحبر غير متاح على هذا المتصفح. تسمع القصيدة وتقرأ أبياتها."));
    root.style.setProperty("--ground", "52%");
    root.style.setProperty("--inked", "1");
    start.style.left = "50%";
    start.style.top = "64%";
    let last = 0;
    const loop = (now) => {
      fallback = requestAnimationFrame(loop);
      clock.tick(Math.min(0.5, last ? (now - last) / 1000 : 0));
      last = now;
      const t = clock.t;
      const verse = clock.state.on ? fullVerses.findIndex((v) => t >= v.from - 0.05 && t < v.to + 0.4) : -1;
      const done = clock.state.ended;
      if (verse !== scene.verse || done !== scene.done) changed({ verse, hint: false, done });
    };
    fallback = requestAnimationFrame(loop);
  }

  start.addEventListener("click", begin);
  again.addEventListener("click", begin);
  pause.addEventListener("click", () => (clock.state.paused ? clock.resume() : clock.rest()));
  sound.addEventListener("click", () => {
    if (clock.state.paused) clock.resume();
    else clock.toggle();
  });
  tell.addEventListener("click", () => {
    close();
    onTell?.();
  });
  home.addEventListener("click", () => close());
  const onKey = (e) => e.key === "Escape" && close();
  window.addEventListener("keydown", onKey);

  function close() {
    if (!open) return;
    open = null;
    cancelAnimationFrame(fallback);
    window.removeEventListener("keydown", onKey);
    offState();
    engine?.destroy();
    clock.leave();
    drop("mayla");
    root.remove();
    document.documentElement.classList.remove("locked");
    freeze(false);
    if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
  }
  open = { close };
  changed(scene);
}
