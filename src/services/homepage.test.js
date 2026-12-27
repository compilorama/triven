const domService = require('./dom');
const {
  getExpectedTrivenStylesheetHash,
  createProject,
  runCommand,
  readProjectFile,
  listProjectFiles,
  readMock
} = require('./testing');

describe('Homepage Service', () => {
  function buildPost(metadata, body = 'Some content.'){
    const lines = Object.entries(metadata).map(([key, value]) => `${key}: ${value}`);
    return [...lines, '', '---', '', body, ''].join('\n');
  }

  function buildPosts(prefix, total, lang){
    const posts = Array.from({ length: total }, (item, index) => {
      const number = String(index + 1).padStart(2, '0');
      const post = buildPost({ title: `${prefix} ${number}`, date: `2022-01-${number}`, ...(lang && { lang }) });
      return [`${prefix.toLowerCase()}-${number}.md`, post];
    });
    return Object.fromEntries(posts);
  }

  async function buildBlog(files){
    const directory = createProject(files);
    await runCommand(directory, ['build']);
    return { directory, readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  function getPostTitles(html){
    const $ = domService.parseHTMLString(html);
    return $('.tn-post-title').toArray().map(element => $.html(element));
  }

  function getIntroductions(html){
    return Array.from(html.matchAll(/<\/header><p>(.*?)<\/p><footer/g), match => match[1]);
  }

  function getPaginationLinks(html){
    const $ = domService.parseHTMLString(html);
    return $('.tn-newer-link, .tn-older-link').toArray().map(element => $.html(element));
  }

  it('should list the posts from the newest to the oldest with title, date, introduction and link', async () => {
    const { readHtmlPage } = await buildBlog({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\' };',
      'a.md': buildPost({ title: 'Oldest', date: '2020-01-01' }, 'First content.'),
      'b.md': buildPost({ title: 'Newest', date: '2021-06-21' }, 'Second content.')
    });
    const buildItem = (href, title, date, formattedDate, introduction) => `
      <li>
        <article itemscope itemtype="http://schema.org/BlogPosting">
          <header class="tn-header">
            <h2 class="tn-post-title"><a href="${href}">${title}</a></h2>
            <time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="${date}">${formattedDate}</time>
          </header>
          <p>${introduction}</p>
          <footer class="tn-footer">
            <a href="${href}" class="tn-read-more-link">
              Read more<span class="tn-screen-reader-only">: ${title}</span>
            </a>
          </footer>
        </article>
      </li>
    `;
    expect(readHtmlPage('/')).toEqual(domService.minifyHTML(`
      <!DOCTYPE html>
      <html lang="en-US">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5">
          <link rel="stylesheet" href="a/triven-${getExpectedTrivenStylesheetHash()}.css">
          <title>Triven</title>
        </head>
        <body>
          <main class="tn-main">
            <ul class="tn-post-list">
              ${buildItem('b', 'Newest', '2021-06-21', '6/21/2021', 'Second content.')}
              ${buildItem('a', 'Oldest', '2020-01-01', '1/1/2020', 'First content.')}
            </ul>
          </main>
          <div class="tn-settings">
            <div class="tn-settings-content">
              <div class="tn-settings-rss-feed">
                <a href="feed.atom">RSS Feed</a>
              </div>
            </div>
          </div>
        </body>
      </html>
    `.trim()));
  });

  it('should introduce a post with its first 340 characters or with the excerpt of its metadata', async () => {
    const { readHtmlPage } = await buildBlog({
      'long.md': buildPost({ date: '2022-01-02' }, readMock('article.html')),
      'custom.md': buildPost({ date: '2022-01-01', excerpt: 'This is an    excerpt.' })
    });
    expect(getIntroductions(readHtmlPage('/'))).toEqual([
      [
        'We all can recognize beauty at the right moment we stand before it. ',
        'That was the certainty that I had the day I visited the world\'s ',
        'largest open-air contemporary art museum. It\'s a garden that could ',
        'be called paradise. Inhotim. Inside the Cosmococa gallery, you lie in ',
        'bed, rest in the hammock, dive in the pool. The five quasi-cinemas -...'
      ].join(''),
      'This is an excerpt.'
    ]);
  });

  it('should introduce a post with its description if the intro type is description', async () => {
    const { readHtmlPage } = await buildBlog({
      'triven.config.js': 'module.exports = { homepagePostIntroType: \'description\' };',
      'post.md': buildPost({ description: 'The description.', excerpt: 'The excerpt.' })
    });
    expect(getIntroductions(readHtmlPage('/'))).toEqual(['The description.']);
  });

  it('should show html tags mentioned in an introduction as code', async () => {
    const { readHtmlPage } = await buildBlog({
      'post.md': buildPost({ excerpt: 'Use the <video> tag.' })
    });
    expect(getIntroductions(readHtmlPage('/'))).toEqual(['Use the <code>&lt;video&gt;</code> tag.']);
  });

  it('should leave unlisted posts out', async () => {
    const { readHtmlPage } = await buildBlog({
      'new-year.md': readMock('new-year.md'),
      'unlisted.md': readMock('unlisted.md')
    });
    expect(getPostTitles(readHtmlPage('/'))).toEqual(['<h2 class="tn-post-title"><a href="new-year">New year!</a></h2>']);
  });

  it('should link an external post to its own url opening in a new tab', async () => {
    const { readHtmlPage } = await buildBlog({ 'external.md': readMock('external-article.md') });
    const link = '<a href="https://rafaelcamargo.com/the-pearl-and-the-mussels" rel="noopener noreferrer" target="_blank"';
    expect(readHtmlPage('/')).toContain(`${link}>The pearl and the mussels</a>`);
    expect(readHtmlPage('/')).toContain(`${link} class="tn-read-more-link">`);
  });

  it('should split the posts in pages of 10 with links to newer and older pages', async () => {
    const { directory, readHtmlPage } = await buildBlog({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\' };',
      ...buildPosts('Post', 21),
      'external.md': buildPost({ title: 'External', date: '2022-01-11', externalUrl: 'https://rafaelcamargo.com' })
    });
    const secondPage = readHtmlPage('/p/2');
    expect(listProjectFiles(`${directory}/triven/p`)).toEqual(['2/index.html', '3/index.html']);
    expect(getPostTitles(readHtmlPage('/')).length).toEqual(10);
    expect(getPostTitles(secondPage).length).toEqual(10);
    expect(getPostTitles(readHtmlPage('/p/3'))).toEqual([
      '<h2 class="tn-post-title"><a href="../../post-02">Post 02</a></h2>',
      '<h2 class="tn-post-title"><a href="../../post-01">Post 01</a></h2>'
    ]);
    expect(getPaginationLinks(readHtmlPage('/'))).toEqual(['<a href="p/2" class="tn-older-link">Older</a>']);
    expect(getPaginationLinks(secondPage)).toEqual([
      '<a href="../../" class="tn-newer-link">Newer</a>',
      '<a href="../3" class="tn-older-link">Older</a>'
    ]);
    expect(getPaginationLinks(readHtmlPage('/p/3'))).toEqual(['<a href="../2" class="tn-newer-link">Newer</a>']);
    expect(secondPage).toContain('<a href="../../post-11">Post 11</a>');
    expect(secondPage).toContain('<a href="https://rafaelcamargo.com" rel="noopener noreferrer" target="_blank">External</a>');
    expect(secondPage).toContain(`href="../../a/triven-${getExpectedTrivenStylesheetHash()}.css"`);
    expect(secondPage).toContain('<a href="../../feed.atom">RSS Feed</a>');
  });

  it('should write only the main homepage if all posts have the same language', async () => {
    const { directory } = await buildBlog(buildPosts('Post', 2));
    expect(listProjectFiles(`${directory}/triven`).filter(path => path.startsWith('l/'))).toEqual([]);
  });

  it('should write the main homepage and one homepage per language paginated separately', async () => {
    const { readHtmlPage } = await buildBlog({
      ...buildPosts('English', 12, 'en-US'),
      ...buildPosts('Portuguese', 11, 'pt-BR')
    });
    expect(getPostTitles(readHtmlPage('/')).length).toEqual(10);
    expect(getPostTitles(readHtmlPage('/p/3')).length).toEqual(3);
    expect(readHtmlPage('/l/pt-BR')).toContain('<html lang="pt-BR">');
    expect(getPostTitles(readHtmlPage('/l/en-US/p/2'))).toEqual([
      '<h2 class="tn-post-title"><a href="../../../../english-02">English 02</a></h2>',
      '<h2 class="tn-post-title"><a href="../../../../english-01">English 01</a></h2>'
    ]);
    expect(getPostTitles(readHtmlPage('/l/pt-BR/p/2'))).toEqual([
      '<h2 class="tn-post-title"><a href="../../../../portuguese-01">Portuguese 01</a></h2>'
    ]);
    expect(getPaginationLinks(readHtmlPage('/l/pt-BR'))).toEqual(['<a href="p/2" class="tn-older-link">Older</a>']);
    expect(getPaginationLinks(readHtmlPage('/l/pt-BR/p/2'))).toEqual(['<a href="../../" class="tn-newer-link">Newer</a>']);
    expect(readHtmlPage('/l/pt-BR')).toContain('<a href="../../portuguese-11">Portuguese 11</a>');
    expect(readHtmlPage('/l/pt-BR/p/2')).toContain('<a href="../../../../portuguese-01">Portuguese 01</a>');
  });

  it('should mark a post listed on a homepage of another language with its own language', async () => {
    const { readHtmlPage } = await buildBlog({
      ...buildPosts('English', 1, 'en-US'),
      ...buildPosts('Portuguese', 1, 'pt-BR')
    });
    const marked = '<article itemscope itemtype="http://schema.org/BlogPosting" lang="pt-BR">';
    expect(readHtmlPage('/')).toContain(marked);
    expect(readHtmlPage('/')).not.toContain('lang="en-US"><header');
    expect(readHtmlPage('/l/pt-BR')).not.toContain(marked);
  });

  it('should list the posts without a date after all the posts with a date across pages', async () => {
    const posts = Array.from({ length: 6 }, (item, index) => {
      const number = index + 1;
      return [
        [`${number}-dated.md`, buildPost({ title: `Dated ${number}`, date: `2022-01-0${number}` })],
        [`${number}-undated.md`, buildPost({ title: `Undated ${number}` })]
      ];
    }).flat();
    const { readHtmlPage } = await buildBlog(Object.fromEntries(posts));
    expect(getPostTitles(readHtmlPage('/'))).toEqual([
      '<h2 class="tn-post-title"><a href="6-dated">Dated 6</a></h2>',
      '<h2 class="tn-post-title"><a href="5-dated">Dated 5</a></h2>',
      '<h2 class="tn-post-title"><a href="4-dated">Dated 4</a></h2>',
      '<h2 class="tn-post-title"><a href="3-dated">Dated 3</a></h2>',
      '<h2 class="tn-post-title"><a href="2-dated">Dated 2</a></h2>',
      '<h2 class="tn-post-title"><a href="1-dated">Dated 1</a></h2>',
      '<h2 class="tn-post-title"><a href="1-undated">Undated 1</a></h2>',
      '<h2 class="tn-post-title"><a href="2-undated">Undated 2</a></h2>',
      '<h2 class="tn-post-title"><a href="3-undated">Undated 3</a></h2>',
      '<h2 class="tn-post-title"><a href="4-undated">Undated 4</a></h2>'
    ]);
    expect(getPostTitles(readHtmlPage('/p/2'))).toEqual([
      '<h2 class="tn-post-title"><a href="../../5-undated">Undated 5</a></h2>',
      '<h2 class="tn-post-title"><a href="../../6-undated">Undated 6</a></h2>'
    ]);
  });

  it('should write only the main homepage and feed if other languages have only unlisted posts', async () => {
    const { directory, readHtmlPage } = await buildBlog({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\' };',
      'english.md': buildPost({ title: 'English' }),
      'french.md': buildPost({ title: 'French', lang: 'fr', unlisted: true })
    });
    const files = listProjectFiles(`${directory}/triven`);
    expect(files.filter(path => path.startsWith('l/'))).toEqual([]);
    expect(files).toEqual(expect.arrayContaining(['feed.atom', 'french/index.html']));
    expect(readHtmlPage('/')).not.toContain('tn-settings-language');
    expect(readHtmlPage('/')).toContain('<a href="feed.atom">RSS Feed</a>');
  });

  it('should leave a language with only unlisted posts out of homepages, feeds and menus', async () => {
    const { directory, readHtmlPage } = await buildBlog({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\' };',
      'english.md': buildPost({ title: 'English' }),
      'portuguese.md': buildPost({ title: 'Portuguese', lang: 'pt-BR' }),
      'french.md': buildPost({ title: 'French', lang: 'fr', unlisted: true })
    });
    expect(listProjectFiles(`${directory}/triven/l`)).toEqual([
      'en-US/feed.atom', 'en-US/index.html', 'pt-BR/feed.atom', 'pt-BR/index.html'
    ]);
    const pages = ['/', '/l/en-US', '/l/pt-BR'].map(pageSlug => readHtmlPage(pageSlug));
    pages.forEach(page => expect(page).toContain('l/pt-BR/feed.atom'));
    pages.forEach(page => expect(page).not.toContain('l/fr'));
  });
});
