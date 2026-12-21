import { expect, test } from "@playwright/test";
import { createUser, signIn } from "./support";

// Runs against the server started with NEXT_PUBLIC_LOGIN_ENABLED / REGISTRATIONS_ENABLED off
// (production before launch).

test("no Login link on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Open About" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /SASEHacks/ })).toBeAttached();
  await expect(page.getByRole("link", { name: "Login" })).toHaveCount(0);
});

// Before applications open the hero has neither Apply nor an email signup.
test("no Apply or email signup on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Open About" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Apply now" })).toHaveCount(0);
  await expect(page.getByLabel("Email address")).toHaveCount(0);
});

// Login closed: sign-in, its callback and the dashboards all go home.
test("login, the portal and the dashboards redirect home", async ({ page }) => {
  for (const path of ["/login", "/login?next=/staff", "/portal", "/portal/onboarding", "/staff", "/staff/applications", "/judge", "/auth/callback"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/$/);
  }
});

test("someone with an old session is sent home too, with no Dashboard link", async ({ page, context, baseURL }) => {
  const user = await createUser();
  await signIn(context, user, baseURL!);
  await page.goto("/portal");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /sign out/i })).toHaveCount(0);
});
