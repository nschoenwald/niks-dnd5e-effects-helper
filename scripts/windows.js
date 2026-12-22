/**
 * Windows opened from dnd5e's sheets, and the form fields they write to.
 *
 * dnd5e re-renders its sheets while our windows are open (submit on change, a new change type, updates from other
 * clients), which replaces the inputs. So windows remember the application, and look the input up again when they write.
 */

import { t } from "./constants.js";

/**
 * Open a window as a child of a sheet: in the same browser window when the sheet is detached, and closed with it.
 * @param {ApplicationV2} parent
 * @param {ApplicationV2} child
 */
export function openChild(parent, child) {
  // Foundry only closes children itself when the parent was in a detached window (ApplicationV2#_tearDown).
  const close = () => child.close();
  parent.addEventListener("close", close, { once: true });
  child.addEventListener("close", () => parent.removeEventListener("close", close), { once: true });
  parent.renderChild(child);
}

/**
 * The key, type and value fields currently shown in a change configuration (EffectChangeConfig).
 * @param {HTMLElement} element
 * @returns {{key: HTMLElement|null, type: HTMLSelectElement|null, value: HTMLElement|null}}
 */
export function changeFields(element) {
  return {
    key: element?.querySelector('[name$="key"]') ?? null,
    type: element?.querySelector('select[name$="type"]') ?? null,
    value: element?.querySelector('[name$="value"]') ?? null
  };
}

/** Tell the user that the field a window belongs to is gone. */
export function warnTargetGone() {
  ui.notifications.warn(t("Builder.TargetGone"));
}
