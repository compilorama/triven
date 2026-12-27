# Cover articles and assets with integration tests

## Description

Protect what a reader sees in a post: its page, its metadata and its assets. Today this is verified through mocks spread over several suites. After this task, it is verified in the files that a real build writes.

## Expected behavior

The behavior of the library does not change. The items of the sections **Article** and **Assets** of `use-cases.md` are guaranteed by integration tests.

## Scope

Included:

- Integration tests of the sections **Article** and **Assets**, in the suites next to the responsible modules.
- The removal of the unit tests that they replace, considering the suites of `src/services` for `article`, `assets`, `build`, `dom`, `excerpt`, `markdown`, `minify`, `posts`, `styles`, `summary` and `template`.

Excluded:

- Changes in application code. If a test reveals a defect that is not in `issues.md`, report it in the pull request instead of fixing it.
- Custom templates, except for their assets.

Rules for the tests:

- The integration tests run Triven through `src/index.js` with the helpers created in `task-01`, in a clean directory of their own inside `tests-temp`, and check the console output or the files written to disk.
- They do not mock Triven modules, the file system, glob or the loading of the config file. Only the console, the process arguments, the working directory, the exit code and the current date can be controlled.
- When a suite also keeps unit tests, their mocks must not affect its integration tests, in any order of execution.
- Remove a unit test only if what it verifies is also verified by an integration test. Being executed by one is not enough. The pull request lists each removed test and the integration test that replaces it.
- Keep the unit tests of failures, secondary cases and edge cases that the integration tests do not verify, and those of functions that the CLI does not reach.

## Acceptance criteria

- [ ] Every item of the sections **Article** and **Assets** of `use-cases.md` is verified by an integration test.
- [ ] One test compares the complete HTML of an article. The others check only what matters to their use case.
- [ ] No unit test was removed without an integration test that verifies the same thing, and the pull request lists the replacements.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

Existing tests that verify these use cases through mocks do not count as covering them, because replacing those tests is the purpose of the spec.

`src/services/article.test.js` (modified)

- Write the complete page of a post, with content, title, language, date, description, keywords and social meta tags.
- Use `Untitled`, the language of the blog and no date if the post does not set them.
- Highlight code by language, and treat an unknown language as plain text.
- Set the social image with an absolute URL, with and without alternative text.
- Link back to the homepage.
- Replace `articleVars` with fixed values and with functions that receive the language.
- Tell search engines not to index an unlisted post.
- Do not write a page for an external post.

`src/services/assets.test.js` (modified)

- Copy the relative images and videos of a post, with a hash in their names and the same content, and update their references.
- Keep absolute URLs and paths that start at the root.
- Copy the images, icons, stylesheets and scripts of a custom template, minifying CSS and JavaScript.

`src/services/styles.test.js` (modified)

- Write the base stylesheet minified, with a hash in its name, and link it on articles and homepages before the other stylesheets.

### Unit

No new unit tests. The remaining edge cases are already specified by existing unit tests, which are kept when the integration tests do not verify them.

## Dependencies

- [`task-01 — Report the end of the build correctly`](./task-01-reliable-build-end.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
