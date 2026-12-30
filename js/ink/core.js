// محرك الحبر لدار سيرة: الأوضاع، والمشاهد، والرسّام ثنائي الأبعاد.
// منقول كما هو من مشروع الدار على Rork (بناء 2026-12-30)، مع فكّ الارتباط عن React.
// الأسماء القصيرة أصلها شيفرة مُصغّرة؛ الأسماء الواضحة في قائمة التصدير أسفل الملف.

var jl = { on: !1, paused: !1, muted: !1, waiting: !1, failed: !1, ended: !1 },
  Ml = `data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA`,
  Nl = 4e3,
  Pl = class {
    audio;
    changed;
    t = 0;
    track = null;
    state = jl;
    by = `none`;
    hush = !1;
    blocked = !1;
    held = new Map();
    coming = new Map();
    ours = !0;
    turn = 0;
    fade = 0;
    late = 0;
    stop = new AbortController();
    constructor(e, t) {
      ((this.audio = e), (this.changed = t));
      let n = { signal: this.stop.signal };
      (e.addEventListener(
        `pause`,
        () => {
          !this.ours && !e.ended && this.by === `audio` && this.set({ paused: !0 });
        },
        n,
      ),
        document.addEventListener(`visibilitychange`, () => document.hidden && this.rest(), n));
    }
    set(e) {
      ((this.state = {
        ...this.state,
        ...e,
        muted: this.hush || this.blocked || (this.by === `alone` && !e.waiting),
      }),
        this.changed(this.state));
    }
    load(e) {
      let { url: t } = e,
        n = this.coming.get(t);
      if (n) return n;
      let r = (async () => {
        let e = await fetch(t, { signal: this.stop.signal });
        if (!e.ok) throw Error(`recording ${e.status}`);
        let n = URL.createObjectURL(new Blob([await e.arrayBuffer()], { type: `audio/mpeg` }));
        return (this.held.set(t, n), n);
      })();
      return (this.coming.set(t, r), r.catch(() => this.coming.delete(t)), r);
    }
    begin(e) {
      (this.silence(),
        (this.track = e),
        (this.t = 0),
        (this.by = `none`),
        (this.blocked = !1),
        (this.state = { ...jl, on: !0 }));
      let t = this.held.get(e.url);
      if (t) return this.sound(t);
      (this.fetchThenSound(e),
        (this.late = window.setTimeout(() => {
          this.by === `none` && ((this.by = `alone`), this.set({ waiting: !0 }));
        }, Nl)));
    }
    beginAfter(e, t) {
      (this.silence(),
        (this.track = e),
        (this.t = 0),
        (this.by = `none`),
        (this.blocked = !1),
        (this.state = { ...jl, on: !0 }),
        (this.audio.muted = this.hush),
        (this.audio.src = Ml),
        this.audio.play().catch(() => void 0),
        this.set({}),
        (this.late = window.setTimeout(() => {
          (this.begin(e), document.hidden && this.rest());
        }, t)));
    }
    fetchThenSound(e) {
      let t = this.turn;
      ((this.audio.muted = this.hush),
        (this.audio.src = Ml),
        this.audio.play().catch(() => void 0),
        this.set({ waiting: !0, failed: !1 }),
        this.load(e).then(
          (e) => t === this.turn && this.sound(e),
          (e) => {
            this.stop.signal.aborted ||
              t !== this.turn ||
              (console.error(`mayla_recording`, e),
              (this.by = `alone`),
              this.set({ waiting: !1, failed: !0 }));
          },
        ));
    }
    sound(e) {
      (window.clearTimeout(this.late), window.clearInterval(this.fade));
      let [t, n, { audio: r }] = [this.turn, this.t, this];
      (r.src !== e && (r.src = e),
        (r.muted = this.hush),
        (r.volume = 1),
        Math.abs(r.currentTime - n) > 0.01 && (r.currentTime = n),
        (this.by = `audio`));
      let i = () => {
          t === this.turn && (r.currentTime < n - 0.3 && (r.currentTime = n), (this.ours = !1), this.set({}));
        },
        a = (e) => {
          if (!(t !== this.turn || (e instanceof DOMException && e.name === `AbortError`))) {
            if (
              ((e instanceof DOMException && e.name === `NotAllowedError`) || console.error(`mayla_play`, e),
              this.blocked || this.hush)
            )
              return ((this.blocked = !this.hush), (this.by = `alone`), this.set({}));
            ((this.blocked = !0), (r.muted = !0), this.set({}), r.play().then(i, a));
          }
        };
      (r.play().then(i, a), this.set({ paused: !1, waiting: !1, failed: !1 }));
    }
    toggle() {
      let { paused: e, ended: t, waiting: n } = this.state;
      if (e) return this.resume();
      if (this.by === `alone` && this.track && !n && !t) {
        this.hush = this.blocked = !1;
        let e = this.held.get(this.track.url);
        return e ? this.sound(e) : this.fetchThenSound(this.track);
      }
      ((this.hush = !this.blocked && !this.hush),
        (this.blocked = !1),
        (this.audio.muted = this.hush),
        this.set({}),
        this.by === `audio` &&
          this.audio.paused &&
          !t &&
          this.audio.play().catch((e) => console.error(`mayla_play`, e)));
    }
    resume() {
      if (!this.track) return;
      this.t = this.track.phrase(this.t);
      let e = this.held.get(this.track.url);
      this.by === `audio` && e ? this.sound(e) : this.set({ paused: !1 });
    }
    rest() {
      !this.state.on ||
        this.state.paused ||
        this.state.ended ||
        this.by === `none` ||
        ((this.ours = !0), this.audio.pause(), this.set({ paused: !0 }));
    }
    silence() {
      (this.turn++,
        (this.ours = !0),
        window.clearInterval(this.fade),
        window.clearTimeout(this.late),
        this.audio.pause());
    }
    leave() {
      if (
        (this.turn++,
        (this.ours = !0),
        (this.by = `none`),
        (this.track = null),
        window.clearInterval(this.fade),
        window.clearTimeout(this.late),
        this.set({ ...jl }),
        (this.audio.volume = 0.8),
        this.audio.volume === 1 || this.audio.paused)
      )
        return this.audio.pause();
      this.fade = window.setInterval(() => {
        if (this.audio.volume > 0.12) return void (this.audio.volume = Math.max(0, this.audio.volume - 0.12));
        (window.clearInterval(this.fade), this.audio.pause());
      }, 20);
    }
    tick(e) {
      let { track: t, state: n, audio: r } = this;
      if (!(!t || n.paused || n.ended || this.by === `none`)) {
        if (this.by === `alone`) this.t += e;
        else if (r.ended) this.t = t.end;
        else if (!this.ours) {
          r.readyState > 2 && (this.t += e);
          let t = r.currentTime - this.t;
          this.t += Math.abs(t) > 0.2 ? t : t * 0.15;
        }
        ((this.t = Math.min(this.t, t.end)),
          this.t >= t.end && (this.by === `alone` || r.ended) && this.set({ ended: !0, waiting: !1 }));
      }
    }
    destroy() {
      (this.silence(),
        this.stop.abort(),
        this.audio.removeAttribute(`src`),
        this.held.forEach((e) => URL.revokeObjectURL(e)));
    }
  };
var Fl = { url: `audio/mayla-full.mp3`, end: 86.68, phrase: (e) => zl(e) },
  Il = [
    { from: 20.45, to: 24.82, text: `كنت أحسب إنّ الشمس باسمك حلالك` },
    { from: 24.97, to: 28.91, text: `تجلس بها والفَيّ كلّه بقى لي` },
    { from: 29.36, to: 33.67, text: `وان جيت أبيها قلت لي خذ ظلالك` },
    { from: 33.94, to: 38.34, text: `الفَيّ لك والشمس لي .. خلّها لي` },
    { from: 38.34, to: 42.91, text: `وان مالت الشمس انت مِلت بخيالك` },
    { from: 42.99, to: 47.04, text: `وش فيك ما تهدا؟ ولا جا ببالي` },
    { from: 47.15, to: 51.98, text: `وكبرت وابعد مجلسي عن شمالك` },
    { from: 51.98, to: 56.55, text: `حتّى غفا جنبي على الدرب غالي` },
    { from: 58.5, to: 62.88, text: `مالت عليه الشمس، مِلت بخيالك` },
    { from: 62.97, to: 66.9, text: `ما كنت تهوى الشمس .. كان الغلا لي` },
    { from: 67.45, to: 71.73, text: `واليوم هذي الشمس باسمي بدالك` },
    { from: 71.87, to: 76.18, text: `سمرة يمينك كلّها من ظلالي` },
    { from: 76.18, to: 81.18, text: `وان جيت تبيها قلت لك خذ ظلالك` },
    { from: 81.37, to: 84.94, text: `الفَيّ لك والشمس لي .. خلّها لي` },
  ],
  Ll = [0, 5.5, 9.3, 13.6],
  Rl = { from: 56.55, to: 58.5 };
function zl(e) {
  if (e < Il[0].from) return Math.max(...Ll.filter((t) => t <= e), 0);
  if (e >= Rl.from && e < Rl.to) return Rl.from;
  let t = Il.find((t) => e < t.to);
  return t ? t.from : Il[Il.length - 1].from;
}
var Bl = `00099999988565554798988765565858877878777887888888888776545888887887787778777787666677666676555677777677777766888988776888789999887786564356767777788776667777778776777677667777777788876743221110000000000029`;
function Vl(e) {
  let t = Math.max(0, e) * 10,
    n = Math.floor(t),
    [r, i] = [Number(Bl[n] ?? 0), Number(Bl[n + 1] ?? 0)];
  return (r + (i - r) * (t - n)) / 9;
}
var Hl = (() => {
  let e = [0];
  for (let t = 0; t < 188; t++) e.push(e[t] + 0.3 + Vl(t / 10));
  return e.map((t) => t / e[e.length - 1]);
})();
function Ul(e) {
  let t = Math.max(0, e) * 10,
    n = Math.floor(t);
  return n >= Hl.length - 1 ? 1 : Hl[n] + (Hl[n + 1] - Hl[n]) * (t - n);
}
var ql = {
    line: [
      [34, -2, 9],
      [8, -8, 13],
      [-1, -52, 21],
      [-6, -112, 27],
      [-9, -176, 31],
      [-8, -240, 32],
      [-3, -300, 29],
      [3, -346, 24],
      [8, -382, 15],
    ],
    head: [13, -427, 34],
  },
  Jl = {
    line: [
      [-62, -2, 9],
      [-42, -34, 16],
      [-6, -92, 21],
      [22, -56, 19],
      [54, -10, 23],
      [96, -30, 28],
      [106, -92, 30],
      [88, -146, 25],
      [64, -176, 14],
    ],
    head: [42, -209, 32],
  },
  Yl = {
    line: [
      [172, -3, 9],
      [140, -24, 14],
      [96, -62, 20],
      [54, -42, 20],
      [12, -18, 24],
      [-36, -40, 29],
      [-84, -50, 27],
      [-122, -36, 20],
      [-142, -24, 11],
    ],
    head: [-176, -31, 31],
  },
  Xl = 0.66,
  Zl = (e) => 760 + 4 * Math.sin(e * 0.011) + 2.5 * Math.sin(e * 0.027 + 1),
  Ql = (e, t, n) => e + (t - e) * n;
function $l(e, t, n) {
  let r = -t,
    [i, a] = [0, 0],
    o = (e) => n * Xl * (0.1 + (1.24 * e) / 470);
  for (let e = 0; e < 8; e++) {
    let t = o((r * (e + 0.5)) / 8);
    ((i += (Math.sin(t) * r) / 8), (a -= (Math.cos(t) * r) / 8));
  }
  let s = o(r);
  return { x: i + e * Math.cos(s), y: a + e * Math.sin(s), turn: s };
}
function eu(e, t = 430) {
  let n = $l(ql.head[0], ql.head[1], e);
  return { x: t + n.x, y: 760 + n.y };
}
function tu(e, t) {
  let n = [];
  for (let r = 0; r < e.length - 1; r++) {
    let [i, a, o, s] = [e[Math.max(0, r - 1)], e[r], e[r + 1], e[Math.min(e.length - 1, r + 2)]],
      c = Math.max(1, Math.ceil(Math.hypot(o.x - a.x, o.y - a.y) / t));
    for (let e = 0; e < c; e++) {
      let t = e / c,
        r = (e) =>
          0.5 *
          (2 * a[e] +
            (o[e] - i[e]) * t +
            (2 * i[e] - 5 * a[e] + 4 * o[e] - s[e]) * t * t +
            (3 * a[e] - i[e] - 3 * o[e] + s[e]) * t ** 3);
      n.push({ x: r(`x`), y: r(`y`), w: Ql(a.w, o.w, t), ground: Ql(a.ground, o.ground, t) });
    }
  }
  return (n.push(e[e.length - 1]), n);
}
function nu(e) {
  let t = e.mirror ? -1 : 1,
    n = Math.max(-1, Math.min(1, e.lean * 2.2 + 1)),
    r = (r, i) => {
      let [a, o, s] = [ql.line[r][i], Jl.line[r][i], Yl.line[r][i]],
        [c, l] = i === 0 ? [r < 2 ? t : n, t] : [1, 1];
      return a * c * (1 - e.sit - e.sleep) + (o * e.sit + s * e.sleep) * l;
    },
    i = (r) =>
      ql.head[r] * (r === 0 ? n : 1) * (1 - e.sit - e.sleep) +
      (Jl.head[r] * e.sit + Yl.head[r] * e.sleep) * (r === 0 ? t : 1),
    a = (t, n) => {
      let r = $l(t, n, e.lean);
      return { x: e.x + r.x, y: Zl(e.x) + r.y, turn: r.turn };
    },
    o = ql.line.map((t, n) => {
      let i = n / (ql.line.length - 1);
      return {
        ...a(r(n, 0), r(n, 1) - e.breath * Math.sin(i * Math.PI * 0.8) * (1 + e.sleep)),
        w: r(n, 2),
        ground: n === 0 ? 1 : n === 1 ? 0.6 : 0,
      };
    }),
    s = o[0].x - e.from,
    c = [],
    l = Math.max(3, Math.round(Math.abs(s) / 90));
  for (let t = 0; t < l; t++) {
    let n = t / l,
      r = e.from + s * n;
    c.push({ x: r, y: Zl(r), w: 9.5, ground: 1 });
  }
  let u = a(i(0) - e.look * 13 * t, i(1) - e.look * 9 - e.breath * 0.9);
  return {
    line: tu([...c, ...o], 9),
    head: { x: u.x, y: u.y, r: i(2), tilt: u.turn - e.look * 0.3 * t },
    spine: o,
  };
}
var ru = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  B = (e, t, n) => {
    let r = ru((n - e) / (t - e));
    return r * r * (3 - 2 * r);
  },
  iu = (e, t, n) => e + (t - e) * n;
function au(e, t) {
  if (e <= t[0][0]) return t[0][1];
  for (let n = 1; n < t.length; n++)
    if (e <= t[n][0]) return iu(t[n - 1][1], t[n][1], B(t[n - 1][0], t[n][0], e));
  return t[t.length - 1][1];
}
var ou = 480;
function su(e, t = 1) {
  let n = eu(e),
    r = { x: 430 + ou, y: 760 },
    i = 1.68 + 0.46 * ru(e, 0, 1),
    a = r.x + (n.x - r.x) * i;
  return { x: t > 0 ? a : 860 - a, y: r.y + (n.y - r.y) * i };
}
var V = -0.13,
  H = [
    [38.3, V],
    [40.6, 0.5],
    [43.2, 0.56],
    [44.3, 0.78],
    [45.2, 0.8],
    [46.2, 1],
  ],
  cu = [
    [56.5, V],
    [58.5, 0.42],
    [60.2, 1],
  ];
function lu(e) {
  if (e < 48.5) {
    let [t, n] = [B(47.2, 48.6, e), su(1)];
    return { x: iu(n.x, 1010, t), y: iu(n.y, 700, t * t), alpha: 1 - B(48, 48.45, e) };
  }
  if (e < 50.6) {
    let t = ((e - 48.5) / 1.05) % 1;
    return {
      x: iu(-40, 980, t),
      y: 690 - Math.sin(Math.PI * t) * 560,
      alpha: 0.9 * B(0.06, 0.3, t) * (1 - B(0.72, 0.95, t)),
    };
  }
  let [t, n] = [B(50.6, 51.9, e), su(V)];
  return { x: iu(-60, n.x, t), y: iu(690, n.y, 1 - (1 - t) ** 2), alpha: B(50.7, 51.3, e) };
}
function uu(e, t) {
  if (t && e >= 47.2 && e < 51.9) return lu(e);
  if (e < 47.2) return { ...su(au(e, H)), alpha: B(17, 21.5, e) };
  if (e < 49.4) {
    let [t, n] = [B(47.2, 49.5, e), su(1)];
    return { x: iu(n.x, 1010, t), y: iu(n.y, 700, t * t), alpha: 1 - B(48.5, 49.3, e) };
  }
  if (e < 51.9) {
    let [t, n] = [B(49.4, 51.9, e), su(V)];
    return { x: iu(-60, n.x, t), y: iu(690, n.y, 1 - (1 - t) ** 2), alpha: B(49.6, 50.5, e) };
  }
  let n = su(au(e, cu));
  if (e < 70) return { ...n, alpha: 1 };
  let [r, i] = [B(71.5, 77.5, e), su(0.84, -1)];
  return { x: iu(n.x, i.x + 40, r), y: iu(n.y, i.y, r), alpha: 1 };
}
function du(e, t = !1) {
  let n = uu(e, t);
  return {
    pen: Ul(e),
    camera: B(0.9, 13.2, e),
    sunX: n.x,
    sunY: n.y,
    sun: n.alpha,
    sky:
      t && e > 47.4 && e < 52
        ? au(e, [
            [47.4, 1],
            [48.45, 1.75],
            [49, 1.05],
            [49.55, 1.65],
            [50.05, 1.05],
            [50.6, 1.65],
            [51.8, 1],
          ])
        : au(e, [
            [13, 0],
            [21, 1],
            [47.4, 1],
            [49.4, 1.9],
            [51.6, 1],
          ]),
    friendDrawn: B(20.3, 24.5, e) * 0.7 + ru((e - 20.3) / 4.2) * 0.3,
    friendInk: au(e, [
      [47.5, 1],
      [49.8, 0.34],
      [61.1, 0.34],
      [62.5, 0],
      [71.8, 0],
      [74, 1],
    ]),
    friendDry: au(e, [
      [47.5, 0.12],
      [49.8, 0.5],
      [71.9, 0.4],
      [74, 0.12],
    ]),
    friendLean: au(e, [
      [31.5, V],
      [32.4, 0.02],
      [33.6, V],
      [40.2, V],
      [42.1, 0.6],
      [43.5, 0.56],
      [44.05, 0.56],
      [44.9, 0.8],
      [45.6, 0.78],
      [45.9, 0.78],
      [46.8, 1],
      [71.9, 1],
      [74.7, -0.04],
    ]),
    friendLook: au(e, [
      [25, 0],
      [27, 1],
      [38, 0.6],
      [40, 0],
      [76.4, 0],
      [78.4, 0.5],
      [82, 0.5],
      [84, 0],
    ]),
    friendX: au(e, [
      [71.8, 430],
      [75, 222],
      [76.4, 222],
      [78.6, 246],
    ]),
    friendSit: B(76.3, 78.7, e),
    friendSun: au(e, [
      [25, 0],
      [33, 0.35],
      [46, 0.55],
      [72, 0.55],
      [75.5, 1.1],
    ]),
    friendShade: au(e, [
      [23.4, 0],
      [26.4, 1],
      [47.2, 1],
      [48.5, 0],
    ]),
    meX: au(e, [
      [48.1, 600],
      [51.2, 430],
    ]),
    meStand: B(48, 51.1, e),
    meLean: au(e, [
      [29.4, 0],
      [30.7, -0.5],
      [31.6, -0.5],
      [33, 0],
      [59.45, 0],
      [60.66, 1],
      [71.7, 1],
      [74.8, 0.06],
      [78.85, 0.06],
      [80.5, -0.97],
    ]),
    meLook: au(e, [
      [25, 0],
      [28, 0.4],
      [38.2, 0.3],
      [39.4, 1.2],
      [41.2, 1.2],
      [42.6, 0.2],
      [43.2, 1.6],
      [45.8, 1.6],
      [47, -0.5],
      [48.5, 0],
      [53, -0.6],
      [57, -0.6],
      [59.4, -0.6],
      [60.4, 0],
      [61.6, 0],
      [63.6, -1],
      [71, -0.6],
      [74, 0.8],
      [79, 0.8],
    ]),
    meShade: au(e, [
      [51.2, 0],
      [52.8, 1],
    ]),
    meSun: au(e, [
      [60, 0],
      [71, 0.7],
    ]),
    sleeperDrawn: B(51.9, 56, e),
    sleeperInk: au(e, [
      [62.8, 1],
      [64, 0.16],
      [67.2, 0.16],
      [68.8, 0.9],
      [71.6, 0.9],
      [74, 0],
    ]),
    childInk: au(e, [
      [62.9, 0],
      [64.3, 0.86],
      [66.9, 0.86],
      [67.8, 0],
    ]),
    bloom: au(e, [
      [32, 0],
      [33, 0.6],
      [36, 0.1],
      [40.6, 0],
      [42.2, 0.55],
      [44, 0.1],
      [60.3, 0],
      [61.2, 1],
      [64, 0.35],
      [79.4, 0.2],
      [80.9, 1],
      [84, 0.4],
    ]),
  };
}
var fu = (e) => B(56.4, 56.7, e) * (1 - B(62.9, 63.4, e)),
  pu = (e) => B(59.95, 60.66, e),
  mu = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  U = (e, t, n) => e + (t - e) * n,
  W = (e, t, n) => mu((e - t) / (n - t)),
  G = 760,
  hu = (e, t = 852, n = 50, r = 1) =>
    e.line(
      Array.from({ length: 10 }, (e, r) => {
        let i = U(t, n, r / 9);
        return [i, Zl(i), r === 0 || r === 9 ? 5 : 9.5];
      }),
      r,
      { ink: e.open },
    ),
  gu = (e, t, n, r, i, a, o = 9) =>
    Array.from({ length: o + 1 }, (s, c) => {
      let l = U(r, i, c / o);
      return [e + Math.cos(l) * n, t + Math.sin(l) * n, 2.5 + a * Math.sin((Math.PI * c) / o)];
    });
function _u(e, t, n, r, i, a = 1) {
  (e.line(
    [
      [-34, 12, 6],
      [-6, 30, 17],
      [30, 20, 24],
      [46, -6, 20],
      [22, -22, 14],
      [-8, -8, 8],
    ].map(([e, i, a]) => [t + e * r, n + i * r, a * r]),
    W(i, 0, 0.8),
    { ink: a },
  ),
    i > 0.78 && e.dot(t - 36 * r, n - 12 * r, 21 * r * B(0.78, 1, i), a));
}
var vu = (e, t) => {
    hu(e);
    let n = B(6.3, 8, t),
      r = e.person({
        x: 232,
        sit: n,
        mirror: !0,
        lean: U(U(0.16, 0.34, B(0.6, 3.6, t)), 0.12, n),
        look: -0.8,
      });
    (e.person({ x: 604, sleep: 1 }, W(t, 0.1, 2)),
      e.person({ x: 372, size: 0.43, sit: 1, mirror: !0 }, W(t, 1.7, 2.6)));
    let i = r.spine[7],
      a = Math.max(230, G - i.y),
      o = [
        [0, 1, 9],
        [0.16, 1.17, 15],
        [0.4, 1.24, 20],
        [0.64, 1.06, 20],
        [0.84, 0.7, 16],
        [0.96, 0.32, 12],
        [1, 0.02, 7],
      ].map(([e, t, n], r) => [U(i.x, 838, e), r ? G - a * t : i.y, n]);
    (e.line(o, W(t, 2, 4.3)),
      e.shade(
        [
          { x: 250, y: G + 4 },
          ...o.map(([e, t]) => ({ x: e, y: t })),
          { x: 838, y: G + 4 },
          { x: 700, y: G + 4 },
        ],
        838,
        B(2.9, 4.5, t) * 0.82,
      ),
      e.line(gu(640, 196, 44, -1.9, 1.5, 17), B(4.5, 5.5, t)),
      e.line(gu(470, 172, 44, -1.9, 1.5, 17), B(5.4, 6.5, t)));
  },
  yu = [
    [806, 330],
    [728, 416],
    [648, 502],
    [568, 588],
    [488, 674],
    [398, 760],
  ],
  bu = (e, t) => {
    let n = [[856, 330, 8]];
    (yu
      .slice(0, 5)
      .forEach(([e, t], r) =>
        n.push(
          [e - 26, t, 13],
          [e - 37, t + 4, 13],
          [e - 40, t + 16, 12],
          [e - 41, t + 70, 12],
          [e - 44, t + (r === 4 ? 85 : 83), 13],
        ),
      ),
      e.line([...n, [380, G, 11], [350, G, 10]]),
      hu(e, 366));
    let r = B(5.6, 8.2, t),
      i = e.person(
        { x: 176, sit: 1, mirror: !0, look: B(2.2, 4, t) * 0.5 - r * 0.35, lean: 0.05 },
        W(t, 0.2, 2.2),
      ),
      a = W(t, 0.35, 4.5) * 5,
      o = Math.min(4, Math.floor(a)),
      s = B(0.12, 0.9, a - o),
      c = B(4.9, 6.3, t),
      l = U(U(yu[o][0], yu[o + 1][0], s), 366, c),
      u = e.person({
        x: l,
        y: U(yu[o][1], yu[o + 1][1], s) - G - Math.sin(Math.PI * s) * 20,
        size: 0.8,
        sit: c,
        lean: U(-0.14, 0, r) - 0.06 * Math.sin(Math.PI * s),
        look: U(-0.9, 0.4, r),
      }),
      d = i.spine[7];
    (e.line(
      [
        [d.x, d.y + 12, 14],
        [d.x + 50, d.y + 46, 13],
        [d.x + 100, d.y + 34, 9],
      ],
      W(t, 3.4, 4.8),
    ),
      e.line(
        Array.from({ length: 64 }, (n, r) => {
          let i = r / 63,
            a = i * Math.PI * 9,
            o = B(4.9 + i * 1.9, 6.7 + i * 1.9, t),
            s = 30 + 9 * Math.sin(a * 0.37),
            c = [u.head.x + 30 + Math.cos(a) * s, u.head.y - 66 + Math.sin(a * 1.23) * s * 0.8],
            l = [U(486, 66, i), G - 214 - Math.sin(Math.PI * i) * 142 + Math.sin(e.time * 0.8 + i * 5) * 2];
          return [
            U(c[0], l[0], o),
            U(c[1], l[1], o) - Math.sin(Math.PI * o) * 30,
            U(4.5, 5 + 11 * Math.sin(Math.PI * i), o),
          ];
        }),
        W(t, -0.7, 0.9),
        { ink: U(0.8, 1, r), dry: 0.2 },
      ),
      e.blot(276, G - 150, 250, 0.16 * B(7, 9.8, t)));
  },
  xu = [
    [404, 0.82, 0.3],
    [590, 0.74, 1.5],
    [760, 0.66, 2.7],
  ],
  Su = (e, t) => {
    hu(e);
    let n = B(0, 1.4, t),
      r = e.person({
        x: 146,
        sit: 1,
        mirror: !0,
        lean: U(0.02, 0.13, n) - 0.07 * B(8, 9.8, t),
        look: 0.2 + 0.3 * n,
      }),
      i = r.spine[7];
    e.line([
      [i.x, i.y + 10, 14],
      [i.x + 48, i.y + 40, 13],
      [i.x + 98, i.y + U(44, 14, n), 9],
    ]);
    let a = (t) =>
        e.line([
          [t - 21, G - 45, 6],
          [t - 17, G - 16, 10],
          [t, G - 6, 13],
          [t + 17, G - 16, 10],
          [t + 21, G - 45, 6],
        ]),
      o = xu.map(([n, r, i], o) => {
        let s = B(5.5 + o * 1.05, 6.8 + o * 1.05, t),
          c = n - 140 * r;
        a(c);
        let l = e.person(
            {
              x: n + 40 * (1 - B(i, i + 1.5, t)),
              size: r,
              sit: 1,
              lean: U(-0.27, 0.04, s),
              look: U(-1, 0.6, s),
            },
            W(t, i, i + 1.5),
          ),
          u = W(t, 5.8 + o * 1.05, 7.4 + o * 1.05);
        return (
          e.line(
            Array.from({ length: 7 }, (t, n) => {
              let r = n / 6;
              return [c + Math.sin(r * 7 + e.time * 0.9) * 8, G - 62 - r * 66, 2 + 6 * Math.sin(Math.PI * r)];
            }),
            u,
            { ink: 0.6, dry: 0.3 },
          ),
          l.head
        );
      }),
      s = [[r.head.x + 30, r.head.y - 34, 5]];
    (o.forEach((e, t) => {
      let n = t ? o[t - 1] : r.head;
      s.push([(n.x + e.x) / 2, (n.y + e.y) / 2 - 66, 12], [e.x, e.y - 78, 17]);
    }),
      e.line([...s, [826, G - 142, 15], [850, G - 66, 11], [850, G - 4, 7]], W(t, 5.1, 9.1)),
      e.blot(520, G - 110, 300, 0.15 * B(6, 9.4, t)));
  },
  Cu = (e, t) => {
    hu(e);
    let n = B(0.7, 3.5, t),
      r = B(2.2, 3.9, t),
      i = B(4.5, 5, t) * (1 - 0.75 * B(7.6, 8.8, t)),
      a = Math.sin(t * 15) * 0.035 * i * (t < 8.8),
      [o, s] = [1, -1].map((o) => {
        let s = o > 0,
          c = e.person(
            {
              x: U(s ? 508 : 398, s ? 638 : 262, n),
              size: U(0.6, 1, n),
              sit: B(1.7, 3.4, t),
              mirror: !s,
              lean: o * (0.13 * i + a) + (1 - n) * -0.09 * o,
              look: -i,
            },
            1,
            { head: 1 - r },
          );
        r > 0 &&
          e.line(
            Array.from({ length: 15 }, (e, t) => {
              let n = -1.2 + (t / 14) * o * 6.5;
              return [c.head.x + Math.cos(n) * 34, c.head.y + Math.sin(n) * 34, 9 + 5 * Math.sin(t * 0.9)];
            }),
            r,
          );
        let l = s ? 792 : 108;
        return (
          e.line(
            [
              [l + o * 30, G - 186, 6],
              [l + o * 10, G - 212, 10],
              [l - o * 10, G - 186, 11],
              [l - o * 2, G - 96, 10],
              [l + o * 5, G, 8],
            ],
            W(t, 3.3, 4.2),
          ),
          c
        );
      });
    e.line(
      Array.from({ length: 56 }, (e, t) => {
        let n = t / 55,
          r = n * Math.PI * 12 - 1.2,
          i = 13 + 15 * Math.sin(Math.PI * n);
        return [
          U(o.head.x - 46, s.head.x + 46, n) + Math.cos(r) * i,
          U(o.head.y, s.head.y, n) - 24 - Math.sin(Math.PI * n) * 118 + Math.sin(r) * i,
          4 + 5 * Math.abs(Math.sin(r * 0.5 + 0.6)),
        ];
      }),
      W(t, 4.6, 7.8),
    );
    let c = W(t, 3.9, 5.2);
    (e.line(
      [
        [482, G - 4, 8],
        [492, G - 44, 13],
        [468, G - 86, 14],
        [468, G - 112, 9],
        [484, G - 122, 7],
        [450, G - 156, 9],
        [416, G - 122, 7],
        [432, G - 112, 9],
        [432, G - 86, 13],
        [408, G - 44, 12],
        [418, G - 4, 8],
        [450, G - 2, 9],
        [482, G - 4, 8],
      ],
      c,
    ),
      e.line(
        [
          [416, G - 76, 12],
          [392, G - 92, 11],
          [376, G - 118, 5],
        ],
        W(c, 0.6, 0.85),
      ),
      e.line(
        [
          [472, G - 100, 7],
          [512, G - 104, 9],
          [516, G - 66, 9],
          [494, G - 48, 6],
        ],
        W(c, 0.75, 1),
      ));
  },
  wu = [
    [0, 0],
    [0.3, 0],
    [0.38, -0.16],
    [0.45, 0],
    [0.5, -1],
    [0.57, 0.52],
    [0.63, 0],
    [1, 0],
  ];
function Tu(e) {
  let t = e - Math.floor(e),
    n = wu.findIndex(([e]) => e > t),
    [r, i] = [wu[n - 1], wu[n]];
  return U(r[1], i[1], (t - r[0]) / (i[0] - r[0]));
}
var Eu = (e, t) => {
    hu(e);
    let n = B(3.1, 5.4, t),
      r = e.person({ x: 392, mirror: !0, lean: 0.1 + 0.18 * B(0.6, 2.6, t), look: -0.6 }),
      i = r.spine[7],
      a = r.spine[6];
    (e.line([
      [i.x + 14, i.y - 6, 5],
      [i.x + 44, i.y + 30, 7],
      [i.x + 40, i.y + 84, 7],
      [i.x + 20, i.y + 104, 5],
    ]),
      e.dot(i.x + 12, i.y + 110, 12),
      e.person({ x: 668, sleep: 1 }, W(t, 0.5, 2)),
      _u(e, 622, G - 104, 1, W(t, 1.9, 2.9)),
      e.blot(640, G - 96, 230, 0.17 * n),
      e.line(
        [
          [a.x + 6, a.y, 13],
          [a.x + 66, a.y + 74, 12],
          [a.x + 134, a.y + 116, 8],
        ],
        W(t, 2.7, 3.7),
      ));
    let o = 1 - n;
    (e.person({ x: 106, size: 0.94, lean: 0.2 * o, look: -o }, W(t, 0.3, 1.5)),
      e.person({ x: 206, size: 0.82, lean: 0.25 * o, look: -o, sit: 0 }, W(t, 0.9, 2)),
      e.person({ x: 292, size: 0.46, lean: 0.16 * o }, W(t, 1.5, 2.3)));
    let s = t + e.time * 0.25,
      c = (e) => Math.sin(e * 0.016 - s * 1.1) * 19 * n;
    e.line(
      Array.from({ length: 58 }, (e, t) => {
        let r = t / 57,
          i = U(56, a.x, r),
          l = B(0, 0.06, r) * (1 - B(0.92, 1, r));
        return [i, U(560, a.y, r * r) + l * (Tu(i / 118 - s * 0.95) * 82 * o + c(i)), U(5, 8, n)];
      }),
      W(t, 0.1, 2.2),
      { ink: 0.94 },
    );
  },
  Du = (e, t) => {
    hu(e);
    let n = B(7, 10.8, t),
      r = B(3.9, 6, t);
    e.sun(470, 262, U(70, 150, r), r);
    let i = e.person({
      x: 452,
      size: 1.22,
      sit: 1,
      lean: Math.sin(t * 1.5) * 0.04 * (1 - n) * B(-1, 0.5, t),
      look: U(0.3, 1.3, B(0.6, 2.4, t)) - 1.1 * n,
    }).spine[7];
    (e.line([
      [i.x + 8, i.y + 12, 14],
      [i.x - 8, i.y + 74, 16],
      [i.x - 62, i.y + 98, 15],
      [i.x - 122, i.y + 66, 8],
    ]),
      _u(e, i.x - 30, i.y + 50, 1.05, W(t, 0.05, 1.3)));
    let a = { x: i.x - 128, y: i.y + 34 };
    e.line(
      [
        [0, 0, 5],
        [-62, -58, 11],
        [-78, -138, 15],
        [-22, -204, 14],
        [66, -236, 12],
        [140, -282, 13],
        [138, -350, 14],
        [70, -374, 12],
        [34, -330, 9],
        [74, -300, 5],
      ].map(([e, t, n]) => [a.x + e, a.y + t, n]),
      W(t, 0.7, 4.6),
      { ink: 1 - 0.35 * n },
    );
    for (let n = 0; n < 9; n++) {
      let r = 5 + n * 0.32,
        i = W(t, r, r + 2.9);
      if (i <= 0) continue;
      let a = 1 - (1 - i) ** 3,
        o = Math.PI * (1.09 + ((n * 5) % 9) * 0.1025),
        [s, c] = [452 + Math.cos(o) * 330, G - 26 + Math.sin(o) * 372];
      e.dot(
        U(470, s, a),
        U(262, c, a) + Math.sin(Math.PI * i) * 26,
        (n % 3 ? 11 : 15) * B(0, 0.3, i),
        B(0, 0.25, i),
        0.75,
      );
    }
  },
  Ou = (e, t) => {
    hu(e);
    let n = B(0.7, 3.4, t),
      r = B(4.4, 6.4, t),
      i = Math.sin(e.time * 1.1) * 0.012,
      a = e.person({ x: 486, size: 1.3, lean: U(-0.04, -0.3, n) + i, look: U(0, -1, n) }),
      o = a.spine[6],
      s = { x: U(o.x - 128, o.x - 74, n), y: U(o.y + 34, o.y + 42, n) };
    e.sun(s.x + 4, s.y - 6, U(90, 176, r), r);
    let c = a.spine[7];
    (e.line([
      [c.x - 2, c.y + 10, 16],
      [U(c.x - 66, c.x - 34, n), U(c.y + 66, c.y + 96, n), 17],
      [s.x - 26, s.y + 50, 16],
      [s.x - 70, s.y + U(34, 6, n), 8],
    ]),
      _u(e, s.x, s.y, 1.12, W(t, 0.15, 1.7)),
      e.line(
        Array.from({ length: 26 }, (e, t) => {
          let n = t / 25,
            r = U(-0.72, -4.98, n),
            i = 132 - 14 * Math.sin(Math.PI * n);
          return [s.x + 8 + Math.cos(r) * i, s.y + 2 + Math.sin(r) * i, 6 + 20 * Math.sin(Math.PI * n)];
        }),
        W(t, 0.9, 4.4),
      ),
      [
        [146, 0.94, 4.5, !0],
        [752, 0.98, 4.9, !1],
      ].forEach(([n, a, o, s]) => {
        let c = s ? 1 : -1;
        (e.person(
          { x: n, size: a, mirror: s, lean: c * (0.06 + 0.1 * B(5.4, 7.4, t)) + i, look: -0.5 + 0.3 * r },
          W(t, o, o + 1.7),
        ),
          e.blot(n + c * 8, G - 158 * a, 84, 0.34 * B(o + 0.9, o + 2.6, t)));
      }));
  };
function ku(e, t, n) {
  hu(e);
  let r = B(6.1, 8.3, n),
    i = B(8.9, 10.9, n),
    a = Math.sin((t + n + e.time * 0.7) * 1.25) * 0.05 * B(4.4, 6, t) * (1 - r),
    { head: o, spine: s } = e.person({
      x: 640,
      size: 1.18,
      sit: 1,
      lean: -0.05 * B(0, 2.6, n) - 0.07 * i,
      look: 0.4 + B(2, 4, t) * 0.5,
    });
  e.line([
    [o.x - 40, o.y + 16, 4],
    [o.x - 30, o.y - 40, 10],
    [o.x + 16, o.y - 58, 13],
    [o.x + 62, o.y - 20, 15],
    [s[6].x + 48, s[6].y - 6, 17],
    [s[5].x + 44, s[5].y + 10, 17],
    [s[4].x + 58, G - 6, 9],
  ]);
  let c = 1 - 0.9 * r,
    l = (e, t, n) => [
      214 + (e - 214) * Math.cos(a) - (t - 760) * Math.sin(a),
      760 + (e - 214) * Math.sin(a) + (t - 760) * Math.cos(a),
      n,
    ];
  (e.line([l(98, 610, 7), l(118, 676, 15), l(212, 704, 20), l(308, 676, 15), l(330, 604, 7)], 1, { ink: c }),
    e.line([l(108, 738, 5), l(160, 758, 10), l(214, 763, 11), l(268, 758, 10), l(320, 738, 5)], 1, {
      ink: c,
    }));
  let [u, d] = l(208, 652, 0);
  _u(e, u, d, 1.05, W(t, 2.7, 4.2), 1 - B(5.9, 6.9, n));
  let f = U(224, 420, B(6.8, 10, n)),
    p =
      n > 5.9
        ? e.person(
            { x: f, size: U(0.3, 0.56, r), y: -34 * (1 - r), mirror: !0, lean: 0.06 + 0.1 * i, look: -0.6 },
            1,
            { ink: B(5.9, 6.8, n) },
          )
        : null,
    m = p
      ? { x: U(u - 36, p.head.x, B(6, 7.2, n)), y: U(d - 14, p.head.y - 26, B(6, 7.2, n)) }
      : { x: u - 38, y: d - 38 },
    h = { x: o.x - 44, y: o.y + 34 },
    g = [
      [0, 0, 4],
      [0.14, -112, 9],
      [0.32, -212, 13],
      [0.5, -178, 15],
      [0.5, -84, 12],
      [0.36, -104, 9],
      [0.42, -226, 11],
      [0.66, -272, 14],
      [0.88, -186, 11],
      [1, 0, 6],
    ].map(([e, t, n]) => [U(h.x, m.x, e), U(h.y, m.y, e) + t * U(1, 0.62, i), n * U(1, 1.12, i)]);
  (e.line(g, W(t, 0.3, 4)),
    i > 0 &&
      p &&
      e.line(
        [
          [p.head.x - 8, p.head.y - 28, 5],
          [p.head.x - 34, p.head.y - 4, 9],
          [p.head.x - 36, p.head.y + 44, 10],
          [p.head.x - 52, p.head.y + 92, 5],
        ],
        i,
      ));
  let _ = W(t, 4.5, 7.6);
  if (_ > 0) {
    let t = _ * (g.length - 1),
      n = Math.min(g.length - 2, Math.floor(t));
    e.blot(
      U(g[n][0], g[n + 1][0], t - n),
      U(g[n][1], g[n + 1][1], t - n),
      U(70, 170, _),
      0.24 * B(0, 0.12, _) * (1 - r * 0.5),
    );
  }
  let v = W(n, 0.2, 1.7);
  v > 0 &&
    i < 1 &&
    e.line(
      [
        [s[7].x - 6, s[7].y + 18, 15],
        [s[7].x - 78, s[7].y + 66, 14],
        [s[7].x - 158, s[7].y + 74, 8],
      ],
      v,
      { ink: 1 - i },
    );
  let y = B(3, 3.8, n) * (1 - B(5.4, 6.6, n));
  if (y > 0)
    for (let t = 0; t < 20; t++) {
      let r = 74 + ((t * 317) % 776),
        i = (n * 0.9 + t * 0.381) % 1,
        a = U(150, G - 24, i * i * 0.4 + i * 0.6);
      e.line(
        [
          [r + 5, a - 28, 3],
          [r, a, 7],
          [r - 3, a + 22, 5],
        ],
        1,
        { ink: 0.8 * y * B(0, 0.15, i) * (1 - B(0.88, 1, i)) },
      );
    }
  ([9.2, 9.9].forEach((t, r) => {
    let i = W(n, t, t + 1);
    i > 0 && i < 1 && e.dot(o.x - 36 - r * 10, U(o.y + 20, G - 8, i * i), 12, B(0, 0.1, i), 0.7);
    let a = W(n, t + 0.95, t + 1.9);
    a > 0 &&
      a < 1 &&
      e.line(
        Array.from({ length: 13 }, (e, t) => {
          let n = (t / 12) * Math.PI * 2;
          return [o.x - 36 - r * 10 + Math.cos(n) * 92 * a, G + 12 + Math.sin(n) * 17 * a, 6];
        }),
        1,
        { ink: 0.8 * (1 - a) },
      );
  }),
    i > 0 &&
      e.line(
        [
          [s[7].x - 6, s[7].y + 20, 15],
          [s[7].x - 66, s[7].y + 62, 14],
          [f + 26, U(G - 130, G - 150, i), 9],
        ],
        i,
      ));
}
var Au = {
    needed: vu,
    stairs: bu,
    majlis: Su,
    laughter: Cu,
    calm: Eu,
    prayer: Du,
    embrace: Ou,
    name: (e, t) => ku(e, t, 0),
    namesake: (e, t) => ku(e, 99, Math.max(0, t)),
  },
  ju = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  Mu = (e, t, n) => e + (t - e) * n,
  Nu = (e, t = 6) =>
    tu(
      e.map(([e, t, n]) => ({ x: e, y: t, w: n, ground: 0 })),
      t,
    ),
  Pu = null;
function Fu() {
  if (Pu) return Pu;
  ((Pu = document.createElement(`canvas`)), (Pu.width = Pu.height = 256));
  let e = Pu.getContext(`2d`);
  if (!e) return Pu;
  let t = 7,
    n = () => (t = (t * 16807) % 2147483647) / 2147483647,
    r = (e) => {
      let t = Array.from({ length: e * e }, n);
      return (n, r) => {
        let [i, a] = [(n / 256) * e, (r / 256) * e],
          [o, s] = [Math.floor(i), Math.floor(a)],
          [c, l] = [B(0, 1, i - o), B(0, 1, a - s)],
          u = (n, r) => t[(r % e) * e + (n % e)];
        return Mu(Mu(u(o, s), u(o + 1, s), c), Mu(u(o, s + 1), u(o + 1, s + 1), c), l);
      };
    },
    [i, a] = [r(9), r(58)],
    o = e.createImageData(256, 256);
  for (let e = 0; e < 256; e++)
    for (let t = 0; t < 256; t++) {
      let n = ju((i(t, e) - 0.28) * 0.85 + (a(t, e) - 0.5) * 0.34);
      o.data.set([Mu(70, 128, n), Mu(35, 91, n), Mu(87, 146, n), 255], (e * 256 + t) * 4);
    }
  return (e.putImageData(o, 0, 0), Pu);
}
var Iu = class {
    ctx;
    w;
    h;
    dpr;
    ink;
    small = null;
    constructor(e, t, n, r) {
      ((this.ctx = e),
        (this.w = t),
        (this.h = n),
        (this.dpr = r),
        (this.ink = e.createPattern(Fu(), `repeat`) ?? `#502c61`));
    }
    stroke(e, t = 1, n = 1) {
      let r = e.length;
      if (r < 2 || t <= 0 || n <= 0.01) return null;
      let i = [0];
      for (let t = 1; t < r; t++) i.push(i[t - 1] + Math.hypot(e[t].x - e[t - 1].x, e[t].y - e[t - 1].y));
      let a = i[r - 1] * Math.min(1, t),
        [o, s] = [[], []],
        [c, l] = [Math.cos(0.72), Math.sin(0.72)],
        u = e[0],
        d = 1,
        f = [];
      for (let t = 0; t < r; t++) {
        let [n, p] = [e[Math.max(0, t - 2)], e[Math.min(r - 1, t + 2)]],
          m = Math.hypot(p.x - n.x, p.y - n.y) || 1,
          [h, g] = [(p.x - n.x) / m, (p.y - n.y) / m],
          _ = i[t] >= a && t > 0,
          v = _ ? ju((a - i[t - 1]) / Math.max(0.001, i[t] - i[t - 1])) : 1,
          y = e[Math.max(0, t - 1)];
        u = { x: Mu(y.x, e[t].x, v), y: Mu(y.y, e[t].y, v), w: Mu(y.w, e[t].w, v), ground: 0 };
        let b = 0.09 * Math.sin(u.x * 0.21 + u.y * 0.13) + 0.06 * Math.sin(u.x * 0.53 - u.y * 0.41 + 2);
        if (
          ((d = Math.max(0.45, u.w * Mu(0.62 + 0.5 * Math.abs(h * l + g * c), 1, 0.25) * 0.6 * (1 + b))),
          o.push({ x: u.x - g * d, y: u.y + h * d }),
          s.push({ x: u.x + g * d, y: u.y - h * d }),
          t === 0 && f.push([u, d]),
          _)
        )
          break;
      }
      f.push([u, d]);
      let { ctx: p } = this;
      ((p.globalAlpha = n),
        (p.fillStyle = this.ink),
        p.beginPath(),
        o.forEach((e, t) => (t ? p.lineTo(e.x, e.y) : p.moveTo(e.x, e.y))),
        s.reverse().forEach((e) => p.lineTo(e.x, e.y)),
        p.closePath());
      for (let [e, t] of f) (p.moveTo(e.x + t, e.y), p.arc(e.x, e.y, t, 0, Math.PI * 2, !0));
      return (p.fill(), (p.globalAlpha = 1), u);
    }
    dot(e, t, n, r = 0, i = 1) {
      if (i <= 0.01 || n <= 0.2) return;
      let { ctx: a } = this;
      ((a.globalAlpha = Math.min(1, i)), (a.fillStyle = this.ink), a.beginPath());
      for (let i = 0; i <= 36; i++) {
        let o = (i / 36) * Math.PI * 2,
          s =
            ((n * 1) / (0.7 + 0.24 * (Math.abs(Math.cos(o)) + Math.abs(Math.sin(o))))) *
            (1 + 0.025 * Math.sin(o * 5 + e));
        a.lineTo(e + Math.cos(o + r + 0.16) * s, t + Math.sin(o + r + 0.16) * s);
      }
      (a.fill(), (a.globalAlpha = 1));
    }
    drip(e, t, n) {
      (this.glow(e, t, n * 3.4, `80,44,97`, 0.26), this.dot(e, t, n, 0.55));
    }
    glow(e, t, n, r, i) {
      if (i <= 0.004 || n <= 0) return;
      let { ctx: a } = this,
        o = a.createRadialGradient(e, t, 0, e, t, n);
      for (let [e, t] of [
        [0, 1],
        [0.35, 0.72],
        [0.7, 0.24],
        [1, 0],
      ])
        o.addColorStop(e, `rgba(${r},${i * t})`);
      ((a.globalCompositeOperation = `destination-over`),
        (a.fillStyle = o),
        a.fillRect(e - n, t - n, n * 2, n * 2),
        (a.globalCompositeOperation = `source-over`));
    }
    shade(e, t, n) {
      if (t <= 0.01) return;
      let r = (this.small ??= document.createElement(`canvas`)),
        i = r.getContext(`2d`);
      if (!i) return;
      let [a, o] = [0.25, 4e3];
      ((r.width = Math.ceil(this.w * a)),
        (r.height = Math.ceil(this.h * a)),
        (i.shadowColor = `rgba(160,126,184,${ju(t)})`),
        (i.shadowBlur = n * a),
        (i.shadowOffsetX = o),
        i.beginPath(),
        e.forEach((e, t) => (t ? i.lineTo(e.x * a - o, e.y * a) : i.moveTo(e.x * a - o, e.y * a))),
        i.fill());
      let { ctx: s } = this;
      ((s.globalCompositeOperation = `destination-over`),
        (s.imageSmoothingQuality = `high`),
        s.drawImage(r, 0, 0, r.width / a, r.height / a),
        (s.globalCompositeOperation = `source-over`));
    }
    sun(e, t, n, r) {
      if (r <= 0.01) return;
      let { ctx: i } = this;
      ((i.globalCompositeOperation = `destination-over`),
        (i.globalAlpha = ju(r)),
        (i.fillStyle = `#fffcf4`),
        i.beginPath(),
        i.arc(e, t, n, 0, Math.PI * 2),
        i.fill(),
        (i.globalAlpha = 1),
        (i.globalCompositeOperation = `source-over`),
        this.glow(e, t, n * 2.7, `184,158,200`, 0.62 * r));
    }
    hand(e, t = {}) {
      let { k: n } = e,
        { alpha: r = 1, open: i = 0, time: a = 0 } = t,
        o = n ** 0.84,
        s = 9 * ju(0.9 / n, 1, 3.2),
        c = (t) => ({ ...t, x: e.x + (t.x - 450) * n, y: e.y + (t.y - 760) * n }),
        l = (e) => e.map((e) => ({ ...c(e), w: e.w * o })),
        u = (e, t, n) => {
          let r = this.stroke(e, t, n);
          r && t < 1 && this.drip(r.x, r.y, Math.max(1.4, r.w * 0.8));
        };
      return {
        time: a,
        open: i,
        line: (e, t = 1, n = {}) => {
          let i = (n.ink ?? 1) * (1 - 0.5 * ju((n.dry ?? 0.12) - 0.12));
          t > 0.004 && i > 0.01 && u(l(Nu(e, s)), t, r * i);
        },
        dot: (e, t, n, i = 1, a = 0) => {
          let s = c({ x: e, y: t });
          this.dot(s.x, s.y, n * o, a, r * i);
        },
        blot: (e, t, i, a) => {
          let o = c({ x: e, y: t });
          this.glow(o.x, o.y, i * n, `80,44,97`, r * a * 0.8);
        },
        person: (e, t = 1, n = {}) => {
          let {
              x: i,
              y: d = 0,
              size: f = 1,
              sit: p = 0,
              sleep: m = 0,
              lean: h = 0,
              look: g = 0,
              mirror: _ = !1,
            } = e,
            v = (92 * (1 - p - m) - 122 * p + 236 * m) * (_ ? -1 : 1) * (d < -1 ? 0.5 : 1),
            y = nu({
              x: i,
              sit: p,
              sleep: m,
              lean: h,
              look: g,
              breath: a ? Math.sin(a * 1.4 + i) * 2 : 0,
              mirror: _,
              from: i + v,
            }),
            b = y.spine[0].y,
            ee = (e) => ({ ...e, x: i + (e.x - i) * f, y: b + (e.y - b) * f + d }),
            x = {
              line: y.line.map((e) => ({ ...ee(e), w: e.w * f ** 0.8 })),
              spine: y.spine.map(ee),
              head: { ...ee(y.head), r: y.head.r * (f < 0.7 ? f * 1.28 : f), tilt: y.head.tilt },
            };
          if (t > 0.004) {
            let e = Math.max(1, Math.round(s / 9)),
              i = r * (n.ink ?? 1);
            u(l(x.line.filter((t, n) => n % e === 0 || n === x.line.length - 1)), ju(t / 0.93), i);
            let a = ju((t - 0.945) / 0.055) * (n.head ?? 1),
              d = c(x.head);
            this.dot(d.x, d.y, x.head.r * o * (0.35 + 0.65 * a), x.head.tilt, a * i);
          }
          return x;
        },
        shade: (e, t, i) => this.shade(e.map(c), i * r * 0.62, 26 * n),
        sun: (e, t, i, a) => {
          let o = c({ x: e, y: t });
          this.sun(o.x, o.y, i * n, a * r);
        },
      };
    }
  };

export {
  Pl as Clock,          // ساعة التشغيل المرتبطة بعنصر الصوت
  Fl as fullTrack,      // مقطع القصيدة الكاملة (المَيلة)
  Il as fullVerses,     // أبيات القصيدة الكاملة بتوقيتها
  Rl as fullPause,
  Vl as pressure,       // ضغط القلم مع الصوت
  Ul as penAt,
  B as smooth,          // smoothstep
  tu as spline,         // تنعيم مسار نقاط
  nu as person,         // هيئة إنسان: واقف/جالس/نائم مع ميل ونظرة
  su as sunFor,         // موضع الشمس لميلٍ معيّن
  du as nowAt,          // حالة مشهد المَيلة عند ثانية معيّنة
  fu as hintAt,
  pu as leanAt,
  Au as scenes,         // مشاهد الحكايات التسع
  Nu as path,           // نقاط [x,y,w] ← مسار منعَّم
  Iu as Painter,        // رسّام الحبر على canvas 2D
  Zl as groundY,
};
