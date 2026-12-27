import type { Page } from "@playwright/test";

interface IntroObservation {
  contentInert: boolean;
  hasButton: boolean;
  status: string;
  brand: { x: number; y: number; segments: number; fill: string };
}

type IntroWindow = Window & { cinematicIntro?: IntroObservation };

export async function observeCinematicIntro(page: Page) {
  await page.addInitScript(() => {
    const state = window as IntroWindow;
    const observer = new MutationObserver(() => {
      const loader = document.querySelector("[data-cinematic-loader][data-active]");
      if (!loader) {
        if (state.cinematicIntro) observer.disconnect();
        return;
      }
      const brand = loader.querySelector(".red-aperture-mark");
      const mark = brand?.querySelector("svg path");
      if (!brand || !mark) return;
      if (!state.cinematicIntro) {
        const rect = brand.getBoundingClientRect();
        state.cinematicIntro = {
          contentInert: Boolean(document.querySelector("[data-cinematic-page-content][inert]")),
          hasButton: Boolean(loader.querySelector("button, [role=button]")),
          status: loader.querySelector("[role=status]")?.textContent ?? "",
          brand: {
            x: Math.abs(rect.x + rect.width / 2 - innerWidth / 2),
            y: Math.abs(rect.y + rect.height / 2 - innerHeight / 2),
            segments: brand.querySelectorAll(".red-aperture-segments i").length,
            fill: getComputedStyle(mark).fill,
          },
        };
      }
    });
    observer.observe(document, {
      subtree: true, childList: true, attributes: true, attributeFilter: ["data-active", "data-phase"],
    });
  });
}

export function readCinematicIntro(page: Page) {
  return page.evaluate(() => (window as IntroWindow).cinematicIntro);
}
