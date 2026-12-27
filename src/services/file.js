const path = require('path');
const fs = require('fs');
const glob = require('glob');
const fileSystem = require('file-system');

class FileService {
  constructor(dependencies = {}){
    this.fs = getDependency(dependencies, 'fs', fs);
    this.glob = getDependency(dependencies, 'glob', glob);
    this.fileSystem = getDependency(dependencies, 'fileSystem', fileSystem);
    this.req = getDependency(dependencies, 'req', require);
    this.pendingWrites = [];
  }

  require(filepath){
    return this.req(filepath);
  }

  isModule(filepath){
    try {
      return !!require.resolve(filepath);
    } catch(err) {
      return false;
    }
  }

  copySync(srcFilepath, destFilepath){
    try {
      this.fileSystem.copyFileSync(srcFilepath, destFilepath);
    } catch(err) {
      throw new Error(`Failed to copy ${srcFilepath} to ${destFilepath}: ${err.message}`);
    }
  }

  read(filepath, onSuccess){
    this.fs.readFile(filepath, (err, data) => {
      if(err) return console.log(`Failed to read ${filepath}`, err);
      onSuccess(data);
    });
  }

  readSync(filepath){
    return this.fs.readFileSync(filepath, 'utf-8');
  }

  readJSONSync(filepath){
    return JSON.parse(this.readSync(filepath));
  }

  getFileInfoByFilepath(filepath){
    const extension = path.extname(filepath);
    const name = path.basename(filepath, extension);
    return { name, extension: extension.replace('.','') };
  }

  collect(pattern, onSuccess, onError){
    this.glob(pattern, (err, files) => {
      if(err) return onError ? onError(err) : console.log(`Failed to collect ${pattern} files`, err);
      onSuccess(files);
    });
  }

  write(filepath, data){
    const writing = new Promise((resolve, reject) => {
      this.fileSystem.writeFile(filepath, data, err => err ? reject(buildWriteError(err, filepath)) : resolve());
    });
    this.pendingWrites.push(writing.then(() => null, err => err));
    return writing;
  }

  // waits for all writes started so far and returns their failures
  async settleWrites(){
    const results = await Promise.all(this.pendingWrites.splice(0));
    return results.filter(err => err);
  }
}

function buildWriteError(err, filepath){
  return new Error(`Failed to write ${filepath}: ${err.message}`);
}

function getDependency(dependencies, dependencyName, rawDependency){
  return dependencies[dependencyName] || rawDependency;
}

let fileService = new FileService();

module.exports = {
  fileService,
  FileService
};
