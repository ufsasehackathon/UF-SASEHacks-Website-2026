import { chromium, webkit, firefox } from "playwright";
const S = process.argv[2];
for (const [n, t] of [["chromium", chromium], ["webkit", webkit], ["firefox", firefox]]) {
  try {
    const b = await t.launch();
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => { const e = [...document.querySelectorAll(".screen-flicker")].find(e => e.offsetParent); const cs = getComputedStyle(e); return { style: e.getAttribute("style").slice(0, 300), mask: cs.maskImage || cs.webkitMaskImage, wmask: cs.webkitMaskImage }; });
    console.log(n, JSON.stringify(info));
    await p.screenshot({ path: `${S}/br-${n}.png`, clip: { x: 0, y: 380, width: 900, height: 400 } });
    await b.close();
  } catch (e) { console.log(n, "ERR", e.message.split("\n")[0]); }
}
