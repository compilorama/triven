const domService = require('./dom');
const { createProject, runCommand, readProjectFile } = require('./testing');
const articleDateService = require('./article-date');

describe('Article Date Service', () => {
  async function buildBlog(config = 'module.exports = {};'){
    const directory = createProject({
      'triven.config.js': config,
      'english.md': 'date: 2022-03-27\n\n---\n\nEnglish.',
      'portuguese.md': 'date: 2022-03-26\nlang: pt-BR\n\n---\n\nPortuguese.'
    });
    await runCommand(directory, ['build']);
    return { readHtmlPage: pageSlug => readProjectFile(directory, `triven${pageSlug}/index.html`) };
  }

  function getTimeElements(html){
    const $ = domService.parseHTMLString(html);
    return $('time').toArray().map(element => $.html(element));
  }

  it('should build article date markup', () => {
    expect(articleDateService.buildMarkup('2022-03-27')).toEqual([
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-27">',
      '27/03/2022',
      '</time>'
    ].join(''));
  });

  it('should format dates as month/day/year for en-US and as day/month/year for another language', async () => {
    const { readHtmlPage } = await buildBlog();
    const englishDate = [
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-27">',
      '3/27/2022',
      '</time>'
    ].join('');
    const portugueseDate = [
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-26">',
      '26/03/2022',
      '</time>'
    ].join('');
    expect(getTimeElements(readHtmlPage('/english'))).toEqual([englishDate]);
    expect(getTimeElements(readHtmlPage('/portuguese'))).toEqual([portugueseDate]);
    expect(getTimeElements(readHtmlPage('/'))).toEqual([englishDate, portugueseDate]);
  });

  it('should format dates with a custom formatter that receives the date and the language', async () => {
    const { readHtmlPage } = await buildBlog(
      'module.exports = { formatters: { date: (date, lang) => `${date} ${lang}` } };'
    );
    const englishDate = [
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-27">',
      '2022-03-27 en-US',
      '</time>'
    ].join('');
    const portugueseDate = [
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-26">',
      '2022-03-26 pt-BR',
      '</time>'
    ].join('');
    expect(getTimeElements(readHtmlPage('/english'))).toEqual([englishDate]);
    expect(getTimeElements(readHtmlPage('/portuguese'))).toEqual([portugueseDate]);
    expect(getTimeElements(readHtmlPage('/'))).toEqual([englishDate, portugueseDate]);
  });
});
