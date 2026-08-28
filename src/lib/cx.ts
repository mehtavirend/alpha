/**
 * Class name joiner.
 *
 * It lives outside the primitives module because that file is a client
 * component: a plain function exported from a "use client" file becomes a
 * client reference and cannot be called during server rendering.
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
