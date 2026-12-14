import { describe, expect, it } from "vitest";
import { ALL_ROLES, ForbiddenError, MANAGERS, OWNERS, assertRole, parseAdminEmails } from "@/lib/roles";

describe("roles", () => {
  it("STAFF can't do manager things, OWNER can do everything", () => {
    expect(() => assertRole({ role: "STAFF" }, MANAGERS)).toThrow(ForbiddenError);
    expect(() => assertRole({ role: "MANAGER" }, OWNERS)).toThrow(ForbiddenError);
    for (const allowed of [ALL_ROLES, MANAGERS, OWNERS]) expect(() => assertRole({ role: "OWNER" }, allowed)).not.toThrow();
    expect(() => assertRole({ role: "STAFF" }, ALL_ROLES)).not.toThrow();
  });

  it("parses PLATFORM_ADMIN_EMAILS case-insensitively", () => {
    const set = parseAdminEmails(" Ana@Example.com, ,bob@x.com ");
    expect([...set]).toEqual(["ana@example.com", "bob@x.com"]);
    expect(parseAdminEmails(undefined).size).toBe(0);
  });
});
