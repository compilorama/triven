const domService = require('./dom');
const articleService = require('./article');
const {
  getExpectedTrivenStylesheetHash,
  createProject,
  runCommand,
  readProjectFile,
  listProjectFiles,
  readMock
} = require('./testing');

describe('Articles Service', () => {
  async function buildArticles(files){
    const directory = createProject(files);
    await runCommand(directory, ['build']);
    return { directory, readArticle: name => readProjectFile(directory, `triven/${name}/index.html`) };
  }

  it('should link back to the root if no languages are given', () => {
    const { article } = articleService.build({ filepath: 'post.md', summary: { lang: 'en-US' }, markdownText: '' });
    expect(article).toContain('<a href="../">See all posts</a>');
  });

  it('should write the complete page of a post', async () => {
    const { readArticle } = await buildArticles({ 'new-year.md': readMock('new-year.md') });
    expect(readArticle('new-year')).toEqual(domService.minifyHTML(`
<!DOCTYPE html>
<html lang="en-US">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5">
    <link rel="stylesheet" href="../a/triven-${getExpectedTrivenStylesheetHash()}.css">
    <title>New year!</title>
    <meta name="description" content="This is a simple description." />
    <meta name="keywords" content="new year, réveillon" />
    <meta name="twitter:card" content="summary">
    <meta property="og:title" content="New year!" />
    <meta property="og:description" content="This is a simple description." />
  </head>
  <body>
    <main class="tn-main">
      <article class="tn-article" itemscope itemtype="http://schema.org/BlogPosting">
        <header class="tn-header">
          <h1 class="tn-post-title">New year!</h1>
          <time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-01-01">
            1/1/2022
          </time>
        </header>
        <p>Happy new year!</p>
        <h2>What to do next</h2>
        <p>I don't know</p>
        <h3>Really?</h3>
        <p>Yes.</p>
        <footer class="tn-footer">
          <a href="../">See all posts</a>
        </footer>
      </article>
    </main>
  </body>
</html>
`.trim()));
  });

  it('should use a default title, the language of the blog and no date if a post does not set them', async () => {
    const { readArticle } = await buildArticles({
      'incomplete.md': readMock('incomplete-metadata.md'),
      'undated.md': '---\n\nThis post has no metadata.'
    });
    const article = readArticle('undated');
    expect(readArticle('incomplete')).toContain('<h1 class="tn-post-title">Untitled</h1>');
    expect(article).toContain('<html lang="en-US">');
    expect(article).toContain('<title>Untitled</title>');
    expect(article).toContain('<h1 class="tn-post-title">Untitled</h1>');
    expect(article).not.toContain('<time');
  });

  it('should use the language set by a post', async () => {
    const { readArticle } = await buildArticles({ 'portuguese.md': readMock('portuguese.md') });
    expect(readArticle('portuguese')).toContain('<html lang="pt-BR">');
  });

  it('should highlight code by language treating unknown languages as plain text', async () => {
    const { readArticle } = await buildArticles({
      'code.md': [
        '---',
        '``` javascript',
        'const name = "Rafael";',
        '```',
        '``` unknown',
        'const other = "value";',
        '```',
        '```',
        'npm install -D @compilorama/triven',
        '```'
      ].join('\n')
    });
    const article = readArticle('code');
    expect(article).toContain([
      '<pre><code class="language-javascript"><span class="hljs-keyword">const</span>',
      ' name = <span class="hljs-string">"Rafael"</span>;\n</code></pre>'
    ].join(''));
    expect(article).toContain('<pre><code class="language-unknown">const other = "value";\n</code></pre>');
    expect(article).toContain('<pre><code>npm install -D @compilorama/triven\n</code></pre>');
  });

  it('should set the social image with an absolute url and its optional alternative text', async () => {
    const { readArticle } = await buildArticles({
      'triven.config.js': 'module.exports = { url: \'https://rafaelcamargo.com/blog\' };',
      'with-alt.md': readMock('social-image-alt-article.md'),
      'without-alt.md': readMock('social-image-article.md'),
      'social-image.png': readMock('social-image.png')
    });
    const url = 'https://rafaelcamargo.com/blog/a/social-image-3c01781393bb06e25f224a87d0d3dbb7.png';
    const tags = `<meta name="twitter:image" content="${url}"><meta property="og:image" content="${url}">`;
    const altTag = '<meta property="og:image:alt" content="The text social image in white on a black background">';
    expect(readArticle('with-alt')).toContain(`${tags}${altTag}`);
    expect(readArticle('without-alt')).toContain(tags);
    expect(readArticle('without-alt')).not.toContain('og:image:alt');
  });

  it('should link back to the homepage', async () => {
    const { readArticle } = await buildArticles({ 'new-year.md': readMock('new-year.md') });
    expect(readArticle('new-year')).toContain('<a href="../">See all posts</a>');
  });

  it('should replace article variables with fixed values and functions that receive the language', async () => {
    const { readArticle } = await buildArticles({
      'triven.config.js': `module.exports = {
        articleVars: {
          regularVar: '<p>123</p>',
          extraSpacedVar: lang => \`<p>\${lang}</p>\`,
          noSpaceVar: '<div>456</div>'
        }
      };`,
      'article-vars.md': readMock('article-vars.md')
    });
    const article = readArticle('article-vars');
    expect(article).toContain('<p>This is a paragraph</p><p>123</p><p>This is another paragraph</p>');
    expect(article).toContain('<h2>This is a heading</h2><p>en-US</p>');
    expect(article).toContain('<div>456</div>');
  });

  it('should tell search engines not to index an unlisted post', async () => {
    const { readArticle } = await buildArticles({
      'unlisted.md': readMock('unlisted.md'),
      'new-year.md': readMock('new-year.md')
    });
    expect(readArticle('unlisted')).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(readArticle('new-year')).not.toContain('name="robots"');
  });

  it('should not write a page for an external post', async () => {
    const { directory } = await buildArticles({ 'external.md': readMock('external-article.md') });
    const [post] = JSON.parse(readProjectFile(directory, 'triven/posts.json'));
    expect(listProjectFiles(directory)).not.toContain('triven/external/index.html');
    expect(post.url).toEqual('https://rafaelcamargo.com/the-pearl-and-the-mussels');
    expect(post.external).toEqual(true);
  });

  it('should link See All Posts to the homepage of the language of the post', async () => {
    const { readArticle } = await buildArticles({
      'new-year.md': readMock('new-year.md'),
      'portuguese.md': readMock('portuguese.md')
    });
    expect(readArticle('new-year')).toContain('<a href="../l/en-US">See all posts</a>');
    expect(readArticle('portuguese')).toContain('<a href="../l/pt-BR">See all posts</a>');
  });


  it('should link See All Posts of an unlisted post to the main homepage if its language has none', async () => {
    const files = {
      'new-year.md': readMock('new-year.md'),
      'portuguese.md': readMock('portuguese.md'),
      'unlisted.md': 'lang: fr\nunlisted: true\n---\nSecret.'
    };
    const relative = await buildArticles(files);
    const based = await buildArticles({ ...files, 'triven.config.js': 'module.exports = { basePath: \'/blog\' };' });
    expect(relative.readArticle('unlisted')).toContain('<a href="../">See all posts</a>');
    expect(relative.readArticle('new-year')).toContain('<a href="../l/en-US">See all posts</a>');
    expect(based.readArticle('unlisted')).toContain('<a href="/blog/">See all posts</a>');
    expect(based.readArticle('new-year')).toContain('<a href="/blog/l/en-US">See all posts</a>');
  });
});
