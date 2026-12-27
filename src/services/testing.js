const fs = require('fs');
const path = require('path');
const glob = require('glob');
const configService = require('./config');
const { fileService } = require('./file');

const _public = {};
const TESTS_DIRECTORY = path.join(__dirname, '../../tests-temp');

// how many projects each test case has created so far, by the name of the case
const projectCounts = {};

_public.mockTrivenConfig = customConfig => {
  configService.flush();
  fileService.require = jest.fn(filepath => buildFilesMock(customConfig)[filepath]);
};

_public.getExpectedTrivenStylesheetHash = () => {
  return '6d4be2399e652dfdd2b6c554b0f123f1';
};

// each project has its own directory, named after the case, which starts empty. Projects never
// share one because Jest keeps the source of the files it has already loaded, as the config file
_public.createProject = (files = {}) => {
  const directory = path.join(TESTS_DIRECTORY, buildProjectName());
  fs.rmSync(directory, { recursive: true, force: true });
  fs.mkdirSync(directory, { recursive: true });
  Object.entries(files).forEach(([filepath, content]) => writeProjectFile(directory, filepath, content));
  return directory;
};

// runs the CLI as a user does, in the same process, with fresh modules
_public.runCommand = async (directory, args, { onLog } = {}) => {
  const restore = setProcessState(directory, args);
  console.log = jest.fn(onLog);
  try {
    await requireCli().execution;
    return { output: console.log.mock.calls.map(call => call.join(' ')), exitCode: process.exitCode };
  } finally {
    restore();
  }
};

_public.mockCurrentDate = isoDate => {
  const realTimers = [
    'hrtime', 'nextTick', 'performance', 'queueMicrotask', 'setImmediate', 'setInterval', 'setTimeout'
  ];
  jest.useFakeTimers({ now: new Date(isoDate), doNotFake: realTimers });
};

_public.readProjectFile = (directory, filepath, encoding = 'utf-8') => {
  return fs.readFileSync(path.join(directory, filepath), encoding);
};

_public.listProjectFiles = directory => {
  return glob.sync('**/*', { cwd: directory, nodir: true, dot: true }).sort();
};

_public.readMock = filename => fs.readFileSync(path.join(__dirname, `../mocks/${filename}`));

function buildProjectName(){
  const { currentTestName } = expect.getState();
  const caseName = currentTestName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  projectCounts[caseName] = (projectCounts[caseName] || 0) + 1;
  return `${caseName}-${projectCounts[caseName]}`;
}

function writeProjectFile(directory, filepath, content){
  const destination = path.join(directory, filepath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

function setProcessState(directory, args){
  const { argv, exitCode } = process;
  const cwd = process.cwd();
  process.argv = ['node', 'triven', ...args];
  process.exitCode = undefined;
  process.chdir(directory);
  return () => Object.assign(process, { argv, exitCode }).chdir(cwd);
}

function requireCli(){
  let cli;
  jest.isolateModules(() => cli = require('../index'));
  return cli;
}

function buildFilesMock(customConfig){
  return {
    [`${process.cwd()}/triven.config`]: { ...customConfig }
  };
}

module.exports = _public;
