const postsMock = require('../mocks/posts');
const domService = require('./dom');
const { fileService } = require('./file');
const pageService = require('./page');
const stylesService = require('./styles');
const { mockTrivenConfig } = require('./testing');

describe('Page Service', () => {
  function buildPage(posts, { page, total, hrefPrefixes, lang, availableLanguages }, onBuild){
    stylesService.buildBaseStyle('');
    const result = pageService.build(posts, { page, total, hrefPrefixes, lang, availableLanguages });
    onBuild(result);
  }

  afterEach(() => {
    mockTrivenConfig({});
  });

  beforeEach(() => {
    fileService.write = jest.fn();
    fileService.copySync = jest.fn();
  });

  it('should set page language according to the language set on triven config file by default', done => {
    const lang = 'pt-BR';
    mockTrivenConfig({ lang });
    buildPage(postsMock, { page: 1, total: 1 }, page => {
      expect(page).toContain(`<html lang="${lang}">`);
      done();
    });
  });

  it('should optionally use custom translations for labels', done => {
    const lang = 'pt-BR';
    const newer = 'Posteriores';
    const older = 'Anteriores';
    mockTrivenConfig({ translations: { [lang]: { newer, older } } });
    buildPage(postsMock, { page: 3, total: 6, lang }, page => {
      expect(page).toContain(`<a href="../2" class="tn-newer-link">${newer}</a>`);
      expect(page).toContain(`<a href="../4" class="tn-older-link">${older}</a>`);
      done();
    });
  });

  it('should optionally use custom translations for "Read more" links', done => {
    mockTrivenConfig({ translations: { 'pt-BR': { readMore: 'Continue lendo' } } });
    buildPage(postsMock, { page: 1, total: 1 }, page => {
      expect(page).toContain(domService.minifyHTML(`
        <a href="new-year" class="tn-read-more-link">
          Read more<span class="tn-screen-reader-only">: New year!</span>
        </a>
      `));
      expect(page).toContain(domService.minifyHTML(`
        <a href="https://rafaelcamargo.com/incondicional-inhotim" rel="noopener noreferrer" target="_blank" class="tn-read-more-link">
          Continue lendo<span class="tn-screen-reader-only">: Incondicional Inhotim</span>
        </a>
      `));
      done();
    });
  });

  it('should optionally use custom date formatter', done => {
    mockTrivenConfig({ formatters: { date: (isoDateString, lang) => `${isoDateString} ${lang}` } });
    buildPage(postsMock, { page: 1, total: 1 }, page => {
      expect(page).toContain([
        '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2020-01-01">',
        '2020-01-01 en-US',
        '</time>'
      ].join(''));
      done();
    });
  });

  it('should link the base path from the second page if a base path is set', done => {
    mockTrivenConfig({ basePath: '/blog' });
    const [first, second] = postsMock;
    buildPage([first, second], { page: 2, total: 2 }, page => {
      expect(page).toContain('<a href="/blog/" class="tn-newer-link">Newer</a>');
      done();
    });
  });

  it('should link newer and older pages from the root of the domain if a base path is set', done => {
    mockTrivenConfig({ basePath: '/blog' });
    const [first, second] = postsMock;
    buildPage([first, second], { page: 3, total: 6 }, page => {
      expect(page).toContain('<a href="/blog/p/2" class="tn-newer-link">Newer</a>');
      expect(page).toContain('<a href="/blog/p/4" class="tn-older-link">Older</a>');
      done();
    });
  });

  it('should link older pages from the first page if a base path is set', done => {
    mockTrivenConfig({ basePath: '/blog' });
    const [first, second] = postsMock;
    buildPage([first, second], { page: 1, total: 2 }, page => {
      expect(page).toContain('<a href="/blog/p/2" class="tn-older-link">Older</a>');
      done();
    });
  });

  it('should keep the pages of a language-specific homepage inside the directory of the language if a base path is set', done => {
    mockTrivenConfig({ basePath: '/blog' });
    const [first, second] = postsMock;
    buildPage([first, second], { page: 2, total: 3, lang: 'es-ES' }, page => {
      expect(page).toContain('<a href="/blog/l/es-ES/" class="tn-newer-link">Newer</a>');
      expect(page).toContain('<a href="/blog/l/es-ES/p/3" class="tn-older-link">Older</a>');
      done();
    });
  });

  it('should link the posts and the assets from the root of the domain if a base path is set', done => {
    mockTrivenConfig({ basePath: '/blog' });
    const [first] = postsMock;
    buildPage([first], { page: 1, total: 1, hrefPrefixes: { post: '/blog/', asset: '/blog/' } }, page => {
      expect(page).toContain(`<a href="/blog/${first.url.replace('.html', '')}">`);
      expect(page).toContain('href="/blog/a/triven-');
      done();
    });
  });
});
