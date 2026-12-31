# Changelog

All notable changes to Nik's DnD5e Effects Helper are documented in this file.

## [14.6.0] - 2026-12-31
### Added
- **Nik's DnD5e Tweaks**: If you use Nik's DnD5e Tweaks (14.179.0 or newer), the attribute picker has a group with the traits it can give to any creature, such as Evasion, Magic Resistance or Pack Tactics. No more typing their keys by hand.

## [14.5.0] - 2026-12-22
### Added
- **Enchantments**: The attribute picker now works for enchantments too, with about 45 item attributes: name, properties, rarity, attunement, magical bonus, mastery, weapon, armor and damage values, spell preparation, and attack and save settings.
- **More attributes**: Armor class calculation, minimum and fixed armor class, languages, telepathy, special senses and movement, alignment, additional spell slots, light angle and animation, and token image and size.
- **Old attribute keys**: If D&D 5e has moved an attribute, the info box shows the current key and switches to it with one click.
- **More conditions**: Class level, creature type, temporary hit points, spell level, and the class of a spell or feature.
- **"Not"**: Any condition can be turned around with one click.
- **Notes on conditions**: Conditions that are unfinished, or can't work where they are used, say why. Unfinished ones can't be saved by accident anymore.
- **References for rules**: The @ button is also available for the Bonus, Roll Minimum and Roll Maximum changes.

### Changed
- **Requirements**: Needs Foundry 14.371 and D&D 5e 6.1.2 or newer.
- **Condition fields**: The builder no longer offers fields that never match for a change, such as hit points (%) for a whole effect or the ability for healing.
- **Windows**: The builder and the pickers close together with the window they belong to, and move with it into a separate browser window.

### Fixed
- **Lost conditions**: Conditions are saved even if the effect's window was refreshed while the builder was open.
- **"Is empty"**: This comparison never matched when it was left at Yes.
- **"Critical hit: No"**: Now also matches rolls that skip the roll window.
- **Comparisons**: Conditions with comparisons like "ends with", which official content uses, were shown as "is".
- **References**: The @ button puts references at the end of a formula you haven't clicked into, instead of the start, and always adds the missing plus sign.
- **Value suggestions**: The value field no longer suggests values of the previous attribute after changing the change type.
- **Locked effects**: The module's menus and buttons can't be used anymore when an effect is only being viewed.
- **Translations**: The builder's Cancel and Save buttons are translated.

## [14.4.1] - 2026-11-30
### Changed
- **Foundry 14.371**: Verified with Foundry 14.371. Nothing else changes.

## [14.4.0] - 2026-11-30
### Added
- **French translation**: The module is now available in French, reviewed by Kameleau. Thank you!

## [14.3.0] - 2026-11-15
### Added
- **Scale values from lists**: The attribute picker's scale value entries let you pick the class or feature and the scale value from lists instead of typing identifiers: the character's own scale values with their current values first, then every class and subclass in your world and compendiums. A warning shows when the scale value's type doesn't fit the entry.
- **References for values**: An @ button next to formula values inserts references like proficiency bonus, ability modifiers, class levels or scale values (including number of dice and die size) at the cursor.

## [14.2.0] - 2026-11-15
### Added
- **Attribute picker**: A button next to an effect change's attribute key opens a searchable list of about 80 attributes with readable names, from ability scores and skill bonuses to resistances, speeds, senses, special traits and token light. It shows what each attribute does, which change type to use, what value it expects and an example, and fills in the key for you.
- **Attribute info**: Under the attribute key, a short box explains the attribute you entered, warns when the change type usually doesn't fit, and the value field suggests possible values like damage types, conditions or proficiency levels.

## [14.1.0] - 2026-11-13
### Added
- **Item identifier condition**: Conditions can check the identifier of the item being used, for example to make a change apply only to rolls with a specific weapon or spell. "Is one of" accepts several identifiers.

## [14.0.0] - 2026-11-13
### Added
- **Readable advantage choices**: The Advantage Mode change offers a menu (Advantage, Disadvantage, Always advantage, Always disadvantage, Can't have disadvantage, Can't have advantage) with a short explanation, instead of codes like `=1` or `>=0`.
- **Damage type menus**: The Downgrade Immunity & Resistance and Ignore Immunity / Resistance / Vulnerability changes offer a menu of damage types, including "All damage types".
- **Readable values in the change list**: The effect's change list shows these values by name.
- **Visual condition builder**: Conditions on a change, and the conditions of a whole effect, are edited with menus: pick a field such as Skill, Attack type, Damage type or Condition, how to compare it, and the value. Conditions can be grouped with "all of", "any of" or "none of". The builder only offers fields that make sense for the roll the change applies to, and the JSON editor is still one click away.
