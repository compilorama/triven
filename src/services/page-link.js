const basePathService = require('./base-path');

const _public = {};

_public.buildPreviousHref = (page, lang) => {
  return basePathService.isSet() ? buildAbsolutePreviousHref(page, lang) : buildRelativePreviousHref(page);
};

_public.buildNextHref = (page, lang) => {
  const nextPageNumber = page + 1;
  return basePathService.isSet() ? `${buildHomepageHref(lang)}p/${nextPageNumber}` : buildRelativeNextHref(page, nextPageNumber);
};

function buildAbsolutePreviousHref(page, lang){
  const homepageHref = buildHomepageHref(lang);
  return page === 2 ? homepageHref : `${homepageHref}p/${page - 1}`;
}

function buildRelativePreviousHref(page){
  return page === 2 ? '../../' : `../${page - 1}`;
}

function buildRelativeNextHref(page, nextPageNumber){
  return page === 1 ? `p/${nextPageNumber}` : `../${nextPageNumber}`;
}

// the page links of a homepage with a base path start at the root of the domain
function buildHomepageHref(lang){
  return `${basePathService.getPrefix()}${lang ? `l/${lang}/` : ''}`;
}

module.exports = _public;
