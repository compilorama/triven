const homepageHrefService = require('./homepage-href');
const { mockTrivenConfig } = require('./testing');

describe('Homepage Href Service', () => {
  it('should build appropriate href prefixes for the first page of a multi language home page', () => {
    const params = { pageNumber: 1 };
    expect(homepageHrefService.buildHrefPrefixes(params)).toEqual({
      asset: '',
      post: ''
    });
  });

  it('should build appropriate href prefixes for pages other than first one of a multi language home page', () => {
    const params = { pageNumber: 2 };
    expect(homepageHrefService.buildHrefPrefixes(params)).toEqual({
      asset: '../../',
      post: '../../'
    });
  });

  it('should build appropriate href prefix for the first page of a specific language home page', () => {
    const params = { pageNumber: 1, lang: 'es-ES' };
    expect(homepageHrefService.buildHrefPrefixes(params)).toEqual({
      asset: '../../',
      post: '../../'
    });
  });

  it('should build appropriate href prefix for pages other than first one of a specific language home page', () => {
    const params = { pageNumber: 2, lang: 'es-ES' };
    expect(homepageHrefService.buildHrefPrefixes(params)).toEqual({
      asset: '../../../../',
      post: '../../../../'
    });
  });

  describe('with a base path', () => {
    beforeEach(() => {
      mockTrivenConfig({ basePath: '/blog' });
    });

    afterEach(() => {
      mockTrivenConfig({});
    });

    it('should build prefixes that start at the root of the domain on every kind of page', () => {
      [{ pageNumber: 1 }, { pageNumber: 2 }, { pageNumber: 1, lang: 'es-ES' }, { pageNumber: 2, lang: 'es-ES' }].forEach(params => {
        expect(homepageHrefService.buildHrefPrefixes(params)).toEqual({ asset: '/blog/', post: '/blog/' });
      });
    });
  });
});
