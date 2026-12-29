// Runs the built page in a real browser (headless Chrome), without any package.
// Without Chrome the tests are skipped, except in CI. Set CHROME to use another path.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import "../build.mjs";
import "../core.js";

const DUTIES = globalThis.resilkit.DUTIES.length;

const chrome = [
  process.env.CHROME,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((path) => path && existsSync(path));
const skip = !chrome && !process.env.CI && "Chrome was not found";

/**
 * Runs `steps` in the page, with the helpers below, and returns what it returns. `change` can edit the page before.
 * With `paper` the page is printed on that paper after the steps, and the number of pages is returned.
 */
function inPage(steps, change = (page) => page, { browser = "en-US", hash = "", paper = "" } = {}) {
  const helpers = `
    const $ = (id) => document.getElementById(id);
    const results = $("results");
    const pick = (name, value) => document.querySelector('input[name="' + name + '"][value="' + value + '"]').click();
    const type = (id, text) => { $(id).value = text; $(id).dispatchEvent(new Event("input", { bubbles: true })); };
    const step = (n) => $("step" + n).click();
    const show = () => step(3);
    const otherLang = () => document.querySelector('#lang [aria-pressed="false"]').click();
    const maker = () => { pick("eu", "yes"); pick("kind", "software"); pick("role", "own"); pick("sector", "no"); };
    const details = () => { type("company", "Acme"); type("products", "Acme 1"); type("email", "security@example.com"); type("site", "https://example.com"); };
    const files = () => [...$("files").querySelectorAll("pre")].filter((pre) => !pre.closest(".draft, .userinfo, .outline")).map((pre) => pre.textContent);
    const drafts = () => [...results.querySelectorAll(".draft pre")].map((pre) => pre.textContent);
    const marked = () => document.querySelectorAll('[aria-invalid="true"]').length;`;
  const script = `<script>{ let out; try { ${helpers} out = { value: (() => { ${steps} })() }; } catch (error) { out = { error: String(error) }; }
    document.documentElement.setAttribute("data-out", encodeURIComponent(JSON.stringify(out))); }</script>`;
  const folder = mkdtempSync(join(tmpdir(), "resilkit-"));
  try {
    const page = change(readFileSync(new URL("../dist/resilkit.html", import.meta.url), "utf8"));
    const file = join(folder, "page.html");
    writeFileSync(file, page.replace("</body>", () => `${paper && `<style>@page { size: ${paper}; }</style>`}${script}</body>`));
    const start = ["--headless", "--disable-gpu", "--no-first-run", `--accept-lang=${browser}`, `--user-data-dir=${join(folder, "profile")}`];
    if (paper) {
      execFileSync(chrome, [...start, "--no-pdf-header-footer", `--print-to-pdf=${join(folder, "page.pdf")}`, pathToFileURL(file).href + hash], { timeout: 30_000, stdio: "ignore" });
      return readFileSync(join(folder, "page.pdf"), "latin1").match(/\/Type\s*\/Page\b/g).length;
    }
    // the page starts in the language of the browser, so the tests fix it
    const dom = execFileSync(chrome, [...start, "--dump-dom", pathToFileURL(file).href + hash],
      { encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "ignore"] });
    const out = JSON.parse(decodeURIComponent(dom.match(/data-out="([^"]*)"/)[1]));
    assert.equal(out.error, undefined);
    return out.value;
  } finally {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

test("page: a maker gets the list and both files", { skip }, () => {
  const out = inPage(`maker(); show(); const hidden = results.hidden; const duties = results.querySelectorAll(".duties li").length; details(); step(4); return { hidden, duties, files: files() };`);
  assert.equal(out.hidden, false);
  assert.ok(out.duties > 0);
  assert.equal(out.files.length, 2);
  assert.match(out.files[0], /Organisation: Acme/);
  assert.match(out.files[1], /^Contact: mailto:security@example\.com/);
});

test("page: only an open source project is asked about long-term support, and a steward gets its own list in both languages", { skip }, () => {
  const out = inPage(`const hidden = () => $("stewardQ").hidden; const text = (selector) => results.querySelector(selector)?.textContent ?? "";
    const read = () => ({ items: results.querySelectorAll(".stewards li").length, linked: results.querySelectorAll(".stewards li small a").length, maker: results.querySelectorAll(".duties li, .assessment, .draft, .plan").length,
      title: text("h3.section"), print: [...results.querySelectorAll(".nav-row button")].length, when: results.querySelector(".stewards")?.previousElementSibling.textContent ?? "", note: results.querySelector(".stewards")?.nextElementSibling.textContent ?? "" });
    const empty = hidden(); maker(); const software = hidden(); pick("kind", "oss"); const asked = [hidden(), $("stewardQ").querySelectorAll("input").length]; show(); const open = read();
    step(1); pick("steward", "no"); show(); const no = read(); step(1); pick("steward", "yes"); const step2 = $("step2").disabled; show(); const en = read(); otherLang(); const tr = read(); otherLang();
    step(1); pick("role", "reseller"); const reseller = hidden(); show(); const sold = read(); step(1); pick("role", "own"); pick("kind", "software"); const back = hidden(); show();
    return { empty, software, asked, open, no, step2, en, tr, reseller, sold, back, after: read() };`);
  assert.deepEqual([out.empty, out.software, out.asked, out.reseller, out.back], [true, true, [false, 3], true, true]);
  for (const none of [out.open, out.no, out.sold]) assert.deepEqual([none.items, none.maker], [0, 0]);
  // the list can be printed, next to the button back
  assert.deepEqual([out.no.print, out.en.print], [1, 2]);
  assert.equal(out.step2, true);
  assert.deepEqual([out.en.items, out.en.linked, out.en.maker, out.en.title], [7, 7, 0, "Your duties as a steward"]);
  assert.match(out.en.when, /^They apply from 11 December 2027, the reports too \(Art\. 71\(2\)\)/);
  assert.match(out.en.note, /^With only non-technical support, such as money, you do not have to report/);
  assert.deepEqual([out.tr.items, out.tr.linked, out.tr.maker, out.tr.title], [7, 7, 0, "Açık kaynak yazılım sorumlusu olarak yükümlülükleriniz"]);
  assert.match(out.tr.when, /^Bildirimler dahil 11 Aralık 2027'den itibaren \(Madde 71\(2\)\)/);
  // back to a product that is sold: the hidden answer changes nothing
  assert.deepEqual([out.after.items, out.after.maker > 0], [0, true]);
});

test("page: a reseller does not get the list of the manufacturer", { skip }, () => {
  assert.equal(inPage(`maker(); pick("role", "reseller"); show(); return results.querySelectorAll(".duties li").length;`), 0);
});

test("page: a text in another language than the page names its language, and \"Copied\" is announced", { skip }, () => {
  const out = inPage(`const read = () => { const pres = [...document.querySelectorAll("#results pre, #files pre, #supportOut pre")]; const turkish = (p) => /[ğışİĞŞ]/.test(p.textContent);
      return { page: document.documentElement.lang, wrong: pres.filter((p) => (p.lang || document.documentElement.lang) !== (turkish(p) ? "tr" : "en")).map((p) => p.lang + ": " + p.textContent.slice(0, 40)),
        tr: pres.filter((p) => p.lang === "tr").length, en: pres.filter((p) => p.lang === "en").length, all: pres.length, live: [...document.querySelectorAll("#files .actions button.plain")].every((b) => b.ariaLive === "polite") }; };
    maker(); details(); type("supportFrom", "2027-12-15"); type("supportYears", "7"); show(); step(4); const en = read(); otherLang(); show(); step(4); return { en, tr: read() };`);
  // each draft exists once in English and once in Turkish, apart from the files, the reports and the declarations, which are English only
  assert.deepEqual([out.en.page, out.en.wrong, out.en.live], ["en", [], true]);
  assert.deepEqual([out.tr.page, out.tr.wrong, out.tr.live], ["tr", [], true]);
  assert.ok(out.en.tr >= 3 && out.tr.en >= 5, JSON.stringify([out.en.tr, out.tr.en]));
});

test("page: the files follow every change of the fields", { skip }, () => {
  const out = inPage(`maker(); details(); step(4); type("company", "Other"); const changed = files()[0];
    type("email", "nope"); return { changed, gone: files().length };`);
  assert.match(out.changed, /Organisation: Other/);
  assert.equal(out.gone, 0);
});

test("page: the other language keeps the step, the answers and the files", { skip }, () => {
  const out = inPage(`maker(); details(); step(4); const before = document.documentElement.lang; otherLang();
    return { before, after: document.documentElement.lang, company: $("company").value, eu: document.querySelector('[name="eu"]:checked').value, hidden: $("files").hidden, files: files().length };`);
  assert.deepEqual([out.before, out.after].sort(), ["en", "tr"]);
  assert.deepEqual([out.company, out.eu, out.hidden, out.files], ["Acme", "yes", false, 2]);
});

test("page: a product outside the list skips the second step", { skip }, () => {
  const out = inPage(`pick("kind", "saas"); const early = !!$("interim").querySelector(".verdict"); const disabled = $("step2").disabled;
    $("next").click(); return { early, disabled, result: results.hidden };`);
  assert.deepEqual(out, { early: true, disabled: true, result: false });
});

test("page: finished duties are grouped, unanswered ones are told apart", { skip }, () => {
  const out = inPage(`maker(); pick("report", "yes"); pick("design", "unsure"); show();
    return { done: results.querySelectorAll(".more .duties li.yes").length, unsure: results.querySelectorAll("li.unsure").length, open: results.querySelectorAll("li.open").length };`);
  assert.deepEqual(out, { done: 1, unsure: 1, open: DUTIES - 2 });
});

test("page: software and devices get their own text about products already on sale", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".placed")].map((p) => p.textContent).join(" ");
    const both = () => { const first = [document.documentElement.lang, read()]; otherLang(); const second = [document.documentElement.lang, read()]; return Object.fromEntries([first, second]); };
    maker(); show(); const software = both(); pick("kind", "device"); show(); const device = both();
    $("form").reset(); show(); return { software, device, open: both() };`);
  const says = { en: [/operating system/, /each unit counts/], tr: [/işletim sistemi/, /her bir ürün ayrı/] };
  // Art. 69(2): only a substantial modification from this date on; Art. 3(30): also a change of purpose
  assert.match(out.software.en, /changes what the product is for/);
  assert.match(out.software.en, /substantial modification from 11 December 2027 on/);
  assert.match(out.device.en, /substantially modified on or after that date/);
  assert.match(out.software.tr, /kullanım amacını değiştiriyorsa/);
  assert.match(out.software.tr, /11 Aralık 2027'den itibaren yapılan önemli bir değişiklikten/);
  assert.match(out.device.tr, /bu tarihten itibaren önemli ölçüde değiştirilmedikçe/);
  for (const [lang, [software, device]] of Object.entries(says)) {
    assert.match(out.software[lang], software);
    assert.doesNotMatch(out.software[lang], device);
    assert.match(out.device[lang], device);
    assert.doesNotMatch(out.device[lang], software);
    assert.match(out.open[lang], software);
    assert.match(out.open[lang], device);
  }
});

test("page: a field is only marked after the button, and the first one gets the focus", { skip }, () => {
  const out = inPage(`maker(); step(4); type("company", "Acme"); const before = marked();
    document.querySelector("#panel4 button[type=submit]").click(); return { before, after: marked(), focus: document.activeElement.id, files: files().length };`);
  assert.deepEqual(out, { before: 0, after: 3, focus: "products", files: 0 });
});

test("page: typed HTML stays text", { skip }, () => {
  const out = inPage(`maker(); details(); type("company", "<img src=x onerror=alert(1)>"); step(4); return { images: document.images.length, file: files()[0] };`);
  assert.equal(out.images, 0);
  assert.ok(out.file.includes("img src=x"));
});

test("page: the reporting card says when the 24 hours start and what needs no report", { skip }, () => {
  const out = inPage(`const read = () => [document.documentElement.lang, results.textContent];
    maker(); show(); const first = read(); otherLang();
    return { text: Object.fromEntries([first, read()]), source: !!results.querySelector('a[href="https://eur-lex.europa.eu/eli/C/2026/6013/oj"]') };`);
  const says = {
    en: [/first check makes you reasonably certain/, /Start this check immediately/, /No report is needed for a flaw that nobody has exploited/, /has not been exploited in your product/, /knew about before 11 September 2026/, /learn later that attackers use it, you must report it/, /even if no flaw was exploited/, /voluntarily to a national CSIRT or to ENISA \(Art\. 15\), but ENISA's platform did not take such reports yet/, /from 11 December 2027 you must fix them/, /tell whoever makes or maintains it/, /confirm that they already know, or if nobody maintains it/, /not binding/],
    tr: [/makul ölçüde emin olduğunuz anda/, /Bu kontrole hemen başlayın/, /kimsenin kullanmadığı bir açık için bildirim gerekmez/, /ürününüzde kötüye kullanılamıyorsa ya da kullanılmadıysa/, /11 Eylül 2026'dan önce zaten bildiğiniz/, /kullanıldığını sonradan öğreniyorsanız bildirim gerekir/, /hiçbir açık kullanılmamış olsa da/, /gönüllü olarak bildirebilirsiniz \(Madde 15\), ancak ENISA'nın platformu .* henüz almıyordu/, /11 Aralık 2027'den itibaren piyasaya arz edilen ürünlerde bunları/, /üreten ya da bakımını yapan kişiye/, /zaten bildiklerini doğrulayabiliyorsanız ya da bileşenin bakımını artık kimse yapmıyorsa/, /bağlayıcı olmayan/],
  };
  for (const [lang, texts] of Object.entries(says)) for (const text of texts) assert.match(out.text[lang], text);
  assert.equal(out.source, true);
  // someone with a running clock needs the deadlines before the long explanations
  for (const [lang, [aware, deadline, noReport]] of Object.entries({ en: ["reasonably certain", "within 24 hours", "No report is needed"], tr: ["makul ölçüde emin", "en geç 24 saat içinde", "açık için bildirim gerekmez"] })) {
    const at = [aware, deadline, noReport].map((text) => out.text[lang].indexOf(text));
    assert.ok(at[0] >= 0 && at[0] < at[1] && at[1] < at[2], `${lang}: ${at}`);
  }
});

test("page: the header marks the language in use", { skip }, () => {
  const out = inPage(`const read = () => [document.documentElement.lang, document.querySelector('#lang [aria-pressed="true"]').value];
    const first = read(); otherLang(); return [first, read()];`);
  for (const [page, marked] of out) assert.equal(marked, page);
  assert.notEqual(out[0][0], out[1][0]);
});

test("page: the built file carries its font", () => {
  const page = readFileSync(new URL("../dist/resilkit.html", import.meta.url), "utf8");
  assert.equal(page.match(/url\("data:font\/woff2;base64,/g).length, 2);
  assert.doesNotMatch(page, /url\("fonts\//);
});

test("page: the second step comes back with its answers when the product is covered again", { skip }, () => {
  const out = inPage(`maker(); pick("report", "yes"); pick("role", "reseller"); const reseller = $("step2").disabled; pick("role", "own");
    return { live: $("interim").ariaLive, reseller, maker: $("step2").disabled, answer: document.querySelector('[name="report"]:checked')?.value };`);
  assert.deepEqual(out, { live: "polite", reseller: true, maker: false, answer: "yes" });
});

test("page: the drafts of the reports are there without step 3, open for printing, and keep typed HTML as text", { skip }, () => {
  const out = inPage(`const open = () => results.querySelectorAll("details[open]").length; const all = () => results.querySelectorAll("details").length;
    maker(); show(); const empty = drafts(); results.querySelector(".draft").open = true;
    dispatchEvent(new Event("beforeprint")); const printing = open() === all(); dispatchEvent(new Event("afterprint")); const after = open();
    type("company", "<img src=x>"); show(); const html = drafts()[0]; otherLang();
    return { empty, printing, after, html, images: document.images.length, other: drafts().length, reseller: (pick("role", "reseller"), show(), drafts().length) };`);
  assert.equal(out.empty.length, 6);
  assert.match(out.empty[0], /^EARLY WARNING/);
  assert.deepEqual([out.printing, out.after, out.images, out.other, out.reseller], [true, 1, 0, 6, 0]);
  assert.ok(out.html.includes("Manufacturer name *: <img src=x>"));
});

test("page: small companies find where to get help, closed, in both languages, and only with the list", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".help")].map((d) => ({ open: d.open, text: d.textContent, links: [...d.querySelectorAll("li a")].map((a) => a.href), items: [...d.querySelectorAll("li")].map((li) => li.textContent) }));
    maker(); show(); const en = read(); otherLang(); const tr = read(); pick("role", "reseller"); show(); return { en, tr, reseller: read().length };`);
  for (const [card] of [out.en, out.tr]) {
    assert.equal(card.open, false);
    assert.equal(card.links.length, 8);
    for (const item of card.items) assert.doesNotMatch(item, /undefined/);
  }
  assert.deepEqual(out.en[0].links, out.tr[0].links);
  // where appropriate, different in each country, no promise outside the EU, and how long the money is there
  assert.match(out.en[0].text, /where appropriate.*\(Art\. 33\(1\)\).*different in each country.*outside the EU, ask first.*can apply for: it pays half of the costs of a project.*Only for companies established in the EU or the EEA whose beneficial owner is a citizen of one of these countries.*by 29 January 2027/s);
  assert.match(out.tr[0].text, /uygun olduğunda.*\(Madde 33\(1\)\).*her ülkede farklı.*AB dışındaysa.*önce sorun.*başvurabileceği bir hibe: .*projenin masrafının yarısını.*Yalnızca AB ya da AEA'da kurulu ve gerçek faydalanıcısı \(nihai sahibi\) bu ülkelerden birinin vatandaşı olan şirketler.*29 Ocak 2027/s);
  assert.equal(out.reseller, 0);
});

test("page: duties that start later are always open and have no status, whatever the answers are", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".later")].map((p) => ({ text: p.textContent, open: !p.closest("details"), status: !!p.closest(".duties") }));
    maker(); for (const input of document.querySelectorAll('input[value="yes"]')) if (input.name !== "sector") input.click();
    show(); const first = read(); otherLang(); const second = read(); pick("role", "reseller"); show(); return { first, second, reseller: read().length };`);
  for (const items of [out.first, out.second]) {
    assert.deepEqual(items.map((d) => d.text.match(/13\(\d+\)$/)?.[0]), ["13(14)", "13(21)", "13(22)", "13(23)"]);
    assert.ok(items.every((d) => d.open && !d.status));
  }
  assert.notEqual(out.first[0].text, out.second[0].text);
  assert.equal(out.reseller, 0);
});

test("page: the link names the language, otherwise the browser does", { skip }, () => {
  const open = (browser, hash) => inPage(`return [document.documentElement.lang, location.hash];`, undefined, { browser, hash });
  assert.deepEqual(open("tr-TR", ""), ["tr", ""]);
  assert.deepEqual(open("en-US", "#tr"), ["tr", "#tr"]);
  assert.deepEqual(open("tr-TR", "#en"), ["en", "#en"]);
  assert.deepEqual(open("en-US", "#trx"), ["en", "#trx"]);
});

test("page: a change of language changes the link, also after Back, and no answer gets into it", { skip }, () => {
  const out = inPage(`const now = () => [document.documentElement.lang, location.hash, document.querySelector('[aria-current="step"]').id];
    const old = location.pathname, back = (to) => dispatchEvent(new PopStateEvent("popstate", { state: to && { step: to } }));
    maker(); details(); show(); const before = now(); otherLang(); const changed = now();
    history.replaceState({ step: 1 }, "", old); back(1); const older = now();
    show(); history.replaceState(null, "", "#en"); back(null); const edited = now();
    history.replaceState(null, "", "#other"); back(null); const unknown = now();
    return { before, changed, older, edited, unknown, search: location.search, company: $("company").value, state: history.state };`);
  assert.deepEqual(out.before, ["en", "", "step3"]);
  assert.deepEqual(out.changed, ["tr", "#tr", "step3"]);
  assert.deepEqual(out.older, ["tr", "#tr", "step1"]);
  assert.deepEqual(out.edited, ["en", "#en", "step3"]);
  assert.deepEqual(out.unknown, ["en", "#other", "step3"]);
  assert.deepEqual([out.search, out.company, out.state], ["", "Acme", { step: 3 }]);
});

test("page: the title says what the page does, in the language of the reader", { skip }, () => {
  const out = inPage(`const read = () => [document.documentElement.lang, document.title]; const first = read(); otherLang(); return Object.fromEntries([first, read()]);`);
  assert.deepEqual(out, { en: "EU Cyber Resilience Act check | resilkit", tr: "AB Siber Dayanıklılık Yasası kontrolü | resilkit" });
});

test("page: the build for the web is the same page, with its preview picture", () => {
  const read = (name) => readFileSync(new URL(`../dist/${name}`, import.meta.url), "utf8");
  assert.equal(read("site/index.html"), read("resilkit.html"));
  assert.match(read("site/index.html"), /<meta property="og:image" content="https:\/\/vefkhq\.github\.io\/resilkit\/preview\.png">/);
  assert.ok(existsSync(new URL("../dist/site/preview.png", import.meta.url)));
});

test("page: the footer names the version when there is one, and the privacy text names the host", { skip }, () => {
  const steps = `const read = () => ({ footer: $("footer").textContent, privacy: $("privacy").textContent }); const first = read(); otherLang(); return [first, read()];`;
  const [en, tr] = inPage(steps, (page) => page.replace(/<meta name="version" content="[^"]*">/, '<meta name="version" content="0123abc">'));
  assert.match(en.footer, / · Version 0123abc$/);
  assert.match(tr.footer, / · Sürüm 0123abc$/);
  assert.match(en.privacy, /not sent or stored[^]*GitHub, which logs the IP address/);
  assert.match(tr.privacy, /Gönderilmez, saklanmaz[^]*GitHub[^]*IP adresini kaydeder/);
  for (const { footer } of inPage(steps, (page) => page.replace(/<meta name="version" content="[^"]*">/, '<meta name="version" content="">'))) assert.doesNotMatch(footer, /Version|Sürüm/);
});

test("page: without JavaScript the page says so in both languages", () => {
  const page = readFileSync(new URL("../dist/resilkit.html", import.meta.url), "utf8");
  assert.match(page, /<html lang="en">/);
  assert.match(page, /<noscript>\s*<p lang="en">[^<]+<\/p>\s*<p lang="tr">[^<]+<\/p>\s*<\/noscript>/);
});

test("page: a developer for a customer gets the answer after step 1, without the list", { skip }, () => {
  const out = inPage(`maker(); pick("role", "customer"); const disabled = $("step2").disabled; $("next").click();
    return { disabled, shown: !results.hidden, duties: results.querySelectorAll(".duties li").length };`);
  assert.deepEqual(out, { disabled: true, shown: true, duties: 0 });
});

test("page: the reporting card explains an early \"overdue\" and a platform that is down", { skip }, () => {
  const out = inPage(`const read = () => [document.documentElement.lang, results.querySelector(".platform").textContent];
    maker(); show(); const first = read(); otherLang(); return Object.fromEntries([first, read()]);`);
  assert.match(out.en, /counts from the moment you became aware \(Art\. 14\(2\)\(b\) and 14\(4\)\(b\)\).*17 November 2026.*wait until it is back.*CSIRT directly.*still have to send/);
  assert.match(out.tr, /öğrendiğiniz andan başlar.*17 Kasım 2026.*açılmasını bekleyip.*CSIRT'inize doğrudan.*platformdan göndermeniz/);
});

test("page: the result offers the message to users in both languages, with or without step 3", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".notice pre")].map((p) => p.textContent);
    maker(); show(); const empty = read(); details(); show(); return { empty, filled: read(), drafts: drafts().length };`);
  assert.equal(out.drafts, 6);
  assert.match(out.empty[0], /\[your company\]/);
  assert.match(out.filled[1], /^Konu: Acme 1 için.*security@example\.com.*Acme/s);
});

test("page: the advisory comes after the message to users and says which is needed when, only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => ({ text: results.textContent, open: [...results.querySelectorAll(".advisory")].map((d) => d.open), names: [...results.querySelectorAll(".notice, .advisory")].map((d) => d.className) });
    maker(); show(); const en = read(); otherLang(); const tr = read(); pick("role", "reseller"); show(); return { en, tr, reseller: read().open.length };`);
  for (const page of [out.en, out.tr]) {
    assert.deepEqual(page.open, [false, false]);
    assert.deepEqual(page.names, ["more notice", "more notice", "more advisory", "more advisory"]);
  }
  assert.match(out.en.text, /attackers use or a severe incident, even if there is no fix yet\. This one is for every flaw you fix.*11 December 2027[^]*only in duly justified cases.*only until users have had the possibility/);
  assert.match(out.tr.text, /henüz düzeltme olmasa bile gönderilir\. Bu duyuru ise kapattığınız her açık içindir.*11 Aralık 2027[^]*yalnızca haklı gerekçesi olan durumlarda.*en fazla kullanıcılar güncellemeyi kurma imkânı bulana kadar/);
  assert.equal(out.reseller, 0);
});

test("page: the plan is closed, follows the language, and is printed alone", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".plan")].map((d) => ({ open: d.open, text: d.querySelector("pre").textContent }));
    let printed = 0; window.print = () => { printed += document.body.classList.contains("only-plan"); };
    maker(); show(); const first = read(); [...results.querySelectorAll("button")].find((b) => /plan/i.test(b.textContent)).click();
    dispatchEvent(new Event("beforeprint")); const open = read()[0].open; dispatchEvent(new Event("afterprint")); const after = document.body.className;
    otherLang(); const second = read(); pick("role", "reseller"); show(); return { first, second, printed, open, after, reseller: read().length };`);
  assert.deepEqual([out.first.length, out.first[0].open, out.printed, out.open, out.after, out.reseller], [1, false, 1, true, "", 0]);
  assert.match(out.first[0].text, /^PLAN FOR SECURITY REPORTS/);
  assert.match(out.second[0].text, /^GÜVENLİK BİLDİRİMİ VE OLAY PLANI/);
});

test("page: a password manager and an ordinary app get different answers about who may assess", { skip }, () => {
  const out = inPage(`const card = () => results.querySelector(".assessment h3").textContent;
    maker(); pick("area", "identity"); const open = [...document.querySelectorAll('[id^="product-"]')].filter((s) => !s.hidden).map((s) => s.id);
    pick("product-identity", "passwords"); show(); const manager = card(); pick("area", "none"); show(); const app = card();
    otherLang(); return { open, manager, app, other: card() };`);
  assert.deepEqual(out.open, ["product-identity"]);
  assert.equal(new Set([out.manager, out.app, out.other]).size, 3);
});

test("page: the class question is only there for a product with the list", { skip }, () => {
  const out = inPage(`const hidden = () => $("class").hidden; const empty = hidden(); maker(); const shown = hidden(); pick("role", "reseller"); const reseller = hidden(); show();
    return { empty, shown, reseller, cards: results.querySelectorAll(".assessment").length };`);
  assert.deepEqual(out, { empty: true, shown: false, reseller: true, cards: 0 });
});

test("page: the area closes after a click, stays open for the keyboard, and Change opens it", { skip }, () => {
  const out = inPage(`maker(); const open = () => [...$("area").querySelectorAll("label")].filter((l) => l.offsetParent).length;
    pick("area", "network"); const keyboard = open();
    document.querySelector('[name="area"][value="identity"]').closest("label").dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    const mouse = open(); otherLang(); const other = open(); $("area").querySelector(".change").click();
    return { keyboard, mouse, other, changed: open(), focus: document.activeElement.value };`);
  assert.deepEqual(out, { keyboard: 7, mouse: 1, other: 1, changed: 7, focus: "identity" });
});

test("page: the risk assessment is a closed card of the last step, in both languages, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => ({ lang: document.documentElement.lang, hidden: $("risk").hidden, open: $("risk").open, title: $("risk").querySelector("summary").textContent,
      parts: $("risk").querySelectorAll(":scope > h3").length, sets: $("risk").querySelectorAll("fieldset").length, areas: $("risk").querySelectorAll("textarea").length,
      count: $("riskCount").textContent, role: $("riskCount").getAttribute("role"), drafts: [...$("riskOut").querySelectorAll("summary")].map((s) => s.textContent),
      first: [...$("riskOut").querySelectorAll("pre")].map((pre) => pre.textContent.split("\\n")[0]), keep: $("riskOut").querySelector(".note").textContent,
      unlabelled: [...$("risk").querySelectorAll("input, textarea")].filter((f) => f.type === "radio" ? !f.closest("fieldset").querySelector("legend") : f.labels.length !== 1).length,
      undescribed: [...$("risk").querySelectorAll("[aria-describedby]")].filter((f) => !$(f.getAttribute("aria-describedby"))).length });
    pick("eu", "yes"); pick("kind", "software"); pick("role", "reseller"); pick("sector", "no"); step(4); const reseller = $("risk").hidden;
    maker(); step(4); const en = read(); otherLang(); return { reseller, en, tr: read() };`);
  assert.equal(out.reseller, true);
  assert.deepEqual([out.en.lang, out.en.hidden, out.en.open, out.en.title], ["en", false, false, "Risk assessment (optional)"]);
  // five parts; 13 requirements, each with its note; six longer answers and the eight points about flaws
  assert.deepEqual([out.en.parts, out.en.sets, out.en.areas, out.en.unlabelled, out.en.undescribed], [5, 13, 27, 0, 0]);
  assert.deepEqual([out.en.count, out.en.role], ["Still open: 28 points. Each is marked OPEN in the draft.", "status"]);
  assert.deepEqual(out.en.drafts, ["Draft in English", "Draft in Turkish"]);
  assert.match(out.en.first[0], /^\*\*DRAFT\. Writing it does not show that the product complies with the Cyber Resilience Act\. Still open: 28 points, each marked OPEN\. A guide, not legal advice\./);
  assert.match(out.en.first[1], /^\*\*TASLAK\./);
  assert.match(out.en.keep, /update it as appropriate during the support period \(Art\. 13\(3\) and \(4\)\)\. The draft is a start: writing it does not show that the product complies\./);
  assert.deepEqual([out.tr.lang, out.tr.title, out.tr.count, out.tr.drafts], ["tr", "Risk değerlendirmesi (isteğe bağlı)", "Cevaplanmamış nokta: 28. Her biri taslakta CEVAPSIZ diye işaretli.", ["İngilizce taslak", "Türkçe taslak"]]);
  assert.deepEqual([out.tr.parts, out.tr.sets, out.tr.areas, out.tr.unlabelled], [5, 13, 27, 0]);
  assert.match(out.tr.keep, /Madde 13\(3\) ve \(4\)/);
});

test("page: the risk assessment asks how or why only after an answer, and the answers go into both drafts", { skip }, () => {
  const out = inPage(`maker(); details(); step(4); $("risk").open = true;
    const note = (id) => { const f = $("req-" + id + "-note").closest(".field"); return [f.hidden, f.querySelector("label").textContent, f.querySelector(".hint").hidden]; };
    const before = note("a"); const start = $("riskCount").textContent;
    type("riskProduct", "Acme 1, version 2"); type("riskPurpose", "Shops take payments with it"); type("riskYears", "6"); type("risks", "Someone guesses the password\\n\\n<b>An update is replaced</b>");
    pick("req-a", "yes"); const how = note("a"); pick("req-b", "no"); const why = note("b"); const unexplained = $("riskCount").textContent; type("req-b-note", "It has no settings");
    type("handle-3", "A test before each release");
    const texts = [...$("riskOut").querySelectorAll("pre")].map((pre) => pre.textContent);
    otherLang(); const kept = [$("risk").open, $("risks").value.split("\\n").length, $("riskYears").value, document.querySelector('[name="req-b"]:checked').value, note("b")[1], $("riskCount").textContent];
    return { before, start, how, why, unexplained, texts, kept, html: $("risk").querySelectorAll("b").length, marked: marked() };`);
  assert.deepEqual(out.before, [true, "How is it met, and which risks does it answer?", false]);
  assert.deepEqual(out.how, [false, "How is it met, and which risks does it answer?", false]);
  assert.deepEqual(out.why, [false, "Why does it not apply?", true]);
  // the contact address of the files answers point 6 of the handling, so 27 are open at the start
  assert.equal(out.start, "Still open: 27 points. Each is marked OPEN in the draft.");
  // purpose, years and risks are answered; (a) lacks its "how" and (b) its "why", so both still count
  assert.equal(out.unexplained, "Still open: 24 points. Each is marked OPEN in the draft.");
  const [en, tr] = out.texts;
  for (const part of ["Product, with the version or model: Acme 1, version 2", "Manufacturer: Acme", "Intended purpose: Shops take payments with it", "Expected time in use: 6 years", "- R1: Someone guesses the password\n- R2: ",
    "Applies to this product: no\n- Why not: It has no settings", "say how", "How we do it: A test before each release", "<security@example.com>", "Still open: 22 points"]) assert.ok(en.includes(part), part);
  for (const part of ["Acme 1, version 2", "6 yıl", "It has no settings", "A test before each release", "CEVAPSIZ"]) assert.ok(tr.includes(part), part);
  assert.ok(!en.includes("<b>") && !tr.includes("<b>"));
  assert.deepEqual([out.html, out.marked], [0, 0]);
  assert.deepEqual(out.kept, [true, 3, "6", "no", "Neden geçerli değil?", "Cevaplanmamış nokta: 22. Her biri taslakta CEVAPSIZ diye işaretli."]);
});

test("page: Enter in a one-line field of the risk assessment does not check the other fields, and a full assessment has no open point", { skip }, () => {
  const out = inPage(`maker(); step(4); $("risk").open = true;
    const enter = (id) => !$(id).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    const stopped = [enter("riskProduct"), enter("riskYears"), enter("risks"), enter("req-a-note")];
    for (const id of ["riskPurpose", "riskUse", "riskWhere", "riskAssets", "risks", "riskOther"]) type(id, "x");
    type("riskYears", "5"); for (const set of $("risk").querySelectorAll("fieldset")) { set.querySelector('[value="yes"]').click(); type(set.querySelector("textarea").id, "x"); }
    for (let n = 1; n <= 8; n++) type("handle-" + n, "x");
    return { stopped, count: $("riskCount").textContent, first: $("riskOut").querySelector("pre").textContent.split("\\n")[0], marked: marked() };`);
  assert.deepEqual(out.stopped, [true, true, false, false]);
  assert.equal(out.count, "No point is open any more. Read every answer again.");
  assert.match(out.first, /No point is marked OPEN any more; read every answer again\./);
  assert.equal(out.marked, 0);
});

test("page: the outline of the technical file comes last, closed, in both languages, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => ({ outlines: [...$("files").querySelectorAll(".outline")].map((d) => ({ open: d.open, title: d.querySelector("summary").textContent, first: d.querySelector("pre").textContent.split("\\n")[0],
      text: d.querySelector("pre").textContent, lang: d.querySelector("pre").lang })), text: $("files").textContent, last: [...$("files").querySelectorAll(".userinfo, .outline")].map((e) => e.className.split(" ").pop()).join(),
      heading: [...$("files").querySelectorAll("h3")].pop().textContent, files: files().length });
    maker(); details(); type("supportProduct", "Acme 1 <i>x</i>"); step(4); const en = read(); otherLang(); const tr = read(); pick("role", "reseller"); step(4); return { en, tr, reseller: read().outlines.length, html: document.querySelectorAll("i").length };`);
  assert.deepEqual(out.en.outlines.map((o) => [o.open, o.title]), [[false, "Outline in English"], [false, "Outline in Turkish"]]);
  assert.deepEqual(out.en.outlines.map((o) => o.lang), ["en", "tr"]);
  assert.match(out.en.outlines[0].first, /^\*\*OUTLINE, NOT A TECHNICAL FILE\./);
  assert.match(out.en.outlines[1].first, /^\*\*İSKELET, TEKNİK DOSYA DEĞİL\./);
  assert.ok(out.en.outlines[0].text.includes("Manufacturer: Acme\n") && out.en.outlines[0].text.includes("<security@example.com>") && out.en.outlines[0].text.includes("Acme 1"));
  assert.deepEqual([out.en.last, out.en.heading, out.en.files, out.html], ["userinfo,userinfo,outline,outline", "Later: the technical file", 2, 0]);
  assert.match(out.en.text, /From 11 December 2027 the technical documentation must be ready before a product is placed on the market \(Art\. 13\(12\), Art\. 31\)\./);
  assert.match(out.en.text, /simplified form for micro and small enterprises \(Art\. 33\(5\)\)\. On 27 December 2026 it was not published\./);
  assert.deepEqual([out.tr.outlines.map((o) => o.title), out.tr.heading], [["İngilizce iskelet", "Türkçe iskelet"], "Daha sonra: teknik dosya"]);
  assert.match(out.tr.text, /Madde 13\(12\), Madde 31/);
  assert.match(out.tr.text, /Madde 33\(5\)\)\. 27 Aralık 2026'da henüz yayımlanmamıştı\./);
  assert.equal(out.reseller, 0);
});

test("page: the drafts of the declaration are closed below the files, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => [...$("files").querySelectorAll(".draft")].map((d) => ({ open: d.open, text: d.querySelector("pre").textContent }));
    const notes = {}, note = () => { notes[document.documentElement.lang] = $("files").textContent; };
    maker(); details(); step(4); const first = read(); note(); otherLang(); const second = read(); note(); pick("role", "reseller"); step(4); return { first, second, notes, reseller: read().length, files: files().length };`);
  assert.equal(out.first.length, 2);
  for (const d of out.first) {
    assert.equal(d.open, false);
    assert.match(d.text, /^DRAFT, NOT A DECLARATION/);
  }
  assert.deepEqual(out.second, out.first);
  // when it is needed, how long to keep it, languages, one for all laws
  for (const art of ["13(12)", "13(13)", "13(20)", "28(2)", "28(3)"]) {
    assert.ok(out.notes.en.includes(`Art. ${art}`), art);
    assert.ok(out.notes.tr.includes(`Madde ${art}`), art);
  }
  assert.deepEqual([out.reseller, out.files], [0, 2]);
});

test("page: the CE mark comes after the declaration, first with the place that fits the product, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => { const places = [...$("files").querySelectorAll(".ce")]; return { places: places.map((p) => p.textContent), text: $("files").textContent, last: places.length > 0 && !!([...$("files").querySelectorAll(".draft")].at(-1).compareDocumentPosition(places[0]) & Node.DOCUMENT_POSITION_FOLLOWING) }; };
    const all = {}, note = (kind) => { all[document.documentElement.lang + kind] = read(); };
    maker(); details(); step(4); note("Software"); otherLang(); note("Software"); pick("kind", "device"); step(4); note("Device"); otherLang(); note("Device");
    pick("role", "reseller"); step(4); return { ...all, reseller: read().places.length };`);
  assert.match(out.enSoftware.places[0], /^Software needs it too\..*declaration of conformity or on the website.*Art\. 30\(1\)/);
  assert.match(out.trSoftware.places[0], /^Yazılım için de gerekir\..*uygunluk beyanına ya da ürünün web sitesine.*Madde 30\(1\)/);
  assert.match(out.enDevice.places[0], /^On a device, .*packaging and on the EU declaration.*normally at least 5 mm high \(Regulation \(EC\) No 765\/2008, Annex II\)\. Where the nature of the product calls for it, it may be lower, as long as it stays visible/);
  assert.match(out.trDevice.places[0], /^Cihazda işaret .*ambalaja ve AB uygunluk beyanına.*normalde en az 5 mm'dir \(765\/2008 sayılı Tüzük, Ek II\)\. Ürünün yapısı gerektiriyorsa, görünür ve okunaklı kalmak şartıyla daha küçük/);
  for (const [lang, word] of [["en", "Art."], ["tr", "Madde"]]) {
    const { places, text, last } = out[`${lang}Software`];
    assert.equal(places.length, 2);
    assert.ok(last, "after the drafts of the declaration");
    // when, the number of the notified body, one mark for all laws
    for (const art of ["13(12), 30(3)", "30(2)", "30(4)", "30(5)"]) assert.ok(text.includes(`${word} ${art}`), art);
  }
  assert.match(out.enSoftware.text, /only after the assessment has shown .*declaration is drawn up, and before you place .*from 11 December 2027/);
  assert.match(out.trSoftware.text, /ancak değerlendirme .*beyan hazırlandıktan sonra, ürünü AB pazarına arz etmeden önce .*11 Aralık 2027/);
  assert.equal(out.reseller, 0);
});

test("page: the information for users is closed below the CE mark, in both languages, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => ({ drafts: [...$("files").querySelectorAll(".userinfo")].map((d) => ({ open: d.open, text: d.querySelector("pre").textContent })), text: $("files").textContent,
      last: [...$("files").querySelectorAll(".ce, .userinfo")].map((e) => e.className).join() });
    maker(); details(); step(4); const en = read(); otherLang(); const tr = read(); pick("role", "reseller"); step(4); return { en, tr, reseller: read().drafts.length };`);
  assert.deepEqual(out.en.drafts, out.tr.drafts);
  assert.deepEqual(out.en.drafts.map((d) => d.open), [false, false]);
  assert.match(out.en.drafts[0].text, /^\*\*DRAFT, NOT READY FOR USERS/);
  assert.match(out.en.drafts[1].text, /^\*\*TASLAK, HENÜZ KULLANICILARA VERİLMEZ/);
  assert.equal(out.en.last, "ce,ce,more userinfo,more userinfo");
  assert.match(out.en.text, /From 11 December 2027 a product must come with[^]*language that your users and the authorities understand easily \(Art\. 13\(18\)\)[^]*one contact point [^]*\(Art\. 13\(17\)\)[^]*at least 10 years/);
  assert.match(out.tr.text, /11 Aralık 2027'den itibaren ürünle birlikte[^]*yetkililerin kolayca anlayacağı bir dilde verin \(Madde 13\(18\)\)[^]*tek bir iletişim noktası [^]*\(Madde 13\(17\)\)[^]*en az 10 yıl/);
  assert.equal(out.reseller, 0);
});

test("page: the plan fits on one page of A4 and Letter paper, also with long names, in both languages", { skip }, () => {
  const long = `maker(); step(4); type("company", "Acme Industrial Automation and Embedded Systems Trading Limited Company");
    type("products", "Acme Gateway 3000 Pro (all firmware versions), Acme Sensor Hub Mini, Acme Cloud Connector for Windows and Linux, Acme Mobile Companion for Android and iOS, Acme Field Service Toolkit, Acme Remote Diagnostics Agent");
    type("email", "product-security-response-team@acme-industrial-automation.example.com");
    type("formUrl", "https://www.acme-industrial-automation.example.com/en/company/product-security/report-a-vulnerability-or-incident/form");
    show(); document.body.classList.add("only-plan");`;
  for (const browser of ["en-US", "tr-TR"]) for (const paper of ["A4", "letter"]) assert.equal(inPage(long, undefined, { browser, paper }), 1, `${browser} ${paper}`);
});

test("page: a day before 11 December 2027 gets the note about earlier products, in both languages", { skip }, () => {
  const out = inPage(`const text = () => $("supportOut").textContent; maker(); step(4); type("supportFrom", "2020-01-15"); type("supportYears", "5"); const en = text();
    otherLang(); const tr = text(); otherLang(); type("supportFrom", "2027-12-11"); return { en, tr, later: text(), end: $("supportEnd").textContent };`);
  assert.match(out.en, /This day is before 11 December 2027: .*does not need this period, unless it is substantially modified from that day on \(Art\. 69\(2\)\)/);
  assert.match(out.tr, /Bu gün 11 Aralık 2027'den önce: .*bu süre gerekmez; ürün o günden itibaren önemli ölçüde değiştirilirse gerekir \(Madde 69\(2\)\)/);
  assert.doesNotMatch(out.later, /before 11 December 2027/);
  assert.equal(out.end, "End of support: 31 December 2032");
});

test("page: the support period works without the other fields, in both languages, and only for a manufacturer", { skip }, () => {
  const out = inPage(`const read = () => ({ hidden: $("support").hidden, open: $("support").open, end: $("supportEnd").textContent, text: $("supportOut").textContent, files: files().length,
      texts: [...$("supportOut").querySelectorAll("details")].map((d) => ({ open: d.open, text: d.querySelector("pre").textContent })), years: $("supportYears").value });
    maker(); step(4); const empty = read(); $("support").open = true;
    type("supportFrom", "2027-12-15"); type("supportYears", "5"); type("supportProduct", "<b>Acme</b>"); const five = read(); let saved = ""; HTMLAnchorElement.prototype.click = function () { saved = this.download; };
    [...$("supportOut").querySelectorAll("button")].at(-1).click();
    $("supportOut").querySelector("details").open = true; type("supportYears", "3"); const three = read(); type("supportYears", "8"); const eight = read();
    const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }); $("supportYears").dispatchEvent(enter);
    otherLang(); const tr = read(); type("supportYears", "x"); const wrong = read(); pick("role", "reseller"); step(4);
    return { saved, empty, five, three, eight, tr, wrong, reseller: read().hidden, html: $("supportOut").querySelectorAll("b").length, enter: enter.defaultPrevented, marked: marked() };`);
  assert.deepEqual([out.empty.hidden, out.empty.open, out.empty.texts.length], [false, false, 0]);
  assert.match(out.empty.end, /^Fill in the day and the years/);
  assert.equal(out.five.end, "End of support: 31 December 2032");
  assert.equal(out.five.files, 0);
  assert.equal(out.five.texts.length, 4);
  // the condition of Art. 13(10), the notice at the end, and the calendar without the other fields
  assert.match(out.five.text, /by digital means\. When support ends, .*technically feasible[^]*substantially modified version of your software .*free of charge.*other duties .*stay/);
  assert.match(out.tr.text, /dijital yolla.*Destek bittiğinde, teknik olarak mümkünse[^]*önemli ölçüde değiştirilmiş bir sürümünü .*ücretsiz.*diğer yükümlülükler/);
  assert.equal(out.saved, "resilkit.ics");
  assert.match(out.five.text, /Five years is the minimum, not the standard answer/);
  assert.match(out.three.text, /Less than five years is allowed only if .*This page cannot decide that/);
  assert.doesNotMatch(out.eight.text, /Five years is the minimum|Less than five years is allowed/);
  assert.equal(out.eight.end, "End of support: 31 December 2035");
  // an opened text stays open while the answers change
  assert.deepEqual(out.three.texts.map((d) => d.open), [true, false, false, false]);
  assert.ok(out.five.texts[2].text.startsWith("<b>Acme</b>: security updates until 31 December 2032."));
  assert.deepEqual([out.tr.end, out.tr.open, out.tr.years], ["Destek bitişi: 31 Aralık 2035", true, "8"]);
  for (const art of ["13(19)", "13(10)", "128-135"]) for (const { text } of [out.five, out.tr]) assert.ok(text.includes(art), art);
  assert.deepEqual([out.wrong.texts.length, out.reseller, out.html, out.enter, out.marked], [0, true, 0, true, 0]);
});

test("page: the dates can be downloaded as a calendar file, and the component list names its tools", { skip }, () => {
  const out = inPage(`const saved = []; HTMLAnchorElement.prototype.click = function () { saved.push(this.download); };
    maker(); show(); [...results.querySelectorAll(".actions button")].find((b) => /calendar|takvim/i.test(b.textContent)).click();
    return { saved, tools: [...results.querySelectorAll(".duties li li a")].map((a) => a.textContent) };`);
  assert.deepEqual(out.saved, ["resilkit.ics"]);
  assert.deepEqual(out.tools, ["Syft", "cdxgen"]);
});

// a file picker cannot be clicked here, so the tests hand the page a file whose text is there at once
const KEEP = `let saved = ""; const B = Blob; window.Blob = function (parts, options) { saved = parts[0]; return new B(parts, options); };
    let name = ""; HTMLAnchorElement.prototype.click = function () { name = this.download; };
    const keep = (text) => [...$("keep").querySelectorAll("button")].find((b) => b.textContent === text).click();
    const give = (text, size) => { const input = $("keepFile"); Object.defineProperty(input, "files", { configurable: true, value: [{ size: size ?? text.length, text: () => ({ then: (ok) => { ok(text); } }) }] });
      input.dispatchEvent(new Event("change")); return $("keepNote").textContent; };
    const state = () => { step(4); const made = files(); show(); return { result: results.textContent, files: made, company: $("company").value, days: $("ackDays").value, turkish: document.querySelector('[name="turkish"]').checked, years: $("supportYears").value }; };`;

test("page: answers saved to a file and opened in another browser give the same result and the same files", { skip }, () => {
  const first = inPage(`${KEEP} maker(); pick("area", "network"); pick("product-network", "vpn"); pick("report", "yes"); pick("sbom", "no"); pick("updates", "unsure"); details();
    type("ackDays", "3"); type("formUrl", ""); document.querySelector('[name="turkish"]').click(); type("supportFrom", "2027-12-15"); type("supportYears", "7");
    const before = state(); keep("Save my answers"); return { before, saved, name, stored: [localStorage.length, sessionStorage.length, document.cookie] };`);
  assert.equal(first.name, "resilkit-answers.json");
  assert.deepEqual(first.stored, [0, 0, ""]);
  const file = JSON.parse(first.saved);
  assert.deepEqual([file.resilkit, /^\d{4}-\d\d-\d\d$/.test(file.saved)], [1, true]);
  assert.deepEqual([file.answers.kind, file.answers.area, file.answers["product-network"], file.answers.sbom, file.answers.company, file.answers.ackDays, file.answers.turkish, file.answers.supportYears],
    ["software", "network", "vpn", "no", "Acme", "3", true, "7"]);
  // another browser, in Turkish, with other answers already on the page
  const second = inPage(`${KEEP} pick("eu", "no"); type("company", "Other"); type("fixDays", "1"); const note = give(${JSON.stringify(first.saved)}); otherLang(); return { note, after: state() };`, undefined, { browser: "tr-TR" });
  assert.match(second.note, /^\d{4}-\d\d-\d\d tarihinde kaydedilen cevaplar açıldı\.$/);
  assert.deepEqual(second.after, first.before);
});

test("page: risk answers survive saving and opening, and each draft names its language", { skip }, () => {
  const riskText = "Unexpected restart\nAyarlar sıfırlanıyor";
  const reason = "The product has no network interfaces.";
  const first = inPage(`${KEEP} maker(); step(4); type("risks", ${JSON.stringify(riskText)}); pick("req-j", "no");
    type("req-j-note", ${JSON.stringify(reason)}); keep("Save my answers"); return { saved, count: $("riskCount").textContent };`);
  const second = inPage(`${KEEP} give(${JSON.stringify(first.saved)}); step(4);
    return { risks: $("risks").value, choice: document.querySelector('[name="req-j"]:checked')?.value,
      reason: $("req-j-note").value, count: $("riskCount").textContent,
      drafts: [...$("riskOut").querySelectorAll("pre")].map((pre) => ({ lang: pre.lang, text: pre.textContent })) };`);
  assert.deepEqual([second.risks, second.choice, second.reason, second.count], [riskText, "no", reason, first.count]);
  assert.deepEqual(second.drafts.map(({ lang }) => lang), ["en", "tr"]);
  for (const { text } of second.drafts) {
    assert.ok(text.includes("Ayarlar sıfırlanıyor"));
    assert.ok(text.includes(reason));
  }
});

test("page: a file that cannot be used changes nothing and says why, in both languages", { skip }, () => {
  const out = inPage(`${KEEP} maker(); details(); const before = JSON.stringify(state());
    const notes = [give("not json"), give('{"name":"package"}'), give('{"resilkit":2,"answers":{}}'), give('{"resilkit":1,"answers":{}}', 2_000_000)]; const same = JSON.stringify(state()) === before;
    otherLang(); const tr = [give("{"), give("[]"), give('{"resilkit":9,"answers":{}}')];
    otherLang(); const some = give(JSON.stringify({ resilkit: 1, saved: "2026-12-26", answers: { eu: "yes", kind: "<b>", role: "own", company: "<b>Beta</b>", ackDays: "9", evil: "x", onclick: "alert(1)" } }));
    return { notes, same, tr, some, role: document.querySelector('[name="role"]:checked').value, kind: document.querySelector('[name="kind"]:checked')?.value ?? "", company: $("company").value, email: $("email").value,
      days: [$("ackDays").value, $("triageDays").value], html: document.querySelectorAll("b").length, marked: marked(), status: $("keepNote").getAttribute("role"), picker: [$("keepFile").hidden, $("keepFile").accept, $("keepFile").closest("form")] };`);
  assert.deepEqual(out.notes, ["This file cannot be read. Your answers on the page are unchanged.", "This is not a file of saved answers from this page. Your answers on the page are unchanged.",
    "This file comes from a newer version of the page. Reload the page and try again. Your answers on the page are unchanged.", "This is not a file of saved answers from this page. Your answers on the page are unchanged."]);
  assert.equal(out.same, true);
  assert.deepEqual(out.tr, ["Bu dosya okunamıyor. Sayfadaki cevaplarınız değişmedi.", "Bu, bu sayfadan kaydedilmiş bir cevap dosyası değil. Sayfadaki cevaplarınız değişmedi.",
    "Bu dosya sayfanın daha yeni bir sürümünden geliyor. Sayfayı yenileyip yeniden deneyin. Sayfadaki cevaplarınız değişmedi."]);
  // unknown fields and values are left out and counted; typed text stays text; a field that the file lacks gets its start value
  assert.equal(out.some, "The saved answers of 2026-12-26 are open. 3 entries of the file did not fit this version of the page and were left out.");
  assert.deepEqual([out.role, out.kind, out.company, out.email, out.days, out.html, out.marked], ["own", "", "<b>Beta</b>", "", ["9", "14"], 0, 0]);
  assert.deepEqual([out.status, out.picker], ["status", [true, ".json,application/json", null]]);
});

test("page: the line about privacy says how the answers can be kept, in both languages", { skip }, () => {
  const out = inPage(`const read = () => ({ privacy: $("privacy").textContent, keep: $("keep").textContent }); const en = read(); otherLang(); return { en, tr: read() };`);
  assert.match(out.en.privacy, /They are not sent or stored, and they are gone when you close the page/);
  assert.match(out.en.keep, /save your answers to a file on your own device and open it here again\. The file is read in your browser and is not sent anywhere\.Save my answersOpen saved answers/);
  assert.match(out.tr.keep, /kendi cihazınızda bir dosyaya kaydedin ve o dosyayı burada yeniden açın\. Dosya tarayıcınızda okunur, hiçbir yere gönderilmez\.Cevaplarımı kaydetKayıtlı cevapları aç/);
});
