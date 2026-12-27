const excerptService = require('./excerpt');

describe('Excerpt Service', () => {
  it('should build excerpt from HTML string', () => {
    const html = '<p>This is a paragraph.</p><p>This is another paragraph.</p>';
    expect(excerptService.extract(html)).toEqual('This is a paragraph. This is another paragraph.');
  });
});
