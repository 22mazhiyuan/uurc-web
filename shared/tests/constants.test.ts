import { describe, expect, it } from "vitest";

import { isSignalSessionId } from "../src/constants.js";

describe("signal session id", () => {
  it("accepts random ids and rejects anything guessable or unsafe as an object name", () => {
    expect(isSignalSessionId("0123456789abcdef0123456789abcdef")).toBe(true);
    expect(isSignalSessionId("3f2504e0-4f89-41d3-9a0c-0305e82c3301")).toBe(true);
    for (const value of [undefined, null, "", "main", "short", "../../etc/passwd-aaaaaaaa", "a".repeat(65)]) {
      expect(isSignalSessionId(value)).toBe(false);
    }
  });
});
