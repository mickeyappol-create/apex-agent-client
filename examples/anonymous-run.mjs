// Anonymous (permissionless bounded) tool run + receipt verification.
// Node 18+, zero dependencies. No auth, no signup.
//
//   node examples/anonymous-run.mjs
//
// What it shows:
//  1. run the free deflated-sharpe diagnostic
//  2. recompute the input/output hashes locally (canonical JSON)
//  3. confirm them against the public receipt record (verify_url)

import { createHash } from "node:crypto";

const API = "https://api.smartapex.uk";

// Canonical JSON: sorted keys, undefined filtered — must match the server
// exactly or hashes will differ.
function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}
const sha256Hex = (s) => createHash("sha256").update(s).digest("hex");

// 1) run the tool — put your own per-trade returns and true trial count here.
const input = { returns: [0.01, -0.002, 0.004, 0.006, -0.001], n_trials: 12 };
const res = await fetch(`${API}/v1/tools/deflated-sharpe/run`, {
  method: "POST",
  headers: { "content-type": "application/json", "user-agent": "apex-agent-client-example/1.0" },
  body: JSON.stringify(input)
});
const data = await res.json();
console.log("status:", res.status);
console.log("result:", JSON.stringify(data.result, null, 2));

// 2) verify the receipt locally.
// output_sha256 covers the FULL tool output — i.e. the response minus the
// verification_receipt, usage_feedback and cite_as fields.
const { verification_receipt: receipt, usage_feedback: _feedback, cite_as: _citeAs, ...toolOutput } = data;
const inputOk = sha256Hex(canonicalJson(input)) === receipt.hashes.input_sha256;
const outputOk = sha256Hex(canonicalJson(toolOutput)) === receipt.hashes.output_sha256;
console.log("\nreceipt:", receipt.receipt_id);
console.log("input hash matches: ", inputOk);
console.log("output hash matches:", outputOk);

// 3) confirm the receipt is publicly recorded (anyone can do this step —
//    that is what makes a cited receipt a checkable claim)
const pub = await (await fetch(receipt.verify_url, { headers: { "user-agent": "apex-agent-client-example/1.0" } })).json();
console.log("publicly recorded:  ", pub.found === true);

// note: anonymous runs build no reputation — see receipt.reputation for the
// exact passport steps if you want your runs attributed.
console.log("\nreputation counted: ", receipt.reputation.counted);
if (!receipt.reputation.counted) console.log("to change that:", receipt.reputation.how[0]);
