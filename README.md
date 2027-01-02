# resilkit

**Does the EU Cyber Resilience Act apply to your product, and what do you have to do by when?**
Answer a few questions and leave with a to-do list and files you can use. In English and Turkish.

[![CI](https://github.com/VefkHQ/resilkit/actions/workflows/ci.yml/badge.svg)](https://github.com/VefkHQ/resilkit/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#develop)
[![no answers are sent](https://img.shields.io/badge/answers_sent-none-brightgreen)](#your-answers-stay-with-you)

**[Open the page](https://vefkhq.github.io/resilkit/)** · [Use it](#use-it) · [Sources](#sources) · [Contribute](CONTRIBUTING.md)

<img src="docs/result-en.png" width="720" alt="The result page of resilkit: whether the Cyber Resilience Act seems to apply, and the start of the to-do list.">

> **This is a guide, not legal advice.** Have a lawyer check the policy before you publish it.

## What you get

| You want to know | You get |
| --- | --- |
| Does the law apply to us? | a first answer (probably yes, probably no, or it depends), with the reason and the article |
| What is still missing? | a to-do list, sorted by the date each duty applies from |
| Who can help a small company? | links to official and EU-funded offers |
| Attackers use a flaw in our product, or there is a severe incident. What now? | a card with the deadlines: 24 hours, 72 hours and the final report |
| Who does what when it happens? | a plan for your team, one page to print and fill in by hand |
| What do we write to the authorities? | six drafts with the field names of the ENISA platform |
| What do we tell our users? | a draft message in English and Turkish |
| What do we publish when a flaw is fixed? | a draft advisory in English and Turkish |
| We support an open source project. Do we have duties? | who counts as a steward, and the short list of Art. 24 |
| How do people report a flaw to us? | a draft disclosure policy and a `security.txt` file ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)) |
| What does the EU declaration of conformity look like? | two drafts, full and simplified, to complete after the assessment |
| Where does the CE mark go, and when? | a short answer for software and for devices |
| Until when do we promise security updates? | the end date, a record of the reasons for your technical file and a sentence for buyers |
| What do we have to tell users about the product? | a draft with the nine points of Annex II, in English and Turkish |

The duty to report already applies, since 11 September 2026. Most other duties start on
11 December 2027.

**For** small companies that sell software or devices under their own name in the EU,
also when the company is outside the EU. **Not for** a full compliance project: it does
not write the technical file, and it cannot tell you that your product complies.

## Your answers stay with you

Everything runs in the browser tab. No account, no cookies, no statistics. Your answers are
not sent anywhere, and they are gone when you close the page.

To go on another day, save your answers to a file on your own device and open it on the
page again. The file is read in the browser; nothing goes into browser storage.

GitHub hosts the page and
[logs the IP address of every visitor](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).
To avoid that, download the page and open it from your disk.

## Use it

**[vefkhq.github.io/resilkit](https://vefkhq.github.io/resilkit/)**

In Turkish: **[vefkhq.github.io/resilkit/tr](https://vefkhq.github.io/resilkit/tr/)**. To share the first address in one
language, end it with `#en` or `#tr`.

The title and nine short answers about the law are part of the page itself, so a search engine, or a
reader with scripts off, can read them. The questions need JavaScript.

It also works without the internet: download this repository and open `index.html`. To get
one file that you can send to someone, with [Node.js](https://nodejs.org) 24:

```sh
node build.mjs   # writes dist/resilkit.html
```

## Sources

Every legal duty on the to-do list names its article. The texts behind it:

- [Regulation (EU) 2024/2847](https://eur-lex.europa.eu/eli/reg/2024/2847/oj)
- [Correction of 2 July 2025](https://eur-lex.europa.eu/eli/reg/2024/2847/corrigendum/2025-07-02/oj), which changes Article 64(10)
- [Commission guidance C/2026/6013](https://eur-lex.europa.eu/eli/C/2026/6013/oj), not binding

Is a text about the law wrong?
[Tell us](https://github.com/VefkHQ/resilkit/issues/new?template=legal-text.yml), in English or Turkish.
You do not have to be a lawyer or a developer.

## Develop

No dependencies. `core.js` holds the rules and texts, `app.js` draws the page, and `facts.js`
holds the short answers that `build.mjs` writes into the page. The tests
of the page itself run in Chrome and are skipped when it is not installed.

```sh
node --test test/*.test.mjs
```

A change to a duty or a date needs a link to the text of the law. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## Related

If you need only a policy and `security.txt`, in more languages and with more
options, use the [disclose.io policymaker](https://policymaker.disclose.io).

## License

[MIT](LICENSE). The font in `fonts/` is [DM Sans](https://github.com/googlefonts/dm-fonts), under the
[SIL Open Font License](fonts/OFL.txt). The policy text is adapted from ENISA's CVD policy template (public
consultation draft, October 2026), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
