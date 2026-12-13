import { test } from "node:test";
import assert from "node:assert/strict";

import { signPdfToken, verifyPdfToken, PDF_TOKEN_TTL_MS } from "../../src/lib/report/pdf-token";

process.env.AUTH_SECRET = "x".repeat(40); // read lazily by the module, so setting it after import is fine

test("a fresh token verifies for its own reference", () => {
  assert.equal(verifyPdfToken("RFW-ABC234", signPdfToken("RFW-ABC234")), true);
});
test("a token does not work for a different reference", () => {
  assert.equal(verifyPdfToken("RFW-ZZZ999", signPdfToken("RFW-ABC234")), false);
});
test("an expired token is rejected", () => {
  const t = signPdfToken("RFW-ABC234", Date.now() - PDF_TOKEN_TTL_MS - 1000);
  assert.equal(verifyPdfToken("RFW-ABC234", t), false);
});
test("tampered or malformed tokens are rejected", () => {
  const t = signPdfToken("RFW-ABC234");
  assert.equal(verifyPdfToken("RFW-ABC234", t.slice(0, -2) + "xx"), false);
  assert.equal(verifyPdfToken("RFW-ABC234", ""), false);
  assert.equal(verifyPdfToken("RFW-ABC234", "999999999999999.abc"), false);
});
