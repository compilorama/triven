# Consider only the languages of listed posts

## Description

A language that has only unlisted posts gets an empty homepage and appears in the menus, which reveals posts that should be hard to find and takes readers to an empty list. After this task, only listed posts define the languages of the blog. It solves problem 5, the last remaining one of `issues.md`.

## Expected behavior

- Only the languages of listed posts count to decide whether the blog has more than one language, which homepages and feeds by language are written, and which languages appear in the menus.
- With listed posts in a single language, only the main homepage and the main feed are written, even if there are unlisted posts in other languages.
- The page of an unlisted post is still written, and the post is still in `posts.json`.
- "See all posts" links to the homepage of the language of the post if that homepage exists. Otherwise, it links to the main homepage, respecting `basePath`.
- An external post counts as a listed post, unless it is unlisted.

## Scope

- Included: the identification of the languages of the blog, used by articles, homepages, menus and feeds, the use cases in the section **Multiple languages** of `use-cases.md`, and the deletion of `issues.md`.
- Excluded: changes in `posts.json`.

## Acceptance criteria

- [ ] With listed posts in `en-US` and an unlisted one in `pt-BR`, the directory `l` is not written, there is no language menu, and "See all posts" of all posts links to the main homepage.
- [ ] With listed posts in `en-US` and `pt-BR` and an unlisted one in `fr`, only the first two languages have homepages, feeds and menu items, and "See all posts" of the `fr` post links to the main homepage.
- [ ] No "See all posts" link points to a page that was not written.
- [ ] `use-cases.md` describes the behavior, and `issues.md` no longer exists in the repository.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

`src/services/homepage.test.js` (modified)

- Write only the main homepage and feed if the other languages have only unlisted posts.
- Leave a language that has only unlisted posts out of the homepages, feeds and menus of a blog with more than one listed language.

`src/services/article.test.js` (modified)

- Link "See all posts" of an unlisted post to the main homepage if its language has no homepage, with and without `basePath`.

### Unit

No unit tests: the integration tests cover all cases.

## Dependencies

- [`task-05 — Keep the whole content of a post without metadata`](./task-05-post-without-metadata.md)
- [`task-06 — Handle posts without a date and link only to existing feeds`](./task-06-undated-posts-and-feed-links.md)
- [`task-07 — Report errors of the config file`](./task-07-config-file-errors.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
