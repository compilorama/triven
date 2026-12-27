const { fileService } = require('./file');
const configService = require('./config');
const pkg = require('../../package.json');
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
    return { directory, output, readFile: filepath => readProjectFile(directory, filepath) };
  }

  beforeEach(() => {
    console.log = jest.fn();
  });

  afterEach(() => {
    configService.flush();
  });

  it('should get default config if the config file does not exist', () => {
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
    const { output, readFile } = await buildBlog({ 'post.md': 'title: Post' });
    const homepage = readFile('triven/index.html');
    expect(output).toContain('Config file not found. Using default config.');
    expect(homepage).toContain('<html lang="en-US">');
    expect(homepage).toContain('<title>Triven</title>');
  });

  it('should read posts from a custom source directory and write the blog to a custom output directory', async () => {
    const { directory, readFile } = await buildBlog({
      'triven.config.js': 'module.exports = { sourceDirectory: \'./posts\', outputDirectory: \'./blog\' };',
      'posts/inside.md': 'title: Inside',
      'outside.md': 'title: Outside'
    });
    expect(JSON.parse(readFile('blog/posts.json')).map(post => post.title)).toEqual(['Inside']);
    expect(listProjectFiles(directory)).toContain('blog/inside/index.html');
    expect(listProjectFiles(directory).filter(path => path.startsWith('triven/'))).toEqual([]);
  });

  it('should use a custom title on the homepage and on the feed', async () => {
    const { readFile } = await buildBlog({
      'triven.config.js': 'module.exports = { title: \'My Title\', url: \'https://myblog.com\' };',
      'post.md': 'title: Post\ndate: 2022-01-01'
    });
    expect(readFile('triven/index.html')).toContain('<title>My Title</title>');
    expect(readFile('triven/feed.atom')).toContain('<title>My Title</title>');
  });

  it('should use a custom language on the homepage and on the posts that do not set their own', async () => {
    const { readFile } = await buildBlog({
      'triven.config.js': 'module.exports = { lang: \'pt-BR\' };',
      'default.md': 'title: Default',
      'own.md': 'title: Own\nlang: es-ES'
    });
    expect(readFile('triven/index.html')).toContain('<html lang="pt-BR">');
    expect(readFile('triven/default/index.html')).toContain('<html lang="pt-BR">');
    expect(readFile('triven/own/index.html')).toContain('<html lang="es-ES">');
  });


  async function buildBrokenBlog(config){
    const directory = createProject({ 'triven.config.js': config });
    const { output, exitCode } = await runCommand(directory, ['build']);
    return { directory, output: output.join('\n'), exitCode };
  }

  it('should fail writing no files if the config file has a syntax error', async () => {
    const { directory, output, exitCode } = await buildBrokenBlog('module.exports = { title: \'My Blog\' ;');
    expect(output).toContain('SyntaxError');
    expect(output).not.toContain('Config file not found');
    expect(output).not.toContain('Files successfully built!');
    expect(listProjectFiles(directory)).toEqual(['triven.config.js']);
    expect(exitCode).toEqual(1);
  });

  it('should fail writing no files if the config file throws an error', async () => {
    const { directory, output, exitCode } = await buildBrokenBlog('throw new Error(\'Broken on purpose\');');
    expect(output).toContain('Error: Broken on purpose');
    expect(output).not.toContain('Config file not found');
    expect(output).not.toContain('Files successfully built!');
    expect(listProjectFiles(directory)).toEqual(['triven.config.js']);
    expect(exitCode).toEqual(1);
  });

  it('should fail if the config file requires a module that does not exist', async () => {
    const { directory, output, exitCode } = await buildBrokenBlog('require(\'some-missing-module\');');
    expect(output).toContain('Cannot find module \'some-missing-module\'');
    expect(output).not.toContain('Config file not found');
    expect(output).not.toContain('Files successfully built!');
    expect(listProjectFiles(directory)).toEqual(['triven.config.js']);
    expect(exitCode).toEqual(1);
  });

  it('should show the version in a project whose config file has an error', async () => {
    const directory = createProject({ 'triven.config.js': 'throw new Error(\'Broken on purpose\');' });
    const { output, exitCode } = await runCommand(directory, ['--version']);
    expect(output).toEqual([`v${pkg.version}`]);
    expect(exitCode).toEqual(undefined);
  });
});
