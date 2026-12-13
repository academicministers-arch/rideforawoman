import "server-only";
import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { ResponseData } from "./response-data";

type Doc = InstanceType<typeof PDFDocument>;
const C = { forest: "#225843", forestDark: "#19392e", forestLight: "#dcede3", clay: "#c9622b", sand: "#f5efe5", sandDark: "#dccdb4", ink: "#1d2a24", soft: "#3f4d45", mute: "#5f6d65", red: "#a94d22", amber: "#e6a875", white: "#ffffff" };
const W = 595.28, H = 841.89, M = 44, CW = W - M * 2, TOP = 60, BOTTOM = H - 56;

/** Built-in PDF fonts only cover Western European characters; swap or drop anything else. */
const clean = (s: string) => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...")
  .replace(/[•●▪]/g, "-").replace(/[^\u0009\u000A -~ -ÿ]/g, "");

const kindName = (k: string) => (k === "accommodation" ? "Accommodation" : k === "restaurant" ? "Restaurant" : k);
const scoreColor = (v: number) => (v >= 4 ? C.forest : v >= 3 ? C.amber : C.red);
const ensure = (doc: Doc, h: number) => { if (doc.y + h > BOTTOM) { doc.addPage(); doc.y = TOP; } };

/** Safe file name for downloads, e.g. "feedback-RFW-AB12CD.pdf". */
export const responsePdfName = (ref: string) => `feedback-${ref.replace(/[^A-Za-z0-9-]/g, "")}.pdf`;

export async function renderResponsePdf(d: ResponseData, opts: { audience: "guest" | "admin" }): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margins: { top: TOP, bottom: 40, left: M, right: M }, bufferPages: true, info: { Title: `Feedback ${d.ref}`, Author: "Ride 4 a Woman", Subject: `${kindName(d.kind)} feedback`, Creator: "Ride 4 a Woman feedback platform" } });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res, rej) => { doc.on("end", () => res(Buffer.concat(chunks))); doc.on("error", rej); });

  /* ---- header band ---- */
  doc.rect(0, 0, W, 110).fill(C.forest);
  doc.rect(0, 110, W, 5).fill(C.clay);
  const logo = path.join(process.cwd(), "public", "logo.png");
  let tx = M;
  if (fs.existsSync(logo)) { try { doc.roundedRect(M, 24, 70, 64, 8).fill(C.sand); doc.image(logo, M + 4, 28, { fit: [62, 56], align: "center", valign: "center" }); tx = M + 86; } catch { /* logo is optional */ } }
  doc.fillColor("#b9dbc8").font("Helvetica-Bold").fontSize(9).text("RIDE 4 A WOMAN  ·  BWINDI, UGANDA", tx, 28, { characterSpacing: 1.2 });
  doc.fillColor(C.white).font("Helvetica-Bold").fontSize(22).text(`${kindName(d.kind)} feedback`, tx, 44, { width: W - tx - M });
  doc.fillColor(C.forestLight).font("Helvetica").fontSize(11).text(`Reference ${d.ref}  ·  Submitted ${d.submittedAt} (East Africa Time)`, tx, 74, { width: W - tx - M });
  doc.y = 136; doc.x = M;

  /* ---- summary tiles + details ---- */
  const y0 = doc.y;
  doc.roundedRect(M, y0, 150, 66, 8).fill(C.sand);
  doc.rect(M, y0 + 10, 3, 46).fill(d.overall !== null ? scoreColor(d.overall) : C.forest);
  doc.fillColor(C.mute).font("Helvetica-Bold").fontSize(7.5).text("OVERALL RATING", M + 14, y0 + 12, { characterSpacing: 0.6 });
  doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(26).text(d.overall !== null ? `${d.overall.toFixed(1)} / 5` : "n/a", M + 14, y0 + 26, { width: 130 });

  const rows: [string, string][] = [["Name", d.name ?? "Anonymous"], ["Date of visit", d.visitDate ?? "Not given"]];
  if (d.phone) rows.push(["Phone", d.phone]);
  if (d.email) rows.push(["Email", d.email]);
  let ry = y0 + 2; const rx = M + 170;
  for (const [k, v] of rows) {
    doc.fillColor(C.mute).font("Helvetica").fontSize(8.5).text(k.toUpperCase(), rx, ry, { width: 90, characterSpacing: 0.4, lineBreak: false });
    doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(10).text(clean(v), rx + 96, ry - 1, { width: CW - 170 - 96, lineBreak: false, ellipsis: true });
    ry += 16;
  }
  doc.y = Math.max(y0 + 66, ry) + 16; doc.x = M;

  /* ---- answers ---- */
  doc.fillColor(C.forestDark).font("Helvetica-Bold").fontSize(14).text("Questions and answers", M, doc.y, { width: CW });
  doc.fillColor(C.mute).font("Helvetica").fontSize(9).text("Shown exactly as the guest saw and answered them.", M, doc.y + 1, { width: CW });
  doc.moveDown(0.8);

  if (!d.answers.length) { doc.fillColor(C.mute).font("Helvetica").fontSize(10).text("No answers were recorded.", M, doc.y); }
  d.answers.forEach((a, i) => {
    const q = clean(`${i + 1}. ${a.label}`), ans = clean(a.text || "-");
    doc.font("Helvetica-Bold").fontSize(10.5);
    const hq = doc.heightOfString(q, { width: CW - 12, lineGap: 2 });
    doc.font("Helvetica").fontSize(10.5);
    const ha = doc.heightOfString(ans, { width: CW - 12, lineGap: 2 });
    ensure(doc, hq + ha + 22);
    const y = doc.y;
    doc.rect(M, y, 3, hq + ha + 6).fill(a.type.includes("rating") ? C.clay : C.forest);
    doc.fillColor(C.ink).font("Helvetica-Bold").fontSize(10.5).text(q, M + 12, y, { width: CW - 12, lineGap: 2 });
    doc.fillColor(C.soft).font(a.type === "long_text" ? "Helvetica-Oblique" : "Helvetica").fontSize(10.5).text(ans, M + 12, doc.y + 2, { width: CW - 12, lineGap: 2 });
    doc.y = y + hq + ha + 16; doc.x = M;
  });

  /* ---- footer note ---- */
  ensure(doc, 60);
  doc.moveDown(0.5);
  const note = opts.audience === "guest"
    ? "This is a copy of the feedback you sent to Ride 4 a Woman. Thank you for taking the time to help us improve."
    : "Confidential - for Ride 4 a Woman management use. Contact details are shown only to roles permitted to see them.";
  doc.fillColor(C.mute).font("Helvetica").fontSize(8.5).text(note, M, doc.y, { width: CW });

  /* ---- running header / page numbers ---- */
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    if (i > 0) { doc.fillColor(C.mute).font("Helvetica").fontSize(8).text(`Ride 4 a Woman  ·  Feedback ${d.ref}`, M, 28, { width: CW, lineBreak: false }); doc.moveTo(M, 42).lineTo(W - M, 42).lineWidth(0.5).strokeColor(C.sandDark).stroke(); }
    doc.moveTo(M, H - 42).lineTo(W - M, H - 42).lineWidth(0.5).strokeColor(C.sandDark).stroke();
    doc.fillColor(C.mute).font("Helvetica").fontSize(8).text(`Page ${i + 1} of ${range.count}`, M, H - 32, { width: CW, align: "right", lineBreak: false });
  }
  doc.end();
  return done;
                                                                                                           }
