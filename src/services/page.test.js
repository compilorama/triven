const pageService = require('./page');

describe('Page Service', () => {
  it('should link posts relatively to the page if no link prefixes are given', () => {
    const post = { title: 'Post', url: 'post.html', lang: 'en-US', excerpt: '' };
    const page = pageService.build([post], { page: 1, total: 1 });
    expect(page).toContain('<a href="post">Post</a>');
  });
});
