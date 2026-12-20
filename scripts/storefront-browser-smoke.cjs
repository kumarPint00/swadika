/* Run with Playwright available on NODE_PATH; BASE_URL defaults to a local Next server. */
const { chromium, devices } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const base = process.env.BASE_URL || "http://127.0.0.1:4378";
  const browser = await chromium.launch({
    ...(process.env.CHROME_EXECUTABLE ? { executablePath: process.env.CHROME_EXECUTABLE } : {}),
  });
  try {
    for (const [label, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["mobile", devices["iPhone 13"]]]) {
      const context = await browser.newContext({ ...opts, serviceWorkers: "block", reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(base, { waitUntil: "domcontentloaded" });
      await page.getByRole("heading", { name: /From Bihar.*Like home/i }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
      await page.locator("main figure img").evaluate(async (img) => {
        await img.decode();
        if (!img.naturalWidth) throw new Error("Missing homepage photograph");
      });
      const pin = page.getByLabel("Delivery PIN code");
      const check = page.getByRole("button", { name: "Check delivery" });
      await pin.fill("123");
      await check.click();
      await page.getByText("Enter a valid six-digit PIN code.").waitFor();
      const invalid = await context.request.get(base + "/api/service-areas/badcode");
      assert.equal(invalid.status(), 400);
      assert.equal((await invalid.json()).error.code, "INVALID_PINCODE");
      const real = await context.request.get(base + "/api/service-areas/201309");
      assert.ok([200, 422, 503].includes(real.status()), `Unexpected delivery response: ${real.status()}`);
      await page.route("**/api/service-areas/201309", (route) => route.fulfill({ json: { serviceArea: { pincode: "201309" } } }));
      await pin.fill("201309");
      await check.click();
      await page.getByText(/We deliver here/).waitFor();
      await page.unroute("**/api/service-areas/201309");
      await page.route("**/api/service-areas/900001", (route) => route.fulfill({ status: 422, json: { error: { code: "PINCODE_UNSUPPORTED" } } }));
      await pin.fill("900001");
      await check.click();
      await page.getByText(/Delivery is not available/).waitFor();
      await page.getByRole("link", { name: /Explore the menu/i }).click();
      await page.waitForURL("**/menu");
      const search = page.locator('input[placeholder]').first();
      await search.fill("zzzz-no-such-dish");
      await page.getByText("No dishes match these filters.").waitFor();
      await page.getByRole("button", {name:"Reset filters"}).click();
      await search.fill("gulab jamun");
      const saved = page.getByRole("button", { name: /^Save Gulab Jamun$/i }).first();
      await saved.click();
      await page.getByRole("button", { name: /^Unsave Gulab Jamun$/i }).first().waitFor();
      await page.reload({ waitUntil:"domcontentloaded" });
      await page.getByRole("button", { name:/Saved on this device \(1\)/i }).click();
      const dish = page.getByRole("heading", { name:"Gulab Jamun", exact:true });
      await dish.waitFor();
      await page.getByRole("button", { name:/^Add to cart$/i }).first().click();
      await page.locator('a[href="/cart"]').first().click();
      await page.waitForURL("**/cart");
      await page.getByRole("button", { name:"Add another Gulab Jamun" }).click();
      await page.getByRole("button", { name:"Reduce Gulab Jamun" }).click();
      await page.getByRole("button", { name:"Reduce Gulab Jamun" }).click();
      await page.getByRole("heading", { name:"Your cart is empty" }).waitFor();
      const admin = await context.request.get(base + "/api/admin/summary");
      assert.equal(admin.status(), 401);
      assert.deepEqual(errors, []);
      console.log(`PASS ${label}: homepage + actual photo, PIN validation and delivery UI fixtures, search/reset, saved dish reload, guest cart quantity/removal, signed-out admin; real PIN API HTTP ${real.status()}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
