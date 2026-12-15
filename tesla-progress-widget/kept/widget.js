// Tesla score: 1,000,000 is a real Tesla. The score is the sum of ten pillars (up to 100,000 each). Claude updates data.json (the feed) as the work goes on.
const GOAL = 1000000, CELL = 100000;
// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const ACC = P("#2F59D1", "#5B8CFF"), RED = P("#C4132D", "#FF6B7D"), TRACK = P("#10131926", "#F2F4F826");
const { t, second, hero, root } = system({ ground: P("#F3F4F6", "#0F1115"), well: P("#E1E4EA", "#1C2029"), ink: P("#101319", "#F2F4F8"), gray: P("#101319B3", "#F2F4F8B3"), accent: ACC, muted: P("#10131999", "#F2F4F88C") });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// The score on day 1, until the feed brings a newer data.json
const NAMES = ["Smooth drive", "Parking", "Safety", "Junctions", "Reality View", "iPad UI", "Sassieland", "Reliability", "Testing", "Real-world"];
const START = { pts: [64000, 58000, 66000, 63000, 54000, 78000, 66000, 66000, 74000, 35000], log: [{ day: "Dec 15", delta: 0, note: "Score started" }] };
function model(ctx) {
  const d = ctx.state.data, src = d && Array.isArray(d.pts) && d.pts.length ? d : START;
  const ps = NAMES.map((name, i) => ({ name, pts: Math.max(0, Math.min(CELL, Math.round(+src.pts[i] || 0))) }));
  const score = ps.reduce((a, p) => a + p.pts, 0);
  let weak = 0; ps.forEach((p, i) => { if (p.pts < ps[weak].pts) weak = i; });
  const log = (Array.isArray(src.log) ? src.log : []).slice(0, 4).map(e => ({ day: String(e?.day ?? "").slice(0, 8), delta: Math.round(+e?.delta || 0), note: String(e?.note ?? "").slice(0, 28) }));
  return { ps, score, weak, log };
}
const K = n => Math.round(n / 1000) + "K";
// Ten charge cells: one for each pillar, filled from the bottom by its points. The weakest is red.
const cells = (m, w, h, gap = 3) => { const cw = Math.floor((w - gap * 9) / 10);
  return HStack({ spacing: gap, align: "bottom", width: w, height: h, label: "Pillar progress" }, m.ps.map((p, i) => ZStack({ align: "bottom", clip: "capsule", width: cw, height: h },
    Rectangle({ fill: TRACK }), Rectangle({ fill: i === m.weak ? RED : ACC, height: Math.max(cw, p.pts / CELL * h) })))); };
const bar = (m, i, w, h = 6) => ZStack({ align: "leading", clip: "capsule", width: w, height: h, label: "Pillar progress" }, Rectangle({ fill: TRACK }), Rectangle({ fill: i === m.weak ? RED : ACC, width: Math.max(h, m.ps[i].pts / CELL * w) }));
widget = {
  layout: 2,
  initialState: { data: null }, refreshMinutes: 360,
  async load(ctx) { const d = storage.get("data", null); ctx.state.data = d && typeof d === "object" ? d : null; },
  render(ctx) {
    const m = model(ctx), f = ctx.family, room = ctx.height - 40, nf = new Intl.NumberFormat(ctx.locale), fmt = n => nf.format(n);
    const share = m.score / GOAL, pct = new Intl.NumberFormat(ctx.locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(share);
    const last = m.log[0], lastLine = last ? (last.delta ? (last.delta > 0 ? "+" : "−") + fmt(Math.abs(last.delta)) + " · " : "") + last.note : "";
    const weakLine = t("Weakest: " + m.ps[m.weak].name, 13, "semibold", { color: RED }), cap = pct + " of 1,000,000";
    const col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, hero("Tesla score", K(m.score), 34), second(pct + " of 1M", 15, { padding: { top: 4 } }), Spacer({ minLength: 0 }), cells(m, 122, 30));
    const heroBlock = (font = 34) => VStack({ align: "leading", spacing: 0, ...LEFT }, hero("Tesla score", fmt(m.score), font, { minScale: 0.8 }), second(cap, 15, { padding: { top: 4 } }));
    const top = HStack({ spacing: 16, align: "top", height: 84, maxWidth: "infinity" }, heroBlock(), cells(m, 117, 84));
    if (f === "medium") return VStack(col, HStack({ spacing: 16, align: "top", height: 122, maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0, ...LEFT }, heroBlock(), Spacer({ minLength: 0 }), weakLine), cells(m, 117, 122)));
    const lastText = second(lastLine, 13, { ...LEFT, minScale: 0.8 });
    const cell = (i, w) => { const p = m.ps[i]; return p ? VStack({ align: "leading", spacing: 4, width: w }, HStack({ spacing: 4, width: w }, t(p.name, 13, "semibold", LEFT), second(K(p.pts), 13, { width: 36, frameAlign: "trailing" })), bar(m, i, w)) : Spacer(); };
    const row = (i, w) => HStack({ spacing: 8, height: 28, maxWidth: "infinity", frameAlign: "leading" }, t(m.ps[i].name, 13, "semibold", { width: 104, frameAlign: "leading" }), bar(m, i, w - 104 - 36 - 16), second(K(m.ps[i].pts), 13, { width: 36, frameAlign: "trailing" }));
    if (f === "large") {
      const pitch = Math.floor((room - 84 - 12 - 16 - 12) / 5), rows = [0, 1, 2, 3, 4].map(r => HStack({ spacing: 16, align: "top", height: pitch, maxWidth: "infinity" }, cell(2 * r, 143), cell(2 * r + 1, 143)));
      return VStack(col, top, Spacer({ minLength: 12 }), rows, Spacer({ minLength: 12 }), lastText);
    }
    // the next 100,000 step and the recent changes
    const next = Math.min(GOAL, (Math.floor(m.score / CELL) + 1) * CELL), news = m.log.map(e => HStack({ spacing: 8, height: 24, maxWidth: "infinity", frameAlign: "leading" }, second(e.day, 13, { width: 48, frameAlign: "leading" }), t((e.delta ? (e.delta > 0 ? "+" : "−") + fmt(Math.abs(e.delta)) + " · " : "") + e.note, 13, "regular", { ...LEFT, minScale: 0.8 })));
    const nextLine = HStack({ height: 24, maxWidth: "infinity" }, second("Next stop " + fmt(next) + " · " + fmt(next - m.score) + " to go", 13, LEFT));
    const history = VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, t("Recent changes", 15, "semibold", { height: 26, frameAlign: "leading" }), news, news.length < 4 ? nextLine : null);
    if (f === "extraLarge") return VStack(col, top, Spacer({ minLength: 12 }), m.ps.map((_, i) => row(i, 302)), Spacer({ minLength: 12 }), history);
    // extraWide (iPad): the score and the cells at the left, the ten pillars at the right
    const left = VStack({ align: "leading", spacing: 0, width: 335 }, heroBlock(48), Spacer({ minLength: 12 }), cells(m, 335, room - 98 - 12 - 16 - 12), Spacer({ minLength: 12 }), lastText);
    const right = VStack({ align: "leading", spacing: 0, width: 335 }, m.ps.map((_, i) => HStack({ spacing: 8, height: Math.floor(room / 10), maxWidth: "infinity", frameAlign: "leading" }, t(m.ps[i].name, 13, "semibold", { width: 110, frameAlign: "leading" }), bar(m, i, 335 - 110 - 36 - 16), second(K(m.ps[i].pts), 13, { width: 36, frameAlign: "trailing" }))));
    return VStack(col, HStack({ spacing: 32, align: "top", maxWidth: "infinity", height: room }, left, right));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const m = model(ctx); return Gauge({ value: m.score, min: 0, max: GOAL, valueLabel: String(Math.round(m.score / GOAL * 100)), label: "Tesla", style: "circularCapacity" }); },
    rectangular: ctx => { const m = model(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Tesla score", { font: 15, weight: "semibold", lineLimit: 1 }), Text(new Intl.NumberFormat(ctx.locale).format(m.score) + " of 1M", { font: 15, lineLimit: 1 }), Progress({ value: m.score, total: GOAL })); },
    inline: ctx => Text("Tesla " + K(model(ctx).score) + " of 1M", { lineLimit: 1 }),
  },
};
