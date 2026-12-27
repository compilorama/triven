# Handle posts without a date and link only to existing feeds

## Description

A post without a date makes the feed invalid, with `undefinedT00:00:08Z` as its date, and a blog without `url` links to a feed that does not exist. A post without a date also breaks the order of the homepages, listing older posts before newer ones. After this task, feeds are valid and linked only when they exist, and the homepages are always in order. It solves problems 2, 3 and 6 of `issues.md`.

## Expected behavior

- A post without a date stays out of all feeds. It is still listed on the homepages and in `posts.json`.
- A post without a date does not take the place of another one: a feed has the 10 newest listed posts that have a date, from the newest to the oldest.
- If no post has a date, the feed is written without entries.
- On all homepages, posts with a date are listed from the newest to the oldest, and posts without a date come after all of them, including across pages.
- If `url` is not set, the homepages have no feed links, neither the single link nor the list of links by language. The language menu is not affected.
- If `url` is set, the feed links stay as they are.

## Scope

- Included: the selection of the posts of the feeds, the order of the posts on the homepages, the feed links of the homepages, the use cases in the sections **Feed** and **Homepage** of `use-cases.md`, and the removal of problems 2, 3 and 6 from `issues.md`.
- Excluded: the visual style of the settings area.
- The existing tests that expect feed links keep their intent: they set `url` first. The existing expectations of a feed link in a blog without `url` change to its absence.

## Acceptance criteria

- [ ] No feed has `undefined` in its content.
- [ ] With more than 10 listed posts, some of them without a date, the feed has the 10 newest ones that have a date.
- [ ] The order of the posts with a date does not depend on the presence, the number or the file names of posts without a date.
- [ ] The homepages of a blog without `url` do not mention `feed.atom`, with one or more languages.
- [ ] `use-cases.md` describes the behaviors, and `issues.md` no longer has the three problems.
- [ ] `npm run format` and `npm test -- --coverage` pass, respecting the coverage threshold and the ESLint limits already configured, without exceptions for the suites.

## Testing requirements

### Integration

`src/services/feed.test.js` (modified)

- Leave a post without a date out of the main feed and of the feed of its language, keeping it on the homepage and in `posts.json`.
- Fill the feed with the 10 newest dated posts when there are undated ones among them.
- Write a feed without entries if no post has a date.

`src/services/homepage.test.js` (modified)

- List posts with a date from the newest to the oldest, followed by the posts without a date, when the files of both are interleaved and span more than one page. This test fails before the fix.

`src/services/settings.test.js` (modified)

- Show no feed links in a blog without `url`, with one language and with more than one, keeping the language menu in the second case.

### Unit

No unit tests: the integration tests cover all cases.

## Dependencies

- [`task-03 — Cover homepages, languages and feeds with integration tests`](./task-03-homepage-languages-and-feed-tests.md)
- [`task-04 — Cover customization options with integration tests`](./task-04-customization-tests.md)

## Skills

Before writing any line of code, or starting any study, research or discovery related to this task, read each of the Skills listed in this section and, when implementing the solution, RIGOROUSLY follow the instructions in the respective Skill.

The skills live in the repository `rafaelcamargo/llmon`:

- [p-javascript](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-javascript/SKILL.md)
- [p-testing](https://github.com/rafaelcamargo/llmon/blob/main/SKILLS/p-testing/SKILL.md)
