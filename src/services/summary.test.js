const summaryService = require('./summary');

describe('Summary Service', () => {
  beforeEach(() => {
    console.log = jest.fn();
  });

  it('should generate a JSON containing title, lang and url by default', () => {
    expect(summaryService.build('', 'blank.md')).toEqual({
      title: 'Untitled',
      lang: 'en-US',
      url: 'blank.html'
    });
  });
});
