/**
 * Choice lists for selects, value suggestions and key parameters, built from dnd5e's config. Shared by the condition
 * builder, the attribute picker and the value fields. Built on demand, because config and translations are only
 * complete once the game is ready.
 */

import { t } from "./constants.js";

/** @typedef {{value: string, label: string}} Choice */

/**
 * Sort options by their label.
 * @param {Choice[]} options
 * @returns {Choice[]}
 */
function sortByLabel(options) {
  return options.sort((a, b) => a.label.localeCompare(b.label, game.i18n.lang));
}

/**
 * Sorted options from a dnd5e config object.
 * @param {object} config
 * @param {function(any, string): string} [getLabel]
 * @returns {Choice[]}
 */
function fromConfig(config, getLabel) {
  getLabel ??= (c, k) => (typeof c === "string" ? c : c?.label ?? c?.name ?? k);
  return sortByLabel(Object.entries(config ?? {})
    .map(([value, c]) => ({ value, label: game.i18n.localize(getLabel(c, value)) })));
}

/**
 * Options from a list of values with labels below `NRB.<prefix>.`.
 * @param {string} prefix
 * @param {string[]} values
 * @returns {Choice[]}
 */
function fromKeys(prefix, values) {
  return values.map(value => ({ value, label: t(`${prefix}.${value}`) }));
}

/**
 * Options from a nested config object (languages), without the categories that can't be selected.
 * @param {object} config
 * @returns {Choice[]}
 */
function fromTree(config) {
  const options = [];
  const walk = level => {
    for ( const [value, c] of Object.entries(level ?? {}) ) {
      const label = typeof c === "string" ? c : c?.label;
      if ( label && (c.selectable !== false) ) options.push({ value, label: game.i18n.localize(label) });
      if ( c?.children ) walk(c.children);
    }
  };
  walk(config);
  return sortByLabel(options);
}

/**
 * Proficiency level options.
 * @param {number[]} levels
 * @returns {Choice[]}
 */
function proficiencyLevels(levels) {
  return levels.map(v => ({ value: String(v), label: game.i18n.localize(CONFIG.DND5E.proficiencyLevels[v]) }));
}

const traitLabel = trait => (c, k) => dnd5e.documents.Trait.keyLabel(k, { trait }) ?? k;

const CHOICES = {
  // Rolls
  rollType: () => fromKeys("RollType", ["ability", "skill", "tool", "attack", "initiative", "concentration", "death"]),
  attackClassification: () => fromConfig(CONFIG.DND5E.attackClassifications),
  attackRange: () => fromConfig(CONFIG.DND5E.attackTypes),
  attackMode: () => fromConfig(CONFIG.DND5E.attackModes),
  attackType: () => ["mwak", "rwak", "msak", "rsak"].map(value => ({
    value, label: game.i18n.localize(CONFIG.DND5E.itemActionTypes[value] ?? value)
  })),
  mode: () => [["1", "Advantage"], ["-1", "Disadvantage"], ["0", "Normal"]]
    .map(([value, key]) => ({ value, label: t(`Mode.${key}`) })),

  // Actors
  ability: () => fromConfig(CONFIG.DND5E.abilities),
  skill: () => fromConfig(CONFIG.DND5E.skills),
  tool: () => fromConfig(CONFIG.DND5E.tools, traitLabel("tool")),
  condition: () => fromConfig(CONFIG.DND5E.conditionTypes, c => c.name),
  status: () => sortByLabel(CONFIG.statusEffects
    .filter(s => s.id && s.name)
    .map(s => ({ value: s.id, label: game.i18n.localize(s.name) }))),
  movement: () => fromConfig(CONFIG.DND5E.movementTypes),
  sense: () => fromConfig(CONFIG.DND5E.senses),
  encumbrance: () => fromKeys("Encumbrance", ["encumbered", "heavilyEncumbered", "maximum", "overall"]),
  size: () => Object.entries(CONFIG.DND5E.actorSizes)
    .map(([value, c]) => ({ value, label: game.i18n.localize(c.label) })),
  creatureType: () => fromConfig(CONFIG.DND5E.creatureTypes),
  terrain: () => [
    ...fromKeys("Terrain", ["all", "magical", "nonmagical"]),
    ...fromConfig(CONFIG.DND5E.difficultTerrainTypes)
  ],
  acCalculation: () => fromConfig(CONFIG.DND5E.armorClasses),
  language: () => [{ value: "ALL", label: t("Language.All") }, ...fromTree(CONFIG.DND5E.languages)],
  communication: () => fromConfig(CONFIG.DND5E.communicationTypes),
  spellLevel: () => Object.entries(CONFIG.DND5E.spellLevels)
    .filter(([value]) => value !== "0")
    .map(([value, label]) => ({ value, label: game.i18n.localize(label) })),
  class: () => (dnd5e.registry?.classes?.options ?? []).map(({ value, label }) => ({ value, label })),

  // Damage
  damageType: () => fromConfig(CONFIG.DND5E.damageTypes),
  damageTypeOrAll: () => [{ value: "ALL", label: t("Damage.All") }, ...CHOICES.damageType()],
  damageOrHealingType: () => [...CHOICES.damageType(), ...fromConfig(CONFIG.DND5E.healingTypes)],

  // Items and activities
  weapon: () => [...fromConfig(CONFIG.DND5E.weaponProficiencies), ...CHOICES.weaponId()],
  weaponId: () => fromConfig(CONFIG.DND5E.weaponIds, traitLabel("weapon")),
  weaponType: () => fromConfig(CONFIG.DND5E.weaponTypes),
  mastery: () => fromConfig(CONFIG.DND5E.weaponMasteries),
  armor: () => fromConfig(CONFIG.DND5E.armorProficiencies),
  rarity: () => Object.entries(CONFIG.DND5E.itemRarity)
    .map(([value, label]) => ({ value, label: game.i18n.localize(label) })),
  attunement: () => fromConfig(CONFIG.DND5E.attunementTypes),
  itemProperty: () => fromConfig(CONFIG.DND5E.itemProperties),
  physicalProperty: () => fromConfig(
    Object.fromEntries(Object.entries(CONFIG.DND5E.itemProperties).filter(([, c]) => c.isPhysical))
  ),
  spellMethod: () => fromConfig(CONFIG.DND5E.spellcasting),
  spellPrepared: () => fromKeys("Prepared", ["0", "1", "2"]),
  activityType: () => fromConfig(CONFIG.DND5E.activityTypes, (c, k) => c.documentClass?.metadata?.title ?? k),
  attackAbility: () => [...fromKeys("AttackAbility", ["spellcasting", "none"]), ...CHOICES.ability()],

  // Other
  proficiency: () => proficiencyLevels([0, 0.5, 1, 2]),
  saveProficiency: () => proficiencyLevels([0, 1]),
  boolean: () => [{ value: "true", label: t("Builder.Yes") }, { value: "false", label: t("Builder.No") }],
  lightAnimation: () => fromConfig(CONFIG.Canvas.lightAnimations)
};

/**
 * Options of a choice list. Always a new array, so callers can add to it.
 * @param {string|Choice[]} id  CHOICES key, or the options themselves.
 * @returns {Choice[]}
 */
export function choices(id) {
  return Array.isArray(id) ? [...id] : CHOICES[id]();
}

/**
 * Add a value to the options if it isn't among them, so a stored value the list doesn't know is never lost.
 * @param {Choice[]} options
 * @param {string} value
 * @param {string} [label]
 * @returns {Choice[]}  The same array.
 */
export function keepValue(options, value, label=value) {
  if ( value && !options.some(o => o.value === value) ) options.push({ value, label });
  return options;
}
