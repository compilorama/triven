# Use Cases

Public behavior of Triven, as seen by someone who runs `triven` in a project and publishes the generated files. Each item should be covered by an integration test, which runs the CLI and checks the console output or the files written to disk. A single test can cover more than one item.

The tests are split by area: `src/index.test.js` covers the CLI and the build, and the other areas are covered in the suite next to the module responsible for them, such as `src/services/homepage.test.js` for the homepage.

Internal details (which module writes a file, how a cache works) do not belong here.

## CLI

- Show the current version with `-v` or `--version`.
- Show the general help with `-h` or `--help`.
- Show the help of the build command with `build -h` or `build --help`, without building anything.
- Tell that no command was given, pointing to the help.
- Tell that the given command is unknown, pointing to the help.

## Build

- Build the blog with `build`, logging the start and the end of the process.
- Log the success message only after all files have been written.
- Log the failure, and not the success message, and exit with code 1 if some file could not be written.
- Create a demo post dated today, and build the blog with it, if the project has no markdown files.
- Find markdown files in the source directory and its subdirectories, ignoring `node_modules`.

## Configuration

- Build with the default options if there is no `triven.config.js`, telling that they are being used: title `Triven`, language `en-US`, project root as source and `./triven` as output.
- Fail the build, showing the error and writing no files, if `triven.config.js` exists but fails to load. The commands that do not build a blog still work.
- Read posts from a custom `sourceDirectory`.
- Write the blog to a custom `outputDirectory`.
- Use a custom `title` on the homepage and on the feeds.
- Use a custom `lang` as the language of the homepage and of the posts that do not set their own.

## Article

- Write each post to `{post-filename}/index.html`, with its content converted from markdown to HTML.
- Fill title, language, description, keywords and social meta tags from the post metadata.
- Use `Untitled` as title and the blog language if the post does not set them.
- Omit the date if the post does not set it.
- Keep the whole content of a post without a `---` divider line, unless all its lines are metadata.
- Highlight code blocks by language, and treat unknown languages as plain text.
- Set the social image, with an absolute URL, and its optional alternative text.
- Link back to the homepage with "See all posts".
- Replace `articleVars` in the content, with fixed values or functions that receive the language.
- Tell search engines not to index an unlisted post.
- Do not write a page for an external post.

## Homepage

- List the posts from the newest to the oldest, each one with title, date, introduction and link.
- List the posts without a date after all the posts with a date.
- Use the first 340 characters of the post as introduction by default.
- Use the `excerpt` set on the post metadata as introduction.
- Use the post description as introduction if `homepagePostIntroType` is `description`.
- Show HTML tags mentioned in an introduction as code, instead of rendering them.
- Leave unlisted posts out.
- Link an external post to its own URL, opening in a new tab.
- Split the posts in pages of 10, written to `p/{number}/index.html`, with links to newer and older pages.

## Posts list

- Write `posts.json` with the metadata and the excerpt of all posts.
- Use the description as the excerpt of a post that has only metadata and no `---` divider line, or an empty excerpt if it has no description either.

## Multiple languages

- Write only the main homepage if all listed posts have the same language.
- Write the main homepage with all posts, and one homepage per language in `l/{lang}`, if listed posts have more than one language.
- Paginate the homepage of each language separately.
- Show a language menu on the homepages.
- Consider only the languages of listed posts on homepages, feeds and menus.
- Link "See all posts" to the homepage of the language of the post, or to the main homepage if that language has none.
- Mark a post listed on a homepage of another language with its own language.

## Feed

- Write `feed.atom` with absolute URLs if `url` is set.
- Do not write a feed, nor link to it on the homepages, if `url` is not set.
- Leave posts without a date out of the feeds.
- Fill each feed with the 10 newest posts that have a date, or write it without entries if there is none.
- Write one feed per language, besides the main one, if listed posts have more than one language.
- Leave unlisted posts out.
- Link an external post to its own URL.

## Dates and labels

- Format dates as month/day/year for `en-US` and as day/month/year for any other language.
- Format dates with a custom `formatters.date`, which receives the date and the language.
- Replace the default labels with custom `translations`, by language.

## Assets

- Write the base stylesheet, minified and with a hash in its name, and link it on all pages before any other stylesheet.
- Copy relative images and videos of a post to the assets directory, with a hash in their names, and update their references.
- Keep absolute URLs and paths that start at the root untouched.
- Copy the relative assets of a custom template (images, icons, stylesheets, scripts), minifying CSS and JavaScript.

## Custom templates

- Use a custom `article` template.
- Use a custom `homepage` template.
- Place the article footer where the template sets `triven:footer`, or at the end of the article if it does not.
- Replace `templates.vars`, with fixed values or functions that receive the language, regardless of the spaces inside the braces.
- Add the charset and viewport meta tags only if the template does not have them.

## Base path

- Use links relative to each page if `basePath` is not set.
- Start all links of the blog (posts, assets, pages, languages, feeds, "See all posts") at the base path if it is set, with or without a final slash.
- Start all links at the root of the domain if `basePath` is `/`.
