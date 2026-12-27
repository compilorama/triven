# Keep the whole content of a post without metadata

## Description

A markdown file without the `---` divider loses its first two characters: `Just text` is published as `st text`. This task keeps the whole content of the post. It solves problem 1 of `issues.md`.

## Expected behavior

- The whole content of a file without a divider is kept in the article and in the excerpt.
- The way metadata is read does not change. An external post that has only metadata and no divider still appears on the homepage with its title, date, URL and excerpt.
- Files with a divider are built as before.

## Scope

- Fix how the content of the post is separated from its metadata, in `src/services/posts.js`.
- Add the use case to the section **Article** of `use-cases.md`.
- Remove problem 1 from `issues.md`.

## Acceptance criteria

- [ ] The article and the excerpt of a post without a divider have its whole content.
- [ ] An external post with only metadata, as in `src/mocks/external-article.md`, keeps the same data on the homepage and in `posts.json`.
- [ ] `use-cases.md` describes the behavior, and `issues.md` no longer has the problem.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

`src/services/posts.test.js` (modified)

- Keep the whole content of a post without a divider, on its page and in its excerpt. This test fails before the fix.
- Keep the data of an external post that has only metadata and no divider.

### Unit

No unit tests: the integration tests cover both cases.

## Dependencies

- [`task-02 — Cover articles and assets with integration tests`](./task-02-article-and-assets-tests.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
