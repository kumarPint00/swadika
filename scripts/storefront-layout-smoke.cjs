/* Browser-level layout check. Requires Playwright via NODE_PATH, plus Chromium. */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const paths = ["/","/menu","/about","/blog","/recipe","/contact","/cart","/orders","/login","/signup","/subscriptions","/catering","/rewards"];
(async () => {
  const base = process.env.BASE_URL || "http://127.0.0.1:4378";
  const browser = await chromium.launch(process.env.CHROME_EXECUTABLE ? {executablePath:process.env.CHROME_EXECUTABLE} : {});
  const failures=[];
  try {
    for (const width of [320,390,768,1440]) {
      const context = await browser.newContext({viewport:{width,height:860},reducedMotion:"reduce",serviceWorkers:"block"});
      const page=await context.newPage();
      page.on("pageerror", (error) => failures.push([width,page.url(),"runtime",error.message]));
      for (const path of paths) {
        const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});
        assert.equal(response.status(),200);
        await page.evaluate(async () => {
          const images=Array.from(document.images).filter(i=>i.getClientRects().length && i.getBoundingClientRect().width>0);
          images.forEach(i=>i.loading="eager");
          await Promise.race([Promise.allSettled(images.map(i=>i.decode())),new Promise(resolve=>setTimeout(resolve,4000))]);
        });
        const audit=await page.evaluate(() => ({
          viewport:document.documentElement.clientWidth,
          scrollWidth:document.documentElement.scrollWidth,
          broken:Array.from(document.images).filter(i=>i.getClientRects().length && i.complete&&!i.naturalWidth).map(i=>new URL(i.currentSrc || i.src).pathname),
          protrusions:Array.from(document.querySelectorAll("main *,header *")).filter(e=>!(e.closest('[aria-label="Categories"]')) && e.getBoundingClientRect().right>innerWidth+5 && e.getBoundingClientRect().width>0).slice(0,4).map(e=>[e.tagName,e.className?.toString().slice(0,90)]),
        }));
        if (audit.scrollWidth>audit.viewport+1||audit.broken.length) failures.push([width,path,"layout",audit]);
        if (process.env.SHOTS && [390,1440].includes(width) && ["/","/menu"].includes(path)) {
          await page.screenshot({path:`${process.env.SHOTS}/swadika-${path==="/"?"home":"menu"}-${width}.png`});
        }
      }
      await context.close();
    }
    if (failures.length) console.error(JSON.stringify(failures,null,2));
    assert.equal(failures.length,0);
    console.log(`PASS ${paths.length*4} page/viewport checks (13 routes × 320, 390, 768 and 1440 px); no horizontal overflow, visible broken images or unhandled browser errors.`);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error);process.exitCode=1; });
