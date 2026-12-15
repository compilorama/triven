const { mockTrivenConfig } = require('./testing');
const pageLinkService = require('./page-link');

describe('Page Link Service', () => {
  beforeEach(() => {
    mockTrivenConfig({});
  });

  it('should build the relative href of the previous page if no base path is set', () => {
    expect(pageLinkService.buildPreviousHref(2)).toEqual('../../');
    expect(pageLinkService.buildPreviousHref(3)).toEqual('../2');
  });

  it('should build the relative href of the next page if no base path is set', () => {
    expect(pageLinkService.buildNextHref(1)).toEqual('p/2');
    expect(pageLinkService.buildNextHref(2)).toEqual('../3');
  });

  it('should build the href of the previous page from the root of the domain if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(pageLinkService.buildPreviousHref(2)).toEqual('/blog/');
    expect(pageLinkService.buildPreviousHref(3)).toEqual('/blog/p/2');
  });

  it('should build the href of the next page from the root of the domain if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(pageLinkService.buildNextHref(1)).toEqual('/blog/p/2');
    expect(pageLinkService.buildNextHref(2)).toEqual('/blog/p/3');
  });

  it('should build hrefs inside the directory of a language if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(pageLinkService.buildPreviousHref(2, 'es-ES')).toEqual('/blog/l/es-ES/');
    expect(pageLinkService.buildNextHref(1, 'es-ES')).toEqual('/blog/l/es-ES/p/2');
  });
});
