// هيكل التطبيق: خمس شاشات، وتبويب يتنقل بينها، وكل شاشة تتذكر موضعها كما في تطبيقات الجوال.
import { still } from "./ink.js";

// ترتيب الشاشات كما في شريط التبويب، من اليمين إلى اليسار
const ORDER = ["home", "stories", "order", "mayla", "studio"];
const TITLES = { home: "دار سيرة", stories: "الحكايات", order: "ابدأ الحكاية", mayla: "القصيدة", studio: "الإهداء" };

let current = "home";
const kept = new Map(); // موضع التمرير المحفوظ لكل شاشة
let settle = 0;

/** من رابط داخلي إلى شاشة، ومعها العنصر المقصود إن كان داخل شاشة. */
function resolve(hash) {
  const id = decodeURIComponent((hash || "").replace(/^#/, ""));
  if (!id || id === "top" || id === "home") return { view: "home", target: null };
  if (ORDER.includes(id)) return { view: id, target: null };
  const target = document.getElementById(id);
  return { view: target?.closest("[data-view]")?.dataset.view ?? "home", target };
}

function mark() {
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    if (tab.dataset.tab === current) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  const title = document.getElementById("top-title");
  if (title) title.textContent = TITLES[current];
}

/**
 * انتقل إلى شاشة.
 * restore: ارجع إلى الموضع الذي تركتها عنده (سلوك التبويب). target: انزل إلى عنصر بعينه.
 */
export function go(view, { target = null, restore = false, push = true, hash = null } = {}) {
  if (!ORDER.includes(view)) view = "home";
  const same = view === current;
  if (!same) {
    kept.set(current, window.scrollY);
    const forward = ORDER.indexOf(view) > ORDER.indexOf(current);
    document.body.style.setProperty("--slide", `${forward ? -30 : 30}px`);
    document.body.dataset.at = view;
    current = view;
    mark();
    if (!still) {
      document.body.classList.add("switching");
      clearTimeout(settle);
      settle = setTimeout(() => document.body.classList.remove("switching"), 540);
    }
  }
  if (push) {
    const url = hash && hash !== "#home" && hash !== "#top" ? hash : view === "home" ? location.pathname + location.search : `#${view}`;
    history.pushState({ view }, "", url);
  }
  const smooth = same && !still ? "smooth" : "instant";
  requestAnimationFrame(() => {
    if (target) target.scrollIntoView({ behavior: smooth, block: "start" });
    else window.scrollTo({ top: restore && !same ? (kept.get(view) ?? 0) : 0, behavior: smooth });
    window.dispatchEvent(new Event("scroll"));
  });
}

export const currentView = () => current;

export function initShell() {
  mark();

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    const { view, target } = resolve(hash);
    event.preventDefault();
    const tab = link.hasAttribute("data-tab");
    if (tab && view !== current && navigator.userActivation?.isActive) navigator.vibrate?.(6);
    go(view, { target, restore: tab, hash });
  });

  window.addEventListener("popstate", () => {
    const { view, target } = resolve(location.hash);
    go(view, { target, restore: true, push: false });
  });

  // الدخول برابط شاشة مباشرة
  const { view, target } = resolve(location.hash);
  if (view !== "home" || target) go(view, { target, push: false });

  // العمل بلا اتصال والتثبيت على الشاشة الرئيسية
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
