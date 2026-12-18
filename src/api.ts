import { readToken } from "./creds.js";

// Par défaut la production — en dev local : GETUSER_API=http://127.0.0.1:8080.
export const BASE = (process.env.GETUSER_API ?? "https://api.getuser.io").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, public code: string, public body: unknown) {
    super(code);
  }
}

export async function api(
  path: string,
  { method = "GET", body, token, headers = {}, auth = true }:
  { method?: string; body?: unknown; token?: string | null; headers?: Record<string, string>; auth?: boolean } = {},
): Promise<unknown> {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "content-type": "application/json",
      ...(auth ? { authorization: `Bearer ${token ?? readToken() ?? ""}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json: unknown = {};
  try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text }; }
  if (!res.ok) {
    const code = (json as { code?: string }).code ?? `http_${res.status}`;
    throw new ApiError(res.status, code, json);
  }
  return json;
}
