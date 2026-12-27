const { mockTrivenConfig } = require('./testing');
const homepageHrefService = require('./homepage-href');

describe('Homepage Href Service', () => {
  afterEach(() => {
    mockTrivenConfig({});
  });

  it('should build prefixes from the root of the domain for the first page of a multi language home page if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(homepageHrefService.buildHrefPrefixes({ pageNumber: 1 })).toEqual({ asset: '/blog/', post: '/blog/' });
  });

  it('should build prefixes from the root of the domain for pages other than first one of a multi language home page if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(homepageHrefService.buildHrefPrefixes({ pageNumber: 2 })).toEqual({ asset: '/blog/', post: '/blog/' });
  });

  it('should build prefixes from the root of the domain for the first page of a specific language home page if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(homepageHrefService.buildHrefPrefixes({ pageNumber: 1, lang: 'es-ES' })).toEqual({ asset: '/blog/', post: '/blog/' });
  });

  it('should build prefixes from the root of the domain for pages other than first one of a specific language home page if a base path is set', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(homepageHrefService.buildHrefPrefixes({ pageNumber: 2, lang: 'es-ES' })).toEqual({ asset: '/blog/', post: '/blog/' });
  });
});
