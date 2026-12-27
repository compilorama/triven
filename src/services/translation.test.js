const { createProject, runCommand, readProjectFile } = require('./testing');
const translationService = require('./translation');

describe('Translation Service', () => {
  async function buildTranslatedBlog(){
    const posts = Array.from({ length: 11 }, (item, index) => {
      return [`post-${index + 10}.md`, `date: 2021-01-${index + 10}\nlang: pt-BR`];
    });
    const directory = createProject({
      'triven.config.js': `module.exports = {
        url: 'https://myblog.com',
        translations: {
          'pt-BR': {
            availableRSSFeeds: 'Feeds disponíveis',
            availableLanguages: 'Idiomas disponíveis',
            currentLanguage: 'Idioma atual',
            multiLanguage: 'Multi-idiomas',
            newer: 'Posteriores',
            older: 'Anteriores',
            readMore: 'Continue lendo',
            rssFeeds: 'Feeds',
            seeAllPosts: 'Ver tudo'
          }
        }
      };`,
      'english.md': 'date: 2022-01-01',
      ...Object.fromEntries(posts)
    });
    await runCommand(directory, ['build']);
    return { readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  beforeEach(() => {
    console.log = jest.fn();
  });

  it('should get default translations', () => {
    expect(translationService.get()).toEqual({
      availableRSSFeeds: 'Available RSS Feeds',
      availableLanguages: 'Available languages',
      currentLanguage: 'Current language',
      multiLanguage: 'Multi-language',
      newer: 'Newer',
      older: 'Older',
      readMore: 'Read more',
      rssFeed: 'RSS Feed',
      rssFeeds: 'RSS Feeds',
      seeAllPosts: 'See all posts'
    });
  });

  it('should replace the default labels by language on articles and homepages', async () => {
    const { readHtmlPage } = await buildTranslatedBlog();
    const portugueseHomepage = readHtmlPage('/l/pt-BR');
    const englishHomepage = readHtmlPage('/l/en-US');
    expect(readHtmlPage('/post-10')).toContain('<a href="../l/pt-BR">Ver tudo</a>');
    expect(readHtmlPage('/english')).toContain('<a href="../l/en-US">See all posts</a>');
    expect(readHtmlPage('/l/pt-BR/p/2')).toContain('<a href="../../" class="tn-newer-link">Posteriores</a>');
    expect(portugueseHomepage).toContain('<a href="p/2" class="tn-older-link">Anteriores</a>');
    expect(portugueseHomepage).toContain('Continue lendo<span class="tn-screen-reader-only">: Untitled</span></a>');
    expect(portugueseHomepage).toContain('<span class="tn-screen-reader-only">Idioma atual: Português BR</span>');
    expect(portugueseHomepage).toContain('<span class="tn-screen-reader-only">Idiomas disponíveis:</span>');
    expect(portugueseHomepage).toContain('<a href="../../">Multi-idiomas</a>');
    expect(portugueseHomepage).toContain('<span class="tn-settings-list-showing-trigger" aria-hidden="true">Feeds</span>');
    expect(portugueseHomepage).toContain('<span class="tn-screen-reader-only">Feeds disponíveis:</span>');
    expect(englishHomepage).toContain('Read more<span class="tn-screen-reader-only">: Untitled</span></a>');
    expect(englishHomepage).toContain('<span class="tn-settings-list-showing-trigger" aria-hidden="true">RSS Feeds</span>');
  });
});
