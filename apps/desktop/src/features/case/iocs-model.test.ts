import { expect, test } from "vitest";
import { type DemoCase, legitCase, newsletterCase, phishingCase } from "@/demo";
import { buildBodyModel } from "./body-model";
import {
  claimedHost,
  findingsFor,
  hostOf,
  type IocContext,
  iocCount,
  iocLookFor,
  iocModel,
  isFlagged,
  isLookalike,
  isPrivateIp,
  lookupUrl,
  worst,
} from "./iocs-model";

function ctxOf(c: DemoCase): IocContext {
  const r = c.report.report;
  return {
    iocs: r.document.ioc,
    headers: c.headers.map((h) => ({
      name: h.name,
      value: h.value,
      group: h.group ?? null,
      flag: h.flag ?? null,
    })),
    auth: c.report.auth,
    findings: buildBodyModel(r, c.safeBody).findings,
    reputation: c.report.reputation,
  };
}

const labels = (r: { checks: { label: string }[] }) => r.checks.map((c) => c.label);

test("hosts: URL host, claimed host in link text, coarse site", () => {
  expect(hostOf("https://User@Evil.Example:8443/x")).toBe("evil.example");
  expect(hostOf("http://[2001:db8::1]/x")).toBe("2001:db8::1");
  expect(hostOf("mailto:a@b.example")).toBeNull();
  expect(claimedHost("https://www.contoso.example/hr")).toBe("contoso.example");
  expect(claimedHost("contoso.example/hr")).toBe("contoso.example");
  expect(claimedHost("View payslip")).toBeNull();
  expect(lookupUrl("https://a.example/x?u=1#f")).toBe("https://a.example/x");
});

test("lookalikes: digit swaps and brand plus extras, never the domain itself", () => {
  expect(isLookalike("c0ntoso.test", "contoso.example")).toBe(true);
  expect(isLookalike("contoso-hr-portal.test", "contoso.example")).toBe(true);
  expect(isLookalike("rnicrosoft.test", "microsoft.example")).toBe(true);
  expect(isLookalike("wiki.contoso.example", "contoso.example")).toBe(false);
  expect(isLookalike("short.example", "contoso.example")).toBe(false);
});

test("private ranges", () => {
  for (const ip of ["10.0.4.12", "172.16.0.1", "192.168.1.1", "127.0.0.1", "fd00::1", "fe80::1"]) {
    expect(isPrivateIp(ip)).toBe(true);
  }
  for (const ip of ["203.0.113.45", "172.32.0.1", "8.8.8.8", "2001:db8::25"]) {
    expect(isPrivateIp(ip)).toBe(false);
  }
});

test("tone: the worst wins; only risk and caution count as flagged", () => {
  expect(worst(["verified", "caution", "neutral"])).toBe("caution");
  expect(worst([])).toBe("neutral");
  expect(isFlagged({ tone: "risk" })).toBe(true);
  expect(isFlagged({ tone: "verified" })).toBe(false);
});

test("phishing links: mismatch, lookalike, redirect, form; everything defanged", () => {
  const m = iocModel(ctxOf(phishingCase));
  const [mismatch, help, unsub, form, mail] = m.links;
  expect(labels(mismatch as never)).toEqual(["Text ≠ target", "Lookalike"]);
  expect(mismatch?.text).toBe("hxxps://contoso[.]example/hr/payslip");
  expect(mismatch?.target).toBe("hxxps://contoso-hr-portal[.]test/login?session=8f3a");
  expect(mismatch?.tone).toBe("risk");
  expect(mismatch?.findings.length).toBe(1);
  expect(labels(help as never)).toEqual(["Lookalike"]);
  expect(labels(unsub as never)).toEqual(["Redirect service"]);
  expect(labels(form as never)).toContain("Form sends data");
  expect(form?.text).toBe("(no text)");
  expect(mail?.checkable).toBe(false);
  expect(mail?.target).toBe("mailto:hr-support[@]mailbox-relay[.]test");
  for (const l of m.links) expect(l.target).not.toMatch(/https?:|\w\.\w/);
});

test("phishing domains, IPs and images", () => {
  const m = iocModel(ctxOf(phishingCase));
  const sender = m.domains.find((d) => d.domain === "c0ntoso-hr[.]test");
  expect(labels(sender as never)).toEqual(["Claimed sender · auth fails", "Lookalike"]);
  expect(sender?.appearsIn).toMatch(/\+\d more$/);
  const relay = m.domains.find((d) => d.domain.startsWith("relay2"));
  expect(labels(relay as never)).toEqual(["Sending service"]);
  expect(relay?.tone).toBe("neutral");

  const [first, , origin] = m.ips;
  expect(first?.rdns).toBe("mail.c0ntoso-hr.test");
  expect(first?.appearsIn).toMatch(/^Received, hop 3/);
  expect(labels(first as never)).toEqual(["Not in SPF"]);
  expect(labels(origin as never)).toEqual(["No DNS name"]);
  expect(origin?.scope).toBe("Public · IPv6");

  const [pixel, cid, data] = m.images;
  expect(pixel?.name).toBe("p[.]gif");
  expect(labels(pixel as never)).toEqual(["Remote image", "Tracking pixel"]);
  expect(cid?.name).toBe("cid:logo[@]contoso[.]example");
  expect(data?.name).toBe("image/png");
  expect(data?.tone).toBe("verified");
});

test("legit case: own organisation, SPF listed, nothing flagged", () => {
  const ctx = ctxOf(legitCase);
  const m = iocModel(ctx);
  expect(m.domains.map(labels)).toEqual([["Your organisation"]]);
  expect(m.ips.map(labels)).toEqual([["In SPF"]]);
  expect([...m.links, ...m.domains, ...m.ips, ...m.images].some(isFlagged)).toBe(false);
  expect(iocLookFor("ips", m, ctx).map((i) => i.tone)).toEqual(["verified", "verified"]);
});

test("newsletter: sender without DMARC is neutral, not verified; pixel stays flagged", () => {
  const m = iocModel(ctxOf(newsletterCase));
  expect(m.domains[0]?.tone).toBe("neutral");
  expect(m.images.filter(isFlagged).length).toBe(1);
});

test("look-for: phishing counts per view", () => {
  const ctx = ctxOf(phishingCase);
  const m = iocModel(ctx);
  const res = (v: Parameters<typeof iocLookFor>[0]) => iocLookFor(v, m, ctx).map((i) => i.result);
  expect(res("links")).toEqual(["1 mismatch", "2 other hosts", "None"]);
  expect(res("domains")).toEqual(["4 unrelated", "2 lookalikes", "Run WHOIS"]);
  expect(res("ips")).toEqual(["mail.c0ntoso-hr.test", "Not listed"]);
  expect(res("images")).toEqual(["1 remote", "1 found", "Compare by eye"]);
});

test("reputation from the stored report marks a link flagged", () => {
  const ctx = ctxOf(phishingCase);
  const m = iocModel({
    ...ctx,
    reputation: [
      {
        indicator: "https://short.example/x7Qp",
        kind: "url",
        malicious: 2,
        suspicious: 1,
        harmless: 0,
        checked_at: "2026-12-02T09:00:00Z",
      },
    ],
  });
  expect(m.links[2]?.reputation).toEqual({ state: "flagged", malicious: 2, suspicious: 1 });
  expect(m.links[2]?.tone).toBe("risk");
});

test("count and per-view findings", () => {
  const ctx = ctxOf(phishingCase);
  expect(iocCount(ctx.iocs)).toBe(16);
  expect(findingsFor("links", ctx.findings).map((f) => f.code)).toEqual([
    "link.text_mismatch",
    "link.redirector",
  ]);
  expect(findingsFor("ips", ctx.findings)).toEqual([]);
});

const field = (name: string, value: string) => ({ name, value, group: null, flag: null });

/** A context with only what a test names; everything else is empty. */
function bare(iocs: Partial<IocContext["iocs"]>, over: Partial<IocContext> = {}): IocContext {
  return {
    iocs: { ...ctxOf(legitCase).iocs, links: [], domains: [], ips: [], images: [], ...iocs },
    headers: [],
    auth: null,
    findings: [],
    reputation: [],
    ...over,
  };
}

const linkTo = (href: string, text = "Click", kind = "anchor") =>
  ({ ...ctxOf(phishingCase).iocs.links[0], href, text, kind }) as IocContext["iocs"]["links"][0];

test("links: bare IP, recipient in the address, image and unknown kinds", () => {
  const ctx = bare(
    {
      links: [
        linkTo("http://203.0.113.9/login"),
        linkTo("https://a.example/?x=alex"),
        linkTo("https://a.example/", "", "image"),
        linkTo("tel:+49", "Call", "something-new"),
      ],
    },
    { headers: [field("To", "Alex <alex@contoso.example>")] },
  );
  const [ip, tagged, image, other] = iocModel(ctx).links;
  expect(ip?.checks).toContainEqual({ label: "Bare IP", tone: "risk" });
  expect(tagged?.checks.map((c) => c.tone)).toEqual(["caution"]);
  expect(image?.kind).not.toBe(other?.kind);
  expect(other).toMatchObject({ checkable: false, reputation: { state: "unchecked" } });
});

test("a clean lookup result is not a flag", () => {
  const entry = {
    indicator: "https://a.example/",
    kind: "url" as const,
    malicious: 0,
    suspicious: 0,
    harmless: 60,
    checked_at: "2026-12-02T09:00:00Z",
  };
  const m = iocModel(bare({ links: [linkTo("https://a.example/")] }, { reputation: [entry] }));
  expect(m.links[0]?.reputation).toEqual({ state: "clean" });
  expect(m.links[0] && isFlagged(m.links[0])).toBe(false);
});

test("domains: punycode is a risk, a verified sender is not, unknown places are named", () => {
  const domain = (name: string, punycode = false) =>
    ({
      ...ctxOf(phishingCase).iocs.domains[0],
      domain: name,
      registered_domain: "",
      punycode,
    }) as IocContext["iocs"]["domains"][0];
  const auth = legitCase.report.auth;
  const m = iocModel(
    bare(
      { domains: [domain("xn--cntoso-0ta.example", true), domain("mail.shop.example")] },
      { headers: [field("From", "Shop <news@shop.example>")], auth },
    ),
  );
  expect(m.domains[0]?.tone).toBe("risk");
  expect(m.domains[0]?.checks.some((c) => /punycode/i.test(c.label))).toBe(true);
  expect(m.domains[1]?.tone).toBe("verified");
});

test("IP addresses: private, link host, softfail, and one found in the body only", () => {
  const ip = (value: string, source = "header") =>
    ({
      ...ctxOf(phishingCase).iocs.ips[0],
      value,
      source,
      type: value.includes(":") ? "ipv6" : "ipv4",
    }) as IocContext["iocs"]["ips"][0];
  const m = iocModel(
    bare(
      {
        ips: [ip("10.0.0.5"), ip("203.0.113.9"), ip("198.51.100.7"), ip("192.0.2.1", "body")],
        links: [linkTo("http://203.0.113.9/")],
      },
      {
        headers: [
          field("Received", "from unknown (unknown [10.0.0.5]) by mx.example"),
          field("Received-SPF", "softfail (client-ip=198.51.100.7)"),
        ],
      },
    ),
  );
  expect(m.ips.map((i) => i.tone)).toEqual(["verified", "risk", "risk", "neutral"]);
  expect(m.ips[0]).toMatchObject({ rdns: null, scope: "Private" });
  expect(m.ips[3]?.appearsIn).toMatch(/body/i);
  for (const p of ["169.254.1.1", "100.64.0.1", "::1"]) expect(isPrivateIp(p)).toBe(true);
});

test("images: names from path, host, data type or content ID; long sources are cut", () => {
  const image = (src: string, type: string, content_id: string | null = null) =>
    ({
      ...ctxOf(phishingCase).iocs.images[0],
      src,
      type,
      content_id,
      file_type: null,
    }) as IocContext["iocs"]["images"][0];
  const m = iocModel(
    bare({
      images: [
        image("https://cdn.example/", "remote"),
        image("cid:logo1", "cid"),
        image("data:,x", "data"),
        image(`https://cdn.example/${"a".repeat(200)}`, "remote"),
      ],
    }),
  );
  expect(m.images[0]?.name).toBe("cdn[.]example");
  expect(m.images[1]?.name).toBe("cid:logo1");
  expect(m.images[2]?.name).not.toBe("");
  expect(m.images[3]?.source).toMatch(/…$/);
});

test("look-for: an email without indicators passes every view", () => {
  const ctx = bare({});
  const m = iocModel(ctx);
  for (const view of ["links", "domains", "ips", "images"] as const) {
    const tones = iocLookFor(view, m, ctx).map((i) => i.tone);
    expect(tones).not.toContain("risk");
    expect(tones).not.toContain("caution");
  }
});
