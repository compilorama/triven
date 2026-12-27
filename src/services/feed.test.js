const domService = require('./dom');
const {
  createProject,
  runCommand,
  readProjectFile,
  listProjectFiles,
  mockCurrentDate
} = require('./testing');

describe('Feed Service', () => {
  function buildBlogFiles(config = 'module.exports = { url: \'https://myblog.com\', title: \'My Blog\' };'){
    return {
      'triven.config.js': config,
      'new-year.md': [
        'title: New year!', 'date: 2020-01-01', 'description: It is a new year.', 'keywords: new, year',
        'excerpt: This is an excerpt for the first post', '---'
      ].join('\n'),
      'pearl.md': [
        'title: The pearl and the mussels', 'date: 2021-06-21',
        'externalUrl: https://rafaelcamargo.com/the-pearl-and-the-mussels',
        'excerpt: This is an excerpt for the second post', '---'
      ].join('\n'),
      'perolas.md': ['title: Pérolas', 'date: 2020-05-31', 'lang: pt-BR', 'excerpt: Excerto.', '---'].join('\n'),
      'unlisted.md': ['title: Unlisted', 'date: 2022-03-25', 'unlisted: true', '---'].join('\n')
    };
  }

  function buildEntry({ uri, title, date, excerpt }){
    return `
  <entry>
    <id>${uri}</id>
    <title>${title}</title>
    <link rel="alternate" type="text/html" href="${uri}"/>
    <published>${date}</published>
    <updated>${date}</updated>
    <summary>
      ${excerpt}
    </summary>
  </entry>`;
  }

  function buildFeed(lang, baseUrl, entries){
    return `<?xml version="1.0" encoding="UTF-8"?>
<feed xml:lang="${lang}" xmlns="http://www.w3.org/2005/Atom">
  <id>${baseUrl}/</id>
  <title>My Blog</title>
  <link rel="alternate" type="text/html" href="${baseUrl}/"/>
  <link rel="self" type="application/atom+xml" href="${baseUrl}/feed.atom"/>
  <updated>2024-03-05T12:00:00Z</updated>
  <author>
    <name>My Blog</name>
  </author>${entries.map(buildEntry).join('')}
</feed>`;
  }

  function buildEntries(){
    return {
      newYear: {
        uri: 'https://myblog.com/new-year',
        title: 'New year!',
        date: '2020-01-01T00:00:35Z',
        excerpt: 'This is an excerpt for the first post'
      },
      pearl: {
        uri: 'https://rafaelcamargo.com/the-pearl-and-the-mussels',
        title: 'The pearl and the mussels',
        date: '2021-06-21T00:00:25Z',
        excerpt: 'This is an excerpt for the second post'
      },
      perolas: {
        uri: 'https://myblog.com/perolas',
        title: 'Pérolas',
        date: '2020-05-31T00:00:07Z',
        excerpt: 'Excerto.'
      }
    };
  }

  function getEntryTitles(feed){
    const $ = domService.parseHTMLString(feed);
    return $('entry > title').toArray().map(element => $.html(element));
  }

  async function buildBlog(files){
    mockCurrentDate('2024-03-05T12:00:00.000Z');
    const directory = createProject(files);
    await runCommand(directory, ['build']);
    jest.useRealTimers();
    return directory;
  }

  it('should write a feed with absolute urls including external posts and leaving unlisted ones out', async () => {
    const directory = await buildBlog(buildBlogFiles());
    const { newYear, pearl, perolas } = buildEntries();
    expect(readProjectFile(directory, 'triven/feed.atom'))
      .toEqual(buildFeed('en-US', 'https://myblog.com', [pearl, perolas, newYear]));
  });

  it('should write one feed per language besides the main one', async () => {
    const directory = await buildBlog(buildBlogFiles());
    const { newYear, pearl, perolas } = buildEntries();
    expect(readProjectFile(directory, 'triven/l/en-US/feed.atom'))
      .toEqual(buildFeed('en-US', 'https://myblog.com/l/en-US', [pearl, newYear]));
    expect(readProjectFile(directory, 'triven/l/pt-BR/feed.atom'))
      .toEqual(buildFeed('pt-BR', 'https://myblog.com/l/pt-BR', [perolas]));
  });

  it('should not write a feed if url is not set', async () => {
    const directory = await buildBlog(buildBlogFiles('module.exports = {};'));
    expect(listProjectFiles(directory).filter(path => path.endsWith('feed.atom'))).toEqual([]);
  });

  it('should leave a post without a date out of the feeds keeping it on the homepage and in posts.json', async () => {
    const files = buildBlogFiles();
    const directory = await buildBlog({ ...files, 'undated.md': 'title: Undated\n---' });
    const feeds = ['triven/feed.atom', 'triven/l/en-US/feed.atom'].map(path => readProjectFile(directory, path));
    const titles = JSON.parse(readProjectFile(directory, 'triven/posts.json')).map(post => post.title);
    feeds.forEach(feed => expect(feed).not.toContain('Undated'));
    feeds.forEach(feed => expect(feed).not.toContain('undefined'));
    expect(readProjectFile(directory, 'triven/index.html')).toContain('<a href="undated">Undated</a>');
    expect(titles).toContain('Undated');
  });

  it('should fill the feed with the 10 newest posts that have a date', async () => {
    const posts = Array.from({ length: 12 }, (item, index) => {
      const number = String(index + 1).padStart(2, '0');
      return [
        [`${number}-dated.md`, `title: Dated ${number}\ndate: 2022-01-${number}\n---`],
        [`${number}-undated.md`, `title: Undated ${number}\n---`]
      ];
    }).flat();
    const config = 'module.exports = { url: \'https://myblog.com\' };';
    const directory = await buildBlog({ 'triven.config.js': config, ...Object.fromEntries(posts) });
    const feed = readProjectFile(directory, 'triven/feed.atom');
    expect(getEntryTitles(feed)).toEqual([
      '<title>Dated 12</title>',
      '<title>Dated 11</title>',
      '<title>Dated 10</title>',
      '<title>Dated 09</title>',
      '<title>Dated 08</title>',
      '<title>Dated 07</title>',
      '<title>Dated 06</title>',
      '<title>Dated 05</title>',
      '<title>Dated 04</title>',
      '<title>Dated 03</title>'
    ]);
  });

  it('should write a feed without entries if no post has a date', async () => {
    const directory = await buildBlog({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\', title: \'My Blog\' };',
      'undated.md': 'title: Undated\n---'
    });
    expect(readProjectFile(directory, 'triven/feed.atom')).toEqual(buildFeed('en-US', 'https://myblog.com', []));
  });
});
