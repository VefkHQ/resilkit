// Asks the EU's publications office which acts correct, change or are based on the Cyber Resilience Act,
// and names those that are not in law-watch.json. No packages.
//   node law-watch.mjs check           prints the new acts as JSON; needs no token
//   node law-watch.mjs report <file>   opens one issue for each of them; needs GITHUB_TOKEN and GITHUB_REPOSITORY
// An empty answer, an error or a timeout fails the run: it is never "nothing new".
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ENDPOINT = "https://publications.europa.eu/webapi/rdf/sparql";
const RELATION = "http://publications.europa.eu/ontology/cdm#resource_legal_";
/** What an act can do to the law, in the words of the issue. */
const KINDS = { corrects: "corrects the law", amends: "changes the law", completes: "adds to the law", based_on: "is based on the law" };
const HEADER = ["rel", "celex", "date", "langs"];

export const list = () => JSON.parse(readFileSync(new URL("law-watch.json", import.meta.url), "utf8"));

export const query = (law) => `PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT ?rel ?celex ?date (GROUP_CONCAT(DISTINCT ?lang; separator=" ") AS ?langs) WHERE {
  ?law cdm:resource_legal_id_celex "${law}"^^<http://www.w3.org/2001/XMLSchema#string> .
  ?w ?rel ?law . ?w cdm:resource_legal_id_celex ?celex .
  OPTIONAL { ?w cdm:work_date_document ?date }
  OPTIONAL { ?e cdm:expression_belongs_to_work ?w . ?e cdm:expression_uses_language ?l . BIND(REPLACE(STR(?l), "^.*/", "") AS ?lang) }
  FILTER(?rel IN (${Object.keys(KINDS).map((kind) => `cdm:resource_legal_${kind}_resource_legal`).join(", ")}))
} GROUP BY ?rel ?celex ?date ORDER BY ?date ?celex`;

/** One line of CSV as its fields. Quotes can hold commas and doubled quotes. */
function fields(line) {
  const wrong = () => new Error(`The answer has a line that is not CSV: ${JSON.stringify(line.slice(0, 120))}`);
  const out = [];
  for (let i = 0; ;) {
    let value = "";
    if (line[i] === '"') {
      for (i++; ;) {
        const end = line.indexOf('"', i);
        if (end < 0) throw wrong();
        value += line.slice(i, end);
        i = end + 1;
        if (line[i] !== '"') break;
        value += '"';
        i++;
      }
    } else {
      const end = line.indexOf(",", i);
      value = line.slice(i, end < 0 ? line.length : end);
      i += value.length;
    }
    out.push(value);
    if (i >= line.length) return out;
    if (line[i++] !== ",") throw wrong();
  }
}

/**
 * The acts in the answer, one for each number. Every field has to look exactly as expected:
 * the values go into an issue, so anything else stops the run instead of being passed on.
 */
export function parse(csv) {
  const lines = String(csv).replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length || fields(lines[0]).join() !== HEADER.join()) throw new Error("The answer is empty or is not the table that was asked for.");
  if (lines.length < 2) throw new Error("The answer has no acts. That cannot be right: the law has been corrected before.");
  const acts = new Map();
  for (const line of lines.slice(1)) {
    const [rel, celex, date, langs, ...more] = fields(line);
    const kind = String(rel).startsWith(RELATION) ? rel.slice(RELATION.length).replace(/_resource_legal$/, "") : "";
    if (more.length || !Object.hasOwn(KINDS, kind) || !/^[1-9CE]\d{4}[A-Z]{1,2}\d{4,5}(R\(\d{2}\))?$/.test(celex)
      || !/^(\d{4}-\d{2}-\d{2})?$/.test(date) || !/^([A-Z]{3}( [A-Z]{3})*)?$/.test(langs)) {
      throw new Error(`The answer has a line that is not understood: ${JSON.stringify(line.slice(0, 120))}`);
    }
    const act = acts.get(celex) ?? { celex, date, kinds: [], langs: [] };
    act.kinds = [...new Set([...act.kinds, kind])].sort((a, b) => Object.keys(KINDS).indexOf(a) - Object.keys(KINDS).indexOf(b));
    act.langs = [...new Set([...act.langs, ...langs.split(" ").filter(Boolean)])].sort();
    act.date ||= date;
    acts.set(celex, act);
  }
  return [...acts.values()];
}

/**
 * `fresh` are the acts that need a look. `other` are corrections that do not touch the English text:
 * they are named in the log, but open no issue. A known act that is missing means the answer is incomplete.
 */
export function compare(acts, known) {
  const numbers = new Set(known.map((act) => act.celex));
  const missing = [...numbers].filter((celex) => !acts.some((act) => act.celex === celex));
  if (missing.length) throw new Error(`The answer does not have ${missing.join(", ")}, which law-watch.json lists. It is incomplete, or the list is wrong.`);
  const unknown = acts.filter((act) => !numbers.has(act.celex));
  // without any language the text is not online yet, so nobody can say that English is untouched
  const foreign = (act) => act.kinds.join() === "corrects" && act.langs.length > 0 && !act.langs.includes("ENG");
  return { fresh: unknown.filter((act) => !foreign(act)), other: unknown.filter(foreign) };
}

const link = (celex) => `https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:${encodeURIComponent(celex).replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`;

/** The issue for one act. Only checked values and fixed words go into it. */
export function issue(act, repo) {
  return {
    title: `law: ${act.celex} ${act.kinds.includes("corrects") ? "corrects" : act.kinds.includes("amends") ? "changes" : "is based on"} the Cyber Resilience Act`,
    body: `The EU's publications office lists an act that is not in \`law-watch.json\`.

- Act: [${act.celex}](${link(act.celex)})
- What it does: ${act.kinds.map((kind) => KINDS[kind]).join(", ")}
- Date of the document: ${act.date || "not given"}
- Languages: ${act.langs.join(", ") || "none online yet"}

### What to do
1. Read it. [SOURCES.md](https://github.com/${repo}/blob/main/SOURCES.md#the-law-and-guidance) says which texts of the page depend on the law.
2. Correct those texts in English and Turkish, or write here why nothing changes.
3. Add the act to \`law-watch.json\` and update \`SOURCES.md\`, then close this issue.

The workflow "Law watch" opened this issue. It only found the act: nobody has read it yet.
`,
  };
}

/** Runs the query. Anything but a table in time is an error. */
export async function ask(law, { fetch = globalThis.fetch, timeout = 60_000 } = {}) {
  const response = await fetch(`${ENDPOINT}?query=${encodeURIComponent(query(law))}`, { headers: { Accept: "text/csv" }, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`The publications office answered ${response.status}.`);
  return parse(await response.text());
}

/** Opens an issue for each act that has none yet, open or closed. Returns the numbers of the acts it opened one for. */
export async function report(acts, { repo, token, fetch = globalThis.fetch }) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? "") || !token) throw new Error("GITHUB_REPOSITORY and GITHUB_TOKEN are needed.");
  const api = async (path, options = {}) => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, { ...options, signal: AbortSignal.timeout(30_000),
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "resilkit-law-watch", ...(options.body ? { "Content-Type": "application/json" } : {}) } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path.split("?")[0]}.`);
    return response.json();
  };
  const titles = [];
  for (let page = 1; acts.length; page++) {
    const found = await api(`issues?state=all&per_page=100&page=${page}`);
    titles.push(...found.map((item) => String(item.title)));
    if (found.length < 100) break;
  }
  const opened = [];
  for (const act of acts) {
    // the number in a title is enough, also when a person opened that issue
    if (titles.some((title) => title.includes(act.celex))) continue;
    await api("issues", { method: "POST", body: JSON.stringify(issue(act, repo)) });
    titles.push(act.celex);
    opened.push(act.celex);
  }
  return opened;
}

/** The acts of a file written by `check`, checked again: the file is input like any other. */
export function fromFile(text) {
  const acts = JSON.parse(text);
  if (!Array.isArray(acts)) throw new Error("The file is not a list of acts.");
  const lines = acts.flatMap((act) => act.kinds.map((kind) => [`${RELATION}${kind}_resource_legal`, act.celex, act.date, act.langs.join(" ")].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")));
  return acts.length ? parse([HEADER.join(","), ...lines].join("\n")) : [];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [command, file] = process.argv.slice(2);
  try {
    if (command === "check") {
      const { law, known } = list();
      const { fresh, other } = compare(await ask(law), known);
      for (const act of other) console.error(`Not for the English text, no issue: ${act.celex} (${act.langs.join(" ")})`);
      console.error(fresh.length ? `New: ${fresh.map((act) => act.celex).join(", ")}` : `Nothing new. ${known.length} acts are known.`);
      console.log(JSON.stringify(fresh));
    } else if (command === "report" && file) {
      const opened = await report(fromFile(readFileSync(file, "utf8")), { repo: process.env.GITHUB_REPOSITORY, token: process.env.GITHUB_TOKEN });
      console.error(opened.length ? `Opened an issue for ${opened.join(", ")}.` : "No new issue.");
    } else {
      throw new Error("Use: node law-watch.mjs check | report <file>");
    }
  } catch (error) {
    console.error(`law-watch failed: ${error.message}`);
    process.exitCode = 1;
  }
}
