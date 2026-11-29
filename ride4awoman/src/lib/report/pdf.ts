import "server-only";
import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { ReportData } from "./data";

type Doc = InstanceType<typeof PDFDocument>;
const C = { forest: "#225843", forestDark: "#19392e", forestLight: "#dcede3", clay: "#c9622b", clayLight: "#f8e6d6", sand: "#f5efe5", sandDark: "#dccdb4", ink: "#1d2a24", soft: "#3f4d45", mute: "#5f6d65", red: "#a94d22", amber: "#e6a875", white: "#ffffff" };
const W = 595.28, H = 841.89, M = 44, CW = W - M * 2, TOP = 60, BOTTOM = H - 56;

/** Built-in PDF fonts only cover Western European characters; swap or drop anything else. */
const clean = (s: string) => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...")
  .replace(/[•●▪]/g, "-").replace(/\*\*|__|`/g, "").replace(/^#{1,6}\s*/gm, "")
  .replace(/[^\u0009\u000A -~ -ÿ]/g, "");

const fmt1 = (n: number | null) => (n === null ? "n/a" : n.toFixed(1));
const kindName = (k: string) => (k === "accommodation" ? "Accommodation" : k === "restaurant" ? "Restaurant" : k);
const scoreColor = (v: number) => (v >= 4 ? C.forest : v >= 3 ? C.amber : C.red);

function ensure(doc: Doc, h: number) { if (doc.y + h > BOTTOM) { doc.addPage(); doc.y = TOP; } }

function section(doc: Doc, title: string, sub?: string) {
  ensure(doc, 70);
  doc.moveDown(0.6);
  const y = doc.y;
  doc.rect(M, y + 1, 4, sub ? 30 : 18).fill(C.clay);
  doc.fillColor(C.forestDark).font("Helvetica-Bold").fontSize(15).text(clean(title), M + 12, y, { width: CW - 12 });
  if (sub) doc.fillColor(C.mute).font("Helvetica").fontSize(9).text(clean(sub), M + 12, doc.y + 1, { width: CW - 12 });
  doc.moveDown(0.7);
  doc.x = M;
}

function para(doc: Doc, text: string, o: { size?: number; color?: string; bold?: boolean; indent?: number; gap?: number } = {}) {
  doc.font(o.bold ? "Helvetica-Bold" : "Helvetica").fontSize(o.size ?? 10.5).fillColor(o.color ?? C.soft);
  const t = clean(text);
  ensure(doc, doc.heightOfString(t, { width: CW - (o.indent ?? 0) }) + 4);
  doc.text(t, M + (o.indent ?? 0), doc.y, { width: CW - (o.indent ?? 0), lineGap: 2 });
  doc.moveDown(o.gap ?? 0.35);
  doc.x = M;
}

function bullets(doc: Doc, items: string[], color = C.clay) {
  for (const it of items) {
    const t = clean(it);
    doc.font("Helvetica").fontSize(10.5);
    const h = doc.heightOfString(t, { width: CW - 16, lineGap: 2 });
    ensure(doc, h + 6);
    const y = doc.y;
    doc.circle(M + 4, y + 6, 2.2).fill(color);
    doc.fillColor(C.soft).text(t, M + 16, y, { width: CW - 16, lineGap: 2 });
    doc.moveDown(0.3);
  }
  doc.x = M;
}

function kpiTiles(doc: Doc, tiles: { label: string; value: string; note?: string; color?: string }[]) {
  ensure(doc, 84);
  const gap = 10, w = (CW - gap * (tiles.length - 1)) / tiles.length, y = doc.y;
  tiles.forEach((t, i) => {
    const x = M + i * (w + gap);
    doc.roundedRect(x, y, w, 74, 8).fill(C.sand);
    doc.rect(x, y + 10, 3, 54).fill(t.color ?? C.forest);
    doc.fillColor(C.mute).font("Helvetica-Bold").fontSize(7.5).text(clean(t.label.toUpperCase()), x + 14, y + 12, { width: w - 20, characterSpacing: 0.6 });
    doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(25).text(clean(t.value), x + 14, y + 25, { width: w - 20 });
    if (t.note) doc.fillColor(C.mute).font("Helvetica").fontSize(8).text(clean(t.note), x + 14, y + 57, { width: w - 20, lineBreak: false });
  });
  doc.y = y + 88; doc.x = M;
}

function chartTitle(doc: Doc, title: string, sub?: string) {
  doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(11).text(clean(title), M, doc.y, { width: CW });
  if (sub) doc.fillColor(C.mute).font("Helvetica").fontSize(8.5).text(clean(sub), M, doc.y + 1, { width: CW });
  doc.moveDown(0.5);
}

function empty(doc: Doc, msg: string) { para(doc, msg, { color: C.mute, size: 9.5 }); }

/** Vertical bars: used for the 1-5 rating spread and responses over time. */
function columns(doc: Doc, data: { label: string; value: number; color?: string }[], o: { height?: number; width?: number; x?: number; maxLabels?: number } = {}) {
  const h = o.height ?? 120, w = o.width ?? CW, x0 = o.x ?? M;
  ensure(doc, h + 30);
  const y0 = doc.y, base = y0 + h;
  const max = Math.max(1, ...data.map((d) => d.value));
  const top = Math.max(4, Math.ceil((max * 1.15) / 4) * 4);
  doc.lineWidth(0.5).strokeColor(C.sandDark);
  for (let i = 0; i <= 4; i++) { const gy = base - (h * i) / 4; doc.moveTo(x0 + 26, gy).lineTo(x0 + w, gy).stroke(); doc.fillColor(C.mute).font("Helvetica").fontSize(7).text(String(Math.round((top * i) / 4)), x0, gy - 3, { width: 22, align: "right" }); }
  const slot = (w - 30) / data.length, bw = Math.min(40, slot * 0.62);
  const step = Math.max(1, Math.ceil(data.length / (o.maxLabels ?? 10)));
  data.forEach((d, i) => {
    const bh = (h * d.value) / top, x = x0 + 30 + i * slot + (slot - bw) / 2;
    if (d.value > 0) doc.roundedRect(x, base - bh, bw, bh, 2).fill(d.color ?? C.forest);
    if (d.value > 0 && data.length <= 14) doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(8).text(String(d.value), x - 6, base - bh - 11, { width: bw + 12, align: "center" });
    if (i % step === 0) doc.fillColor(C.mute).font("Helvetica").fontSize(7.5).text(clean(d.label), x - 14, base + 5, { width: bw + 28, align: "center" });
  });
  doc.y = base + 24; doc.x = M;
}

/** Line chart on a fixed 1-5 scale. Gaps (no responses) are skipped. */
function line(doc: Doc, data: { label: string; value: number | null }[], o: { height?: number; maxLabels?: number } = {}) {
  const h = o.height ?? 120, w = CW, x0 = M;
  ensure(doc, h + 30);
  const y0 = doc.y, base = y0 + h;
  doc.lineWidth(0.5).strokeColor(C.sandDark);
  for (let v = 1; v <= 5; v++) { const gy = base - (h * (v - 1)) / 4; doc.moveTo(x0 + 26, gy).lineTo(x0 + w, gy).stroke(); doc.fillColor(C.mute).font("Helvetica").fontSize(7).text(String(v), x0, gy - 3, { width: 22, align: "right" }); }
  const slot = (w - 30) / Math.max(1, data.length);
  const pts = data.map((d, i) => (d.value === null ? null : { x: x0 + 30 + i * slot + slot / 2, y: base - (h * (d.value - 1)) / 4, v: d.value }));
  doc.lineWidth(2).strokeColor(C.forest);
  let started = false;
  for (const p of pts) { if (!p) continue; if (!started) { doc.moveTo(p.x, p.y); started = true; } else doc.lineTo(p.x, p.y); }
  if (started) doc.stroke();
  const step = Math.max(1, Math.ceil(data.length / (o.maxLabels ?? 10)));
  pts.forEach((p, i) => {
    if (p) { doc.circle(p.x, p.y, 3).fill(C.clay); if (data.length <= 14) doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(7.5).text(p.v.toFixed(1), p.x - 14, p.y - 13, { width: 28, align: "center" }); }
    if (i % step === 0) doc.fillColor(C.mute).font("Helvetica").fontSize(7.5).text(clean(data[i].label), x0 + 30 + i * slot + slot / 2 - 24, base + 5, { width: 48, align: "center" });
  });
  doc.y = base + 24; doc.x = M;
}

/** Horizontal bars. With `scale5` the bars are coloured by how good the score is. */
function hbars(doc: Doc, rows: { label: string; value: number; text?: string; sub?: string }[], o: { max?: number; scale5?: boolean; color?: string; labelW?: number } = {}) {
  const labelW = o.labelW ?? 190, barX = M + labelW + 8, barW = CW - labelW - 8 - 62;
  const max = o.max ?? Math.max(1, ...rows.map((r) => r.value));
  for (const r of rows) {
    const label = clean(r.label);
    doc.font("Helvetica").fontSize(9);
    const lh = Math.min(doc.heightOfString(label, { width: labelW }), 24);
    const rh = Math.max(20, lh + 6);
    ensure(doc, rh + 2);
    const y = doc.y;
    doc.fillColor(C.ink).font("Helvetica").fontSize(9).text(label, M, y + (rh - lh) / 2 - 1, { width: labelW, height: 24, ellipsis: true });
    doc.roundedRect(barX, y + rh / 2 - 5, barW, 10, 5).fill(C.sand);
    const bw = Math.max(r.value > 0 ? 4 : 0, (barW * r.value) / max);
    if (bw > 0) doc.roundedRect(barX, y + rh / 2 - 5, bw, 10, 5).fill(o.scale5 ? scoreColor(r.value) : o.color ?? C.forest);
    doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(9).text(clean(r.text ?? String(r.value)), barX + barW + 8, y + rh / 2 - 5, { width: 54, lineBreak: false });
    doc.y = y + rh;
  }
  doc.moveDown(0.3); doc.x = M;
}

function quote(doc: Doc, q: { text: string; kind: string; date: string; overall: number | null }, color: string) {
  const t = clean(q.text);
  doc.font("Helvetica-Oblique").fontSize(10);
  const h = doc.heightOfString(`"${t}"`, { width: CW - 22, lineGap: 2 });
  ensure(doc, h + 30);
  const y = doc.y;
  doc.rect(M, y, 3, h + 16).fill(color);
  doc.fillColor(C.ink).font("Helvetica-Oblique").fontSize(10).text(`"${t}"`, M + 14, y + 1, { width: CW - 22, lineGap: 2 });
  doc.fillColor(C.mute).font("Helvetica").fontSize(8).text(clean(`${kindName(q.kind)} guest · ${q.date}${q.overall !== null ? ` · overall ${q.overall.toFixed(1)}/5` : ""}`), M + 14, doc.y + 2, { width: CW - 22 });
  doc.y += 8; doc.x = M;
}

export async function renderReportPdf(d: ReportData): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margins: { top: TOP, bottom: 40, left: M, right: M }, bufferPages: true, info: { Title: clean(d.title), Author: d.orgName, Subject: `Guest feedback - ${clean(d.periodLabel)}`, Creator: "Ride 4 a Woman feedback platform" } });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res, rej) => { doc.on("end", () => res(Buffer.concat(chunks))); doc.on("error", rej); });

  /* ---- cover band ---- */
  doc.rect(0, 0, W, 150).fill(C.forest);
  doc.rect(0, 150, W, 5).fill(C.clay);
  const logo = path.join(process.cwd(), "public", "logo.png");
  let tx = M;
  if (fs.existsSync(logo)) { try { doc.roundedRect(M, 34, 84, 76, 8).fill(C.sand); doc.image(logo, M + 4, 38, { fit: [76, 68], align: "center", valign: "center" }); tx = M + 100; } catch { /* logo is optional */ } }
  doc.fillColor("#b9dbc8").font("Helvetica-Bold").fontSize(9).text("RIDE 4 A WOMAN  ·  BWINDI, UGANDA", tx, 38, { characterSpacing: 1.2 });
  doc.fillColor(C.white).font("Helvetica-Bold").fontSize(26).text(clean(d.title), tx, 54, { width: W - tx - M });
  doc.fillColor(C.forestLight).font("Helvetica").fontSize(11.5).text(clean(d.periodLabel), tx, doc.y + 4, { width: W - tx - M });
  const gen = new Date(d.generatedAt).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kampala" });
  doc.fillColor("#b9dbc8").font("Helvetica").fontSize(9).text(`Prepared ${gen} (East Africa Time)`, tx, 128, { width: W - tx - M });
  doc.y = 176; doc.x = M;

  /* ---- 1. summary ---- */
  const k = d.kpi;
  const prevNote = (cur: number | null, prev: number | null | undefined, whole = false) => (prev == null || cur == null ? undefined : `${cur - prev >= 0 ? "+" : ""}${whole ? String(cur - prev) : (Math.round((cur - prev) * 10) / 10).toFixed(1)} vs previous period`);
  kpiTiles(doc, [
    { label: "Responses", value: String(k.total), note: prevNote(k.total, d.previous?.total, true) },
    { label: "Average rating", value: k.avg === null ? "n/a" : `${k.avg.toFixed(1)} / 5`, note: prevNote(k.avg, d.previous?.avg), color: k.avg !== null ? scoreColor(k.avg) : C.forest },
    { label: "Positive", value: `${k.positivePct}%`, note: "rated 4 or above" },
    { label: "Rated below 3", value: String(k.lowRated), note: `${k.openIssues} follow-up${k.openIssues === 1 ? "" : "s"} open`, color: k.lowRated ? C.red : C.forest },
  ]);
  section(doc, "Key findings", "Calculated directly from the responses in this period");
  bullets(doc, d.findings);

  /* ---- 2. charts ---- */
  ensure(doc, 250);
  section(doc, "Ratings at a glance", "How guests rated their overall experience");
  const dist = d.distribution;
  if (k.total === 0 || dist.every((x) => x.count === 0)) empty(doc, "No rated responses in this period.");
  else {
    const top = doc.y;
    chartTitle(doc, "Spread of overall ratings", "Number of responses at each rating (1 = poor, 5 = excellent)");
    columns(doc, dist.map((x) => ({ label: `${x.rating} star${x.rating === 1 ? "" : "s"}`, value: x.count, color: x.rating >= 4 ? C.forest : x.rating === 3 ? C.amber : C.red })), { height: 110, width: 250 });
    const afterLeft = doc.y;
    doc.y = top; 
    const sx = M + 275, sw = CW - 275;
    doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(11).text("Guest sentiment", sx, top, { width: sw });
    doc.fillColor(C.mute).font("Helvetica").fontSize(8.5).text("Positive 4+, neutral 3 to 3.9, negative below 3", sx, top + 14, { width: sw });
    const tot = d.sentiment.positive + d.sentiment.neutral + d.sentiment.negative || 1;
    let cx = sx; const by = top + 38;
    for (const [n, col] of [[d.sentiment.positive, C.forest], [d.sentiment.neutral, C.amber], [d.sentiment.negative, C.red]] as [number, string][]) { const bw = (sw * n) / tot; if (bw > 0) doc.rect(cx, by, bw, 22).fill(col); cx += bw; }
    let ly = by + 38;
    for (const [lab, n, col] of [["Positive", d.sentiment.positive, C.forest], ["Neutral", d.sentiment.neutral, C.amber], ["Negative", d.sentiment.negative, C.red]] as [string, number, string][]) {
      doc.rect(sx, ly + 1, 9, 9).fill(col); doc.fillColor(C.ink).font("Helvetica").fontSize(9.5).text(`${lab}: ${n} (${Math.round((n / tot) * 100)}%)`, sx + 16, ly, { width: sw - 16 }); ly += 18;
    }
    doc.y = Math.max(afterLeft, ly) + 4; doc.x = M;
  }

  section(doc, "Accommodation compared with restaurant");
  const kinds = d.byKind.filter((x) => x.count > 0);
  if (!kinds.length) empty(doc, "No responses in this period.");
  else hbars(doc, kinds.map((x) => ({ label: `${kindName(x.kind)} (${x.count} response${x.count === 1 ? "" : "s"})`, value: x.avg ?? 0, text: fmt1(x.avg) + " / 5" })), { max: 5, scale5: true });

  section(doc, "Trend over time", `Responses and average rating by ${d.grain === "day" ? "day" : d.grain === "week" ? "week (starting Monday)" : "month"}`);
  if (d.series.length < 2) empty(doc, "A trend needs responses on at least two different " + (d.grain === "month" ? "months" : d.grain + "s") + ". It will appear here as more feedback arrives.");
  else {
    const lab = (s: string) => (d.grain === "month" ? s : s.slice(5).replace("-", "/"));
    chartTitle(doc, "Responses received");
    columns(doc, d.series.map((s) => ({ label: lab(s.label), value: s.count, color: C.forest })), { height: 90 });
    chartTitle(doc, "Average overall rating", "Scale 1 to 5");
    line(doc, d.series.map((s) => ({ label: lab(s.label), value: s.avg })), { height: 100 });
  }

  /* ---- 3. scores by question ---- */
  doc.addPage(); doc.y = TOP;
  section(doc, "Scores by question", "Average out of 5 for every rated question (green 4+, amber 3 to 3.9, red below 3)");
  if (!d.questions.length) empty(doc, "No rated questions were answered in this period.");
  else for (const kind of ["accommodation", "restaurant"]) {
    const qs = d.questions.filter((q) => q.kind === kind);
    if (!qs.length) continue;
    ensure(doc, 60);
    doc.fillColor(C.clay).font("Helvetica-Bold").fontSize(9).text(`${kindName(kind).toUpperCase()} FORM`, M, doc.y, { characterSpacing: 0.8 }); doc.moveDown(0.4);
    hbars(doc, qs.map((q) => ({ label: q.label, value: q.avg, text: `${q.avg.toFixed(1)}  (${q.count})` })), { max: 5, scale5: true, labelW: 230 });
  }
  section(doc, "Most mentioned topics", "Topics found in guest answers (a response can mention several)");
  if (!d.topics.length) empty(doc, "No topics identified yet.");
  else hbars(doc, d.topics.map((t) => ({ label: t.topic, value: t.count })), { color: C.clay, labelW: 150 });

  /* ---- 4. narrative / talking points ---- */
  section(doc, "Points for the meeting", "Suggested discussion points based on the figures");
  bullets(doc, d.talkingPoints, C.forest);
  if (d.ai) {
    section(doc, "Written summary");
    ensure(doc, 40);
    const y = doc.y;
    doc.roundedRect(M, y, CW, 20, 4).fill(C.clayLight);
    doc.fillColor(C.red).font("Helvetica-Bold").fontSize(8).text("AI-GENERATED FROM THE FEEDBACK ABOVE. CHECK AGAINST THE FIGURES AND COMMENTS BEFORE ACTING.", M + 10, y + 7, { width: CW - 20, characterSpacing: 0.3 });
    doc.y = y + 30; doc.x = M;
    for (const block of clean(d.ai.text).split(/\n+/)) {
      const t = block.trim(); if (!t) continue;
      const isHead = /^(overview|what is going well|what needs attention|suggested actions for the meeting)\b:?$/i.test(t.replace(/[*#:]/g, "").trim()) || /^(overview|what is going well|what needs attention|suggested actions)/i.test(t) && t.length < 45;
      if (isHead) { doc.moveDown(0.3); para(doc, t.replace(/[*#:]/g, ""), { bold: true, color: C.forestDark, size: 11.5, gap: 0.2 }); }
      else if (/^[-*\d]+[.)]?\s/.test(t)) bullets(doc, [t.replace(/^[-*\d]+[.)]?\s+/, "")]);
      else para(doc, t);
    }
    para(doc, `Written by ${d.ai.model}. Guest names and contact details are never sent to the AI.`, { size: 8, color: C.mute });
  }

  /* ---- 5. guest voices ---- */
  if (d.includeComments) {
    section(doc, "In the guests' own words", "Quoted as written, without names or contact details");
    if (!d.highlights.length && !d.concerns.length) empty(doc, "No written comments in this period.");
    if (d.highlights.length) { doc.fillColor(C.forest).font("Helvetica-Bold").fontSize(9.5).text("WHAT GUESTS ENJOYED", M, doc.y, { characterSpacing: 0.8 }); doc.moveDown(0.5); for (const q of d.highlights) quote(doc, q, C.forest); }
    if (d.concerns.length) { ensure(doc, 60); doc.moveDown(0.5); doc.fillColor(C.red).font("Helvetica-Bold").fontSize(9.5).text("COMMENTS AND SUGGESTIONS FOR IMPROVEMENT", M, doc.y, { characterSpacing: 0.8 }); doc.moveDown(0.5); for (const q of d.concerns) quote(doc, q, C.clay); }
  }

  /* ---- notes ---- */
  ensure(doc, 150);
  section(doc, "About this report");
  para(doc, "Figures come from the feedback guests submitted through the Ride 4 a Woman website. Ratings are shown on a 1 to 5 scale; questions answered as Poor, Fair, Good or Great are converted to the same scale. Averages from fewer than 10 responses are indicative only. This report is a snapshot taken on the date shown and does not change afterwards. It is intended for the management team: please do not publish it.", { size: 9, color: C.mute });

  /* ---- running header / footer ---- */
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    if (i > 0) { doc.fillColor(C.mute).font("Helvetica").fontSize(8).text(clean(`${d.orgName}  ·  ${d.title}`), M, 28, { width: CW * 0.7, lineBreak: false }); doc.text(clean(d.periodLabel), M + CW * 0.5, 28, { width: CW * 0.5, align: "right", lineBreak: false }); doc.moveTo(M, 42).lineTo(W - M, 42).lineWidth(0.5).strokeColor(C.sandDark).stroke(); }
    doc.moveTo(M, H - 42).lineTo(W - M, H - 42).lineWidth(0.5).strokeColor(C.sandDark).stroke();
    doc.fillColor(C.mute).font("Helvetica").fontSize(8).text("Confidential - for Ride 4 a Woman management use", M, H - 32, { width: CW * 0.7, lineBreak: false });
    doc.text(`Page ${i + 1} of ${range.count}`, M + CW * 0.7, H - 32, { width: CW * 0.3, align: "right", lineBreak: false });
  }
  doc.end();
  return done;
}