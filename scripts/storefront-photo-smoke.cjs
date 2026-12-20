/* Requires Playwright on NODE_PATH. Run against a built preview or local Next server. */
const { chromium, devices } = require("playwright");
const assert = require("node:assert/strict");

const expected = {
  "litti-chokha-meal": "littichhokhameal", "litti-chokha-main": "littichhokhameal",
  "thali-veg": "vegthali", "thali-nonveg": "nonvegthali", "mughlai-korma": "muglaikhorma",
  "mutton-curry-bihari": "mutton", khaja: "khaja", "gulab-jamun": "gulabjamun", rasmalai: "rasmalai",
};

(async () => {
  const base = process.env.BASE_URL || "http://127.0.0.1:4378";
  const browser = await chromium.launch(process.env.CHROME_EXECUTABLE ? {executablePath:process.env.CHROME_EXECUTABLE} : {});
  try {
    for (const [label, opts] of [["desktop", {viewport:{width:1440,height:900}}], ["mobile", devices["iPhone 13"]]]) {
      const context = await browser.newContext({...opts, serviceWorkers:"block", reducedMotion:"reduce"});
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(base + "/menu", {waitUntil:"domcontentloaded"});
      const cards = page.locator("[data-dish-id]");
      await cards.first().waitFor();
      const more = page.getByRole("button",{name:"Show more dishes"});
      for (let i = 0; i < 30 && await more.isVisible(); i++) await more.click();
      assert.equal(await more.isVisible(), false, "Entire catalog must be rendered");
      const rows = await cards.evaluateAll(items => items.map(el => ({
        id:el.dataset.dishId, images:Array.from(el.querySelectorAll("img"), img => new URL(img.src).pathname),
      })));
      assert.ok(rows.length >= 280, "The catalog was unexpectedly reduced");
      assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
      for (const {id, images} of rows) {
        assert.deepEqual(images, Object.hasOwn(expected,id) ? [`/food/${expected[id]}-960.webp`] : [], id);
      }
      assert.equal(rows.filter(row => row.images.length).length, Object.keys(expected).length);
      await page.locator("[data-dish-id] img").evaluateAll(async images => {
        images.forEach(img => img.loading = "eager");
        await Promise.all(images.map(img => img.decode()));
      });
      await page.getByRole("searchbox").fill("Litti (Without Chokha)");
      await page.getByRole("button",{name:"Litti (Without Chokha)",exact:true}).click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor();
      assert.equal(await dialog.locator("img").count(),0);
      await dialog.getByRole("button",{name:"Close dish details"}).click();
      await dialog.waitFor({state:"hidden"});
      await page.getByRole("searchbox").fill("Gulab Jamun");
      await page.getByRole("button",{name:"Gulab Jamun",exact:true}).click();
      await dialog.getByRole("img",{name:"Illustration of Gulab Jamun"}).evaluate(img => img.decode());
      for (const route of ["/blog","/recipe"]) {
        await page.goto(base + route,{waitUntil:"domcontentloaded"});
        const recipes = page.locator("[data-dish-id]");
        await recipes.locator("img").first().waitFor({state:"attached"});
        const rendered = await recipes.evaluateAll(items => items.map(el => [
          el.dataset.dishId, Array.from(el.querySelectorAll("img"), img => new URL(img.src).pathname),
        ]));
        assert.ok(rendered.length > 0);
        for (const [id, paths] of rendered) {
          assert.deepEqual(paths, Object.hasOwn(expected,id) ? [`/food/${expected[id]}-960.webp`] : [], `${route}: ${id}`);
        }
      }
      assert.deepEqual(errors,[]);
      console.log(`PASS ${label}: ${rows.length} menu entries, ${Object.keys(expected).length} matched images, all decoded; plain litti and dessert dialogs; blog and recipe images`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
