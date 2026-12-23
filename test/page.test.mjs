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

const chrome = [
  process.env.CHROME,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((path) => path && existsSync(path));
const skip = !chrome && !process.env.CI && "Chrome was not found";

/** Runs `steps` in the page, with the helpers below, and returns what it returns. */
function inPage(steps) {
  const helpers = `
    const $ = (id) => document.getElementById(id);
    const results = $("results");
    const pick = (name, value) => document.querySelector('input[name="' + name + '"][value="' + value + '"]').click();
    const type = (id, text) => { $(id).value = text; $(id).dispatchEvent(new Event("input", { bubbles: true })); };
    const show = () => document.querySelector("#form button[type=submit]").click();
    const maker = () => { pick("eu", "yes"); pick("kind", "software"); pick("role", "own"); pick("sector", "no"); };
    const details = () => { type("company", "Acme"); type("products", "Acme 1"); type("email", "security@example.com"); type("site", "https://example.com"); };
    const files = () => [...results.querySelectorAll("pre")].filter((pre) => !pre.closest("details")).map((pre) => pre.textContent);
    const drafts = () => [...results.querySelectorAll("details pre")].map((pre) => pre.textContent);
    const marked = () => document.querySelectorAll('[aria-invalid="true"]').length;`;
  const script = `<script>{ let out; try { ${helpers} out = { value: (() => { ${steps} })() }; } catch (error) { out = { error: String(error) }; }
    document.documentElement.setAttribute("data-out", encodeURIComponent(JSON.stringify(out))); }</script>`;
  const folder = mkdtempSync(join(tmpdir(), "resilkit-"));
  try {
    const page = readFileSync(new URL("../dist/resilkit.html", import.meta.url), "utf8");
    const file = join(folder, "page.html");
    writeFileSync(file, page.replace("</body>", () => `${script}</body>`));
    const dom = execFileSync(chrome, ["--headless", "--disable-gpu", "--no-first-run", `--user-data-dir=${join(folder, "profile")}`, "--dump-dom", pathToFileURL(file).href],
      { encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "ignore"] });
    const out = JSON.parse(decodeURIComponent(dom.match(/data-out="([^"]*)"/)[1]));
    assert.equal(out.error, undefined);
    return out.value;
  } finally {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

test("page: a maker gets the list and both files", { skip }, () => {
  const out = inPage(`maker(); details(); show(); return { hidden: results.hidden, duties: results.querySelectorAll(".duties li").length, files: files() };`);
  assert.equal(out.hidden, false);
  assert.ok(out.duties > 0);
  assert.equal(out.files.length, 2);
  assert.match(out.files[0], /Organisation: Acme/);
  assert.match(out.files[1], /^Contact: mailto:security@example\.com/);
});

test("page: a reseller does not get the list of the manufacturer", { skip }, () => {
  assert.equal(inPage(`maker(); pick("role", "reseller"); show(); return results.querySelectorAll(".duties li").length;`), 0);
});

test("page: a changed answer hides the old result, also after a change of language", { skip }, () => {
  const out = inPage(`maker(); details(); show(); type("company", "Other"); const changed = results.hidden; $("lang").click();
    const translated = results.hidden; show(); return { changed, translated, file: files()[0] };`);
  assert.equal(out.changed, true);
  assert.equal(out.translated, true);
  assert.match(out.file, /Organisation: Other/);
});

test("page: the other language keeps the answers and the result", { skip }, () => {
  const out = inPage(`maker(); details(); show(); const before = document.documentElement.lang; $("lang").click();
    return { before, after: document.documentElement.lang, company: $("company").value, eu: document.querySelector('[name="eu"]:checked').value, hidden: results.hidden, files: files().length };`);
  assert.deepEqual([out.before, out.after].sort(), ["en", "tr"]);
  assert.deepEqual([out.company, out.eu, out.hidden, out.files], ["Acme", "yes", false, 2]);
});

test("page: software and devices get their own text about products already on sale", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".placed")].map((p) => p.textContent).join(" ");
    const both = () => { const first = [document.documentElement.lang, read()]; $("lang").click(); const second = [document.documentElement.lang, read()]; return Object.fromEntries([first, second]); };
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

test("page: step 3 is optional, but a half-filled one is marked", { skip }, () => {
  const out = inPage(`maker(); show(); const empty = marked(); type("company", "Acme"); show(); return { empty, half: marked(), files: files().length };`);
  assert.deepEqual(out, { empty: 0, half: 3, files: 0 });
});

test("page: typed HTML stays text", { skip }, () => {
  const out = inPage(`maker(); details(); type("company", "<img src=x onerror=alert(1)>"); show(); return { images: document.images.length, file: files()[0] };`);
  assert.equal(out.images, 0);
  assert.ok(out.file.includes("img src=x"));
});

test("page: the reporting card says when the 24 hours start and what needs no report", { skip }, () => {
  const out = inPage(`const read = () => [document.documentElement.lang, results.textContent];
    maker(); show(); const first = read(); $("lang").click();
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

test("page: the drafts of the reports are there without step 3, open for printing, and keep typed HTML as text", { skip }, () => {
  const out = inPage(`const open = () => results.querySelectorAll("details[open]").length;
    maker(); show(); const empty = drafts(); results.querySelector("details").open = true;
    dispatchEvent(new Event("beforeprint")); const printing = open(); dispatchEvent(new Event("afterprint")); const after = open();
    type("company", "<img src=x>"); show(); const html = drafts()[0]; $("lang").click();
    return { empty, printing, after, html, images: document.images.length, other: drafts().length, reseller: (pick("role", "reseller"), show(), drafts().length) };`);
  assert.equal(out.empty.length, 6);
  assert.match(out.empty[0], /^EARLY WARNING/);
  assert.deepEqual([out.printing, out.after, out.images, out.other, out.reseller], [6, 1, 0, 6, 0]);
  assert.ok(out.html.includes("Manufacturer name *: <img src=x>"));
});

test("page: duties that start later are always open and have no status, whatever the answers are", { skip }, () => {
  const out = inPage(`const read = () => [...results.querySelectorAll(".later")].map((p) => ({ text: p.textContent, open: !p.closest("details"), status: !!p.closest(".duties") }));
    maker(); for (const input of document.querySelectorAll('input[value="yes"]')) if (input.name !== "sector") input.click();
    show(); const first = read(); $("lang").click(); const second = read(); pick("role", "reseller"); show(); return { first, second, reseller: read().length };`);
  for (const items of [out.first, out.second]) {
    assert.equal(items.length, 2);
    assert.ok(items.every((d) => d.open && !d.status));
    assert.match(items[0].text, /13\(21\)$/);
    assert.match(items[1].text, /13\(23\)$/);
  }
  assert.notEqual(out.first[0].text, out.second[0].text);
  assert.equal(out.reseller, 0);
});
