// تجربة الدار: العتبة (باب يُفتح)، وظهور العناصر مع التمرير، وانزياح اللوحات، وضوء المصباح.
import { n as LOGO_PATHS, t as LOGO_BOX } from "./ink/marks.js";
import { el, freeze, still, tinted } from "./ink.js";

const root = document.documentElement;

/** الشعار المعتمد كما هو، مسارًا مسارًا (للكتابة في العتبة، وللعلامة المائية بخط خارجي). */
export function logoSVG(className = "") {
  const paths = Object.values(LOGO_PATHS)
    .map((d, i) => `<path d="${d}" pathLength="1" fill-rule="evenodd" style="--i:${i}"/>`)
    .join("");
  return `<svg class="${className}" viewBox="${LOGO_BOX}" role="img" aria-label="دار سيرة">${paths}</svg>`;
}

function reveals() {
  const items = document.querySelectorAll("[data-r]");
  if (still || !("IntersectionObserver" in window)) return items.forEach((item) => item.classList.add("seen"));
  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("seen");
        watch.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -9% 0px", threshold: 0.12 },
  );
  items.forEach((item) => watch.observe(item));
}

function parallax() {
  if (still) return;
  const visible = new Set();
  const watch = new IntersectionObserver(
    (entries) => entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target))),
    { rootMargin: "20% 0px 20% 0px" },
  );
  document.querySelectorAll("[data-px]").forEach((item) => watch.observe(item));
  let queued = false;
  const move = () => {
    queued = false;
    const mid = window.innerHeight / 2;
    visible.forEach((item) => {
      const box = item.parentElement.getBoundingClientRect();
      const offset = (box.top + box.height / 2 - mid) * Number(item.dataset.px);
      item.style.setProperty("--py", `${offset.toFixed(1)}px`);
    });
  };
  const ask = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(move);
    }
  };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  ask();
}

function bar() {
  const header = document.getElementById("bar");
  const set = () => {
    header.classList.toggle("solid", window.scrollY > 30);
    const span = document.documentElement.scrollHeight - window.innerHeight;
    header.style.setProperty("--read", span > 0 ? (window.scrollY / span).toFixed(4) : "0");
  };
  window.addEventListener("scroll", set, { passive: true });
  set();
}

function lamp() {
  const light = document.querySelector(".lamp");
  if (!light || still || !window.matchMedia("(hover: hover)").matches) return;
  let queued = false;
  let [x, y] = [0, 0];
  window.addEventListener(
    "pointermove",
    (event) => {
      [x, y] = [event.clientX, event.clientY];
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        light.style.setProperty("--mx", `${x}px`);
        light.style.setProperty("--my", `${y}px`);
      });
    },
    { passive: true },
  );
}

/** العتبة: مصراعان عليهما نقش الدار، والشعار يُكتب، ثم «ادخل الدار» فيُفتح الباب على الصفحة. */
function gate(onEnter) {
  const enter = el("button", { type: "button", class: "btn btn-paper" }, "ادخل الدار");
  const line = el("p", { class: "gate-line" });
  line.append(tinted("سيرةٌ تُسمَع وتُرى… وتبقى إرثًا"));
  const inner = el(
    "div",
    { class: "gate-in", html: logoSVG("gate-logo") },
    el("p", { class: "gate-latin" }, "DAR SEERAH"),
    line,
    enter,
    el("small", {}, "في الدار صوت، ارفع صوت جهازك"),
  );
  const door = el(
    "div",
    { class: "gate", role: "dialog", "aria-modal": "true", "aria-label": "مدخل دار سيرة" },
    el("div", { class: "gate-leaf r" }),
    el("div", { class: "gate-leaf l" }),
    inner,
  );
  document.body.append(door);
  document.documentElement.classList.add("locked");
  freeze(true);
  enter.focus({ preventScroll: true });

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    try {
      sessionStorage.setItem("dar-in", "1");
    } catch {
      /* التخزين غير متاح: يظهر الباب في كل زيارة */
    }
    door.classList.add("open");
    document.documentElement.classList.remove("locked");
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    setTimeout(() => {
      freeze(false);
      onEnter();
    }, 420);
    setTimeout(() => door.remove(), 2100);
  };
  const onWheel = (event) => event.deltaY > 12 && open();
  const onKey = (event) => ["ArrowDown", "PageDown", "Escape"].includes(event.key) && open();
  enter.addEventListener("click", open);
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("keydown", onKey);
  let touchY = null;
  door.addEventListener("touchstart", (event) => (touchY = event.touches[0].clientY), { passive: true });
  door.addEventListener("touchend", (event) => touchY !== null && touchY - event.changedTouches[0].clientY > 46 && open(), {
    passive: true,
  });
}

export function initExperience() {
  root.classList.toggle("still", still);
  document.querySelectorAll("[data-logo-outline]").forEach((mark) => (mark.innerHTML = logoSVG()));
  bar();
  parallax();
  lamp();

  let seen = false;
  try {
    seen = sessionStorage.getItem("dar-in") === "1";
  } catch {
    seen = false;
  }
  const skip = still || seen || location.hash.length > 1;
  if (skip) reveals();
  else gate(reveals);
}
