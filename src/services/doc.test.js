const docService = require('./doc');

describe('Doc Service', () => {
  beforeEach(() => {
    console.log = jest.fn();
  });

  it('should identify version flag', () => {
    expect(docService.isVersionFlag('-v')).toEqual(true);
    expect(docService.isVersionFlag('--version')).toEqual(true);
  });

  it('should log unknown option', () => {
    const command = 'build';
    const option = 'whatever';
    docService.logUnknownOption(command, option);
    expect(console.log).toHaveBeenCalledWith(
      `Unknown option "${option}". Try "triven ${command} --help" to see available options.`
    );
  });
});
