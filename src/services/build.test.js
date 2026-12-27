const path = require('path');
const articleService = require('./article');
const assetsService = require('./assets');
const { fileService } = require('./file');
const configService = require('./config');
const domService = require('./dom');
const homepageService = require('./homepage');
const postsService = require('./posts');
const { mockTrivenConfig, getExpectedTrivenStylesheetHash } = require('./testing');
const buildService = require('./build');

describe('Build Service', () => {
  function buildPathToMarkdownMock(filename = 'new-year.md'){
    return path.join(__dirname, `../mocks/${filename}`);
  }

  beforeEach(() => {
    console.log = jest.fn();
    fileService.write = jest.fn(() => Promise.resolve());
    fileService.copySync = jest.fn();
    homepageService.build = jest.fn();
  });

  afterEach(() => {
    assetsService.flushCache();
  });

  it('should optionally use a custom article template', async () => {
    mockTrivenConfig({
      templates: {
        article: './src/mocks/custom-article.html'
      }
    });
    fileService.collect = jest.fn((pattern, onSuccess) => onSuccess([buildPathToMarkdownMock()]));
    const data = domService.minifyHTML(`
<!DOCTYPE html>
<html dir="ltr" lang="en-US">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5">
    <link rel="stylesheet" href="../a/triven-${getExpectedTrivenStylesheetHash()}.css">
    <title>New year!</title>
    <meta name="description" content="This is a simple description.">
    <meta name="keywords" content="new year, réveillon">
    <meta name="twitter:card" content="summary">
    <meta property="og:title" content="New year!">
    <meta property="og:description" content="This is a simple description.">
  </head>
  <body>
    <header>Custom Article Header</header>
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
`.trim());
    const { outputDirectory } = configService.get();
    await buildService.init();
    expect(fileService.write).toHaveBeenCalledWith(`${outputDirectory}/new-year/index.html`, data);
  });

  it('should optionally customize article footer', async () => {
    mockTrivenConfig({
      templates: {
        article: './src/mocks/custom-footer-article.html'
      }
    });
    fileService.collect = jest.fn((pattern, onSuccess) => onSuccess([buildPathToMarkdownMock()]));
    const data = domService.minifyHTML(`
<!DOCTYPE html>
<html dir="ltr" lang="en-US">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5">
    <link rel="stylesheet" href="../a/triven-${getExpectedTrivenStylesheetHash()}.css">
    <title>New year!</title>
    <meta name="description" content="This is a simple description.">
    <meta name="keywords" content="new year, réveillon">
    <meta name="twitter:card" content="summary">
    <meta property="og:title" content="New year!">
    <meta property="og:description" content="This is a simple description.">
  </head>
  <body>
    <header>Wrapping footer</header>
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
      </article>
    </main>
    <div>Content between post and navigation</div>
    <div class="custom-footer">
      <footer class="tn-footer">
        <a href="../">See all posts</a>
      </footer>
    </div>
  </body>
</html>
`.trim());
    const { outputDirectory } = configService.get();
    await buildService.init();
    expect(fileService.write).toHaveBeenCalledWith(`${outputDirectory}/new-year/index.html`, data);
  });

  it('should build homepage', async () => {
    const filepaths = [buildPathToMarkdownMock()];
    fileService.collect = jest.fn((pattern, onSuccess) => onSuccess(filepaths));
    const { outputDirectory } = configService.get();
    const [postData] = postsService.buildData(filepaths);
    const { summary } = articleService.build(postData);
    await buildService.init();
    expect(homepageService.build).toHaveBeenCalledWith([summary], outputDirectory);
  });

  it('should save a JSON containing all post summaries', async () => {
    const filepaths = [buildPathToMarkdownMock()];
    fileService.collect = jest.fn((pattern, onSuccess) => onSuccess(filepaths));
    const { outputDirectory } = configService.get();
    const [postData] = postsService.buildData(filepaths);
    const { summary } = articleService.build(postData);
    await buildService.init();
    expect(fileService.write).toHaveBeenCalledWith(`${outputDirectory}/posts.json`, JSON.stringify([summary]));
  });

  it('should end the build as failed if the markdown files cannot be collected', async () => {
    const error = new Error('Failed to collect');
    fileService.collect = jest.fn((pattern, onSuccess, onError) => onError(error));
    await buildService.init();
    const { exitCode } = process;
    process.exitCode = undefined;
    expect(console.log).toHaveBeenCalledWith(error);
    expect(console.log).not.toHaveBeenCalledWith('Files successfully built!');
    expect(exitCode).toEqual(1);
  });
});
