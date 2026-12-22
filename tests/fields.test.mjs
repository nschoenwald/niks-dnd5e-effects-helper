import "./setup.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import * as F from "../scripts/fields.js";
import { choices } from "../scripts/choices.js";
import { text } from "./setup.mjs";

const roundTrip = data => JSON.parse(F.serializeFilters(F.parseFilters(JSON.stringify(data))));

test("conditions survive a round trip", () => {
  for ( const data of [
    [{ k: "roll.type", o: "exact", v: "skill" }],
    [{ k: "roll.attack.mode", o: "endswith", v: "offhand" }],
    [{ k: "some.path", o: "somethingNew", v: { a: 1 } }],
    [{ k: "statuses.prone", o: "gte", v: 1 }],
    [{ k: "classes.bard.levels", o: "gte", v: 5 }],
    [{ k: "statuses.a.b", o: "exact", v: "x" }],
    [{ o: "NOT", v: { k: "roll.ability", o: "exact", v: "str" } }],
    [{ o: "NOT", v: { k: "roll.isCritical", o: "exact", v: true } }],
    [{ o: "NOT", v: { o: "OR", v: [{ k: "a", o: "exact", v: 1 }, { k: "b", o: "exact", v: 2 }] } }],
    { o: "XOR", v: [{ k: "a", o: "exact", v: 1 }, { k: "b", o: "in", v: ["x"] }] }
  ] ) assert.deepEqual(roundTrip(data), data);
});

test("no conditions", () => {
  for ( const json of ["", "{}", "[]"] ) assert.equal(F.serializeFilters(F.parseFilters(json)), "{}");
});

test("unreadable conditions throw", () => {
  for ( const json of ["{", "[1]", "[{\"o\":\"NOT\"}]"] ) assert.throws(() => F.parseFilters(json));
});

test("known paths get their field", () => {
  const [rule] = F.parseFilters('[{"k":"classes.bard.levels","o":"gte","v":5}]').children;
  assert.equal(rule.field, "classLevel");
  assert.equal(rule.param, "bard");
  const [no] = F.parseFilters('[{"k":"roll.isCritical","v":false}]').children;
  assert.deepEqual([no.field, no.value], ["critical", false]);
});

test("\"is empty\" stores what the select shows", () => {
  const rule = F.createRule("custom");
  rule.param = "some.path";
  F.changeOperator(rule, "empty");
  assert.equal(rule.value, true);
  F.changeOperator(rule, "exact");
  assert.equal(rule.value, "");
  F.changeOperator(rule, "in");
  assert.deepEqual(rule.value, []);
});

test("incomplete conditions are found", () => {
  const root = F.createGroup();
  assert.equal(F.hasProblems(root), false);
  root.children.push(F.createGroup("OR"));
  assert.equal(F.hasProblems(root), true);
  root.children[0].children.push(F.createRule("ability"));
  assert.equal(F.hasProblems(root), false);
  root.children[0].children.push(F.createRule("custom"));
  assert.equal(F.hasProblems(root), true);
});

test("contexts", () => {
  assert.equal(F.contextForChange("dnd5e.damage.resistance", "x"), "damageOptions");
  assert.equal(F.contextForChange("dnd5e.advantage", "attack"), "attack");
  assert.equal(F.contextForChange("add", "system.attributes.hp.max"), "standard");
  const healing = F.fieldsForContext("healing").map(f => f.id);
  assert.ok(healing.includes("damageType") && !healing.includes("ability"));
  assert.ok(!F.fieldsForContext("effect").some(f => f.id === "hpPct"));
});

test("every field, operator and choice list is complete", () => {
  for ( const field of F.FIELDS ) {
    assert.ok(text(`NRB.Field.${field.id}`), field.id);
    assert.ok(text(`NRB.Group.${field.group}`), field.group);
    for ( const op of field.operators ) assert.ok(text(`NRB.Op.${field.opLabels?.[op] ?? op}`), op);
    for ( const id of [field.choices, field.param?.choices] ) if ( id ) assert.ok(Array.isArray(choices(id)), id);
    F.createRule(field.id);
  }
  for ( const op of F.GROUP_OPERATORS ) assert.ok(text(`NRB.GroupOp.${op}`), op);
});
