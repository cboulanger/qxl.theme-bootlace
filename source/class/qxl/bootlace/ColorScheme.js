/**
 * Switches between the light and the dark version, and follows the setting of the operating system if wanted.
 *
 * ```js
 * qxl.bootlace.ColorScheme.getInstance().setChoice("dark");
 * ```
 *
 * Create the instance at the start of the application, before the first widget, so that nothing is drawn twice.
 */
qx.Class.define("qxl.bootlace.ColorScheme", {
  extend: qx.core.Object,
  type: "singleton",

  construct() {
    super();
    this.__system = window.matchMedia("(prefers-color-scheme: dark)");
    this.__system.addEventListener("change", () => this._update());
    this._update();
  },

  properties: {
    /** What the user wants: "system" follows the operating system or browser */
    choice: {
      check: ["system", "light", "dark"],
      init: "system",
      apply: "_update",
      event: "changeChoice"
    },

    /** The version in use, "light" or "dark" */
    active: {
      check: ["light", "dark"],
      nullable: true,
      init: null,
      apply: "_applyActive",
      event: "changeActive"
    }
  },

  members: {
    /** @type {MediaQueryList} */
    __system: null,

    /** Follows the choice and the system */
    _update() {
      const choice = this.getChoice();
      this.setActive(choice === "system" ? (this.__system.matches ? "dark" : "light") : choice);
    },

    /**
     * @param {"light"|"dark"} active
     */
    _applyActive(active) {
      qx.theme.manager.Meta.getInstance().setTheme(active === "dark" ? qxl.bootlace.Dark : qxl.bootlace.Light);
      // For what the browser draws itself, such as native scroll bars
      document.documentElement.style.colorScheme = active;
    }
  }
});
