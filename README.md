# qxl.theme-bootlace

A theme for qooxdoo 8 in the style of [Shoelace](https://shoelace.style) and [Bootstrap](https://getbootstrap.com), in a light and a dark version. [Try it in the widget browser](https://cboulanger.github.io/qxl.theme-bootlace/) of qooxdoo, where the menu at the top switches the theme.

## Use

Clone this repository, or add it to yours with `git submodule add https://github.com/cboulanger/qxl.theme-bootlace`. Add its directory to `libraries` in `compile.json` and set the theme:

```json
{ "libraries": [".", "../qxl.theme-bootlace"], "applications": [{ "theme": "qxl.bootlace.Light" }] }
```

To offer both versions, start this in `main()`, before the first widget. It follows the setting of the operating system until something else is chosen:

```js
qxl.bootlace.ColorScheme.getInstance().setChoice("system"); // or "light", "dark"
```

## Parts

| Class in `qxl.bootlace` | Content |
| --- | --- |
| `Light`, `Dark` | The two versions. They differ only in their colors |
| `ColorScheme` | Switches between them |
| `theme.ColorLight`, `theme.ColorDark` | The colors, with the same names |
| `theme.Appearance`, `theme.Decoration`, `theme.Font` | Shared by both |
| `theme.Icon` | [Bootstrap Icons](https://icons.getbootstrap.com) in place of Tango |

## Rules for widgets

- **Colors** are always names, such as `text-muted`, `border`, `background-pane`, `link` or `invalid`. A value like `red` or `#eee` is wrong in one of the versions.
- **The main button** of a form has the appearance `primary-button`.
- **A heading in a menu** is a label with the appearance `menu-heading`.
- **Icons** can be used by name, `@BootstrapIcons/trash/16`, and take the color of the text. The usual names of Tango work too, for example `icon/16/actions/list-add.png`, if they are listed in `theme.Icon`.

## Limits

- After a change of the theme, the visible rows of a table can keep the old row height. Add `"include": ["qxl.bootlace.patch.Table"]` to the application in `compile.json` to correct this. It changes `qx.ui.table.Table`, and is not needed with the [fork](https://github.com/cboulanger/qooxdoo).
- Of the widgets that qooxdoo 8 has moved to the package `deprecated.qx.ui.list`, only `TreeVirtual` has an appearance, without lines between the nodes. The virtual lists and trees have none.

The icons are from Bootstrap Icons 1.13.2, MIT, see [the license](source/resource/qxl/bootlace/bootstrap-icons.LICENSE.txt).

## Changing the library

After `npm install` and `npx playwright install chromium`, `npm run build:pages` builds the [widget browser](https://github.com/qooxdoo/qxl.widgetbrowser) with this theme into `dist/`, and `npm test` opens it in Chromium. CI does both and publishes `dist/` as the GitHub page.
