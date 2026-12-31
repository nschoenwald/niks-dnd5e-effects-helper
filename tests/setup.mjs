/** Minimal stand-ins for the Foundry and dnd5e globals the modules read when they load. Import before them. */

import { readFileSync } from "node:fs";

const read = lang => JSON.parse(readFileSync(new URL(`../lang/${lang}.json`, import.meta.url)));
export const lang = { en: read("en"), de: read("de") };

/** Look up a dotted key in a language file. */
export function text(key, data = lang.en) {
  return key.split(".").reduce((o, k) => o?.[k], data);
}

/** Any property is an empty config object, unless given. */
const config = given => new Proxy(given, { get: (t, k) => t[k] ?? {} });

globalThis.game = {
  // Nik's DnD5e Tweaks describes its creature flags itself
  modules: new Map([["niks-dnd5e-tweaks", { api: { getCreatureFlags: () => [
    { key: "flags.niks-dnd5e-tweaks.evasion", label: "Evasion", hint: "Hint", value: "boolean", example: "true", choices: [] },
    { key: "flags.niks-dnd5e-tweaks.magicResistance", label: "Magic Resistance", hint: "Hint", value: "choice",
      example: "magic", choices: [{ value: "magic", label: "Magic" }, { value: "spell", label: "Spells" }] },
    { key: "flags.niks-dnd5e-tweaks.conditionSaveAdvantage", label: "Saves", hint: "Hint", value: "list",
      example: "charmed, frightened", choices: [{ value: "charmed", label: "Charmed" }] }
  ] } }]]),
  i18n: { lang: "en", localize: k => text(k) ?? k, format: (k, d) => (text(k) ?? k).replace(/{(\w+)}/g, (_, p) => d[p]) }
};
globalThis.CONFIG = {
  DND5E: config({
    abilities: { str: { label: "Strength" }, dex: { label: "Dexterity" } },
    proficiencyLevels: { 0: "Not Proficient", 0.5: "Half", 1: "Proficient", 2: "Expertise" },
    languages: { standard: { label: "Standard", selectable: false, children: { common: "Common" } } }
  }),
  Canvas: { lightAnimations: {} },
  statusEffects: [{ id: "prone", name: "Prone" }],
  ActiveEffect: { documentClass: { SHIM_FIELDS: {
    "system.bonuses.old": { key: "system.rolls.new", type: "add", value: "1" }
  } } }
};
globalThis.dnd5e = {
  registry: { classes: { options: [{ value: "bard", label: "Bard" }] } },
  documents: { Trait: { keyLabel: k => k } }
};
class ApplicationV2 {}
globalThis.foundry = {
  applications: { api: { ApplicationV2 }, fields: {} },
  utils: {
    isEmpty: v => !v || (Object.keys(v).length === 0),
    isPlainObject: v => Object.prototype.toString.call(v) === "[object Object]"
  }
};
