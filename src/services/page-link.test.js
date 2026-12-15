const { mockTrivenConfig } = require('./testing');
const pageLinkService = require('./page-link');

describe('Page Link Service', () => {
  afterEach(() => {
    mockTrivenConfig({});
  });

  describe('without a base path', () => {
    it('should build relative hrefs', () => {
      expect(pageLinkService.buildPreviousHref(2)).toEqual('../../');
      expect(pageLinkService.buildPreviousHref(3)).toEqual('../2');
      expect(pageLinkService.buildNextHref(1)).toEqual('p/2');
      expect(pageLinkService.buildNextHref(2)).toEqual('../3');
    });
  });

  describe('with a base path', () => {
    beforeEach(() => {
      mockTrivenConfig({ basePath: '/blog' });
    });

    it('should build hrefs that start at the root of the domain', () => {
      expect(pageLinkService.buildPreviousHref(2)).toEqual('/blog/');
      expect(pageLinkService.buildPreviousHref(3)).toEqual('/blog/p/2');
      expect(pageLinkService.buildNextHref(1)).toEqual('/blog/p/2');
      expect(pageLinkService.buildNextHref(2)).toEqual('/blog/p/3');
    });

    it('should build hrefs inside the directory of a language', () => {
      expect(pageLinkService.buildPreviousHref(2, 'es-ES')).toEqual('/blog/l/es-ES/');
      expect(pageLinkService.buildNextHref(1, 'es-ES')).toEqual('/blog/l/es-ES/p/2');
    });
  });
});
