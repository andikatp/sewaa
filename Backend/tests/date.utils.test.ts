import { describe, expect, test } from "bun:test";
import {
  addUtcDays,
  getStayDates,
  toUtcDateOnly,
  toWibDateOnly,
} from "../src/utils/date.utils.ts";

describe("date.utils", () => {
  test("toUtcDateOnly strips time component to UTC midnight", () => {
    const result = toUtcDateOnly("2026-12-19T14:35:59.000Z");
    expect(result.toISOString()).toBe("2026-12-19T00:00:00.000Z");
  });

  test("toWibDateOnly shifts UTC to UTC+7 before stripping time", () => {
    // 2026-12-19 18:00 UTC is 2026-12-20 01:00 WIB
    const result = toWibDateOnly("2026-12-19T18:00:00.000Z");
    expect(result.toISOString()).toBe("2026-12-20T00:00:00.000Z");
  });

  test("toWibDateOnly keeps same date before 17:00 UTC", () => {
    // 2026-12-19 16:59 UTC is 2026-12-19 23:59 WIB
    const result = toWibDateOnly("2026-12-19T16:59:00.000Z");
    expect(result.toISOString()).toBe("2026-12-19T00:00:00.000Z");
  });

  test("addUtcDays adds days and handles month/year rollover", () => {
    const dec31 = new Date("2026-12-31T00:00:00.000Z");
    expect(addUtcDays(dec31, 1).toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(addUtcDays(dec31, 3).toISOString()).toBe("2027-01-03T00:00:00.000Z");
  });

  test("getStayDates returns each night occupied without checkout date", () => {
    const checkIn = new Date("2026-12-19T00:00:00.000Z");
    const nights = getStayDates(checkIn, 3);
    expect(nights.map((d) => d.toISOString())).toEqual([
      "2026-12-19T00:00:00.000Z",
      "2026-12-20T00:00:00.000Z",
      "2026-12-21T00:00:00.000Z",
    ]);
  });
});

