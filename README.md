# Nik's DnD5e Effects Helper

[![Foundry VTT](https://img.shields.io/badge/Foundry%20VTT-V14-orange.svg)](https://foundryvtt.com)
[![D&D 5e](https://img.shields.io/badge/D%26D%205e-6.1.2-red.svg)](https://github.com/foundryvtt/dnd5e)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Latest Release](https://img.shields.io/github/v/release/nschoenwald/niks-dnd5e-effects-helper?color=purple)](https://github.com/nschoenwald/niks-dnd5e-effects-helper/releases/latest)
[![Latest Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-dnd5e-effects-helper/latest/module.zip?label=latest%20downloads)](https://github.com/nschoenwald/niks-dnd5e-effects-helper/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-dnd5e-effects-helper/module.zip?label=total%20downloads)](https://github.com/nschoenwald/niks-dnd5e-effects-helper/releases)

Makes active effects in **D&D 5e** easy to set up for **Foundry VTT (v14)**: pick attributes by name instead of typing keys, see which change type and value they need, and set up the **rule** changes (advantage, roll bonuses, minimum and maximum rolls, ways past immunity and resistance) limited to exactly the rolls you want, without typing codes or JSON.

---

> [!NOTE]
> The module only fills in the effect fields D&D 5e already has. Effects made with it keep working for everyone, even without the module.

---

## ⚡ Quick Navigation

- [📋 Choosing Attributes](#-choosing-attributes)
- [🎲 What Rule Changes Are](#-what-rule-changes-are)
- [🎯 Readable Values](#-readable-values)
- [🧩 Condition Builder](#-condition-builder)
- [⚙️ Settings](#️-settings)
- [📦 Installation](#-installation)
- [❤️ Modules by Nik](#️-modules-by-nik)

---

## 📋 Choosing Attributes

For the standard change types (Add, Override, Upgrade and so on), the change configuration gets a **Choose attribute** button next to the attribute key.

- The picker lists about 100 attributes by name, grouped into Abilities & Saves, Skills, Tools, Attacks & Damage, Defenses, Hit Points, Movement & Senses, Traits & Proficiencies, Other Attributes, Special Traits, Class Scale Values, Sheet & Items, Token Light, and Token Appearance. A search box filters them.
- For each attribute you see what it does, which change type to use, what kind of value it expects with an example, and the possible values where there's a fixed set.
- Attributes for one ability, skill, tool, attack type, damage type, speed or sense let you pick which one.
- **Class scale values** (Rages, Sneak Attack, Martial Arts and the like) are picked from lists: first the scale values of the character the effect is on, with their current values, then every class and subclass in your world and compendiums. The picker warns when a scale value's type doesn't fit, for example changing the number of dice of a scale value that isn't dice.
- **Enchantments** change items instead of actors, so they get their own list of about 45 attributes: name, properties, rarity and attunement, magical bonus, mastery, weapon and armor values, damage, spell preparation and casting time, and attack and save settings of the item's activities.
- **Use this attribute** fills in the key and switches to the recommended change type if the current one doesn't fit.

Under the key, a short box describes the attribute you typed or picked: its name, the change types that fit (with a warning if the chosen one usually doesn't), the expected value with an example, and a tip. The value field suggests the possible values, such as damage types, conditions, sizes or proficiency levels, and shows the example as a placeholder. If D&D 5e has moved an attribute to a new key, the box says so and switches to the new key with one click. The old one keeps working.

For formula values, including the Bonus, Roll Minimum and Roll Maximum rules, an **@** button next to the value field opens a list of references to insert at the cursor: proficiency bonus, character level, challenge rating, hit point maximum, spellcasting modifier and DC, ability modifiers and scores, class and subclass levels, and scale values (for dice also the number of dice, die size and die). On a character's effect, scale values show their current value; elsewhere, open a class or subclass to see its scale values.

The Special Traits group lists D&D 5e's character flags (Jack of All Trades, Reliable Talent, Elven Accuracy and the rest) with D&D 5e's own descriptions.

With [Nik's DnD5e Tweaks](https://github.com/nschoenwald/niks-dnd5e-tweaks) 14.179.0 or newer, the picker has a **Nik's DnD5e Tweaks** group with the traits that module can give to any creature: Evasion, Magic Resistance, Pack Tactics, Undead Fortitude, Advantage on saves against conditions and others.

## 🎲 What Rule Changes Are

D&D 5e 6.1 adds change types to active effects that apply to rolls as they happen, instead of changing a number on the character sheet. In a change's configuration, pick the type from the **Rules** or **Damage Application Options** group:

| Type | Applies to | What it does |
|---|---|---|
| Advantage Mode | D20 tests, attack rolls, ability checks, saving throws | Gives advantage or disadvantage, or blocks one of them |
| Bonus | the rolls above, plus damage and healing | Adds a formula to the roll |
| Roll Minimum / Roll Maximum | D20 tests and the rolls above | Sets the lowest or highest the d20 can show |
| Downgrade Immunity & Resistance | damage | Immunity counts as resistance, resistance as normal damage |
| Ignore Immunity / Resistance / Vulnerability | damage | The target's immunity, resistance or vulnerability doesn't count |

Each change can have **conditions**, so it only applies to some rolls, for example only Stealth checks, only melee attacks or only fire damage.

## 🎯 Readable Values

- **Advantage Mode** offers a menu with a short explanation instead of codes: Advantage, Disadvantage, Always advantage, Always disadvantage, Can't have disadvantage, Can't have advantage.
- **Damage Application Options** offer a menu of damage types, including **All damage types**.
- The change list on the effect shows these values by name.

## 🧩 Condition Builder

Click the filter button next to **Conditions**, on a change or on the effect's Details tab, to open the builder.

- **Add condition**: pick a field, how to compare it, and the value. For example *Skill is Stealth*, *Attack type is Melee*, *Damage type is one of Fire, Cold*, *Item identifier is longsword* or *Condition Prone is active*.
- **not** turns a condition around, for example *Ability is not Strength*.
- **Add group**: combine conditions with **All of these**, **Any of these** or **None of these**. Groups can be nested.
- The builder only offers fields that can work for the change. Tick **Show fields that don't work here** to see everything. A condition that can't work where it is used gets a note that says why.
- Unfinished conditions are marked, and have to be filled in or removed before saving.
- **Custom data path** covers anything that isn't in the list, with all of D&D 5e's comparisons. Separate several values with commas.
- **Edit JSON** switches to D&D 5e's own editor with what you built so far. The JSON preview at the bottom shows what will be saved.

Conditions on the effect itself work differently from those on a change: while they don't match, the whole effect is turned off. They are checked against the character, not a roll, so the builder offers character and item fields there. The same goes for conditions on standard changes such as Add or Override.

Fields available:

| Group | Fields |
|---|---|
| Roll | Roll type, Ability, Skill, Tool, Proficient |
| Attack | Attack classification, Attack type, Attack mode |
| Damage | Damage type, Critical hit, Physical damage properties |
| Item & Activity | Item name, Item identifier, Item properties, Spell level, Class of the spell or feature, Activity type |
| Actor | Condition, Character level, Class level, Challenge rating, Creature type, Hit points (%), Temporary hit points |
| Advanced | Custom data path |

## ⚙️ Settings

- **Visual Condition Builder** (per user, on by default): turn it off to always open D&D 5e's JSON editor.

## 📦 Installation

### Via Manifest URL
Paste the following manifest URL into Foundry's **Manifest URL** field:
```
https://github.com/nschoenwald/niks-dnd5e-effects-helper/releases/latest/download/module.json
```

Languages: English, German, French (thanks Kameleau).

## ❤️ Modules by Nik

All modules by Nik, with what they do: **[nschoenwald.github.io](https://nschoenwald.github.io/)**
