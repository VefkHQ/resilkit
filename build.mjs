// Puts the page into one file, dist/cra-ready.html, which can be sent or opened without a server.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const html = read("index.html")
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read("style.css")}</style>`)
  .replace(/<script src="(core|app)\.js"><\/script>/g, (_, name) => `<script>\n${read(`${name}.js`)}</script>`);
mkdirSync(new URL("dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/cra-ready.html", import.meta.url), html);
