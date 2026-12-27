const { fileService } = require('./file');
const buildService = require('./build');

describe('Build Service', () => {
  beforeEach(() => {
    console.log = jest.fn();
    fileService.write = jest.fn(() => Promise.resolve());
  });

  it('should end the build as failed if the markdown files cannot be collected', async () => {
    const error = new Error('Failed to collect');
    fileService.collect = jest.fn((pattern, onSuccess, onError) => onError(error));
    await buildService.init();
    const { exitCode } = process;
    process.exitCode = undefined;
    expect(console.log).toHaveBeenCalledWith(error);
    expect(console.log).not.toHaveBeenCalledWith('Files successfully built!');
    expect(exitCode).toEqual(1);
  });
});
