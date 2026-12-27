const {
  createProject,
  runCommand,
  readProjectFile,
  listProjectFiles,
  readMock
} = require('./services/testing');
const pkg = require('../package.json');

describe('CLI Index', () => {
  function buildPost(title, body = 'Some content.'){
    return `title: ${title}\ndate: 2022-01-01\n\n---\n\n${body}\n`;
  }

  function buildBlogFiles(){
    const posts = Array.from({ length: 25 }, (item, index) => {
      return [`post-${index}.md`, buildPost(`Post ${index}`, '![image](./varejao.jpeg)\n\n![logo](./logo.png)')];
    });
    return {
      ...Object.fromEntries(posts),
      'varejao.jpeg': readMock('varejao.jpeg'),
      'logo.png': readMock('logo.png')
    };
  }

  function snapshotBlog(directory){
    return listProjectFiles(`${directory}/triven`).map(filepath => {
      return { filepath, content: readProjectFile(directory, `triven/${filepath}`, 'base64') };
    });
  }

  function hasSuccessMessage(output){
    return output.includes('Files successfully built!');
  }

  it('should show the current version', async () => {
    const directory = createProject();
    const short = await runCommand(directory, ['-v']);
    const long = await runCommand(directory, ['--version']);
    expect(short.output).toEqual([`v${pkg.version}`]);
    expect(long.output).toEqual([`v${pkg.version}`]);
  });

  it('should show the general help', async () => {
    const directory = createProject();
    const short = await runCommand(directory, ['-h']);
    const long = await runCommand(directory, ['--help']);
    const help = `Usage: triven <args>

  ${pkg.description}

Commands:
  build                 Process markdown files and generates a blog

Options:
  -v  --version         Display current software version
  -h  --help            Display software help and usage details
`;
    expect(short.output).toEqual([help]);
    expect(long.output).toEqual([help]);
  });

  it('should show the help of the build command without building anything', async () => {
    const directory = createProject();
    const short = await runCommand(directory, ['build', '-h']);
    const long = await runCommand(directory, ['build', '--help']);
    const help = `Usage: triven build <args>

  Processes markdown files and builds a blog

Example:
  $ triven build

Options:
  -h   --help            Display software help and usage details
`;
    expect(short.output).toEqual([help]);
    expect(long.output).toEqual([help]);
    expect(listProjectFiles(directory)).toEqual([]);
  });

  it('should tell that no command was given', async () => {
    const { output } = await runCommand(createProject(), []);
    expect(output).toEqual(['No command given. Try "triven --help" to see available commands.']);
  });

  it('should tell that the given command is unknown', async () => {
    const { output } = await runCommand(createProject(), ['whatever']);
    expect(output).toEqual(['Unknown command "whatever". Try "triven --help" to see available commands.']);
  });

  it('should log the success message only after all files have been written', async () => {
    const directory = createProject(buildBlogFiles());
    let blogOnSuccess = [];
    const onLog = message => {
      if(message === 'Files successfully built!') blogOnSuccess = snapshotBlog(directory);
    };
    const { output, exitCode } = await runCommand(directory, ['build'], { onLog });
    const filepaths = blogOnSuccess.map(file => file.filepath);
    expect(output).toEqual([
      'Config file not found. Using default config.',
      'Building files...',
      'Files successfully built!'
    ]);
    expect(exitCode).toEqual(undefined);
    expect(blogOnSuccess).toEqual(snapshotBlog(directory));
    expect(filepaths).toEqual(expect.arrayContaining([
      'index.html',
      'p/2/index.html',
      'p/3/index.html',
      'post-0/index.html',
      'post-24/index.html',
      'posts.json',
      expect.stringMatching(/^a\/triven-\w+\.css$/),
      expect.stringMatching(/^a\/varejao-\w+\.jpeg$/),
      expect.stringMatching(/^a\/logo-\w+\.png$/)
    ]));
    expect(filepaths.length).toEqual(32);
    expect(JSON.parse(readProjectFile(directory, 'triven/posts.json')).length).toEqual(25);
    expect(readProjectFile(directory, 'triven/post-24/index.html')).toMatch(/<\/html>$/);
  });

  it('should log the failure and exit with code 1 if a file cannot be written', async () => {
    const directory = createProject({ 'post.md': buildPost('Post'), triven: 'not a directory' });
    const { output, exitCode } = await runCommand(directory, ['build']);
    expect(output).toEqual(expect.arrayContaining([
      expect.stringContaining(`Failed to write ${directory}/triven/posts.json`),
      expect.stringContaining(`Failed to write ${directory}/triven/post/index.html`)
    ]));
    expect(hasSuccessMessage(output)).toEqual(false);
    expect(exitCode).toEqual(1);
  });

  it('should log the failure and exit with code 1 if an asset cannot be copied', async () => {
    const directory = createProject({
      'post.md': buildPost('Post', '![logo](./logo.png)'),
      'logo.png': readMock('logo.png'),
      'triven/a': 'not a directory'
    });
    const { output, exitCode } = await runCommand(directory, ['build']);
    expect(output).toEqual(expect.arrayContaining([
      expect.stringContaining(`Failed to copy ${directory}/logo.png to ${directory}/triven/a/logo-`)
    ]));
    expect(hasSuccessMessage(output)).toEqual(false);
    expect(exitCode).toEqual(1);
  });

  it('should log the failure and exit with code 1 if the demo post cannot be written', async () => {
    const directory = createProject({
      'triven.config.js': 'module.exports = { sourceDirectory: \'./source\' };',
      source: 'not a directory'
    });
    const { output, exitCode } = await runCommand(directory, ['build']);
    expect(output).toEqual(expect.arrayContaining([
      expect.stringContaining(`Failed to write ${directory}/source/introducing-triven.md`)
    ]));
    expect(hasSuccessMessage(output)).toEqual(false);
    expect(exitCode).toEqual(1);
  });

  it('should exit with code 1 if a post references an image that does not exist', async () => {
    const directory = createProject({ 'post.md': buildPost('Post', '![missing](./missing.png)') });
    const { output, exitCode } = await runCommand(directory, ['build']);
    expect(output).toEqual(expect.arrayContaining([expect.stringContaining(`${directory}/missing.png`)]));
    expect(hasSuccessMessage(output)).toEqual(false);
    expect(exitCode).toEqual(1);
  });

  it('should create a demo post dated today and build the blog with it if there are no posts', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(new Date(2024, 2, 5, 12).getTime());
    const directory = createProject();
    const { output } = await runCommand(directory, ['build']);
    jest.restoreAllMocks();
    expect(hasSuccessMessage(output)).toEqual(true);
    expect(readProjectFile(directory, 'introducing-triven.md')).toContain('date: 2024-03-05');
    expect(readProjectFile(directory, 'triven/introducing-triven/index.html')).toContain('datetime="2024-03-05"');
    expect(readProjectFile(directory, 'triven/index.html')).toContain('href="introducing-triven"');
  });

  it('should find posts in subdirectories ignoring node_modules', async () => {
    const directory = createProject({
      'drafts/2022/nested.md': buildPost('Nested'),
      'node_modules/some-package/readme.md': buildPost('Dependency')
    });
    await runCommand(directory, ['build']);
    const posts = JSON.parse(readProjectFile(directory, 'triven/posts.json'));
    expect(posts.map(post => post.title)).toEqual(['Nested']);
    expect(listProjectFiles(directory)).toEqual(expect.arrayContaining(['triven/nested/index.html']));
    expect(listProjectFiles(directory)).not.toContain('triven/readme/index.html');
  });
});
