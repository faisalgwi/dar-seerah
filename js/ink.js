// أدوات الحبر المشتركة في الصفحة: قماشة ترسم نفسها عند الظهور، وخط السيرة، والحركات بلون ثانٍ.
import { Painter, path, smooth } from "./ink/core.js";

// ?still في الرابط يعرض الصفحة ساكنة مكتملة الرسم (للمراجعة والتصوير)، كما يفعل تفضيل «تقليل الحركة».
export const still =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still");

// عند فتح تجربة تملأ الشاشة تتوقف قماشات الصفحة عن الرسم، وتعود بعد إغلاقها.
let frozen = false;
const kicks = new Set();
export function freeze(on) {
  frozen = on;
  if (!on) kicks.forEach((kick) => kick());
}

/**
 * قماشة حبر: تنادي draw(painter, progress, time).
 * progress يمشي من 0 إلى 1 خلال seconds عند أول ظهور، وtime ثوانٍ منذ الظهور.
 * live: تبقى ترسم بعد اكتمال الدخول (قيمة ثابتة أو دالة).
 */
export function inkCanvas(canvas, draw, { seconds = 1.6, live = false, margin = "0px 0px -8% 0px", always = false } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { kick() {}, replay() {} };
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const isLive = typeof live === "function" ? live : () => live;
  let raf = 0;
  let last = 0;
  let progress = still ? 1 : 0;
  let time = 0;
  let seen = false;
  let painter = new Painter(ctx, 1, 1, dpr);
  // always: قماشة داخل تجربة تملأ الشاشة، ترسم حتى والصفحة متوقفة
  const held = () => frozen && !always;

  const frame = (now) => {
    // بعد الاستقرار يكفي ثلاثون إطارًا في الثانية
    if (progress === 1 && last && time > 7 && now - last < 30) return void (raf = requestAnimationFrame(frame));
    raf = 0;
    const dt = last ? Math.min(0.12, (now - last) / 1000) : 0;
    last = now;
    if (!still) {
      progress = Math.min(1, progress + dt / seconds);
      time += dt;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, painter.w, painter.h);
    draw(painter, progress, time);
    if (seen && !still && !held() && (progress < 1 || isLive())) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const kick = () => {
    if (!raf && !held() && (seen || still)) raf = requestAnimationFrame(frame);
  };
  kicks.add(kick);

  new ResizeObserver(() => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    painter = new Painter(ctx, w, h, dpr);
    kick();
  }).observe(canvas);

  new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      if (seen) kick();
    },
    { rootMargin: margin },
  ).observe(canvas);

  return {
    kick,
    replay() {
      if (!still) progress = 0;
      time = 0;
      kick();
    },
  };
}

/**
 * خط السيرة داخل قسم: ينزل من أعلى أحد الجانبين، ويعبر تحت العنوان إلى الجانب الآخر،
 * ثم ينزل إلى آخر القسم. كل عبور يقلب الجانب، فيتصل الخط من قسم إلى الذي بعده.
 */
export function serpent(w, h, from, turns) {
  let right = from === "right";
  const X = (x) => (right ? w - x : x);
  const bend = Math.min(150, w * 0.26);
  const points = [[X(12), -8, 8]];
  let y0 = -8;
  for (const y of turns) {
    if (y - y0 > 260) points.push([X(9), (y0 + y) / 2 - 40, 9]);
    points.push(
      [X(11), y - 80, 9],
      [X(18), y - 26, 9],
      [X(48), y - 2, 8.5],
      [X(bend), y + 1, 7.5],
      [X(w * 0.5), y + 4, 6.5],
      [X(w - bend), y, 7],
      [X(w - 50), y + 1, 7.5],
      [X(w - 20), y + 13, 8.5],
      [X(w - 12), y + 36, 8.5],
    );
    right = !right;
    y0 = y + 36;
  }
  if (h - y0 > 260) points.push([X(9), (y0 + h) / 2, 9]);
  points.push([X(12), h + 8, 8]);
  return points;
}

/** يربط كل قماشة .thread بقسمها حسب data-thread (جانب الدخول) وdata-turns (مواضع العبور). */
export function threads(root = document) {
  root.querySelectorAll("canvas.thread").forEach((canvas) => {
    const host = canvas.parentElement;
    const head = host.classList.contains("head") ? host : host.querySelector(":scope > .head");
    const from = canvas.dataset.thread;
    const plan = (canvas.dataset.turns || "head").split(",");
    const stops = plan.includes("stop");
    const way = (w, h) => {
      const under = head ? (head === host ? h : head.offsetTop + head.offsetHeight) - 30 : h * 0.3;
      const ys = plan.map((turn) => (turn === "end" ? h - 46 : under));
      if (!stops) return serpent(w, h, from, ys);
      // خط يقف عند العنوان وينتظر: رأس القلم لا يزال مبلولًا
      const right = from === "right";
      const X = (x) => (right ? w - x : x);
      const stopAt = Math.min(w * 0.5, 430);
      return [
        [X(12), -8, 8],
        [X(11), under - 80, 9],
        [X(18), under - 26, 9],
        [X(48), under - 2, 8.5],
        [X(Math.min(150, w * 0.26)), under + 1, 8],
        [X(stopAt * 0.75), under + 3, 8],
        [X(stopAt), under, 8.5],
      ];
    };
    inkCanvas(
      canvas,
      (p, f, time) => {
        const tip = p.stroke(path(way(p.w, p.h), 7), smooth(0, 1, f) * (stops ? 0.985 + 0.015 * Math.sin(time) : 1));
        if (stops && tip && f > 0.9) p.drip(tip.x, tip.y, 8.5 + (still ? 0 : Math.sin(time * 2.1) * 0.6));
      },
      { seconds: 1.8, live: stops },
    );
  });
}

// ───── الحركات بلون ثانٍ ─────
const MARKS = /[\u064B-\u0652\u0670]/;
const ALL_MARKS = /[\u064B-\u0652\u0670]/g;

/** يبني طبقتين متطابقتين: السفلى بالنص كاملًا (تظهر منها الحركات بلونها)، والعليا بلا حركات بلون المداد. */
export function tinted(text) {
  const span = document.createElement("span");
  if (!MARKS.test(text)) {
    span.textContent = text;
    return span;
  }
  span.className = "v";
  const full = document.createElement("span");
  full.className = "v-marks";
  full.textContent = text;
  const base = document.createElement("span");
  base.className = "v-base";
  base.setAttribute("aria-hidden", "true");
  base.textContent = text.replace(ALL_MARKS, "");
  span.append(full, base);
  return span;
}

export function tintAll(root = document) {
  root.querySelectorAll("[data-v]").forEach((el) => {
    const node = tinted(el.textContent.trim());
    el.replaceChildren(...node.childNodes);
    if (node.className) el.classList.add(node.className);
  });
}

export const PLAY = `<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.6"/><rect x="14" y="4" width="5" height="16" rx="1.6"/></svg>`;

export const el = (tag, attrs = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === "class") node.className = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...kids.filter((kid) => kid != null && kid !== false));
  return node;
};
