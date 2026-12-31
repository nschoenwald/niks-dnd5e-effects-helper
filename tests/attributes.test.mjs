import { lang, text } from "./setup.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import * as A from "../scripts/attributes.js";
import { choices } from "../scripts/choices.js";

test("every entry has its texts, group and choices", () => {
  for ( const target of ["Actor", "Item"] ) {
    const ids = new Set();
    for ( const entry of A.getAttributes(target) ) {
      assert.ok(!ids.has(entry.id), `duplicate ${entry.id}`);
      ids.add(entry.id);
      assert.ok(A.ATTRIBUTE_GROUPS[target].includes(entry.group), entry.id);
      assert.ok(text(`NRB.AttrGroup.${entry.group}`), entry.group);
      // Entries of another module bring their texts along
      assert.ok(entry.label ?? text(`NRB.Attr.${entry.id}.Label`), entry.id);
      assert.equal(!!text(`NRB.Attr.${entry.id}.Tip`), !!entry.tip, `tip of ${entry.id}`);
      assert.ok(text(`NRB.Value.${entry.value}`), `${entry.id}: ${entry.value}`);
      if ( entry.choices ) assert.ok(Array.isArray(choices(entry.choices)), entry.choices);
      for ( const [name, kind] of Object.entries(entry.params ?? {}) ) {
        assert.ok(text(`NRB.Param.${name}`), name);
        if ( !["scaleSource", "scale"].includes(kind) ) assert.ok(Array.isArray(choices(kind)), kind);
      }
    }
  }
});

test("built keys are recognized again", () => {
  for ( const target of ["Actor", "Item"] ) {
    for ( const entry of A.getAttributes(target) ) {
      const params = Object.fromEntries(entry.paramNames.map(n => [n, "abc"]));
      const match = A.matchAttribute(A.buildKey(entry, params), target);
      assert.ok(match, entry.id);
      if ( match.entry.id === entry.id ) assert.deepEqual(match.params, params);
      else assert.equal(match.entry.key, entry.key, `${entry.id} is taken for ${match.entry.id}`);
    }
  }
  assert.equal(A.matchAttribute("activities[attack].attack.bonus", "Actor"), null);
});

test("creature flags of Nik's DnD5e Tweaks", () => {
  const { entry } = A.matchAttribute("flags.niks-dnd5e-tweaks.magicResistance");
  assert.equal(entry.group, "Tweaks");
  assert.deepEqual(entry.types, ["override"]);
  assert.equal(A.attributeLabel(entry), "Magic Resistance");
  assert.deepEqual(choices(entry.choices).map(c => c.value), ["magic", "spell"]);
  assert.equal(A.matchAttribute("flags.niks-dnd5e-tweaks.evasion").entry.value, "on");
  assert.equal(A.matchAttribute("flags.niks-dnd5e-tweaks.evasion", "Item"), null);
});

test("moved keys", () => {
  assert.equal(A.movedKey("system.abilities.str.bonuses.check").key, "system.abilities.str.check.roll.bonus");
  assert.equal(A.movedKey("system.skills.acr.bonuses.check").key, "system.skills.acr.roll.bonus");
  assert.deepEqual(A.movedKey("system.bonuses.old"), { key: "system.rolls.new", type: "add", value: "1" });
  assert.equal(A.movedKey("system.attributes.hp.max"), null);
});

test("English and German have the same texts and placeholders", () => {
  const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) =>
    (typeof v === "object" ? flat(v, `${p}${k}.`) : [[p + k, (v.match(/{\w*}/g) ?? []).sort().join()]]));
  assert.deepEqual(flat(lang.de).sort(), flat(lang.en).sort());
});
