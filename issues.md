# Issues

Problems found while listing the [use cases](use-cases.md), to be fixed after the new integration tests are in place. All of them were reproduced by running `triven build` on version 1.9.0. Each fix should come with its own test and, when it defines public behavior, its own item in `use-cases.md`.

## 5. A language that has only unlisted posts gets an empty homepage

- **How to reproduce:** build a blog with a listed post in `en-US` and an unlisted post in `pt-BR`.
- **Current behavior:** `l/pt-BR/index.html` is written with no posts, and the language appears in the language and feed menus.
- **Expected behavior:** languages without listed posts have no homepage and do not appear in the menus. "See all posts" of the unlisted post links to the main homepage.
- **Cause:** `build`, in `src/services/homepage.js`, identifies the languages before removing the unlisted posts.
