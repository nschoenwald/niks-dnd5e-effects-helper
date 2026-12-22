/**
 * Visual editor for dnd5e's FiltersField (rule conditions on a change, and the effect-wide conditions).
 *
 * dnd5e's `<filters-input>` dispatches a cancelable, bubbling "edit" event before it opens its JSON editor
 * (FiltersInputElement#onOpenEditor in dnd5e 6.1.2). `interceptFilterEdit` cancels it and opens this builder instead.
 * The builder writes the result back through the input's `value` setter, which refreshes dnd5e's breakdown and fires
 * the form's change event.
 */

import { choices, keepValue } from "./choices.js";
import { MODULE_ID, SETTINGS, t, tf } from "./constants.js";
import {
  COMPARISONS, GROUP_OPERATORS, changeOperator, contextForChange, createGroup, createRule, fieldsForContext, getField,
  hasProblems, nodeProblem, parseFilters, serializeFilters
} from "./fields.js";
import { changeFields, openChild, warnTargetGone } from "./windows.js";

const { ApplicationV2 } = foundry.applications.api;
const { createSelectInput, createMultiSelectInput } = foundry.applications.fields;

/** Labels of dnd5e's change keys, used to tell the user which roll the conditions are checked against. */
const CONTEXT_LABELS = {
  d20: "DND5E.EFFECT.Change.Key.D20",
  attack: "DND5E.EFFECT.Change.Key.Attack",
  check: "DND5E.EFFECT.Change.Key.Check",
  save: "DND5E.EFFECT.Change.Key.Save",
  damage: "DND5E.EFFECT.Change.Key.Damage",
  damageOptions: "DND5E.EFFECT.Change.Key.Damage",
  healing: "DND5E.EFFECT.Change.Key.Healing"
};

/** Intro texts of the contexts that aren't rolls. */
const CONTEXT_INTROS = { effect: "Builder.IntroEffect", standard: "Builder.IntroStandard" };

/** Why a field can't be used in a context, where there's more to say than "the value doesn't exist". */
const UNAVAILABLE = {
  "hpPct:effect": "Unavailable.HpPct",
  "hpPct:standard": "Unavailable.HpPct",
  "damageType:damageOptions": "Unavailable.DamageType"
};

/** Marks a `<filters-input>` whose next "edit" event should open dnd5e's own JSON editor. */
const BYPASS = "nrbBypass";

/**
 * Open builders by application and input name, so a second click brings the existing window forward.
 * @type {WeakMap<ApplicationV2, Map<string, ConditionBuilder>>}
 */
const OPEN = new WeakMap();

/* -------------------------------------------- */
/*  Interception                                */
/* -------------------------------------------- */

/** Elements that already have the listener. */
const WIRED = new WeakSet();

/**
 * Listen for dnd5e's filter "edit" event below an application's element. Called for every rendered ApplicationV2,
 * so it also works in detached windows, which have their own document.
 * @param {ApplicationV2} app
 * @param {HTMLElement} element
 */
export function interceptFilterEdit(app, element) {
  if ( WIRED.has(element) || !element.querySelector("filters-input") ) return;
  WIRED.add(element);
  element.addEventListener("edit", event => {
    const input = event.target;
    if ( (input?.tagName !== "FILTERS-INPUT") || event.defaultPrevented ) return;
    if ( input.dataset[BYPASS] ) {
      delete input.dataset[BYPASS];
      return;
    }
    if ( !game.settings.get(MODULE_ID, SETTINGS.conditionBuilder) ) return;
    event.preventDefault();
    ConditionBuilder.openFor(app, input);
  });
}

/**
 * Open dnd5e's JSON editor for an input, skipping the builder once.
 * @param {HTMLElement} input
 */
function openRawEditor(input) {
  input.dataset[BYPASS] = "1";
  input.querySelector("button")?.click();
}

/* -------------------------------------------- */
/*  Application                                 */
/* -------------------------------------------- */

export class ConditionBuilder extends ApplicationV2 {
  /**
   * @param {object} options
   * @param {ApplicationV2} options.source    Application with the `<filters-input>` being edited.
   * @param {HTMLElement} options.input       The `<filters-input>`.
   * @param {BuilderGroup} options.root       Parsed conditions.
   */
  constructor({ source, input, root, ...options }) {
    super(options);
    this.source = source;
    this.root = root;
    this.#input = input;
    this.#inputName = input.name;
  }

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["nrb-condition-builder"],
    window: {
      title: "NRB.Builder.Title",
      icon: "fa-solid fa-filter",
      resizable: true,
      contentClasses: ["standard-form"]
    },
    position: { width: 760, height: "auto" },
    actions: {
      addRule: ConditionBuilder.#onAddRule,
      addGroup: ConditionBuilder.#onAddGroup,
      negate: ConditionBuilder.#onNegate,
      remove: ConditionBuilder.#onRemove,
      save: ConditionBuilder.#onSave,
      cancel: ConditionBuilder.#onCancel,
      rawJson: ConditionBuilder.#onRawJson
    }
  };

  /**
   * The conditions being edited.
   * @type {BuilderGroup}
   */
  root;

  /**
   * Show fields that don't apply to the current context.
   * @type {boolean}
   */
  showAll = false;

  /** The `<filters-input>` the builder was opened for. */
  #input;

  /** Its form name, to find it again after the sheet was re-rendered. */
  #inputName;

  /* -------------------------------------------- */

  /**
   * The input to write to, or null if the sheet doesn't show it anymore.
   * @type {HTMLElement|null}
   */
  get input() {
    if ( this.#input.isConnected ) return this.#input;
    const inputs = this.source.element?.isConnected ? this.source.element.querySelectorAll("filters-input") : [];
    const input = Array.from(inputs).find(i => i.name === this.#inputName);
    if ( input ) this.#input = input;
    return input ?? null;
  }

  /**
   * What the conditions are checked against, as currently set in the sheet.
   * @type {ConditionContext|null}
   */
  get context() {
    if ( this.#inputName === "system.conditions" ) return "effect";
    if ( !this.source.effect || !this.source.change ) return null;
    const { key, type } = changeFields(this.source.element);
    return contextForChange(type?.value, key?.value);
  }

  /**
   * Whether the item fields can match. Effects directly on an actor have no item to check outside of rolls.
   * @param {ConditionContext|null} context
   * @returns {boolean}
   */
  #hasItem(context) {
    if ( !(context in CONTEXT_INTROS) ) return true;
    const effect = this.source.effect ?? this.source.document;
    return !(effect?.parent instanceof Actor);
  }

  /**
   * Whether a field's value exists where these conditions are checked.
   * @param {FieldDefinition} field
   * @param {ConditionContext|null} context
   * @returns {boolean}
   */
  #isAvailable(field, context) {
    if ( !context ) return true;
    return field.contexts.includes(context) && ((field.group !== "Item") || this.#hasItem(context));
  }

  /* -------------------------------------------- */
  /*  Factory                                     */
  /* -------------------------------------------- */

  /**
   * Open the builder for a `<filters-input>`, or bring an already open one forward.
   * @param {ApplicationV2} source
   * @param {HTMLElement} input
   * @returns {ConditionBuilder|void}
   */
  static openFor(source, input) {
    if ( !OPEN.has(source) ) OPEN.set(source, new Map());
    const open = OPEN.get(source);
    const existing = open.get(input.name);
    if ( existing?.rendered ) return existing.bringToFront();

    let root;
    try {
      root = parseFilters(input.value);
    } catch {
      // Hand-written JSON the builder can't read: never risk overwriting it.
      ui.notifications.warn("NRB.Builder.Unreadable", { localize: true });
      return openRawEditor(input);
    }

    const app = new this({ source, input, root });
    open.set(input.name, app);
    openChild(source, app);
    return app;
  }

  /* -------------------------------------------- */
  /*  Rendering                                   */
  /* -------------------------------------------- */

  /** @override */
  async _renderHTML(context, options) {
    const content = document.createElement("div");
    content.className = "nrb-content";
    const where = this.context;

    // What these conditions are checked against
    const intro = document.createElement("p");
    intro.className = "hint";
    intro.textContent = where in CONTEXT_LABELS
      ? tf("Builder.IntroRoll", { roll: game.i18n.localize(CONTEXT_LABELS[where]) })
      : t(CONTEXT_INTROS[where] ?? "Builder.IntroGeneric");
    content.append(intro);

    if ( where ) {
      const label = document.createElement("label");
      label.className = "nrb-show-all checkbox";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = this.showAll;
      box.dataset.role = "show-all";
      label.append(box, t("Builder.ShowUnavailable"));
      content.append(label);
    }

    content.append(this.#renderGroup(this.root, ""));

    // JSON preview
    const details = document.createElement("details");
    details.className = "nrb-preview";
    details.open = !!this.element?.querySelector(".nrb-preview")?.open;
    const summary = document.createElement("summary");
    summary.textContent = t("Builder.Preview");
    const pre = document.createElement("pre");
    pre.textContent = this.#previewText();
    details.append(summary, pre);
    content.append(details);

    // Footer
    const footer = document.createElement("footer");
    footer.className = "form-footer";
    footer.append(...[
      ["rawJson", "fa-code", t("Builder.RawJson")],
      ["cancel", "fa-xmark", game.i18n.localize("COMMON.Cancel")],
      ["save", "fa-floppy-disk", game.i18n.localize("EDITOR.Save")]
    ].map(([action, icon, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.action = action;
      const i = document.createElement("i");
      i.className = `fa-solid ${icon}`;
      i.inert = true;
      button.append(i, label);
      return button;
    }));
    content.append(footer);
    return content;
  }

  /* -------------------------------------------- */

  /** @override */
  _replaceHTML(result, content, options) {
    // Keep the focus on the same control, so the builder stays usable with the keyboard.
    const { role, action, path } = content.contains(content.ownerDocument.activeElement)
      ? content.ownerDocument.activeElement.dataset : {};
    const { scrollTop } = content;
    content.replaceChildren(result);
    content.scrollTop = scrollTop;
    if ( !role && !action ) return;
    Array.from(content.querySelectorAll("[data-role], [data-action]"))
      .find(e => (e.dataset.role === role) && (e.dataset.action === action) && (e.dataset.path === path))?.focus();
  }

  /* -------------------------------------------- */

  /**
   * Render a group and its children.
   * @param {BuilderGroup} group
   * @param {string} path  Index path of the group ("" for the root).
   * @returns {HTMLElement}
   */
  #renderGroup(group, path) {
    const element = document.createElement("fieldset");
    element.className = "nrb-group";
    element.dataset.path = path;

    const header = document.createElement("div");
    header.className = "nrb-group-header";
    const op = createSelectInput({
      options: GROUP_OPERATORS.map(value => ({ value, label: t(`GroupOp.${value}`) })),
      value: group.op
    });
    header.append(this.#control(op, "group-op", path), this.#button("addRule", path, "fa-plus", "Builder.AddRule"),
      this.#button("addGroup", path, "fa-folder-plus", "Builder.AddGroup"));
    if ( path ) header.append(this.#button("remove", path, "fa-trash", "Builder.Remove"));
    element.append(header);

    const list = document.createElement("ol");
    list.className = "nrb-children unlist";
    group.children.forEach((child, i) => {
      const childPath = path ? `${path}.${i}` : String(i);
      const li = document.createElement("li");
      li.append(child.kind === "group" ? this.#renderGroup(child, childPath) : this.#renderRule(child, childPath));
      list.append(li);
    });
    if ( !group.children.length ) {
      const empty = document.createElement("li");
      empty.className = "nrb-empty hint";
      empty.textContent = t(path ? "Builder.EmptyGroup" : "Builder.EmptyRoot");
      list.append(empty);
    }
    element.append(list);
    return element;
  }

  /* -------------------------------------------- */

  /**
   * Render a single rule: field, parameter, "not", operator, value, remove, and a note if something is wrong with it.
   * @param {BuilderRule} rule
   * @param {string} path
   * @returns {HTMLElement}
   */
  #renderRule(rule, path) {
    const field = getField(rule.field);
    const row = document.createElement("div");
    row.className = "nrb-rule";
    row.dataset.path = path;

    // Field
    const context = this.context;
    const fields = fieldsForContext(null).filter(f => this.showAll || (f === field) || this.#isAvailable(f, context));
    const fieldSelect = createSelectInput({
      options: fields.map(f => ({ value: f.id, label: t(`Field.${f.id}`), group: t(`Group.${f.group}`) })),
      value: field.id
    });
    row.append(this.#control(fieldSelect, "field", path));

    // Parameter (condition, class or custom path)
    if ( field.param?.choices ) {
      const options = keepValue(choices(field.param.choices), rule.param);
      row.append(this.#control(createSelectInput({ options, value: rule.param }), "param", path));
    } else if ( field.param ) {
      const input = document.createElement("input");
      Object.assign(input, { type: "text", value: rule.param ?? "", placeholder: "roll.type" });
      row.append(this.#control(input, "param", path));
    }

    // Not. Yes / no fields already have their own opposite.
    if ( field.input !== "boolean" ) {
      const not = this.#button("negate", path, "", "Builder.Negate");
      not.className = "nrb-negate";
      not.classList.toggle("active", !!rule.negate);
      not.ariaPressed = String(!!rule.negate);
      not.textContent = t("Builder.Not");
      row.append(not);
    }

    // Operator
    if ( field.operators.length > 1 ) {
      const options = field.operators.map(value => ({ value, label: t(`Op.${field.opLabels?.[value] ?? value}`) }));
      row.append(this.#control(createSelectInput({ options: keepValue(options, rule.op), value: rule.op }), "op", path));
    } else {
      const label = document.createElement("span");
      label.className = "nrb-op-label";
      label.textContent = t(`Op.${rule.op}`);
      row.append(label);
    }

    // Value
    row.append(this.#control(this.#renderValue(field, rule), "value", path));
    row.append(this.#button("remove", path, "fa-trash", "Builder.Remove"));

    const note = document.createElement("p");
    note.className = "nrb-note";
    note.dataset.notePath = path;
    note.textContent = this.#noteText(rule);
    note.hidden = !note.textContent;
    row.append(note);
    return row;
  }

  /* -------------------------------------------- */

  /**
   * What the user should know about a rule: it's incomplete, or can't be checked here.
   * @param {BuilderRule} rule
   * @returns {string}
   */
  #noteText(rule) {
    const problem = nodeProblem(rule);
    if ( problem ) return t(`Problem.${problem}`);
    const field = getField(rule.field);
    const context = this.context;
    if ( this.#isAvailable(field, context) ) return "";
    return t(UNAVAILABLE[`${field.id}:${context}`] ?? "Unavailable.Generic");
  }

  /* -------------------------------------------- */

  /**
   * Create the value control for a rule.
   * @param {FieldDefinition} field
   * @param {BuilderRule} rule
   * @returns {HTMLElement}
   */
  #renderValue(field, rule) {
    const multiple = COMPARISONS[rule.op]?.multiple;
    let element;

    if ( (field.input === "boolean") || (rule.op === "empty") ) {
      element = createSelectInput({
        options: [{ value: "true", label: t("Builder.Yes") }, { value: "false", label: t("Builder.No") }],
        value: String(rule.value !== false)
      });
      element.dataset.type = "boolean";
    }

    else if ( field.choices ) {
      const options = choices(field.choices);
      const values = multiple ? (rule.value ?? []) : [rule.value];
      for ( const v of values ) keepValue(options, v);
      if ( multiple ) {
        element = createMultiSelectInput({ options, value: rule.value ?? [] });
        element.dataset.type = "multi";
      } else {
        element = createSelectInput({ options, value: rule.value });
        element.dataset.type = "string";
      }
    }

    else if ( multiple && (field.input === "text") ) {
      element = foundry.applications.elements.HTMLStringTagsElement.create({ value: rule.value ?? [] });
      element.dataset.type = "multi";
    }

    else if ( field.input === "number" ) {
      element = document.createElement("input");
      Object.assign(element, { type: "number", value: rule.value ?? 0, step: "any" });
      if ( field.initial ) element.min = field.initial;
      element.dataset.type = "number";
    }

    else {
      element = document.createElement("input");
      element.type = "text";
      const json = field.input === "json";
      element.value = json ? formatLoose(rule.value) : (rule.value ?? "");
      if ( json ) element.placeholder = t(multiple ? "Builder.JsonListPlaceholder" : "Builder.JsonPlaceholder");
      element.dataset.type = json ? "json" : "string";
    }

    element.classList.add("nrb-value");
    return element;
  }

  /* -------------------------------------------- */

  /**
   * Create a small icon button.
   * @param {string} action
   * @param {string} path
   * @param {string} icon
   * @param {string} label
   * @returns {HTMLButtonElement}
   */
  #button(action, path, icon, label) {
    const button = document.createElement("button");
    button.type = "button";
    if ( icon ) button.className = `icon fa-solid ${icon}`;
    button.dataset.action = action;
    button.dataset.path = path;
    button.dataset.tooltip = "";
    button.ariaLabel = t(label);
    return button;
  }

  /**
   * Tag a control with its role and node path.
   * @param {HTMLElement} element
   * @param {string} role
   * @param {string} path
   * @returns {HTMLElement}
   */
  #control(element, role, path) {
    element.dataset.role = role;
    element.dataset.path = path;
    return element;
  }

  /**
   * Text shown in the JSON preview.
   * @returns {string}
   */
  #previewText() {
    return JSON.stringify(JSON.parse(serializeFilters(this.root)), null, 2);
  }

  /* -------------------------------------------- */
  /*  Event handling                              */
  /* -------------------------------------------- */

  /** @inheritDoc */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this.element.addEventListener("change", this.#onChange.bind(this));
  }

  /** @inheritDoc */
  _onClose(options) {
    super._onClose(options);
    const open = OPEN.get(this.source);
    if ( open?.get(this.#inputName) === this ) open.delete(this.#inputName);
  }

  /* -------------------------------------------- */

  /**
   * Find a node by its index path.
   * @param {string} path
   * @returns {BuilderNode}
   */
  #getNode(path) {
    if ( !path ) return this.root;
    return path.split(".").reduce((node, i) => node?.children?.[Number(i)], this.root);
  }

  /**
   * Find a node's parent group and its index in it.
   * @param {string} path
   * @returns {{parent: BuilderGroup, index: number}}
   */
  #getParent(path) {
    const parts = path.split(".");
    const index = Number(parts.pop());
    return { parent: this.#getNode(parts.join(".")), index };
  }

  /* -------------------------------------------- */

  /**
   * Update the tree from a changed control. Structural changes re-render, value edits only refresh the preview.
   * @param {Event} event
   */
  #onChange(event) {
    const target = event.target;
    const role = target.dataset?.role;
    if ( !role ) return;
    if ( role === "show-all" ) {
      this.showAll = target.checked;
      return this.render();
    }

    const node = this.#getNode(target.dataset.path);
    if ( !node ) return;
    switch ( role ) {
      case "group-op":
        node.op = target.value;
        break;
      case "field":
        Object.assign(node, createRule(target.value));
        return this.render();
      case "param":
        node.param = target.value.trim();
        break;
      case "op":
        changeOperator(node, target.value);
        return this.render();
      case "value":
        node.value = readValue(target, COMPARISONS[node.op]?.multiple);
        break;
    }
    this.element.querySelector(".nrb-preview pre").textContent = this.#previewText();
    for ( const note of this.element.querySelectorAll(".nrb-note") ) {
      note.textContent = this.#noteText(this.#getNode(note.dataset.notePath));
      note.hidden = !note.textContent;
    }
  }

  /* -------------------------------------------- */

  /**
   * The field new rules start with.
   * @returns {string}
   */
  #firstField() {
    return fieldsForContext(null).find(f => this.#isAvailable(f, this.context)).id;
  }

  /**
   * @this {ConditionBuilder}
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  static #onAddRule(event, target) {
    const group = this.#getNode(target.dataset.path);
    group.children.push(createRule(this.#firstField()));
    this.render();
  }

  /**
   * @this {ConditionBuilder}
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  static #onAddGroup(event, target) {
    const group = this.#getNode(target.dataset.path);
    const child = createGroup(group.op === "OR" ? "AND" : "OR");
    child.children.push(createRule(this.#firstField()));
    group.children.push(child);
    this.render();
  }

  /**
   * @this {ConditionBuilder}
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  static #onNegate(event, target) {
    const rule = this.#getNode(target.dataset.path);
    rule.negate = !rule.negate;
    this.render();
  }

  /**
   * @this {ConditionBuilder}
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  static #onRemove(event, target) {
    const { parent, index } = this.#getParent(target.dataset.path);
    parent.children.splice(index, 1);
    this.render();
  }

  /**
   * Write the conditions to the sheet.
   * @returns {boolean}  False if there's no input to write to anymore. The builder then stays open.
   */
  #write() {
    const input = this.input;
    if ( !input || input.disabled ) {
      warnTargetGone();
      return false;
    }
    input.value = serializeFilters(this.root);
    return true;
  }

  /**
   * @this {ConditionBuilder}
   */
  static #onSave() {
    if ( hasProblems(this.root) ) {
      ui.notifications.warn("NRB.Builder.Incomplete", { localize: true });
      return;
    }
    if ( this.#write() ) this.close();
  }

  /**
   * @this {ConditionBuilder}
   */
  static #onCancel() {
    this.close();
  }

  /**
   * Hand the current state to dnd5e's JSON editor.
   * @this {ConditionBuilder}
   */
  static async #onRawJson() {
    // The effect sheet saves and re-renders on every change. dnd5e's editor writes to the input it was opened from, so
    // wait for the new one. The timeout covers a change that doesn't lead to an update.
    const rendered = this.source.options.form?.submitOnChange ? new Promise(resolve => {
      this.source.addEventListener("render", resolve, { once: true });
      setTimeout(resolve, 1000);
    }) : null;
    if ( !this.#write() ) return;
    await Promise.all([rendered, this.close()]);
    const input = this.input;
    if ( input ) openRawEditor(input);
  }
}

/* -------------------------------------------- */
/*  Value helpers                               */
/* -------------------------------------------- */

/**
 * Read a value control, converting to the stored type.
 * @param {HTMLElement} element
 * @param {boolean} [multiple]  The operator expects a list.
 * @returns {any}
 */
function readValue(element, multiple) {
  switch ( element.dataset.type ) {
    case "boolean": return element.value === "true";
    case "number": {
      const number = Number(element.value);
      return Number.isFinite(number) ? number : 0;
    }
    case "multi": return Array.from(element.value ?? []);
    case "json": return multiple ? parseList(element.value) : parseLoose(element.value);
    default: return element.value;
  }
}

/**
 * Read a custom value: JSON where it parses (numbers, true/false, lists), otherwise the text itself.
 * @param {string} text
 * @returns {any}
 */
function parseLoose(text) {
  const trimmed = String(text ?? "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

/**
 * Read a custom list: a JSON list, or values separated by commas.
 * @param {string} text
 * @returns {any[]}
 */
function parseList(text) {
  const value = parseLoose(text);
  if ( Array.isArray(value) ) return value;
  if ( typeof value !== "string" ) return [value];
  return value.split(",").map(parseLoose).filter(v => v !== "");
}

/**
 * Show a custom value so that `parseLoose` reads it back unchanged.
 * @param {any} value
 * @returns {string}
 */
function formatLoose(value) {
  if ( value === null || value === undefined ) return "";
  if ( typeof value !== "string" ) return JSON.stringify(value);
  // Quote strings that would otherwise read back as something else (e.g. "1" or "true").
  return typeof parseLoose(value) === "string" ? value : JSON.stringify(value);
}
