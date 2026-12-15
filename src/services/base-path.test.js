const { mockTrivenConfig } = require('./testing');
const basePathService = require('./base-path');

describe('Base Path Service', () => {
  afterEach(() => {
    mockTrivenConfig({});
  });

  it('should not be set by default', () => {
    mockTrivenConfig({});
    expect(basePathService.isSet()).toEqual(false);
  });

  it('should be set if the base path is given', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(basePathService.isSet()).toEqual(true);
  });

  it('should build a prefix ending with a slash from the base path', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(basePathService.getPrefix()).toEqual('/blog/');
  });

  it('should keep the final slash of the base path when building the prefix', () => {
    mockTrivenConfig({ basePath: '/blog/' });
    expect(basePathService.getPrefix()).toEqual('/blog/');
  });

  it('should build a prefix from a base path with more than one segment', () => {
    mockTrivenConfig({ basePath: '/company/blog' });
    expect(basePathService.getPrefix()).toEqual('/company/blog/');
  });

  it('should build the root as prefix if the base path is the root', () => {
    mockTrivenConfig({ basePath: '/' });
    expect(basePathService.getPrefix()).toEqual('/');
  });

  it('should keep the relative prefix if no base path is given', () => {
    mockTrivenConfig({});
    expect(basePathService.resolvePrefix('../')).toEqual('../');
  });

  it('should replace the relative prefix by the base path prefix if the base path is given', () => {
    mockTrivenConfig({ basePath: '/blog' });
    expect(basePathService.resolvePrefix('../')).toEqual('/blog/');
  });
});
