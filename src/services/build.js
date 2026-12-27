const path = require('path');
const { fileService } = require('./file');
const articleService = require('./article');
const configService = require('./config');
const dateService = require('./date');
const domService = require('./dom');
const homepageService = require('./homepage');
const listService = require('./list');
const postsService = require('./posts');
const stylesService = require('./styles');
const templateService = require('./template');

const _public = {};

// resolves when the build ends, whether it succeeds or fails
_public.init = async () => {
  const buildFailures = await buildBlog().then(() => [], err => [err]);
  const writeFailures = await fileService.settleWrites();
  handleCompletion([...new Set([...writeFailures, ...buildFailures])]);
};

async function buildBlog(){
  const { sourceDirectory, outputDirectory } = configService.get();
  stylesService.buildBaseStyle(outputDirectory);
  console.log('Building files...');
  const filepaths = await identifyMarkdownFilepaths(sourceDirectory);
  const postFilepaths = filepaths.length ? filepaths : await createDemoPost(sourceDirectory);
  convertMarkdownFilesToHTML(postFilepaths, outputDirectory);
}

async function identifyMarkdownFilepaths(sourceDirectory){
  const filepaths = await new Promise((resolve, reject) => {
    fileService.collect(`${sourceDirectory}/**/*.md`, resolve, reject);
  });
  return removePathContaingNodeModules(filepaths);
}

function removePathContaingNodeModules(filepaths){
  return filepaths.filter(filepath => !filepath.includes('node_modules'));
}

function convertMarkdownFilesToHTML(filepaths, outputDirectory){
  const { posts, languages } = buildPostsData(filepaths);
  const summaries = posts.map(post => buildArticle(post, outputDirectory, languages));
  homepageService.build(summaries, outputDirectory);
  fileService.write(`${outputDirectory}/posts.json`, JSON.stringify(summaries));
}

function buildPostsData(filepaths){
  const posts = postsService.buildData(filepaths);
  const languages = identifyPostLanguages(posts.map(post => post.summary));
  return { posts, languages };
}

function identifyPostLanguages(postSummaries){
  return listService.rejectRepeatedValues(postSummaries.map(summary => summary.lang));
}

function buildArticle(data, outputDirectory, languages){
  const { summary, article, filepath } = articleService.build(data, languages);
  const filename = buildArticleFilename(outputDirectory, filepath);
  if(!summary.external) fileService.write(filename, domService.minifyHTML(article));
  return summary;
}

function buildArticleFilename(outputDirectory, filepath){
  const filename = path.basename(filepath).replace(/.md$/, '');
  return path.join(outputDirectory, `./${filename}/index.html`);
}

async function createDemoPost(sourceDirectory){
  const template = templateService.getDemoPostTemplate();
  const filename = path.join(sourceDirectory, 'introducing-triven.md');
  const data = template.replace('{date}', dateService.buildTodayISODate());
  await fileService.write(filename, data);
  return [filename];
}

function handleCompletion(failures){
  if(failures.length) return handleFailures(failures);
  console.log('Files successfully built!');
}

function handleFailures(failures){
  failures.forEach(failure => console.log(failure));
  process.exitCode = 1;
}

module.exports = _public;
