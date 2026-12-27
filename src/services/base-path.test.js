const domService = require('./dom');
const {
  getExpectedTrivenStylesheetHash,
  mockTrivenConfig,
  createProject,
  runCommand,
  readProjectFile,
  readMock
} = require('./testing');
const basePathService = require('./base-path');

describe('Base Path Service', () => {
  function buildPosts(lang, year, total){
    const posts = Array.from({ length: total }, (item, index) => {
      const number = String(index + 1).padStart(2, '0');
      const content = `title: Post ${number}\ndate: ${year}-01-${number}\nlang: ${lang}\n\n---\n\n![logo](./logo.png)`;
      return [`${lang}-${number}.md`, content];
    });
    return Object.fromEntries(posts);
  }

  async function buildBlog(basePath){
    const config = { url: 'https://myblog.com', ...(basePath && { basePath }) };
    const directory = createProject({
      'triven.config.js': `module.exports = ${JSON.stringify(config)};`,
      'logo.png': readMock('logo.png'),
      ...buildPosts('en-US', 2022, 21),
      ...buildPosts('pt-BR', 2021, 11)
    });
    await runCommand(directory, ['build']);
    return { readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  function getElements(html, selector){
    const $ = domService.parseHTMLString(html);
    return $(selector).toArray().map(element => $.html(element));
  }

  function getPageLinks(html){
    return getElements(html, 'a');
  }

  function getPageAssets(html){
    return getElements(html, 'link, img');
  }

  afterEach(() => {
    mockTrivenConfig({});
  });

  it('should build a prefix from a base path with more than one segment', () => {
    mockTrivenConfig({ basePath: '/company/blog' });
    expect(basePathService.getPrefix()).toEqual('/company/blog/');
  });

  it('should use links relative to each page if there is no base path', async () => {
    const { readHtmlPage } = await buildBlog();
    expect(getPageAssets(readHtmlPage('/en-US-01'))).toEqual([
      `<link rel="stylesheet" href="../a/triven-${getExpectedTrivenStylesheetHash()}.css">`,
      '<img src="../a/logo-6b9a255106bdd43bf460d7a8e484903b.png" alt="logo">'
    ]);
    expect(getPageLinks(readHtmlPage('/en-US-01'))).toEqual(['<a href="../l/en-US">See all posts</a>']);
    expect(getPageLinks(readHtmlPage('/'))).toEqual(expect.arrayContaining([
      '<a href="en-US-21">Post 21</a>',
      '<a href="p/2" class="tn-older-link">Older</a>',
      '<a href="l/pt-BR/">Português BR</a>',
      '<a href="l/pt-BR/feed.atom">Português BR</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/p/2'))).toEqual(expect.arrayContaining([
      '<a href="../../en-US-11">Post 11</a>',
      '<a href="../../" class="tn-newer-link">Newer</a>',
      '<a href="../3" class="tn-older-link">Older</a>',
      '<a href="../../feed.atom">Multi-language</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/l/pt-BR'))).toEqual(expect.arrayContaining([
      '<a href="../../pt-BR-11">Post 11</a>',
      '<a href="p/2" class="tn-older-link">Older</a>',
      '<a href="../../l/en-US/">English US</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/l/pt-BR/p/2'))).toEqual(expect.arrayContaining([
      '<a href="../../../../pt-BR-01">Post 01</a>',
      '<a href="../../" class="tn-newer-link">Newer</a>'
    ]));
  });

  it.each(['/blog', '/blog/'])('should start all links at the base path if it is set as %s', async basePath => {
    const { readHtmlPage } = await buildBlog(basePath);
    const pageSlugs = ['/en-US-01', '/', '/p/2', '/p/3', '/l/en-US', '/l/en-US/p/2'];
    const links = pageSlugs.flatMap(pageSlug => getPageLinks(readHtmlPage(pageSlug)));
    expect(links.filter(link => !link.startsWith('<a href="/blog/'))).toEqual([]);
    expect(getPageAssets(readHtmlPage('/en-US-01'))).toEqual([
      `<link rel="stylesheet" href="/blog/a/triven-${getExpectedTrivenStylesheetHash()}.css">`,
      '<img src="/blog/a/logo-6b9a255106bdd43bf460d7a8e484903b.png" alt="logo">'
    ]);
    expect(getPageLinks(readHtmlPage('/en-US-01'))).toEqual(['<a href="/blog/l/en-US">See all posts</a>']);
    expect(getPageLinks(readHtmlPage('/'))).toEqual(expect.arrayContaining([
      '<a href="/blog/en-US-21">Post 21</a>',
      '<a href="/blog/p/2" class="tn-older-link">Older</a>',
      '<a href="/blog/">Multi-language</a>',
      '<a href="/blog/l/pt-BR/">Português BR</a>',
      '<a href="/blog/feed.atom">Multi-language</a>',
      '<a href="/blog/l/pt-BR/feed.atom">Português BR</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/p/2'))).toEqual(expect.arrayContaining([
      '<a href="/blog/en-US-11">Post 11</a>',
      '<a href="/blog/" class="tn-newer-link">Newer</a>',
      '<a href="/blog/p/3" class="tn-older-link">Older</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/p/3'))).toEqual(expect.arrayContaining([
      '<a href="/blog/p/2" class="tn-newer-link">Newer</a>',
      '<a href="/blog/p/4" class="tn-older-link">Older</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/l/en-US'))).toEqual(expect.arrayContaining([
      '<a href="/blog/l/en-US/p/2" class="tn-older-link">Older</a>',
      '<a href="/blog/l/en-US/">English US</a>'
    ]));
    expect(getPageLinks(readHtmlPage('/l/en-US/p/2'))).toEqual(expect.arrayContaining([
      '<a href="/blog/l/en-US/" class="tn-newer-link">Newer</a>',
      '<a href="/blog/l/en-US/p/3" class="tn-older-link">Older</a>'
    ]));
  });

  it('should start all links at the root of the domain if the base path is a slash', async () => {
    const { readHtmlPage } = await buildBlog('/');
    expect(getPageAssets(readHtmlPage('/en-US-01'))).toEqual([
      `<link rel="stylesheet" href="/a/triven-${getExpectedTrivenStylesheetHash()}.css">`,
      '<img src="/a/logo-6b9a255106bdd43bf460d7a8e484903b.png" alt="logo">'
    ]);
    expect(getPageLinks(readHtmlPage('/en-US-01'))).toEqual(['<a href="/l/en-US">See all posts</a>']);
    expect(getPageLinks(readHtmlPage('/p/2'))).toEqual(expect.arrayContaining([
      '<a href="/en-US-11">Post 11</a>',
      '<a href="/" class="tn-newer-link">Newer</a>',
      '<a href="/p/3" class="tn-older-link">Older</a>',
      '<a href="/l/pt-BR/">Português BR</a>',
      '<a href="/feed.atom">Multi-language</a>'
    ]));
  });
});
