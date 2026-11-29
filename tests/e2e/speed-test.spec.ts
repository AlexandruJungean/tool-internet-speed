import { expect, test, type Page, type Route } from "@playwright/test";

const measure = "https://speed-measure.alexandrujungean.workers.dev";

// The measurement host is internal-only; tests run as the operator. The key
// lives only in component state, so type it once the page is loaded.
async function enterKey(page: Page) {
  await page.getByLabel("Access key (private tool)").fill("e2e-operator-key");
}

/** Wall time so fixture transfers are not quantized to 0–1 ms. */
const TRANSFER_MS = 40;

function sessionBody(colo: string) {
  return {
    token: `token-${colo}`,
    expiresAt: Math.floor(Date.now() / 1000) + 90,
    colo,
    regionLabel: `Cloudflare edge ${colo}`,
    limits: {
      // Fixture only. Live caps are 25 MiB down / 48 MiB up — do not exercise those in CI.
      downloadMaxBytes: 65_536,
      uploadMaxBytes: 65_536,
      uploadRequestMaxBytes: 65_536,
      phaseMaxMs: 8000,
      testsRemainingToday: 4,
    },
  };
}

function corsHeaders(route: Route) {
  const origin = route.request().headers()["origin"] ?? "http://127.0.0.1:3020";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
  };
}

async function pause(ms = TRANSFER_MS) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockMeasurement(
  page: Page,
  colo: string | (() => string) = "IAD",
  bytes = 125_000,
) {
  await page.route(`${measure}/**`, async (route) => {
    const request = route.request();
    const cors = corsHeaders(route);
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors });
      return;
    }
    const url = request.url();
    const currentColo = typeof colo === "function" ? colo() : colo;
    if (url.includes("/session")) {
      await route.fulfill({
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" },
        body: JSON.stringify(sessionBody(currentColo)),
      });
      return;
    }
    if (url.includes("/down")) {
      await pause();
      await route.fulfill({
        status: 200,
        headers: { ...cors, "Content-Type": "application/octet-stream" },
        body: Buffer.alloc(bytes),
      });
      return;
    }
    if (url.includes("/up") || url.includes("/ping")) {
      if (url.includes("/up")) {
        await pause();
      }
      await route.fulfill({ status: 204, headers: cors });
      return;
    }
    await route.fulfill({ status: 404, headers: cors, body: "not found" });
  });
}

test("Start is the first useful control and keyboard-activates", async ({ page }) => {
  await mockMeasurement(page);
  await page.goto("/");
  await enterKey(page);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#222222");
  const start = page.getByRole("button", { name: "Start" });
  await expect(start).toBeVisible();
  await start.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Measured to the nearest Cloudflare edge/)).toBeVisible();
  await expect(page.getByText(/1 MiB HTTP upload posts/)).toBeVisible();
  await expect(page.getByText(/Mbps/).first()).toBeVisible();
  await expect(page.getByTestId("tests-remaining")).toHaveText(
    "4 tests remaining today. A retry in the same minute may need to wait.",
  );
});

test("Start stays above the fold at 360×800", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.goto("/");
  const start = page.getByRole("button", { name: "Start" });
  await expect(start).toBeVisible();
  const box = await start.boundingBox();
  expect(box).not.toBeNull();
  expect((box?.y ?? 800) + (box?.height ?? 800)).toBeLessThan(800);
  await page.close();
});

test("a second Start replaces the previous colo, it does not average", async ({ page }) => {
  let colo = "IAD";
  await mockMeasurement(page, () => colo);

  const start = page.getByRole("button", { name: "Start" });
  await page.goto("/");
  await enterKey(page);
  await start.click();
  await expect(page.getByText(/for example IAD/)).toBeVisible();
  colo = "ORD";
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page.getByText(/for example ORD/)).toBeVisible();
  await expect(page.getByText(/for example IAD/)).toHaveCount(0);
});

test("daily cap shows an actionable rate-limited state", async ({ page }) => {
  await page.route(`${measure}/**`, async (route) => {
    const request = route.request();
    const origin = request.headers()["origin"] ?? "http://127.0.0.1:3020";
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    };
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors });
      return;
    }
    await route.fulfill({
      status: 429,
      headers: { ...cors, "Content-Type": "application/json", "Retry-After": "3600" },
      body: JSON.stringify({ error: "rate_limited", scope: "daily" }),
    });
  });

  await page.goto("/");
  await enterKey(page);
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByTestId("speed-test-error")).toHaveText(
    "Daily limit reached. Try again tomorrow.",
  );
});

test("an upload failure keeps the download number", async ({ page }) => {
  await page.route(`${measure}/**`, async (route) => {
    const request = route.request();
    const cors = corsHeaders(route);
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors });
      return;
    }
    const url = request.url();
    if (url.includes("/session")) {
      await route.fulfill({
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" },
        body: JSON.stringify(sessionBody("IAD")),
      });
      return;
    }
    if (url.includes("/down")) {
      await pause();
      await route.fulfill({
        status: 200,
        headers: { ...cors, "Content-Type": "application/octet-stream" },
        body: Buffer.alloc(125_000),
      });
      return;
    }
    if (url.includes("/up")) {
      await route.fulfill({
        status: 404,
        headers: { ...cors, "Content-Type": "application/json" },
        body: JSON.stringify({ error: "not_found" }),
      });
      return;
    }
    await route.fulfill({ status: 404, headers: cors, body: "not found" });
  });

  await page.goto("/");
  await enterKey(page);
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByTestId("speed-test-error")).toBeVisible();
  await expect(page.getByText(/for example IAD/)).toBeVisible();
  await expect(page.getByTestId("tests-remaining")).toHaveText(
    "4 tests remaining today. A retry in the same minute may need to wait.",
  );
  await expect(page.locator("dl dd").first()).not.toHaveText(/^—/);
});

test("a blocked measurement host shows an actionable error", async ({ page }) => {
  await page.route(`${measure}/**`, (route) => route.abort());
  await page.goto("/");
  await enterKey(page);
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByTestId("speed-test-error")).toHaveText(
    "The measurement host is blocked. Try again later.",
  );
});
