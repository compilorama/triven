const { fileService } = require('./file');
const configService = require('./config');
const { createProject, runCommand, readProjectFile, listProjectFiles } = require('./testing');

describe('Config Service', () => {
  function stubRequire(config){
    const files = {
      [`${process.cwd()}/triven.config`]: config
    };
    fileService.require = jest.fn(filepath => files[filepath]);
  }

  async function buildBlog(files){
    const directory = createProject(files);
    const { output } = await runCommand(directory, ['build']);
    return { directory, output, read: filepath => readProjectFile(directory, filepath) };
  }

  beforeEach(() => {
    console.log = jest.fn();
  });

  afterEach(() => {
    configService.flush();
  });

  it('should get default config if some error is thrown on config file read', () => {
    fileService.require = jest.fn(() => {
      throw 'File not found';
    });
    const config = configService.get();
    expect(console.log).toHaveBeenCalledWith('Config file not found. Using default config.');
    expect(config).toEqual({
      title: 'Triven',
      lang: 'en-US',
      sourceDirectory: process.cwd(),
      outputDirectory: `${process.cwd()}/triven`,
      homepagePostIntroType: 'excerpt'
    });
  });

  it('should read config file only once', () => {
    stubRequire();
    configService.get();
    configService.get();
    expect(fileService.require).toHaveBeenCalledTimes(1);
  });


  it('should build with the default options telling it if there is no config file', async () => {
    const { output, read } = await buildBlog({ 'post.md': 'title: Post' });
    const homepage = read('triven/index.html');
    expect(output).toContain('Config file not found. Using default config.');
    expect(homepage).toContain('<html lang="en-US">');
    expect(homepage).toContain('<title>Triven</title>');
  });

  it('should read posts from a custom source directory and write the blog to a custom output directory', async () => {
    const { directory, read } = await buildBlog({
      'triven.config.js': 'module.exports = { sourceDirectory: \'./posts\', outputDirectory: \'./blog\' };',
      'posts/inside.md': 'title: Inside',
      'outside.md': 'title: Outside'
    });
    expect(JSON.parse(read('blog/posts.json')).map(post => post.title)).toEqual(['Inside']);
    expect(listProjectFiles(directory)).toContain('blog/inside/index.html');
    expect(listProjectFiles(directory).filter(path => path.startsWith('triven/'))).toEqual([]);
  });

  it('should use a custom title on the homepage and on the feed', async () => {
    const { read } = await buildBlog({
      'triven.config.js': 'module.exports = { title: \'My Title\', url: \'https://myblog.com\' };',
      'post.md': 'title: Post\ndate: 2022-01-01'
    });
    expect(read('triven/index.html')).toContain('<title>My Title</title>');
    expect(read('triven/feed.atom')).toContain('<title>My Title</title>');
  });

  it('should use a custom language on the homepage and on the posts that do not set their own', async () => {
    const { read } = await buildBlog({
      'triven.config.js': 'module.exports = { lang: \'pt-BR\' };',
      'default.md': 'title: Default',
      'own.md': 'title: Own\nlang: es-ES'
    });
    expect(read('triven/index.html')).toContain('<html lang="pt-BR">');
    expect(read('triven/default/index.html')).toContain('<html lang="pt-BR">');
    expect(read('triven/own/index.html')).toContain('<html lang="es-ES">');
  });
});
