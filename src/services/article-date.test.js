const { createProject, runCommand, readProjectFile } = require('./testing');
const articleDateService = require('./article-date');

describe('Article Date Service', () => {
  async function buildDates(config = 'module.exports = {};'){
    const directory = createProject({
      'triven.config.js': config,
      'english.md': 'date: 2022-03-27\n\n---\n\nEnglish.',
      'portuguese.md': 'date: 2022-03-26\nlang: pt-BR\n\n---\n\nPortuguese.'
    });
    await runCommand(directory, ['build']);
    const readDates = page => {
      const html = readProjectFile(directory, `triven/${page}/index.html`);
      return Array.from(html.matchAll(/<time [^>]*datetime="([^"]*)">([^<]*)<\/time>/g), match => `${match[1]} ${match[2]}`);
    };
    return { article: [...readDates('english'), ...readDates('portuguese')], homepage: readDates('.') };
  }

  it('should build article date markup', () => {
    expect(articleDateService.buildMarkup('2022-03-27')).toEqual([
      '<time class="tn-date" itemprop="dateCreated pubdate datePublished" datetime="2022-03-27">',
      '27/03/2022',
      '</time>'
    ].join(''));
  });

  it('should format dates as month/day/year for en-US and as day/month/year for another language', async () => {
    const { article, homepage } = await buildDates();
    const dates = ['2022-03-27 3/27/2022', '2022-03-26 26/03/2022'];
    expect(article).toEqual(dates);
    expect(homepage).toEqual(dates);
  });

  it('should format dates with a custom formatter that receives the date and the language', async () => {
    const { article, homepage } = await buildDates(
      'module.exports = { formatters: { date: (date, lang) => `${date} in ${lang}` } };'
    );
    const dates = ['2022-03-27 2022-03-27 in en-US', '2022-03-26 2022-03-26 in pt-BR'];
    expect(article).toEqual(dates);
    expect(homepage).toEqual(dates);
  });
});
