/** Email formatting and delivery. AccountFlow owns single-use credentials. */
export function normalizeEmail(email: string): string { return email.trim().toLowerCase(); }
export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
const TTL_MINUTES = 10;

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
    purpose?: "signup" | "reset";
  } = {},
): Promise<DeliveryResult> {
  const config = options.config ?? emailDeliveryConfig();
  const fetcher = options.fetcher ?? fetch;
  const reset = options.purpose === "reset";
  const minutes = reset ? 30 : TTL_MINUTES;

  if (config.mode === "development") {
    return { sent: false, devUrl: url };
  }

  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: email,
      subject: reset ? "Reset your Alpha password" : "Confirm your Alpha email",
      text: [
        reset ? "Reset your Alpha password." : "Confirm your email, then create your password to start practising.",
        "",
        url,
        "",
        `This link expires in ${minutes} minutes. If you did not request it, ignore this message.`,
      ].join("\n"),
      html: emailHtml(url, reset),
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the message (${response.status}).`);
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

function emailHtml(rawUrl: string, reset: boolean): string {
  const url = rawUrl.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const title = reset ? "Reset your password" : "Confirm your email";
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px;background:#efede8;font-family:ui-sans-serif,system-ui,sans-serif;color:#101720">
    <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #dfdad1;border-radius:10px">
      <tr>
        <td style="padding:32px">
          <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14px;color:#5f6976">Alpha</p>
          <h1 style="margin:0 0 16px;font-size:22px;font-weight:600">${title}</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4a5666">
            ${reset ? "Choose a new password for your Alpha account." : "Confirm your email, then create a password for your Alpha account."}
          </p>
          <a href="${url}" style="display:inline-block;background:#14315c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:6px;font-size:15px;font-weight:500">
            ${title}
          </a>
          <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5f6976">
            This link expires in ${reset ? 30 : TTL_MINUTES} minutes. If you did not request it, ignore this email.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export const MAGIC_LINK_TTL_MINUTES = TTL_MINUTES;
