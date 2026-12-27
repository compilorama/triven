const path = require('path');
const postsService = require('./posts');
const { mockTrivenConfig, createProject, runCommand, readProjectFile, readMock } = require('./testing');

describe('Posts Service', () => {
  function buildMockFilepaths(){
    return [path.join(__dirname, '../mocks/brazil.md')];
  }

  beforeEach(() => {
    mockTrivenConfig({});
  });

  it('should build a list of post data form post filepaths', () => {
    const markdownText = `title: Brazil
date: 2021-06-25

---

Brazil (Portuguese: Brasil; Brazilian Portuguese: [bɾaˈziw]), officially the Federative Republic of Brazil, is the largest country in both South America and Latin America. It covers an area of 8,515,767 square kilometres (3,287,956 sq mi), with a population of over 211 million.
`;
    const filepaths = buildMockFilepaths();
    expect(postsService.buildData(filepaths)).toEqual([
      {
        summary: {
          title: 'Brazil',
          lang: 'en-US',
          date: '2021-06-25',
          url: 'brazil.html'
        },
        markdownText: markdownText.slice(markdownText.indexOf('---')+3).trim(),
        filepath: filepaths[0]
      }
    ]);
  });

  it('should write posts.json with the metadata and the excerpt of all posts', async () => {
    const directory = createProject({
      'external.md': readMock('external-article.md'),
      'new-year.md': readMock('new-year.md'),
      'unlisted.md': readMock('unlisted.md')
    });
    await runCommand(directory, ['build']);
    expect(JSON.parse(readProjectFile(directory, 'triven/posts.json'))).toEqual([
      {
        title: 'The pearl and the mussels',
        lang: 'en-US',
        date: '2020-06-28',
        url: 'https://rafaelcamargo.com/the-pearl-and-the-mussels',
        external: true,
        excerpt: 'Some external article'
      },
      {
        title: 'New year!',
        lang: 'en-US',
        date: '2022-01-01',
        description: 'This is a simple description.',
        keywords: 'new year, réveillon',
        url: 'new-year.html',
        excerpt: 'Happy new year! I don\'t know Yes.'
      },
      {
        title: 'Unlisted',
        lang: 'en-US',
        date: '2022-03-25',
        description: 'This is an unlisted post.',
        keywords: 'unlisted',
        unlisted: true,
        url: 'unlisted.html',
        excerpt: 'Google won\'t find me out.'
      }
    ]);
  });

  it('should keep the whole content of a post without metadata on its page and in its excerpt', async () => {
    const directory = createProject({
      'plain.md': 'Just text without metadata',
      'table.md': 'A table:\n\n| Name |\n|---|\n| Triven |'
    });
    await runCommand(directory, ['build']);
    const [plain] = JSON.parse(readProjectFile(directory, 'triven/posts.json'));
    expect(readProjectFile(directory, 'triven/plain/index.html')).toContain('<p>Just text without metadata</p>');
    expect(plain.excerpt).toEqual('Just text without metadata');
    expect(readProjectFile(directory, 'triven/table/index.html')).toContain('<p>A table:</p>');
  });

  it('should keep the data of an external post that has only metadata', async () => {
    const directory = createProject({ 'external.md': readMock('external-article.md') });
    await runCommand(directory, ['build']);
    const homepage = readProjectFile(directory, 'triven/index.html');
    expect(JSON.parse(readProjectFile(directory, 'triven/posts.json'))).toEqual([{
      title: 'The pearl and the mussels',
      lang: 'en-US',
      date: '2020-06-28',
      url: 'https://rafaelcamargo.com/the-pearl-and-the-mussels',
      external: true,
      excerpt: 'Some external article'
    }]);
    expect(homepage).toContain('>The pearl and the mussels</a>');
    expect(homepage).toContain('datetime="2020-06-28"');
    expect(homepage).toContain('<p>Some external article</p>');
  });

  it('should not use the metadata as excerpt of a post that has only metadata and no divider', async () => {
    const directory = createProject({
      'a.md': 'title: Bare\nexternalUrl: https://external.com/bare\n',
      'b.md': 'title: Described\ndescription: The description.\nexternalUrl: https://external.com/described',
      'c.md': 'title: Excerpted\ndescription: The description.\nexcerpt: The excerpt.\nexternalUrl: https://external.com/excerpted'
    });
    await runCommand(directory, ['build']);
    expect(JSON.parse(readProjectFile(directory, 'triven/posts.json'))).toEqual([
      {
        title: 'Bare',
        lang: 'en-US',
        url: 'https://external.com/bare',
        external: true,
        excerpt: ''
      },
      {
        title: 'Described',
        lang: 'en-US',
        description: 'The description.',
        url: 'https://external.com/described',
        external: true,
        excerpt: 'The description.'
      },
      {
        title: 'Excerpted',
        lang: 'en-US',
        description: 'The description.',
        url: 'https://external.com/excerpted',
        external: true,
        excerpt: 'The excerpt.'
      }
    ]);
  });

  it('should leave the page of a post that has only metadata and no divider without content', async () => {
    const directory = createProject({ 'post.md': 'title: Post' });
    await runCommand(directory, ['build']);
    expect(readProjectFile(directory, 'triven/post/index.html')).toContain([
      '<header class="tn-header"><h1 class="tn-post-title">Post</h1></header>',
      '<footer class="tn-footer"><a href="../">See all posts</a></footer>'
    ].join(''));
  });

  it('should keep a text that looks like metadata if its key is not a metadata one', async () => {
    const directory = createProject({ 'post.md': 'title: Post\n\nNote: this is the content.' });
    await runCommand(directory, ['build']);
    const [post] = JSON.parse(readProjectFile(directory, 'triven/posts.json'));
    expect(post.excerpt).toEqual('title: Post Note: this is the content.');
  });
});
