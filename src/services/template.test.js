const templateService = require('./template');
const { createProject, runCommand, readProjectFile, readMock } = require('./testing');

describe('Template Service', () => {
  async function buildBlog(templates, files = {}){
    const mocks = Object.values(templates).filter(value => typeof value === 'string');
    const directory = createProject({
      'triven.config.js': `module.exports = { templates: ${JSON.stringify(templates)} };`,
      'new-year.md': readMock('new-year.md'),
      ...Object.fromEntries(mocks.map(mock => [mock, readMock(mock.replace('./', ''))])),
      ...files
    });
    await runCommand(directory, ['build']);
    return { readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  it('should get the default templates if no options are given', () => {
    expect(templateService.getArticleTemplate()).toContain('{{ triven:article }}');
    expect(templateService.getHomepageTemplate()).toContain('{{ triven:posts }}');
  });

  it('should use custom article and homepage templates', async () => {
    const { readHtmlPage } = await buildBlog({ article: './custom-article.html', homepage: './custom-homepage.html' });
    expect(readHtmlPage('/new-year')).toContain('<html dir="ltr" lang="en-US">');
    expect(readHtmlPage('/new-year')).toContain('<body><header>Custom Article Header</header><main class="tn-main">');
    expect(readHtmlPage('/')).toContain('<body><h1>My Custom Homepage Title</h1><main class="tn-main">');
  });

  it('should place the article footer where the article template sets it', async () => {
    const { readHtmlPage } = await buildBlog({ article: './custom-footer-article.html' });
    expect(readHtmlPage('/new-year')).toContain([
      '</article></main><div>Content between post and navigation</div>',
      '<div class="custom-footer"><footer class="tn-footer"><a href="../">See all posts</a></footer></div>'
    ].join(''));
  });

  it('should place the article footer at the end of the article if the template does not set it', async () => {
    const { readHtmlPage } = await buildBlog({ article: './custom-article.html' });
    expect(readHtmlPage('/new-year'))
      .toContain('<footer class="tn-footer"><a href="../">See all posts</a></footer></article>');
  });

  it('should replace template variables with fixed values and functions that receive the language', async () => {
    const template = placeholder => `<html><body>{{ fixed }}|{{spaced}}|{{   greet   }}{{ ${placeholder} }}</body></html>`;
    const directory = createProject({
      'triven.config.js': `module.exports = {
        templates: {
          article: './article.html',
          homepage: './homepage.html',
          vars: { fixed: '1', spaced: '2', greet: lang => lang === 'pt-BR' ? 'Olá' : 'Hello' }
        }
      };`,
      'article.html': template('triven:article'),
      'homepage.html': template('triven:posts'),
      'new-year.md': readMock('new-year.md'),
      'portuguese.md': readMock('portuguese.md')
    });
    await runCommand(directory, ['build']);
    const readHtmlPage = pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`);
    expect(readHtmlPage('/new-year')).toContain('<body>1|2|Hello<main');
    expect(readHtmlPage('/portuguese')).toContain('<body>1|2|Olá<main');
    expect(readHtmlPage('/')).toContain('<body>1|2|Hello<main');
    expect(readHtmlPage('/l/pt-BR')).toContain('<body>1|2|Olá<main');
  });

  it('should add the charset and viewport meta tags if the templates do not have them', async () => {
    const { readHtmlPage } = await buildBlog({ article: './custom-article.html', homepage: './custom-homepage.html' });
    const tags = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5">';
    expect(readHtmlPage('/new-year')).toContain(tags);
    expect(readHtmlPage('/')).toContain(tags);
  });

  it('should not add the charset and viewport meta tags if the templates have them', async () => {
    const { readHtmlPage } = await buildBlog({
      article: './custom-article-meta-tags.html',
      homepage: './custom-homepage-meta-tags.html'
    });
    const pages = [readHtmlPage('/new-year'), readHtmlPage('/')];
    pages.forEach(page => {
      expect(page.match(/<meta charset="[^"]*">/g)).toEqual(['<meta charset="ISO-8859-1">']);
      expect(page.match(/<meta name="viewport" content="[^"]*">/g))
        .toEqual(['<meta name="viewport" content="width=device-width,initial-scale=1">']);
    });
  });
});
