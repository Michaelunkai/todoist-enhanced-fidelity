import { rollForwardRecurrence } from "@/server/services/recurrence";

function formatLocalDate(value: Date) {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

describe("rollForwardRecurrence", () => {
  it("rolls daily recurrences forward by the configured interval", () => {
    const next = rollForwardRecurrence("daily", 2, new Date("2026-04-20T12:00:00.000Z"));
    expect(formatLocalDate(next)).toBe("2026-04-22");
  });

  it("rolls weekly recurrences by whole weeks", () => {
    const next = rollForwardRecurrence("weekly", 1, new Date("2026-04-20T12:00:00.000Z"));
    expect(formatLocalDate(next)).toBe("2026-04-27");
  });
});
