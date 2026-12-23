import { expect, test } from "@playwright/test";

test.describe("HITRIDE End-to-End Flows", () => {
  test("Landing page renders hero, CTAs, and navigates to Discover & Car Mode", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Your Music\. Organized\./i })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Get Started Free/i }).first()).toBeVisible();

    await page.getByRole("link", { name: /Explore Playlists/i }).click();
    await expect(page).toHaveURL(/\/discover/);
    await expect(
      page.getByRole("heading", { name: /Discover Playlists/i })
    ).toBeVisible();

    await page.goto("/car-mode");
    await expect(page.getByText("HITRIDE CAR MODE")).toBeVisible();
    await expect(page.getByText(/Safety First:/i)).toBeVisible();
  });

  test("User can login, add a playlist, and see it at the top", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("hitesh@hitride.com");
    await page.getByLabel("Password").fill("Hitride@2026");
    await page.getByRole("button", { name: "Sign In" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Welcome back, Hitesh/i)).toBeVisible();

    await page.goto("/dashboard/playlists");
    await page.getByRole("button", { name: "Add Playlist" }).click();

    await page
      .getByLabel("YouTube / YouTube Music Playlist URL")
      .fill("https://www.youtube.com/playlist?list=PL9tY0BWXOZFv7u7_8x7u8x7u8x7u8x7u8");
    await page.getByLabel("Custom Playlist Title").fill("E2E Highway Sunset Mix");
    await page.getByRole("button", { name: "Save Playlist" }).click();

    await expect(page.getByText("E2E Highway Sunset Mix").first()).toBeVisible();
  });

  test("Public profile /@hitesh renders cleanly", async ({ page }) => {
    await page.goto("/@hitesh");
    await expect(page.getByRole("heading", { name: "Hitesh" })).toBeVisible();
    await expect(page.getByText("@hitesh").first()).toBeVisible();
  });
});
