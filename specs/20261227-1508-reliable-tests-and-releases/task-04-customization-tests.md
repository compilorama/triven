# Cover customization options with integration tests

## Description

Protect the options that the author of a blog sets in `triven.config.js`: directories, title, language, date format, labels, templates and base path. After this task, they are verified by building real projects with real config files.

## Expected behavior

The behavior of the library does not change. The items of the sections **Configuration**, **Dates and labels**, **Custom templates** and **Base path** of `use-cases.md` are guaranteed by integration tests, which completes the coverage of that file.

## Scope

Included:

- Integration tests of these four sections, in the suites next to the responsible modules.
- The removal of the unit tests that they replace, considering the suites of `src/services` for `article`, `article-date`, `base-path`, `config`, `date`, `homepage-href`, `page`, `page-link`, `settings`, `template` and `translation`.
- A final check that every item of `use-cases.md` is verified by an integration test.

Excluded:

- Changes in application code. If a test reveals a defect that is not in `issues.md`, report it in the pull request instead of fixing it.
- Tests that establish the current behavior of a config file with an error, described as a problem in `issues.md`.

Rules for the tests:

- The integration tests run Triven through `src/index.js` with the helpers created in `task-01`, in a clean directory of their own inside `tests-temp`, and check the console output or the files written to disk.
- They do not mock Triven modules, the file system, glob or the loading of the config file. Only the console, the process arguments, the working directory, the exit code and the current date can be controlled.
- When a suite also keeps unit tests, their mocks must not affect its integration tests, in any order of execution.
- Remove a unit test only if what it verifies is also verified by an integration test. Being executed by one is not enough. The pull request lists each removed test and the integration test that replaces it.
- Keep the unit tests of failures, secondary cases and edge cases that the integration tests do not verify, and those of functions that the CLI does not reach.

## Acceptance criteria

- [ ] Every item of the sections **Configuration**, **Dates and labels**, **Custom templates** and **Base path** of `use-cases.md` is verified by an integration test.
- [ ] The pull request maps each section of `use-cases.md` to the suites that cover it, with no item left out.
- [ ] No unit test was removed without an integration test that verifies the same thing, and the pull request lists the replacements.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

Existing tests that verify these use cases through mocks do not count as covering them, because replacing those tests is the purpose of the spec.

`src/services/config.test.js` (modified)

- Build with the default options, telling it, if there is no config file.
- Read posts from a custom source directory and write the blog to a custom output directory.
- Use a custom title on the homepage and on the feed.
- Use a custom language on the homepage and on the posts that do not set their own.

`src/services/article-date.test.js` (modified)

- Format dates as month/day/year for `en-US` and as day/month/year for another language.
- Format dates with a custom formatter that receives the date and the language, on articles and homepages.

`src/services/translation.test.js` (modified)

- Replace the default labels by language, on articles and homepages.

`src/services/template.test.js` (modified)

- Use custom article and homepage templates.
- Place the footer where the article template sets it, and at the end of the article if it does not.
- Replace `templates.vars` with fixed values and with functions that receive the language, with and without spaces inside the braces.
- Add the charset and viewport meta tags only if the template does not have them.

`src/services/base-path.test.js` (modified)

- Use links relative to each page if there is no base path.
- Start the links of posts, assets, pages, languages, feeds and "See all posts" at the base path, set with and without a final slash.
- Start all links at the root of the domain if the base path is `/`.

### Unit

No new unit tests. The remaining edge cases are already specified by existing unit tests, which are kept when the integration tests do not verify them.

## Dependencies

- [`task-01 — Report the end of the build correctly`](./task-01-reliable-build-end.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
