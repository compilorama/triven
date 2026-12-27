const METADATA_KEYS = require('../constants/metadata-keys.json');
const { fileService } = require('./file');
const summaryService = require('./summary');

const _public = {};

_public.buildData = filepaths => {
  return filepaths.map(filepath => {
    const fileContent = fileService.readSync(filepath);
    const summary = summaryService.build(fileContent, filepath);
    return { ...buildSummaryAndText(summary, fileContent), filepath };
  });
};

// a post with only metadata has no text to build an excerpt from, even without a divider
function buildSummaryAndText(summary, fileContent){
  return hasOnlyMetadata(fileContent) ?
    { summary: { ...summary, excerpt: summary.excerpt || summary.description }, markdownText: '' } :
    { summary, markdownText: removeMetadataLines(fileContent) };
}

function hasOnlyMetadata(fileContent){
  const lines = fileContent.split('\n').filter(line => line.trim());
  return lines.every(line => METADATA_KEYS.includes(line.split(':')[0].trim()));
}

function removeMetadataLines(fileContent){
  const lines = fileContent.split('\n');
  // without a divider, the index is -1 and the whole content is kept
  const dividerIndex = lines.findIndex(line => line.trim() === '---');
  return lines.slice(dividerIndex + 1).join('\n').trim();
}

module.exports = _public;
