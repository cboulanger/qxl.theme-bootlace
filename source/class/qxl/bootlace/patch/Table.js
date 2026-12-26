/**
 * Shows the rows of a table in the new height as soon as `rowHeight` changes, for example when the theme is changed.
 * Without it, the visible rows keep the old height until the content is updated.
 *
 * It changes `qx.ui.table.Table`, so it is only used if the application asks for it, with
 * `"include": ["qxl.bootlace.patch.Table"]` in `compile.json`. Remove it once qooxdoo does this itself.
 *
 * @require(qx.ui.table.Table)
 */
qx.Class.define("qxl.bootlace.patch.Table", {
  defer() {
    const patch = qx.Mixin.define("qxl.bootlace.patch.MTable", {
      members: {
        /** Replaces the apply method of the property `rowHeight` */
        _applyRowHeight() {
          this._getPaneScrollerArr().forEach(scroller => {
            scroller.updateVerScrollBarMaximum();
            scroller.getTablePane().updateContent(true);
            scroller._updateFocusIndicator();
          });
        }
      }
    });
    qx.Class.patch(qx.ui.table.Table, patch);
  }
});
