# Cover homepages, languages and feeds with integration tests

## Description

Protect how readers find the posts of a blog: homepages, pagination, languages and feeds, plus the `posts.json` file. After this task, they are verified in the files that a real build writes, instead of in the arguments passed between modules.

## Expected behavior

The behavior of the library does not change. The items of the sections **Homepage**, **Posts list**, **Multiple languages** and **Feed** of `use-cases.md` are guaranteed by integration tests.

## Scope

Included:

- Integration tests of these four sections, in the suites next to the responsible modules.
- The removal of the unit tests that they replace, considering the suites of `src/services` for `build`, `excerpt`, `feed`, `homepage`, `homepage-href`, `list`, `page`, `page-link`, `posts`, `settings` and `time`.

Excluded:

- Changes in application code. If a test reveals a defect that is not in `issues.md`, report it in the pull request instead of fixing it.
- Tests that establish a behavior described as a problem in `issues.md`: posts without a date in feeds, feed links in a blog without `url`, and languages that have only unlisted posts.
- Links with `basePath`, covered by `task-04`.

Rules for the tests:

- The integration tests run Triven through `src/index.js` with the helpers created in `task-01`, in a clean directory of their own inside `tests-temp`, and check the console output or the files written to disk.
- They do not mock Triven modules, the file system, glob or the loading of the config file. Only the console, the process arguments, the working directory, the exit code and the current date can be controlled.
- When a suite also keeps unit tests, their mocks must not affect its integration tests, in any order of execution.
- Remove a unit test only if what it verifies is also verified by an integration test. Being executed by one is not enough. The pull request lists each removed test and the integration test that replaces it.
- Keep the unit tests of failures, secondary cases and edge cases that the integration tests do not verify, and those of functions that the CLI does not reach.

## Acceptance criteria

- [ ] Every item of the sections **Homepage**, **Posts list**, **Multiple languages** and **Feed** of `use-cases.md` is verified by an integration test.
- [ ] No test expects a behavior described as a problem in `issues.md`.
- [ ] No unit test was removed without an integration test that verifies the same thing, and the pull request lists the replacements.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

Existing tests that verify these use cases through mocks do not count as covering them, because replacing those tests is the purpose of the spec.

`src/services/homepage.test.js` (modified)

- List the posts from the newest to the oldest, with title, date, introduction and link.
- Use the first 340 characters of the post, the `excerpt` of the metadata, or the description as introduction.
- Show HTML tags mentioned in an introduction as code.
- Leave unlisted posts out.
- Link an external post to its own URL, opening in a new tab.
- Split 21 posts in three pages, with the right links to newer and older pages in each one.
- Write only the main homepage for a single language.
- Write the main homepage and one homepage per language, each one paginated separately, for more than one language.
- Mark a post of another language with its own language.

`src/services/settings.test.js` (modified)

- Show the language menu, with links that work from the main homepage and from the homepage of a language.
- Show the feed links of each language in a blog with `url`.

`src/services/article.test.js` (modified)

- Link "See all posts" to the homepage of the language of the post.

`src/services/posts.test.js` (modified)

- Write `posts.json` with the metadata and the excerpt of all posts.

`src/services/feed.test.js` (modified)

- Write the complete feed with absolute URLs, including an external post and leaving out an unlisted one.
- Write one feed per language, besides the main one.
- Do not write a feed without `url`.

### Unit

No new unit tests. The remaining edge cases are already specified by existing unit tests, which are kept when the integration tests do not verify them.

## Dependencies

- [`task-01 — Report the end of the build correctly`](./task-01-reliable-build-end.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
