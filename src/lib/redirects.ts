/**
 * Only same-site relative paths are allowed as post-login destinations ("/es/pedidos/ABC").
 * Rejects absolute URLs, protocol-relative "//evil.com" and backslash tricks (open-redirect).
 */
export function safeNextPath(next: string | undefined | null): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  if (/[\r\n\t]/.test(next)) return null;
  return next;
}
