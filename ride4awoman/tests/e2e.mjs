// End-to-end checks against a running server:  BASE=http://localhost:3100 node tests/e2e.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE || "http://localhost:3100";
const SHOTS = process.env.SHOTS || "/tmp/shots";
fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const OWNER = { name: "Test Owner", email: "owner@example.test", pw: "Owner-Password-2026" };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

console.log("Public site");
await page.goto(BASE + "/");
ok((await page.title()).includes("Ride 4 a Woman"), "home page loads");
ok(await page.getByRole("heading", { name: "Your Experience Matters to Us" }).isVisible(), "hero headline");
const imgs = await page.$$eval("section img", (a) => a.map((i) => ({ src: i.src, w: i.naturalWidth })));
ok(imgs.length >= 4 && imgs.every((i) => i.w > 0), `hero + tiles photos load (${imgs.length})`);
await page.screenshot({ path: `${SHOTS}/home-desktop.png`, fullPage: true });
for (const p of ["/about", "/accommodation", "/restaurant", "/gallery", "/contact", "/privacy", "/feedback"]) {
  const r = await page.goto(BASE + p); ok(r.status() === 200, `${p} → 200`);
}
await page.goto(BASE + "/gallery");
ok((await page.$$("ul li img")).length === 17, "gallery shows all 17 supplied photos");
await page.screenshot({ path: `${SHOTS}/gallery.png`, fullPage: true });
await page.goto(BASE + "/restaurant"); await page.screenshot({ path: `${SHOTS}/restaurant.png`, fullPage: true });
await page.goto(BASE + "/accommodation"); await page.screenshot({ path: `${SHOTS}/accommodation.png`, fullPage: true });
ok((await page.locator('a[href*="wa.me/256785999112"]').count()) > 0, "WhatsApp link uses 256785999112");
ok((await page.locator('a[href="tel:+256785999112"]').count()) > 0, "tel link present");
ok((await page.goto(BASE + "/feedback/nonsense")).status() === 404, "unknown feedback form → 404");

console.log("Support widget");
await page.goto(BASE + "/contact");
await page.getByRole("button", { name: "Open customer support chat" }).click();
ok(await page.getByText("Hello! Welcome to Ride for a Woman").isVisible(), "greeting shown");
const wa = await page.locator('section[role=dialog] a[href*="wa.me"]').getAttribute("href");
ok(wa.startsWith("https://wa.me/256785999112?text="), "widget WhatsApp button prefilled");
ok((await page.locator('section[role=dialog] a[href="tel:+256785999112"]').count()) === 1, "widget urgent call button");
await page.getByLabel("Your message").fill("Do you have Noel's Cottage?");
await page.getByRole("button", { name: "Send message" }).click();
await page.getByText("MOCK-REPLY").waitFor({ timeout: 8000 });
ok(true, "AI reply rendered (via mock Hugging Face)");
ok((await page.getByText("sys has knowledge: true").count()) === 1, "knowledge base is sent to the model");
await page.screenshot({ path: `${SHOTS}/widget-desktop.png` });
await page.getByRole("button", { name: "Minimise chat" }).click();
ok(await page.getByRole("button", { name: "Open customer support chat" }).isVisible(), "widget minimises");

console.log("Feedback forms");
async function pick(p, label, name) { await p.getByRole("radiogroup", { name: label }).getByRole("radio", { name, exact: true }).click(); }
await page.goto(BASE + "/feedback/accommodation");
await page.getByLabel("Duration of stay (nights)").fill("3");
await page.getByLabel("Room number").fill("4");
await page.getByRole("button", { name: "Next" }).click();
await pick(page, "Service levels during your visit", "Great");
await pick(page, "Accommodation", "Great");
await pick(page, "House keeping and cleanliness", "Good");
await pick(page, "Main area cleanliness", "Great");
await pick(page, "Meals", "Good");
await page.screenshot({ path: `${SHOTS}/form-step1.png` });
await page.getByRole("button", { name: "Back" }).click();
ok((await page.getByLabel("Room number").inputValue()) === "4", "Back keeps earlier answers");
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("textbox", { name: "Things you most enjoyed about our lodge" }).fill("The veranda and the friendly staff. Breakfast was delicious.");
await page.getByRole("button", { name: "Next" }).click();
await page.getByLabel(/Your name/).fill("Grace Namukasa");
await page.getByLabel(/Email/).fill("grace@example.test");
await page.getByRole("button", { name: "Submit feedback" }).click();
await page.getByText("Please agree so we can store your details").waitFor();
ok((await page.getByText("Please agree so we can store your details").count()) === 1, "consent required when personal details given");
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Submit feedback" }).click();
await page.getByText("Thank you for your feedback").waitFor();
const ref1 = (await page.locator("p:has-text('Your reference')").textContent()).match(/RFW-\w+/)[0];
ok(!!ref1, `thank-you page with reference ${ref1}`);
await page.screenshot({ path: `${SHOTS}/form-thanks.png` });

// anonymous, low-rated restaurant feedback
await page.goto(BASE + "/feedback/restaurant");
for (const [l, n] of [["Service levels during your visit", "Poor"], ["Meals", "Poor"], ["Main area cleanliness", "Fair"]]) await pick(page, l, n);
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("textbox", { name: /Further comments/ }).fill("Food was cold and the service was slow.");
await page.getByRole("button", { name: "Next" }).click();
await page.getByRole("button", { name: "Submit feedback" }).click();
await page.getByText("Thank you for your feedback").waitFor();
ok(true, "anonymous restaurant feedback submitted without personal details");

// server-side validation cannot be bypassed
const bad = await page.request.post(BASE + "/api/feedback", { data: { kind: "accommodation", answers: {}, consent: false } });
ok(bad.status() === 422, "API rejects an empty submission (422)");
const bad2 = await page.request.post(BASE + "/api/feedback", { data: { kind: "restaurant", answers: { res_meals: 99 } } });
ok(bad2.status() === 422, "API rejects out-of-range rating");

console.log("Admin access control");
const anon = await browser.newContext(); const ap = await anon.newPage();
await ap.goto(BASE + "/admin/feedback"); ok(ap.url().includes("/admin/") && (ap.url().includes("/login") || ap.url().includes("/setup")), "anonymous user redirected away from admin");
ok((await ap.request.get(BASE + "/api/admin/export")).status() === 403, "CSV export forbidden when signed out");

console.log("Admin setup + login");
await page.goto(BASE + "/admin");
ok(page.url().endsWith("/admin/setup"), "first run redirects to setup");
const setup = async (token) => { await page.getByLabel("Setup token").fill(token); await page.getByLabel("Your name").fill(OWNER.name); await page.getByLabel("Email").fill(OWNER.email); await page.getByLabel("Password", { exact: true }).fill(OWNER.pw); await page.getByLabel("Confirm password").fill(OWNER.pw); await page.getByRole("button", { name: "Create administrator" }).click(); };
await setup("wrong-token-wrong-token");
await page.getByText("The setup token is not correct").waitFor(); ok(true, "wrong setup token rejected");
await setup("setup-token-for-testing-only-1234");
await page.waitForURL(BASE + "/admin");
ok(await page.getByRole("heading", { name: "Overview" }).isVisible(), "owner created and signed in");
ok((await page.goto(BASE + "/admin/setup")).status() === 404, "setup page disappears after first admin");

console.log("Dashboard");
await page.goto(BASE + "/admin");
await page.waitForSelector(".recharts-surface");
ok((await page.locator(".recharts-surface").count()) >= 5, "charts rendered");
ok(await page.getByText("Total submissions").isVisible(), "summary cards");
const total = await page.locator(".card:has(p:text-is('Total submissions')) p.text-2xl").first().textContent();
ok(total.trim() === "2", `total submissions from DB = 2 (got ${total.trim()})`);
ok(await page.getByText("Only 2 responses match these filters").isVisible(), "small-sample warning shown");
await page.waitForTimeout(1800); await page.screenshot({ path: `${SHOTS}/admin-overview.png`, fullPage: true });
await page.goto(BASE + "/admin?kind=restaurant"); ok(await page.getByText("1", { exact: true }).first().isVisible(), "kind filter works");

console.log("Feedback management");
await page.goto(BASE + "/admin/feedback");
ok((await page.locator("tbody tr").count()) === 2, "list shows 2 records");
await page.getByLabel(/Search/).fill("Grace"); await page.getByRole("button", { name: "Apply filters" }).click();
ok((await page.locator("tbody tr").count()) === 1, "search by name");
await page.goto(BASE + "/admin/feedback?status=anonymous"); ok((await page.locator("tbody tr").count()) === 1 && (await page.getByText("Anonymous").count()) >= 1, "anonymous filter");
await page.goto(BASE + "/admin/feedback?status=open"); ok((await page.locator("tbody tr").count()) === 1, "low-rated entry is flagged follow-up open");
await page.goto(BASE + "/admin/feedback?topic=Food%20%26%20drink"); ok((await page.locator("tbody tr").count()) >= 1, "topic filter");
await page.goto(BASE + "/admin/feedback?q=" + ref1); ok((await page.locator("tbody tr").count()) === 1, "search by reference");
await page.locator("tbody a").first().click(); await page.waitForURL(/\/admin\/feedback\/[0-9a-f-]{36}/);
ok(await page.getByText("Grace Namukasa").first().isVisible(), "detail shows customer name");
ok(await page.getByText("grace@example.test").isVisible(), "owner sees contact details");
ok(await page.getByText("The veranda and the friendly staff").isVisible(), "original answers shown");
await page.getByRole("button", { name: "Mark as reviewed" }).click(); await page.getByText("Marked as reviewed.").waitFor(); ok(true, "mark reviewed");
await page.getByLabel("New note").fill("Called guest to thank her."); await page.getByRole("button", { name: "Add note" }).click(); await page.getByText("Note added.").waitFor();
ok(await page.getByText("Called guest to thank her.").isVisible(), "internal note saved");
await page.getByRole("button", { name: "Generate summary" }).click(); await page.getByText("AI-generated · not the guest's words").waitFor({ timeout: 10000 }); ok(true, "per-record AI summary generated and labelled");
await page.screenshot({ path: `${SHOTS}/admin-detail.png`, fullPage: true });
await page.goto(BASE + "/admin/feedback?status=open"); await page.locator("tbody a").first().click(); await page.waitForURL(/\/admin\/feedback\/[0-9a-f-]{36}/);
await page.getByRole("button", { name: "Mark as resolved" }).click(); await page.getByText("Resolved", { exact: true }).first().waitFor(); ok(true, "mark resolved");
await page.goto(BASE + "/admin/feedback?status=open"); ok((await page.locator("tbody tr").count()) === 0 || (await page.getByText("No feedback matches").count()) === 1, "resolved item leaves open queue");
const csv = await page.request.get(BASE + "/api/admin/export"); const csvText = await csv.text();
ok(csv.status() === 200 && csvText.includes("Grace Namukasa") && csvText.includes("Reference"), "CSV export works");

console.log("AI range summary");
await page.goto(BASE + "/admin/summaries");
await page.getByRole("button", { name: "Generate summary" }).click();
await page.getByText("Only 2 response").waitFor(); ok(true, "insufficient-data message shown (needs 3)");

console.log("Form builder + versioning");
await page.goto(BASE + "/admin/forms/accommodation");
const before = await page.getByLabel("Question text").count();
await page.getByRole("button", { name: "Add question" }).click();
await page.getByLabel("Question text").last().fill("How was your arrival welcome?");
await page.getByLabel("Answer type").last().selectOption("single_choice");
await page.getByLabel("Option 1", { exact: true }).last().fill("Excellent"); await page.getByLabel("Option 2", { exact: true }).last().fill("Could be better");
await page.getByRole("button", { name: "Save draft" }).click(); await page.getByText("Draft saved").waitFor(); ok(true, "draft saved");
await page.getByRole("tab", { name: "preview" }).click(); ok(await page.getByText("Preview only").isVisible(), "preview mode");
await page.getByRole("tab", { name: "edit" }).click();
// rename an existing question and delete another; versioning must preserve old answers
await page.getByLabel("Question text").nth(2).fill("How spotless was our service?");
await page.getByRole("button", { name: "Delete question 10" }).first().click();
ok(await page.getByRole("alertdialog").isVisible(), "deleting a question asks for confirmation");
await page.getByRole("button", { name: "Cancel" }).click();
await page.getByRole("button", { name: "Publish", exact: true }).click();
ok(await page.getByRole("alertdialog").getByText("existing response").isVisible(), "publish confirmation mentions existing responses");
await page.getByRole("alertdialog").getByRole("button", { name: "Publish" }).click();
await page.getByText("Published. New responses will use this version").waitFor(); ok(true, "published new version");
await page.goto(BASE + "/feedback/accommodation");
await page.getByRole("button", { name: "Next" }).click();
ok(await page.getByText("How spotless was our service?").isVisible(), "guests see the new wording");
await page.goto(BASE + "/admin/feedback?q=" + ref1); await page.locator("tbody a").first().click(); await page.waitForURL(/\/admin\/feedback\/[0-9a-f-]{36}/);
ok(await page.getByText("Service levels during your visit").isVisible() && !(await page.getByText("How spotless was our service?").count()), "OLD submission still shows its ORIGINAL question text");
ok(await page.getByText("Version 1").isVisible(), "old submission tied to form version 1");

console.log("Announcements");
await page.goto(BASE + "/admin/announcements");
await page.getByLabel("Title").first().fill("Christmas opening");
await page.getByLabel("Description").first().fill("We are open all through the festive season.");
await page.getByLabel(/Published \(visible/).first().check();
await page.getByRole("button", { name: "Create announcement" }).click(); await page.getByText("Announcement created.").waitFor();
await page.goto(BASE + "/"); ok(await page.getByText("Christmas opening").isVisible(), "published announcement visible on home");
await page.screenshot({ path: `${SHOTS}/home-announcement.png`, fullPage: true });
await page.goto(BASE + "/admin/announcements"); await page.locator("summary").first().click();
await page.getByRole("button", { name: "Unpublish" }).click(); await page.waitForTimeout(800);
await page.goto(BASE + "/"); ok((await page.getByText("Christmas opening").count()) === 0, "unpublished announcement hidden from guests");
await page.goto(BASE + "/admin/announcements");
await page.getByLabel("Title").first().fill("Scheduled news"); await page.getByLabel("Description").first().fill("Future item.");
await page.getByLabel(/Publish on/).first().fill("2030-01-01T09:00"); await page.getByLabel(/Published \(visible/).first().check();
await page.getByRole("button", { name: "Create announcement" }).click(); await page.getByText("Announcement created.").waitFor();
await page.goto(BASE + "/"); ok((await page.getByText("Scheduled news").count()) === 0, "scheduled (future) announcement not shown yet");

console.log("Gallery admin");
await page.goto(BASE + "/admin/gallery");
ok(await page.getByText("ImageKit is not connected").isVisible(), "clear notice when ImageKit keys are missing");
await page.getByLabel("Title").nth(1).fill("Dining hall (main)"); await page.getByRole("button", { name: "Save changes" }).first().click(); await page.getByText("Saved.").first().waitFor(); ok(true, "edit photo details");
await page.getByRole("button", { name: /Move .* later/ }).first().click(); await page.waitForTimeout(800);
await page.screenshot({ path: `${SHOTS}/admin-gallery.png`, fullPage: true });
const blocked = await page.request.post(BASE + "/admin/gallery", { headers: { "Next-Action": "00" }, multipart: { x: "1" } });
ok(blocked.status() !== 500, "forged action call does not crash the server");

console.log("Meeting reports");
await page.goto(BASE + "/admin/reports");
await page.getByLabel("Report title (optional)").fill("Test meeting report");
await page.getByRole("button", { name: "Create report and link" }).click();
await page.getByText("Report created").waitFor();
const rpath = await page.getByRole("link", { name: "Open" }).first().getAttribute("href");
ok(/^\/r\/[\w-]{20,}$/.test(rpath), "report link created: " + rpath);
await page.screenshot({ path: `${SHOTS}/admin-reports.png`, fullPage: true });
const pub = await anon.request.get(BASE + rpath);
const body = await pub.body();
ok(pub.status() === 200 && (pub.headers()["content-type"] || "").includes("application/pdf") && body.subarray(0, 4).toString() === "%PDF", "link opens as a PDF without signing in");
fs.writeFileSync("/tmp/claude-0/report.pdf", body);
ok(!body.toString("latin1").includes("grace@example.test"), "no guest email inside the report file");
ok((await anon.request.get(BASE + "/r/not-a-real-token-1234567890")).status() === 404, "unknown report link returns 404");
await page.getByRole("button", { name: "Switch off" }).first().click();
await page.getByRole("button", { name: "Switch off" }).last().click();
await page.getByText("Link switched off").first().waitFor().catch(() => {});
ok((await anon.request.get(BASE + rpath)).status() === 404, "switched-off link stops working");

console.log("Team, roles and settings");
await page.goto(BASE + "/admin/team");
await page.getByLabel("Name", { exact: true }).fill("View Only"); await page.getByLabel("Email").fill("viewer@example.test"); await page.getByLabel("Role").selectOption("viewer"); await page.getByLabel("Temporary password").fill("Viewer-Password-2026");
await page.getByRole("button", { name: "Create account" }).click(); await page.getByText("Account created for").waitFor(); ok(true, "owner creates a viewer");
await page.goto(BASE + "/admin/settings");
ok(await page.getByText("Database usage").isVisible() && await page.getByText(/Using .* MB/).isVisible(), "database usage card");
ok(await page.getByText("Hugging Face AI").isVisible(), "integration status");
await page.screenshot({ path: `${SHOTS}/admin-settings.png`, fullPage: true });
await page.getByRole("button", { name: "Sign out" }).click(); await page.waitForURL(/login/);
await page.getByLabel("Email").fill("viewer@example.test"); await page.getByLabel("Password").fill("Viewer-Password-2026"); await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForURL(BASE + "/admin");
ok((await page.getByRole("link", { name: "Team" }).count()) === 0, "viewer does not see Team");
ok((await page.goto(BASE + "/admin/team")).url().includes("denied=1"), "viewer blocked from Team page");
await page.goto(BASE + "/admin/feedback"); await page.locator("tbody a").first().click(); await page.waitForURL(/\/admin\/feedback\/[0-9a-f-]{36}/);
ok(await page.getByText("Hidden for your role").isVisible() && !(await page.getByText("grace@example.test").count()), "viewer cannot see contact details");
ok((await page.getByRole("button", { name: "Mark as reviewed" }).count()) === 0, "viewer has no write controls");
ok((await page.request.get(BASE + "/api/admin/export")).status() === 403, "viewer cannot export");
await page.getByRole("button", { name: "Sign out" }).click(); await page.waitForURL(/login/);

console.log("Login protection");
for (let i = 0; i < 5; i++) { await page.getByLabel("Email").fill(OWNER.email); await page.getByLabel("Password").fill("wrong-password-" + i); await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForTimeout(1500); }
await page.getByLabel("Email").fill(OWNER.email); await page.getByLabel("Password").fill(OWNER.pw); await page.getByRole("button", { name: "Sign in" }).click();
await page.getByText(/locked|Too many/).waitFor(); ok(true, "account locks after repeated failures (even correct password refused)");
await page.screenshot({ path: `${SHOTS}/login.png` });

console.log("Chat fallback + injection");
await page.goto(BASE + "/contact");
await page.getByRole("button", { name: "Open customer support chat" }).click();
fs.writeFileSync("/tmp/hf_down", "1");
console.log("  (fallback checked separately in curl step)");

console.log("Mobile");
const m = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp = await m.newPage();
await mp.goto(BASE + "/"); await mp.screenshot({ path: `${SHOTS}/home-mobile.png` });
ok(await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "home has no horizontal scroll on phone");
await mp.getByRole("button", { name: "Open menu" }).click(); ok(await mp.getByRole("link", { name: "Gallery" }).last().isVisible(), "hamburger menu opens");
await mp.goto(BASE + "/feedback/accommodation"); await mp.getByRole("button", { name: "Open customer support chat" }).click();
await mp.waitForTimeout(500); await mp.screenshot({ path: `${SHOTS}/widget-mobile.png` });
const box = await mp.locator("section[role=dialog]").boundingBox();
ok(box.x === 0 && Math.round(box.width) === 390 && box.y + box.height <= 780 + 1, "widget is a full-width bottom sheet on phones");

ok(errors.length === 0, `no browser console errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);