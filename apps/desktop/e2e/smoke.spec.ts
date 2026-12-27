import { expect, test } from "@playwright/test";

const SAMPLE = `/case/${"dec0de01".repeat(8)}`;

test("shows the app shell with mocked IPC", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "All cases" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("heading", { name: "Open an email to inspect it" })).toBeVisible();
});

test("navigates to Settings and shows the VirusTotal notice", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await page.getByRole("tab", { name: "Integrations" }).click();
  await expect(page.getByRole("note")).toContainText("Lookups go to VirusTotal (Google).");
});

test("case route redirects to Body and the sidebar leads through the case", async ({ page }) => {
  await page.goto(SAMPLE);
  await expect(page).toHaveURL(/\/body$/);
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: /^Body/ })).toHaveAttribute("aria-current", "page");
  for (const name of ["Dashboard", "Headers", "Attachments", "IOCs"]) {
    const link = nav.getByRole("link", { name: new RegExp(`^${name}`) });
    await link.click();
    await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
    await expect(link).toHaveAttribute("aria-current", "page");
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Case dec0de01");
  await nav.getByRole("link", { name: "All cases" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("theme choice applies and persists across reloads", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ground", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-ground", "dark");
  await page.getByRole("button", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ground", "light");
});

test("demo badge is always visible and demo cannot be switched off in the preview", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Demo data: show details" }).click();
  await expect(page.getByText(/Made-up emails kept in memory only/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Exit demo" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Demo mode" }).click();
  const toggle = page.getByRole("switch", { name: "Use demo data" });
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeDisabled();
});

test("demo backend answers over the real bindings", async ({ page }) => {
  await page.goto("/");
  // The demo bridge is installed before the first render.
  await expect(page.getByRole("heading", { name: "Open an email to inspect it" })).toBeVisible();
  const kinds = await page.evaluate(async () => {
    const call = (cmd: string, args?: object) =>
      // @ts-expect-error Tauri's internal bridge, replaced by the demo backend
      window.__TAURI_INTERNALS__.invoke(cmd, args);
    const list = await call("list_messages", { query: { cursor: null, limit: 10 } });
    return list.map((m: { verdict: string }) => m.verdict);
  });
  expect(kinds).toEqual(["phishing", "clean", "suspicious"]);
});

test("home lists demo cases, filters them and imports into a new case", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Your weekly digest: 5 stories")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search cases" }).fill("planning");
  await expect(page.getByText("Your weekly digest: 5 stories")).toBeHidden();
  await expect(page.getByText("Q4 planning notes")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Choose file" }).click();
  await expect(page).toHaveURL(/\/case\/[0-9a-f]{64}\/body$/);
});

test("sample case link opens the sample", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "open the sample case" }).click();
  await expect(page).toHaveURL(/\/case\/(dec0de01){8}\/body$/);
});

test("Headers tab: detected cards, route and filtered table", async ({ page }) => {
  await page.goto(`${SAMPLE}/headers`);
  await expect(
    page.getByRole("heading", { name: "Microsoft Defender flagged this as phishing" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Route & authentication/ }).click();
  await expect(page.getByRole("region", { name: "Received hops" })).toContainText("Hop 1");
  await page.getByRole("tab", { name: /All headers/ }).click();
  await page.getByRole("button", { name: "Flagged only" }).click();
  await page.getByRole("searchbox", { name: "Search name or value" }).fill("reply");
  await expect(page.getByText("Showing 1 of 31 headers")).toBeVisible();
  await page.screenshot({ path: "test-results/headers-all.png", fullPage: true });
});

test("Attachments tab: disguised card and paged hex view", async ({ page }) => {
  await page.goto(`${SAMPLE}/attachments`);
  const card = page.getByRole("article", { name: "Payslip_Nov2026.pdf.html" });
  await expect(card.getByText("Disguised file type")).toBeVisible();
  await page.screenshot({ path: "test-results/attachments.png", fullPage: true });
  await card.getByRole("button", { name: "Inspect contents" }).click();
  const dialog = page.getByRole("dialog", { name: "File contents" });
  await expect(dialog.getByText("00000000", { exact: true })).toBeVisible();
  await expect(dialog).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "test-results/attachments-hex.png" });
  await dialog.getByRole("button", { name: "Go to next page" }).click();
  await expect(dialog.getByText("00000100", { exact: true })).toBeVisible();
});

test("IOCs tab: defanged tables, counts and VirusTotal notice", async ({ page }) => {
  await page.goto(`${SAMPLE}/iocs`);
  await expect(page.getByRole("link", { name: /IOCs\s*16/ })).toBeVisible();
  const links = page.getByRole("table", { name: "Links" });
  await expect(
    links.getByText("hxxps://contoso-hr-portal[.]test/login?session=8f3a"),
  ).toBeVisible();
  await expect(page.locator("main a[href^='http']")).toHaveCount(0);
  await page.screenshot({ path: "test-results/iocs-links.png", fullPage: true });
  await links.getByRole("button", { name: /Check URL hxxps:\/\/short/ }).click();
  const notice = page.getByRole("dialog", { name: "Look up on VirusTotal?" });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Cancel" }).click();
  for (const [tab, shot] of [
    ["Domains", "iocs-domains"],
    ["IP addresses", "iocs-ips"],
    ["Images", "iocs-images"],
  ] as const) {
    await page.getByRole("tab", { name: new RegExp(tab) }).click();
    await expect(page.getByRole("heading", { name: `Findings in ${tab}` })).toBeVisible();
    await page.screenshot({ path: `test-results/${shot}.png`, fullPage: true });
  }
});

test("Settings persist in demo; secrets show only a hint; Accounts connect", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("tab", { name: "Integrations" }).click();
  const key = page.getByLabel("API key");
  await key.fill("abcdef123456");
  await page.getByRole("button", { name: "Store key" }).click();
  await expect(page.getByText("Key stored, ends in 3456")).toBeVisible();
  await expect(key).toHaveValue("");
  await page.getByRole("tab", { name: "Privacy & retention" }).click();
  await page.getByLabel("Application logs").fill("30");
  await page
    .getByRole("region", { name: "Privacy & retention" })
    .getByRole("button", { name: "Save" })
    .click();
  await page.getByRole("tab", { name: "Integrations" }).click();
  await page.getByLabel("Gmail client ID").fill("123-abc.apps.googleusercontent.com");
  await page
    .getByRole("region", { name: "Integrations" })
    .getByRole("button", { name: "Save" })
    .first()
    .click();
  await expect(page.getByRole("button", { name: "Remove", exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("tab", { name: "Privacy & retention" }).click();
  await expect(page.getByLabel("Application logs")).toHaveValue("30");
  await page.getByRole("tab", { name: "Integrations" }).click();
  await expect(page.getByText("Key stored, ends in 3456")).toBeVisible();

  await page.goto("/accounts");
  const gmail = page.getByRole("region", { name: "Gmail" });
  await gmail.getByRole("button", { name: "Connect" }).click();
  await expect(gmail.getByText(/Connected as analyst@example.com/)).toBeVisible();
  await gmail.getByRole("button", { name: "Disconnect" }).click();
  await expect(gmail.getByRole("button", { name: "Connect" })).toBeVisible();
});

test("a case stays in the sidebar on Settings; erasing everything empties the list", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /Action required/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/case\//);
  await page.getByRole("button", { name: "Actions" }).click();
  await expect(page.getByRole("menuitem", { name: "Export report" })).toBeVisible();
  await page.keyboard.press("Escape");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(nav.getByText("Case dec0de01")).toBeVisible();
  await page.getByRole("tab", { name: "Erase data" }).click();
  await page.getByRole("button", { name: "Erase…" }).last().click();
  await page.getByRole("button", { name: "Erase data", exact: true }).click();
  await nav.getByRole("link", { name: "All cases" }).click();
  await expect(page.getByText("No cases yet")).toBeVisible();
});

test("no page scrolls sideways at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of ["/", "/settings", "/accounts", `${SAMPLE}/headers`, `${SAMPLE}/iocs`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, path).toBe(0);
  }
});
