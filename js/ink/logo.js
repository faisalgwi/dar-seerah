// بيانات كتابة الشعار (ترتيب الحروف ونقاطها): من مشروع الدار على Rork.
import { n as e } from "./marks.js";
var t = { x: -55, y: -29, w: 876, h: 820 },
  n = [
    {
      mark: `dal`,
      seconds: 0.62,
      points: [
        [535, 150],
        [528, 195],
        [570, 232],
        [615, 258],
        [630, 290],
        [602, 325],
        [552, 355],
        [512, 355],
        [494, 305],
      ],
    },
    {
      mark: `alif`,
      seconds: 0.62,
      pause: 0.08,
      points: [
        [398, 34],
        [374, 88],
        [390, 165],
        [420, 232],
        [443, 292],
        [428, 372],
        [340, 448],
      ],
    },
    {
      mark: `alif`,
      seconds: 0.4,
      points: [
        [284, 140],
        [292, 104],
        [254, 108],
        [246, 142],
        [288, 178],
        [350, 190],
        [420, 183],
        [490, 150],
      ],
    },
    {
      mark: `ra-1`,
      seconds: 0.55,
      points: [
        [294, 230],
        [340, 258],
        [354, 300],
        [325, 350],
        [270, 393],
        [200, 408],
        [140, 384],
        [98, 337],
      ],
    },
    {
      mark: `sin-ya-ra`,
      seconds: 2,
      pause: 0.12,
      points: [
        [713, 240],
        [694, 290],
        [700, 345],
        [731, 400],
        [753, 450],
        [746, 495],
        [715, 518],
        [680, 519],
        [650, 495],
        [648, 450],
        [666, 399],
        [648, 437],
        [625, 495],
        [598, 537],
        [568, 543],
        [545, 525],
        [546, 480],
        [574, 422],
        [552, 462],
        [520, 522],
        [482, 564],
        [445, 583],
        [412, 562],
        [408, 510],
        [440, 440],
        [478, 392],
        [440, 432],
        [400, 474],
        [350, 513],
        [300, 535],
        [258, 520],
        [275, 562],
        [284, 600],
        [255, 640],
        [205, 680],
        [150, 703],
        [95, 712],
        [45, 703],
        [5, 688],
      ],
    },
    {
      mark: `ta`,
      seconds: 0.6,
      pause: 0.08,
      points: [
        [146, 526],
        [112, 537],
        [82, 572],
        [68, 612],
        [80, 640],
        [112, 640],
        [152, 622],
        [182, 590],
        [181, 552],
        [146, 526],
      ],
    },
    {
      mark: `ya-r`,
      seconds: 0.1,
      points: [
        [472, 640],
        [420, 664],
      ],
    },
    {
      mark: `ya-l`,
      seconds: 0.1,
      pause: 0.06,
      points: [
        [405, 660],
        [354, 684],
      ],
    },
    {
      mark: `ta-r`,
      seconds: 0.1,
      pause: 0.06,
      points: [
        [174, 446],
        [122, 468],
      ],
    },
    {
      mark: `ta-l`,
      seconds: 0.1,
      pause: 0.06,
      points: [
        [107, 466],
        [56, 488],
      ],
    },
    {
      mark: `fatHa`,
      seconds: 0.2,
      pause: 0.08,
      points: [
        [580, 76],
        [520, 112],
        [448, 142],
      ],
    },
    {
      mark: `kasra`,
      seconds: 0.2,
      points: [
        [696, 572],
        [610, 620],
        [512, 657],
      ],
    },
    {
      mark: `ra-fatHa`,
      seconds: 0.18,
      points: [
        [320, 432],
        [288, 462],
        [249, 477],
      ],
    },
  ],
  r = n.reduce((e, t) => e + t.seconds + (t.pause ?? 0), 0);
function i() {
  let n = document.createElement(`canvas`);
  ((n.width = 1752), (n.height = 1640));
  let r = n.getContext(`2d`);
  if (!r) return n;
  (r.setTransform(2, 0, 0, 2, -t.x * 2, -t.y * 2), (r.fillStyle = `#fff`));
  for (let t of Object.values(e)) r.fill(new Path2D(t), `evenodd`);
  return n;
}
function a() {
  let [i, a] = [438, 410],
    o = new Float32Array(i * a).fill(r),
    s = document.createElement(`canvas`);
  ((s.width = i), (s.height = a));
  let c = s.getContext(`2d`, { willReadFrequently: !0 });
  if (!c) return { data: o, w: i, h: a };
  let l = new Map(),
    u = 0;
  for (let e of n) {
    u += e.pause ?? 0;
    let t = [0];
    for (let n = 1; n < e.points.length; n++)
      t.push(t[n - 1] + Math.hypot(e.points[n][0] - e.points[n - 1][0], e.points[n][1] - e.points[n - 1][1]));
    let n = t[t.length - 1],
      r = l.get(e.mark) ?? [];
    for (let i = 1; i < e.points.length; i++) {
      let [a, o] = [e.points[i - 1], e.points[i]],
        s = Math.ceil((t[i] - t[i - 1]) / 4);
      for (let c = 0; c <= s; c++) {
        let l = c / s;
        r.push({
          x: a[0] + (o[0] - a[0]) * l,
          y: a[1] + (o[1] - a[1]) * l,
          t: u + (e.seconds * (t[i - 1] + (t[i] - t[i - 1]) * l)) / n,
        });
      }
    }
    (l.set(e.mark, r), (u += e.seconds));
  }
  let d = new Uint8Array(i * a);
  ((c.lineWidth = 9), (c.lineJoin = `round`));
  for (let [n, r] of l) {
    (c.setTransform(0.5, 0, 0, 0.5, -t.x / 2, -t.y / 2), c.clearRect(t.x, t.y, t.w, t.h));
    let s = new Path2D(e[n]);
    ((c.fillStyle = `rgba(255,255,255,.5)`),
      (c.strokeStyle = `rgba(255,255,255,.4)`),
      c.stroke(s),
      c.fill(s, `evenodd`));
    let l = c.getImageData(0, 0, i, a).data;
    for (let e = 0; e < i * a; e++) {
      let n = l[e * 4 + 3];
      if (n <= d[e]) continue;
      d[e] = n;
      let [a, s] = [(e % i) * 2 + 1 + t.x, Math.floor(e / i) * 2 + 1 + t.y],
        c = 1 / 0;
      for (let t of r) {
        let n = (t.x - a) ** 2 + (t.y - s) ** 2;
        n < c && ([c, o[e]] = [n, t.t]);
      }
    }
  }
  return { data: o, w: i, h: a };
}
export { i, r as n, a as r, t };
