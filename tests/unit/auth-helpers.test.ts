import { describe, expect, it } from "vitest";
import { deviceLabel } from "@/engine/auth/device";
import { clientAddress, networkOf } from "@/engine/auth/network";
import { safeNextPath } from "@/engine/auth/next-path";

const headers = (values: Record<string, string>) => new Headers(values);

describe("networkOf", () => {
  it("keeps IPv4 addresses whole", () => {
    expect(networkOf("203.0.113.7")).toBe("v4:203.0.113.7");
    expect(networkOf("203.0.113.8")).not.toBe(networkOf("203.0.113.7"));
  });

  it("groups IPv6 addresses by their /64 network", () => {
    const a = networkOf("2001:db8:abcd:12::1");
    const b = networkOf("2001:0db8:abcd:0012:ffff:1:2:3");
    expect(a).toBe("v6:2001:db8:abcd:12::/64");
    expect(b).toBe(a);
    expect(networkOf("2001:db8:abcd:13::1")).not.toBe(a);
  });

  it("treats an IPv4 address written as IPv6 like the IPv4 address", () => {
    expect(networkOf("::ffff:203.0.113.7")).toBe("v4:203.0.113.7");
  });

  it("strips brackets and zone indexes", () => {
    expect(networkOf("[fe80::1%eth0]")).toBe("v6:fe80:0:0:0::/64");
  });

  it("says unknown for anything else", () => {
    for (const value of [null, "", "not an address", "300.1.1.1", "1::2::3", "12345::"]) {
      expect(networkOf(value)).toBe("unknown");
    }
  });
});

describe("clientAddress", () => {
  it("prefers the address Vercel reports", () => {
    expect(clientAddress(headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" }))).toBe(
      "203.0.113.7",
    );
  });

  it("falls back to the first forwarded address", () => {
    expect(clientAddress(headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe("198.51.100.1");
  });

  it("returns null without either header", () => {
    expect(clientAddress(headers({}))).toBeNull();
  });
});

describe("deviceLabel", () => {
  const cases: [string, string][] = [
    [
      "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
      "Chrome on Android",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1",
      "Safari on iPhone",
    ],
    [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15",
      "Safari on macOS",
    ],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0",
      "Edge on Windows",
    ],
    ["Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0", "Firefox on Linux"],
    [
      "Mozilla/5.0 (iPad; CPU OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/141.0 Mobile/15E148 Safari/604.1",
      "Chrome on iPad",
    ],
  ];

  it.each(cases)("names %s", (agent, label) => {
    expect(deviceLabel(agent)).toBe(label);
  });

  it("copes without a user agent", () => {
    expect(deviceLabel(null)).toBe("A browser on an unknown device");
  });
});

describe("safeNextPath", () => {
  it("keeps paths on this site", () => {
    expect(safeNextPath("/lessons")).toBe("/lessons");
    expect(safeNextPath("/design?tab=maths")).toBe("/design?tab=maths");
  });

  it("refuses other origins and odd values", () => {
    for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "lab", "", null, 7, "/lab\nx"]) {
      expect(safeNextPath(value)).toBe("/");
    }
  });

  it("never sends you back to sign-in or claim", () => {
    expect(safeNextPath("/sign-in")).toBe("/");
    expect(safeNextPath("/claim")).toBe("/");
  });
});
