# resilkit

A one-page check for small companies that sell software or devices in the EU: does
the [Cyber Resilience Act](https://eur-lex.europa.eu/eli/reg/2024/2847/oj) seem to
apply to you, what is still missing, and what is due when. In English and Turkish.

You get:

- a to-do list with the article behind each item, sorted by the date it applies from
- a card with the reporting deadlines (24 hours, 72 hours, 14 days, one month)
- a draft vulnerability disclosure policy
- a `security.txt` file ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116))

Everything runs in the browser tab. Nothing is sent or stored.

**This is a guide, not legal advice.** Have a lawyer check the policy before you
publish it. Is a text about the law wrong?
[Tell us](https://github.com/VefkHQ/resilkit/issues/new?template=legal-text.yml), in English or Turkish.

## Use

Open `index.html`. To get one file that you can send to someone:

```sh
node build.mjs   # writes dist/resilkit.html
```

## Develop

No dependencies. `core.js` holds the rules and texts, `app.js` draws the page.
The tests of the page itself run in Chrome and are skipped when it is not installed.

```sh
node --test test/*.test.mjs
```

A change to a duty or a date needs a link to the text of the law:

- [Regulation (EU) 2024/2847](https://eur-lex.europa.eu/eli/reg/2024/2847/oj)
- [Correction of 2 July 2025](https://eur-lex.europa.eu/eli/reg/2024/2847/corrigendum/2025-07-02/oj), which changes Article 64(10)
- [Commission guidance C/2026/6013](https://eur-lex.europa.eu/eli/C/2026/6013/oj), not binding

## Related

If you need only a policy and `security.txt`, in more languages and with more
options, use the [disclose.io policymaker](https://policymaker.disclose.io).

## License

[MIT](LICENSE). The font in `fonts/` is [DM Sans](https://github.com/googlefonts/dm-fonts), under the
[SIL Open Font License](fonts/OFL.txt). The policy text is adapted from ENISA's CVD policy template (public
consultation draft, October 2026), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
