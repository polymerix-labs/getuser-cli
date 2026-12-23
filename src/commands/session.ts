import { api, ApiError } from "../api.js";
import { readToken, writeToken, clearToken } from "../creds.js";
import { clearIdentities } from "../state.js";
import { info, fail, head, say, step, spinner, note, bold, dim, hi, ok } from "../out.js";
import { openUrl, sleep } from "../types.js";

// Session handling — sign-in is only asked when a command needs the service.

export async function ensureAuth(): Promise<void> {
  if (readToken()) return;
  note("\nConnect this terminal to Getuser. Sign in with GitHub if prompted.");
  await login();
}

async function login(): Promise<void> {
  const device = await api("/v1/sessions/device", {
    method: "POST", auth: false, body: { client: "cli" },
  }) as { device_code: string; user_code: string; verification_uri: string; interval: number; expires_in: number };
  head("Sign in");
  say(`Your browser is opening ${hi(device.verification_uri)}`);
  say(`Only authorize this terminal if the code matches:  ${bold(device.user_code)}`);
  openUrl(device.verification_uri);
  const spin = spinner("Waiting for you in the browser");
  const deadline = Date.now() + device.expires_in * 1000;
  while (Date.now() < deadline) {
    await sleep(device.interval * 1000);
    try {
      const res = await api("/v1/sessions/exchange", {
        method: "POST", auth: false, body: { device_code: device.device_code },
      }) as { access_token: string };
      spin.stop();
      writeToken(res.access_token);
      await step("Signed in", dim("token stored in ~/.config/getuser, readable only by you"));
      return;
    } catch (err) {
      if (err instanceof ApiError && err.code === "authorization_pending") continue;
      spin.stop();
      if (err instanceof ApiError && err.code === "access_denied")
        fail(3, "Sign-in was denied in the browser. Run getuser again when you are ready to retry.");
      if (err instanceof ApiError && ["expired_token", "invalid_grant"].includes(err.code))
        fail(5, "This code expired or was already used. Run getuser again.");
      throw err;
    }
  }
  spin.stop();
  fail(5, "Sign-in timed out — run getuser to try again.");
}

export function logout(): void {
  clearToken();
  // Cached account identities are token-scoped hints — dropping them on
  // sign-out means the next login re-resolves instead of reusing.
  try { clearIdentities(); } catch { /* state cleanup is best-effort */ }
  info(`  ${ok("✓")} Signed out — the local token is gone. Your projects and runs are untouched.`);
}
