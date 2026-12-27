# Issues

Problems found while listing the [use cases](use-cases.md), to be fixed after the new integration tests are in place. All of them were reproduced by running `triven build` on version 1.9.0. Each fix should come with its own test and, when it defines public behavior, its own item in `use-cases.md`.

## 4. An error in the config file is reported as a missing file

- **How to reproduce:** build a blog with a syntax error in `triven.config.js`.
- **Current behavior:** Triven logs `Config file not found. Using default config.`, builds the blog with the default options and exits with code 0.
- **Expected behavior:** the build fails with code 1, showing the error of the config file, and writes no files. The default options are used only if the file does not exist.
- **Cause:** `requireConfigFile`, in `src/services/config.js`, treats any error as a missing file.

## 5. A language that has only unlisted posts gets an empty homepage

- **How to reproduce:** build a blog with a listed post in `en-US` and an unlisted post in `pt-BR`.
- **Current behavior:** `l/pt-BR/index.html` is written with no posts, and the language appears in the language and feed menus.
- **Expected behavior:** languages without listed posts have no homepage and do not appear in the menus. "See all posts" of the unlisted post links to the main homepage.
- **Cause:** `build`, in `src/services/homepage.js`, identifies the languages before removing the unlisted posts.
