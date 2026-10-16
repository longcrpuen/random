import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

async function main() {
  const htmlPath = resolve(process.cwd(), 'sandbox/ufo.html');
  const htmlContent = readFileSync(htmlPath, 'utf8');

  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(htmlContent);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  console.log(`Server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1400, height: 1080 });
  const page = await browser.newPage({ width: 1400, height: 1080 });

  await page.goto(`http://127.0.0.1:${port}`, { settleMs: 1500 });

  const buf = await page.screenshot();
  const outDir = resolve(process.cwd(), 'docs/handoff');
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const outFile = resolve(outDir, 'ufo-assembly-lab.png');
  writeFileSync(outFile, buf);
  console.log(`Saved screenshot to ${outFile} (${buf.length} bytes)`);

  await browser.close();
  server.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
