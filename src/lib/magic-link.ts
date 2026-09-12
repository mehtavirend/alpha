import { SignJWT, jwtVerify } from "jose";

/**
 * Email sign-in without a database.
 *
 * The link carries a short-lived signed token rather than a row in a tokens
 * table, which keeps the app deployable as a single Next.js server with no
 * datastore. The trade-off is that a link stays valid for its whole TTL even
 * after it has been used once, so the TTL is deliberately short. If single-use
 * links become a requirement, that is the point at which this needs a database.
 */
const TTL_MINUTES = 10;
const ISSUER = "alpha";
const AUDIENCE = "alpha:magic-link";

function secret(): Uint8Array {
  const value = process.env.AUTH_SECRET;
  if (!value) {
    throw new Error("AUTH_SECRET is not set, cannot sign or verify sign-in links.");
  }
  return new TextEncoder().encode(value);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  // Deliberately loose: the confirmation email is the real check.
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export async function createMagicToken(email: string): Promise<string> {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(`${TTL_MINUTES}m`)
    .sign(secret());
}

export async function readMagicToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const email = typeof payload.email === "string" ? payload.email : null;
    return email && isValidEmail(email) ? email : null;
  } catch {
    return null;
  }
}

export type EmailDeliveryConfig =
  | { mode: "development" }
  | { mode: "resend"; apiKey: string; from: string };

export type DeliveryResult =
  | { sent: false; devUrl: string }
  | { sent: true; messageId: string };

export function emailDeliveryConfig({
  nodeEnv = process.env.NODE_ENV,
  apiKey = process.env.RESEND_API_KEY,
  from = process.env.AUTH_EMAIL_FROM,
}: {
  nodeEnv?: string;
  apiKey?: string;
  from?: string;
} = {}): EmailDeliveryConfig {
  const normalizedKey = apiKey?.trim();
  const normalizedFrom = from?.trim();

  if (Boolean(normalizedKey) !== Boolean(normalizedFrom)) {
    throw new Error(
      "RESEND_API_KEY and AUTH_EMAIL_FROM must be configured together.",
    );
  }

  if (normalizedKey && normalizedFrom) {
    return { mode: "resend", apiKey: normalizedKey, from: normalizedFrom };
  }

  if (nodeEnv === "production") {
    throw new Error(
      "RESEND_API_KEY and AUTH_EMAIL_FROM are required in production.",
    );
  }

  return { mode: "development" };
}

/**
 * Send the confirmation email through Resend if it is configured; otherwise
 * hand the link back for local development. There is no third state where the
 * caller is told a message was sent that never left the building.
 */
export async function sendMagicLink(
  email: string,
  url: string,
  options: {
    config?: EmailDeliveryConfig;
    fetcher?: typeof fetch;
  } = {},
): Promise<DeliveryResult> {
  const config = options.config ?? emailDeliveryConfig();
  const fetcher = options.fetcher ?? fetch;

  if (config.mode === "development") {
    console.warn(
      `[auth] Email is not configured (RESEND_API_KEY / AUTH_EMAIL_FROM). Sign-in link for ${email}: ${url}`,
    );
    return { sent: false, devUrl: url };
  }

  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: email,
      subject: "Your Alpha sign-in link",
      text: [
        "Confirm your email to start practising.",
        "",
        url,
        "",
        `This link expires in ${TTL_MINUTES} minutes. If you did not request it, ignore this message.`,
      ].join("\n"),
      html: emailHtml(url),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend rejected the message (${response.status}): ${detail}`);
  }

  const payload: unknown = await response.json();
  const messageId =
    payload && typeof payload === "object" && "id" in payload
      ? (payload as { id?: unknown }).id
      : null;

  if (typeof messageId !== "string" || messageId.length === 0) {
    throw new Error("Resend accepted the request but did not return a message id.");
  }

  return { sent: true, messageId };
}

function emailHtml(url: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px;background:#efede8;font-family:ui-sans-serif,system-ui,sans-serif;color:#101720">
    <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #dfdad1;border-radius:10px">
      <tr>
        <td style="padding:32px">
          <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14px;color:#5f6976">Alpha</p>
          <h1 style="margin:0 0 16px;font-size:22px;font-weight:600">Confirm your email</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4a5666">
            Click below to finish signing in and pick up the path where you left it.
          </p>
          <a href="${url}" style="display:inline-block;background:#14315c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:6px;font-size:15px;font-weight:500">
            Confirm and sign in
          </a>
          <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5f6976">
            This link expires in ${TTL_MINUTES} minutes. If you did not request it, ignore this email.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export const MAGIC_LINK_TTL_MINUTES = TTL_MINUTES;
