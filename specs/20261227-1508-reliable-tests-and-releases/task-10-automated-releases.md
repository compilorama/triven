# Release new versions automatically

## Description

Each version of Triven is created and published by hand. After this task, a push to `master` that passes the checks releases a new version, with its changelog, as in Compy (`@compilorama/compy`).

## Expected behavior

- If the commits pushed to `master` justify a release, semantic-release updates the version and `CHANGELOG.md`, publishes to npm, creates the tag and the GitHub release, and commits the result as `chore(release): <version> [skip ci]`.
- The version follows the default rules of semantic-release, plus `chore` as a patch, as in Compy.
- The first automated release continues from the existing tag `v1.9.0`.
- `npm run release:dry-run` runs the lint and the tests, and shows the next version and its notes, without publishing, committing or creating tags.

## Scope

Included:

- semantic-release and its plugins, configured as in Compy, with `master` as the release branch. References, in the repository `compilorama/compy`: `release.config.cjs`, `release.dry-run.config.cjs`, `scripts/release-dry-run.mjs` and `.circleci/config.yml`.
- The scripts `release` and `release:dry-run`.
- A `release` job in `.circleci/config.yml`, only on `master` and after `format` and `test`, which gets the OIDC token of npm as in Compy.
- CircleCI on Node 22.18.0, required by semantic-release, with the upload of the coverage to Coveralls kept. Dependencies cached with the previous version of Node are not reused.
- `CHANGELOG.md` included in the npm package.

Excluded:

- The checks of Compy that Triven does not have: docs, build and tree shake.
- Entries in the changelog for versions before the first automated release.
- Publishing a version, or running semantic-release without the dry run, during the implementation.

Prerequisites outside the repository, not part of the implementation:

- `GITHUB_TOKEN` is already available in the CircleCI project.
- The maintainer registers the CircleCI pipeline as a trusted publisher of `@compilorama/triven` on npm. As a new registration must complete its first publication within 2 days, it is done right before the merge into `master`. Mention it in the pull request.

## Acceptance criteria

- [ ] `npm run release:dry-run` shows the next version, calculated from `v1.9.0`, and changes nothing in the repository, npm or GitHub.
- [ ] The CircleCI configuration is valid, and its `release` job runs only on `master` and requires `format` and `test`.
- [ ] In the pipeline of the pull request, `format` and `test` pass on Node 22.18.0, the coverage is uploaded, and the `release` job does not run.
- [ ] No npm token is stored in the repository or required by the pipeline.
- [ ] `npm pack --dry-run` includes `CHANGELOG.md` when the file exists, and no release configuration files.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

No tests: the task changes only the release and pipeline configuration. The dry run and the pipeline of the pull request verify it.

### Unit

No tests: there is no new or changed application code.

## Dependencies

- [`task-09 — Publish only the files needed in production`](./task-09-npm-package-contents.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
