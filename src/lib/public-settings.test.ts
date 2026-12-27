import { expect, it } from "vitest";
import { publicSettings, type RemoteContent } from "./content";

it("exposes only the settings consumed by the public homepage", () => {
  const settings = {
    maintenance: false,
    showLoader: true,
    contactEmail: "contact@example.com",
    workStatus: "available",
    workNote: "",
    workNoteFr: "",
    workUntil: "",
  } satisfies RemoteContent["settings"];
  const images = { heroImage: "/images/hero.webp", aboutImage: "/images/about.webp" };
  const stored = { ...settings, ...images, vodafoneNumber: "private", instapayHandle: "private", futureField: "private" };
  expect(publicSettings(stored)).toEqual(settings);
  expect(publicSettings(stored, true)).toEqual({ ...settings, ...images });
});
