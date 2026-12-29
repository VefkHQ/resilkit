import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import "../core.js";

const { assessment, AREAS, scope, checklist, problems, securityTxt, calendar, policy, reports, userNotices, advisories, plan, declarations, support, supportTexts, userInformation, saveAnswers, openAnswers, riskAssessment, riskOpen, technicalFile, requirements, REQUIREMENTS, HANDLING, DUTIES, LATER, DEADLINES, SOURCES, GLOSSARY } = globalThis.resilkit;
const NOW = new Date("2026-12-23T10:00:00Z");
const maker = { eu: "yes", kind: "software", role: "own", sector: "no" };
const details = { company: "Acme", products: "Acme 3.x", email: "security@example.com", site: "https://example.com/tr/", policyUrl: "", ackDays: "5", triageDays: "14", updateDays: "30", fixDays: "90" };

test("scope: a maker who sells in the EU is in, the other cases are not called in", () => {
  assert.equal(scope(maker).result, "in");
  assert.equal(scope({ ...maker, kind: "device" }).result, "in");
  assert.equal(scope({ ...maker, eu: "no" }).result, "out");
  for (const change of [{ eu: "unsure" }, { kind: "saas" }, { kind: "oss" }, { role: "reseller" }, { sector: "yes" }]) {
    assert.equal(scope({ ...maker, ...change }).result, "unclear", JSON.stringify(change));
  }
  assert.equal(scope({}).result, "unclear");
});

test("the manufacturer list is not shown to a reseller, a non-commercial project, a browser-only service or a seller outside the EU", () => {
  for (const change of [{ role: "reseller" }, { kind: "oss" }, { kind: "saas" }, { eu: "no" }, { sector: "yes", role: "reseller" }, { sector: "yes", kind: "oss" }]) assert.equal(scope({ ...maker, ...change }).duties, false);
  for (const change of [{}, { sector: "yes" }, { eu: "unsure" }]) assert.equal(scope({ ...maker, ...change }).duties, true);
});

test("an open-source software steward gets the short list of Art. 24, a hobby project does not, and nobody gets the list of the manufacturer", () => {
  const oss = (steward, more = {}) => scope({ ...maker, kind: "oss", steward, ...more });
  for (const steward of ["yes", "unsure"]) {
    assert.deepEqual(oss(steward).stewards.map((item) => item.ref), ["Art. 24(1)", "Art. 24(1)", "Art. 24(2)", "Art. 24(3), 14(1)", "Art. 24(3), 14(3)", "Art. 24(3), 14(8)", "Art. 52(3)"]);
    assert.match(oss(steward).reason.en, /not a private person.*Art\. 3\(14\).*11 December 2027 and is not fined \(Art\. 64\(10\)\)/);
    assert.match(oss(steward).reason.tr, /gerçek kişi olamaz.*Madde 3\(14\).*11 Aralık 2027.*para cezası kesilmez \(Madde 64\(10\)\)/);
  }
  assert.match(oss("no").reason.en, /unless you are a not-for-profit organisation/);
  assert.match(oss("no").reason.tr, /kâr amacı gütmeyen/);
  for (const steward of ["no", undefined, "other"]) assert.deepEqual(oss(steward).stewards, [], String(steward));
  assert.match(oss("no").reason.en, /A private person, or someone who only contributes code to a project of others, is not a steward\.$/);
  assert.match(oss(undefined).reason.en, /answer the question about long-term support in the first step\.$/);
  assert.match(oss(undefined).reason.tr, /ilk adımdaki uzun süreli destek sorusunu cevaplayın\.$/);
  for (const steward of ["yes", "no", "unsure", undefined]) assert.deepEqual([oss(steward).duties, oss(steward).result], [false, "unclear"]);
  // the limits of Art. 24(3) stand at the start of the lines about reports
  const [vulnerability, incident, users] = oss("yes").stewards.slice(3, 6).map((item) => item.text);
  assert.match(vulnerability.en, /^As far as you are involved in the development:/);
  assert.match(vulnerability.tr, /^Geliştirmede yer aldığınız ölçüde:/);
  assert.match(incident.en, /^As far as a severe incident .* affects systems that you provide for its development/);
  assert.match(incident.tr, /geliştirme için sağladığınız sistemleri .* etkilediği ölçüde:/);
  assert.match(users.en, /^In the case of such an incident/);
  assert.match(users.tr, /^Böyle bir olayda/);
  // the answer changes nothing for anyone else
  for (const change of [{ kind: "software" }, { role: "reseller" }, { role: "customer" }, { eu: "no" }]) assert.equal(oss("yes", change).stewards, undefined, JSON.stringify(change));
});

test("scope: the reason fits the answers", () => {
  assert.match(scope({ ...maker, eu: "unsure" }).reason.en, /find out whether your product is offered in the EU/);
  assert.match(scope({ ...maker, sector: undefined }).reason.en, /Answer all questions/);
  assert.match(scope({ ...maker, kind: "saas", role: "reseller" }).reason.en, /only in the browser/);
});

test("the dates and deadlines of the law are the ones on the page", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  for (const text of ["11 September 2026", "11 December 2027", "11 Eylül 2026", "11 Aralık 2027"]) assert.ok(app.includes(text), text);
  assert.deepEqual(DEADLINES.map((d) => d.time.en.match(/24 hours|72 hours|14 days|one month|aware/)[0]), ["24 hours", "72 hours", "14 days", "one month", "aware"]);
  assert.deepEqual(DEADLINES.map((d) => d.time.tr.match(/24 saat|72 saat(?= içinde)|14 gün|bir ay|öğren/)[0]), ["24 saat", "72 saat", "14 gün", "bir ay", "öğren"]);
});

test("the sources are official texts", () => {
  for (const { url } of SOURCES) assert.match(url, /^https:\/\/eur-lex\.europa\.eu\/eli\//);
});

test("checklist: an unanswered question is never shown as done", () => {
  assert.ok(checklist({}).every((d) => d.status === "open"));
  const list = checklist({ report: "yes", policy: "no", sbom: "x" });
  assert.deepEqual(["report", "policy", "sbom"].map((id) => list.find((d) => d.id === id).status), ["yes", "no", "open"]);
  assert.equal(checklist({ report: "unsure" })[0].status, "unsure");
});

test("only reporting is due now, and security.txt is not called a legal duty", () => {
  assert.deepEqual(DUTIES.filter((d) => d.when === "now").map((d) => d.id), ["report"]);
  assert.deepEqual(DUTIES.filter((d) => d.when === "good").map((d) => d.id), ["securitytxt"]);
});

test("the list names third-party components and the information for users", () => {
  const find = (id) => DUTIES.find((d) => d.id === id);
  assert.deepEqual([find("components").when, find("components").ref], ["2027", "Art. 13(5)-(6)"]);
  assert.deepEqual([find("userinfo").when, find("userinfo").ref], ["2027", "Art. 13(15)-(16), 13(18), Annex II"]);
});

test("sharing a fix for a component is not called optional", () => {
  const { how } = DUTIES.find((d) => d.id === "components");
  assert.match(how.en, /If you wrote a fix for it, share that/);
  assert.match(how.tr, /düzeltme yazdıysanız onu da/);
  assert.doesNotMatch(how.en + how.tr, /where appropriate|uygunsa/);
});

test("the maintainer of a component need not be told what they already know", () => {
  // Guidance C/2026/6013, points 223 and 225
  const { how } = DUTIES.find((d) => d.id === "components");
  assert.match(how.en, /if you can confirm that they already know, or if nobody maintains the component any more/);
  assert.match(how.tr, /zaten bildiğini doğrulayabiliyorsanız ya da bileşenin bakımını artık kimse yapmıyorsa/);
});

test("updates and user information stay available for the longer of the two periods", () => {
  for (const id of ["updates", "userinfo"]) {
    const { how } = DUTIES.find((d) => d.id === id);
    assert.match(how.en, /at least 10 years, or for the (rest of the )?support period if that is longer/);
    assert.match(how.tr, /en az 10 yıl, (kalan )?destek süresi daha uzunsa/);
  }
});

test("the duties that start later name what to do when the product changes or does not comply, an authority asks, or the company closes", () => {
  assert.deepEqual(LATER.map((d) => d.ref), ["Art. 13(14)", "Art. 13(21)", "Art. 13(22)", "Art. 13(23)"]);
  const [change, comply, asked, close] = LATER.map((d) => d.text);
  assert.match(change.en, /design or features .*series of production, or how you develop or produce it, check .*assessment and technical file.*harmonised standard, European cybersecurity certification scheme or common specification .*fixed routine for this from the start/);
  assert.match(change.tr, /Seri üretimin parçası .*tasarımını ya da özelliklerini .*geliştirme ya da üretme .*değerlendirmenizin ve teknik dosyanızın .*uyumlaştırılmış standart, Avrupa siber güvenlik sertifika programı ya da ortak şartname .*baştan düzenli bir yönteme/);
  assert.match(asked.en, /authority asks for it and gives its reasons, .*product and your processes meet Annex I, .*language the authority understands easily\. If it asks, .*risks/);
  assert.match(asked.tr, /gerekçesini bildirerek isterse, ürünün ve süreçlerinizin Annex I'e .*kolayca anlayacağı bir dilde verin\. Makam isterse .*risklerine/);
  assert.match(comply.en, /know, or have reason to believe, .* act immediately\. Correct it or, where appropriate, .*\(withdrawal\) .*\(recall\)/);
  assert.match(comply.tr, /nedeniniz varsa hemen harekete geçin\. Sorunu giderin ya da duruma göre .*\(piyasadan çekme\) .*\(geri çağırma\)/);
  assert.match(close.en, /closes .*authorities before it closes and, as far as possible, your users/);
  assert.match(close.tr, /kapanmadan önce piyasa gözetimi makamlarına ve mümkün olduğunca kullanıcılarınıza/);
});

test("every text exists in both languages", () => {
  const texts = [...SOURCES.map((s) => s.name), ...DUTIES.flatMap((d) => [d.question, d.title, d.how]), ...LATER.map((d) => d.text), ...DEADLINES.flatMap((d) => [d.mark, d.time, d.what])];
  for (const t of texts) assert.ok(t.en && t.tr && t.en !== t.tr);
});

test("security.txt has the required fields and expires in less than a year", () => {
  const text = securityTxt({ ...details, policyUrl: "https://example.com/security", turkish: true }, NOW);
  assert.equal(text, "Contact: mailto:security@example.com\nExpires: 2027-11-23T00:00:00Z\nPolicy: https://example.com/security\nPreferred-Languages: en, tr\nCanonical: https://example.com/.well-known/security.txt\n");
  for (const day of ["2026-03-31", "2028-02-29", "2026-01-31"]) {
    const start = new Date(day);
    const end = new Date(securityTxt(details, start).match(/Expires: (.*)/)[1]);
    assert.ok(end > start && end - start < 365 * 864e5, day);
  }
  assert.match(securityTxt({ ...details, email: "sec+cra@example.com" }, NOW), /mailto:sec%2Bcra@example\.com/);
});

test("the policy holds the promises that were typed and names its source", () => {
  const text = policy(details, NOW);
  for (const part of ["Organisation: Acme", "Effective date: 2026-12-23", "security@example.com", "within 5 days", "within 14 days", "every 30 days", "within 90 days", "ENISA", "CC BY 4.0"]) {
    assert.ok(text.includes(part), part);
  }
  assert.doesNotMatch(text, /undefined|null|NaN|\[x/);
});

test("a target of one day is written in the singular", () => {
  const ones = { ackDays: "1", triageDays: "1", updateDays: "1", fixDays: "1" };
  const text = policy({ ...details, ...ones }, NOW);
  assert.equal(text.match(/within 1 day \|/g).length, 3);
  assert.match(text, /at least every day until/);
  assert.doesNotMatch(text, /1 days/);
  const twos = policy({ ...details, ackDays: "2", triageDays: "2", updateDays: "2", fixDays: "2" }, NOW);
  assert.equal(twos.match(/within 2 days \|/g).length, 3);
  assert.match(twos, /at least every 2 days until/);
});

test("the email address in the policy is right as plain text", () => {
  for (const email of ["sec_team@example.com", "a*b@example.com", "a`b@example.com"]) {
    assert.ok(policy({ ...details, email }, NOW).includes(`Send an email to <${email}>, in English.`), email);
  }
});

test("a company name that looks like a list item stays text at the start of a line", () => {
  for (const [company, start] of [["3. Nesil", "3\\. Nesil"], ["3) Nesil", "3\\) Nesil"], ["+ Acme", "\\+ Acme"], ["- Acme", "\\- Acme"], ["Acme 3.0", "Acme 3.0"], ["3.Nesil", "3.Nesil"], ["3.", "3\\."], ["-", "\\-"]]) {
    const text = policy({ ...details, company }, NOW);
    assert.ok(text.includes(`\n${start} takes the security`), company);
    assert.ok(text.includes(`\n${start} will not take legal action`), company);
    assert.ok(text.includes(`\n- Organisation: ${company}\n- Effective date: `), company);
  }
});

test("typed text cannot add lines, links or HTML to the files", () => {
  const evil = { ...details, company: "A\n# B <img src=x> [c](https://x.example)" };
  const text = policy(evil, NOW);
  assert.doesNotMatch(text, /^# B/m);
  assert.doesNotMatch(text, /(?<!\\)<img|(?<!\\)\[c/);
  assert.doesNotMatch(policy({ ...details, company: "~~~ Acme" }, NOW), /^~~~/m); // would open a code block
  assert.deepEqual(problems({ ...details, email: "a@b.co\nContact: x" }), ["email"]);
});

test("an address with an empty domain part or an invisible character is refused", () => {
  for (const email of ["a@b.co.", "a@b..co", "a@.b.co", "a@b", "a@b.co\u200b", "\u200ba@b.co"]) assert.deepEqual(problems({ ...details, email }), ["email"], JSON.stringify(email));
  for (const email of ["a@b.co", "a.b+c@mail.example.com.tr", "güvenlik@örnek.com"]) assert.deepEqual(problems({ ...details, email }), [], email);
});

test("the policy carries the local date", () => {
  assert.match(policy(details, new Date(2026, 11, 24, 0, 30)), /Effective date: 2026-12-24/);
  assert.match(policy(details, new Date(2026, 11, 24, 23, 30)), /Effective date: 2026-12-24/);
});

test("wrong fields are named", () => {
  assert.deepEqual(problems(details), []);
  assert.deepEqual(problems({}), ["company", "products", "email", "site", "ackDays", "triageDays", "updateDays", "fixDays"]);
  assert.deepEqual(problems({ ...details, site: "http://example.com", policyUrl: "javascript:alert(1)", ackDays: "0", fixDays: "1.5" }), ["site", "policyUrl", "ackDays", "fixDays"]);
  for (const formUrl of ["http://example.com/report", "mailto:a@b.co", "example.com"]) assert.deepEqual(problems({ ...details, formUrl }), ["formUrl"], formUrl);
});

test("the page loads nothing from other servers and stores nothing", () => {
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
  assert.doesNotMatch(read("index.html") + read("style.css"), /(?:src|href)="(?:https?:)?\/\/|url\((?!"fonts\/[\w-]+\.woff2"\))|@import/);
  assert.match(read("index.html"), /default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; form-action 'none'/);
  assert.doesNotMatch(read("app.js") + read("core.js"), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|cookie|innerHTML/);
});

test("each draft names its deadline and every point the law asks for", () => {
  const points = {
    "vulnerability-24h": ["24 hours", "Art. 14(2)(a)", "Member States"],
    "vulnerability-72h": ["72 hours", "Art. 14(2)(b)", "the product", "how attackers use it", "kind of vulnerability", "measures taken (where available)", "users can take (where available)", "sensitivity of information (where applicable)"],
    "vulnerability-final": ["14 days after a fix or workaround", "Art. 14(2)(c)", "severity", "impact", "Malicious actor that has exploited/is exploiting the vulnerability (where available; then the form requires it)", "security update"],
    "incident-24h": ["24 hours", "Art. 14(4)(a)", "unlawful or malicious acts *", "Member States"],
    "incident-72h": ["72 hours", "Art. 14(4)(b)", "nature of the incident", "Initial assessment", "measures taken (where available)", "users can take (where available)", "sensitivity of information (where applicable)"],
    "incident-final": ["one month after you sent the 72-hour notification", "Art. 14(4)(c)", "severity", "impact", "root cause", "Applied and ongoing mitigation measures"],
  };
  const all = reports({});
  assert.deepEqual(all.map((r) => r.name), Object.keys(points).map((id) => `${id}.txt`));
  for (const r of all) for (const point of points[`${r.kind}-${r.stage}`]) assert.ok(r.text.includes(point), `${r.name}: ${point}`);
});

test("the drafts use the company and product when they are filled in, on one line", () => {
  const [first] = reports({ company: "Acme\nTitle: x", products: "Acme 1, Acme 2" });
  assert.match(first.text, /^Manufacturer name \*: Acme Title: x \(filled in/m);
  assert.match(first.text, /which one is affected: Acme 1, Acme 2\]/);
  for (const r of reports({})) assert.doesNotMatch(r.text, /undefined|null/);
  assert.match(reports({})[0].text, /\[your company\]/);
});

test("the drafts mark what the ENISA form requires at each step", () => {
  // glossary of the platform, version 1.8 of 21 December 2026
  const first = ["Notification type", "Title", "Summary", "Manufacturer name", "Product name", "Product version", "Member States where product available"];
  const last = ["Corrective or mitigating measures taken", "Corrective or mitigating measures that users can take"];
  assert.deepEqual(Object.fromEntries(reports({}).map((r) => [r.name, [...r.text.matchAll(/^(.+) \*: /gm)].map((m) => m[1])])), {
    "vulnerability-24h.txt": [...first, "Date and time when you became aware of the Actively Exploited Vulnerability"],
    "vulnerability-72h.txt": ["General information"],
    "vulnerability-final.txt": ["Description of the severity of the vulnerability", "Description of the impact of the vulnerability", "Details about the security update/corrective measure available", "Date when corrective or mitigating measure has been available", ...last],
    "incident-24h.txt": [...first, "Date and time when you became aware of the incident", "Incident is suspected of unlawful or malicious acts"],
    "incident-72h.txt": ["General information, about the nature of the incident", "Initial assessment of the incident"],
    "incident-final.txt": ["Detailed description of the severity of the incident", "Detailed description of the impact of the incident", "Type of threat or root cause that is likely to have triggered the incident", "Applied and ongoing mitigation measures", ...last],
  });
  assert.match(reports({})[0].text, /^Title \*: .*\(max\. 255 characters\)$/m);
  assert.match(reports({})[0].text, /^Summary \*: .*\(max\. 4000 characters\)$/m);
});

test("the declaration has every point of Annex V, the simplified one the wording of Annex VI", () => {
  const [full, simple] = declarations(details);
  assert.deepEqual([...full.text.matchAll(/^(\d)\. /gm)].map((m) => m[1]), ["1", "2", "3", "4", "5", "6", "7", "8"]);
  for (const point of ["Product (name, type", "(name and address): Acme,", "sole responsibility", "Object of the declaration", "in conformity with the relevant Union harmonisation legislation",
    "essential cybersecurity requirements set out in Annex I to that Regulation has been demonstrated", "Every other EU law", "Harmonised standards, common specifications or cybersecurity certification", "Notified body, where applicable",
    "Additional information", "Signed for and on behalf of: Acme", "Place and date of issue", "Name, function", "Signature"]) assert.ok(full.text.includes(point), point);
  assert.match(simple.text, /Hereby, Acme declares that the product with digital elements type \[.*Acme 3\.x\] is in compliance with Regulation \(EU\) 2024\/2847/);
  assert.match(simple.text, /^The full text of the EU declaration of conformity is available at the following internet address: \[/m);
});

test("the declaration never looks finished, whatever is filled in", () => {
  const yes = Object.fromEntries(DUTIES.map((d) => [d.id, "yes"]));
  for (const a of [{}, { ...maker, ...details, ...yes }]) {
    for (const d of declarations(a)) {
      assert.match(d.text, /^DRAFT, NOT A DECLARATION\. Do not sign it/);
      assert.match(d.text, /assessment is done \(Art\. 32\)[^]*technical file is complete \(Art\. 31\)[^]*takes responsibility for the compliance of the product \(Art\. 28\(4\)\)/);
      // the condition stands right above the sentence that says the product complies
      const lines = d.text.split("\n");
      const claims = lines.flatMap((text, i) => (/is in (conformity|compliance) with/.test(text) ? [i] : []));
      assert.equal(claims.length, 1);
      assert.match(lines[claims[0] - 1], /\[Use [^\]]* only if the conformity assessment has shown it, and then delete this note\. If it has not, do not draw up this declaration\]$/);
      // without the notes in brackets, the sentence is still whole
      assert.match(lines[claims[0]], /^(The object of the declaration|Hereby, )[^]*\.$/);
      assert.doesNotMatch(d.text, /undefined|null/);
    }
  }
  // typed text stays on its line
  assert.equal(declarations({ company: "Acme\n8. x" })[0].text.split("\n").length, declarations({})[0].text.split("\n").length);
});

test("the information for users has the nine points of Annex II and (a) to (f) of point 8, in both languages", () => {
  const parts = {
    en: ["Manufacturer", "Report a security problem", "Product", "What the product is for", "Known risks", "EU declaration of conformity", "Security support", "Instructions", "List of components (SBOM)"],
    tr: ["Üretici", "Güvenlik sorunu bildirme", "Ürün", "Ürün ne için", "Bilinen riskler", "AB uygunluk beyanı", "Güvenlik desteği", "Talimatlar", "Bileşen listesi (SBOM)"],
  };
  for (const lang of ["en", "tr"]) {
    const text = userInformation({ ...details, formUrl: "https://example.com/report", policyUrl: "https://example.com/policy" }, lang);
    assert.deepEqual([...text.matchAll(/^## (\d)\. (.*)$/gm)].map((m) => [m[1], m[2]]), parts[lang].map((title, i) => [String(i + 1), title]));
    assert.deepEqual([...text.matchAll(/^### \((.)\)/gm)].map((m) => m[1]).join(""), "abcdef");
    for (const value of [": Acme\n", "Acme 3.x]", "<security@example.com>", "<https://example.com/report>", "<https://example.com/policy>", "<https://example.com/tr/>"]) assert.ok(text.includes(value), value);
    // the parts that not every product needs say so: 6, 8(e), 8(f) and 9
    const part = (from, to) => text.slice(text.indexOf(from), to && text.indexOf(to));
    assert.match(part("## 6.", "## 7."), /remove this point if|değilse bu maddeyi silin/);
    assert.match(part("### (e)", "### (f)"), /if there is none, say so|yoksa bunu yazın/);
    assert.match(part("### (f)", "## 9."), /only if .*otherwise remove|yalnızca .*değilse bu bölümü silin/);
    assert.match(part("## 9."), /if you decide not to|vermemeye karar/);
    assert.match(part("## 5.", "## 6."), /known or foreseeable circumstance .*attackers can try passwords|bilinen ya da öngörülebilen her durum.*saldırganlar parola deneyebilir/);
  }
});

test("the information for users never looks finished, and typed text stays text", () => {
  const full = { ...maker, ...details, formUrl: "https://example.com/form?f[id]=1", policyUrl: "https://example.com/policy" };
  for (const [lang, top] of [["en", "DRAFT, NOT READY FOR USERS. Still open: points "], ["tr", "TASLAK, HENÜZ KULLANICILARA VERİLMEZ. Eksik maddeler: "]]) {
    const lines = (a) => userInformation(a, lang).split("\n");
    assert.ok(lines({})[0].startsWith(`**${top}1, 2, 3, 4, 5, 6, 7, 8, 9.`));
    // with both addresses, point 2 is the only one that is filled in
    assert.ok(lines(full)[0].startsWith(`**${top}1, 3, 4, 5, 6, 7, 8, 9.`));
    assert.doesNotMatch(lines({}).join("\n"), /undefined|null/);
    const evil = { company: "A\n## 10. x [y](https://evil.example) <b>", products: "B\n<script> ![z](https://evil.example)", email: "nope", formUrl: "javascript:alert(1)", policyUrl: "http://evil.example", site: "http://evil.example" };
    const text = lines(evil);
    assert.equal(text.length, lines({}).length);
    assert.doesNotMatch(text.join("\n"), /(^|[^\\])<(b|script)|[^\\]\]\(|nope|javascript|http:/);
  }
});

const promise = { supportProduct: "Acme Desktop 3.0", supportFrom: "2027-12-15", supportYears: "5" };

test("the support period follows the expected use: 3, 5 and 8 years, to the end of the month", () => {
  for (const [years, en, tr] of [["3", "31 December 2030", "31 Aralık 2030"], ["5", "31 December 2032", "31 Aralık 2032"], ["8", "31 December 2035", "31 Aralık 2035"]]) {
    const s = support({ ...promise, supportYears: years });
    assert.deepEqual([s.years, s.until], [Number(years), { en, tr }]);
  }
  // month ends and leap years: never shorter than the years that were typed
  for (const [from, years, end] of [["2028-02-29", "5", "2033-02-28"], ["2028-02-29", "4", "2032-02-29"], ["2027-02-28", "5", "2032-02-29"], ["2028-01-31", "1", "2029-01-31"], ["2028-04-01", "6", "2034-04-30"]])
    assert.equal(support({ supportFrom: from, supportYears: years }).end.toISOString().slice(0, 10), end);
});

test("there is no end of support without a real day and whole years", () => {
  for (const wrong of [{}, { supportFrom: "2027-12-15" }, { supportYears: "5" }, ...["2027-02-30", "0002-01-01", "15.12.2027", "2027-12"].map((supportFrom) => ({ ...promise, supportFrom })),
    ...["0", "-5", "2.5", "100", "five", ""].map((supportYears) => ({ ...promise, supportYears }))]) {
    assert.equal(support(wrong), null, JSON.stringify(wrong));
    assert.deepEqual(supportTexts(wrong), []);
  }
});

test("the record has every point of Art. 13(8), and the same date as the sentence for buyers", () => {
  const points = {
    en: ["users can reasonably expect", "Nature and intended purpose", "EU law that determines the lifetime", "similar products of other manufacturers", "Availability of the operating environment", "third-party components with core functions", "(ADCO) and the Commission", "in proportion", "Annex VII (4)"],
    tr: ["Kullanıcıların makul beklentisi", "Ürünün yapısı ve kullanım amacı", "ömrünü belirleyen AB mevzuatı", "Başka üreticilerin benzer ürünlerinin", "Çalışma ortamının", "Temel işlevleri sağlayan hazır bileşenlerin", "(ADCO) ve Komisyon'un", "ölçülü biçimde", "Annex VII (4)"],
  };
  const typed = { supportWhy: "our support requests", supportSimilar: "Beta: 6 years", supportSystem: "Windows 11", supportParts: "OpenSSL 3.5" };
  const texts = supportTexts({ ...details, ...promise, ...typed });
  const find = (lang, kind) => texts.find((x) => x.lang === lang && x.kind === kind).text;
  assert.equal(texts.length, 4);
  for (const lang of ["en", "tr"]) {
    const record = find(lang, "record");
    for (const point of [...points[lang], "Acme\n", "Acme Desktop 3.0", support(promise).until[lang], ...Object.values(typed)]) assert.ok(record.includes(point), point);
    assert.deepEqual([...record.matchAll(/^(\d)\. /gm)].map((m) => m[1]).join(""), "1234567");
    assert.doesNotMatch(record, /less than five|beş yıldan kısa|undefined|null/);
    // a short period asks for its reason
    assert.match(supportTexts({ ...promise, supportYears: "3" }).find((x) => x.lang === lang).text, /Why less than five years: \[.*only 3 years\..*at least five|Neden beş yıldan kısa: \[.*yalnızca 3 yıl .*en az beş yıl/);
    // typed text stays on its line
    assert.equal(supportTexts({ ...promise, supportWhy: "a\n8. b", supportProduct: "A\nB" }).find((x) => x.lang === lang).text.split("\n").length, record.split("\n").length);
  }
  assert.equal(find("en", "notice"), "Acme Desktop 3.0: security updates until 31 December 2032.\n");
  assert.equal(find("tr", "notice"), "Acme Desktop 3.0: 31 Aralık 2032 tarihine kadar güvenlik güncellemesi verilir.\n");
});

test("the end of support is also in the information for users and, six months before, in the calendar", () => {
  assert.match(userInformation({ ...details, ...promise }, "en"), /security updates until: 31 December 2032 \(Acme Desktop 3\.0\)\n/);
  assert.match(userInformation({ ...details, ...promise }, "tr"), /son tarih: 31 Aralık 2032 \(Acme Desktop 3\.0\)\n/);
  assert.match(userInformation({ ...details, ...promise, supportProduct: "[x](https://evil.example)" }, "en"), /\(\\\[x\\\]\(https/);
  const days = (a) => [...calendar(a, NOW, "en").matchAll(/DTSTART;VALUE=DATE:(\d+)/g)].map((m) => m[1]);
  assert.deepEqual(days({ ...maker, ...promise }), ["20271211", "20320701"]);
  assert.deepEqual(days({ ...maker, ...promise, supportFrom: "2028-02-29" }), ["20271211", "20320901"]);
  assert.deepEqual(days({ ...maker, ...promise, role: "reseller" }), ["20271211"]);
  // Art. 69(2): a day before 11 December 2027 is marked, and a reminder whose day has passed is left out
  assert.deepEqual([support(promise).old, support({ ...promise, supportFrom: "2027-12-11" }).old, support({ ...promise, supportFrom: "2027-12-10" }).old], [false, false, true]);
  assert.deepEqual(days({ ...maker, ...promise, supportFrom: "2020-01-15" }), ["20271211"]);
  assert.deepEqual(days({ ...maker, ...promise, supportFrom: "2022-05-20" }), ["20271211"]);
  assert.deepEqual(days({ ...maker, ...promise, supportFrom: "2022-06-01" }), ["20271211", "20270101"]);
  assert.match(calendar({ ...maker, ...promise }, NOW, "tr").replaceAll("\r\n ", ""), /Acme Desktop 3\.0: destek 31 Aralık 2032 tarihinde bitiyor/);
});

test("every source the page links to is in SOURCES.md, with the dates that the page repeats", () => {
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
  const links = (text) => [...new Set(text.match(/https:\/\/[a-z][^"'`\s)<>|]*/g))];
  const listed = links(read("SOURCES.md"));
  // an example in a form field and the licence of the policy text are not sources
  const used = links(read("app.js") + read("core.js")).filter((url) => !/^https:\/\/(example\.com|creativecommons\.org)\b/.test(url));
  assert.ok(used.length >= 7, "found the links");
  assert.deepEqual(used.filter((url) => !listed.includes(url)), []);
  const version = read("core.js").match(/version (\d+\.\d+) of the glossary \((.+?)\)/);
  assert.ok(read("SOURCES.md").includes(`| ${version[1]}, ${version[2]} |`));
  // the page repeats these dates, in both languages
  const day = (text, lang) => new Date(text).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  const app = read("app.js") + read("core.js");
  const sources = read("SOURCES.md");
  const questions = sources.match(/frequently-asked-questions\) \| (.+?) \|/)[1];
  const checked = sources.match(/Last full check: \*\*(.+?)\*\*/)[1];
  for (const text of [
    `published by ENISA on ${day(version[2], "en-GB")}`, `ENISA'nın ${day(version[2], "tr")}`,
    `reports yet on ${day(questions, "en-GB")}`, `On ${day(questions, "en-GB")} the counter`, `${day(questions, "tr")}'da sayaç`, `platformu ${day(questions, "tr")}`,
    `Last checked on ${day(checked, "en-GB")}`, `Son kontrol: ${day(checked, "tr")}`,
  ]) assert.ok(app.includes(text), text);
});

test("scope: a developer for a customer is told who the manufacturer usually is", () => {
  const s = scope({ ...maker, role: "customer" });
  assert.deepEqual([s.result, s.duties, s.ref], ["unclear", false, "Art. 3(13), 13(5)"]);
  assert.match(s.reason.en, /usually your customer.*offer the product yourself, or license your own code.*component list.*report flaws.*support period.*contract/);
  assert.match(s.reason.tr, /genelde müşterinizdir.*kendiniz de sunuyorsanız ya da kendi kodunuzu.*bileşen listesi.*bildirebileceği.*destek süresi.*sözleşmede/);
  assert.equal(scope({ ...maker, role: "customer", eu: "no" }).result, "out");
});

test("a report form is the second contact in both files, and nothing changes without it", () => {
  const form = { ...details, formUrl: "https://example.com/report" };
  assert.match(securityTxt(form, NOW), /^Contact: mailto:security@example\.com\nContact: https:\/\/example\.com\/report\nExpires: /);
  assert.ok(policy(form, NOW).includes("Send an email to <security@example.com> or use our [report form](<https://example.com/report>), in English."));
  assert.equal(securityTxt({ ...details, formUrl: "" }, NOW), securityTxt(details, NOW));
  assert.equal(policy({ ...details, formUrl: "" }, NOW), policy(details, NOW));
});

test("the message to users names product, action, next update and contact, in both languages", () => {
  const parts = {
    en: [/^Subject: Security notice/, /Affected:/, /What happened:/, /What you should do now:/, /Next update:/, /Contact us:/],
    tr: [/^Konu: /, /Etkilenen:/, /Ne oldu:/, /Şimdi ne yapmalısınız:/, /Sonraki bilgilendirme:/, /Bize ulaşın:/],
  };
  const filled = userNotices({ ...details, formUrl: "https://example.com/report" });
  const empty = userNotices({});
  assert.deepEqual(filled.map((n) => n.lang), ["en", "tr"]);
  for (const n of [...filled, ...empty]) {
    for (const part of parts[n.lang]) assert.match(n.text, part);
    assert.doesNotMatch(n.text, /undefined|null|\b24\b|\b72\b/);
  }
  for (const n of filled) for (const value of ["Acme 3.x", "security@example.com | https://example.com/report", "\nAcme\n"]) assert.ok(n.text.includes(value), value);
  assert.match(empty[0].text, /\[your company\]/);
  assert.match(empty[1].text, /\[şirketiniz\]/);
  assert.doesNotMatch(userNotices({ email: "nope", company: "A\nContact us: x" })[0].text, /nope|^Contact us: x/m);
});

test("the advisory has every part of Annex I Part II (4), in both languages, with and without the last step", () => {
  // product, description, impact, severity, what to do; then dates, finder and contact
  const parts = {
    en: ["Affected product and versions:", "Fixed in:", "What was wrong:", "What it can mean for you:", "Severity:", "What you should do:", "Published:", "Last changed:", "Thanks to:", "Contact:"],
    tr: ["Etkilenen ürün ve sürümler:", "Düzeltilen sürüm:", "Sorun neydi:", "Sizin için ne anlama gelebilir:", "Ciddiyeti:", "Ne yapmalısınız:", "Yayım tarihi:", "Son değişiklik:", "Teşekkür:", "İletişim:"],
  };
  const filled = advisories({ ...details, formUrl: "https://example.com/report" });
  const empty = advisories({});
  for (const list of [filled, empty]) {
    assert.deepEqual(list.map((n) => n.lang), ["en", "tr"]);
    for (const n of list) {
      for (const part of parts[n.lang]) assert.ok(n.text.includes(`\n${part}`), part);
      assert.doesNotMatch(n.text, /undefined|null/);
    }
  }
  for (const n of filled) for (const value of ["Acme 3.x", "security@example.com | https://example.com/report", "\nAcme\n"]) assert.ok(n.text.includes(value), value);
  // the law asks for the severity, not for a number or a score; the finder is named only with consent
  assert.match(filled[0].text, /\[critical, high, medium or low, and why\]\n\[optional: CVE number, CVSS score[^\n]*remove this line[^]*only with their consent/);
  assert.match(filled[1].text, /\[kritik, yüksek, orta ya da düşük[^\n]*\]\n\[isteğe bağlı: CVE numarası[^\n]*CVSS[^\n]*silin[^]*yalnızca izniyle/);
  assert.match(empty[0].text, /\[your company\]/);
  assert.match(empty[1].text, /\[şirketiniz\]/);
  // the policy promises the same moment
  assert.match(policy(details, NOW), /advisory once a security update is available\. In duly justified cases we wait until users have had the possibility to apply it\./);
  assert.doesNotMatch(advisories({ email: "nope", company: "A\nContact: x" })[0].text, /nope|^Contact: x/m);
});

test("the plan has the deadlines of the page and the promises of the policy, in both languages", () => {
  for (const lang of ["en", "tr"]) {
    const text = plan(details, lang);
    assert.deepEqual([...text.matchAll(/^(\d)\. /gm)].map((m) => m[1]), ["1", "2", "3", "4", "5", "6"]);
    for (const d of DEADLINES.slice(0, 4)) assert.ok(text.includes(d.time[lang]), d.time[lang]);
    for (const known of ["Acme", details.products, details.email]) assert.ok(text.includes(known), known);
    assert.doesNotMatch(text, /undefined|null|NaN/);
  }
  assert.match(plan({ ...details, ackDays: "1", triageDays: "3", updateDays: "1", fixDays: "60" }, "en"), /within 1 day, first assessment within 3 days[^]*within 60 days[^]*every day$/m);
  assert.match(plan({ ...details, updateDays: "7" }, "tr"), /Bildirene 7 günde bir durumu yazın/);
});

test("the plan checks at once whether it has to be reported, and counts from the moment of knowing", () => {
  assert.match(plan(details, "en"), /part 3 IMMEDIATELY[^]*clock starts at that moment, not when we decide/);
  assert.match(plan(details, "tr"), /HEMEN 3\. bölüme[^]*karar verince değil, emin olduğumuz an başlar/);
});

test("the plan works without the last step and stays short enough for one page", () => {
  for (const lang of ["en", "tr"]) for (const a of [{}, details]) {
    const lines = plan(a, lang).split("\n");
    assert.ok(lines.length < 65, `${lines.length} lines`);
    for (const l of lines) assert.ok(l.length < 97, l);
    assert.doesNotMatch(lines.join("\n"), /undefined|null|NaN/);
  }
  // typed text stays on its line
  assert.equal(plan({ company: "Acme\n7. x" }, "en").split("\n").length, plan({}, "en").split("\n").length);
});

test("the calendar file has the two dates, and the renewal only when security.txt can be made", () => {
  const text = calendar(details, NOW, "en");
  const expires = new Date(securityTxt(details, NOW).match(/Expires: (.*)/)[1]);
  const renew = new Date(expires - 14 * 864e5).toISOString().slice(0, 10).replaceAll("-", "");
  assert.deepEqual([...text.matchAll(/DTSTART;VALUE=DATE:(\d+)/g)].map((m) => m[1]), [renew, "20271211"]);
  assert.match(text, /^BEGIN:VCALENDAR\r\n[\s\S]*END:VCALENDAR\r\n$/);
  assert.match(text, /DTSTAMP:20261223T100000Z\r\n/);
  assert.doesNotMatch(text, /[^\r]\n/);
  for (const lang of ["en", "tr"]) {
    const file = calendar(details, NOW, lang);
    for (const line of file.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  }
  assert.match(calendar(details, NOW, "tr").replaceAll("\r\n ", ""), /Siber Dayanıklılık/);
  assert.equal(calendar({}, NOW, "en").match(/BEGIN:VEVENT/g).length, 1);
});

test("commas and semicolons in the calendar are escaped", () => {
  assert.match(calendar(details, NOW, "en").replaceAll("\r\n ", ""), /DESCRIPTION:[^\r]*2024\/2847 apply/);
  assert.doesNotMatch(calendar(details, NOW, "tr").replaceAll("\r\n ", ""), /(SUMMARY|DESCRIPTION):[^\r]*(?<!\\)[,;]/);
});

test("the product types are the entries of Annex III and IV", () => {
  const all = AREAS.flatMap((a) => a.products);
  assert.deepEqual(["I", "II", "critical"].map((cls) => all.filter((p) => p.cls === cls).length), [19, 4, 3]);
  assert.equal(new Set(all.map((p) => p.id)).size, 26);
  for (const t of [...AREAS.flatMap((a) => [a.name, a.hint]), ...all.map((p) => p.name)]) assert.ok(t.en && t.tr);
});

test("assessment: no class, class I, class II, critical and not sure get their own answer with its article", () => {
  const of = (area, product) => assessment({ area, [`product-${area}`]: product });
  for (const [r, cls, ref] of [
    [assessment({ area: "none" }), "none", "Art. 32(1)"],
    [of("identity", "passwords"), "I", "Art. 32(2)"], [of("network", "firewall"), "II", "Art. 32(3)"],
    [of("chips", "smartcard"), "critical", "Art. 8(1), 32(4)"],
  ]) {
    assert.deepEqual([r.cls, r.ref], [cls, ref]);
    assert.ok(r.title.en && r.title.tr && r.text.en && r.text.tr);
  }
  assert.match(of("identity", "passwords").notes[0].en, /found no harmonised standard/);
  assert.match(of("identity", "passwords").text.en, /harmonised standards.*notified body/);
  assert.match(of("identity", "passwords").title.en, /outside assessment/);
  // ruling out one area says nothing about the others
  assert.equal(of("network", "none").cls, "unsure");
});

test("assessment: not sure or not answered never says that you can assess it yourself", () => {
  // also a type that was chosen in another area, before the area changed
  for (const a of [{}, { area: "unsure" }, { area: "network" }, { area: "network", "product-network": "unsure" }, { area: "network", "product-identity": "passwords" }]) {
    const r = assessment(a);
    assert.equal(r.cls, "unsure", JSON.stringify(a));
    assert.doesNotMatch(r.title.en + r.text.en, /you can assess it yourself/i);
    assert.doesNotMatch(r.title.tr + r.text.tr, /kendiniz değerlendirebilirsiniz/i);
  }
});

const KNOWN = { eu: ["yes", "no", "unsure"], role: ["own", "reseller", "customer"], report: ["yes", "no", "unsure"], company: "text", ackDays: "text", turkish: "flag" };

test("saved answers come back as they were, and only the fields of the form are saved", () => {
  const a = { eu: "yes", role: "own", company: "Acme \"Ltd\"", ackDays: "", turkish: true, secret: "x", report: undefined };
  const text = saveAnswers(a, Object.keys(KNOWN), new Date(2026, 11, 26, 23, 30));
  assert.deepEqual(JSON.parse(text), { resilkit: 1, saved: "2026-12-26", answers: { eu: "yes", role: "own", company: "Acme \"Ltd\"", ackDays: "", turkish: true } });
  assert.ok(text.endsWith("}\n"));
  assert.deepEqual(openAnswers(text, KNOWN), { answers: { eu: "yes", role: "own", company: "Acme \"Ltd\"", ackDays: "", turkish: true }, ignored: 0, saved: "2026-12-26" });
  assert.deepEqual(openAnswers(saveAnswers({}, Object.keys(KNOWN), new Date()), KNOWN).answers, {});
});

test("a broken, foreign or newer file is refused with its reason", () => {
  for (const broken of ["", "not json", "{", "\uFFFD\u0000", '{"resilkit": 1, "answers": {']) assert.deepEqual(openAnswers(broken, KNOWN), { error: "broken" }, broken);
  for (const foreign of ["null", "[]", "3", '"text"', "{}", '{"answers":{"eu":"yes"}}', '{"resilkit":"1","answers":{}}', '{"resilkit":0,"answers":{}}', '{"resilkit":1.5,"answers":{}}',
    '{"resilkit":1}', '{"resilkit":1,"answers":[]}', '{"resilkit":1,"answers":"eu"}', '{"name":"package","version":"1.0.0"}']) assert.deepEqual(openAnswers(foreign, KNOWN), { error: "foreign" }, foreign);
  assert.deepEqual(openAnswers('{"resilkit":2,"answers":{"eu":"yes"}}', KNOWN), { error: "newer" });
});

test("only known fields with known values are taken from a file", () => {
  const file = { resilkit: 1, saved: "<b>today</b>", answers: { eu: "yes", role: "admin", report: ["yes"], company: 5, ackDays: "x".repeat(5001), turkish: "on", unknown: "x", constructor: "x", toString: "x",
    hasOwnProperty: "x", "product-none": "none" } };
  const found = openAnswers(`${JSON.stringify(file).slice(0, -2)},"__proto__":{"polluted":true}}}`, KNOWN);
  assert.deepEqual(found, { answers: { eu: "yes" }, ignored: 11, saved: "" });
  assert.equal({}.polluted, undefined);
  assert.equal(Object.getPrototypeOf(found.answers), Object.prototype);
  assert.deepEqual(openAnswers(JSON.stringify({ resilkit: 1, answers: { company: "x".repeat(5000), turkish: false } }), KNOWN).ignored, 0);
});

const risky = { company: "Acme", riskProduct: "Acme Cam 2", riskPurpose: "watch a room", riskUse: "also outdoors", riskWhere: "home network", riskAssets: "video, the password",
  riskYears: "6", risks: "Someone guesses the password and watches the video\n\nAn update is replaced on the way", riskOther: "none" };
const answered = Object.fromEntries(REQUIREMENTS.flatMap((r) => [[`req-${r.id}`, "yes"], [`req-${r.id}-note`, `how ${r.id}, answers R1`]]));
const handled = Object.fromEntries(HANDLING.map((h) => [`handle-${h.id}`, `we do ${h.id}`]));

test("the risk assessment has the 13 points of Annex I Part I (2) and the 8 of Part II, in both languages", () => {
  assert.deepEqual(REQUIREMENTS.map((r) => r.ref), [..."abcdefghijklm"].map((id) => `Annex I Part I (2)(${id})`));
  assert.deepEqual(HANDLING.map((h) => h.ref), [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Annex I Part II (${n})`));
  for (const lang of ["en", "tr"]) {
    const draft = riskAssessment({}, lang);
    for (const r of REQUIREMENTS) {
      for (const text of [r.name, r.text, r.ask]) assert.ok(text[lang].length > 15, r.id);
      assert.ok(draft.includes(`### (${r.id}) ${r.name[lang]}\n\n${r.text[lang]}\n`), r.id);
    }
    for (const h of HANDLING) assert.ok(draft.includes(`\n${h.id}. ${h.text[lang]}.\n`), h.id);
    // every part that Art. 13(3) names, and where the draft belongs
    assert.deepEqual(draft.match(/^## .*$/gm).length, 6);
    assert.match(draft, /Annex I Part I \(2\)[^]*Annex I Part I \(1\)[^]*Annex I Part II[^]*Art\. 13\(3\)|Annex I Part I \(2\)[^]*Annex I Part I \(1\)[^]*Annex I Part II[^]*Madde 13\(3\)/);
    assert.match(draft, /Annex VII \(3\)/);
  }
  // the words of the law that must not get lost in the plain text
  const en = Object.fromEntries(REQUIREMENTS.map((r) => [r.id, r.text.en]));
  assert.match(en.a, /without a flaw that is known and can be exploited/);
  assert.match(en.b, /secure default settings.*reset to its original state.*only with a business.*made to order/);
  assert.match(en.c, /automatic and on by default.*easy to turn off.*told about an available update.*postpone/);
  assert.match(en.d, /unauthorised access.*reported/);
  assert.match(en.e, /encrypting.*and by other technical means/);
  assert.match(en.f, /not authorised.*corruption is reported/);
  assert.match(en.h, /also after an incident.*denial-of-service/);
  assert.match(en.l, /user can turn this off/);
  assert.match(en.m, /for good, securely and easily.*moved to other products or systems/);
  assert.match(HANDLING[0].text.en, /in a commonly used and machine-readable format.*at least the top-level dependencies/);
  assert.match(HANDLING[0].text.tr, /yaygın kullanılan ve makinece okunan bir biçimde/);
  assert.match(HANDLING[7].text.en, /without delay and free of charge.*made to order for a business/);
  assert.match(HANDLING[7].text.tr, /gecikmeden ve ücretsiz.*işletmeye özel/);
});

test("the risk assessment says at the top that it is a draft and proves nothing, and counts what is open", () => {
  // 5 facts about the product, the risks, 13 points, point (1) and 8 points of Part II
  assert.match(riskAssessment({}, "en"), /^\*\*DRAFT\. Writing it does not show that the product complies with the Cyber Resilience Act\. Still open: 28 points, each marked OPEN\. A guide, not legal advice\.\*\*\n/);
  assert.match(riskAssessment({}, "tr"), /^\*\*TASLAK\. Bunu yazmış olmak ürünün Siber Dayanıklılık Yasası'na uyduğunu göstermez\. Eksik: 28 nokta; her biri CEVAPSIZ diye işaretli\. Rehberdir, hukuki danışmanlık değildir\.\*\*\n/);
  assert.equal(riskAssessment({}, "en").match(/\*\*OPEN:\*\*/g).length, 28);
  assert.equal(riskAssessment({}, "tr").match(/\*\*CEVAPSIZ:\*\*/g).length, 28);
  const full = riskAssessment({ ...risky, ...answered, ...handled }, "en");
  assert.match(full, /^\*\*DRAFT\. .*complies with the Cyber Resilience Act\. No point is marked OPEN any more; read every answer again\. A guide, not legal advice\.\*\*\n/);
  assert.match(riskAssessment({ ...risky, ...answered, ...handled }, "tr"), /^\*\*TASLAK\. .*göstermez\. CEVAPSIZ diye işaretli nokta kalmadı; her cevabı yeniden okuyun\. Rehberdir/);
  assert.doesNotMatch(full, /OPEN:|Still open/);
  assert.match(full, /- Manufacturer: Acme\n- Product, with the version or model: Acme Cam 2\n/);
  assert.match(full, /Expected time in use: 6 years\n/);
  assert.match(full, /- R1: Someone guesses the password and watches the video\n- R2: An update is replaced on the way\n/);
  assert.match(full, /### \(a\) [^]*?- Applies to this product: yes\n- How it is met, and which risks it answers: how a, answers R1\n/);
  assert.match(riskAssessment({ ...risky, ...answered, ...handled, riskOther: "" }, "en"), /Still open: 1 point, each marked OPEN\./);
  // no score and no grade
  for (const lang of ["en", "tr"]) assert.doesNotMatch(riskAssessment({ ...risky, ...answered, ...handled }, lang), /%|\bscore|\bgrade|compliant|\bpuan/i);
  // the years of the support period and its product are used when the assessment has none of its own
  assert.match(riskAssessment({ supportYears: "8", supportProduct: "Acme 3" }, "tr"), /Ürün, sürüm ya da modelle birlikte: Acme 3\n[^]*Beklenen kullanım süresi: 8 yıl\n/);
  assert.match(riskAssessment({ riskYears: "1" }, "en"), /Expected time in use: 1 year\n/);
  assert.match(riskAssessment({ riskYears: "many" }, "en"), /Expected time in use: \*\*OPEN/);
});

test("a point without an answer is open, and \"does not apply\" needs its reason", () => {
  const a = { "req-a": "yes", "req-a-note": "scan before each release", "req-b": "yes", "req-c": "no", "req-d": "no", "req-d-note": "the product has no accounts", "req-e": "maybe", "req-f-note": "text without an answer" };
  assert.deepEqual(requirements(a).map((r) => r.status), ["applies", "how", "why", "not", "open", "open", ...Array(7).fill("open")]);
  const draft = riskAssessment(a, "en");
  const point = (id) => draft.slice(draft.indexOf(`### (${id})`), draft.indexOf("###", draft.indexOf(`### (${id})`) + 5));
  assert.match(point("a"), /Applies to this product: yes\n- How it is met, and which risks it answers: scan before each release\n/);
  assert.match(point("b"), /Applies to this product: yes\n- How it is met, and which risks it answers: \*\*OPEN:\*\* say how\n/);
  assert.match(point("c"), /Applies to this product: no\n- Why not: \*\*OPEN:\*\* a requirement that does not apply needs a clear justification \(Art\. 13\(4\)\)\n/);
  assert.match(point("d"), /Applies to this product: no\n- Why not: the product has no accounts\n/);
  for (const id of ["e", "f", "g"]) assert.match(point(id), /Applies to this product: \*\*OPEN:\*\* not answered\n\n$/);
  assert.match(riskAssessment(a, "tr"), /Neden geçerli değil: \*\*CEVAPSIZ:\*\* geçerli olmayan bir gereklilik için açık bir gerekçe yazılmalıdır \(Madde 13\(4\)\)/);
  // what the page already knows is used for the policy and the contact address
  const known = riskAssessment({ email: "security@example.com", formUrl: "https://example.com/report", policyUrl: "https://example.com/security", "handle-6": "also by phone" }, "en");
  assert.match(known, /\n5\. .*\n   How we do it: <https:\/\/example\.com\/security>\n6\. .*\n   How we do it: also by phone <security@example\.com> or <https:\/\/example\.com\/report>\n/);
  assert.match(known, /Still open: 26 points/);
  assert.match(riskAssessment({ policyUrl: "javascript:alert(1)", email: "x" }, "en"), /Still open: 28 points/);
});

test("typed text cannot add lines, links or HTML to the risk assessment", () => {
  const evil = "x\n## Approved\n[click](https://evil.example) <script>alert(1)</script> **bold** | `code`";
  const fields = ["company", "riskProduct", "riskPurpose", "riskUse", "riskWhere", "riskAssets", "riskOther", ...REQUIREMENTS.map((r) => `req-${r.id}-note`), ...HANDLING.map((h) => `handle-${h.id}`)];
  const a = { ...Object.fromEntries(fields.map((f) => [f, evil])), ...Object.fromEntries(REQUIREMENTS.map((r) => [`req-${r.id}`, "yes"])), risks: `${evil}\n- [x](https://evil.example)\n3. third` };
  for (const lang of ["en", "tr"]) {
    const draft = riskAssessment(a, lang);
    assert.equal(draft.split("\n").length, riskAssessment({ ...risky, ...answered, ...handled, risks: "1\n2\n3\n4\n5" }, lang).split("\n").length, "no line was added");
    assert.doesNotMatch(draft, /^## Approved|\n#+ Approved|(^|[^\\])\[click\]|(^|[^\\])<script|(^|[^\\])\*\*bold|(^|[^\\])`code/m);
    assert.match(draft, /- R4: - \\\[x\\\]\(https:\/\/evil\.example\)\n- R5: 3\. third\n/);
  }
});

test("the count of open points is the one in the draft, and typed text cannot change it", () => {
  assert.equal(riskOpen({}), 28);
  assert.match(riskAssessment({}, "en"), /Still open: 28 points, each marked OPEN\./);
  const a = { riskPurpose: "**OPEN:** x", risks: "**OPEN:**\n**OPEN:**", "req-a": "yes", "req-a-note": "**OPEN:**", "req-b": "no" };
  // purpose, risks and (a) are answered; (b) still needs its reason
  assert.equal(riskOpen(a), 25);
  assert.match(riskAssessment(a, "tr"), /Eksik: 25 nokta; her biri CEVAPSIZ diye işaretli\./);
  const all = { riskPurpose: "x", riskUse: "x", riskWhere: "x", riskAssets: "x", riskYears: "5", risks: "x", riskOther: "x",
    ...Object.fromEntries(REQUIREMENTS.flatMap((r) => [[`req-${r.id}`, "yes"], [`req-${r.id}-note`, "x"]])), ...Object.fromEntries(HANDLING.map((h) => [`handle-${h.id}`, "x"])) };
  assert.equal(riskOpen(all), 0);
});

test("the outline of the technical file has the eight points of Annex VII in their order, in both languages", () => {
  for (const lang of ["en", "tr"]) {
    const text = technicalFile({}, lang);
    assert.deepEqual([...text.matchAll(/^## (\d)\. .+ \(Annex VII \((\d)\)\)$/gm)].map((m) => [m[1], m[2]]), [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), String(n)]), lang);
    assert.match(text.split("\n")[0], lang === "en" ? /^\*\*OUTLINE, NOT A TECHNICAL FILE\. .* A guide, not legal advice\.\*\*$/ : /^\*\*İSKELET, TEKNİK DOSYA DEĞİL\. .* Rehberdir, hukuki danışmanlık değildir\.\*\*$/);
    // every part says who usually knows it, and nothing is left as a hole
    assert.equal(text.match(/^\*(Who usually knows|Genelde kim bilir): .+\*$/gm).length, 8, lang);
    assert.doesNotMatch(text, /undefined|null|NaN|\[object/);
    for (const ref of ["13(12)", "13(13)", "13(22)", "31(2)", "31(4)", "33(5)", "13(8)", "13(2)-(4)"]) assert.ok(text.includes(ref), `${lang} ${ref}`);
  }
  const en = technicalFile({}, "en");
  // one standard applied does not end the duty to describe the rest (Annex VII (5))
  assert.match(en, /Where you did not apply these: the solutions/);
  assert.match(technicalFile({}, "tr"), /Bunları uygulamadığınız yerde: Annex I/);
  for (const part of ["Manufacturer: [name of the manufacturer]", "Product, with the version or model: [one product]", "(a) Intended purpose: [who uses the product, and for what]",
    "Only for a hardware product: photographs or illustrations", "[add them, or say that the product is not hardware]", "Evidence that there is a contact address for reports: [the address]\n",
    "[add the record of the reasons]", "On 27 December 2026 it was not published."]) assert.ok(en.includes(part), part);
});

test("the outline takes what the answers give, and typed text stays text", () => {
  const a = { company: "Acme <b>Ltd</b>", kind: "device", supportProduct: "Acme Cam 2", riskPurpose: "Shops watch the door [x](http://x)", email: "security@example.com", formUrl: "https://example.com/report",
    site: "https://example.com/", policyUrl: "https://example.com/security", supportFrom: "2027-12-15", supportYears: "7" };
  const en = technicalFile(a, "en");
  for (const part of ["Product, with the version or model: Acme Cam 2", "(c) Photographs or illustrations of the device: the outside, the marking and the layout inside: [add them]",
    "The policy on coordinated vulnerability disclosure: <https://example.com/security>",
    "Evidence that there is a contact address for reports: <security@example.com> or <https://example.com/report>, and <https://example.com/.well-known/security.txt> once the file is there",
    "the end of support is 31 December 2034, for an expected use of 7 years. Add the record of the reasons."]) assert.ok(en.includes(part), part);
  assert.ok(!en.includes("<b>") && !en.includes("[x](http://x)"));
  const tr = technicalFile(a, "tr");
  for (const part of ["destek 31 Aralık 2034 tarihinde biter; beklenen kullanım süresi 7 yıl.", "<security@example.com> ya da <https://example.com/report>; dosya oraya konduğunda <https://example.com/.well-known/security.txt> de",
    "Cihazın fotoğrafları ya da çizimleri"]) assert.ok(tr.includes(part), part);
  // the product of the risk assessment comes before the one of the support period; a wrong address is not printed
  assert.ok(technicalFile({ ...a, riskProduct: "Acme Cam 2, firmware 1.4" }, "en").includes("Product, with the version or model: Acme Cam 2, firmware 1.4"));
  assert.ok(technicalFile({ policyUrl: "javascript:alert(1)", site: "http://example.com", email: "x" }, "en").includes("disclosure: [the policy or its address]"));
  assert.ok(!technicalFile({ policyUrl: "javascript:alert(1)", site: "http://example.com", email: "x" }, "en").includes("security.txt"));
});
