// ICONS. `Icon(name, {style, fill})` draws Phosphor Icons by their names ("arrow-up-right"), in a square of 1.2 x the font. No SF Symbols, no logos. The drawing is smaller than its square: font 17 beside words and in buttons, 20 in a tile. Find a name: `check.mjs --icons coffee rain`.
// STYLES. No `style`: lines, for controls and beside words; bold at weight semibold or more, also an inherited one ("bold" and "regular" force it). "fill": solid, for the on state, tiny sizes and busy ground. "duotone": thin lines over a pale shape, for things (sun, cup, pet) from font 17 on: take it where icons tell rows or cells apart, and for an empty state. The prop `fill` gives that shape a second color: the thing's own or the accent. Keep it far from the lines' color in both modes, as in `Icon("sun", {font: 28, style: "duotone", color: "#3A2A00", fill: "#FFC53D"})`; under white lines take a middle or deep tone. A tinted or clear Home Screen drops that color: never show a state by it. 1 style for the things of a widget, plus "fill" for on. plus, minus, x, check, checks and dots-three keep lines: fill and duotone put them in a box. fill does so with waves, chart-line and list-checks too, and puts snowflake on a disc.
// AN IDEA that you may use, not a rule: if the widget is about 1 thing that an icon shows well (a cat, a plant, a coffee, a race, a target), 1 duotone icon of it in 2 colors, font 40 to 56, can name the subject in the FIRST picture. Pick its place by the direction: beside the title, beside the number, in a corner, in a ring, on a badge or a stamp. Look the thing up with `--icons`. Leave it out where you draw the thing, or where the number or the manner needs the room.
// Actions: plus minus x check checks plus-circle x-circle check-circle circle play pause stop shuffle arrow-clockwise (refresh) arrow-counter-clockwise (reset) arrow-bend-up-left (undo) arrows-clockwise pencil-simple trash copy export (share) magnifying-glass gear-six dots-three
// Arrows: arrow-up arrow-down arrow-left arrow-right arrow-up-right arrow-square-out caret-up caret-down caret-left caret-right trend-up trend-down
// State: warning warning-circle info question prohibit seal-check lock lock-open eye eye-slash bell bell-slash cloud-slash (offline) star heart flag push-pin thumbs-up smiley crown target trophy lightning lightbulb fire sparkle
// Time, sky, place: clock timer alarm hourglass calendar sun sun-horizon moon moon-stars cloud cloud-sun cloud-rain cloud-snow cloud-fog cloud-lightning drop wind snowflake umbrella thermometer globe map-pin house buildings tree leaf mountains waves
// Things: envelope chat phone user users book-open note file folder list-checks gift ticket key coffee fork-knife pill barbell bed bicycle car train airplane person-simple-run paw-print plant credit-card wallet coins chart-bar chart-line gauge camera music-note headphones game-controller dice-five cake wrench broom brain
// 4 names draw another thing than in Phosphor: memory a brain, notification a bell, share an arrow out of a box, book an open book. Names in older widgets (add, starFilled) still work. Weather in 2 or 3 colors: `skyGlyph` of parts.js, not mixed with the cloud icons. If no icon shows the thing: draw it, say it in a word, or leave it out: no icon of another meaning, no emoji in its place. A thin icon over 40 pt is no hero: take duotone or fill, or draw it.

// 1. FUNCTIONS. Copy into widget.js only those that you use, as they are, with those that they call. x, y, w, h, d, r are points from the top left. A part with x and y goes into pin(...).
// PARTS. Copy the ones that you need, as they are. x, y, w, h, d are points from the top left of the widget. A part with x and y goes into pin(...).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);   // a part with its own 0...1 room for Paths
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;                                       // the same chance at each render
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
// system(): the parts of TYPE AND GRID in 1 palette, each color a {light, dark} pair or 1 value. With no argument: the white card. root: the props of the root. t: a text in the ink, second: in gray. hero: a value under its label. pair: a title over its gray line. chip: a value on a flat sign. tile: an icon on a plate. box: a group on the well color. main and quiet take o.icon and o.font. round: a button with only an icon. Its code is in the example.
// DATES AND COUNTS. Do not work out a date, a count of days, a streak or the moon anew: copy these, as they are. The first 5 (DAY, dayAt, FORMATS and formatOf, dayOf, partsOf) go with each of the others.
// A day is a whole number here: the count of calendar days since Jan 1 1970. Days add and subtract as numbers, with no hours, no zone and no change of the clocks between them. dayAt, dayOf, nextOccurrence and nextWeekday give such a day.
// now is ctx.now and zone is ctx.timeZone, each time. when: ms, seconds (as many APIs send them), a Date, a day, or a text of an API ("2026-11-30", "2026-11-30T18:00": the day as it stands there. With "Z" or "+01:00" at its end: that moment, in the zone).
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);                                       // "1 day", "2 days", "0 days"
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };   // a birthday, a holiday: today counts. Feb 29 waits for a leap year. Feb 30: undefined
const nextWeekday = (weekday, now, zone) => { const today = dayOf(now, zone); return today + (weekday - partsOf(today).weekday + 7) % 7; };   // today counts
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);                                      // a forecast: daysFrom(dayOf(now, zone), 5)
// For `timeline`: 1 picture ahead at the start of each of the next n days, by the iPhone's own clock and zone. No code runs by itself at midnight. With `refreshMinutes: 720` the list is made anew long before it ends, and each entry costs memory and time, so 3 are enough: timeline(ctx) { return midnights(ctx.now); }
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);         // the 7 days of the week that holds the day. firstWeekday: 0 Sunday, 1 Monday
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };   // ISO 8601
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };   // rows of 7 cells. Leave a cell empty, or faint, when inMonth is false
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));   // the head of the grid, in the same order
// markOf(day): true (or 1, or a time) when the day is done, false when it has failed, undefined when it has no mark. Today with no mark is still open and does not end the streak. Today failed gives 0. The count stops at the first day that is not done, and after 10 years.
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));   // the % for the words, rounded. 100 only when all is done, 0 only when nothing is. The bar takes part / whole

// 2. THE EXAMPLE for your build. Take its build and its finish (type, gaps, parts, calm), not its colors. For the very same subject keep its motif too.
// EXAMPLE, level 1. Build: a sum that is paid off: 1 exact number, 1 sign with the share, 1 bar to a key, a table by year. The request: "I want a widget for my home screen. mortgage payoff progress: 412k original, 371,200 left, 2.9%, 2,150 a month. show how much is paid and when it's done"
// Level 1, calm: flat teal, white ink, 1 peach accent for what is paid. Learn: 1 hero number and 1 motif, a flat sign that holds the share paid over 1 thick bar that ends at a key; what stands over a List has a set height; the List holds only the rows that fit; the numbers are worked out in code.
// widget.json: "updates": [{"kind": "clock", "origin": "inferred", "every": 43200}]
// look: {"idea":"How much is paid, and when it is done","hero":"The exact sum that is paid, a sign with the share, a bar to a key","verdict":"none","archetype":"level","palette":"teal, white ink, peach for what is paid","type":"default, sum 34 under its label"}
const LOAN = { original: 412000, balance: 371200, rate: 0.029, payment: 2150, asOf: [2026, 10] };   // the balance of November 2026 (month: 0 to 11). One payment in each month after it
// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), INK = "#FFFFFF", PEACH = P("#FFDDB8", "#FFD2A3"), ON = "#064349", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, hero, root } = system({ ground: P("#005A60", "#064349"), well: P("#00474D", "#043238"), ink: INK, gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: PEACH });
// The schedule: bal[k] is the balance after k payments. Each month: interest on the balance, then the payment. The last payment is smaller.
function plan(ctx) {
  const now = new Date(ctx.now), r = LOAN.rate / 12, bal = [LOAN.balance], cost = [0];
  while (bal[bal.length - 1] > 0.005 && bal.length < 1200) { const b = bal[bal.length - 1], i = b * r; bal.push(Math.max(0, b + i - Math.min(LOAN.payment, b + i))); cost.push(i); }
  const n = bal.length - 1, gone = Math.max(0, Math.min(n, (now.getFullYear() - LOAN.asOf[0]) * 12 + now.getMonth() - LOAN.asOf[1])), end = new Date(LOAN.asOf[0], LOAN.asOf[1] + n, 1);
  const years = []; for (let y = Math.min(now.getFullYear(), end.getFullYear()); y <= end.getFullYear(); y++) { const b = bal[Math.max(0, Math.min(n, (y - LOAN.asOf[0]) * 12 + 11 - LOAN.asOf[1]))]; years.push({ year: y, left: b, share: 1 - b / LOAN.original }); }
  return { left: bal[gone], paid: LOAN.original - bal[gone], share: 1 - bal[gone] / LOAN.original, months: n - gone, end, years, interest: cost.slice(gone + 1).reduce((a, b) => a + b, 0) };
}
widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { const d = new Date(ctx.now); return [{ at: new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() + 1000, state: {} }]; },   // the next payment
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, p = plan(ctx), xl = f === "extraLarge";
    const money = v => new Intl.NumberFormat(ctx.locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
    const pct = v => new Intl.NumberFormat(ctx.locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
    const done = new Intl.DateTimeFormat(ctx.locale, { month: "short", year: "numeric" }).format(p.end), span = Math.floor(p.months / 12) + "y " + (p.months % 12) + "mo";
    const MINE = { monospacedDigit: true, privacy: true }, col = { ...root, align: "leading", spacing: 0 }, end = p.months ? done : "Paid off";
    const sum = (label, size) => hero(label, money(p.paid), size, { minScale: 0.8, privacy: true });
    // The sign: 1 flat block with the share. The bar: a track, the part that is paid, the key at its end.
    const sign = (line, font, o) => VStack({ spacing: 4, background: PEACH, cornerRadius: 16, accentable: true, margin: { trailing: -4, top: -4 }, ...o },
      t(p.months ? pct(p.share) : "100%", font, "bold", { color: ON, privacy: true }), line ? t(line, 15, "regular", { color: ON, privacy: true }) : null);
    const bar = h => { const w = W - 40 - 28; return HStack({ spacing: 8, height: 20, label: "Share paid" }, ZStack({ align: "leading", width: w, height: h }, Capsule({ fill: "#FFFFFF26" }),
      Capsule({ fill: PEACH, width: Math.max(h, w * p.share), privacy: true, accentable: true })), Icon("key", { font: 17, style: "fill", color: PEACH, width: 20, height: 20, frameAlign: "trailing" })); };
    const state = (s, font, o) => t(s, font, "semibold", { color: PEACH, ...MINE, ...o }), gap = Spacer({ minLength: 0 }), of = "of " + money(LOAN.original / 1000) + "K";
    if (f === "small") return VStack(col, sum("Mortgage paid", 28), gap, bar(10), gap, HStack({ spacing: 0, align: "bottom", maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 4, ...LEFT }, second("Done", 13), state(end, 13)), sign(null, 15, { width: 58, height: 40, cornerRadius: 12, margin: { trailing: -4, bottom: -4 } })));
    const head = VStack({ align: "leading", spacing: 0, height: 122, maxWidth: "infinity" }, HStack({ spacing: 12, align: "top" }, VStack(LEFT, sum("Mortgage paid")), sign(of, 28, { width: 108, height: 74 })), gap, bar(12),
      HStack({ padding: { top: 6 }, maxWidth: "infinity" }, second(money(p.left) + " left", 13, MINE), Spacer(), state(p.months ? "Done " + done + " · " + span : end, 13)));
    if (f === "medium") return VStack(col, head);
    if (!p.months) return VStack(col, sum("Mortgage paid"), state(end, 15, { padding: { top: 6, bottom: 16 } }), bar(12), sign(of, 48, { ...FULL, margin: { horizontal: -4, bottom: -4, top: 16 } }));   // no table: the sign fills the room
    // The balance at each year's end, down to 0.
    const curve = VStack({ spacing: 4, padding: { top: 20 }, maxWidth: "infinity", height: 140, frameAlign: "top" },
      Chart({ type: "line", data: p.years.map(y => ({ x: String(y.year), y: Math.round(y.left) })), color: PEACH, lineWidth: 3, fill: { from: 0.2, to: 0 }, domain: [0, LOAN.original], mark: { at: 0, dot: 10 }, xAxis: false, yAxis: false, height: 100, maxWidth: "infinity", privacy: true }),
      HStack({ maxWidth: "infinity" }, second(p.years[0].year, 13), Spacer(), second(money(p.interest) + " interest to go", 13, MINE), Spacer(), second(p.end.getFullYear(), 13, MINE)));
    const room = H - 40 - 122 - (xl ? 140 : 0) - 44, n = Math.min(7, Math.floor(room / 30)), h = Math.floor(room / n), some = p.years.filter((_, i, all) => Math.floor((i + 1) * n / all.length) > Math.floor(i * n / all.length));   // n milestones, the last year among them
    const row = y => HStack({ spacing: 8, height: h, frameAlign: "bottom", maxWidth: "infinity" }, t(y.year, 15, "semibold", { ...MINE, ...LEFT }), second(money(y.left), 15, { width: 96, frameAlign: "trailing", ...MINE }), t(pct(y.share), 15, "semibold", { color: PEACH, width: 72, frameAlign: "trailing", ...MINE }));
    return VStack(col, head, xl ? curve : null, List({ id: "years", spacing: 0 }, Header({ height: 44, frameAlign: "bottom" }, second("Balance at year end", 15, LEFT)), some.map(row)));
  },
};
