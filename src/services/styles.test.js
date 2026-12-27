const md5 = require('md5');
const stylesService = require('./styles');
const {
  getExpectedTrivenStylesheetHash,
  createProject,
  runCommand,
  readProjectFile
} = require('./testing');

describe('Styles Service', () => {
  function buildTemplate(placeholder){
    return `<html><head><link rel="stylesheet" href="/custom.css"></head><body>{{ ${placeholder} }}</body></html>`;
  }

  it('should add base stylesheet without a prefix if no options are given', () => {
    const htmlString = '<!DOCTYPE html><html><head></head><body></body></html>';
    expect(stylesService.includeBaseStylesheet(htmlString)).toContain('<link rel="stylesheet" href="');
  });

  it('should write the base stylesheet minified with a hash in its name', async () => {
    const directory = createProject();
    await runCommand(directory, ['build']);
    const stylesheet = readProjectFile(directory, `triven/a/triven-${getExpectedTrivenStylesheetHash()}.css`);
    expect(md5(stylesheet)).toEqual(getExpectedTrivenStylesheetHash());
    expect(stylesheet).toContain('.tn-main{');
    expect(stylesheet).not.toContain('\n');
    expect(stylesheet).not.toContain('/*');
  });

  it('should link the base stylesheet on articles and homepages before the other stylesheets', async () => {
    const directory = createProject({
      'triven.config.js': 'module.exports = { templates: { article: \'./article.html\', homepage: \'./homepage.html\' } };',
      'article.html': buildTemplate('triven:article'),
      'homepage.html': buildTemplate('triven:posts'),
      'post.md': 'title: Post'
    });
    await runCommand(directory, ['build']);
    const buildLinks = prefix => [
      `<link rel="stylesheet" href="${prefix}a/triven-${getExpectedTrivenStylesheetHash()}.css">`,
      '<link rel="stylesheet" href="/custom.css">'
    ].join('');
    expect(readProjectFile(directory, 'triven/post/index.html')).toContain(buildLinks('../'));
    expect(readProjectFile(directory, 'triven/index.html')).toContain(buildLinks(''));
  });
});
