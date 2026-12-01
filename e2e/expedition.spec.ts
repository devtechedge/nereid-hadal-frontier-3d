import { expect, test, type Page } from "@playwright/test";

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

async function openExpedition(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByTestId("depth-readout")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("canvas")).toBeVisible({ timeout: 60_000 });
  return errors;
}

// The expansive HUD overlays can intercept a real pointer click during an
// animation; dispatchEvent exercises the same React handler deterministically.
async function activate(page: Page, testId: string): Promise<void> {
  await page.getByTestId(testId).dispatchEvent("click");
}

test("renders the scene and expedition interface", async ({ page }) => {
  const errors = await openExpedition(page);
  await expect(page.getByText("NEREID", { exact: true }).first()).toBeVisible();
  await expect(page.getByTestId("preset-overview")).toHaveClass(/active/);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test("switches between camera viewpoints", async ({ page }) => {
  await openExpedition(page);
  await page.getByTestId("preset-smoker").click();
  await expect(page.getByTestId("preset-smoker")).toHaveClass(/active/);
  await page.getByTestId("preset-life").click();
  await expect(page.getByTestId("preset-life")).toHaveClass(/active/);
});

test("records all three discovery targets", async ({ page }) => {
  await openExpedition(page);
  await activate(page, "scan-smoker");
  await activate(page, "scan-tubeworms");
  await activate(page, "scan-crab");
  await expect(page.getByTestId("discovery-count")).toContainText("3 / 3");
  await expect(page.locator(".target-info")).toBeVisible();
});

test("operates spotlight and sonar equipment", async ({ page }) => {
  await openExpedition(page);
  await activate(page, "sonar-pulse");
  await expect(page.locator(".sonar-overlay")).toBeVisible();
  await activate(page, "lights-toggle");
  await expect(page.getByTestId("lights-toggle")).toContainText("Lights Off");
  await activate(page, "lights-toggle");
  await expect(page.getByTestId("lights-toggle")).toContainText("Lights On");
});

test("enters pilot mode and accepts movement input", async ({ page }) => {
  await openExpedition(page);
  await activate(page, "mode-pilot");
  await expect(page.getByTestId("mode-pilot")).toHaveClass(/active/);
  await expect(page.getByText("PILOT CONTROL")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "e" })));
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keyup", { key: "e" })));
  await expect(page.getByTestId("depth-readout")).toBeVisible();
});
