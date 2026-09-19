import { expect, test } from "@playwright/test";

const pages = ["/", "/privacy", "/terms", "/cookies", "/legal"] as const;

for (const pathname of pages) {
  test(`footer attribution is exact on ${pathname}`, async ({ page }) => {
    await page.goto(pathname);
    await expect(page).toHaveTitle(/Internet Speed Test/);
    const footer = page.locator("footer");
    await expect(footer).toContainText("Developed by Alexandru Jungean");
    const link = footer.getByRole("link", { name: "Alexandru Jungean" });
    await expect(link).toHaveAttribute("href", "https://alexjungean.com");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(footer.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    await expect(footer.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    await expect(footer.getByRole("link", { name: "Cookies" })).toHaveAttribute("href", "/cookies");
    await expect(footer.getByRole("link", { name: "Legal notice" })).toHaveAttribute("href", "/legal");
  });
}

test("homepage is the tool shell, not an SEO landing", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("h1");
  await expect(heading).toHaveText("Internet Speed Test");
  await expect(heading).toHaveClass(/sr-only/);
  await expect(page.getByText("download · ping · 25 MiB · one Cloudflare edge")).toBeVisible();
  await expect(page.getByRole("link", { name: "Other tools" })).toHaveAttribute(
    "href",
    "https://alexjungean.com/tools",
  );
});
