import { describe, expect, it } from "vitest";

import { hashPassword, normalizeUsername, verifyPassword } from "@/lib/password";

// The values the database starts with for the owner's first login.
const SEEDED = {
  salt: "e167f3e2b3eaa4426f5968b19125158b",
  hash: "b22febf1cc34722a3c232750e5955753e43ffe8688a63bd4257642efbd82d581",
};

describe("owner login", () => {
  it("accepts the initial password alemão123", async () => {
    expect(await verifyPassword("alemão123", SEEDED.salt, SEEDED.hash)).toBe(true);
  });

  it("rejects any other password", async () => {
    expect(await verifyPassword("alemao123", SEEDED.salt, SEEDED.hash)).toBe(false);
  });

  it("matches the username alemão whatever the capitals or spaces", () => {
    expect(normalizeUsername("  Alemão ")).toBe(normalizeUsername("alemão"));
  });

  it("accepts a changed password and no longer the old one", async () => {
    const next = await hashPassword("navalha-nova-2026");
    expect(await verifyPassword("navalha-nova-2026", next.salt, next.hash)).toBe(true);
    expect(await verifyPassword("alemão123", next.salt, next.hash)).toBe(false);
  });
});
