// Standalone stub API for the routing tests — must run in its own
// process: the tests drive the CLI with spawnSync, which would block a
// stub living in the test runner's event loop.
import { createServer } from "node:http";

const PID = "prj_smoke";
// STUB_STATUS=401 makes every API call unauthorized (expired-session test).
const FORCED = process.env.STUB_STATUS ? Number(process.env.STUB_STATUS) : 0;
// Device-login simulation: two pending answers then the token.
let exchanges = 0;
const LOGIN_ROUTES = [
  [/^POST \/v1\/sessions\/device$/, () => ({
    device_code: "dc_test", user_code: "UC-TEST",
    verification_uri: "http://localhost/verify", interval: 0, expires_in: 30 })],
  [/^POST \/v1\/sessions\/exchange$/, () => {
    exchanges += 1;
    return exchanges < 3
      ? { __status: 400, code: "authorization_pending" }
      : { access_token: "tok_new" };
  }],
];

const canned = [
  [/^GET \/v1\/projects\/[^/]+\/learnings$/, {
    learnings: [{ id: "lrn_1", status: "recommend", kind: "demand",
      subject: "s", claim: "c",
      recommendation: { action_type: "reply", channel: "devto", basis: "b" } }],
  }],
  [/^GET \/v1\/plans\/pl_1$/, {
    id: "pl_1", state: "ready", providers: ["devto"],
    contents: { devto: {} }, content_hash: "h", max_total_cents: 0,
  }],
  [/^GET \/v1\/projects\/[^/]+\/evidence\/ev_1$/, {
    evidence: { id: "ev_1", kind: "metric", title: "t",
      verification: "verified", content: {} },
  }],
  [/network\/recommendations|\/v1\/network\/rec_1/, {
    recommendation: { id: "rec_1", state: "proposed",
      host_project_id: PID, guest_project_id: "prj_x", slot: "s" },
  }],
];

const requests = [];
createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const raw = Buffer.concat(chunks).toString();
    if (req.url === "/__seen") {
      res.setHeader("content-type", "application/json");
      return res.end(JSON.stringify(requests.splice(0)));
    }
    requests.push({ method: req.method, url: req.url,
      body: raw ? JSON.parse(raw) : null });
    const loginHit = LOGIN_ROUTES.find(([re]) => re.test(`${req.method} ${req.url}`));
    const hit = canned.find(([re]) => re.test(`${req.method} ${req.url}`));
    res.setHeader("content-type", "application/json");
    if (FORCED && !loginHit) {
      res.statusCode = FORCED;
      return res.end(JSON.stringify({ code: "unauthorized" }));
    }
    if (loginHit) {
      const val = loginHit[1]();
      const status = val.__status ?? 200;
      delete val.__status;
      res.statusCode = status;
      return res.end(JSON.stringify(val));
    }
    res.end(JSON.stringify(hit ? hit[1] : {}));
  });
}).listen(0, "127.0.0.1", function () {
  console.log(`ready ${this.address().port}`);
});
