# Reliable tests, build fixes and automated releases

## Description

Most tests of Triven check internal details, such as whether a module called `fileService.write` with some arguments. The public behavior is spread over many unit tests full of mocks, so refactoring breaks tests without breaking the library, and no test proves that a build works from end to end.

While the public behavior was being listed, some defects were found: the build announces success before the files are written, exits with code 0 when a write fails, and has the six problems described in `issues.md`. Releases are also manual, unlike in Compy (`@compilorama/compy`), which uses semantic-release.

This spec has three blocks, to be delivered in this order:

- **A. Tests**: integration tests that run Triven as a user does, supported by a build that reports its end correctly.
- **B. Issues**: the fix of the six problems in `issues.md`.
- **C. Releases**: semantic-release, following the setup of Compy.

## Expected behavior

### A. Tests

**End of the build**

- `Files successfully built!` is logged only after all files of the blog have been written, including the assets and the base stylesheet.
- If any file cannot be written, the failure is logged with the path of the file, the success message is not logged, and the process exits with code 1.
- The end of a build can be awaited by the tests, without timers or polling.

**Integration tests**

- They run Triven through its CLI entry (`src/index.js`), in the same process as Jest so that coverage is measured, inside a real project directory. They check the console output and the files written to disk.
- They do not mock Triven modules, the file system, glob or the loading of the config file. Only the console, the process arguments, the working directory, the exit code and the current date can be controlled by the tests.
- Each case runs in its own directory inside `tests-temp`, at the root of the repository. The directory starts empty, and no state of a previous case (config, assets, files) affects the next one. Suites can run in parallel.
- `tests-temp` is ignored by git, and writing to it does not trigger new runs in the watch mode of Jest.
- `src/index.test.js` covers the CLI and the build. The integration tests of the other areas of `use-cases.md` live in the suite next to the module responsible for the area. For example, the use cases of the homepage are covered in `src/services/homepage.test.js`, next to `homepage.js`. There is no separate directory for integration tests.
- The suite of a module can have both integration tests and the unit tests that are still needed. The mocks of the unit tests must not affect the integration tests of the same suite.
- All suites respect the ESLint limits of the repository, without exceptions for them.

**Unit tests**

- A unit test is removed only if what it verifies is also verified by an integration test. Being executed by one, which is what coverage measures, is not enough.
- Unit tests of failure handling, secondary cases and edge cases that the integration tests do not verify are kept.

### B. Issues

`issues.md` describes how to reproduce each problem and its cause. The expected behavior is:

1. **Post without metadata**: the whole content of a file without the `---` divider is kept in the article and in the excerpt. The way metadata is read does not change, so an external post that has only metadata and no divider keeps working.
2. **Post without a date**: it stays out of all feeds, and is still listed on the homepages and in `posts.json`.
3. **Feed links without a feed**: if `url` is not set, the homepages have no feed links, neither the single link nor the list of links by language.
4. **Error in the config file**: if `triven.config.js` exists but fails to load, the build shows the original error, writes no files and exits with code 1. This includes syntax errors, errors thrown by the file and a missing module required by it. The default options are used only if the file does not exist.
5. **Language with only unlisted posts**: only the languages of listed posts count to decide whether the blog has more than one language, which homepages and feeds by language are written, and which languages appear in the menus. "See all posts" of an unlisted post whose language has no homepage links to the main homepage, respecting `basePath`. The page of the unlisted post is still written.
6. **Order of posts without a date**: on the homepages, posts with a date are always listed from the newest to the oldest, and posts without a date come after all of them.

After the six fixes, `issues.md` is deleted.

### C. Releases

- A push to `master` that passes all checks in CircleCI releases a new version, if its commits justify one: updates the version and `CHANGELOG.md`, publishes to npm, creates the tag and the GitHub release, and commits the result as `chore(release): <version> [skip ci]`.
- The version follows the commit types with the rules of Compy: the defaults of semantic-release, plus `chore` as a patch.
- The first automated release continues from the existing tag `v1.9.0`.
- The `release` job runs only on `master`, after `format` and `test` pass.
- npm is accessed through trusted publishing (OIDC), as in Compy, with no npm token stored.
- CircleCI runs on Node 22.18.0, the version used by Compy, because semantic-release does not support the current 18.19.0. The upload of the coverage to Coveralls is kept.
- The npm package has only what Triven needs to run in production, plus `package.json`, `README.md` and `CHANGELOG.md`. Tests, test helpers (such as `src/services/testing.js`), mocks, specs, `use-cases.md` and configuration files of the repository stay out.
- `npm run release:dry-run` runs the checks of the repository and shows the next version and its notes, without publishing, committing or creating tags.

**Prerequisites outside the repository**, to be done by the maintainer before the release job reaches `master`:

- Register the CircleCI pipeline of the repository as a trusted publisher of `@compilorama/triven` on npm.
- Make a GitHub token that can push to the repository and create releases available to the CircleCI project.

## Acceptance criteria

### A. Tests

- [ ] When the success message is logged, all files of the blog exist on disk with their full content.
- [ ] A build with a file that cannot be written logs the failure, does not log the success message, and exits with code 1.
- [ ] Every item of `use-cases.md` is verified by at least one integration test.
- [ ] The integration tests follow the rules above on mocks, and run with a clean directory per case in `tests-temp`.
- [ ] After a run of the tests, `git status` shows no new or changed files.
- [ ] The integration tests pass in any order and when each suite runs alone.
- [ ] Each removed unit test has its verification present in an integration test, and the pull request lists which one replaces it.

### B. Issues

- [ ] Each of the six problems has an integration test that fails before its fix and passes after it.
- [ ] `use-cases.md` has items that describe the public behavior defined by the six fixes.
- [ ] `issues.md` no longer exists in the repository.

### C. Releases

- [ ] `npm run release:dry-run` shows the next version without changing the repository, npm or GitHub.
- [ ] The CircleCI configuration has a `release` job restricted to `master` that requires `format` and `test`.
- [ ] `npm pack --dry-run` lists no tests, test helpers, mocks, specs or repository configuration files.
- [ ] Triven installed from the packed file in an empty project runs `triven build`, `triven --help` and `triven --version` successfully.
- [ ] No npm token is stored in the repository or required by the pipeline.

### All blocks

- [ ] Every new use case has automated tests.
- [ ] Tests and lint pass, respecting the coverage threshold already defined in `jest.config.js`.

## References

- `use-cases.md`: public behavior to be covered by the integration tests.
- `issues.md`: reproduction and cause of the six problems, until it is deleted by block B.
- `README.md`: public documentation of the options and metadata.
- `src/index.js`: CLI entry.
- `src/services/build.js`, `src/services/file.js`: build flow and access to the disk.
- `jest.config.js`, `.eslintrc`, `.circleci/config.yml`: current test, lint and CI configuration.
- [`release.config.cjs`](https://github.com/compilorama/compy/blob/main/release.config.cjs), [`release.dry-run.config.cjs`](https://github.com/compilorama/compy/blob/main/release.dry-run.config.cjs) and [`.circleci/config.yml`](https://github.com/compilorama/compy/blob/main/.circleci/config.yml) of Compy: reference for block C.
