import { describe, expect, it } from "vitest";
import { approvedInstaPayLink, supportMethods } from "@/data/support-methods";
import { paymentsFromSettings } from "@/components/WorkStatus";

describe("support destination eligibility", () => {
  it("never treats an offline fallback account or generic provider page as a transfer destination", () => {
    const methods = supportMethods(paymentsFromSettings(null), "", "https://www.instapay.eg/");
    expect(methods).toHaveLength(3);
    expect(methods.every(method => !method.account && !method.direct)).toBe(true);
    expect(methods.every(method => method.provider.startsWith("https://"))).toBe(true);
  });

  it("routes only an explicitly configured active wallet into the proper remittance rail", () => {
    const methods = supportMethods({
      vodafone: { state:"active", account:"", at:"" }, taptap: { state:"off", account:"", at:"" },
      instapay: { state:"active", account:"fixture@instapay", at:"" },
    }, "01000000000", "https://ipn.eg/S/fixture");
    expect(methods[0].account).toBe("01000000000");
    expect(methods[1].account).toBeUndefined();
    expect(methods[2].account).toBe("fixture@instapay");
    expect(methods[2].direct).toBe("https://ipn.eg/S/fixture");
  });

  it.each(["https://ipn.eg/", "https://ipn.eg.example/S/id", "https://a:b@ipn.eg/S/id", "http://ipn.eg/S/id"])(
    "rejects unsupported direct transfer URL %s", link => expect(approvedInstaPayLink(link)).toBeUndefined(),
  );
});
