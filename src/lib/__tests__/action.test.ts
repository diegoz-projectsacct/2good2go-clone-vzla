import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { notFound, redirect } from "next/navigation";
import { UserError, formObject, runAction } from "@/lib/action";

describe("formObject", () => {
  it("trims strings and turns empty ones into undefined", () => {
    const fd = new FormData();
    fd.set("name", "  Panadería  ");
    fd.set("phone", "   ");
    fd.set("note", "");
    expect(formObject(fd)).toEqual({ name: "Panadería", phone: undefined, note: undefined });
  });

  it("ignores files", () => {
    const fd = new FormData();
    fd.set("photo", new Blob(["x"]), "a.jpg");
    expect(formObject(fd)).toEqual({});
  });
});

describe("runAction", () => {
  it("returns ok and passes through an id", async () => {
    expect(await runAction(async () => ({ id: "abc" }))).toEqual({ ok: true, id: "abc" });
    expect(await runAction(async () => {})).toEqual({ ok: true });
  });

  it("turns zod errors into a readable message", async () => {
    const res = await runAction(async () => {
      z.object({ qty: z.coerce.number().max(2) }).parse({ qty: "3" });
    });
    expect(res.error).toMatch(/^qty: /);
  });

  it("shows UserError messages as they are", async () => {
    expect(await runAction(async () => { throw new UserError("Ya no quedan bolsas"); })).toEqual({ error: "Ya no quedan bolsas" });
  });

  it("hides unexpected errors behind a generic message", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await runAction(async () => { throw new Error('relation "Order" does not exist'); });
    expect(res.error).not.toMatch(/relation/);
    spy.mockRestore();
  });

  it("lets redirect() and notFound() propagate", async () => {
    await expect(runAction(async () => redirect("/es"))).rejects.toThrow();
    await expect(runAction(async () => notFound())).rejects.toThrow();
  });
});
