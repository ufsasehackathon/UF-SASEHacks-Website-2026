import { expect, test } from "@playwright/test";

test("home page renders with a Login link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Login" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
});

test("with applications open the hero shows Apply", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Apply now" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveCount(0);
});

test("FAQ API degrades to an empty list without a doc", async ({ request }) => {
  const res = await request.get("/api/faq");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual([]);
});

test("an arcade cabinet zooms in and opens its page; Back to arcade goes home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Open FAQ" }).click();
  await expect(page).toHaveURL(/\/faq$/);
  await expect(page.getByRole("heading", { level: 1, name: "FAQ" })).toBeVisible();
  await expect(page.getByRole("link", { name: /discord|devpost/i })).toHaveCount(0);

  await page.getByRole("link", { name: "Back to arcade" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Open About" })).toBeVisible();
});

test("the header logo on a cabinet's page goes home zooming out of that cabinet, like Back to arcade", async ({ page }) => {
  // The zoom-out leaves its transition on the desktop scene's box (the art's parent); a plain visit sets none.
  const sceneTransition = () =>
    page.locator('img[alt^="SASEHACKS,"]').evaluate((img) => (img.parentElement as HTMLElement).style.transition);

  await page.goto("/tracks");
  // the MLH badge is on cabinet pages too
  await expect(page.getByRole("link", { name: "Major League Hacking 2027 Hackathon Season" })).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "SASEHacks" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(sceneTransition).toContain("cubic-bezier(0.25, 0.8");

  await page.goto("/");
  expect(await sceneTransition()).toBe("");
});

test("cabinets link to their pages, so they work in a new tab", async ({ page }) => {
  await page.goto("/");
  for (const [name, href] of [["About", "/about"], ["Tracks", "/tracks"], ["Schedule", "/schedule"], ["Sponsors", "/sponsors"], ["FAQ", "/faq"]]) {
    await expect(page.getByRole("link", { name: `Open ${name}` })).toHaveAttribute("href", href);
  }
});

test("desktop: no Team nav link, and the About page includes Meet the Team", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Team", exact: true })).toBeHidden();
  await page.getByRole("navigation").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { name: "Meet the Team" })).toBeVisible();
});

test("phone: Team in the menu opens its own page, and About has no team", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Team", exact: true }).click();
  await expect(page).toHaveURL(/\/team$/);
  await expect(page.getByRole("heading", { level: 1, name: "Meet the Team" })).toBeVisible();

  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Meet the Team" })).toBeHidden();
});

test("a nav link on another page opens that page directly", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("navigation").getByRole("link", { name: "Schedule" }).click();
  await expect(page).toHaveURL(/\/schedule$/);
  await expect(page.getByRole("heading", { level: 1, name: "Schedule" })).toBeVisible();
});

test("old ?screen= links redirect to the page", async ({ page }) => {
  await page.goto("/?screen=sponsors");
  await expect(page).toHaveURL(/\/sponsors$/);
  await page.goto("/?screen=team");
  await expect(page).toHaveURL(/\/team$/);
});

test("the FAQ ends with the MLH Code of Conduct, and there's no footer", async ({ page }) => {
  await page.goto("/faq");
  await page.getByRole("button", { name: "Is there a code of conduct?" }).click();
  await expect(page.getByRole("link", { name: "MLH Code of Conduct" })).toHaveAttribute("href", /MLH\/mlh-policies/);
  await expect(page.locator("footer")).toHaveCount(0);
});
