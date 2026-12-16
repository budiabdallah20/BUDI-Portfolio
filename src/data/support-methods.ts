import type { SitePayments } from "@/components/WorkStatus";

export const supportProviders = [
  { id:"vodafone", name:"Vodafone Cash", logo:"/icons/vodafone.svg", color:"#e60000", provider:"https://vf.eg/anavodafone" },
  { id:"taptap", name:"TapTap Send", logo:"/icons/taptapsend.png", color:"#00a665", provider:"https://taptapsend.onelink.me/IzlH/6k2sqo8e" },
  { id:"instapay", name:"InstaPay", logo:"/icons/InstaPay.png", color:"#8250a9", provider:"https://www.instapay.eg/?lang=en#g" },
] as const;

export type SupportMethodId = typeof supportProviders[number]["id"];
type SupportMethodStatus = "available" | "unavailable" | "unconfigured";

export function approvedInstaPayLink(value?: string) {
  let url: URL;
  try { url = new URL(value?.trim() ?? ""); } catch { return undefined; }
  return url.origin === "https://ipn.eg" && !url.username && !url.password && /^\/S\/[^/]+/.test(url.pathname)
    ? url.href : undefined;
}

export type PublicSupportMethod = ReturnType<typeof supportMethods>[number];

export function supportMethods(payments: SitePayments, configuredWallet?: string, link?: string) {
  const candidate = configuredWallet?.trim();
  const wallet = candidate && /^(?:0|\+?20)1[0125]\d{8}$/.test(candidate.replace(/[\s-]/g, "")) ? candidate : undefined;
  return supportProviders.map(provider => {
    const rail = payments[provider.id];
    const enabled = rail.state === "active";
    const handle = rail.account.trim();
    const account = enabled ? provider.id === "instapay" ?
      (/^[a-z\d._-]+@[a-z\d.-]+$/i.test(handle) ? handle : undefined) : wallet : undefined;
    const direct = enabled && provider.id === "instapay" ? approvedInstaPayLink(link) : undefined;
    const status: SupportMethodStatus = account || direct ? "available" : enabled ? "unconfigured" : "unavailable";
    return { ...provider, state: rail.state, status, account, direct };
  });
}
