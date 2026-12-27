# Publish only the files needed in production

## Description

The npm package has no list of files, so it includes tests, mocks with images and videos, and any document added to the repository. After this task, who installs Triven downloads only what is needed to run it.

## Expected behavior

- The package has the source files used in production, including the help texts, templates, styles and constants, plus `package.json`, `README.md` and `CHANGELOG.md` (when it exists).
- Tests, test helpers (such as `src/services/testing.js`), mocks, specs, `use-cases.md` and the configuration files of the repository stay out.
- Triven works as before when installed from the package.

## Scope

- Included: the definition of the contents of the package.
- Excluded: moving or renaming source files, changes in dependencies, and the publication of a version.

## Acceptance criteria

- [ ] `npm pack --dry-run` lists none of the files that should stay out.
- [ ] Triven installed from the packed file in an empty project, outside the repository, runs `triven build` (creating the demo post and the blog), `triven --help` and `triven --version` successfully.
- [ ] The pull request shows the number of files and the size of the package before and after.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

No tests: the task changes only the packaging configuration, and the composition of the package is not something that the suite runs. The installation of the packed file, in the acceptance criteria, verifies it from end to end.

### Unit

No tests: there is no new or changed application code.

## Dependencies

None.

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
