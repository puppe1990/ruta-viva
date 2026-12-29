import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES } from "./countries";
import { SLANG_COMPARATOR } from "./slangComparator";

test("SLANG_COMPARATOR includes Flerte category with at least 4 rich concepts for all 6 countries", () => {
  const flirtEntries = SLANG_COMPARATOR.filter((e) => e.category === "Flerte");
  assert.ok(
    flirtEntries.length >= 4,
    `Expected at least 4 Flerte entries, got ${flirtEntries.length}`
  );

  for (const entry of flirtEntries) {
    assert.ok(entry.conceptPt.trim().length > 3);
    assert.ok(entry.notePt.trim().length > 10);
    for (const country of COUNTRIES) {
      const data = entry.terms[country.id];
      assert.ok(data?.term.trim().length > 1, `Missing term for ${entry.id}/${country.id}`);
      assert.ok(
        data?.exampleEs.trim().length > 8,
        `Missing example for ${entry.id}/${country.id}`
      );
    }
  }
});

test("Flerte comparator entries include signature local flirting terms", () => {
  const allByCountry = (id: "ar" | "mx" | "es" | "co" | "cl" | "pe") =>
    SLANG_COMPARATOR.filter((e) => e.category === "Flerte")
      .map((e) => e.terms[id].term.toLowerCase())
      .join(" | ");

  assert.ok(allByCountry("ar").includes("chamuy"));
  assert.ok(allByCountry("mx").includes("ligar"));
  assert.ok(allByCountry("es").includes("tejos"));
  assert.ok(allByCountry("co").includes("cuento"));
  assert.ok(allByCountry("cl").includes("jotear"));
  assert.ok(allByCountry("pe").includes("florear"));
});
