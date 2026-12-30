// صوت واحد للدار كلها: عنصر audio واحد وساعة واحدة يتقاسمها المعرض والقصيدة الكاملة والهدية.
import { Clock } from "./ink/core.js";

const audio = document.getElementById("voice");
const listeners = new Set();

export const clock = new Clock(audio, (state) => listeners.forEach((fn) => fn(state)));

/** يستمع لتغيّر حالة التشغيل، ويعيد دالة لإلغاء الاستماع. */
export function onState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// من يملك الصوت الآن: "gallery" أو "mayla" أو "gift" أو null
let owner = null;
const releases = new Map();

export function take(who, release) {
  if (owner && owner !== who) releases.get(owner)?.();
  owner = who;
  releases.set(who, release);
}
export function drop(who) {
  if (owner === who) owner = null;
}
export const ownedBy = (who) => owner === who;

/** البيت الجاري لمقطع ما عند زمن t، أو -1 */
export function verseAt(track, t) {
  return track.verses.findIndex(
    (v, i) => t >= v.from - 0.05 && t < (track.verses[i + 1]?.from ?? v.to + 0.5) - 0.05,
  );
}

/** مقدار انكتاب البيت (0..1) ومقدار بقائه ظاهرًا (0..1) */
export function verseInk(verse, t, smooth) {
  if (!verse) return { inked: 0, shown: 0 };
  return {
    inked: smooth(verse.from - 0.05, verse.from + Math.min(2.1, (verse.to - verse.from) * 0.5), t),
    shown: 1 - smooth(verse.to - 0.3, verse.to, t),
  };
}
