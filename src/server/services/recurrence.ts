import { addDays, addWeeks, addMonths, startOfDay } from "date-fns";

export function rollForwardRecurrence(
  cadence: string,
  intervalValue: number,
  anchorDate: Date,
) {
  const normalizedAnchor = startOfDay(anchorDate);

  if (cadence === "daily") {
    return addDays(normalizedAnchor, intervalValue);
  }

  if (cadence === "weekly") {
    return addWeeks(normalizedAnchor, intervalValue);
  }

  if (cadence === "monthly") {
    return addMonths(normalizedAnchor, intervalValue);
  }

  return normalizedAnchor;
}
