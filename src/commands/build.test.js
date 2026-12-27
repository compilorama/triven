const buildService = require('../services/build');
const command = require('./build');

describe('Build Command', () => {
  it('should initialize build service if no options are given', () => {
    buildService.init = jest.fn();
    command.exec();
    expect(buildService.init).toHaveBeenCalled();
  });
});
