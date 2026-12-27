const { fileService } = require('./file');
const summaryService = require('./summary');

const _public = {};

_public.buildData = filepaths => {
  return filepaths.map(filepath => {
    const fileContent = fileService.readSync(filepath);
    const summary = summaryService.build(fileContent, filepath);
    return { summary, markdownText: removeMetadataLines(fileContent), filepath };
  });
};

function removeMetadataLines(fileContent){
  const lines = fileContent.split('\n');
  // without a divider, the index is -1 and the whole content is kept
  const dividerIndex = lines.findIndex(line => line.trim() === '---');
  return lines.slice(dividerIndex + 1).join('\n').trim();
}

module.exports = _public;
