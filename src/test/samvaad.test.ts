import { describe, expect, it } from "vitest";

import { parseReminderText } from "@/lib/samvaad";

describe("Samvaad reminder parsing", () => {
  it("parses the requested Hindi medicine reminder into a confirmed day and time", () => {
    const now = new Date(2026, 1, 25, 12, 0, 0);

    expect(parseReminderText("Kal subah 8 baje mujhe dawa yaad dilana.", now)).toEqual({
      title: "dawa",
      date: "2026-02-26",
      time: "08:00",
    });
  });
});