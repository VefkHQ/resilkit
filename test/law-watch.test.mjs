// Tests of law-watch.mjs with a saved answer of the publications office, never with the live service.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ask, compare, fromFile, issue, list, parse, query, report } from "../law-watch.mjs";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const saved = read("test/law-watch.csv");
const { law, known } = list();
const REL = "http://publications.europa.eu/ontology/cdm#resource_legal_";
const row = (kind, celex, date, langs) => `"${REL}${kind}_resource_legal","${celex}",${date},"${langs}"\n`;

/** A stand-in for GitHub: remembers the issues, and what was asked. */
function github(titles = []) {
  const calls = [];
  const fetch = async (url, options = {}) => {
    calls.push({ url, method: options.method ?? "GET", headers: options.headers });
    if (options.method === "POST") titles.push(JSON.parse(options.body).title);
    const page = Number(new URL(url).searchParams.get("page") ?? 1);
    return { ok: true, status: 200, json: async () => (options.method === "POST" ? {} : titles.slice((page - 1) * 100, page * 100).map((title) => ({ title }))) };
  };
  return { fetch, calls, titles };
}

test("law watch: the saved answer has every known act and nothing new", () => {
  const acts = parse(saved);
  assert.equal(law, "32024R2847");
  assert.deepEqual(acts.map((act) => act.celex).sort(), known.map((act) => act.celex).sort());
  assert.deepEqual(compare(acts, known), { fresh: [], other: [] });
  // an act with two relations is one act
  assert.deepEqual(acts.find((act) => act.celex === "32025R1535").kinds, ["completes", "based_on"]);
  for (const act of known) assert.equal(acts.find((found) => found.celex === act.celex).date, act.date, act.celex);
  assert.match(query(law), /resource_legal_id_celex "32024R2847"/);
});

test("law watch: one line taken out of the list gives exactly one act, with its issue", () => {
  for (const gone of known) {
    const { fresh, other } = compare(parse(saved), known.filter((act) => act !== gone));
    // a correction in other languages only is named, but opens no issue
    const foreign = /^Correction, (?!English|all)/.test(gone.what);
    assert.deepEqual([fresh.map((act) => act.celex), other.map((act) => act.celex)], foreign ? [[], [gone.celex]] : [[gone.celex], []], gone.celex);
  }
  const [act] = compare(parse(saved), known.filter((item) => item.celex !== "32024R2847R(02)")).fresh;
  const { title, body } = issue(act, "VefkHQ/resilkit");
  assert.equal(title, "law: 32024R2847R(02) corrects the Cyber Resilience Act");
  assert.match(body, /\[32024R2847R\(02\)\]\(https:\/\/eur-lex\.europa\.eu\/legal-content\/EN\/ALL\/\?uri=CELEX:32024R2847R%2802%29\)/);
  assert.match(body, /What it does: corrects the law\n- Date of the document: 2025-07-02\n- Languages: BUL, .*ENG/);
  assert.match(body, /https:\/\/github\.com\/VefkHQ\/resilkit\/blob\/main\/SOURCES\.md#the-law-and-guidance/);
  assert.match(body, /nobody has read it yet/);
  assert.match(read("SOURCES.md"), /^## The law and guidance$/m);
});

test("law watch: a new correction opens an issue only when it can touch the English text", () => {
  const next = (langs, kind = "corrects") => compare(parse(saved + row(kind, "32024R2847R(09)", "2027-01-05", langs)), known);
  assert.deepEqual(next("SLK POL").fresh, []);
  assert.deepEqual(next("SLK POL").other.map((act) => act.celex), ["32024R2847R(09)"]);
  assert.deepEqual(next("ENG SLK").fresh.map((act) => act.celex), ["32024R2847R(09)"]);
  // no language yet: nobody can say that English is untouched
  assert.equal(next("").fresh.length, 1);
  // an act that changes the law counts in any language
  assert.equal(compare(parse(saved + row("amends", "32027R0001", "2027-01-05", "FRA")), known).fresh.length, 1);
  assert.equal(issue(compare(parse(saved + row("amends", "32027R0001", "", "")), known).fresh[0], "a/b").title, "law: 32027R0001 changes the Cyber Resilience Act");
});

test("law watch: an empty, broken or incomplete answer is an error, never nothing new", () => {
  const header = saved.split("\n")[0] + "\n";
  for (const wrong of ["", "\n", header, "<html><body>503 Service Unavailable</body></html>", '"celex","rel"\n"a","b"\n', saved.replace('"rel"', '"relation"'),
    header + row("corrects", "32024R2847R(09)", "5 January", "ENG"), header + row("deletes", "32024R2847R(09)", "2027-01-05", "ENG"),
    header + row("corrects", "[x](https://evil.example)", "2027-01-05", "ENG"), header + row("corrects", "32024R2847R(09)", "2027-01-05", "ENG <b>"),
    header + row("corrects", "32024R2847R(09)`\n@someone", "2027-01-05", "ENG"), header + '"unclosed', header + row("corrects", "32024R2847R(09)", "2027-01-05", "ENG").replace("\n", ',"more"\n')]) {
    assert.throws(() => parse(wrong), /answer/, JSON.stringify(wrong.slice(0, 60)));
  }
  // the service answered, but without an act that we know
  assert.throws(() => compare(parse(saved.split("\n").filter((line) => !line.includes("32025R2392")).join("\n")), known), /does not have 32025R2392.*incomplete/);
});

test("law watch: an error or a timeout of the service fails the run", async () => {
  const answer = (status, text) => async () => ({ ok: status === 200, status, text: async () => text });
  assert.equal((await ask(law, { fetch: answer(200, saved) })).length, known.length);
  await assert.rejects(ask(law, { fetch: answer(503, saved) }), /answered 503/);
  await assert.rejects(ask(law, { fetch: answer(200, "") }), /empty/);
  await assert.rejects(ask(law, { fetch: async () => { throw new Error("fetch failed"); } }), /fetch failed/);
  await assert.rejects(ask(law, { timeout: 20, fetch: (url, { signal }) => new Promise((resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason))) }), /timeout|aborted/i);
});

test("law watch: one issue for a new act, and none the second time", async () => {
  const fresh = fromFile(JSON.stringify(compare(parse(saved), known.filter((act) => act.celex !== "52026XC06013")).fresh));
  const hub = github(["Try the page in Safari and Firefox"]);
  const options = { repo: "VefkHQ/resilkit", token: "t", fetch: hub.fetch };
  assert.deepEqual(await report(fresh, options), ["52026XC06013"]);
  assert.deepEqual(await report(fresh, options), []);
  assert.deepEqual(hub.calls.map((call) => call.method), ["GET", "POST", "GET"]);
  assert.equal(hub.titles.at(-1), "law: 52026XC06013 is based on the Cyber Resilience Act");
  assert.ok(hub.calls.every((call) => call.url.startsWith("https://api.github.com/repos/VefkHQ/resilkit/issues") && call.headers.Authorization === "Bearer t"));
  // a closed issue, an issue that a person opened, and one on a later page all count
  const many = github([...Array.from({ length: 150 }, (_, i) => `issue ${i}`), "Guidance 52026XC06013 is out"]);
  assert.deepEqual(await report(fresh, { ...options, fetch: many.fetch }), []);
  assert.equal(many.calls.length, 2);
  // nothing new: GitHub is not asked at all
  const quiet = github();
  assert.deepEqual(await report(fromFile("[]"), { ...options, fetch: quiet.fetch }), []);
  assert.equal(quiet.calls.length, 0);
  await assert.rejects(report(fresh, { ...options, fetch: async () => ({ ok: false, status: 403 }) }), /GitHub answered 403/);
  await assert.rejects(report(fresh, { ...options, token: "" }), /needed/);
  await assert.rejects(report(fresh, { ...options, repo: "a/b/../c" }), /needed/);
  // the file between the two steps is checked like the answer itself
  assert.throws(() => fromFile(JSON.stringify([{ celex: "x](https://evil.example)", date: "", kinds: ["corrects"], langs: [] }])), /not understood/);
  assert.throws(() => fromFile("{}"), /not a list/);
});

test("law watch: only its own job may write issues, and the query runs without a token", () => {
  const workflow = read(".github/workflows/law-watch.yml");
  assert.match(workflow, /^permissions: \{\}$/m);
  assert.equal(workflow.match(/issues: write/g).length, 1);
  assert.doesNotMatch(read(".github/workflows/ci.yml"), /issues: write/);
  const [check, reportStep] = workflow.split(/(?=      - name: )/).filter((step) => step.includes("law-watch.mjs"));
  assert.match(check, /node law-watch\.mjs check/);
  assert.doesNotMatch(check, /token|secrets/i);
  assert.match(reportStep, /node law-watch\.mjs report[^]*GITHUB_TOKEN: \$\{\{ github\.token \}\}/);
  // every action is pinned to a full commit
  for (const uses of workflow.matchAll(/uses: (\S+)/g)) assert.match(uses[1], /@[0-9a-f]{40}$/);
  assert.doesNotMatch(workflow, /pull_request|\$\{\{ (?!github\.token)/);
});
