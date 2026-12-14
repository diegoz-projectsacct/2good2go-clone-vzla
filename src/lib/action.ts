import { isRedirectError } from "next/dist/client/components/redirect";
import { isNotFoundError } from "next/dist/client/components/not-found";
import { ZodError } from "zod";

export type ActionResult = { ok?: boolean; error?: string; id?: string };

/** An error whose message is safe to show the user as-is (Spanish copy, no internals). */
export class UserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserError";
  }
}

/**
 * Wraps a server action body so domain errors come back as { error } for a toast instead of
 * blowing up the page. redirect() / notFound() still propagate.
 * Unexpected errors are logged and shown as a generic message (no stack traces or SQL to users).
 */
export async function runAction(fn: () => Promise<void | { id?: string }>): Promise<ActionResult> {
  try {
    const res = await fn();
    return { ok: true, ...(res ?? {}) };
  } catch (e) {
    if (isRedirectError(e) || isNotFoundError(e)) throw e;
    if (e instanceof ZodError) {
      const issue = e.issues[0];
      const path = issue?.path.join(".");
      return { error: issue ? `${path ? `${path}: ` : ""}${issue.message}` : "Datos inválidos" };
    }
    if (e instanceof UserError) return { error: e.message };
    console.error(e);
    return { error: "Algo salió mal. Inténtalo de nuevo." };
  }
}

/** FormData → plain object; trims strings and turns "" into undefined so zod optionals work. */
export function formObject(fd: FormData): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string") out[k] = v.trim() === "" ? undefined : v.trim();
  });
  return out;
}
