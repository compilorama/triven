const path = require('path');
const assetsService = require('./assets');
const configService = require('./config');
const { fileService } = require('./file');
const minifyService = require('./minify');
const { createProject, runCommand, readProjectFile, listProjectFiles, readMock } = require('./testing');

describe('Assets Service', () => {
  beforeEach(() => {
    fileService.write = jest.fn();
    fileService.copySync = jest.fn();
    console.log = jest.fn();
    assetsService.flushCache();
  });

  function buildProjectMocks(filenames, directory = ''){
    return Object.fromEntries(filenames.map(filename => [`${directory}${filename}`, readMock(filename)]));
  }

  function getMockFile(filename){
    const filepath = path.join(__dirname, `../mocks/${filename}`);
    const file = fileService.readSync(filepath);
    return { filepath, file };
  }

  it('should save an asset and return its hashed filename', () => {
    const { outputDirectory } = configService.get();
    const { filepath, file } = getMockFile('sample.css');
    assetsService.save(filepath);
    const expectedFilename = 'sample-971f848e8154ff6b2243ec1a1da4abc0.css';
    expect(fileService.write).toHaveBeenCalledWith(`${outputDirectory}/a/${expectedFilename}`, minifyService.minifyCSS(file));
  });

  it('should return hashed asset filename without saving it if it has already been saved', () => {
    const { filepath } = getMockFile('sample.css');
    assetsService.save(filepath);
    expect(assetsService.save(filepath)).toEqual('sample-971f848e8154ff6b2243ec1a1da4abc0.css');
    expect(fileService.write).toHaveBeenCalledTimes(1);
  });

  it('should copy the relative images and videos of a post with a hash in their names', async () => {
    const assets = {
      'varejao.jpeg': 'varejao-a8774002d2f7fef27b27f665c7e7227c.jpeg',
      'commit-drop_720.mp4': 'commit-drop_720-09a0ccc709a17980d75d18010411d100.mp4',
      'commit-rename_720.mp4': 'commit-rename_720-4b4c472f211eefbafeb0d04ad0314476.mp4',
      'recherchez.webp': 'recherchez-085e95e66df37411335e9f1cc8b74ed3.webp',
      'recherchez.png': 'recherchez-ca5536576fd5b8542f84af0a32ad8821.png'
    };
    const posts = ['images.md', 'videos.md', 'webp.md'];
    const directory = createProject(buildProjectMocks([...posts, ...Object.keys(assets)]));
    await runCommand(directory, ['build']);
    const copies = Object.values(assets).map(filename => readProjectFile(directory, `triven/a/${filename}`, 'base64'));
    const originals = Object.keys(assets).map(filename => readMock(filename).toString('base64'));
    const videos = readProjectFile(directory, 'triven/videos/index.html');
    const webp = readProjectFile(directory, 'triven/webp/index.html');
    expect(copies).toEqual(originals);
    expect(readProjectFile(directory, 'triven/images/index.html'))
      .toContain(`<img src="../a/${assets['varejao.jpeg']}" alt="Adriana Varejão Gallery">`);
    expect(videos).toContain(`<source src="../a/${assets['commit-drop_720.mp4']}" type="video/mp4">`);
    expect(videos).toContain(`<video src="../a/${assets['commit-rename_720.mp4']}" width="720" height="498">`);
    expect(webp).toContain(`<source srcset="../a/${assets['recherchez.webp']}" type="image/webp">`);
    expect(webp).toContain(`<source srcset="../a/${assets['recherchez.png']}" type="image/png">`);
    expect(webp).toContain(`<img alt="alt" src="../a/${assets['recherchez.png']}">`);
  });

  it('should keep absolute urls and paths that start at the root untouched', async () => {
    const directory = createProject(buildProjectMocks(['images.md', 'videos.md', 'varejao.jpeg', 'commit-drop_720.mp4', 'commit-rename_720.mp4']));
    await runCommand(directory, ['build']);
    const images = readProjectFile(directory, 'triven/images/index.html');
    const videos = readProjectFile(directory, 'triven/videos/index.html');
    expect(images).toContain('src="http://valeskasoares.net/wp-content/uploads/2009/10/DSC8218.jpg"');
    expect(images).toContain('<img src="/root.jpg" alt="Root image">');
    expect(videos).toContain('src="https://resend.com/static/posts/introducing-light-mode-1.mp4"');
    expect(videos).toContain('<video src="/intro.mp4"');
  });

  it('should copy the relative assets of custom templates minifying stylesheets and scripts', async () => {
    const posts = Array.from({ length: 11 }, (item, index) => [`post-${index}.md`, `title: Post ${index}`]);
    const directory = createProject({
      'triven.config.js': `module.exports = {
        templates: {
          article: './mocks/custom-article-assets.html',
          homepage: './mocks/custom-homepage-assets.html'
        }
      };`,
      ...Object.fromEntries(posts),
      ...buildProjectMocks([
        'custom-article-assets.html', 'custom-homepage-assets.html', 'sample.css', 'sample.js',
        'favicon.png', 'apple-favicon.png', 'logo.png', 'varejao.jpeg'
      ], 'mocks/')
    });
    await runCommand(directory, ['build']);
    const filenames = [
      'sample-971f848e8154ff6b2243ec1a1da4abc0.css',
      'favicon-080d0123f0f5493629646d0921301dfa.png',
      'apple-favicon-fc5410abd7a0bafc18a9b40841869d97.png',
      'logo-6b9a255106bdd43bf460d7a8e484903b.png',
      'varejao-a8774002d2f7fef27b27f665c7e7227c.jpeg',
      'sample-20e917a9ac4a23e53b0a12f203a4a52c.js'
    ];
    const buildTags = prefix => [
      `<link href="${prefix}a/${filenames[0]}" rel="stylesheet">`,
      `<link href="${prefix}a/${filenames[1]}" rel="icon" type="image/x-icon">`,
      `<link href="${prefix}a/${filenames[2]}" rel="apple-touch-icon">`,
      `<meta content="${prefix}a/${filenames[3]}" property="og:image">`,
      `<img src="${prefix}a/${filenames[4]}">`,
      `<script src="${prefix}a/${filenames[5]}" charset="utf-8"></script>`
    ];
    const article = readProjectFile(directory, 'triven/post-0/index.html');
    const homepage = readProjectFile(directory, 'triven/index.html');
    const secondPage = readProjectFile(directory, 'triven/p/2/index.html');
    expect(listProjectFiles(`${directory}/triven/a`)).toEqual(expect.arrayContaining(filenames));
    expect(readProjectFile(directory, `triven/a/${filenames[0]}`)).toEqual('body,html{margin:0}');
    expect(readProjectFile(directory, `triven/a/${filenames[5]}`)).toEqual('function sum(n,u){return n+u}');
    buildTags('../').forEach(tag => expect(article).toContain(tag));
    buildTags('').forEach(tag => expect(homepage).toContain(tag));
    buildTags('../../').forEach(tag => expect(secondPage).toContain(tag));
  });
});
