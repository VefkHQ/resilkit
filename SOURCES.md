# Sources

The outside texts that the page depends on. They change, and a wrong text about the
law is worse than none. Last full check: **23 December 2026**.

## The law and guidance

| Source | Version we used | What depends on it | Look again |
| --- | --- | --- | --- |
| [Regulation (EU) 2024/2847](https://eur-lex.europa.eu/eli/reg/2024/2847/oj), also [as one page](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847) | Official Journal of 20 November 2024 | every duty, date and article on the page | every 3 months: [corrections and changes](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:32024R2847), under "Modified by" |
| [Correction of 2 July 2025](https://eur-lex.europa.eu/eli/reg/2024/2847/corrigendum/2025-07-02/oj) | the only correction that changes a text of the page | the sentence about fines for small companies (Art. 64(10)) | together with the law |
| [Commission guidance C/2026/6013](https://eur-lex.europa.eu/eli/C/2026/6013/oj), not binding | 17 November 2026 | products already on sale, when the 24 hours start, what needs no report, when to tell the maker of a component, when a developer for a customer is covered (example 7), how widely to tell users (points 219-221), when the support period starts and what a new version does to it (points 11-15, 128-135), who is a steward and what a steward reports (points 53, 66, 69-84) | every 3 months |
| [Commission page on reporting](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting) | checked 27 December 2026 | the date from which a steward has to report, 11 December 2027 | every 3 months |
| [Implementing Regulation (EU) 2025/2392](https://eur-lex.europa.eu/eli/reg_impl/2025/2392/oj) | 28 November 2025 | the product types of the class question | together with the law |
| [Regulation (EC) No 765/2008](https://eur-lex.europa.eu/eli/reg/2008/765/oj), Annex II | Official Journal of 13 August 2008 | the normal height of the CE mark | once a year |
| [Commission page on the CE mark](https://single-market-economy.ec.europa.eu/single-market/goods/ce-marking_en) | checked 25 December 2026 | the link below the text about the CE mark in the last step | once a year |
| [Commission page on standards](https://digital-strategy.ec.europa.eu/en/policies/cra-standardisation) | checked 24 December 2026 | no harmonised standard listed yet (class I result) and the date in that sentence | every month |

## ENISA and the reporting platform

| Source | Version we used | What depends on it | Look again |
| --- | --- | --- | --- |
| [Glossary of the platform](https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp/cra-srp-glossary2) | 1.8, 21 December 2026 | the six report drafts: field names, `*` marks and length limits; the date under them (`draftsSource`) | every month |
| [Questions about the platform](https://www.enisa.europa.eu/topics/product-security/vulnerability-services/eu-incident-response-and-cyber-crisis-management/single-reporting-platform-srp/frequently-asked-questions) | 17 November 2026 | no voluntary reports yet (question 27) and the date in that sentence (`noReport`), register only when you need to report (9), English only (24), deadlines and date for stewards (7, 29), platform not available (25), the 72-hour counter (26) and the date in that text (`overdue`) | every month |
| [Main page of the platform](https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp) | platform version 1.6, 15 December 2026 | the link on the reporting card | every month: it names new versions of the platform |
| [Advisory on security.txt and disclosure policies](https://www.enisa.europa.eu/sites/default/files/2026-10/Technical%20Advisory%20on%20security.txt%20CVD%20Policies%20and%20Security%20Advisories%20Public%20Consultation.pdf) | draft for consultation, October 2026 | the text of the disclosure policy, the advice to add `security.txt`, the parts of the advisory for a fixed flaw and the advice about CSAF | every month, until the final version is out |

## Standards

| Source | Version we used | What depends on it | Look again |
| --- | --- | --- | --- |
| [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116) | April 2022 | the `security.txt` file | once a year |
| RFC 5545 (iCalendar) | September 2009 | the calendar file | once a year |

## Tools the page links to

| Tool | Version we tried | What depends on it | Look again |
| --- | --- | --- | --- |
| [Syft](https://github.com/anchore/syft) | 1.58.0, 25 December 2026 | the line about it in the item `sbom` (`DUTIES` in `core.js`) | once a year |
| [cdxgen](https://github.com/CycloneDX/cdxgen) | 12.9.3, 25 December 2026 | the line about it in the same item | once a year |
| [Secvisogram](https://github.com/secvisogram/secvisogram) | 2.7.0, 26 December 2026 | the link below the advisory for a fixed flaw | once a year |

## Help for small companies

The card "Where small companies can get help" (`HELP` and `helpUse` in `app.js`). All opened on 26 December 2026. A new
offer has to be official or paid for by the EU, and it has to exist already.

| Source | What we found | Look again |
| --- | --- | --- |
| [Commission page for small companies](https://digital-strategy.ec.europa.eu/en/policies/cra-msmes) | last update 23 November 2026 | every 3 months |
| [Traficom, Finland](https://eservices.traficom.fi/ContactForms/form/Kyberkestavyyssaadoksen-CRA-yhteydenotto?langid=en) | "Ask us about the Cyber Resilience Act"; the form is linked from [its page about the law](https://www.kyberturvallisuuskeskus.fi/en/cyber-resilience-act-cra/cyber-resilience-act-cra) | every 3 months |
| [Business.gov.nl, Netherlands](https://business.gov.nl/amendments/mandatory-cybersecurity-requirements-for-products-cra/) | phone and form of the Netherlands Enterprise Agency (RVO) | every 3 months |
| [INCIBE-CERT, Spain](https://www.incibe.es/en/incibe-cert/about-us/reporting-vulnerabilities-incidents-CRA) | email address for technical questions about the law and the platform | every 3 months |
| [ENISA maturity model](https://www.enisa.europa.eu/publications/sme-cyber-resilience-maturity-assessment-model) | 13 July 2026, table version 1.1 | once a year |
| [ENISA playbook](https://www.enisa.europa.eu/publications/enisa-secure-by-design-and-default-playbook) | 30 July 2026 | once a year |
| [SECURE, second call](https://www.secure4sme.eu/cascade-funding/second-open-call), with its [questions](https://www.secure4sme.eu/faq) | open until 29 January 2027; only companies established in the EU or the EEA whose beneficial owner is a citizen of one of these countries ([guidelines of the call](https://www.secure4sme.eu/document/open?id=129), version 2, page 25) | **on 30 January 2027** |

## Texts that will become wrong

- **"Apply by 29 January 2027"** (`helpUse` in `app.js`): remove SECURE after that day, or
  change the date if there is a new call.
- **"ENISA's platform did not take such reports yet"** (`noReport` in `app.js`): wrong as
  soon as the platform takes voluntary reports. ENISA has announced this without a date.
- **"On 27 December 2026 it was not published"** (`technicalFile()` in `core.js`,
  `techFileKeep` in `app.js`): the simplified form of the technical documentation for micro
  and small enterprises (Art. 33(5)). When the implementing act is out, link to the form and
  say that it replaces the outline for those who choose it. Checked in the list of acts
  based on the law at the Publications Office.
- **"public consultation draft"** (`policy()` in `core.js`, `README.md`, `SECURITY.md`) and
  **"draft advisory"** (footer in `app.js`): when ENISA publishes the final version. The
  link to the PDF changes too.
- **"The drafts are in English, like the platform"** (`draftsHint` in `app.js`): ENISA is
  looking into more languages.
- **The 72-hour counter of the platform** (`overdue` in `app.js`): wrong as soon as ENISA
  changes it. It showed a due date 48 hours after the early warning.
- **Art. 13(4), 31(3) and 32** (`docs` in `core.js`): [Regulation (EU) 2025/327](https://eur-lex.europa.eu/eli/reg/2025/327/oj)
  changes them from 26 March 2027, for health record systems. The page does not mention
  these systems.

- **"we found no harmonised standard"** (`ASSESSMENTS` in `core.js`): wrong as soon as the
  first reference is published in the Official Journal.
- **The classes** (`AREAS` in `core.js`): the Commission can change Annex III and IV.

## What a workflow watches

`law-watch.mjs` runs every Monday (workflow "Law watch"). It asks the EU's publications
office for every act that corrects, changes or is based on the law, and opens an issue for
one that is not in `law-watch.json`. A correction that is not for the English text is only
named in the log of the run. When the service does not answer, the run fails.

It only finds an act; someone has to read it. And it does not see:

- the pages of ENISA and of the Commission, and the tools
- harmonised standards: the decision that lists them can be based on another law,
  Regulation (EU) No 1025/2012
- proposals that are not adopted yet, such as the Digital Omnibus

So every "Look again" in the tables above stays.

## How to check

1. Open each link and compare its version or date with the table.
2. If it changed, read the texts named in the third column again, in English and Turkish.
3. Correct them, or open an issue. Then change the version here.
4. After a full check, change the date at the top, and "Last checked" / "Son kontrol" in
   the footer (`app.js`).
5. For an issue that the workflow opened: when the act is read and the texts are right, add
   it to `law-watch.json` with one line about what it is.

`test/core.test.mjs` fails when the page links to a source that is not listed here,
or when a date that the page repeats differs. It does not open the links.
