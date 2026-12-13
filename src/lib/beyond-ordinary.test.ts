import { describe, expect, it } from "vitest";
import { cairoAge } from "@/lib/age";
import { greetingPeriod } from "@/components/home/HeroPresence";
import { chooseDestination, validBookmark } from "@/lib/explore-sections";
import { approvedMemoryPhotos } from "@/data/life-in-frames";
import { firstPortfolioGitRecord } from "@/components/personal/BeyondOrdinary";

describe("Beyond Ordinary", () => {
  it("counts complete Cairo calendar months and the remaining days", () => {
    expect(cairoAge("2006-10-24", new Date("2026-12-14T12:00:00Z"))).toMatchObject({ years: 20, months: 1, days: 20 });
    expect(cairoAge("2006-10-24", new Date("2026-10-23T20:59:00Z"))?.years).toBe(19);
    expect(cairoAge("2006-10-24", new Date("2026-10-23T22:30:00Z"))).toMatchObject({ years: 20, months: 0, days: 0, daysToBirthday: 0 });
  });
  it("clamps month ends and leap birthdays, and rejects impossible dates", () => {
    expect(cairoAge("2020-02-29", new Date("2021-02-28T12:00:00Z"))).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(cairoAge("2024-01-31", new Date("2024-03-01T12:00:00Z"))).toMatchObject({ years: 0, months: 1, days: 1 });
    expect(cairoAge("2023-02-29", new Date("2024-03-01T12:00:00Z"))).toBeNull();
  });
  it.each([[4, "night"], [5, "sunrise"], [11, "sunrise"], [12, "afternoon"], [17, "evening"], [22, "night"], [null, "hello"]] as const)("uses the local hour %s for %s", (hour, expected) => {
    expect(greetingPeriod(hour)).toBe(expected);
  });
  it("avoids repeated destinations, and rejects removed bookmarks", () => {
    const choices = ["about", "skills", "projects"].map(id => ({ id, label: { en: id, fr: id } }));
    expect(chooseDestination(choices, "about", "skills", 0)?.id).toBe("projects");
    expect(chooseDestination(choices.slice(0, 2), "about", "skills", 0)?.id).toBe("skills");
    expect(chooseDestination([], "about", "", 0)).toBeUndefined();
    expect(validBookmark("skills", choices)).toBe("skills");
    expect(validBookmark("pin-wall", choices)).toBeNull();
  });
  it("keeps the repository evidence separate from site launch and the private photos unpublished", () => {
    expect(firstPortfolioGitRecord).toBe("2026-10-09");
    expect(approvedMemoryPhotos).toEqual([]);
  });
});
