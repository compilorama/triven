const domService = require('./dom');
const settingsService = require('./settings');
const { mockTrivenConfig, createProject, runCommand, readProjectFile, readMock } = require('./testing');

describe('Settings Service', () => {
  async function buildBlog(files){
    const directory = createProject({
      'triven.config.js': 'module.exports = { url: \'https://myblog.com\' };',
      'new-year.md': readMock('new-year.md'),
      'portuguese.md': readMock('portuguese.md'),
      ...files
    });
    await runCommand(directory, ['build']);
    return { readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  function buildList(trigger, title, hrefs, currentLanguage = ''){
    const labels = ['Multi-language', 'English US', 'Português BR'];
    return domService.minifyHTML(`
      <div class="tn-settings-list-wrapper">
        <div class="tn-settings-list-container" tabindex="0">
          ${currentLanguage}
          <span class="tn-settings-list-showing-trigger" aria-hidden="true">${trigger}</span>
          <span class="tn-screen-reader-only">${title}:</span>
          <ul class="tn-settings-list">
            ${hrefs.map((href, index) => `<li><a href="${href}">${labels[index]}</a></li>`).join('')}
          </ul>
        </div>
        <button class="tn-settings-list-hiding-trigger" aria-hidden="true" tabindex="0">
          Close
        </button>
      </div>
    `);
  }

  function buildCurrentLanguage(label){
    return `<span class="tn-screen-reader-only">Current language: ${label}</span>`;
  }

  beforeEach(() => {
    console.log = jest.fn();
  });

  it('should show a RSS Feed link by default', () => {
    expect(settingsService.build()).toEqual(domService.minifyHTML(`
      <div class="tn-settings">
        <div class="tn-settings-content">
          <div class="tn-settings-rss-feed">
            <a href="./feed.atom">RSS Feed</a>
          </div>
        </div>
      </div>
    `));
  });

  it('should translate RSS Feed labels according to selected language', () => {
    const translations = {
      'pt-BR': {
        availableRSSFeeds: 'RSS Feeds disponíveis',
        multiLanguage: 'Multi-idiomas',
        rssFeeds: 'Feeds RSS'
      }
    };
    const languages = ['en-US', 'pt-BR'];
    mockTrivenConfig({ translations });
    const html = settingsService.build(languages, { selectedLanguage: languages[1] });
    expect(html).toContain(domService.minifyHTML(`
      <a href="./feed.atom">Multi-idiomas</a>
    `));
    expect(html).toContain(domService.minifyHTML(`
      <span class="tn-settings-list-showing-trigger" aria-hidden="true">Feeds RSS</span>
    `));
    expect(html).toContain(domService.minifyHTML(`
      <span class="tn-screen-reader-only">RSS Feeds disponíveis:</span>
    `));
  });

  it('should not show country code if it has not been specified', () => {
    const languages = ['en-US', 'pt'];
    const html = settingsService.build(languages, { selectedLanguage: 'pt' });
    expect(html).toContain(domService.minifyHTML(`
      <span class="tn-settings-list-showing-trigger" aria-hidden="true">
        Português
      </span>
    `));
    expect(html).toContain(domService.minifyHTML(`
      <li>
        <a href="./l/pt/">Português</a>
      </li>
    `));
  });

  it('should translate language labels according to selected language', () => {
    const translations = {
      'pt-BR': {
        availableLanguages: 'Idiomas disponíveis',
        currentLanguage: 'Idioma selecionado',
        multiLanguage: 'Multi-idiomas'
      }
    };
    const languages = ['en-US', 'pt-BR'];
    mockTrivenConfig({ translations });
    const html = settingsService.build(languages, { selectedLanguage: languages[1] });
    expect(html).toContain(domService.minifyHTML(`
      <span class="tn-screen-reader-only">Idioma selecionado: Português BR</span>
    `));
    expect(html).toContain(domService.minifyHTML(`
      <a href="./">Multi-idiomas</a>
    `));
    expect(html).toContain(domService.minifyHTML(`
      <span class="tn-screen-reader-only">Idiomas disponíveis:</span>
    `));
  });

  it('should show the language menu on the main homepage and on the homepages of each language', async () => {
    const { readHtmlPage } = await buildBlog();
    const mainMenu = buildList(
      'Multi-language', 'Available languages',
      ['', 'l/en-US/', 'l/pt-BR/'], buildCurrentLanguage('Multi-language')
    );
    const portugueseMenu = buildList(
      'Português BR', 'Available languages',
      ['../../', '../../l/en-US/', '../../l/pt-BR/'], buildCurrentLanguage('Português BR')
    );
    expect(readHtmlPage('/')).toContain(`<nav class="tn-settings-language">${mainMenu}</nav>`);
    expect(readHtmlPage('/l/pt-BR')).toContain(`<nav class="tn-settings-language">${portugueseMenu}</nav>`);
  });

  it('should show the feed links of each language in a blog with url', async () => {
    const { readHtmlPage } = await buildBlog();
    const mainLinks = buildList('RSS Feeds', 'Available RSS Feeds', ['feed.atom', 'l/en-US/feed.atom', 'l/pt-BR/feed.atom']);
    const englishLinks = buildList(
      'RSS Feeds', 'Available RSS Feeds',
      ['../../feed.atom', '../../l/en-US/feed.atom', '../../l/pt-BR/feed.atom']
    );
    expect(readHtmlPage('/')).toContain(`<div class="tn-settings-rss-feed">${mainLinks}</div>`);
    expect(readHtmlPage('/l/en-US')).toContain(`<div class="tn-settings-rss-feed">${englishLinks}</div>`);
  });
});
