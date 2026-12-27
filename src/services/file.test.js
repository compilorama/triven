const fs = require('fs');
const glob = require('glob');
const fileSystem = require('file-system');
const { FileService, fileService } = require('./file');

describe('File Service', () => {
  beforeEach(() => {
    console.log = jest.fn();
  });

  it('should use raw fs if no fs has been given', () => {
    const fileService = new FileService();
    expect(fileService.fs).toEqual(fs);
  });

  it('should use raw require if no require has been given', () => {
    const fileService = new FileService();
    expect(fileService.req.cache).toEqual(require.cache);
  });

  it('should require a file', () => {
    const requireMock = jest.fn();
    const filepath = './test.json';
    const fileService = new FileService({
      req: requireMock
    });
    fileService.require(filepath);
    expect(requireMock).toHaveBeenCalledWith(filepath);
  });

  it('should copy file synchronously', () => {
    const source = 'some/dir/file.jpg';
    const destination = 'other/dir/file.jpg';
    const fileSystemMock = { copyFileSync: jest.fn() };
    const fileService = new FileService({
      fileSystem: fileSystemMock
    });
    fileService.copySync(source, destination);
    expect(fileSystemMock.copyFileSync).toHaveBeenCalledWith(source, destination);
  });

  it('should report a failure to copy a file with its path', () => {
    const fileSystemMock = { copyFileSync: jest.fn(() => {
      throw new Error('some error');
    }) };
    const fileService = new FileService({
      fileSystem: fileSystemMock
    });
    expect(() => fileService.copySync('some/dir/file.jpg', 'other/dir/file.jpg'))
      .toThrow('Failed to copy some/dir/file.jpg to other/dir/file.jpg: some error');
  });

  it('should get file info by filepath', () => {
    const filepath = 'some/path/to/file.js';
    expect(fileService.getFileInfoByFilepath(filepath)).toEqual({
      name: 'file',
      extension: 'js'
    });
  });

  it('should use raw glob if no glob has been given', () => {
    const fileService = new FileService();
    expect(fileService.glob).toEqual(glob);
  });

  it('should use raw fileSystem if no fileSystem has been given', () => {
    const fileService = new FileService();
    expect(fileService.fileSystem).toEqual(fileSystem);
  });

  it('should read file async', () => {
    const filepath = './test.js';
    const onSuccess = jest.fn();
    const dataMock = 'content';
    const fsMock = { readFile: jest.fn((filepath, callback) => callback(null, dataMock)) };
    const fileService = new FileService({
      fs: fsMock
    });
    fileService.read(filepath, onSuccess);
    expect(fsMock.readFile.mock.calls[0][0]).toEqual(filepath);
    expect(onSuccess).toHaveBeenCalledWith(dataMock);
  });

  it('should log error when read file async fails', () => {
    const filepath = './test.js';
    const errorMock = {some: 'error'};
    const fsMock = { readFile: jest.fn((filepath, callback) => callback(errorMock)) };
    const fileService = new FileService({
      fs: fsMock
    });
    fileService.read(filepath);
    expect(console.log).toHaveBeenCalledWith('Failed to read ./test.js', errorMock);
  });

  it('should read file sync', () => {
    const fsMock = { readFileSync: jest.fn() };
    const fileService = new FileService({
      fs: fsMock
    });
    const filepath = './test.json';
    fileService.readSync(filepath);
    expect(fsMock.readFileSync).toHaveBeenCalledWith(filepath, 'utf-8');
  });

  it('should read JSON sync', () => {
    const dataMock = JSON.stringify({a:1});
    const fsMock = { readFileSync: jest.fn(() => dataMock) };
    const fileService = new FileService({
      fs: fsMock
    });
    const filepath = './test.json';
    const file = fileService.readJSONSync(filepath);
    expect(file).toEqual({a:1});
  });

  it('should collect files that respect some pattern', () => {
    const successCallback = jest.fn();
    const filesMock = ['./test.json'];
    const globMock = jest.fn((pattern, callback) => callback(null, filesMock));
    const fileService = new FileService({
      glob: globMock
    });
    fileService.collect('**/*.json', successCallback);
    expect(globMock.mock.calls[0][0]).toEqual('**/*.json');
    expect(successCallback).toHaveBeenCalledWith(filesMock);
  });

  it('should execute error callback on collect error', () => {
    const errorMock = 'some error';
    const globMock = jest.fn((pattern, callback) => callback(errorMock));
    const onError = jest.fn();
    const fileService = new FileService({
      glob: globMock
    });
    fileService.collect('**/*.json', jest.fn(), onError);
    expect(onError).toHaveBeenCalledWith(errorMock);
  });

  it('should log error on collect error if no error callback has been provided', () => {
    const pattern = '**/*.js';
    const errorMock = {some: 'err'};
    const globMock = jest.fn((pattern, callback) => callback(errorMock));
    const fileService = new FileService({
      glob: globMock
    });
    fileService.collect(pattern);
    expect(console.log).toHaveBeenCalledWith('Failed to collect **/*.js files', errorMock);
  });

  it('should write some file', () => {
    const fileSystemMock = { writeFile: jest.fn() };
    const filepath = './some/path/to/file.js';
    const data = 'some data';
    const fileService = new FileService({
      fileSystem: fileSystemMock
    });
    fileService.write(filepath, data);
    expect(fileSystemMock.writeFile.mock.calls[0][0]).toEqual(filepath);
    expect(fileSystemMock.writeFile.mock.calls[0][1]).toEqual(data);
    expect(typeof fileSystemMock.writeFile.mock.calls[0][2]).toEqual('function');
  });

  it('should resolve after a file has been written', async () => {
    const fileSystemMock = { writeFile: jest.fn((filepath, data, onComplete) => onComplete(null)) };
    const fileService = new FileService({
      fileSystem: fileSystemMock
    });
    await expect(fileService.write('./some/path/to/file.js', 'some data')).resolves.toEqual(undefined);
    await expect(fileService.settleWrites()).resolves.toEqual([]);
  });

  it('should report a failure to write a file with its path', async () => {
    const fileSystemMock = { writeFile: jest.fn((filepath, data, onComplete) => {
      onComplete(new Error('some error'));
    }) };
    const fileService = new FileService({
      fileSystem: fileSystemMock
    });
    const message = 'Failed to write ./path/to/file.js: some error';
    await expect(fileService.write('./path/to/file.js', 'some data')).rejects.toThrow(message);
    await expect(fileService.settleWrites()).resolves.toEqual([new Error(message)]);
  });

  it('should export a singleton', () => {
    expect(fileService instanceof FileService).toEqual(true);
  });
});
