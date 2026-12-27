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
      const content = `date: ${year}-01-${number}\nlang: ${lang}\n\n---\n\n![logo](./logo.png)`;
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
    return page => {
      const html = readProjectFile(directory, `triven/${page}index.html`);
      return Array.from(html.matchAll(/ (?:href|src)="([^"]*)"/g), match => match[1]);
    };
  }

  function buildAssets(prefix){
    return [
      `${prefix}a/triven-${getExpectedTrivenStylesheetHash()}.css`,
      `${prefix}a/logo-6b9a255106bdd43bf460d7a8e484903b.png`
    ];
  }

  afterEach(() => {
    mockTrivenConfig({});
  });

  it('should build a prefix from a base path with more than one segment', () => {
    mockTrivenConfig({ basePath: '/company/blog' });
    expect(basePathService.getPrefix()).toEqual('/company/blog/');
  });

  it('should use links relative to each page if there is no base path', async () => {
    const readLinks = await buildBlog();
    const [stylesheet, logo] = buildAssets('../');
    expect(readLinks('en-US-01/')).toEqual([stylesheet, logo, '../l/en-US']);
    expect(readLinks('')).toEqual(expect.arrayContaining(['en-US-21', 'p/2', 'l/pt-BR/', 'l/pt-BR/feed.atom']));
    expect(readLinks('p/2/')).toEqual(expect.arrayContaining(['../../en-US-11', '../../', '../3', '../../feed.atom']));
    expect(readLinks('l/pt-BR/')).toEqual(expect.arrayContaining(['../../pt-BR-11', 'p/2', '../../l/en-US/']));
    expect(readLinks('l/pt-BR/p/2/')).toEqual(expect.arrayContaining(['../../../../pt-BR-01', '../../']));
  });

  it('should start all links at the base path set with or without a final slash', async () => {
    const withoutSlash = await buildBlog('/blog');
    const pages = ['en-US-01/', '', 'p/2/', 'p/3/', 'l/en-US/', 'l/en-US/p/2/'];
    const links = pages.map(withoutSlash);
    const withSlash = await buildBlog('/blog/');
    const [article, homepage, secondPage, thirdPage, english, englishSecondPage] = links;
    const [stylesheet, logo] = buildAssets('/blog/');
    expect(pages.map(withSlash)).toEqual(links);
    expect(links.flat().filter(link => !link.startsWith('/blog/'))).toEqual([]);
    expect(article).toEqual([stylesheet, logo, '/blog/l/en-US']);
    expect(homepage).toEqual(expect.arrayContaining([
      '/blog/en-US-21', '/blog/p/2', '/blog/', '/blog/l/pt-BR/', '/blog/feed.atom', '/blog/l/pt-BR/feed.atom'
    ]));
    expect(secondPage).toEqual(expect.arrayContaining(['/blog/en-US-11', '/blog/', '/blog/p/3']));
    expect(thirdPage).toEqual(expect.arrayContaining(['/blog/p/2', '/blog/p/4']));
    expect(english).toEqual(expect.arrayContaining(['/blog/l/en-US/p/2', '/blog/l/en-US/']));
    expect(englishSecondPage).toEqual(expect.arrayContaining(['/blog/l/en-US/', '/blog/l/en-US/p/3']));
  });

  it('should start all links at the root of the domain if the base path is a slash', async () => {
    const readLinks = await buildBlog('/');
    const [stylesheet, logo] = buildAssets('/');
    expect(readLinks('en-US-01/')).toEqual([stylesheet, logo, '/l/en-US']);
    expect(readLinks('p/2/')).toEqual(expect.arrayContaining(['/en-US-11', '/', '/p/3', '/l/pt-BR/', '/feed.atom']));
  });
});
