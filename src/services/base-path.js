const configService = require('./config');

const _public = {};

// With a base path set, the links of the blog start at the root of the domain, so every page
// works at any address that serves it, with or without the final slash.
_public.isSet = () => configService.get().basePath !== undefined;

_public.getPrefix = () => {
  const segments = configService.get().basePath.split('/').filter(Boolean);
  return `/${segments.map(segment => `${segment}/`).join('')}`;
};

_public.resolvePrefix = relativePrefix => _public.isSet() ? _public.getPrefix() : relativePrefix;

module.exports = _public;
