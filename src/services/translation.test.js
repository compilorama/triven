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
    return page => readProjectFile(directory, `triven/${page}index.html`);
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
    const read = await buildTranslatedBlog();
    const portuguese = read('l/pt-BR/');
    expect(read('post-10/')).toContain('>Ver tudo</a>');
    expect(read('english/')).toContain('>See all posts</a>');
    expect(portuguese).toContain('Continue lendo<span');
    expect(portuguese).toContain('class="tn-older-link">Anteriores</a>');
    expect(read('l/pt-BR/p/2/')).toContain('class="tn-newer-link">Posteriores</a>');
    expect(portuguese).toContain('Idioma atual: Português BR');
    expect(portuguese).toContain('Idiomas disponíveis:');
    expect(portuguese).toContain('>Multi-idiomas</a>');
    expect(portuguese).toContain('>Feeds</span>');
    expect(portuguese).toContain('Feeds disponíveis:');
    expect(read('l/en-US/')).toContain('Read more<span');
    expect(read('l/en-US/')).toContain('>RSS Feeds</span>');
  });
});
