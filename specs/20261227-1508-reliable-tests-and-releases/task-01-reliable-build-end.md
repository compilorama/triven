# Report the end of the build correctly

## Description

Today the build logs `Files successfully built!` before the files are on disk, and exits with code 0 even if some of them could not be written, so a pipeline can publish an incomplete blog. This task makes the build report its end correctly. As the end of a build becomes something that can be awaited, it also introduces the integration tests, starting with the CLI and the build.

## Expected behavior

- `Files successfully built!` is logged only after all files have been written: pages, feeds, `posts.json`, assets and the base stylesheet.
- If a file cannot be written, the failure is logged with the path of the file, the success message is not logged, and the process exits with code 1. This includes assets that are copied, and the demo post.
- Any other failure during the build, such as an error while collecting the markdown files or a post that references an image that does not exist, also ends the build with code 1, showing the error and without the success message. A build never stays pending.
- The other commands and messages of the CLI do not change.

## Scope

Included:

- The end of the build can be awaited from the CLI entry, without timers or polling.
- Helpers for the integration tests in `src/services/testing.js`: prepare a clean project directory for a case, run a command in it, and read the generated files.
- Each case has its own directory inside `tests-temp`, at the root of the repository, which starts empty. No state of a previous case (config, assets, arguments, working directory, exit code) affects the next one, and suites can run in parallel.
- `tests-temp` ignored by git and by the watch mode of Jest.
- Integration tests of the sections **CLI** and **Build** of `use-cases.md`, in `src/index.test.js`, replacing the current tests that mock the commands.
- The existing tests that depend on the current way the build ends keep their intent, adapted to the new one.
- The removal of the unit tests that these integration tests replace, considering `src/commands/*.test.js`, `src/services/doc.test.js` and `src/services/build.test.js`.

Excluded:

- The problems of `issues.md`.
- Integration tests of the other sections of `use-cases.md`.
- Changes in what happens when another project requires the package: it still runs the command given in the process arguments.

Rules for the tests:

- They run Triven through `src/index.js`, in the same process as Jest, and check the console output or the files written to disk.
- They do not mock Triven modules, the file system, glob or the loading of the config file. Only the console, the process arguments, the working directory, the exit code and the current date can be controlled. To make a write fail, prepare the directory so that it really fails, for example with a file in the place of the output directory.
- Remove a unit test only if what it verifies is also verified by an integration test. Being executed by one is not enough. The pull request lists each removed test and the integration test that replaces it.
- Keep the unit tests of failures, secondary cases and edge cases that the integration tests do not verify, and those of functions that the CLI does not reach.

## Acceptance criteria

- [ ] When the success message is logged, all files of the blog exist on disk with their full content.
- [ ] A build with a file that cannot be written logs the failure with its path, does not log the success message, and exits with code 1.
- [ ] A build that fails for any other reason exits with code 1 and does not log the success message.
- [ ] Every item of the sections **CLI** and **Build** of `use-cases.md` is verified by an integration test.
- [ ] After running the tests, `git status` shows no new or changed files.
- [ ] The integration tests pass in any order.
- [ ] No unit test was removed without an integration test that verifies the same thing, and the pull request lists the replacements.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

`src/index.test.js` (modified). Existing tests that verify these use cases through mocks do not count as covering them, because replacing those tests is the purpose of the spec.

- Show the version with `-v` and `--version`.
- Show the general help with `-h` and `--help`.
- Show the help of the build command with `build -h` and `build --help`, without writing files.
- Tell that no command was given.
- Tell that the command is unknown.
- Build a blog, logging the start and the end, with all files on disk when the success message is logged. The case has enough posts and assets to fail with the current behavior.
- Log the failure and exit with code 1, without the success message, if the files cannot be written.
- Exit with code 1, without the success message, if a post references an image that does not exist.
- Create a demo post dated today, and build the blog with it, if there are no markdown files.
- Find posts in subdirectories, ignoring `node_modules`.

### Unit

`src/services/file.test.js` (modified)

- Report a failure to write a file and a failure to copy a file to the caller, with the path of the file. Existing tests of the replaced callbacks are adapted, not duplicated.

`src/services/build.test.js` (modified)

- End the build as failed if the markdown files cannot be collected.

Reason: an error of glob cannot be produced reliably with real files, and isolating each kind of failure of the disk is cheaper than preparing a project for each one.

## Dependencies

None.

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
