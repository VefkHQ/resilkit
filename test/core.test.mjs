import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import "../core.js";

const { scope, checklist, problems, securityTxt, policy, DUTIES, DEADLINES, SOURCES } = globalThis.resilkit;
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
  assert.ok(checklist({}).every((d) => d.status === "unsure"));
  const list = checklist({ report: "yes", policy: "no", sbom: "x" });
  assert.deepEqual(["report", "policy", "sbom"].map((id) => list.find((d) => d.id === id).status), ["yes", "no", "unsure"]);
});

test("only reporting is due now, and security.txt is not called a legal duty", () => {
  assert.deepEqual(DUTIES.filter((d) => d.when === "now").map((d) => d.id), ["report"]);
  assert.deepEqual(DUTIES.filter((d) => d.when === "good").map((d) => d.id), ["securitytxt"]);
});

test("every text exists in both languages", () => {
  const texts = [...SOURCES.map((s) => s.name), ...DUTIES.flatMap((d) => [d.question, d.title, d.how]), ...DEADLINES.flatMap((d) => [d.time, d.what])];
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

test("typed text cannot add lines, links or HTML to the files", () => {
  const evil = { ...details, company: "A\n# B <img src=x> [c](https://x.example)" };
  const text = policy(evil, NOW);
  assert.doesNotMatch(text, /^# B/m);
  assert.doesNotMatch(text, /(?<!\\)<img|(?<!\\)\[c/);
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
});

test("the page loads nothing from other servers and stores nothing", () => {
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
  assert.doesNotMatch(read("index.html") + read("style.css"), /(?:src|href)="(?:https?:)?\/\/|url\(|@import/);
  assert.match(read("index.html"), /default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; form-action 'none'/);
  assert.doesNotMatch(read("app.js") + read("core.js"), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|cookie|innerHTML/);
});
