const summaryService = require('./summary');

describe('Summary Service', () => {
  function buildMarkdownFileMock({
    title = '',
    date = '',
    description = '',
    keywords = '',
    externalUrl = '',
    excerpt = '',
    lang = ''
  }){
    return `
title: ${title}
date: ${date}
description: ${description}
keywords: ${keywords}
externalUrl: ${externalUrl}
excerpt: ${excerpt}
lang: ${lang}

---

Here is the first article paragraph.
`;
  }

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

  it('should optionally contain a custom excerpt', () => {
    const excerpt = 'This is an excerpt';
    expect(summaryService.build(buildMarkdownFileMock({ excerpt }), 'untitled.md')).toEqual({
      title: 'Untitled',
      lang: 'en-US',
      url: 'untitled.html',
      excerpt
    });
  });
});
