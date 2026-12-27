# Report errors of the config file

## Description

If `triven.config.js` has an error, Triven says that the file was not found and builds the blog with the default options, hiding the mistake from the author. After this task, the error is shown and the build fails. It solves problem 4 of `issues.md`.

## Expected behavior

- If the config file exists but fails to load, the original error is shown, no files are written, the success message is not logged, and the process exits with code 1. This includes syntax errors, errors thrown by the file, and a module required by it that does not exist.
- If the config file does not exist, the blog is built with the default options, with the same message as today.
- The commands that do not build a blog, such as `--help` and `--version`, work even if the config file has an error.

## Scope

- Included: the loading of the config file, the use case in the section **Configuration** of `use-cases.md`, and the removal of problem 4 from `issues.md`.
- Excluded: validation of the options of the config file, and changes in where the file is looked for.
- The existing test that expects the default options when the loading throws any error changes: it is valid only for a file that does not exist.

## Acceptance criteria

- [ ] For each kind of error above, the output has the original message, and not `Config file not found`.
- [ ] In these cases, the project directory has the same files as before the build, with no demo post and no output directory.
- [ ] The exit code is 1 in these cases, and 0 in a build without a config file.
- [ ] `use-cases.md` describes the behavior, and `issues.md` no longer has the problem.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

`src/services/config.test.js` (modified)

- Fail with a syntax error in the config file, writing no files.
- Fail with an error thrown by the config file, writing no files.
- Fail if the config file requires a module that does not exist, without treating it as a missing config file.
- Show the version in a project whose config file has an error.

### Unit

No unit tests: the integration tests load real config files with each kind of error, and an existing use case covers the missing file.

## Dependencies

- [`task-04 — Cover customization options with integration tests`](./task-04-customization-tests.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
