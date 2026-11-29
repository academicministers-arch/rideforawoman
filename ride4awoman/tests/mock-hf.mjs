// Tiny stand-in for the Hugging Face router so the AI paths can be tested offline.
import http from "node:http";
let calls = 0;
http.createServer((req, res) => {
  let body = ""; req.on("data", (c) => (body += c));
  req.on("end", () => {
    calls++;
    if (req.url === "/__calls") { res.end(String(calls)); return; }
    const j = JSON.parse(body || "{}");
    const last = j.messages?.at(-1)?.content ?? "";
    const sys = j.messages?.[0]?.content ?? "";
    const reply = /unauthorized/.test(process.env.MOCK_MODE ?? "") ? null : `MOCK-REPLY (sys has knowledge: ${sys.includes("Noel's Cottage")}; user said: ${String(last).slice(0, 60)})`;
    if (!reply) { res.statusCode = 401; res.end("{}"); return; }
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: reply } }] }));
  });
}).listen(4010, "127.0.0.1", () => console.log("mock HF on 4010"));
