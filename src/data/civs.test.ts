import { describe, expect, it } from "vitest";

import { CIVS, getCiv } from "@/data/civs";
import { getIconsForCiv } from "@/data/iconCatalog";
import { getUnitPresets, LOCATION_PRESETS } from "@/data/tagPresets";

const EXPECTED_IDS = [
  "english", "french", "hre", "mongols", "rus", "chinese", "delhi", "abbasid",
  "ottomans", "malians", "byzantines", "japanese", "ayyubids", "zhu-xi",
  "jeanne-darc", "order-of-the-dragon", "knights-templar", "house-of-lancaster",
  "golden-horde", "macedonian", "sengoku-daimyo", "tughluqid", "jin", "vikings",
  "scots",
];

describe("CIVS", () => {
  it("contains exactly 25 civilizations matching the spec ids", () => {
    expect(CIVS).toHaveLength(25);
    expect(CIVS.map((c) => c.id).sort()).toEqual([...EXPECTED_IDS].sort());
  });

  it("includes Jin Dynasty as a Chinese variant", () => {
    expect(getCiv("jin")?.name).toBe("Jin Dynasty");
    expect(getCiv("jin")?.variantOf).toBe("chinese");
  });

  it("includes Vikings and Scots as base civs with unit presets", () => {
    for (const id of ["vikings", "scots"]) {
      expect(getCiv(id)?.variantOf).toBeUndefined();
      expect(getUnitPresets(id).length).toBeGreaterThan(2);
    }
  });

  it("gives every civ a name, tagline, and flag path", () => {
    for (const civ of CIVS) {
      expect(civ.name.length).toBeGreaterThan(0);
      expect(civ.tagline.length).toBeGreaterThan(0);
      expect(civ.flagIcon).toMatch(/^flags\/.+\.webp$/);
    }
  });
});

describe("getCiv", () => {
  it("looks up by id", () => {
    expect(getCiv("french")?.name).toBe("French");
  });

  it("returns undefined for unknown or missing ids", () => {
    expect(getCiv("atlantis")).toBeUndefined();
    expect(getCiv(undefined)).toBeUndefined();
  });
});

describe("extra resources gating", () => {
  it("assigns olive oil to byzantines and ayyubids", () => {
    expect(getCiv("byzantines")?.extraResources).toEqual(["oliveOil"]);
    expect(getCiv("ayyubids")?.extraResources).toEqual(["oliveOil"]);
  });

  it("assigns silver to macedonian", () => {
    expect(getCiv("macedonian")?.extraResources).toEqual(["silver"]);
  });

  it("gives standard civs no extra resources", () => {
    expect(getCiv("english")?.extraResources).toEqual([]);
    expect(getCiv("french")?.extraResources).toEqual([]);
  });
});

describe("tag presets", () => {
  it("prepends common units to a civ's unique units", () => {
    const presets = getUnitPresets("english");
    expect(presets.slice(0, 2)).toEqual(["Scout", "Villager"]);
    expect(presets).toContain("Longbowman");
  });

  it("offers location presets", () => {
    expect(LOCATION_PRESETS).toContain("Food (Sheep)");
    expect(LOCATION_PRESETS.length).toBeGreaterThan(5);
  });
});

describe("getIconsForCiv", () => {
  const names = (civId: string) => new Set(getIconsForCiv(civId).map((e) => e.name));

  it("names ships that share one image the way each civ knows them", () => {
    expect(names("english").has("Galley")).toBe(true);
    expect(names("english").has("Dhow")).toBe(false);
    expect(names("abbasid").has("Dhow")).toBe(true);
    expect(names("chinese").has("Junk")).toBe(true);
    expect(names("scots").has("Carrack")).toBe(true);
    expect(names("vikings").has("Warship")).toBe(true);
    expect(names("vikings").has("Demolition Ship")).toBe(true);
    expect(names("japanese").has("Handcannon Ashigaru")).toBe(true);
  });

  it("offers golden age tiers and the vizier point only to the civs that use them", () => {
    const civsWith = (name: string) =>
      EXPECTED_IDS.filter((id) => names(id).has(name)).sort();
    for (const tier of [1, 2, 3]) {
      expect(civsWith(`Golden Age Tier ${tier}`)).toEqual(["abbasid", "ayyubids"]);
    }
    for (const tier of [4, 5]) {
      expect(civsWith(`Golden Age Tier ${tier}`)).toEqual(["ayyubids"]);
    }
    expect(civsWith("Vizier Point")).toEqual(["ottomans"]);
  });

  it("includes civ abilities", () => {
    expect(names("scots").has("Muster Cateran")).toBe(true);
    expect(names("vikings").has("Establish Sacred Grove")).toBe(true);
    expect(names("english").has("Muster Cateran")).toBe(false);
  });
});
