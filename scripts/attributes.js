/**
 * Catalog of the standard (non-rule) active effect attribute keys of dnd5e actors, and of the item keys enchantments
 * change: readable names, the change types that make sense, the expected value and a usage tip.
 *
 * Source: the dnd5e wiki "Active Effect Guide" (marked up to date for 6.1.0), the enchantments in the official
 * premium content, and the dnd5e 6.1.2 data models (CharacterData / NPCData schemas, RollConfigField,
 * D20RollModificationField, item and activity schemas, EnchantmentData#_applyLegacy) every path was checked against.
 * Character flags are read from CONFIG.DND5E.characterFlags, so their names and hints come from dnd5e itself.
 */

import { t } from "./constants.js";

/* -------------------------------------------- */
/*  Catalog                                     */
/* -------------------------------------------- */

/**
 * @typedef AttributeEntry
 * @property {string} id            Localization id below `NRB.Attr.` (Label, optional Tip).
 * @property {string} group         Localization id below `NRB.AttrGroup.`.
 * @property {string} key           Key pattern; `{name}` marks a parameter.
 * @property {Record<string, string>} [params]  Parameter name → choice list, or "scaleSource" / "scale" for
 *                                              the scale value pickers.
 * @property {string[]} [scaleTypes]  Scale value types the entry works with (ScaleValue advancement types).
 * @property {string[]} types       Change types that fit, the first is recommended.
 * @property {string} value         Value kind, localization id below `NRB.Value.`.
 * @property {string|import("./choices.js").Choice[]} [choices]  Choice list for value suggestions, or the choices.
 * @property {string} [example]     Example value, shown as placeholder.
 * @property {boolean} [tip]        Has a tip (`NRB.Attr.<id>.Tip`).
 * @property {string} [label]       Ready label (character flags).
 * @property {string} [hint]        Ready tip (character flags).
 */

/** @type {AttributeEntry[]} */
const ACTOR_ENTRIES = [
  // Abilities
  { id: "abilityScore", group: "Abilities", key: "system.abilities.{ability}.value", params: { ability: "ability" },
    types: ["upgrade", "override", "add"], value: "number", example: "19", tip: true },
  { id: "abilityMax", group: "Abilities", key: "system.abilities.{ability}.max", params: { ability: "ability" },
    types: ["upgrade", "override"], value: "number", example: "22", tip: true },
  { id: "abilityCheckBonus", group: "Abilities", key: "system.abilities.{ability}.check.roll.bonus",
    params: { ability: "ability" }, types: ["add"], value: "formula", example: "+1" },
  { id: "abilityCheckMode", group: "Abilities", key: "system.abilities.{ability}.check.roll.mode",
    params: { ability: "ability" }, types: ["add", "override", "upgrade", "downgrade"], value: "mode",
    choices: "mode", example: "1", tip: true },
  { id: "abilitySaveBonus", group: "Abilities", key: "system.abilities.{ability}.save.roll.bonus",
    params: { ability: "ability" }, types: ["add"], value: "formula", example: "+1" },
  { id: "abilitySaveMode", group: "Abilities", key: "system.abilities.{ability}.save.roll.mode",
    params: { ability: "ability" }, types: ["add", "override", "upgrade", "downgrade"], value: "mode",
    choices: "mode", example: "1", tip: true },
  { id: "abilitySaveProficiency", group: "Abilities", key: "system.abilities.{ability}.proficient",
    params: { ability: "ability" }, types: ["upgrade"], value: "number", choices: "saveProficiency", example: "1" },
  { id: "abilityAttackBonus", group: "Abilities", key: "system.abilities.{ability}.attack.roll.bonus",
    params: { ability: "ability" }, types: ["add"], value: "formula", example: "+1" },
  { id: "abilityAttackMode", group: "Abilities", key: "system.abilities.{ability}.attack.roll.mode",
    params: { ability: "ability" }, types: ["add", "override", "upgrade", "downgrade"], value: "mode",
    choices: "mode", example: "-1", tip: true },
  { id: "allChecksBonus", group: "Abilities", key: "system.rolls.ability.check.bonus", types: ["add"],
    value: "formula", example: "+1" },
  { id: "allChecksMode", group: "Abilities", key: "system.rolls.ability.check.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "allChecksProficiency", group: "Abilities", key: "system.rolls.ability.check.proficiency",
    types: ["upgrade"], value: "number", choices: "proficiency", example: "0.5", tip: true },
  { id: "allSavesBonus", group: "Abilities", key: "system.rolls.ability.save.bonus", types: ["add"],
    value: "formula", example: "+@abilities.cha.mod" },
  { id: "allSavesMode", group: "Abilities", key: "system.rolls.ability.save.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "-1", tip: true },
  { id: "allSavesProficiency", group: "Abilities", key: "system.rolls.ability.save.proficiency",
    types: ["upgrade"], value: "number", choices: "saveProficiency", example: "1" },

  // Skills
  { id: "skillBonus", group: "Skills", key: "system.skills.{skill}.roll.bonus", params: { skill: "skill" },
    types: ["add"], value: "formula", example: "+1d4" },
  { id: "skillMode", group: "Skills", key: "system.skills.{skill}.roll.mode", params: { skill: "skill" },
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "skillProficiency", group: "Skills", key: "system.skills.{skill}.value", params: { skill: "skill" },
    types: ["upgrade"], value: "number", choices: "proficiency", example: "1", tip: true },
  { id: "skillPassive", group: "Skills", key: "system.skills.{skill}.bonuses.passive", params: { skill: "skill" },
    types: ["add"], value: "number", example: "+5" },
  { id: "skillMinimum", group: "Skills", key: "system.skills.{skill}.roll.min", params: { skill: "skill" },
    types: ["upgrade"], value: "number", example: "10", tip: true },
  { id: "allSkillsBonus", group: "Skills", key: "system.rolls.ability.skill.bonus", types: ["add"],
    value: "formula", example: "+1" },
  { id: "allSkillsMode", group: "Skills", key: "system.rolls.ability.skill.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "allSkillsProficiency", group: "Skills", key: "system.rolls.ability.skill.proficiency",
    types: ["upgrade"], value: "number", choices: "proficiency", example: "0.5", tip: true },

  // Tools
  { id: "toolBonus", group: "Tools", key: "system.tools.{tool}.roll.bonus", params: { tool: "tool" },
    types: ["add"], value: "formula", example: "+1" },
  { id: "toolProficiency", group: "Tools", key: "system.tools.{tool}.value", params: { tool: "tool" },
    types: ["upgrade"], value: "number", choices: "proficiency", example: "1", tip: true },
  { id: "allToolsBonus", group: "Tools", key: "system.rolls.ability.tool.bonus", types: ["add"],
    value: "formula", example: "+1" },
  { id: "allToolsProficiency", group: "Tools", key: "system.rolls.ability.tool.proficiency", types: ["upgrade"],
    value: "number", choices: "proficiency", example: "0.5", tip: true },

  // Attacks & damage
  { id: "attackBonus", group: "Attacks", key: "system.rolls.attack.{attackType}.bonus",
    params: { attackType: "attackType" }, types: ["add"], value: "formula", example: "+1" },
  { id: "attackMode", group: "Attacks", key: "system.rolls.attack.{attackType}.mode",
    params: { attackType: "attackType" }, types: ["add", "override", "upgrade", "downgrade"], value: "mode",
    choices: "mode", example: "1", tip: true },
  { id: "allAttacksBonus", group: "Attacks", key: "system.rolls.attack.bonus", types: ["add"], value: "formula",
    example: "+1" },
  { id: "allAttacksMode", group: "Attacks", key: "system.rolls.attack.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "damageBonus", group: "Attacks", key: "system.rolls.damage.{attackType}.bonus",
    params: { attackType: "attackType" }, types: ["add"], value: "formula", example: "1d6[fire]", tip: true },
  { id: "spellDC", group: "Attacks", key: "system.bonuses.spell.dc", types: ["add"], value: "number",
    example: "+1" },

  // Defenses
  { id: "acBonus", group: "Defenses", key: "system.attributes.ac.bonus", types: ["add"], value: "number",
    example: "+1" },
  { id: "acFormula", group: "Defenses", key: "system.attributes.ac.formulas", types: ["add"], value: "acFormula",
    example: "12 + @abilities.int.mod", tip: true },
  { id: "acCalculation", group: "Defenses", key: "system.attributes.ac.calcs", types: ["add", "subtract"],
    value: "set", choices: "acCalculation", example: "mage", tip: true },
  { id: "acCalculationOld", group: "Defenses", key: "system.attributes.ac.calc", types: ["override"],
    value: "choice", choices: "acCalculation", example: "mage", tip: true },
  { id: "acMinimum", group: "Defenses", key: "system.attributes.ac.min", types: ["upgrade", "override"],
    value: "formula", example: "16", tip: true },
  { id: "acOverride", group: "Defenses", key: "system.attributes.ac.override", types: ["override"],
    value: "number", example: "18", tip: true },
  { id: "damageResistance", group: "Defenses", key: "system.traits.dr.value", types: ["add", "subtract"],
    value: "set", choices: "damageTypeOrAll", example: "fire", tip: true },
  { id: "damageImmunity", group: "Defenses", key: "system.traits.di.value", types: ["add", "subtract"],
    value: "set", choices: "damageTypeOrAll", example: "poison", tip: true },
  { id: "damageVulnerability", group: "Defenses", key: "system.traits.dv.value", types: ["add", "subtract"],
    value: "set", choices: "damageTypeOrAll", example: "cold", tip: true },
  { id: "damageModification", group: "Defenses", key: "system.traits.dm.amount.{damageType}",
    params: { damageType: "damageType" }, types: ["add"], value: "formula", example: "-3", tip: true },
  { id: "conditionImmunity", group: "Defenses", key: "system.traits.ci.value", types: ["add", "subtract"],
    value: "set", choices: "condition", example: "frightened", tip: true },

  // Hit points
  { id: "hpTempMax", group: "HitPoints", key: "system.attributes.hp.tempmax", types: ["add"], value: "number",
    example: "+5", tip: true },
  { id: "hpBonusOverall", group: "HitPoints", key: "system.attributes.hp.bonuses.overall", types: ["add"],
    value: "formula", example: "+@details.level" },
  { id: "hpBonusLevel", group: "HitPoints", key: "system.attributes.hp.bonuses.level", types: ["add"],
    value: "formula", example: "+2", tip: true },
  { id: "hpThreshold", group: "HitPoints", key: "system.attributes.hp.dt", types: ["override", "upgrade"],
    value: "number", example: "10", tip: true },
  { id: "hpMax", group: "HitPoints", key: "system.attributes.hp.max", types: ["override", "add"],
    value: "number", example: "50", tip: true },

  // Movement & senses
  { id: "speed", group: "Movement", key: "system.attributes.movement.speeds.{movement}",
    params: { movement: "movement" }, types: ["upgrade", "override", "add"], value: "formula", example: "30",
    tip: true },
  { id: "speedBonus", group: "Movement", key: "system.attributes.movement.bonus", types: ["add"],
    value: "formula", example: "+10", tip: true },
  { id: "speedMultiplier", group: "Movement", key: "system.attributes.movement.multiplier", types: ["multiply"],
    value: "number", example: "2", tip: true },
  { id: "hover", group: "Movement", key: "system.attributes.movement.hover", types: ["override"],
    value: "boolean", choices: "boolean", example: "true" },
  { id: "ignoredTerrain", group: "Movement", key: "system.attributes.movement.ignoredDifficultTerrain",
    types: ["add", "subtract"], value: "set", choices: "terrain", example: "nonmagical", tip: true },
  { id: "senseRange", group: "Movement", key: "system.attributes.senses.ranges.{sense}",
    params: { sense: "sense" }, types: ["upgrade", "override"], value: "number", example: "60", tip: true },
  { id: "senseSpecial", group: "Movement", key: "system.attributes.senses.special", types: ["add"], value: "text",
    example: ";Ethereal Plane", tip: true },
  { id: "movementSpecial", group: "Movement", key: "system.attributes.movement.special", types: ["add"],
    value: "text", example: ";Spider Climb", tip: true },

  // Traits & proficiencies
  { id: "size", group: "Traits", key: "system.traits.size", types: ["override", "upgrade"], value: "choice",
    choices: "size", example: "lg", tip: true },
  { id: "creatureType", group: "Traits", key: "system.details.type.value", types: ["override"], value: "choice",
    choices: "creatureType", example: "undead" },
  { id: "creatureSubtype", group: "Traits", key: "system.details.type.subtype", types: ["override"],
    value: "text", example: "elf" },
  { id: "alignment", group: "Traits", key: "system.details.alignment", types: ["override"], value: "text",
    example: "Neutral Evil" },
  { id: "language", group: "Traits", key: "system.traits.languages.value", types: ["add", "subtract"],
    value: "set", choices: "language", example: "dwarvish", tip: true },
  { id: "languageSpecial", group: "Traits", key: "system.traits.languages.custom", types: ["add"], value: "text",
    example: ";all spoken languages", tip: true },
  { id: "telepathy", group: "Traits", key: "system.traits.languages.communication.{communication}.value",
    params: { communication: "communication" }, types: ["upgrade", "override"], value: "number", example: "60",
    tip: true },
  { id: "weaponProficiency", group: "Traits", key: "system.traits.weaponProf.value", types: ["add", "subtract"],
    value: "set", choices: "weapon", example: "mar", tip: true },
  { id: "weaponMastery", group: "Traits", key: "system.traits.weaponProf.mastery.value",
    types: ["add", "subtract"], value: "set", choices: "weaponId", example: "longsword", tip: true },
  { id: "weaponMasteryBonus", group: "Traits", key: "system.traits.weaponProf.mastery.bonus",
    types: ["add", "subtract"], value: "set", choices: "mastery", example: "topple", tip: true },
  { id: "armorProficiency", group: "Traits", key: "system.traits.armorProf.value", types: ["add", "subtract"],
    value: "set", choices: "armor", example: "hvy", tip: true },

  // Spellcasting & other attributes
  { id: "proficiencyBonus", group: "Attributes", key: "system.attributes.prof", types: ["override", "add"],
    value: "number", example: "3" },
  { id: "initiativeBonus", group: "Attributes", key: "system.attributes.init.roll.bonus", types: ["add"],
    value: "formula", example: "+@prof" },
  { id: "initiativeMode", group: "Attributes", key: "system.attributes.init.roll.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "concentrationBonus", group: "Attributes", key: "system.attributes.concentration.roll.bonus",
    types: ["add"], value: "formula", example: "+@prof" },
  { id: "concentrationMode", group: "Attributes", key: "system.attributes.concentration.roll.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "concentrationLimit", group: "Attributes", key: "system.attributes.concentration.limit",
    types: ["override", "upgrade"], value: "number", example: "2" },
  { id: "deathSaveMode", group: "Attributes", key: "system.attributes.death.roll.mode",
    types: ["add", "override", "upgrade", "downgrade"], value: "mode", choices: "mode", example: "1", tip: true },
  { id: "attunementMax", group: "Attributes", key: "system.attributes.attunement.max", types: ["add"],
    value: "number", example: "+1" },
  { id: "spellSlots", group: "Attributes", key: "system.spells.spell{slotLevel}.max",
    params: { slotLevel: "spellLevel" }, types: ["add"], value: "number", example: "+1" },
  { id: "encumbranceMultiplier", group: "Attributes", key: "system.attributes.encumbrance.multipliers.{threshold}",
    params: { threshold: "encumbrance" }, types: ["override"], value: "number", example: "2", tip: true },
  { id: "encumbranceBonus", group: "Attributes", key: "system.attributes.encumbrance.bonuses.{threshold}",
    params: { threshold: "encumbrance" }, types: ["add"], value: "formula", example: "+50" },

  // Class features
  { id: "scaleValue", group: "Scale", key: "system.scale.{classId}.{scaleId}.value",
    params: { classId: "scaleSource", scaleId: "scale" }, scaleTypes: ["number", "cr", "distance", "usage"],
    types: ["add", "override"], value: "number", example: "+1",
    tip: true },
  { id: "scaleNumber", group: "Scale", scaleTypes: ["dice"], key: "system.scale.{classId}.{scaleId}.number",
    params: { classId: "scaleSource", scaleId: "scale" }, types: ["add"], value: "number", example: "+1", tip: true },
  { id: "scaleFaces", group: "Scale", scaleTypes: ["dice"], key: "system.scale.{classId}.{scaleId}.faces",
    params: { classId: "scaleSource", scaleId: "scale" }, types: ["add", "override"], value: "number", example: "+2",
    tip: true },
  { id: "scaleModifiers", group: "Scale", scaleTypes: ["dice"], key: "system.scale.{classId}.{scaleId}.modifiers",
    params: { classId: "scaleSource", scaleId: "scale" }, types: ["add"], value: "text", example: "r=1", tip: true },

  // Sheet, token and items
  { id: "hiddenItems", group: "Sheet", key: "items.hidden", types: ["add"], value: "text",
    example: "spell:mage-hand", tip: true },
  { id: "name", group: "Sheet", key: "name", types: ["override"], value: "text", example: "{} (Enlarged)",
    tip: true },
  { id: "img", group: "Sheet", key: "img", types: ["override"], value: "text", example: "icons/svg/aura.svg" },
  { id: "lightDim", group: "Token", key: "token.light.dim", types: ["override", "upgrade"], value: "number",
    example: "40" },
  { id: "lightBright", group: "Token", key: "token.light.bright", types: ["override", "upgrade"],
    value: "number", example: "20" },
  { id: "lightColor", group: "Token", key: "token.light.color", types: ["override"], value: "color",
    example: "#a2642a" },
  { id: "lightAlpha", group: "Token", key: "token.light.alpha", types: ["override"], value: "number",
    example: "0.5" },
  { id: "lightAnimation", group: "Token", key: "token.light.animation.type", types: ["override"],
    value: "choice", choices: "lightAnimation", example: "torch" },
  { id: "lightNegative", group: "Token", key: "token.light.negative", types: ["override"], value: "boolean",
    choices: "boolean", example: "true", tip: true },
  { id: "light", group: "Token", key: "token.light", types: ["override"], value: "json",
    example: "{\"dim\": 40, \"bright\": 20, \"color\": \"#a2642a\", \"animation\": {\"type\": \"torch\"}}",
    tip: true },
  { id: "lightAngle", group: "Token", key: "token.light.angle", types: ["override"], value: "number",
    example: "60", tip: true },
  { id: "lightSpeed", group: "Token", key: "token.light.animation.speed", types: ["override"], value: "number",
    example: "5" },
  { id: "lightIntensity", group: "Token", key: "token.light.animation.intensity", types: ["override"],
    value: "number", example: "5" },
  { id: "tokenImage", group: "TokenLook", key: "token.texture.src", types: ["override"], value: "text",
    example: "systems/dnd5e/tokens/beast/Wolf.webp", tip: true },
  { id: "tokenWidth", group: "TokenLook", key: "token.width", types: ["override"], value: "number", example: "2",
    tip: true },
  { id: "tokenHeight", group: "TokenLook", key: "token.height", types: ["override"], value: "number", example: "2",
    tip: true }
];

/**
 * Item keys for enchantments. `activities[<type>].…` changes every activity of a type on the item
 * (ActiveEffect5e#applyActivity). `system.ability`, `system.damage.parts` and `system.damage.types` aren't item fields:
 * dnd5e applies them to the item's activities (EnchantmentData#_applyLegacy).
 * @type {AttributeEntry[]}
 */
const ITEM_ENTRIES = [
  // Item
  { id: "itemName", group: "Item", key: "name", types: ["override"], value: "text", example: "{} +1", tip: true },
  { id: "itemImg", group: "Item", key: "img", types: ["override"], value: "text",
    example: "icons/weapons/swords/sword-guard-flanged.webp" },
  { id: "itemDescription", group: "Item", key: "system.description.value", types: ["override"], value: "text",
    example: "{}<p>Glows in the dark.</p>", tip: true },
  { id: "itemProperties", group: "Item", key: "system.properties", types: ["add", "subtract"], value: "set",
    choices: "itemProperty", example: "mgc", tip: true },
  { id: "itemRarity", group: "Item", key: "system.rarities", types: ["override", "add"], value: "choice",
    choices: "rarity", example: "rare" },
  { id: "itemAttunement", group: "Item", key: "system.attunement", types: ["override"], value: "choice",
    choices: "attunement", example: "required" },
  { id: "itemPrice", group: "Item", key: "system.price.value", types: ["add", "override"], value: "number",
    example: "+400", tip: true },

  // Weapon
  { id: "magicalBonus", group: "Weapon", key: "system.magicalBonus", types: ["upgrade", "add", "override"],
    value: "formula", example: "1", tip: true },
  { id: "itemProficient", group: "Weapon", key: "system.proficient", types: ["upgrade", "override"],
    value: "number", choices: "saveProficiency", example: "1", tip: true },
  { id: "itemMastery", group: "Weapon", key: "system.mastery", types: ["override"], value: "choice",
    choices: "mastery", example: "topple" },
  { id: "weaponType", group: "Weapon", key: "system.type.value", types: ["override"], value: "choice",
    choices: "weaponType", example: "martialM" },
  { id: "weaponBase", group: "Weapon", key: "system.type.baseItem", types: ["override"], value: "choice",
    choices: "weaponId", example: "longsword" },
  { id: "weaponRange", group: "Weapon", key: "system.range.value", types: ["override", "add", "upgrade"],
    value: "number", example: "20" },
  { id: "weaponLongRange", group: "Weapon", key: "system.range.long", types: ["override", "add", "upgrade"],
    value: "number", example: "60" },
  { id: "weaponReach", group: "Weapon", key: "system.range.reach", types: ["override", "add", "upgrade"],
    value: "number", example: "10" },

  // Damage
  { id: "itemDamageBonus", group: "ItemDamage", key: "system.damage.bonus", types: ["add"], value: "formula",
    example: "1d6", tip: true },
  { id: "extraDamage", group: "ItemDamage", key: "system.damage.parts", types: ["add"], value: "damagePart",
    example: "[[\"1d6\", \"fire\"]]", tip: true },
  { id: "allDamageTypes", group: "ItemDamage", key: "system.damage.types", types: ["override", "add"],
    value: "set", choices: "damageType", example: "fire", tip: true },
  { id: "baseDamageTypes", group: "ItemDamage", key: "system.damage.base.types", types: ["add", "override"],
    value: "set", choices: "damageType", example: "radiant", tip: true },
  { id: "baseDamageNumber", group: "ItemDamage", key: "system.damage.base.number", types: ["override", "add"],
    value: "number", example: "2" },
  { id: "baseDamageDie", group: "ItemDamage", key: "system.damage.base.denomination",
    types: ["override", "upgrade"], value: "number", example: "8", tip: true },
  { id: "baseDamageBonus", group: "ItemDamage", key: "system.damage.base.bonus", types: ["add"], value: "formula",
    example: "1d6", tip: true },
  { id: "baseDamageCustom", group: "ItemDamage", key: "system.damage.base.custom.enabled", types: ["override"],
    value: "boolean", choices: "boolean", example: "true", tip: true },
  { id: "baseDamageFormula", group: "ItemDamage", key: "system.damage.base.custom.formula", types: ["override"],
    value: "formula", example: "@scale.monk.die + @mod", tip: true },
  { id: "versatileDamageNumber", group: "ItemDamage", key: "system.damage.versatile.number",
    types: ["override", "add"], value: "number", example: "1" },
  { id: "versatileDamageDie", group: "ItemDamage", key: "system.damage.versatile.denomination",
    types: ["override", "upgrade"], value: "number", example: "10", tip: true },

  // Armor
  { id: "armorMagicalBonus", group: "Armor", key: "system.armor.magicalBonus",
    types: ["upgrade", "add", "override"], value: "formula", example: "1", tip: true },
  { id: "armorValue", group: "Armor", key: "system.armor.value", types: ["add", "override"], value: "number",
    example: "+1" },
  { id: "armorDex", group: "Armor", key: "system.armor.dex", types: ["override", "add"], value: "number",
    example: "3", tip: true },
  { id: "armorStrength", group: "Armor", key: "system.strength", types: ["override", "downgrade"],
    value: "number", example: "0" },

  // Spell
  { id: "spellMethod", group: "Spell", key: "system.method", types: ["override"], value: "choice",
    choices: "spellMethod", example: "atwill" },
  { id: "spellPrepared", group: "Spell", key: "system.prepared", types: ["override"], value: "number",
    choices: "spellPrepared", example: "2" },
  { id: "spellActivation", group: "Spell", key: "system.activation", types: ["override"], value: "json",
    example: "{\"type\": \"bonus\", \"value\": 1}", tip: true },
  { id: "spellRange", group: "Spell", key: "system.range", types: ["override"], value: "json",
    example: "{\"units\": \"ft\", \"value\": 60}", tip: true },
  { id: "spellDuration", group: "Spell", key: "system.duration", types: ["override"], value: "json",
    example: "{\"units\": \"hour\", \"value\": 8}", tip: true },

  // Activities
  { id: "attackAbility", group: "Activity", key: "activities[attack].attack.ability", types: ["override"],
    value: "choice", choices: "attackAbility", example: "cha", tip: true },
  { id: "activityAttackBonus", group: "Activity", key: "activities[attack].attack.bonus",
    types: ["add", "override"], value: "formula", example: "+1", tip: true },
  { id: "activityAttackFlat", group: "Activity", key: "activities[attack].attack.flat", types: ["override"],
    value: "boolean", choices: "boolean", example: "true", tip: true },
  { id: "criticalThreshold", group: "Activity", key: "activities[attack].attack.critical.threshold",
    types: ["override", "downgrade"], value: "number", example: "19", tip: true },
  { id: "criticalDamage", group: "Activity", key: "activities[attack].damage.critical.bonus", types: ["add"],
    value: "formula", example: "2d6", tip: true },
  { id: "saveDCBonus", group: "Activity", key: "activities[save].save.dc.bonus", types: ["add"],
    value: "formula", example: "+1" },
  { id: "saveDCFormula", group: "Activity", key: "activities[save].save.dc.formula", types: ["override"],
    value: "formula", example: "15", tip: true },
  { id: "saveDCCalculation", group: "Activity", key: "activities[save].save.dc.calculation", types: ["override"],
    value: "text", example: "spellcasting", tip: true },
  { id: "activityName", group: "Activity", key: "activities[{activityType}].name",
    params: { activityType: "activityType" }, types: ["override"], value: "text", example: "{} (Flaming)",
    tip: true }
];

/**
 * Character flag entries (Special Traits on the character sheet), built from dnd5e's config.
 * @returns {AttributeEntry[]}
 */
function flagEntries() {
  return Object.entries(CONFIG.DND5E.characterFlags ?? {}).map(([k, c]) => {
    const isBoolean = c.type === Boolean;
    const isNumber = c.type === Number;
    return {
      id: `flag-${k}`, group: "Flags", key: `flags.dnd5e.${k}`, types: ["override"],
      value: isBoolean ? "boolean" : isNumber ? "number" : "text",
      choices: isBoolean ? "boolean" : undefined,
      example: isBoolean ? "true" : c.placeholder !== undefined ? String(c.placeholder) : "",
      label: game.i18n.localize(c.name), hint: c.hint ? game.i18n.localize(c.hint) : ""
    };
  });
}

/**
 * Entries for the creature flags of Nik's DnD5e Tweaks, which that module describes itself (from 14.179.0).
 * @returns {AttributeEntry[]}
 */
function tweaksEntries() {
  const flags = game.modules?.get("niks-dnd5e-tweaks")?.api?.getCreatureFlags?.() ?? [];
  // Any text turns these flags on, even "false", so they aren't offered as true or false.
  const kinds = { boolean: "on", choice: "choice", list: "list" };
  return flags.map(({ key, label, hint, value, example, choices }) => ({
    id: `tweaks-${key.split(".").pop()}`, group: "Tweaks", key, types: ["override"],
    value: kinds[value] ?? "text", choices: choices?.length ? choices : undefined, example, label, hint
  }));
}

/* -------------------------------------------- */
/*  Access                                      */
/* -------------------------------------------- */

/**
 * What a change applies to: enchantments change items, every other effect changes actors.
 * @typedef {"Actor"|"Item"} AttributeTarget
 */

/**
 * Group order in the picker.
 * @type {Record<AttributeTarget, string[]>}
 */
export const ATTRIBUTE_GROUPS = {
  Actor: ["Abilities", "Skills", "Tools", "Attacks", "Defenses", "HitPoints", "Movement", "Traits", "Attributes",
    "Flags", "Tweaks", "Scale", "Sheet", "Token", "TokenLook"],
  Item: ["Item", "Weapon", "ItemDamage", "Armor", "Spell", "Activity"]
};

/** @type {Partial<Record<AttributeTarget, object[]>>} */
const CATALOGS = {};

/**
 * All entries for a target, with compiled key patterns. Built on first use, after dnd5e's config is ready.
 * @param {AttributeTarget} [target="Actor"]
 * @returns {(AttributeEntry & {regex: RegExp, paramNames: string[]})[]}
 */
export function getAttributes(target="Actor") {
  CATALOGS[target] ??= (target === "Item" ? ITEM_ENTRIES : [...ACTOR_ENTRIES, ...flagEntries(), ...tweaksEntries()]).map(entry => {
    const paramNames = [...entry.key.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    const pattern = entry.key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w+)\}/g, "([^.\\]]+)");
    return { ...entry, paramNames, regex: new RegExp(`^${pattern}$`) };
  });
  return CATALOGS[target];
}

/**
 * Readable label of an entry.
 * @param {AttributeEntry} entry
 * @returns {string}
 */
export function attributeLabel(entry) {
  return entry.label ?? t(`Attr.${entry.id}.Label`);
}

/**
 * Usage tip of an entry, or an empty string.
 * @param {AttributeEntry} entry
 * @returns {string}
 */
export function attributeTip(entry) {
  if ( entry.hint !== undefined ) return entry.hint;
  return entry.tip ? t(`Attr.${entry.id}.Tip`) : "";
}

/**
 * Find the entry for a concrete key, with its parameter values.
 * @param {string} key
 * @param {AttributeTarget} [target="Actor"]
 * @returns {{entry: object, params: Record<string, string>}|null}
 */
export function matchAttribute(key, target="Actor") {
  if ( !key ) return null;
  for ( const entry of getAttributes(target) ) {
    const match = entry.regex.exec(key);
    if ( match ) return { entry, params: Object.fromEntries(entry.paramNames.map((n, i) => [n, match[i + 1]])) };
  }
  return null;
}

/** Old ability, skill and tool bonus keys. dnd5e has the same pattern in ActiveEffect5e#_applyChangeShim. */
const OLD_BONUS_KEY = /^system\.(abilities|skills|tools)\.(\w+)\.bonuses\.(check|save)$/;

/**
 * The current key for one that dnd5e has moved. dnd5e still accepts the old key and redirects it.
 * @param {string} key
 * @returns {{key: string, type?: string, value?: any}|null}  Null if the key hasn't moved.
 */
export function movedKey(key) {
  const shims = CONFIG.ActiveEffect.documentClass?.SHIM_FIELDS ?? {};
  if ( Object.hasOwn(shims, key) ) {
    const { key: current, type, value } = shims[key];
    return { key: current, type, value };
  }
  const [, category, id, roll] = OLD_BONUS_KEY.exec(key) ?? [];
  if ( !category ) return null;
  return { key: `system.${category}.${id}.${category === "abilities" ? `${roll}.` : ""}roll.bonus` };
}

/**
 * Build a concrete key from an entry and parameter values.
 * @param {AttributeEntry} entry
 * @param {Record<string, string>} params
 * @returns {string}
 */
export function buildKey(entry, params) {
  return entry.key.replace(/\{(\w+)\}/g, (m, name) => params[name] || m);
}
