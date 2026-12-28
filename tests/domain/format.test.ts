import { describe, expect, it } from "vitest";
import { formatDate, frequencyLabel } from "@/messages/format";

describe("frequencyLabel", () => {
  it("describes each frequency in words", () => {
    expect(frequencyLabel({ type: "daily" })).toBe("Every day");
    expect(frequencyLabel({ type: "days", days: [5, 1, 3] })).toBe("Mon, Wed, Fri");
    expect(frequencyLabel({ type: "perWeek", times: 3 })).toBe("3× a week");
    expect(frequencyLabel({ type: "perWeek", times: 1 })).toBe("Once a week");
  });
});

describe("formatDate", () => {
  it("formats an ISO date for US readers without timezone drift", () => {
    expect(formatDate("2027-01-04")).toBe("Mon, Jan 4");
  });
});
