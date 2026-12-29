// Draws the app icons. Run: node tests/icons.js
const { chromium } = require('playwright');
const path = require('path');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
<rect width="100" height="100" fill="#f6dfc0"/>
<circle cx="42" cy="38" r="11" fill="#cbb6a6"/><ellipse cx="37" cy="24" rx="4" ry="11" fill="#cbb6a6"/><ellipse cx="49" cy="25" rx="4" ry="11" fill="#cbb6a6" transform="rotate(25 49 25)"/>
<circle cx="38" cy="37" r="1.8" fill="#3b2f2a"/><circle cx="46" cy="37" r="1.8" fill="#3b2f2a"/>
<rect x="55" y="30" width="12" height="22" rx="2" fill="#e0604f" transform="rotate(12 61 40)"/>
<rect x="24" y="46" width="52" height="34" rx="3" fill="#d9a86c" stroke="#a8744f" stroke-width="2"/>
<path d="M24 46l-9-7 24-3 5 10zM76 46l9-7-24-3-5 10z" fill="#e8bd85" stroke="#a8744f" stroke-width="2"/>
<rect x="46" y="46" width="8" height="34" fill="#efd9b4"/></svg>`;
(async () => {
  const browser = await chromium.launch();
  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0;height:100vh">${svg}</body>`);
    await page.screenshot({ path: path.join(__dirname, '..', 'icons', `icon-${size}.png`) });
    await page.close();
  }
  await browser.close();
})();
