import { expect, test } from "@playwright/test";

test("loads with no console errors or failed requests", async ({ page, baseURL }) => {
  const problems: string[] = [];
  // Only our own files — a third-party outage (e.g. Google Fonts) shouldn't fail the build.
  const own = (url: string) => url.startsWith(baseURL!);
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => own(r.url()) && problems.push(`failed: ${r.url()}`));
  page.on("response", (r) => own(r.url()) && r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/book now\s*or wait\?/i);
  await page.waitForLoadState("networkidle");
  expect(problems).toEqual([]);
});

test("no horizontal scrolling", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

/** Serve main.js with TELEGRAM_BOT set to `bot`, so tests don't depend on the committed value. */
async function withBot(page: import("@playwright/test").Page, bot: string) {
  await page.route("**/main.js", async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/const TELEGRAM_BOT = "[^"]*";/, `const TELEGRAM_BOT = "${bot}";`);
    await route.fulfill({ response: res, body });
  });
}

test("bot buttons say 'Coming soon' while no bot is configured", async ({ page }) => {
  await withBot(page, "");
  await page.goto("/");
  const ctas = page.locator(".btn.js-bot-link");
  await expect(ctas).toHaveCount(2);
  for (const cta of await ctas.all()) {
    await expect(cta).toHaveText("Coming soon");
    await expect(cta).toHaveAttribute("href", "#how");
  }
  await expect(page.locator(".web-alt").first()).toBeHidden();
});

test("bot buttons link to Telegram once TELEGRAM_BOT is set", async ({ page }, testInfo) => {
  await withBot(page, "SomeTestBot");
  await page.goto("/");
  for (const link of await page.locator(".js-bot-link").all()) {
    await expect(link).toHaveAttribute("href", "https://t.me/SomeTestBot?start=web");
    await expect(link).toHaveAttribute("rel", "noopener");
  }
  await expect(page.locator(".btn.js-bot-link").first()).not.toHaveText("Coming soon");
  // Desktop fallback: t.me only opens the installed app, so Telegram Web is offered too.
  const web = page.locator(".js-bot-web");
  await expect(web).toHaveCount(2);
  for (const link of await web.all()) {
    await expect(link).toHaveAttribute("href", "https://web.telegram.org/k/#@SomeTestBot");
    await expect(link).toHaveAttribute("rel", "noopener");
    // Shown on computers only; phones/tablets (touch) have the Telegram app.
    if (testInfo.project.name === "mobile") await expect(link).toBeHidden();
    else await expect(link).toBeVisible();
  }
});

test("live config links to @XaeroflyBot", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".btn.js-bot-link").first()).toHaveAttribute("href", "https://t.me/XaeroflyBot?start=web");
});

test("quick links scroll to their sections", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "quick links are hidden on phones");
  await page.goto("/");
  for (const id of ["how", "why", "routes", "faq"]) {
    await page.locator(`.quick a[href="#${id}"]`).click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test("FAQ items expand", async ({ page }) => {
  await page.goto("/");
  const first = page.locator("details").first();
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
});
