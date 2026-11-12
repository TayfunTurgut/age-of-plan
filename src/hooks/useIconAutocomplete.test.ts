import { describe, expect, it } from "vitest";

import type { IconEntry } from "@/data/iconCatalog";
import {
  EMPTY_QUERY_PER_CATEGORY,
  MAX_QUERY_RESULTS,
  filterIcons,
} from "@/hooks/useIconAutocomplete";

const many = (category: IconEntry["category"], count: number, stem: string): IconEntry[] =>
  Array.from({ length: count }, (_, i) => ({
    path: `images/${stem}/${stem}-${i}.webp`,
    name: `${stem} ${i}`,
    category,
  }));

const catalog: IconEntry[] = [
  ...many("Resource", 3, "res"),
  ...many("Unit", 200, "unit"),
  ...many("Technology", 300, "tech"),
];

describe("filterIcons", () => {
  it("shows a few icons per category while nothing is typed", () => {
    const { icons, total } = filterIcons(catalog, "");
    const count = (c: string) => icons.filter((e) => e.category === c).length;

    expect(total).toBe(catalog.length);
    expect(count("Resource")).toBe(3);
    expect(count("Unit")).toBe(EMPTY_QUERY_PER_CATEGORY);
    expect(count("Technology")).toBe(EMPTY_QUERY_PER_CATEGORY);
    // Catalog order is preserved so the picker's groups stay contiguous.
    expect(icons.map((e) => e.category)).toEqual(
      [...icons].map((e) => e.category).sort(
        (a, b) => ["Resource", "Unit", "Technology"].indexOf(a) - ["Resource", "Unit", "Technology"].indexOf(b),
      ),
    );
  });

  it("matches on name or path and caps a broad query", () => {
    const broad = filterIcons(catalog, "tech");
    expect(broad.total).toBe(300);
    expect(broad.icons).toHaveLength(MAX_QUERY_RESULTS);

    const narrow = filterIcons(catalog, "UNIT 19");
    expect(narrow.icons.map((e) => e.name)).toEqual([
      "unit 19",
      ...Array.from({ length: 10 }, (_, i) => `unit 19${i}`),
    ]);
    expect(narrow.total).toBe(11);

    expect(filterIcons(catalog, "res/res-2").icons).toHaveLength(1);
    expect(filterIcons(catalog, "zzz")).toEqual({ icons: [], total: 0 });
  });
});
