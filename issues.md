# Issues

Problems found while listing the [use cases](use-cases.md), to be fixed after the new integration tests are in place. All of them were reproduced by running `triven build` on version 1.9.0, except for problem 6, reproduced with the sorting function. Each fix should come with its own test and, when it defines public behavior, its own item in `use-cases.md`.

## 1. A post without metadata loses its first two characters

- **How to reproduce:** build a markdown file that has no `---` divider, with the content `Just text without metadata`.
- **Current behavior:** the article and its excerpt show `st text without metadata`.
- **Expected behavior:** the whole content is kept.
- **Cause:** `removeMetadataLines`, in `src/services/posts.js`, slices the content from `indexOf('---') + 3`. Without a divider, `indexOf` returns `-1`, so the slice starts at the third character.

## 2. A post without a date generates an invalid feed

- **How to reproduce:** set `url` in `triven.config.js` and build a post that has no `date`.
- **Current behavior:** the entry of the post in `feed.atom` has `undefinedT00:00:08Z` as `published` and `updated`.
- **Expected behavior:** posts without a date stay out of the feeds, since Atom requires `updated` in every entry. They are still listed on the homepage and in `posts.json`.
- **Cause:** `formatFeedPublicationDate`, in `src/services/feed.js`, does not handle a missing date.

## 3. The RSS link is shown even if there is no feed

- **How to reproduce:** build a blog without setting `url`.
- **Current behavior:** the homepage links to `feed.atom`, which is not generated, so the link is broken.
- **Expected behavior:** the homepage has no feed links if no feed is generated.
- **Cause:** `src/services/settings.js` always builds the feed links, while `src/services/feed.js` only writes the feed if `url` is set.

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

## 6. A post without a date breaks the order of the homepage

- **How to reproduce:** build a blog with four posts, in this order of files: one from 2020, one without a date, one from 2023 and one from 2021.
- **Current behavior:** the homepage lists them as 2020, without a date, 2023 and 2021.
- **Expected behavior:** posts with a date are listed from the newest to the oldest, and posts without a date come after all of them.
- **Cause:** `orderByDateDesc`, in `src/services/homepage.js`, compares a missing date with the others, which gives inconsistent results.
