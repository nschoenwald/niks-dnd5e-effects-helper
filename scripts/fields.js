/**
 * The condition vocabulary: which roll data paths a condition can test, how they are labelled and edited, and the
 * conversion between dnd5e's filter JSON (`{k, o, v}` nodes, see `Filter` in dnd5e.mjs) and the builder's tree.
 *
 * All paths and contexts were traced in dnd5e 6.1.2:
 * - `roll.*` is set by the roll that collects the rules (Actor5e#rollSkill / #rollToolCheck / #rollD20Test,
 *   AttackActivity#getRollData, Activity#getDamageConfig, BaseHealActivityData#getDamageConfig).
 * - `statuses.*` comes from Actor5e#getRollData (level for leveled conditions, otherwise 1).
 * - `item.*` / `activity.*` exist when the roll comes from an item or activity. For effect-wide conditions and
 *   standard changes, `item` is the item the effect is on (ActiveEffect5e#getReplacementData).
 */

import { choices } from "./choices.js";

/* -------------------------------------------- */
/*  Operators                                   */
/* -------------------------------------------- */

/** Logical operators a group can use, in menu order. NOT is read as a negated rule or a one-child NOR. */
export const GROUP_OPERATORS = ["AND", "OR", "NOR", "NAND", "XOR"];

/**
 * The comparisons dnd5e knows (COMPARISON_FUNCTIONS), in menu order. Labels are below `NRB.Op.`.
 * `multiple` ones compare against a list.
 */
export const COMPARISONS = {
  exact: { multiple: false },
  in: { multiple: true },
  gt: { multiple: false },
  gte: { multiple: false },
  lt: { multiple: false },
  lte: { multiple: false },
  has: { multiple: false },
  hasany: { multiple: true },
  hasall: { multiple: true },
  subsetof: { multiple: true },
  icontains: { multiple: false },
  contains: { multiple: false },
  istartswith: { multiple: false },
  startswith: { multiple: false },
  iendswith: { multiple: false },
  endswith: { multiple: false },
  empty: { multiple: false }
};

const SELECT_OPS = ["exact", "in"];
const SET_OPS = ["has", "hasany", "hasall"];
const NUMBER_OPS = ["gte", "lte", "exact", "gt", "lt"];
const TEXT_OPS = ["exact", "icontains", "istartswith"];
const BOOLEAN_OPS = ["exact"];
const CUSTOM_OPS = Object.keys(COMPARISONS);

/* -------------------------------------------- */
/*  Contexts                                    */
/* -------------------------------------------- */

/**
 * What a set of conditions is checked against. `damageOptions` are the ignore / downgrade changes, which dnd5e checks
 * before it knows a damage part's type. `standard` are the changes that aren't rules, and `effect` the conditions of
 * the whole effect: both are checked while the actor is prepared, not on a roll.
 * @typedef {"d20"|"attack"|"check"|"save"|"damage"|"damageOptions"|"healing"|"standard"|"effect"} ConditionContext
 */

const ALL = ["d20", "attack", "check", "save", "damage", "damageOptions", "healing", "standard", "effect"];
const D20 = ["d20", "attack", "check", "save"];
const CHECK = ["d20", "check"];
// Values set by attacks. Damage from an attack keeps them, healing never has them.
const ATTACK = ["d20", "attack", "damage", "damageOptions"];
const DAMAGE = ["damage", "damageOptions"];
// Ability checks and saving throws aren't made with an item.
const WITH_ITEM = ALL.filter(c => !["check", "save"].includes(c));
const WITH_ACTIVITY = WITH_ITEM.filter(c => !["standard", "effect"].includes(c));
// Calculated after effects are applied, so it only exists once the actor is prepared (AttributesFields.prepareHitPoints).
const PREPARED = ALL.filter(c => !["standard", "effect"].includes(c));

/**
 * The context of a change's conditions.
 * @param {string} type  Change type.
 * @param {string} key   Change key.
 * @returns {ConditionContext|null}  Null if it isn't known.
 */
export function contextForChange(type, key) {
  if ( !type ) return null;
  if ( type.startsWith("dnd5e.damage.") ) return "damageOptions";
  if ( type.startsWith("dnd5e.") ) return [...D20, "damage", "healing"].includes(key) ? key : null;
  return "standard";
}

/* -------------------------------------------- */
/*  Field catalog                               */
/* -------------------------------------------- */

/**
 * @typedef FieldParam
 * @property {string} prefix     Path before the parameter.
 * @property {string} suffix     Path after the parameter.
 * @property {string} [choices]  Choice list. Without one, the parameter is typed.
 */

/**
 * @typedef FieldDefinition
 * @property {string} id
 * @property {string} group          Menu group (localization key below `NRB.Group.`).
 * @property {string} [path]         Roll data path. Missing for fields with a `param`.
 * @property {"select"|"set"|"number"|"text"|"boolean"|"json"} input
 * @property {string[]} operators    Allowed comparisons, the first is the default.
 * @property {ConditionContext[]} contexts  Where the value exists.
 * @property {string} [choices]      Choice list of the value.
 * @property {FieldParam} [param]    The field needs an extra parameter that becomes part of the path.
 * @property {any} [initial]         Starting value.
 * @property {Record<string, string>} [opLabels]  Operator labels (below `NRB.Op.`) the field words differently.
 */

/** @type {FieldDefinition[]} */
export const FIELDS = [
  // Roll
  { id: "rollType", group: "Roll", path: "roll.type", input: "select", operators: SELECT_OPS,
    contexts: ["d20", "check", "save", ...DAMAGE], choices: "rollType" },
  { id: "ability", group: "Roll", path: "roll.ability", input: "select", operators: SELECT_OPS,
    contexts: [...D20, ...DAMAGE], choices: "ability" },
  { id: "skill", group: "Roll", path: "roll.skill", input: "select", operators: SELECT_OPS, contexts: CHECK,
    choices: "skill" },
  { id: "tool", group: "Roll", path: "roll.tool", input: "select", operators: SELECT_OPS, contexts: CHECK,
    choices: "tool" },
  { id: "proficient", group: "Roll", path: "roll.proficient", input: "boolean", operators: BOOLEAN_OPS,
    contexts: ["d20", "check", "save"] },

  // Attack
  { id: "attackClassification", group: "Attack", path: "roll.attack.classification", input: "select",
    operators: SELECT_OPS, contexts: ATTACK, choices: "attackClassification" },
  { id: "attackType", group: "Attack", path: "roll.attack.type", input: "select", operators: SELECT_OPS,
    contexts: ATTACK, choices: "attackRange" },
  { id: "attackMode", group: "Attack", path: "roll.attack.mode", input: "select", operators: SELECT_OPS,
    contexts: ATTACK, choices: "attackMode" },

  // Damage
  { id: "damageType", group: "Damage", path: "roll.damage.type", input: "select", operators: SELECT_OPS,
    contexts: ["damage", "healing"], choices: "damageOrHealingType" },
  { id: "critical", group: "Damage", path: "roll.isCritical", input: "boolean", operators: BOOLEAN_OPS,
    contexts: DAMAGE },
  { id: "physicalProperties", group: "Damage", path: "roll.properties", input: "set", operators: SET_OPS,
    contexts: DAMAGE, choices: "physicalProperty" },

  // Item & activity
  { id: "itemName", group: "Item", path: "item.name", input: "text", operators: TEXT_OPS, contexts: WITH_ITEM },
  // `identifier` comes from ItemDescriptionTemplate, copied into the item's roll data with the rest of `system`.
  { id: "itemIdentifier", group: "Item", path: "item.identifier", input: "text", operators: SELECT_OPS,
    contexts: WITH_ITEM },
  { id: "itemProperties", group: "Item", path: "item.properties", input: "set", operators: SET_OPS,
    contexts: WITH_ITEM, choices: "itemProperty" },
  // Only spells have a level, so "at least 0" means "is a spell".
  { id: "spellLevel", group: "Item", path: "item.level", input: "number", operators: NUMBER_OPS,
    contexts: WITH_ITEM },
  // Added to the roll data of spells and features (SpellData / FeatData#getRollData), not part of their stored data.
  { id: "itemClass", group: "Item", path: "item.classIdentifier", input: "select", operators: SELECT_OPS,
    contexts: WITH_ACTIVITY, choices: "class" },
  { id: "activityType", group: "Item", path: "activity.type", input: "select", operators: SELECT_OPS,
    contexts: WITH_ACTIVITY, choices: "activityType" },

  // Actor
  { id: "status", group: "Actor", param: { prefix: "statuses.", suffix: "", choices: "status" }, input: "number",
    operators: NUMBER_OPS, contexts: ALL, initial: 1, opLabels: {
      gte: "statusLevel", lte: "statusAtMost", exact: "statusExact", gt: "statusMore", lt: "statusLess"
    } },
  { id: "level", group: "Actor", path: "details.level", input: "number", operators: NUMBER_OPS, contexts: ALL },
  { id: "classLevel", group: "Actor", param: { prefix: "classes.", suffix: ".levels", choices: "class" },
    input: "number", operators: NUMBER_OPS, contexts: ALL, initial: 1 },
  { id: "cr", group: "Actor", path: "details.cr", input: "number", operators: NUMBER_OPS, contexts: ALL },
  { id: "creatureType", group: "Actor", path: "details.type.value", input: "select", operators: SELECT_OPS,
    contexts: ALL, choices: "creatureType" },
  { id: "hpPct", group: "Actor", path: "attributes.hp.pct", input: "number", operators: NUMBER_OPS,
    contexts: PREPARED },
  { id: "hpTemp", group: "Actor", path: "attributes.hp.temp", input: "number",
    operators: ["gt", ...NUMBER_OPS.filter(o => o !== "gt")], contexts: ALL },

  // Anything else
  { id: "custom", group: "Advanced", param: { prefix: "", suffix: "" }, input: "json", operators: CUSTOM_OPS,
    contexts: ALL }
];

const FIELDS_BY_ID = Object.fromEntries(FIELDS.map(f => [f.id, f]));

/**
 * Look up a field definition.
 * @param {string} id
 * @returns {FieldDefinition}
 */
export function getField(id) {
  return FIELDS_BY_ID[id] ?? FIELDS_BY_ID.custom;
}

/**
 * Fields offered in a context.
 * @param {ConditionContext|null} context  Null for everything.
 * @returns {FieldDefinition[]}
 */
export function fieldsForContext(context) {
  if ( !context ) return FIELDS;
  return FIELDS.filter(f => f.contexts.includes(context));
}

/* -------------------------------------------- */
/*  Builder tree                                */
/* -------------------------------------------- */

/**
 * @typedef {{kind: "group", op: string, children: BuilderNode[]}} BuilderGroup
 * @typedef {{kind: "rule", field: string, param?: string, negate?: boolean, op: string, value: any}} BuilderRule
 * @typedef {BuilderGroup|BuilderRule} BuilderNode
 */

/**
 * Create an empty group.
 * @param {string} [op="AND"]
 * @returns {BuilderGroup}
 */
export function createGroup(op="AND") {
  return { kind: "group", op, children: [] };
}

/**
 * Create a rule for a field with its default operator and value.
 * @param {string} fieldId
 * @returns {BuilderRule}
 */
export function createRule(fieldId) {
  const field = getField(fieldId);
  const op = field.operators[0];
  const rule = { kind: "rule", field: field.id, negate: false, op, value: defaultValue(field, op) };
  if ( field.param ) rule.param = field.param.choices ? choices(field.param.choices)[0]?.value ?? "" : "";
  return rule;
}

/**
 * The starting value for a field and operator.
 * @param {FieldDefinition} field
 * @param {string} op
 * @returns {any}
 */
export function defaultValue(field, op) {
  if ( COMPARISONS[op]?.multiple ) return [];
  if ( op === "empty" ) return true;
  switch ( field.input ) {
    case "boolean": return true;
    case "number": return field.initial ?? 0;
    case "select":
    case "set": return choices(field.choices)[0]?.value ?? "";
    default: return "";
  }
}

/**
 * Change a rule's operator and adjust its value: single value, list, or the yes / no of "is empty".
 * @param {BuilderRule} rule
 * @param {string} op
 */
export function changeOperator(rule, op) {
  const from = rule.op;
  rule.op = op;
  if ( from === op ) return;
  const wasMultiple = COMPARISONS[from]?.multiple;
  const isMultiple = COMPARISONS[op]?.multiple;
  if ( (from === "empty") || (op === "empty") ) rule.value = defaultValue(getField(rule.field), op);
  else if ( wasMultiple && !isMultiple ) rule.value = Array.isArray(rule.value) && rule.value.length ? rule.value[0]
    : defaultValue(getField(rule.field), op);
  else if ( !wasMultiple && isMultiple ) rule.value = (rule.value === "") || (rule.value === null) ? [] : [rule.value];
}

/**
 * What is missing from a node, or null if it's complete. Incomplete nodes never match, or always do.
 * @param {BuilderNode} node
 * @returns {string|null}  Localization id below `NRB.Problem.`.
 */
export function nodeProblem(node) {
  if ( node.kind === "group" ) return node.children.length ? null : "emptyGroup";
  const field = getField(node.field);
  if ( field.param && !node.param ) return field.param.choices ? "noChoice" : "noPath";
  if ( node.op === "empty" ) return [true, false, undefined].includes(node.value) ? null : "notYesNo";
  if ( COMPARISONS[node.op]?.multiple ) {
    if ( !Array.isArray(node.value) ) return "notList";
    return node.value.length ? null : "emptyList";
  }
  // An empty text is a valid comparison for a custom path.
  if ( (field.id !== "custom") && (node.value === "") ) return "noValue";
  return null;
}

/**
 * Whether any node below a group is incomplete. An empty root is fine, it means "no conditions".
 * @param {BuilderGroup} root
 * @returns {boolean}
 */
export function hasProblems(root) {
  return root.children.some(child => nodeProblem(child) || ((child.kind === "group") && hasProblems(child)));
}

/* -------------------------------------------- */
/*  JSON → tree                                 */
/* -------------------------------------------- */

/**
 * Parse dnd5e filter JSON into a builder tree. The root is always a group.
 * @param {string} json
 * @returns {BuilderGroup}
 * @throws {Error} If the JSON can't be parsed.
 */
export function parseFilters(json) {
  const data = JSON.parse(json || "{}");
  if ( foundry.utils.isEmpty(data) ) return createGroup();
  if ( Array.isArray(data) ) return { kind: "group", op: "AND", children: data.map(parseNode) };
  const node = parseNode(data);
  return node.kind === "group" ? node : { kind: "group", op: "AND", children: [node] };
}

/**
 * Parse a single filter node.
 * @param {object} filter
 * @returns {BuilderNode}
 */
function parseNode(filter) {
  if ( !foundry.utils.isPlainObject(filter) ) throw new Error("Invalid filter node");
  const { k, v, o="exact" } = filter;

  // Logical operators
  if ( o === "NOT" ) {
    const child = parseNode(v);
    if ( child.kind === "group" ) return { kind: "group", op: "NOR", children: [child] };
    if ( getField(child.field).input === "boolean" ) child.value = !child.value;
    else child.negate = !child.negate;
    return child;
  }
  if ( GROUP_OPERATORS.includes(o) ) {
    const children = Array.isArray(v) ? v : (v ? [v] : []);
    return { kind: "group", op: o, children: children.map(parseNode) };
  }

  // Known field with a supported operator and a value of the right shape, otherwise kept as it is
  const rule = { kind: "rule", negate: false, op: o, value: v };
  for ( const field of FIELDS ) {
    const param = field.id === "custom" ? null : matchPath(field, k);
    if ( (param === null) || !field.operators.includes(o) || !valueFits(field, o, v) ) continue;
    return field.param ? { ...rule, field: field.id, param } : { ...rule, field: field.id };
  }
  return { ...rule, field: "custom", param: k ?? "" };
}

/**
 * Match a path against a field.
 * @param {FieldDefinition} field
 * @param {string} path
 * @returns {string|null}  The parameter ("" for fields without one), or null if it doesn't match.
 */
function matchPath(field, path) {
  if ( typeof path !== "string" ) return null;
  if ( !field.param ) return path === field.path ? "" : null;
  const { prefix, suffix } = field.param;
  if ( !path.startsWith(prefix) || !path.endsWith(suffix) ) return null;
  const param = path.slice(prefix.length, path.length - suffix.length);
  return param && !param.includes(".") ? param : null;
}

/**
 * Whether a stored value can be edited with a field's controls.
 * @param {FieldDefinition} field
 * @param {string} op
 * @param {any} value
 * @returns {boolean}
 */
function valueFits(field, op, value) {
  if ( COMPARISONS[op]?.multiple ) return Array.isArray(value) && value.every(v => typeof v === "string");
  switch ( field.input ) {
    case "boolean": return typeof value === "boolean";
    case "number": return typeof value === "number";
    default: return typeof value === "string";
  }
}

/* -------------------------------------------- */
/*  Tree → JSON                                 */
/* -------------------------------------------- */

/**
 * Serialize a builder tree into the JSON string dnd5e stores. A root AND becomes a plain array, an empty root "{}".
 * @param {BuilderGroup} root
 * @returns {string}
 */
export function serializeFilters(root) {
  if ( !root.children.length ) return "{}";
  if ( root.op === "AND" ) return JSON.stringify(root.children.map(serializeNode));
  return JSON.stringify(serializeNode(root));
}

/**
 * Serialize one node.
 * @param {BuilderNode} node
 * @returns {object}
 */
function serializeNode(node) {
  if ( node.kind === "group" ) {
    if ( (node.op === "NOR") && (node.children.length === 1) ) return { o: "NOT", v: serializeNode(node.children[0]) };
    return { o: node.op, v: node.children.map(serializeNode) };
  }
  const field = getField(node.field);
  const k = field.param ? `${field.param.prefix}${node.param}${field.param.suffix}` : field.path;
  // "No" also has to match rolls that don't set the value at all, e.g. a critical hit when the dialog is skipped.
  if ( field.input === "boolean" ) {
    const yes = { k, o: node.op, v: true };
    return node.value === false ? { o: "NOT", v: yes } : yes;
  }
  const filter = { k, o: node.op, v: node.value };
  return node.negate ? { o: "NOT", v: filter } : filter;
}
