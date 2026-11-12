import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";

const longNote =
  "Send six villagers to sheep and queue another, then build a house with the first fifty wood";

function build(id: string) {
  const step = (sid: string, age: 1 | 2, note: string) => ({
    id: sid,
    age,
    villagerCount: 6,
    resources: { food: 6, wood: 0, gold: 0, stone: 0, builder: 0 },
    timeSeconds: 0,
    notes: [{ id: `${sid}-n`, text: note }],
    tags: [{ id: `${sid}-t`, unit: "Scout", location: "Enemy base" }],
  });
  return {
    id,
    name: "Responsive Build With A Fairly Long Name",
    civilization: "french",
    author: "",
    source: "",
    description: "",
    matchup: "vs English",
    createdAt: 1,
    updatedAt: 1,
    steps: [step("s1", 1, longNote), step("s2", 2, "Age up now")],
  };
}

async function seed(page: Page, theme?: "light" | "dark") {
  await page.addInitScript(
    ([payload, theme]) => {
      localStorage.setItem("aoe4bo:bo:resp-1", payload as string);
      if (theme) localStorage.setItem("aoe4bo:theme", theme as string);
    },
    [JSON.stringify(build("resp-1")), theme ?? null],
  );
}

const PAGES: Array<[string, string]> = [
  ["home", "/"],
  ["library", "/library"],
  ["new build", "/build/new"],
  ["civ detail", "/civ/french"],
  ["build overview", "/build/resp-1"],
  ["editor", "/build/resp-1/edit"],
  ["runner", "/build/resp-1/run"],
  ["not found", "/no-such-page"],
];

test.describe("phone width", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const [name, path] of PAGES) {
    test(`${name} does not scroll sideways`, async ({ page }) => {
      await seed(page);
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, `${path} is ${scrollWidth}px wide in a ${clientWidth}px viewport`).toBeLessThanOrEqual(
        clientWidth,
      );
    });
  }

  test("runner controls are large enough to tap", async ({ page }) => {
    await seed(page);
    await page.goto("/build/resp-1/run");
    for (const name of ["Play", "Next step", "Collapse controls"]) {
      const box = await page.getByRole("button", { name }).boundingBox();
      expect(box?.width, name).toBeGreaterThanOrEqual(40);
      expect(box?.height, name).toBeGreaterThanOrEqual(40);
    }
  });
});

test.describe("light theme", () => {
  for (const [name, path] of PAGES) {
    test(`${name} has no critical or serious accessibility violations`, async ({ page }) => {
      await seed(page, "light");
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).not.toHaveClass(/dark/);

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(
        blocking,
        blocking.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`).join("\n"),
      ).toEqual([]);
    });
  }
});
