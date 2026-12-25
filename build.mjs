// Puts the page into one file, dist/resilkit.html, which can be sent or opened without a server.
// dist/site is the same page for the web, with its preview picture.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const css = read("style.css").replace(/url\("(fonts\/[\w-]+\.woff2)"\)/g, (_, name) =>
  `url("data:font/woff2;base64,${readFileSync(new URL(name, import.meta.url), "base64")}")`);
const html = read("index.html")
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  // set by GitHub Actions; the page shows it, so that a report about a text can be matched
  .replace('<meta name="version" content="">', () => `<meta name="version" content="${/^[0-9a-f]{7}/.exec(process.env.GITHUB_SHA ?? "") ?? ""}">`)
  .replace(/<script src="(core|app)\.js"><\/script>/g, (_, name) => `<script>\n${read(`${name}.js`)}</script>`);
mkdirSync(new URL("dist/site/", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/resilkit.html", import.meta.url), html);
writeFileSync(new URL("dist/site/index.html", import.meta.url), html);
copyFileSync(new URL("docs/result-en.png", import.meta.url), new URL("dist/site/preview.png", import.meta.url));
