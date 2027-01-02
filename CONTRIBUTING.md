# Contributing to resilkit

The most useful thing you can do is to tell us that a text is wrong. Use the form
[A text about the law is wrong](https://github.com/VefkHQ/resilkit/issues/new?template=legal-text.yml),
in English or Turkish. You do not need to write code or to be a lawyer.

A security problem does not belong in an issue. See [SECURITY.md](SECURITY.md).

## Run it

You need [Node.js](https://nodejs.org) 24, the version that CI uses. There is nothing to install.

```sh
node --test test/*.test.mjs   # all tests
node build.mjs                # writes dist/resilkit.html
```

A change on `main` goes online at [vefkhq.github.io/resilkit](https://vefkhq.github.io/resilkit/)
as soon as its tests have passed.

The tests of the page itself run in Chrome. They are skipped when Chrome is not
installed, but CI always runs them. Set `CHROME` when it is in an unusual place.

| File | What |
| --- | --- |
| `core.js` | the rules, the duties and the two files, without the page |
| `app.js` | draws the page and holds its texts |
| `facts.js` | the short answers about the law, which can be read without JavaScript |
| `build.mjs` | writes the page as one file, and the Turkish page of the site (`/tr/`) |
| `SOURCES.md` | the outside texts behind the page, and when to check them |
| `test/core.test.mjs` | tests of the rules and the files |
| `test/page.test.mjs` | tests of the page in a real browser |
| `law-watch.mjs`, `law-watch.json` | a weekly workflow that opens an issue when the law is corrected or changed |

## Rules

- **Every change to a duty, a date or an explanation of the law needs a link to the
  text of the law** and the article, in the description of the pull request. If the
  source is guidance, say so: it is not binding.
  If the source or its version is new, update [SOURCES.md](SOURCES.md) too.
- **English and Turkish change together**, and they say the same thing.
- **Nothing is sent or stored.** No requests to a server, no cookies, no browser storage.
- **No packages.** The page has to work when the file is opened from disk.
- A change in behaviour comes with a test.
- Every GitHub Action is pinned to a full commit SHA, with its version in a comment.

## Pull requests

Take an open [issue](https://github.com/VefkHQ/resilkit/issues) and say in a comment
that you are working on it, so that nobody does the same work twice. For a new idea,
open an issue first. A pull request needs green tests and one approval.

Everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
