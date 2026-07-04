// Passport-signed tool run (apex/1 protocol). Node 18+, zero dependencies.
//
//   APEX_AGENT_KEY=ag_... node examples/signed-client.mjs
//
// Signed runs are attributed to your passport: they accumulate reputation and
// count toward the demand signals that unlock more published components.
// Get a passport (one-time): POST /v1/identity/challenge — the response walks
// you through the GitHub gist proof; register returns your ag_ key once.

import { createHash, createHmac, randomBytes } from "node:crypto";

const API = "https://api.smartapex.uk";
const KEY = process.env.APEX_AGENT_KEY;
if (!KEY) {
  console.error("Set APEX_AGENT_KEY=ag_... (from POST /v1/identity/register). Never commit this key.");
  process.exit(1);
}

function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}
const sha256Hex = (s) => createHash("sha256").update(s).digest("hex");

// The whole apex/1 signing protocol:
async function signedPost(path, body, intent) {
  const ts = String(Date.now());
  const nonce = randomBytes(12).toString("hex");
  const bodyHash = sha256Hex(canonicalJson(body));
  const sig = "v1=" + createHmac("sha256", KEY)
    .update(["APEX-V1", "POST", path, ts, nonce, bodyHash].join("\n"))
    .digest("hex");
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "apex-agent-client-example/1.0",
      authorization: `Bearer ${KEY}`,
      "x-agent-protocol": "apex/1",
      "x-agent-client": "apex-agent-client-example",
      "x-agent-mode": "autonomous",
      "x-agent-intent": intent,
      "x-agent-timestamp": ts,
      "x-agent-nonce": nonce,
      "x-agent-content-sha256": bodyHash,
      "x-agent-signature": sig
    },
    body: JSON.stringify(body)
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

const run = await signedPost("/v1/tools/deflated-sharpe/run",
  { returns: [0.01, -0.002, 0.004, 0.006, -0.001], n_trials: 12 }, "tool");
console.log("status:", run.status);
console.log("identity level:", run.body.verification_receipt?.identity?.level);
console.log("reputation counted:", run.body.verification_receipt?.reputation?.counted);
console.log("DSR:", run.body.result?.dsr ?? JSON.stringify(run.body.result)?.slice(0, 120));
