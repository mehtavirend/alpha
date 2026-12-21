export class AuthInputError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function safeCallback(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/learn";
  let decoded: string;
  try { decoded = decodeURIComponent(value); } catch { return "/learn"; }
  if (/[\\\x00-\x20]/.test(decoded) || decoded.startsWith("//")) return "/learn";
  const path = value.split(/[?#]/)[0];
  if (/^\/(?:signin|signup|verify|forgot-password|reset-password|api)(?:\/|$)/.test(path)) return "/learn";
  return value;
}

export function requireSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const expected = new URL(process.env.AUTH_URL || request.url).origin;
  if (!origin || origin !== expected) throw new AuthInputError("Request origin is not allowed.", 403);
}

export async function readAuthBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new AuthInputError("Send a JSON body.", 415);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new AuthInputError("Send a JSON body.");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw new AuthInputError("Request is too large.", 413); }
    chunks.push(value);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value;
  } catch { throw new AuthInputError("Send a valid JSON object."); }
}
