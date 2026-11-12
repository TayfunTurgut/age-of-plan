import { test, expect, type Page } from "@playwright/test";

function build(id: string, name: string, withStep = false) {
  return {
    id,
    name,
    civilization: "french",
    author: "",
    source: "",
    description: "",
    matchup: "",
    createdAt: 1,
    updatedAt: id === "del-a" ? 2 : 1,
    steps: withStep
      ? [
          {
            id: "s1",
            age: 1 as const,
            villagerCount: 6,
            resources: { food: 6, wood: 0, gold: 0, stone: 0, builder: 0 },
            notes: [{ id: "n1", text: "Scout the map" }],
          },
          {
            id: "s2",
            age: 1 as const,
            villagerCount: 7,
            resources: { food: 7, wood: 0, gold: 0, stone: 0, builder: 0 },
            notes: [],
          },
        ]
      : [],
  };
}

async function seed(page: Page, builds: object[]) {
  // Seed once: an init script would restore deleted builds on reload.
  await page.goto("/library");
  await page.evaluate((items) => {
    for (const b of items as { id: string }[]) {
      localStorage.setItem(`aoe4bo:bo:${b.id}`, JSON.stringify(b));
    }
  }, builds);
}

test("deleting a build asks first, and Cancel keeps it", async ({ page }) => {
  await seed(page, [build("del-a", "Alpha"), build("del-b", "Bravo")]);
  await page.goto("/library");
  const cards = page.getByRole("heading", { level: 3 });
  await expect(cards).toHaveCount(2);

  await page.getByRole("button", { name: "Delete" }).first().click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("Alpha");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(cards).toHaveCount(2);

  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete build" }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveText("Bravo");

  await page.reload();
  await expect(cards).toHaveCount(1);
});

test("deleting a step with content asks first", async ({ page }) => {
  await seed(page, [build("del-c", "Charlie", true)]);
  await page.goto("/build/del-c/edit");
  const steps = page.getByRole("spinbutton", { name: "Food" });
  await expect(steps).toHaveCount(2);

  await page.getByRole("button", { name: "Step actions" }).first().click();
  await page.getByRole("menuitem", { name: "Delete step" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Delete step" }).click();

  await expect(steps).toHaveCount(1);
  await expect(page.getByText("Scout the map")).toHaveCount(0);
});
