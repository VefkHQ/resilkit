// Puts the page into one file, dist/resilkit.html, which can be sent or opened without a server.
// dist/site is the same page for the web, with its preview picture, and dist/site/tr is that page in Turkish.
// The short answers of facts.js are written into each page as plain HTML, so that they can be read without JavaScript.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import "./core.js";
import "./facts.js";

const { LAW } = globalThis.resilkit;
const facts = globalThis.resilkitFacts;
const SITE = "https://vefkhq.github.io/resilkit/";
const esc = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** Replaces the one place in `page` that `old` matches, and stops the build when index.html no longer has it. */
function put(page, old, text) {
  const found = typeof old === "string" ? page.split(old).length - 1 : (page.match(new RegExp(old, "g")) ?? []).length;
  if (found !== 1) throw new Error(`build: ${old} is ${found} times in index.html, not once`);
  return page.replace(old, () => text);
}

/** The page with its title, its intro and the short answers in `lang`, as text that needs no script. */
function readable(page, lang) {
  const other = lang === "en" ? "tr" : "en";
  const answers = [`<h2>${esc(facts.heading[lang])}</h2>`,
    ...facts.items.map((item) => `<details class="more"><summary>${esc(item.q[lang])}</summary><p>${esc(item.a[lang])}</p></details>`),
    `<p class="note"><a href="${LAW}">${esc(facts.law[lang])}</a> · <a href="${SITE}${other === "tr" ? "tr/" : ""}" lang="${other}" hreflang="${other}">${other === "tr" ? "Türkçe" : "English"}</a></p>`];
  let out = put(page, '<section id="facts"></section>', `<section id="facts">\n${answers.join("\n")}\n</section>`);
  out = put(out, '<h1 id="title"></h1>', `<h1 id="title">${esc(facts.page[lang].title)}</h1>`);
  // links that a search engine reads and the browser does not load; index.html itself names no other server
  out = put(out, '<meta name="version" content="">', `<link rel="canonical" href="${SITE}">
<link rel="alternate" hreflang="en" href="${SITE}">
<link rel="alternate" hreflang="tr" href="${SITE}tr/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta name="version" content="">`);
  return put(out, '<p id="intro"></p>', `<p id="intro">${esc(facts.page[lang].intro)}</p>`);
}

/** The Turkish page: it says so in its head, and app.js starts in Turkish whatever the browser speaks. */
function turkish(page) {
  const t = facts.page.tr;
  let out = put(page, '<html lang="en">', '<html lang="tr" data-start="tr">');
  out = put(out, /<title>[^<]*<\/title>/, `<title>${esc(t.pageTitle)}</title>`);
  out = put(out, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(t.description)}">`);
  out = put(out, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(t.shareTitle)}">`);
  out = put(out, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(t.shareText)}">`);
  out = put(out, `<meta property="og:url" content="${SITE}">`, `<meta property="og:url" content="${SITE}tr/">`);
  // without scripts this page cannot change its language, so it says only in Turkish that the questions need them
  out = put(out, /\n *<p lang="en">[^<]*<\/p>(?=\s*<p lang="tr">)/, "");
  return put(out, `<link rel="canonical" href="${SITE}">`, `<link rel="canonical" href="${SITE}tr/">`);
}

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const css = read("style.css").replace(/url\("(fonts\/[\w-]+\.woff2)"\)/g, (_, name) =>
  `url("data:font/woff2;base64,${readFileSync(new URL(name, import.meta.url), "base64")}")`);
const page = read("index.html");
const inline = (source) => source
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  // set by GitHub Actions; the page shows it, so that a report about a text can be matched
  .replace('<meta name="version" content="">', () => `<meta name="version" content="${/^[0-9a-f]{7}/.exec(process.env.GITHUB_SHA ?? "") ?? ""}">`)
  .replace(/<script src="(core|facts|app)\.js"><\/script>/g, (_, name) => `<script>\n${read(`${name}.js`)}</script>`);
const html = inline(readable(page, "en"));
mkdirSync(new URL("dist/site/tr/", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/site/tr/index.html", import.meta.url), inline(turkish(readable(page, "tr"))));
writeFileSync(new URL("dist/resilkit.html", import.meta.url), html);
writeFileSync(new URL("dist/site/index.html", import.meta.url), html);
copyFileSync(new URL("docs/result-en.png", import.meta.url), new URL("dist/site/preview.png", import.meta.url));
