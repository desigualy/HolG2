import { describe, it, expect } from "vitest";
import * as ForumModule from "@/lib/forum";

describe("Forum module wiring", () => {
  it("exports a module object", () => {
    expect(ForumModule).toBeDefined();
  });
});
