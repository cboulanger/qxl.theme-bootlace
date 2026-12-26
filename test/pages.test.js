/**
 * Opens the built widget browser in Chromium. Run `npm run build:pages` first.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { chromium } = require("playwright");

const DIST = path.join(__dirname, "..", "dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };

let server;
let browser;
let page;
const errors = [];

before(async () => {
  server = http.createServer((request, response) => {
    let file = path.join(DIST, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
    if (file.endsWith(path.sep)) {
      file = path.join(file, "index.html");
    }
    fs.readFile(file, (error, content) => {
      response.writeHead(error ? 404 : 200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
      response.end(content);
    });
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => window.qx?.core?.Init?.getApplication?.()?.getScroll?.(), null, { timeout: 30_000 });
});

after(async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
});

test("every page of the widget browser opens in both versions", async () => {
  for (const name of ["qxl.bootlace.Dark", "qxl.bootlace.Light"]) {
    const count = await page.evaluate(theme => {
      qx.theme.manager.Meta.getInstance().setTheme(qx.Theme.getByName(theme));
      return qx.core.Init.getApplication().getScroll().getChildren()[0].getChildren().length;
    }, name);
    assert.ok(count > 5);
    for (let index = 0; index < count; index++) {
      await page.evaluate(i => {
        const tabs = qx.core.Init.getApplication().getScroll().getChildren()[0];
        tabs.setSelection([tabs.getChildren()[i]]);
      }, index);
      await page.waitForTimeout(500);
    }
  }
  assert.deepEqual(errors, []);
});

test("ColorScheme switches the theme", async () => {
  const theme = await page.evaluate(() => {
    qxl.bootlace.ColorScheme.getInstance().setChoice("dark");
    return qx.theme.manager.Meta.getInstance().getTheme().name;
  });
  assert.equal(theme, "qxl.bootlace.Dark");
});

test("table rows take a new row height at once", async () => {
  const height = await page.evaluate(() => {
    const model = new qx.ui.table.model.Simple();
    model.setColumns(["A"]);
    model.setData([["x"], ["y"]]);
    const table = new qx.ui.table.Table(model).set({ width: 300, height: 200 });
    qx.core.Init.getApplication().getRoot().add(table, { left: 0, top: 0 });
    qx.ui.core.queue.Manager.flush();
    table.setRowHeight(48);
    qx.ui.core.queue.Manager.flush();
    const pane = table._getPaneScrollerArr()[0].getTablePane().getContentElement().getDomElement();
    return pane.firstChild.children[0].offsetHeight;
  });
  assert.equal(height, 48);
});
