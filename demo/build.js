/**
 * Builds the GitHub page in dist/: the widget browser of qooxdoo, with Bootlace among its themes.
 *
 * The widget browser is fetched into demo/widgetbrowser/ at a fixed commit. Its compile.json is changed, and one call that qooxdoo 8 no longer has.
 */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const APP = path.join(__dirname, "widgetbrowser");
const DIST = path.join(ROOT, "dist");
const QX = path.join(ROOT, "node_modules", ".bin", "qx");

const SOURCE = "https://github.com/qooxdoo/qxl.widgetbrowser";
const COMMIT = "af2f8e9389db86ece7237c046a474cdda682192d";
/** Has the widgets that qooxdoo 8 has moved out of the framework: virtual list and tree, and TreeVirtual */
const LIST_PACKAGE = "qooxdoo/deprecated.qx.ui.list@v1.0.7";

/**
 * @param {string} command
 * @param {string[]} parameters
 */
const run = (command, parameters) => execFileSync(command, parameters, { cwd: APP, stdio: "inherit" });

fs.rmSync(APP, { recursive: true, force: true });
fs.mkdirSync(APP);
run("git", ["init", "--quiet"]);
run("git", ["fetch", "--quiet", "--depth", "1", SOURCE, COMMIT]);
run("git", ["checkout", "--quiet", "FETCH_HEAD"]);

const file = path.join(APP, "compile.json");
const config = JSON.parse(fs.readFileSync(file, "utf8"));
config.libraries = [".", ROOT];
const application = config.applications[0];
application.theme = "qxl.bootlace.Light";
application.include.push("qxl.bootlace.Light", "qxl.bootlace.Dark", "qxl.bootlace.ColorScheme", "qxl.bootlace.patch.Table");
fs.writeFileSync(file, JSON.stringify(config, null, 2));

/** Toolbar parts have `setShowFeatures` in place of `setShow` in qooxdoo 8 */
const toolbar = path.join(APP, "source/class/qxl/widgetbrowser/pages/ToolBar.js");
const code = fs.readFileSync(toolbar, "utf8");
const patched = code.replace('firstPart.setShow("icon");', 'firstPart.setShowFeatures("icon");');
if (patched === code) {
  throw new Error("ToolBar.js no longer has the call that is patched");
}
fs.writeFileSync(toolbar, patched);

run(QX, ["pkg", "install"]);
run(QX, ["pkg", "install", LIST_PACKAGE]);
run(QX, ["compile", "--force", "--target", "build"]);

// Without the files that the compiler keeps for itself
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(APP, "compiled", "build"), DIST, {
  recursive: true,
  filter: source => !["db.json", "transpiled"].includes(path.basename(source))
});
